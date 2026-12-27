import React,{useCallback,useEffect,useMemo,useState} from "react";
import {Bell, BellOff, Clock3, MapPin, RefreshCw, ShieldCheck, MoonStar, LocateFixed} from "lucide-react";

const UI={
 en:{title:"Prayer Times and Dhikr",subtitle:"Optional reminders on your device, with location-based prayer times.",disclaimer:"Calculated times may differ by a few minutes from your local mosque. Check local official timings when needed.",location:"Prayer location",locationHint:"Your choice is stored on this device only.",useLocation:"Use my location",city:"City",method:"Calculation method",times:"Today's prayer times",next:"Next prayer",remaining:"Approximate time remaining",reminders:"Reminders",reminderHint:"Prayer and dhikr notifications work while the app remains active and browser notifications are allowed.",prayerAlert:"Prayer time alert",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib and Isha.",hourly:"Hourly dhikr",hourlyDesc:"A short phrase of no more than five words.",enable:"Enable",disable:"Disable",nextLabel:"Next prayer",loading:"Loading times...",fallback:"No prayer times loaded yet.",privacy:"Notifications may stop when the browser is fully closed or system notifications are disabled. Location and notification permissions are never requested automatically.",prayers:{Fajr:"Fajr",Sunrise:"Sunrise",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 fr:{title:"Heures de prière et dhikr",subtitle:"Rappels facultatifs sur votre appareil et horaires selon la localisation.",disclaimer:"Les horaires calculés peuvent différer de quelques minutes de ceux de votre mosquée locale.",location:"Lieu de prière",locationHint:"Votre choix est enregistré uniquement sur cet appareil.",useLocation:"Utiliser ma position",city:"Ville",method:"Méthode de calcul",times:"Horaires d’aujourd’hui",next:"Prochaine prière",remaining:"Temps restant approximatif",reminders:"Rappels",reminderHint:"Les notifications fonctionnent lorsque l’application reste active.",prayerAlert:"Alerte à l’heure de prière",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib et Isha.",hourly:"Dhikr toutes les heures",hourlyDesc:"Une courte formule de cinq mots maximum.",enable:"Activer",disable:"Désactiver",nextLabel:"Prochaine prière",loading:"Chargement des horaires...",fallback:"Aucun horaire chargé.",privacy:"Les notifications peuvent s’arrêter lorsque le navigateur est fermé. Les autorisations ne sont jamais demandées automatiquement.",prayers:{Fajr:"Fajr",Sunrise:"Lever du soleil",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 es:{title:"Horarios de oración y dhikr",subtitle:"Recordatorios opcionales en tu dispositivo y horarios según tu ubicación.",disclaimer:"Los horarios calculados pueden diferir unos minutos de los de tu mezquita local.",location:"Ubicación de oración",locationHint:"Tu elección se guarda solo en este dispositivo.",useLocation:"Usar mi ubicación",city:"Ciudad",method:"Método de cálculo",times:"Horarios de hoy",next:"Próxima oración",remaining:"Tiempo restante aproximado",reminders:"Recordatorios",reminderHint:"Las notificaciones funcionan mientras la aplicación permanezca activa.",prayerAlert:"Aviso de hora de oración",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib e Isha.",hourly:"Dhikr cada hora",hourlyDesc:"Una frase breve de no más de cinco palabras.",enable:"Activar",disable:"Desactivar",nextLabel:"Próxima oración",loading:"Cargando horarios...",fallback:"Aún no hay horarios cargados.",privacy:"Las notificaciones pueden detenerse al cerrar el navegador. Los permisos nunca se solicitan automáticamente.",prayers:{Fajr:"Fajr",Sunrise:"Amanecer",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 de:{title:"Gebetszeiten und Dhikr",subtitle:"Optionale Erinnerungen auf deinem Gerät mit standortbezogenen Gebetszeiten.",disclaimer:"Berechnete Zeiten können um einige Minuten von den Zeiten deiner örtlichen Moschee abweichen.",location:"Gebetsort",locationHint:"Deine Auswahl wird nur auf diesem Gerät gespeichert.",useLocation:"Meinen Standort verwenden",city:"Stadt",method:"Berechnungsmethode",times:"Heutige Gebetszeiten",next:"Nächstes Gebet",remaining:"Ungefähre verbleibende Zeit",reminders:"Erinnerungen",reminderHint:"Benachrichtigungen funktionieren, solange die App aktiv bleibt.",prayerAlert:"Gebetszeiterinnerung",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib und Isha.",hourly:"Stündlicher Dhikr",hourlyDesc:"Ein kurzer Satz mit höchstens fünf Wörtern.",enable:"Aktivieren",disable:"Deaktivieren",nextLabel:"Nächstes Gebet",loading:"Gebetszeiten werden geladen...",fallback:"Noch keine Gebetszeiten geladen.",privacy:"Benachrichtigungen können nach dem vollständigen Schließen des Browsers stoppen. Berechtigungen werden nie automatisch angefordert.",prayers:{Fajr:"Fajr",Sunrise:"Sonnenaufgang",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 it:{title:"Orari di preghiera e dhikr",subtitle:"Promemoria facoltativi sul dispositivo e orari basati sulla posizione.",disclaimer:"Gli orari calcolati possono differire di alcuni minuti da quelli della moschea locale.",location:"Luogo di preghiera",locationHint:"La scelta viene salvata solo su questo dispositivo.",useLocation:"Usa la mia posizione",city:"Città",method:"Metodo di calcolo",times:"Orari di oggi",next:"Prossima preghiera",remaining:"Tempo rimanente approssimativo",reminders:"Promemoria",reminderHint:"Le notifiche funzionano mentre l'app rimane attiva.",prayerAlert:"Avviso orario di preghiera",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib e Isha.",hourly:"Dhikr ogni ora",hourlyDesc:"Una breve frase di massimo cinque parole.",enable:"Attiva",disable:"Disattiva",nextLabel:"Prossima preghiera",loading:"Caricamento orari...",fallback:"Nessun orario caricato.",privacy:"Le notifiche possono interrompersi quando il browser è chiuso. I permessi non vengono mai richiesti automaticamente.",prayers:{Fajr:"Fajr",Sunrise:"Alba",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 pt:{title:"Horários de oração e dhikr",subtitle:"Lembretes opcionais no dispositivo e horários conforme a localização.",disclaimer:"Os horários calculados podem diferir alguns minutos dos horários da mesquita local.",location:"Local da oração",locationHint:"Sua escolha é armazenada apenas neste dispositivo.",useLocation:"Usar minha localização",city:"Cidade",method:"Método de cálculo",times:"Horários de hoje",next:"Próxima oração",remaining:"Tempo restante aproximado",reminders:"Lembretes",reminderHint:"As notificações funcionam enquanto o aplicativo permanecer ativo.",prayerAlert:"Alerta de horário de oração",prayerDesc:"Fajr, Dhuhr, Asr, Maghrib e Isha.",hourly:"Dhikr a cada hora",hourlyDesc:"Uma frase curta de até cinco palavras.",enable:"Ativar",disable:"Desativar",nextLabel:"Próxima oração",loading:"Carregando horários...",fallback:"Nenhum horário carregado ainda.",privacy:"As notificações podem parar quando o navegador for fechado. As permissões nunca são solicitadas automaticamente.",prayers:{Fajr:"Fajr",Sunrise:"Nascer do sol",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"}},
 tr:{title:"Namaz Vakitleri ve Zikir",subtitle:"Cihazınızda isteğe bağlı hatırlatmalar ve konuma göre namaz vakitleri.",disclaimer:"Hesaplanan vakitler yerel caminizin vakitlerinden birkaç dakika farklı olabilir.",location:"Namaz konumu",locationHint:"Seçiminiz yalnızca bu cihazda saklanır.",useLocation:"Konumumu kullan",city:"Şehir",method:"Hesaplama yöntemi",times:"Bugünün namaz vakitleri",next:"Sonraki namaz",remaining:"Yaklaşık kalan süre",reminders:"Hatırlatmalar",reminderHint:"Bildirimler uygulama açık kaldığı sürece çalışır.",prayerAlert:"Namaz vakti bildirimi",prayerDesc:"Sabah, öğle, ikindi, akşam ve yatsı.",hourly:"Saatlik zikir",hourlyDesc:"En fazla beş kelimelik kısa bir ifade.",enable:"Etkinleştir",disable:"Kapat",nextLabel:"Sonraki namaz",loading:"Vakitler yükleniyor...",fallback:"Henüz vakit yüklenmedi.",privacy:"Tarayıcı tamamen kapatıldığında bildirimler durabilir. İzinler otomatik istenmez.",prayers:{Fajr:"Sabah",Sunrise:"Güneş",Dhuhr:"Öğle",Asr:"İkindi",Maghrib:"Akşam",Isha:"Yatsı"}},
 ru:{title:"Время молитв и зикр",subtitle:"Необязательные напоминания на устройстве и время молитв по местоположению.",disclaimer:"Расчётное время может отличаться на несколько минут от времени вашей местной мечети.",location:"Место молитвы",locationHint:"Выбор сохраняется только на этом устройстве.",useLocation:"Использовать моё местоположение",city:"Город",method:"Метод расчёта",times:"Время молитв сегодня",next:"Следующая молитва",remaining:"Примерное оставшееся время",reminders:"Напоминания",reminderHint:"Уведомления работают, пока приложение активно.",prayerAlert:"Уведомление о времени молитвы",prayerDesc:"Фаджр, Зухр, Аср, Магриб и Иша.",hourly:"Ежечасный зикр",hourlyDesc:"Короткая фраза не более пяти слов.",enable:"Включить",disable:"Выключить",nextLabel:"Следующая молитва",loading:"Загрузка времени...",fallback:"Время молитв ещё не загружено.",privacy:"Уведомления могут прекратиться после полного закрытия браузера. Разрешения не запрашиваются автоматически.",prayers:{Fajr:"Фаджр",Sunrise:"Восход",Dhuhr:"Зухр",Asr:"Аср",Maghrib:"Магриб",Isha:"Иша"}},
 zh:{title:"礼拜时间与赞念",subtitle:"在设备上接收可选提醒，并根据位置计算礼拜时间。",disclaimer:"计算时间可能与当地清真寺时间相差几分钟，请以当地官方时间为准。",location:"礼拜地点",locationHint:"您的选择仅保存在此设备上。",useLocation:"使用我的位置",city:"城市",method:"计算方法",times:"今日礼拜时间",next:"下一次礼拜",remaining:"预计剩余时间",reminders:"提醒",reminderHint:"应用保持运行且浏览器允许通知时，提醒才会工作。",prayerAlert:"礼拜时间提醒",prayerDesc:"晨礼、晌礼、晡礼、昏礼和宵礼。",hourly:"每小时赞念",hourlyDesc:"不超过五个词的简短赞念。",enable:"启用",disable:"关闭",nextLabel:"下一次礼拜",loading:"正在加载时间...",fallback:"尚未加载礼拜时间。",privacy:"完全关闭浏览器或系统禁用通知后，提醒可能停止。不会自动请求权限。",prayers:{Fajr:"晨礼",Sunrise:"日出",Dhuhr:"晌礼",Asr:"晡礼",Maghrib:"昏礼",Isha:"宵礼"}}
};
const AR={title:"مواقيت الصلاة والأذكار",subtitle:"تذكيرات اختيارية على جهازك وحسابك، مع إمكانية تحديد موقع المواقيت.",disclaimer:"المواقيت محسوبة آليًا وقد تختلف دقائق عن توقيت المسجد المحلي؛ راجع الجهة الرسمية القريبة منك عند الحاجة.",location:"موقع المواقيت",locationHint:"يُحفظ اختيارك في إعدادات حسابك الخاصة ولا يظهر للمستخدمين الآخرين.",useLocation:"استخدام موقعي",city:"المدينة",method:"طريقة الحساب",times:"مواقيت اليوم",next:"الصلاة القادمة",remaining:"المتبقي تقريبًا",reminders:"التذكيرات",reminderHint:"تعمل إشعارات الصلاة والذكر أثناء سماح المتصفح بالإشعارات وتشغيل المنصة أو بقائها فعالة.",prayerAlert:"تنبيه عند دخول وقت الصلاة",prayerDesc:"للفجر والظهر والعصر والمغرب والعشاء.",hourly:"ذكر كل ساعة",hourlyDesc:"عبارة قصيرة لا تتجاوز خمس كلمات.",enable:"تفعيل",disable:"إيقاف",refresh:"تحديث المواقيت",loading:"جارٍ تحميل المواقيت...",fallback:"لم يتم تحميل المواقيت بعد.",privacy:"{t.privacy}",cityPlaceholder:"Alexandria",dateLocale:"ar-EG",methods:["الهيئة المصرية العامة للمساحة","أم القرى","رابطة العالم الإسلامي","ISNA","جامعة العلوم الإسلامية - كراتشي"],prayers:{Fajr:"الفجر",Sunrise:"الشروق",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"}};

const PRAYERS=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const DHIKR=["سبحان الله","الحمد لله","لا إله إلا الله","الله أكبر","أستغفر الله","سبحان الله وبحمده","اللهم صل على محمد","أستغفر الله وأتوب إليه"];
const pad=n=>String(n).padStart(2,"0");
const dateKey=()=>{const d=new Date();return `${pad(d.getDate())}-${pad(d.getMonth()+1)}-${d.getFullYear()}`;};
const timeMinutes=s=>{const m=String(s||"").match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null;};
export default function PrayerDhikrCenter({language="ar",supabase=null,user=null}){
 const t={...AR,...(UI[language]||{}),prayers:{...AR.prayers,...(UI[language]?.prayers||{})}};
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
 const [settingsLoaded,setSettingsLoaded]=useState(false);
 const [settingsExists,setSettingsExists]=useState(false);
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
 useEffect(()=>{const timer=setTimeout(()=>fetchTimes(),350);return()=>clearTimeout(timer);},[fetchTimes]);
 useEffect(()=>{
   let alive=true;
   const loadSettings=async()=>{
     if(!supabase||!user?.id){setSettingsLoaded(true);return;}
     const {data,error}=await supabase.from("prayer_reminder_settings").select("city,latitude,longitude,method,timezone,prayer_enabled,dhikr_enabled").eq("user_id",user.id).maybeSingle();
     if(!alive)return;
     if(error){setNotice("تعذر تحميل إعدادات التذكير من الحساب: "+error.message);}
     if(data){
       setSettingsExists(true);setCity(data.city||"Alexandria");setMethod(String(data.method||5));
       setCoords(data.latitude!=null&&data.longitude!=null?{latitude:data.latitude,longitude:data.longitude}:null);
       setNotifications(Boolean(data.prayer_enabled));setHourly(Boolean(data.dhikr_enabled));
     }
     setSettingsLoaded(true);
   };
   loadSettings();return()=>{alive=false;};
 },[supabase,user?.id]);
 useEffect(()=>{
   if(!settingsLoaded||!supabase||!user?.id||(!settingsExists&&!notifications&&!hourly))return;
   const timer=setTimeout(()=>{
     const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||"Africa/Cairo";
     supabase.from("prayer_reminder_settings").upsert({
       user_id:user.id,city,latitude:coords?.latitude??null,longitude:coords?.longitude??null,
       method:Number(method),timezone,prayer_enabled:notifications,dhikr_enabled:hourly,updated_at:new Date().toISOString()
     },{onConflict:"user_id"}).then(({error})=>{
       if(error)setNotice("تعذر حفظ إعدادات التذكير: "+error.message);
       else setSettingsExists(true);
     });
   },500);
   return()=>clearTimeout(timer);
 },[settingsLoaded,settingsExists,supabase,user?.id,city,coords,method,notifications,hourly]);
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(id);},[]);
 useEffect(()=>{
   localStorage.setItem("liorven-prayer-city",city);
   localStorage.setItem("liorven-prayer-method",method);
   if(coords)localStorage.setItem("liorven-prayer-coords",JSON.stringify(coords));\n   else localStorage.removeItem("liorven-prayer-coords");
 },[city,method,coords]);
 useEffect(()=>{
   localStorage.setItem("liorven-prayer-notifications",notifications?"on":"off");
   localStorage.setItem("liorven-hourly-dhikr",hourly?"on":"off");
 },[notifications,hourly]);
 useEffect(()=>{
   if(!("Notification" in window)||Notification.permission!=="granted")return;
   const d=new Date(now),key=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}-${pad(d.getHours())}-${pad(d.getMinutes())}`;
   if(notifications&&timings){
     for(const name of PRAYERS.filter(k=>k!=="Sunrise")){
       const target=timeMinutes(timings[name]);
       if(target===d.getHours()*60+d.getMinutes() && localStorage.getItem("liorven-prayer-fired")!==key+"-"+name){
         new Notification((language==="ar"?"حان وقت صلاة ":"Prayer time: ")+t.prayers[name],{body:"LIORVEN",tag:"liorven-prayer-"+name});localStorage.setItem("liorven-prayer-fired",key+"-"+name);
       }
     }
   }
   if(hourly&&d.getMinutes()===0&&localStorage.getItem("liorven-dhikr-fired")!==key){
     const phrase=DHIKR[d.getHours()%DHIKR.length];
     new Notification(t.hourly,{body:phrase,tag:"liorven-hourly-dhikr"});setLastDhikr(phrase);localStorage.setItem("liorven-dhikr-fired",key);
   }
 },[now,timings,notifications,hourly,language]);
 const enableNotifications=async()=>{
   if(!("Notification" in window)){setNotice("المتصفح لا يدعم إشعارات النظام.");return false;}
   const p=await Notification.requestPermission();
   if(p==="granted"){setNotice("تم تفعيل الإشعارات لهذا الجهاز.");return true;}
   setNotice("لم يتم منح إذن الإشعارات. يمكنك تغييره من إعدادات المتصفح.");return false;
 };
 const locate=()=>{
   if(!navigator.geolocation){setNotice("المتصفح لا يدعم تحديد الموقع.");return;}
   setNotice("جارٍ طلب إذن الموقع...");
   navigator.geolocation.getCurrentPosition(pos=>{setCoords({latitude:pos.coords.latitude,longitude:pos.coords.longitude});setNotice("تم تحديث الموقع. لا نحتفظ به إلا على هذا الجهاز.");},()=>setNotice("لم نتمكن من تحديد الموقع. يمكنك استخدام المدينة يدويًا."),{enableHighAccuracy:false,timeout:12000,maximumAge:3600000});
 };
 const upcoming=useMemo(()=>{
   if(!timings)return null;
   const current=new Date(now).getHours()*60+new Date(now).getMinutes();
   const list=PRAYERS.filter(k=>k!=="Sunrise").map(k=>({label:t.prayers[k],minutes:timeMinutes(timings[k]),time:timings[k]})).filter(x=>x.minutes!==null);
   return list.find(x=>x.minutes>current)||list[0]||null;
 },[timings,now,language]);
 const nextCountdown=useMemo(()=>{
   if(!upcoming)return "";
   const d=new Date(now),current=d.getHours()*60+d.getMinutes();
   let delta=upcoming.minutes-current;if(delta<=0)delta+=1440;
   return `${Math.floor(delta/60)} س ${delta%60} د`;
 },[upcoming,now]);
 return <section className="prayer-center">
   <div className="page-heading"><div><div className="eyebrow">LIORVEN DAILY REMINDERS</div><h1>{t.title}</h1><p>{t.subtitle}</p></div><button className="btn secondary" onClick={fetchTimes} disabled={loading}><RefreshCw size={15}/> {t.refresh}</button></div>
   <div className="prayer-disclaimer"><ShieldCheck size={18}/> {t.disclaimer}</div>
   <div className="panel prayer-location"><div className="panel-head"><div><h2><MapPin size={19}/> {t.location}</h2><p>{t.locationHint}</p></div><button className="btn secondary small" onClick={locate}><LocateFixed size={15}/> {t.useLocation}</button></div>
    <div className="form-grid"><label>{t.city}<input value={city} onChange={e=>{setCity(e.target.value);setCoords(null);}} placeholder={t.cityPlaceholder}/></label><label>{t.method}<select value={method} onChange={e=>setMethod(e.target.value)}><option value="5">{t.methods[0]}</option><option value="4">{t.methods[1]}</option><option value="3">{t.methods[2]}</option><option value="2">{t.methods[3]}</option><option value="1">{t.methods[4]}</option></select></label></div>
    {coords&&<small>يُستخدم الموقع الجغرافي لهذا الجهاز بدل المدينة.</small>}
   </div>
   <div className="panel prayer-times"><div className="panel-head"><div><h2><Clock3 size={19}/> {t.times}</h2><p>{new Date(now).toLocaleDateString(language==="zh"?"zh-CN":language,{weekday:"long",year:"numeric",month:"long",day:"numeric"})} {hijri&&" · "+hijri}</p></div></div>
    {loading?<p>{t.loading}</p>:error?<p className="auth-notice">{error}</p>:timings?<><div className="prayer-grid">{PRAYERS.map(key=><div key={key} className={upcoming?.label===t.prayers[key]?"prayer-time-card next":"prayer-time-card"}><span>{t.prayers[key]}</span><b dir="ltr">{String(timings[key]||"—").split(" ")[0]}</b>{upcoming?.label===t.prayers[key]&&<small>{t.next}</small>}</div>)}</div>{upcoming&&<div className="prayer-next">{t.next}: <b>{upcoming.label}</b> · {t.remaining} <b>{nextCountdown}</b></div>}</>:<p>{t.fallback}</p>}
   </div>
   <div className="panel prayer-settings"><div className="panel-head"><div><h2><Bell size={19}/> {t.reminders}</h2><p>{t.reminderHint}</p></div></div>
    <div className="prayer-setting-row"><div><b>{t.prayerAlert}</b><small>{t.prayerDesc}</small></div><button className={notifications?"btn primary":"btn secondary"} onClick={async()=>{if(notifications)setNotifications(false);else if(await enableNotifications())setNotifications(true);}}>{notifications?t.disable:t.enable}</button></div>
    <div className="prayer-setting-row"><div><b>{t.hourly}</b><small>{t.hourlyDesc}</small></div><button className={hourly?"btn primary":"btn secondary"} onClick={async()=>{if(hourly)setHourly(false);else if(await enableNotifications())setHourly(true);}}>{hourly?t.disable:t.enable}</button></div>
    {lastDhikr&&<div className="dhikr-card"><MoonStar size={20}/><b>{lastDhikr}</b></div>}
    <p className="prayer-footnote"><BellOff size={14}/> الإشعارات لا تعمل بعد إغلاق المتصفح بالكامل أو إيقاف النظام لها؛ لم نطلب صلاحية الموقع أو الإشعارات تلقائيًا.</p>
   </div>
   {notice&&<p className="auth-notice" role="status">{notice}</p>}
 </section>;
}
