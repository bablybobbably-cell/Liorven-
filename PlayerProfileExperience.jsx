import React, { useEffect, useMemo, useState } from "react";
import { Activity, Apple, BookOpen, Download, ExternalLink, FileText, Gamepad2, Home, Images, LockKeyhole, MessageCircle, Phone, Printer, QrCode, ShieldCheck, Trophy, Upload, Video } from "lucide-react";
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

export default function PlayerProfileExperience({ user, profile, onOpenCommunication, playerHistory = null, mediaPlayerId = null, organizationId = null, supabaseClient = null, selfProfile = false }) {
  const [tab,setTab]=useState("overview");
  const [printMode,setPrintMode]=useState("");
  const [quizIndex,setQuizIndex]=useState(0);
  const [quizAnswer,setQuizAnswer]=useState(null);
  const [quizScore,setQuizScore]=useState(0);
  const [quizDone,setQuizDone]=useState(false);
  const [analysisUrl,setAnalysisUrl]=useState("");
  const nutritionKey = `liorven-nutrition:${user?.id || "demo"}`;
  const [meals,setMeals]=useState(()=>{
    try { return JSON.parse(localStorage.getItem(nutritionKey) || '{"breakfast":"","snack":"","lunch":"","dinner":""}'); }
    catch { return { breakfast:"", snack:"", lunch:"", dinner:"" }; }
  });
  const [mediaItems,setMediaItems]=useState([]);
  const [mediaLoading,setMediaLoading]=useState(false);
  const [mediaBusy,setMediaBusy]=useState(false);
  const [mediaNotice,setMediaNotice]=useState("");
  const [registrationRecord,setRegistrationRecord]=useState(null);
  const [registrationAffiliations,setRegistrationAffiliations]=useState([]);
  const [registrationDocuments,setRegistrationDocuments]=useState([]);
  const [registrationLoading,setRegistrationLoading]=useState(false);
  const [registrationNotice,setRegistrationNotice]=useState("");
  const displayName=profile?.display_name || user?.user_metadata?.display_name || "لاعب LIORVEN";
  const position=profile?.primary_position || profile?.position || "غير محدد";
  const nationality=profile?.nationality || "غير محددة";
  const passportFields=useMemo(()=>[
    ["الاسم الرياضي",displayName],
    ["المركز الأساسي",position],
    ["المركز الثانوي",profile?.secondary_position || "غير مسجل"],
    ["الجنسية",nationality],
    ["تاريخ الميلاد",profile?.birth_date || "غير مسجل"],
    ["الطول",profile?.height_cm ? profile.height_cm+" سم" : "غير مسجل"],
    ["الوزن",profile?.weight_kg ? profile.weight_kg+" كجم" : "غير مسجل"],
    ["القدم المفضلة",profile?.dominant_foot || "غير مسجل"],
    ["النادي / الفريق",profile?.club_name || profile?.team_name || "يظهر بعد ربط الانتماء"],
    ["الرقم الرياضي",profile?.jersey_number || "غير مسجل"]
  ],[displayName,position,nationality,profile]);
  const playerSkills = Array.isArray(profile?.skills) ? profile.skills : Array.isArray(profile?.football_skills) ? profile.football_skills : [];
  const playerAchievements = Array.isArray(profile?.achievements) ? profile.achievements : Array.isArray(profile?.honors) ? profile.honors : [];
  const recordedMatches = Array.isArray(playerHistory?.matches) ? playerHistory.matches : [];
  const playedMatches = recordedMatches.filter(match=>match.participation_status==="played");
  const seasonTotals = playedMatches.reduce((totals,match)=>({
    appearances:totals.appearances+1,
    goals:totals.goals+Number(match.goals||0),
    assists:totals.assists+Number(match.assists||0),
    minutes:totals.minutes+Number(match.minutes_played||0)
  }),{appearances:0,goals:0,assists:0,minutes:0});
  const perAppearance = value => seasonTotals.appearances ? (value/seasonTotals.appearances).toFixed(1) : "—";

  useEffect(()=>{
    try { localStorage.setItem(nutritionKey, JSON.stringify(meals)); }
    catch { /* local storage may be unavailable; retain current session values */ }
  },[nutritionKey,meals]);
  useEffect(()=>{
    let alive=true;
    async function loadOwnRegistration(){
      if(!selfProfile || !user?.id || !supabaseClient){
        setRegistrationRecord(null);setRegistrationAffiliations([]);setRegistrationDocuments([]);
        setRegistrationLoading(false);return;
      }
      setRegistrationLoading(true);setRegistrationNotice("");
      const [recordResult,affiliationResult,documentResult]=await Promise.all([
        supabaseClient.from("player_records")
          .select("user_id,date_of_birth,playing_position,registration_status,verified_at,rejection_reason,submitted_at,contact_phone")
          .eq("user_id",user.id).maybeSingle(),
        supabaseClient.from("player_affiliations")
          .select("id,entity_type,organization_id,academy_id,status,joined_at")
          .eq("player_user_id",user.id).order("joined_at",{ascending:false}),
        supabaseClient.from("player_documents")
          .select("id,document_type,review_status,rejection_reason,submitted_at")
          .eq("player_user_id",user.id).order("submitted_at",{ascending:false})
      ]);
      if(!alive)return;
      if(recordResult.error || affiliationResult.error || documentResult.error){
        setRegistrationNotice("تعذر تحميل بعض بيانات التسجيل والانتماء وفق صلاحيات الحساب. لم نعرض بيانات بديلة أو تقديرية.");
      }
      setRegistrationRecord(recordResult.error?null:recordResult.data||null);
      setRegistrationAffiliations(affiliationResult.error?[]:affiliationResult.data||[]);
      setRegistrationDocuments(documentResult.error?[]:documentResult.data||[]);
      setRegistrationLoading(false);
    }
    loadOwnRegistration();
    return ()=>{alive=false;};
  },[selfProfile,user?.id,supabaseClient]);
  useEffect(()=>{
    let alive=true;
    async function loadMedia(){
      if(!supabaseClient || !organizationId || !mediaPlayerId){setMediaItems([]);setMediaLoading(false);return;}
      setMediaLoading(true);setMediaNotice("");
      const {data,error}=await supabaseClient.from("player_personal_media")
        .select("id,player_id,title,kind,mime_type,size_bytes,created_at,object_path,bucket_name")
        .eq("organization_id",organizationId).eq("player_id",mediaPlayerId)
        .order("created_at",{ascending:false}).limit(100);
      if(!alive)return;
      if(error){setMediaItems([]);setMediaNotice("تعذر تحميل ملفات اللاعب وفق صلاحيات الحساب: "+error.message);}
      else setMediaItems(data||[]);
      setMediaLoading(false);
    }
    loadMedia();
    return ()=>{alive=false;};
  },[supabaseClient,organizationId,mediaPlayerId]);
  async function uploadPlayerMedia(event){
    const file=event.target.files?.[0];event.target.value="";
    if(!file)return;
    if(!supabaseClient||!organizationId||!mediaPlayerId){setMediaNotice("رفع الملفات من هذه الصفحة يحتاج ربط سجل اللاعب بمكتبة المؤسسة.");return;}
    const allowed=["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime","application/pdf"];
    if(!allowed.includes(file.type)){setMediaNotice("المسموح: صور JPG وPNG وWebP وGIF، وفيديو MP4 وWebM وMOV، وPDF.");return;}
    if(file.size>100*1024*1024){setMediaNotice("الحد الأقصى لحجم الملف 100 ميجابايت.");return;}
    setMediaBusy(true);setMediaNotice("");
    const bucket="liorven-player-media";
    const safeName=file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-90)||"file";
    const path=`${organizationId}/${mediaPlayerId}/${crypto.randomUUID()}-${safeName}`;
    const {error:uploadError}=await supabaseClient.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){setMediaNotice("تعذر رفع الملف: "+uploadError.message);setMediaBusy(false);return;}
    const kind=file.type.startsWith("image/")?"image":file.type.startsWith("video/")?"video":"document";
    const {error:rowError}=await supabaseClient.from("player_personal_media").insert({
      organization_id:organizationId,player_id:mediaPlayerId,uploaded_by:user?.id||null,
      bucket_name:bucket,object_path:path,kind,title:file.name,mime_type:file.type,size_bytes:file.size
    });
    if(rowError){
      await supabaseClient.storage.from(bucket).remove([path]);
      setMediaNotice("أُلغي رفع الملف لأن حفظ بياناته لم يكتمل: "+rowError.message);
    }else{
      const {data}=await supabaseClient.from("player_personal_media")
        .select("id,player_id,title,kind,mime_type,size_bytes,created_at,object_path,bucket_name")
        .eq("organization_id",organizationId).eq("player_id",mediaPlayerId)
        .order("created_at",{ascending:false}).limit(100);
      setMediaItems(data||[]);setMediaNotice("تم رفع الملف إلى مكتبة اللاعب الخاصة.");
    }
    setMediaBusy(false);
  }
  async function openPlayerMedia(item,download=false){
    if(!supabaseClient)return;
    const bucket=item.bucket_name||"liorven-player-media";
    const {data,error}=await supabaseClient.storage.from(bucket).createSignedUrl(item.object_path,60,download?{download:item.title||true}:{});
    if(error){setMediaNotice("تعذر إنشاء رابط آمن للملف: "+error.message);return;}
    if(download){
      const link=document.createElement("a");link.href=data.signedUrl;link.download=item.title||"";link.rel="noopener noreferrer";link.click();
    }else window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }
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
    ["overview","نظرة عامة",Activity],["career","المسيرة والإحصائيات",Trophy],["skills","المهارات والإنجازات",Trophy],["media","الصور والفيديوهات",Images],["passports","الجواز الكروي",Trophy],
    ["nutrition","البرنامج الغذائي",Apple],["games","الألعاب",Gamepad2],
    ["analysis","تحليل المباريات",Video],["clubs","الأندية الرياضية",BookOpen],["registration","التسجيل والانتماء",ShieldCheck],["calls","المكالمات",Phone]
  ];
  return <div className="player-experience" dir="rtl">
    <header className="player-experience-hero">
      <div className="player-hero-topline">
        <div className="player-experience-brand"><span className="player-experience-mark">L</span><span><b>LIORVEN</b><small>GLOBAL FOOTBALL PLATFORM</small></span></div>
        <span className="player-profile-label"><ShieldCheck size={14}/> PLAYER IDENTITY</span>
      </div>
      <div className="player-hero-main">
        <div className="player-avatar-frame"><span>{displayName.trim().charAt(0)||"L"}</span><i><Trophy size={13}/></i></div>
        <div className="player-hero-copy">
          <div className="player-eyebrow">OFFICIAL PLAYER PROFILE</div>
          <h2>{displayName}</h2>
          <div className="player-hero-meta"><span><Activity size={14}/>{position}</span><span><ShieldCheck size={14}/>{nationality}</span>{profile?.jersey_number&&<span><Trophy size={14}/>#{profile.jersey_number}</span>}</div>
        </div>
        <div className="player-hero-seal"><Trophy size={25}/><b>PLAYER</b><small>LIORVEN IDENTITY</small></div>
      </div>
      <div className="player-hero-bottom"><span>ملف اللاعب الرياضي</span><span>الهوية الرسمية · كحلي ملكي وذهبي</span></div>
    </header>
    <nav className="player-experience-tabs" aria-label="أقسام صفحة اللاعب">
      {tabs.map(([id,label,Icon])=><button key={id} type="button" aria-current={tab===id?"page":undefined} title={label} className={tab===id?"active":""} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}
    </nav>
    {tab!=="overview"&&<div className="player-section-return"><button type="button" className="player-action-button" onClick={()=>setTab("overview")}><Home size={16}/> العودة إلى لوحة اللاعب</button></div>}

    {tab==="overview"&&<>
      <section className="player-overview-intro">
        <div><span className="player-eyebrow">PLAYER DASHBOARD</span><h3>لوحة اللاعب</h3><p>كل ملفك الرياضي وأدواتك الأساسية في مكان واحد.</p></div>
        <div className="player-overview-id"><span>PLAYER</span><b>{profile?.jersey_number ? "#"+profile.jersey_number : "LIORVEN"}</b></div>
      </section>
      <section className="player-identity-panel">
        <div className="player-identity-heading"><div><span className="player-eyebrow">PLAYER SNAPSHOT</span><h3>ملخص الهوية الرياضية</h3></div><ShieldCheck size={21}/></div>
        <div className="player-identity-facts">
          <div><small>الاسم الرياضي</small><b>{displayName}</b></div>
          <div><small>المركز الأساسي</small><b>{position}</b></div>
          <div><small>الجنسية</small><b>{nationality}</b></div>
          <div><small>النادي / الفريق</small><b>{profile?.club_name || profile?.team_name || "لم يُسجل بعد"}</b></div>
          {profile?.secondary_position&&<div><small>المركز الثانوي</small><b>{profile.secondary_position}</b></div>}
          {profile?.jersey_number&&<div><small>رقم القميص</small><b>#{profile.jersey_number}</b></div>}
          {profile?.height_cm&&<div><small>الطول</small><b>{profile.height_cm} سم</b></div>}
          {profile?.weight_kg&&<div><small>الوزن</small><b>{profile.weight_kg} كجم</b></div>}
          {profile?.dominant_foot&&<div><small>القدم المفضلة</small><b>{profile.dominant_foot}</b></div>}
          {profile?.birth_date&&<div><small>تاريخ الميلاد</small><b>{profile.birth_date}</b></div>}
        </div>
        <p className="player-identity-privacy"><LockKeyhole size={13}/> لا تعرض هذه اللوحة بيانات الاتصال أو المستندات الخاصة.</p>
      </section>
      <div className="player-overview-section-title"><div><span className="player-eyebrow">PLAYER SERVICES</span><h3>أقسام وخدمات اللاعب</h3></div><small>اختر القسم لفتحه</small></div>
      <div className="player-experience-grid">
        <article className="player-feature-card player-feature-primary"><div className="player-feature-icon"><Trophy/></div><h3>جواز السفر الكروي</h3><p>ملف رياضي منظم يعرّف اللاعب ويعرض بياناته العامة دون كشف معلوماته الخاصة.</p><button type="button" onClick={()=>setTab("passports")}>فتح الجواز</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Activity/></div><h3>المسيرة والإحصائيات</h3><p>المشاركات والأهداف وصناعة الأهداف والدقائق المسجلة فعليًا.</p><button type="button" onClick={()=>setTab("career")}>عرض المسيرة</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Trophy/></div><h3>المهارات والإنجازات</h3><p>عرض المهارات والإنجازات المسجلة في ملف اللاعب.</p><button type="button" onClick={()=>setTab("skills")}>عرض المهارات والإنجازات</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Images/></div><h3>الصور والفيديوهات</h3><p>مكتبة اللاعب لعرض ملفاته وتنزيلها وفق الصلاحيات المتاحة.</p><button type="button" onClick={()=>setTab("media")}>فتح المكتبة</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><ShieldCheck/></div><h3>التسجيل والانتماء</h3><p>متابعة بيانات التسجيل وحالة الانتماء الرياضي والمستندات.</p><button type="button" onClick={()=>setTab("registration")}>فتح التسجيل</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Apple/></div><h3>البرنامج الغذائي</h3><p>تنظيم الوجبات ومتابعة الإرشادات العامة، مع مراجعة مختص قبل أي خطة فردية.</p><button type="button" onClick={()=>setTab("nutrition")}>فتح البرنامج</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Gamepad2/></div><h3>الألعاب والتحديات</h3><p>تحديات معرفية كروية قصيرة لتنشيط فهم قوانين اللعبة واتخاذ القرار.</p><button type="button" onClick={()=>setTab("games")}>ابدأ التحدي</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Video/></div><h3>تحليل المباريات المحلية والأجنبية</h3><p>الوصول إلى مصادر تحليل المباريات المصرية والعربية والأوروبية والعالمية وغيرها.</p><button type="button" onClick={()=>setTab("analysis")}>تحليل المباريات الأجنبية والأوروبية وغيرها</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><BookOpen/></div><h3>الأندية الرياضية</h3><p>روابط الأندية الرياضية التسعة المحددة داخل المنصة.</p><button type="button" onClick={()=>setTab("clubs")}>عرض الأندية</button></article>
        <article className="player-feature-card"><div className="player-feature-icon"><Phone/></div><h3>التواصل</h3><p>الوصول إلى مركز الرسائل والبريد الصوتي وفق الصلاحيات.</p><button type="button" onClick={()=>setTab("calls")}>فتح التواصل</button></article>
      </div>
    </>}

    {tab==="career"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER CAREER</span><h3>المسيرة الرياضية والإحصائيات</h3><p>سجل المشاركات المسجل داخل المؤسسة الحالية فقط.</p></div><Trophy/></div>
      {playerHistory ? <>
        <h4 className="player-subheading">ملخص المشاركات المسجلة</h4>
        {playedMatches.length ? <div className="player-career-stats">
          <div><b>{seasonTotals.appearances}</b><small>مشاركات فعلية</small></div>
          <div><b>{seasonTotals.goals}</b><small>أهداف</small></div>
          <div><b>{seasonTotals.assists}</b><small>صناعة أهداف</small></div>
          <div><b>{seasonTotals.minutes}</b><small>دقائق لعب</small></div>
        </div> : <div className="player-inline-note">لا توجد مشاركات فعلية مسجلة لاحتساب ملخص الأداء.</div>}
        <h4 className="player-subheading">مؤشرات الأداء من السجل المتاح</h4>
        <div className="player-career-stats">
          <div><b>{perAppearance(seasonTotals.goals)}</b><small>هدف لكل مشاركة</small></div>
          <div><b>{perAppearance(seasonTotals.assists)}</b><small>صناعة لكل مشاركة</small></div>
          <div><b>{perAppearance(seasonTotals.minutes)}</b><small>دقيقة لكل مشاركة</small></div>
          <div><b>{playerHistory.matches?.length || 0}</b><small>مباريات في السجل</small></div>
        </div>
        {playerHistory.matches?.length>0 ? <div className="player-career-stats">
          <div><b>{playerHistory.matches.filter(x=>x.participation_status==="played").length}</b><small>مشاركات فعلية</small></div>
          <div><b>{playerHistory.matches.reduce((n,x)=>n+(x.participation_status==="played"?Number(x.goals||0):0),0)}</b><small>أهداف</small></div>
          <div><b>{playerHistory.matches.reduce((n,x)=>n+(x.participation_status==="played"?Number(x.assists||0):0),0)}</b><small>صناعة أهداف</small></div>
          <div><b>{playerHistory.matches.reduce((n,x)=>n+(x.participation_status==="played"?Number(x.minutes_played||0):0),0)}</b><small>دقائق لعب</small></div>
        </div> : <div className="player-inline-note">لا توجد مشاركات مباريات مسجلة لهذا اللاعب حتى الآن. لن نعرض أرقامًا تقديرية.</div>}
        <h4 className="player-subheading">الفرق والانتماءات داخل المؤسسة</h4>
        {playerHistory.memberships?.length ? <div className="player-career-table"><table><thead><tr><th>الفريق</th><th>من</th><th>حتى</th><th>الحالة</th></tr></thead><tbody>{playerHistory.memberships.map(m=><tr key={m.id}><td>{m.teams?.name||"فريق غير محدد"}</td><td>{m.joined_on||"—"}</td><td>{m.left_on||"—"}</td><td>{m.left_on?"سابق":"حالي"}</td></tr>)}</tbody></table></div> : <p className="player-inline-note">لا توجد عضويات فرق مسجلة.</p>}
        <h4 className="player-subheading">سجل المباريات</h4>
        {playerHistory.matches?.length ? <div className="player-career-table"><table><thead><tr><th>التاريخ</th><th>المنافس</th><th>النتيجة</th><th>المشاركة</th><th>دقائق</th><th>أهداف</th><th>صناعة</th></tr></thead><tbody>{playerHistory.matches.map(row=>{const m=row.matches||{};return <tr key={row.id}><td>{m.starts_at?new Date(m.starts_at).toLocaleDateString("ar-EG"):"—"}</td><td>{m.opponent||"—"}</td><td>{m.team_score==null||m.opponent_score==null?"—":`${m.team_score} - ${m.opponent_score}`}</td><td>{row.participation_status==="played"?"شارك":row.selection_status==="starter"?"أساسي ولم يشارك":"احتياطي ولم يشارك"}</td><td>{row.participation_status==="played"?(row.minutes_played??0):0}</td><td>{row.participation_status==="played"?(row.goals??0):0}</td><td>{row.participation_status==="played"?(row.assists??0):0}</td></tr>;})}</tbody></table></div> : <p className="player-inline-note">لا توجد مباريات مسجلة بعد.</p>}
      </> : <div className="player-inline-note">سجل المباريات متاح حاليًا من ملف اللاعب الإداري المرتبط بالمؤسسة. لم يتم ربط حساب اللاعب الشخصي بهذا السجل بعد.</div>}
      <p className="player-feature-note">الأرقام محسوبة من سجلات التشكيل والمشاركة المسجلة فقط، ولا تشمل مؤسسات أو بطولات غير متصلة بـ LIORVEN.</p>
    </section>}

    {tab==="skills"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER SKILLS & HONORS</span><h3>المهارات والإنجازات</h3><p>يعرض هذا القسم المعلومات المسجلة في ملف اللاعب فقط، دون إضافة تقييمات أو إنجازات افتراضية.</p></div><Trophy/></div>
      <h4 className="player-subheading">المهارات الكروية</h4>
      {playerSkills.length ? <div className="player-career-stats">{playerSkills.map((skill,index)=><div key={skill.id||skill.name||index}><b>{typeof skill==="string"?skill:skill.name||skill.title||"مهارة مسجلة"}</b>{typeof skill==="object"&&skill.level&&<small>{skill.level}</small>}</div>)}</div> : <div className="player-inline-note">لا توجد مهارات مسجلة بعد. ستظهر هنا عند إضافتها إلى بيانات اللاعب.</div>}
      <h4 className="player-subheading">الإنجازات والبطولات</h4>
      {playerAchievements.length ? <div className="player-career-table"><table><thead><tr><th>الإنجاز</th><th>السنة</th><th>الجهة</th></tr></thead><tbody>{playerAchievements.map((item,index)=>{const entry=typeof item==="string"?{title:item}:item;return <tr key={entry.id||index}><td>{entry.title||entry.name||"إنجاز مسجل"}</td><td>{entry.year||"—"}</td><td>{entry.organization||entry.club||"—"}</td></tr>;})}</tbody></table></div> : <div className="player-inline-note">لا توجد إنجازات أو بطولات مسجلة بعد.</div>}
      <p className="player-feature-note">هذا القسم للعرض حاليًا؛ لم يتم ربط نموذج إضافة أو تعديل المهارات والإنجازات بقاعدة البيانات.</p>
    </section>}
    {tab==="registration"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER REGISTRATION</span><h3>بيانات التسجيل والانتماء الرياضي</h3><p>بيانات حساب اللاعب نفسه كما هي محفوظة في LIORVEN.</p></div><ShieldCheck/></div>
      {!selfProfile?<div className="player-inline-note">هذه البيانات خاصة بصاحب الحساب، ولا تُعرض من ملف إداري أو ملف لاعب آخر.</div>:registrationLoading?<p className="player-inline-note">جارٍ تحميل بيانات التسجيل...</p>:<>
        {registrationRecord?<div className="player-career-stats">
          <div><b>{registrationRecord.registration_status==="approved"?"معتمد":registrationRecord.registration_status==="submitted"?"قيد المراجعة":registrationRecord.registration_status==="rejected"?"يحتاج استكمالًا":"غير مكتمل"}</b><small>حالة التسجيل</small></div>
          <div><b>{registrationRecord.date_of_birth||"—"}</b><small>تاريخ الميلاد</small></div>
          <div><b>{registrationRecord.playing_position||"—"}</b><small>المركز المسجل</small></div>
          <div><b>{registrationRecord.verified_at?"تم التحقق":"لم يتم التحقق"}</b><small>اعتماد الهوية</small></div>
        </div>:<div className="player-inline-note">لا يوجد سجل تسجيل لاعب مرتبط بهذا الحساب حتى الآن.</div>}
        {registrationRecord?.rejection_reason&&<div className="player-inline-note">ملاحظات المراجعة: {registrationRecord.rejection_reason}</div>}
        <h4 className="player-subheading">مستندات إثبات الهوية</h4>
        {registrationDocuments.length?<div className="player-career-table"><table><thead><tr><th>نوع المستند</th><th>الحالة</th><th>تاريخ الإرسال</th><th>ملاحظة</th></tr></thead><tbody>{registrationDocuments.map(doc=><tr key={doc.id}><td>{doc.document_type==="identity"?"إثبات هوية":doc.document_type}</td><td>{doc.review_status==="approved"?"معتمد":doc.review_status==="rejected"?"مرفوض":doc.review_status==="pending"?"قيد المراجعة":doc.review_status}</td><td>{doc.submitted_at?new Date(doc.submitted_at).toLocaleDateString("ar-EG"):"—"}</td><td>{doc.rejection_reason||"—"}</td></tr>)}</tbody></table></div>:<p className="player-inline-note">لا توجد مستندات مسجلة.</p>}
        <h4 className="player-subheading">الانتماءات الرياضية</h4>
        {registrationAffiliations.length?<div className="player-career-table"><table><thead><tr><th>النوع</th><th>الحالة</th><th>تاريخ التسجيل</th></tr></thead><tbody>{registrationAffiliations.map(item=><tr key={item.id}><td>{item.entity_type==="club"?"نادي":item.entity_type==="academy"?"أكاديمية":"جهة رياضية"}</td><td>{item.status==="active"?"نشط":item.status==="pending"?"قيد المراجعة":item.status==="rejected"?"مرفوض":item.status||"—"}</td><td>{item.joined_at?new Date(item.joined_at).toLocaleDateString("ar-EG"):"—"}</td></tr>)}</tbody></table></div>:<p className="player-inline-note">لا توجد انتماءات موثقة مرتبطة بهذا الحساب. يمكن أن يكون اسم النادي المدخل في طلب الربط غير موثق حتى تتم مراجعته.</p>}
        <div className="player-inline-note">حالة التسجيل لا تعني تلقائيًا اعتماد النادي أو الأكاديمية. بيانات الهاتف والمستندات لا تظهر في الجواز العام.</div>
      </>}
      {registrationNotice&&<p className="player-media-notice" role="status">{registrationNotice}</p>}
    </section>}
    {tab==="media"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER MEDIA VAULT</span><h3>الصور والفيديوهات والمستندات</h3><p>ملفات اللاعب الخاصة مع إمكانية العرض والتنزيل.</p></div><Images/></div>
      {mediaPlayerId&&organizationId&&supabaseClient ? <>
        <label className="player-media-upload"><Upload size={16}/>{mediaBusy?"جارٍ الرفع...":"رفع صورة أو فيديو أو PDF"}<input type="file" accept="image/*,video/*,application/pdf" onChange={uploadPlayerMedia} disabled={mediaBusy}/></label>
        {mediaLoading?<p className="player-inline-note">جارٍ تحميل ملفات اللاعب...</p>:mediaItems.length?<div className="player-media-list">{mediaItems.map(item=><article key={item.id} className="player-media-item"><div className="player-media-type">{item.kind==="image"?<Images/>:item.kind==="video"?<Video/>:<FileText/>}</div><div className="player-media-details"><b>{item.title}</b><small>{item.kind==="image"?"صورة":item.kind==="video"?"فيديو":"مستند"} · {(Number(item.size_bytes||0)/1048576).toFixed(2)} MB · {new Date(item.created_at).toLocaleDateString("ar-EG")}</small></div><div className="player-media-actions"><button type="button" onClick={()=>openPlayerMedia(item,false)}>عرض</button><button type="button" onClick={()=>openPlayerMedia(item,true)}><Download size={14}/> تنزيل</button></div></article>)}</div>:<p className="player-inline-note">لا توجد ملفات مضافة لهذا اللاعب حتى الآن.</p>}
      </> : <div className="player-inline-note">المكتبة السحابية موجودة في LIORVEN، لكن هذا العرض الشخصي لم يُربط بعد بمعرّف سجل اللاعب داخل المؤسسة. لن نعرض ملفات لاعب آخر أو نستخدم معرّفًا غير مؤكد.</div>}
      {mediaNotice&&<p className="player-media-notice" role="status">{mediaNotice}</p>}
      <p className="player-feature-note">روابط العرض والتنزيل مؤقتة لمدة دقيقة، وتظل صلاحيات التخزين وقاعدة البيانات هي التي تحدد من يستطيع الوصول.</p>
    </section>}
    {tab==="passports"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER IDENTITY</span><h3>جواز السفر الكروي</h3><p>نسختان منفصلتان: عامة للتعريف، وخاصة للاستخدام المصرح به.</p></div><ShieldCheck/></div>
      <div className="player-passport-grid">
        <article className={"player-passport player-passport-public "+(printMode==="public"?"player-passport-print-target":"")}>
          <div className="player-passport-top"><b>LIORVEN</b><span>GLOBAL FOOTBALL PASSPORT</span></div>
          <div className="player-passport-title"><Trophy/><div><small>جواز سفر كروي عام</small><h4>{displayName}</h4></div></div>
          <div className="player-passport-fields">{passportFields.map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
          <div className="player-passport-bottom"><span>نسخة عامة</span><span>لا تعرض بيانات الاتصال أو المستندات</span></div>
          <button type="button" className="player-print-button" onClick={()=>printPassport("public")}><Printer size={16}/> طباعة الجواز العام</button>
        </article>
        <article className={"player-passport player-passport-private "+(printMode==="private"?"player-passport-print-target":"")}>
          <div className="player-passport-top"><b>LIORVEN</b><span>PRIVATE PLAYER RECORD</span></div>
          <div className="player-passport-title"><LockKeyhole/><div><small>جواز سفر كروي خاص</small><h4>{displayName}</h4></div></div>
          <div className="player-passport-fields">{[...passportFields,["البريد الإلكتروني",user?.email||"غير متاح"],["معرّف الحساب",user?.id ? "محفوظ داخل النظام" : "غير متاح"]].map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
          <div className="player-private-warning"><LockKeyhole size={15}/> خاص باللاعب والجهات المخوّلة فقط. لا يُنشر كرابط عام.</div>
          <button type="button" className="player-print-button" onClick={()=>printPassport("private")}><Printer size={16}/> طباعة الجواز الخاص</button>
        </article>
      </div>
      <div className="player-qr-notice"><QrCode size={24}/><div><b>رمز QR الشخصي</b><p>لم يتم توليد رمز قابل للمسح بعد؛ يجب أولًا تفعيل رابط عام آمن للملف، ثم ربط الرمز به دون تضمين أي بيانات خاصة.</p></div></div>
      <p className="player-feature-note">هذه معاينة تشغيلية للواجهة. بيانات الاعتماد والرقم الرسمي للجواز لا تُنشأ إلا بعد ربطها بمصدر اعتماد فعلي.</p>
    </section>}

    {tab==="nutrition"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER WELLNESS</span><h3>البرنامج الغذائي</h3><p>منظم يومي للوجبات يمكن تعبئته ومراجعته مع ولي الأمر أو أخصائي التغذية.</p></div><Apple/></div>
      <div className="player-nutrition-alert"><ShieldCheck size={18}/><p>إرشادات تنظيمية عامة فقط. لا تُعد هذه الصفحة حمية علاجية أو توصية بسعرات أو مكملات. أي خطة فردية، خصوصًا للقُصّر، تعتمد من أخصائي تغذية وبموافقة ولي الأمر.</p></div>
      <div className="player-meal-grid">{[["breakfast","الإفطار"],["snack","وجبة خفيفة"],["lunch","الغداء"],["dinner","العشاء"]].map(([key,label])=><label key={key}>{label}<textarea rows="3" value={meals[key]} onChange={e=>setMeals(v=>({...v,[key]:e.target.value}))} placeholder="اكتب الوجبة أو الملاحظات..."/></label>)}</div>
      <div className="player-inline-note">تُحفظ الملاحظات محليًا على هذا الجهاز وداخل هذا الحساب في المتصفح فقط؛ لا تتم مزامنتها سحابيًا أو بين الأجهزة. لا تستخدمها لتسجيل بيانات طبية أو معلومات حساسة.</div>
    </section>}

    {tab==="games"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">FOOTBALL IQ</span><h3>الألعاب والتحديات الكروية</h3><p>تحدي معلومات سريع للاعبين.</p></div><Gamepad2/></div>
      <div className="player-quiz-card">
        <div className="player-quiz-meta"><span>تحدي معلومات كرة القدم</span><span>{quizDone?QUIZ.length:quizIndex+1} / {QUIZ.length}</span></div>
        {!quizDone?<><h4>{QUIZ[quizIndex].q}</h4><div className="player-quiz-options">{QUIZ[quizIndex].a.map((answer,index)=><button type="button" key={answer} className={quizAnswer===index?"selected":""} onClick={()=>setQuizAnswer(index)}>{answer}</button>)}</div><button type="button" className="player-action-button" disabled={quizAnswer===null} onClick={nextQuestion}>{quizIndex===QUIZ.length-1?"إنهاء التحدي":"السؤال التالي"}</button></>:<div className="player-quiz-result"><Trophy size={30}/><h4>نتيجتك: {quizScore} من {QUIZ.length}</h4><button type="button" className="player-action-button" onClick={()=>{setQuizIndex(0);setQuizAnswer(null);setQuizScore(0);setQuizDone(false);}}>إعادة اللعب</button></div>}
      </div>
    </section>}

    {tab==="analysis"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">MATCH ANALYSIS</span><h3>تحليل المباريات المحلية والأجنبية والأوروبية</h3><p>مصادر مباريات وتحليلات من مصر والدوريات العربية والأوروبية والعالمية وغيرها.</p></div><Video/></div>
      <div className="player-external-analysis"><label>رابط التحليل أو المباراة<input type="url" value={analysisUrl} onChange={e=>setAnalysisUrl(e.target.value)} placeholder="https://..."/></label><button type="button" className="player-action-button" onClick={openAnalysis} disabled={!analysisUrl.trim()}><ExternalLink size={16}/> فتح المصدر الخارجي</button></div>
      <div className="player-inline-note">الربط الآلي بمزودي التحليل واستخراج الإحصائيات أو تحليل الفيديو لم يُفعّل بعد؛ هذه الأداة تفتح المصدر الذي تحدده فقط.</div>
    </section>}

    {tab==="clubs"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">OFFICIAL CLUB DIRECTORY</span><h3>الأندية الرياضية</h3><p>روابط الأندية التسعة المحددة لصفحات اللاعبين والمدربين.</p></div><BookOpen/></div>
      <div className="player-club-grid">{CLUBS.map(club=><a key={club.name} href={club.url} target="_blank" rel="noopener noreferrer" className="player-club-link"><span>{club.name}</span><small>{club.official?"الموقع الرسمي للنادي":"دليل اتحاد الكرة — رابط النادي الرسمي قيد التحقق"}</small><ExternalLink size={15}/></a>)}</div>
    </section>}

    {tab==="calls"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER COMMUNICATION</span><h3>المكالمات الصوتية والمرئية</h3><p>التواصل داخل LIORVEN عبر الإنترنت مع الحسابات المسموح بها، دون إظهار رقم الهاتف.</p></div><Phone/></div>
      <div className="player-call-status">
        <div><Phone/><b>المكالمات الصوتية</b><small>تُحسب بالدقائق من رصيد المكالمات الصوتية.</small><button type="button" className="player-action-button" disabled title="تفعيل الاتصال بعد ربط خدمة المكالمات الآمنة">بدء مكالمة صوتية</button></div>
        <div><Video/><b>مكالمات الفيديو</b><small>تُحسب بالدقائق من رصيد مكالمات الفيديو.</small><button type="button" className="player-action-button" disabled title="تفعيل الاتصال بعد ربط خدمة المكالمات الآمنة">بدء مكالمة فيديو</button></div>
        <div><MessageCircle/><b>الرسائل والبريد الصوتي</b><small>لا تستهلك دقائق المكالمات.</small><button type="button" className="player-action-button" onClick={onOpenCommunication} disabled={!onOpenCommunication}>فتح مركز التواصل</button></div>
      </div>
      <div className="player-package-usage">
        <div className="player-section-heading"><div><h4>استهلاك باقة المكالمات</h4><p>الباقة الإضافية المعتمدة مبدئيًا: 20 جنيهًا، قابلة للتجديد خلال الشهر.</p></div></div>
        <div className="player-career-stats">
          <div><b>20 دقيقة</b><small>رصيد المكالمات الصوتية عند تفعيل الباقة</small></div>
          <div><b>5 دقائق</b><small>رصيد مكالمات الفيديو عند تفعيل الباقة</small></div>
        </div>
        <p className="player-inline-note">عداد الدقائق المستهلكة والمتبقية سيظهر هنا بعد ربط سجل الباقة والمكالمات. الأرقام أعلاه هي المخصص في الباقة وليست رصيدًا مباشرًا أو تأكيدًا للدفع.</p>
      </div>
      <p className="player-feature-note">أزرار الاتصال ظاهرة لكن غير مفعّلة حاليًا؛ يلزم ربط خدمة اتصال آمنة وتسجيل مدة المكالمة وخصم الدقائق فعليًا، مع تطبيق أذونات الميكروفون والكاميرا وموافقات ولي الأمر للقاصر.</p>
    </section>}
    <div className="player-experience-footer">LIORVEN · هوية رياضية موحدة للاعب</div>
  </div>;
}
