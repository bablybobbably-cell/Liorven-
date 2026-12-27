import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = { "Content-Type": "application/json", "Cache-Control": "no-store" };

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return new Response("Server configuration unavailable", { status: 503 });

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: config, error: configError } = await admin.rpc("liorven_push_runtime_config");
    if (configError || !config?.hook_secret || !config?.vapid_private_key || !config?.vapid_public_key) {
      return new Response("Push configuration unavailable", { status: 503 });
    }
    const supplied = req.headers.get("x-liorven-hook-secret") ?? "";
    if (!safeEqual(supplied, config.hook_secret)) return new Response("Unauthorized", { status: 401 });

    const payload = await req.json();
    const userId = typeof payload.user_id === "string" ? payload.user_id : "";
    const notificationId = typeof payload.notification_id === "string" ? payload.notification_id : "";
    if (!userId || !notificationId) return new Response("Invalid event", { status: 400 });

    const { data: notification } = await admin
      .from("notifications")
      .select("notification_type,notification_data")
      .eq("id", notificationId)
      .eq("user_id", userId)
      .maybeSingle();
    const notificationData = notification?.notification_data ?? {};
    const pushTitle = typeof notificationData.title === "string" ? notificationData.title : "LIORVEN";
    const pushBody = typeof notificationData.body === "string" ? notificationData.body : "لديك إشعار جديد. افتح LIORVEN لعرض التفاصيل.";

    const { data: rows, error } = await admin
      .from("push_subscriptions")
      .select("id,endpoint,p256dh,auth_key")
      .eq("user_id", userId)
      .limit(20);
    if (error) throw error;
    if (!rows?.length) return Response.json({ sent: 0 }, { headers: corsHeaders });

    webpush.setVapidDetails(
      "https://fclcbmcwiljtlbrmmfei.supabase.co",
      config.vapid_public_key,
      config.vapid_private_key
    );

    const outcomes = await Promise.allSettled(rows.map(async (row: any) => {
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth_key } },
          JSON.stringify({
            title: pushTitle,
            body: pushBody,
            tag: "liorven-" + notificationId
          }),
          { TTL: 60, urgency: "normal" }
        );
        await admin.from("push_subscriptions").update({ last_success_at: new Date().toISOString() }).eq("id", row.id);
        return true;
      } catch (err: any) {
        const status = Number(err?.statusCode ?? err?.status ?? 0);
        if (status === 404 || status === 410) {
          await admin.from("push_subscriptions").delete().eq("id", row.id);
        }
        throw err;
      }
    }));

    const sent = outcomes.filter(x => x.status === "fulfilled").length;
    return Response.json({ sent, failed: outcomes.length - sent }, { headers: corsHeaders });
  } catch (error) {
    console.error("liorven-push-send", error);
    return new Response("Push delivery failed", { status: 500 });
  }
});