import React,{useCallback,useEffect,useMemo,useState} from "react";
import {Bell, BellOff, Clock3, MapPin, RefreshCw, ShieldCheck, MoonStar, LocateFixed} from "lucide-react";

const PRAYERS=[["Fajr","الفجر"],["Sunrise","الشروق"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
const DHIKR=["سبحان الله","الحمد لله","لا إله إلا الله","الله أكبر","أستغفر الله","سبحان الله وبحمده","اللهم صل على محمد","أستغفر الله وأتوب إليه"];
const pad=n=>String(n).padStart(2,"0");
const dateKey=()=>{const d=new Date();return `${pad(d.getDate())}-${pad(d.getMonth()+1)}-${d.getFullYear()}`;};
const timeMinutes=s=>{const m=String(s||"").match(/(\\d{1,2}):(\\d{2})/);return m?Number(m[1])*60+Number(m[2]):null;};
export default function PrayerDhikrCenter(){
 const [city,setCity]=useState(()=>localStorage.getItem("liorven-prayer-city")||"Alexandria");
 const [coords,setCoords]=useState(()=>{try{return JSON.parse(localStorage.getItem("liorven-prayer-coords")||"null")}catch{return null}});
 const [method,setMethod]=useState(()=>localStorage.getItem("liorven-prayer-method")||"5");
 const [timings,setTimings]=useState(null);
 const [hijri,setHijri]=useState("");
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [notifications,setNotifications]=useState(()=>localStorage.getItem("liorven-prayer-notifications")==="on");
 const [hourly,setHourly]=useState(()=>localStorage.getItem("liorven-hourly-dhikr")==="on");
 const [lastDhikr,setLastDhikr]=useState("");
 const [now,setNow]=useState(Date.now());
 const [notice,setNotice]=useState("");
 const fetchTimes=useCallback(async()=>{
   setLoading(true);setError("");
   try{
     const d=dateKey();
     const query=coords?`latitude=${encodeURIComponent(coords.latitude)}&longitude=${encodeURIComponent(coords.longitude)}`:`city=${encodeURIComponent(city)}&country=Egypt`;
     const endpoint=coords?"timings":"timingsByCity";
     const response=await fetch(`https://api.aladhan.com/v1/${endpoint}/${d}?${query}&method=${method}`);
     if(!response.ok)throw new Error("خدمة مواقيت الصلاة غير متاحة حاليًا.");
     const json=await response.json();
     if(json.code!==200||!json.data?.timings)throw new Error("لم تصل مواقيت الصلاة للموقع المحدد.");
     setTimings(json.data.timings);setHijri(json.data.date?.hijri?.date?json.data.date.hijri.date+" هـ":"");
   }catch(e){setError(e.message||"تعذر تحميل المواقيت. تحقق من الاتصال.");}
   finally{setLoading(false);}
 },[city,coords,method]);
 useEffect(()=>{fetchTimes();},[fetchTimes]);
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(id);},[]);
 useEffect(()=>{
   localStorage.setItem("liorven-prayer-city",city);
   localStorage.setItem("liorven-prayer-method",method);
   if(coords)localStorage.setItem("liorven-prayer-coords",JSON.stringify(coords));
 },[city,method,coords]);
 useEffect(()=>{
   localStorage.setItem("liorven-prayer-notifications",notifications?"on":"off");
   localStorage.setItem("liorven-hourly-dhikr",hourly?"on":"off");
 },[notifications,hourly]);
 useEffect(()=>{
   if(!("Notification" in window)||Notification.permission!=="granted")return;
   const d=new Date(now),key=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}-${pad(d.getHours())}-${pad(d.getMinutes())}`;
   if(notifications&&timings){
     for(const [name,label] of PRAYERS.filter(([k])=>k!=="Sunrise")){
       const target=timeMinutes(timings[name]);
       if(target===d.getHours()*60+d.getMinutes() && localStorage.getItem("liorven-prayer-fired")!==key+"-"+name){
         new Notification("حان وقت صلاة "+label,{body:"تذكير من LIORVEN",tag:"liorven-prayer-"+name});localStorage.setItem("liorven-prayer-fired",key+"-"+name);
       }
     }
   }
   if(hourly&&d.getMinutes()===0&&localStorage.getItem("liorven-dhikr-fired")!==key){
     const phrase=DHIKR[d.getHours()%DHIKR.length];
     new Notification("ذكر الساعة",{body:phrase,tag:"liorven-hourly-dhikr"});setLastDhikr(phrase);localStorage.setItem("liorven-dhikr-fired",key);
   }
 },[now,timings,notifications,hourly]);
 const enableNotifications=async()=>{
   if(!("Notification" in window)){setNotice("المتصفح لا يدعم إشعارات النظام.");return false;}
   const p=await Notification.requestPermission();
   if(p==="granted"){setNotifications(true);setNotice("تم تفعيل الإشعارات لهذا الجهاز.");}
   else setNotice("لم يتم منح إذن الإشعارات. يمكنك تغييره من إعدادات المتصفح.");
 };
 const locate=()=>{
   if(!navigator.geolocation){setNotice("المتصفح لا يدعم تحديد الموقع.");return;}
   setNotice("جارٍ طلب إذن الموقع...");
   navigator.geolocation.getCurrentPosition(pos=>{setCoords({latitude:pos.coords.latitude,longitude:pos.coords.longitude});setNotice("تم تحديث الموقع. لا نحتفظ به إلا على هذا الجهاز.");},()=>setNotice("لم نتمكن من تحديد الموقع. يمكنك استخدام المدينة يدويًا."),{enableHighAccuracy:false,timeout:12000,maximumAge:3600000});
 };
 const upcoming=useMemo(()=>{
   if(!timings)return null;
   const current=new Date(now).getHours()*60+new Date(now).getMinutes();
   const list=PRAYERS.filter(([k])=>k!=="Sunrise").map(([k,label])=>({label,minutes:timeMinutes(timings[k]),time:timings[k]})).filter(x=>x.minutes!==null);
   return list.find(x=>x.minutes>current)||list[0]||null;
 },[timings,now]);
 const nextCountdown=useMemo(()=>{
   if(!upcoming)return "";
   const d=new Date(now),current=d.getHours()*60+d.getMinutes();
   let delta=upcoming.minutes-current;if(delta<=0)delta+=1440;
   return `${Math.floor(delta/60)} س ${delta%60} د`;
 },[upcoming,now]);
 return <section className="prayer-center">
   <div className="page-heading"><div><div className="eyebrow">LIORVEN DAILY REMINDERS</div><h1>مواقيت الصلاة والأذكار</h1><p>تذكيرات اختيارية على جهازك، مع إمكانية تحديد موقع المواقيت.</p></div><button className="btn secondary" onClick={fetchTimes} disabled={loading}><RefreshCw size={15}/> تحديث المواقيت</button></div>
   <div className="prayer-disclaimer"><ShieldCheck size={18}/> المواقيت محسوبة آليًا وقد تختلف دقائق عن توقيت المسجد المحلي؛ راجع الجهة الرسمية القريبة منك عند الحاجة.</div>
   <div className="panel prayer-location"><div className="panel-head"><div><h2><MapPin size={19}/> موقع المواقيت</h2><p>يُحفظ اختيارك على هذا الجهاز فقط.</p></div><button className="btn secondary small" onClick={locate}><LocateFixed size={15}/> استخدام موقعي</button></div>
    <div className="form-grid"><label>المدينة<input value={city} onChange={e=>{setCity(e.target.value);setCoords(null);}} placeholder="الإسكندرية"/></label><label>طريقة الحساب<select value={method} onChange={e=>setMethod(e.target.value)}><option value="5">الهيئة المصرية العامة للمساحة</option><option value="4">أم القرى</option><option value="3">رابطة العالم الإسلامي</option><option value="2">ISNA</option><option value="1">جامعة العلوم الإسلامية - كراتشي</option></select></label></div>
    {coords&&<small>يُستخدم الموقع الجغرافي لهذا الجهاز بدل المدينة.</small>}
   </div>
   <div className="panel prayer-times"><div className="panel-head"><div><h2><Clock3 size={19}/> مواقيت اليوم</h2><p>{new Date(now).toLocaleDateString("ar-EG",{weekday:"long",year:"numeric",month:"long",day:"numeric"})} {hijri&&" · "+hijri}</p></div></div>
    {loading?<p>جارٍ تحميل المواقيت...</p>:error?<p className="auth-notice">{error}</p>:timings?<><div className="prayer-grid">{PRAYERS.map(([key,label])=><div key={key} className={upcoming?.label===label?"prayer-time-card next":"prayer-time-card"}><span>{label}</span><b dir="ltr">{String(timings[key]||"—").split(" ")[0]}</b>{upcoming?.label===label&&<small>الصلاة القادمة</small>}</div>)}</div>{upcoming&&<div className="prayer-next">الصلاة القادمة: <b>{upcoming.label}</b> · المتبقي تقريبًا <b>{nextCountdown}</b></div>}</>:<p>لم يتم تحميل المواقيت بعد.</p>}
   </div>
   <div className="panel prayer-settings"><div className="panel-head"><div><h2><Bell size={19}/> التذكيرات</h2><p>تعمل إشعارات الصلاة والذكر أثناء سماح المتصفح بالإشعارات وتشغيل المنصة أو بقائها فعالة.</p></div></div>
    <div className="prayer-setting-row"><div><b>تنبيه عند دخول وقت الصلاة</b><small>للفجر والظهر والعصر والمغرب والعشاء.</small></div><button className={notifications?"btn primary":"btn secondary"} onClick={()=>notifications?setNotifications(false):enableNotifications()}>{notifications?"إيقاف":"تفعيل"}</button></div>
    <div className="prayer-setting-row"><div><b>ذكر كل ساعة</b><small>عبارة قصيرة لا تتجاوز خمس كلمات.</small></div><button className={hourly?"btn primary":"btn secondary"} onClick={async()=>{if(hourly)setHourly(false);else if(await enableNotifications())setHourly(true);}}>{hourly?"إيقاف":"تفعيل"}</button></div>
    {lastDhikr&&<div className="dhikr-card"><MoonStar size={20}/><b>{lastDhikr}</b></div>}
    <p className="prayer-footnote"><BellOff size={14}/> الإشعارات لا تعمل بعد إغلاق المتصفح بالكامل أو إيقاف النظام لها؛ لم نطلب صلاحية الموقع أو الإشعارات تلقائيًا.</p>
   </div>
   {notice&&<p className="auth-notice" role="status">{notice}</p>}
 </section>;
}
