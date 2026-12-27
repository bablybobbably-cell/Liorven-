import { createClient } from "npm:@supabase/supabase-js@2.95.0";
import { parseBuffer } from "npm:music-metadata@11.9.0";

const allowedOrigins = new Set([
  "https://liorven.vercel.app",
  "https://liorven-bablybobbably-1749.vercel.app",
  "https://liorven-git-main-bablybobbably-1749.vercel.app",
]);
const isAllowedOrigin = (origin: string) =>
  allowedOrigins.has(origin) ||
  /^https:\/\/liorven-[a-z0-9-]+-bablybobbably-1749\.vercel\.app$/.test(origin);
const allowedMime = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/mpeg"]);
const bucket = "liorven-call-voicemail";
const maxBytes = 6 * 1024 * 1024;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") ?? "";
  const corsHeaders: Record<string, string> = {
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (isAllowedOrigin(origin)) corsHeaders["Access-Control-Allow-Origin"] = origin;
  const respond = (status: number, body: Record<string, unknown>) =>
    new Response(JSON.stringify(body), { status, headers: corsHeaders });

  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin(origin)) return new Response("forbidden origin", { status: 403 });
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return respond(405, { error: "method_not_allowed" });
  if (!isAllowedOrigin(origin)) return respond(403, { error: "origin_not_allowed" });

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return respond(401, { error: "authentication_required" });

  let callId: string;
  let voicePath: string;
  let mimeType: string;
  try {
    const body = await req.json();
    callId = body?.call_id;
    voicePath = body?.voice_path;
    mimeType = typeof body?.mime_type === "string" ? body.mime_type.split(";")[0].trim().toLowerCase() : "";
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (typeof callId !== "string" || !uuid.test(callId) ||
        typeof voicePath !== "string" || voicePath.length > 512 ||
        !allowedMime.has(mimeType)) {
      return respond(400, { error: "invalid_request" });
    }
  } catch {
    return respond(400, { error: "invalid_json" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return respond(500, { error: "server_configuration_error" });

  const token = authorization.slice("Bearer ".length);
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return respond(401, { error: "invalid_or_expired_session" });

  const userId = authData.user.id;
  if (!voicePath.startsWith(`${userId}/${callId}/`) || voicePath.includes("..") || voicePath.startsWith("/")) {
    return respond(400, { error: "invalid_storage_path" });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: file, error: downloadError } = await admin.storage.from(bucket).download(voicePath);
  if (downloadError || !file) return respond(404, { error: "voicemail_file_not_found" });
  if (file.size < 64 || file.size > maxBytes) return respond(413, { error: "voicemail_file_size_invalid" });

  let durationSeconds: number;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const metadata = await parseBuffer(
      bytes,
      { mimeType, size: bytes.byteLength },
      { duration: true, skipCovers: true, maxMemoryAllocation: 8 * 1024 * 1024 },
    );
    const duration = metadata.format.duration;
    if (metadata.format.hasAudio === false || metadata.format.hasVideo === true ||
        typeof duration !== "number" || !Number.isFinite(duration)) {
      return respond(422, { error: "voicemail_duration_unverifiable" });
    }
    durationSeconds = Math.ceil(duration);
    if (durationSeconds < 1 || durationSeconds > 180) {
      return respond(422, { error: "voicemail_duration_must_be_1_to_180_seconds" });
    }
  } catch {
    return respond(422, { error: "voicemail_audio_invalid_or_duration_unverifiable" });
  }

  const { data: voicemailId, error: saveError } = await admin.rpc("create_call_voicemail_verified", {
    p_caller_user_id: userId,
    p_call_id: callId,
    p_voice_path: voicePath,
    p_mime_type: mimeType,
    p_duration_seconds: durationSeconds,
  });
  if (saveError) {
    await admin.storage.from(bucket).remove([voicePath]);
    const message = saveError.message ?? "";
    if (message.includes("mix_insufficient_balance")) return respond(402, { error: "mix_insufficient_balance" });
    if (message.includes("voicemail_already_sent")) return respond(409, { error: "voicemail_already_sent" });
    if (message.includes("only_caller_may_leave_voicemail")) return respond(403, { error: "not_authorized_for_missed_call" });
    return respond(400, { error: "voicemail_save_failed" });
  }

  const { data: balance } = await userClient.rpc("get_my_mix_balance");
  return respond(200, {
    voicemail_id: voicemailId,
    duration_seconds: durationSeconds,
    balance_mix: balance === null ? null : Number(balance),
  });
});