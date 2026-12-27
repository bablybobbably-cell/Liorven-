import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const DHIKR = ["سبحان الله","الحمد لله","لا إله إلا الله","الله أكبر","أستغفر الله","سبحان الله وبحمده","اللهم صل على محمد","أستغفر الله وأتوب إليه"];
const PRAYERS = ["Fajr","Dhuhr","Asr","Maghrib","Isha"];

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff === 0;
}
function localParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year:"numeric", month:"2-digit", day:"2-digit",
    hour:"2-digit", minute:"2-digit", hourCycle:"h23"
  }).formatToParts(date);
  const value = (type:string) => parts.find(p=>p.type===type)?.value || "";
  return { date: value("year")+"-"+value("month")+"-"+value("day"), hour:value("hour"), minute:value("minute") };
}
function apiDate(iso: string) {
  const [y,m,d] = iso.split("-");
  return d+"-"+m+"-"+y;
}
function cleanTime(value: unknown) {
  const m = String(value || "").match(/(\d{2}:\d{2})/);
  return m?.[1] || "";
}
async function getTimings(row:any, date:string) {
  const endpoint = row.latitude != null && row.longitude != null ? "timings" : "timingsByCity";
  const params = new URLSearchParams({method:String(row.method || 5)});
  if (endpoint === "timings") {
    params.set("latitude",String(row.latitude)); params.set("longitude",String(row.longitude));
  } else {
    params.set("city",row.city || "Alexandria"); params.set("country","Egypt");
  }
  const response = await fetch("https://api.aladhan.com/v1/"+endpoint+"/"+apiDate(date)+"?"+params.toString());
  if (!response.ok) throw new Error("prayer_times_provider_unavailable");
  const result = await response.json();
  if (result.code !== 200 || !result.data?.timings) throw new Error("prayer_times_missing");
  const timings:Record<string,string> = {};
  for (const key of [...PRAYERS,"Sunrise"]) timings[key] = cleanTime(result.data.timings[key]);
  await admin.from("prayer_reminder_settings").update({
    timings_date:date, prayer_times:timings, updated_at:new Date().toISOString()
  }).eq("user_id",row.user_id);
  return timings;
}
async function sendOnce(row:any,eventKey:string,type:string,title:string,body:string) {
  const {data:claimed,error:claimError} = await admin.from("prayer_reminder_events")
    .upsert({user_id:row.user_id,event_key:eventKey},{onConflict:"user_id,event_key",ignoreDuplicates:true})
    .select("user_id");
  if (claimError) throw claimError;
  if (!claimed?.length) return false;
  const {error} = await admin.from("notifications").insert({
    user_id:row.user_id,
    notification_type:type,
    notification_data:{title,body,event_key:eventKey,source:"prayer_reminders"}
  });
  if (error) {
    await admin.from("prayer_reminder_events").delete().eq("user_id",row.user_id).eq("event_key",eventKey);
    throw error;
  }
  return true;
}

Deno.serve(async (req:Request) => {
  if (req.method !== "POST") return new Response("Method not allowed",{status:405});
  try {
    const {data:config,error:configError} = await admin.rpc("liorven_push_runtime_config");
    if (configError || !config?.hook_secret) { console.error("runtime config lookup failed",configError?.message||"missing hook secret"); return new Response("Scheduler configuration unavailable",{status:503}); }
    const supplied = req.headers.get("x-liorven-hook-secret") || "";
    if (!safeEqual(supplied,config.hook_secret)) return new Response("Unauthorized",{status:401});

    const {data:rows,error} = await admin.from("prayer_reminder_settings")
      .select("user_id,city,latitude,longitude,method,timezone,prayer_enabled,dhikr_enabled,timings_date,prayer_times")
      .or("prayer_enabled.eq.true,dhikr_enabled.eq.true")
      .limit(1000);
    if (error) throw error;
    let sent=0, skipped=0, failed=0;
    for (const row of rows || []) {
      try {
        const timeZone = row.timezone || "Africa/Cairo";
        const local = localParts(new Date(),timeZone);
        let timings = row.prayer_times || {};
        if (row.prayer_enabled && (row.timings_date !== local.date || !timings.Fajr)) {
          timings = await getTimings(row,local.date);
        }
        if (row.prayer_enabled) {
          for (const prayer of PRAYERS) {
            if (cleanTime(timings[prayer]) !== local.hour+":"+local.minute) continue;
            const labels:Record<string,string> = {Fajr:"الفجر",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
            const done = await sendOnce(row,local.date+":prayer:"+prayer,"prayer_time_reminder","حان وقت صلاة "+labels[prayer],"حان الآن وقت صلاة "+labels[prayer]+".");
            if (done) sent++; else skipped++;
          }
        }
        if (row.dhikr_enabled && local.minute === "00") {
          const phrase = DHIKR[Number(local.hour)%DHIKR.length];
          const done = await sendOnce(row,local.date+":dhikr:"+local.hour,"hourly_dhikr_reminder","ذكر الساعة",phrase);
          if (done) sent++; else skipped++;
        }
      } catch (err) {
        failed++;
        console.error("prayer reminder user failed",row.user_id,String(err));
      }
    }
    return Response.json({ok:true,users:rows?.length||0,sent,skipped,failed});
  } catch (err) {
    console.error("liorven-prayer-reminders",err);
    return new Response("Prayer reminder job failed",{status:500});
  }
});