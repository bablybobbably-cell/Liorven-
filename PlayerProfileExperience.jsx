import React, { useEffect, useMemo, useState } from "react";
import { Activity, Apple, BookOpen, CalendarDays, ExternalLink, Gamepad2, LockKeyhole, MessageCircle, Phone, Printer, QrCode, ShieldCheck, Trophy, Video } from "lucide-react";
import "./player-profile.css";

const EFA_CLUBS = "https://www.efa.com.eg/ar/%D8%A3%D9%86%D8%AF%D9%8A%D8%A9/";
const CLUBS = [
  { name:"الاتحاد السكندري", url:"https://www.itthadalexsc.com/", official:true },
  { name:"سموحة السكندري", url:"https://smouhasportingclub.com/", official:true },
  { name:"سبورتنج السكندري", url:EFA_CLUBS, official:false },
  { name:"الأوليمبي السكندري", url:EFA_CLUBS, official:false },
  { name:"حرس الحدود", url:EFA_CLUBS, official:false },
  { name:"الأهلي القاهري", url:"https://www.alahlyegypt.com/ar", official:true },
  { name:"الزمالك القاهري", url:"https://www.zamaleksc.com/", official:true },
  { name:"زد القاهري", url:"https://zedfootballclub.com/", official:true },
  { name:"إنبي القاهري", url:EFA_CLUBS, official:false }
];

const QUIZ = [
  { q:"كم لاعبًا يبدأ به كل فريق مباراة كرة القدم داخل الملعب؟", a:["9 لاعبين","10 لاعبين","11 لاعبًا"], correct:2 },
  { q:"ما اسم التمريرة التي تضع زميلك في مواجهة فرصة تسجيل مباشرة؟", a:["تمريرة حاسمة","رمية تماس","تشتيت"], correct:0 },
  { q:"أي جزء من الجسم لا يجوز للاعب الميداني استخدامه عمدًا للعب الكرة؟", a:["الرأس","اليد والذراع","القدم"], correct:1 }
];

export default function PlayerProfileExperience({ user, profile, onOpenCommunication }) {
  const [tab,setTab]=useState("overview");
  const [printMode,setPrintMode]=useState("");
  const [quizIndex,setQuizIndex]=useState(0);
  const [quizAnswer,setQuizAnswer]=useState(null);
  const [quizScore,setQuizScore]=useState(0);
  const [quizDone,setQuizDone]=useState(false);
  const [analysisUrl,setAnalysisUrl]=useState("");
  const [meals,setMeals]=useState({ breakfast:"", snack:"", lunch:"", dinner:"" });
  const displayName=profile?.display_name || user?.user_metadata?.display_name || "لاعب LIORVEN";
  const position=profile?.primary_position || profile?.position || "غير محدد";
  const nationality=profile?.nationality || "غير محددة";
  const passportFields=useMemo(()=>[
    ["الاسم الرياضي",displayName],
    ["المركز",position],
    ["الجنسية",nationality],
    ["النادي / الفريق",profile?.club_name || profile?.team_name || "يظهر بعد ربط الانتماء"],
    ["الرقم الرياضي",profile?.jersey_number || "غير مسجل"]
  ],[displayName,position,nationality,profile]);

  useEffect(()=>{
    const clearPrintMode=()=>{document.body.classList.remove("liorven-print-public","liorven-print-private");setPrintMode("");};
    window.addEventListener("afterprint",clearPrintMode);
    return ()=>window.removeEventListener("afterprint",clearPrintMode);
  },[]);
  function printPassport(mode){
    setPrintMode(mode);
    document.body.classList.remove("liorven-print-public","liorven-print-private");
    document.body.classList.add(mode==="public"?"liorven-print-public":"liorven-print-private");
    window.setTimeout(()=>window.print(),100);
  }
  function nextQuestion(){
    if(quizAnswer===null)return;
    if(quizAnswer===QUIZ[quizIndex].correct)setQuizScore(v=>v+1);
    if(quizIndex===QUIZ.length-1){setQuizDone(true);return;}
    setQuizIndex(v=>v+1);setQuizAnswer(null);
  }
  function openAnalysis(){
    try{
      const url=new URL(analysisUrl);
      if(!["http:","https:"].includes(url.protocol))throw new Error("protocol");
      window.open(url.href,"_blank","noopener,noreferrer");
    }catch{window.alert("أدخل رابطًا صحيحًا يبدأ بـ https:// أو http://");}
  }
  const tabs=[
    ["overview","نظرة عامة",Activity],["passports","الجواز الكروي",Trophy],
    ["nutrition","البرنامج الغذائي",Apple],["games","الألعاب",Gamepad2],
    ["analysis","تحليلات خارجية",Video],["clubs","الأندية",BookOpen],["calls","المكالمات",Phone]
  ];
  return <div className="player-experience" dir="rtl">
    <header className="player-experience-hero">
      <div className="player-experience-brand"><span className="player-experience-mark">L</span><span><b>LIORVEN</b><small>PLAYER PROFILE</small></span></div>
      <div><div className="player-eyebrow">GLOBAL FOOTBALL PLAYER</div><h2>{displayName}</h2><p>{position} <span>•</span> {nationality}</p></div>
      <div className="player-hero-seal"><Trophy size={25}/><small>PLAYER</small></div>
    </header>
    <nav className="player-experience-tabs" aria-label="أقسام صفحة اللاعب">
      {tabs.map(([id,label,Icon])=><button key={id} type="button" className={tab===id?"active":""} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}
    </nav>

    {tab==="overview"&&<div className="player-experience-grid">
      <article className="player-feature-card player-feature-primary"><div className="player-feature-icon"><Trophy/></div><h3>جواز السفر الكروي</h3><p>ملف رياضي منظم يعرّف اللاعب ويعرض بياناته العامة دون كشف معلوماته الخاصة.</p><button onClick={()=>setTab("passports")}>فتح الجواز</button></article>
      <article className="player-feature-card"><div className="player-feature-icon"><Apple/></div><h3>البرنامج الغذائي</h3><p>تنظيم الوجبات ومتابعة الإرشادات العامة، مع مراجعة مختص قبل أي خطة فردية.</p><button onClick={()=>setTab("nutrition")}>فتح البرنامج</button></article>
      <article className="player-feature-card"><div className="player-feature-icon"><Gamepad2/></div><h3>الألعاب والتحديات</h3><p>تحديات معرفية كروية قصيرة لتنشيط فهم قوانين اللعبة واتخاذ القرار.</p><button onClick={()=>setTab("games")}>ابدأ التحدي</button></article>
      <article className="player-feature-card"><div className="player-feature-icon"><Video/></div><h3>تحليلات المباريات الخارجية</h3><p>فتح روابط التحليل الخارجي التي يضيفها اللاعب أو المدرب، دون ادعاء تحليل آلي غير متصل.</p><button onClick={()=>setTab("analysis")}>عرض التحليلات</button></article>
      <article className="player-feature-card"><div className="player-feature-icon"><BookOpen/></div><h3>الأندية</h3><p>روابط الأندية التي حُددت ضمن صفحة اللاعب، مع تمييز المواقع الرسمية عن دليل اتحاد الكرة.</p><button onClick={()=>setTab("clubs")}>عرض الأندية</button></article>
      <article className="player-feature-card"><div className="player-feature-icon"><Phone/></div><h3>التواصل والمكالمات</h3><p>الوصول إلى مركز الرسائل والبريد الصوتي. المكالمات الحية تحتاج مزود اتصال قبل تفعيلها.</p><button onClick={()=>setTab("calls")}>فتح التواصل</button></article>
    </div>}

    {tab==="passports"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER IDENTITY</span><h3>جواز السفر الكروي</h3><p>نسختان منفصلتان: عامة للتعريف، وخاصة للاستخدام المصرح به.</p></div><ShieldCheck/></div>
      <div className="player-passport-grid">
        <article className={"player-passport player-passport-public "+(printMode==="public"?"player-passport-print-target":"")}>
          <div className="player-passport-top"><b>LIORVEN</b><span>GLOBAL FOOTBALL PASSPORT</span></div>
          <div className="player-passport-title"><Trophy/><div><small>جواز سفر كروي عام</small><h4>{displayName}</h4></div></div>
          <div className="player-passport-fields">{passportFields.map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
          <div className="player-passport-bottom"><span>نسخة عامة</span><span>لا تعرض بيانات الاتصال أو المستندات</span></div>
          <button className="player-print-button" onClick={()=>printPassport("public")}><Printer size={16}/> طباعة الجواز العام</button>
        </article>
        <article className={"player-passport player-passport-private "+(printMode==="private"?"player-passport-print-target":"")}>
          <div className="player-passport-top"><b>LIORVEN</b><span>PRIVATE PLAYER RECORD</span></div>
          <div className="player-passport-title"><LockKeyhole/><div><small>جواز سفر كروي خاص</small><h4>{displayName}</h4></div></div>
          <div className="player-passport-fields">{[...passportFields,["البريد الإلكتروني",user?.email||"غير متاح"],["معرّف الحساب",user?.id ? "محفوظ داخل النظام" : "غير متاح"]].map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
          <div className="player-private-warning"><LockKeyhole size={15}/> خاص باللاعب والجهات المخوّلة فقط. لا يُنشر كرابط عام.</div>
          <button className="player-print-button" onClick={()=>printPassport("private")}><Printer size={16}/> طباعة الجواز الخاص</button>
        </article>
      </div>
      <div className="player-qr-notice"><QrCode size={24}/><div><b>رمز QR الشخصي</b><p>لم يتم توليد رمز قابل للمسح بعد؛ يجب أولًا تفعيل رابط عام آمن للملف، ثم ربط الرمز به دون تضمين أي بيانات خاصة.</p></div></div>
      <p className="player-feature-note">هذه معاينة تشغيلية للواجهة. بيانات الاعتماد والرقم الرسمي للجواز لا تُنشأ إلا بعد ربطها بمصدر اعتماد فعلي.</p>
    </section>}

    {tab==="nutrition"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER WELLNESS</span><h3>البرنامج الغذائي</h3><p>منظم يومي للوجبات يمكن تعبئته ومراجعته مع ولي الأمر أو أخصائي التغذية.</p></div><Apple/></div>
      <div className="player-nutrition-alert"><ShieldCheck size={18}/><p>إرشادات تنظيمية عامة فقط. لا تُعد هذه الصفحة حمية علاجية أو توصية بسعرات أو مكملات. أي خطة فردية، خصوصًا للقُصّر، تعتمد من أخصائي تغذية وبموافقة ولي الأمر.</p></div>
      <div className="player-meal-grid">{[["breakfast","الإفطار"],["snack","وجبة خفيفة"],["lunch","الغداء"],["dinner","العشاء"]].map(([key,label])=><label key={key}>{label}<textarea rows="3" value={meals[key]} onChange={e=>setMeals(v=>({...v,[key]:e.target.value}))} placeholder="اكتب الوجبة أو الملاحظات..."/></label>)}</div>
      <div className="player-inline-note">الملاحظات المدخلة هنا مؤقتة داخل الجلسة الحالية ولا تُحفظ في قاعدة البيانات أو على الجهاز بعد إغلاق الصفحة.</div>
    </section>}

    {tab==="games"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">FOOTBALL IQ</span><h3>الألعاب والتحديات الكروية</h3><p>تحدي معلومات سريع للاعبين.</p></div><Gamepad2/></div>
      <div className="player-quiz-card">
        <div className="player-quiz-meta"><span>تحدي معلومات كرة القدم</span><span>{quizDone?QUIZ.length:quizIndex+1} / {QUIZ.length}</span></div>
        {!quizDone?<><h4>{QUIZ[quizIndex].q}</h4><div className="player-quiz-options">{QUIZ[quizIndex].a.map((answer,index)=><button key={answer} className={quizAnswer===index?"selected":""} onClick={()=>setQuizAnswer(index)}>{answer}</button>)}</div><button className="player-action-button" disabled={quizAnswer===null} onClick={nextQuestion}>{quizIndex===QUIZ.length-1?"إنهاء التحدي":"السؤال التالي"}</button></>:<div className="player-quiz-result"><Trophy size={30}/><h4>نتيجتك: {quizScore} من {QUIZ.length}</h4><button className="player-action-button" onClick={()=>{setQuizIndex(0);setQuizAnswer(null);setQuizScore(0);setQuizDone(false);}}>إعادة اللعب</button></div>}
      </div>
    </section>}

    {tab==="analysis"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">MATCH ANALYSIS</span><h3>تحليلات المباريات الخارجية</h3><p>إضافة رابط لمباراة أو تقرير أو فيديو تحليل من مصدر خارجي.</p></div><Video/></div>
      <div className="player-external-analysis"><label>رابط التحليل أو المباراة<input type="url" value={analysisUrl} onChange={e=>setAnalysisUrl(e.target.value)} placeholder="https://..."/></label><button className="player-action-button" onClick={openAnalysis} disabled={!analysisUrl.trim()}><ExternalLink size={16}/> فتح المصدر الخارجي</button></div>
      <div className="player-inline-note">الربط الآلي بمزودي التحليل واستخراج الإحصائيات أو تحليل الفيديو لم يُفعّل بعد؛ هذه الأداة تفتح المصدر الذي تحدده فقط.</div>
    </section>}

    {tab==="clubs"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">OFFICIAL CLUB DIRECTORY</span><h3>الأندية</h3><p>الأندية التسعة المحددة لصفحات اللاعبين والمدربين.</p></div><BookOpen/></div>
      <div className="player-club-grid">{CLUBS.map(club=><a key={club.name} href={club.url} target="_blank" rel="noopener noreferrer" className="player-club-link"><span>{club.name}</span><small>{club.official?"الموقع الرسمي للنادي":"دليل اتحاد الكرة — رابط النادي الرسمي قيد التحقق"}</small><ExternalLink size={15}/></a>)}</div>
    </section>}

    {tab==="calls"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER COMMUNICATION</span><h3>المكالمات الصوتية والمرئية</h3><p>التواصل مع الحسابات المسموح بها وفق الخصوصية.</p></div><Phone/></div>
      <div className="player-call-status"><div><Phone/><b>المكالمات الصوتية الحية</b><small>غير مفعّلة بعد — يلزم ربط خدمة اتصال آمنة.</small></div><div><Video/><b>مكالمات الفيديو</b><small>غير مفعّلة بعد — يلزم ربط خدمة اتصال آمنة.</small></div><div><MessageCircle/><b>الرسائل والبريد الصوتي</b><small>متاحة من مركز التواصل الحالي وفق الصلاحيات.</small></div></div>
      <button className="player-action-button" onClick={onOpenCommunication} disabled={!onOpenCommunication}><MessageCircle size={16}/> فتح مركز التواصل</button>
      <p className="player-feature-note">لن يظهر زر اتصال فعلي قبل اختبار الاتصال المباشر، أذونات الميكروفون والكاميرا، موافقات ولي الأمر للقاصر، ومنع استقبال المكالمات غير المرغوبة.</p>
    </section>}
    <div className="player-experience-footer">LIORVEN · هوية رياضية موحدة للاعب</div>
  </div>;
}
