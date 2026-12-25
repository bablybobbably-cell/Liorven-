import React, { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Apple, BookOpen, Download, ExternalLink, FileText, Gamepad2, Home, Images, LockKeyhole, MessageCircle, MessageSquare, Phone, Printer, QrCode, ShieldCheck, Trophy, Upload, Video } from "lucide-react";
import QRCode from "qrcode";
import "./player-profile.css";

const POSITION_LABELS = {
  goalkeeper:"حارس مرمى",right_back:"ظهير أيمن",left_back:"ظهير أيسر",center_back:"قلب دفاع",
  defensive_midfielder:"وسط دفاعي",central_midfielder:"وسط ملعب",attacking_midfielder:"وسط هجومي",
  right_winger:"جناح أيمن",left_winger:"جناح أيسر",forward:"مهاجم"
};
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

const QUIZ_BANK = {
  rules:{label:"قوانين كرة القدم",questions:[
    {q:"كم لاعبًا يبدأ به كل فريق المباراة؟",a:["9 لاعبين","10 لاعبين","11 لاعبًا"],correct:2},
    {q:"متى تُحتسب ركلة ركنية؟",a:["عندما تخرج الكرة من خط المرمى بلمسة مدافع دون هدف","عندما تخرج من خط التماس","عند كل مخالفة"],correct:0},
    {q:"هل يمكن تسجيل هدف مباشرة من رمية تماس؟",a:["نعم دائمًا","لا","فقط في الشوط الثاني"],correct:1},
    {q:"ما القرار عند تعادل الفريقين في مباراة دوري عادية؟",a:["إعادة المباراة","نقطة لكل فريق","ركلات ترجيح دائمًا"],correct:1},
    {q:"كم دقيقة زمن الشوط الأصلي؟",a:["40 دقيقة","45 دقيقة","50 دقيقة"],correct:1}
  ]},
  tactics:{label:"الذكاء التكتيكي",questions:[
    {q:"ما الهدف الأساسي من الضغط العالي؟",a:["استعادة الكرة قرب مرمى المنافس","إبطاء المباراة فقط","التراجع قرب منطقة الجزاء"],correct:0},
    {q:"أي مساحة يستهدفها الجناح غالبًا عند التحرك للداخل؟",a:["الممر بين الظهير وقلب الدفاع","منطقة حارس المرمى","خط التماس فقط"],correct:0},
    {q:"ما فائدة التمرير من لمسة أو لمستين؟",a:["زيادة بطء اللعب","تسريع نقل الكرة وتقليل وقت ضغط المنافس","إيقاف اللعب"],correct:1},
    {q:"عند فقد الكرة في وسط الملعب، ما أول تصرف جماعي مناسب؟",a:["الوقوف ومشاهدة المنافس","الضغط المنظم أو استعادة الشكل الدفاعي","اندفاع كل اللاعبين للأمام"],correct:1},
    {q:"ما وظيفة لاعب الارتكاز الدفاعي غالبًا؟",a:["حماية العمق وربط الدفاع بالوسط","البقاء داخل منطقة الجزاء","تنفيذ رميات التماس فقط"],correct:0}
  ]},
  knowledge:{label:"معلومات كروية",questions:[
    {q:"ما اسم البطولة القارية الأبرز للمنتخبات في أوروبا؟",a:["كوبا أمريكا","بطولة أمم أوروبا","كأس آسيا"],correct:1},
    {q:"ما المقصود بالهاتريك؟",a:["تسجيل ثلاثة أهداف في مباراة","ثلاث تمريرات","ثلاث بطاقات"],correct:0},
    {q:"ما المركز الذي يرتدي غالبًا قفازات لحماية المرمى؟",a:["قلب الدفاع","حارس المرمى","الجناح"],correct:1},
    {q:"ما اسم المنطقة التي يُسمح فيها للحارس بمسك الكرة بيده؟",a:["دائرة المنتصف","منطقة الجزاء الخاصة بفريقه","منطقة الركنية"],correct:1},
    {q:"كم نقطة يحصل عليها الفريق عند الفوز في نظام الدوري المعتاد؟",a:["نقطة واحدة","نقطتان","ثلاث نقاط"],correct:2}
  ]}
};

export default function PlayerProfileExperience({ user, profile, onOpenCommunication, playerHistory = null, mediaPlayerId = null, organizationId = null, supabaseClient = null, selfProfile = false }) {
  const [tab,setTab]=useState("overview");
  const [printMode,setPrintMode]=useState("");
  const [quizIndex,setQuizIndex]=useState(0);
  const [quizAnswer,setQuizAnswer]=useState(null);
  const [quizScore,setQuizScore]=useState(0);
  const [quizDone,setQuizDone]=useState(false);
  const [quizCategory,setQuizCategory]=useState("rules");
  const [bestScores,setBestScores]=useState(()=>{try{return JSON.parse(localStorage.getItem(`liorven-game-best:${user?.id||"guest"}`)||"{}");}catch{return {};}});
  const quizQuestions=QUIZ_BANK[quizCategory]?.questions||QUIZ_BANK.rules.questions;
  const [analysisUrl,setAnalysisUrl]=useState("");
  const nutritionKey = `liorven-nutrition:${user?.id || "demo"}`;
  const [meals,setMeals]=useState(()=>{
    try { return JSON.parse(localStorage.getItem(nutritionKey) || '{"breakfast":"","snack":"","lunch":"","dinner":""}'); }
    catch { return { breakfast:"", snack:"", lunch:"", dinner:"" }; }
  });
  const [nutritionOwnerId,setNutritionOwnerId]=useState(user?.id||"demo");
  const [mediaItems,setMediaItems]=useState([]);
  const [mediaLoading,setMediaLoading]=useState(false);
  const [mediaBusy,setMediaBusy]=useState(false);
  const [mediaNotice,setMediaNotice]=useState("");
  const [avatarUrl,setAvatarUrl]=useState("");
  const [avatarBusy,setAvatarBusy]=useState(false);
  const [avatarNotice,setAvatarNotice]=useState("");
  const [passportQrUrl,setPassportQrUrl]=useState("");
  const [passportQrLoading,setPassportQrLoading]=useState(false);
  const [registrationRecord,setRegistrationRecord]=useState(null);
  const [registrationAffiliations,setRegistrationAffiliations]=useState([]);
  const [registrationDocuments,setRegistrationDocuments]=useState([]);
  const [registrationLoading,setRegistrationLoading]=useState(false);
  const [registrationNotice,setRegistrationNotice]=useState("");
  const [registrationDraft,setRegistrationDraft]=useState({date_of_birth:"",playing_position:"",secondary_position:"",nationality:"",jersey_number:"",preferred_foot:"",height_cm:"",weight_kg:""});
  const [registrationSaving,setRegistrationSaving]=useState(false);
  const [clubClaim,setClubClaim]=useState(null);
  const [clubClaimName,setClubClaimName]=useState("");
  const [clubClaimSaving,setClubClaimSaving]=useState(false);
  const [documentType,setDocumentType]=useState("identity");
  const [documentBusy,setDocumentBusy]=useState(false);
  const [ownedHistory,setOwnedHistory]=useState(null);
  const [historyLoading,setHistoryLoading]=useState(false);
  const [playerEntries,setPlayerEntries]=useState([]);
  const [entriesLoading,setEntriesLoading]=useState(false);
  const [entrySaving,setEntrySaving]=useState(false);
  const [entryNotice,setEntryNotice]=useState("");
  const [entryDraft,setEntryDraft]=useState({id:null,entry_type:"skill",title:"",level:"",year:"",organization:""});
  const displayName=profile?.display_name || user?.user_metadata?.display_name || "لاعب LIORVEN";
  const position=profile?.primary_position || profile?.position || POSITION_LABELS[registrationRecord?.playing_position] || "غير محدد";
  const nationality=profile?.nationality || "غير محددة";
  const passportFields=useMemo(()=>[
    ["الاسم الرياضي",displayName],
    ["المركز الأساسي",position],
    ["المركز الثانوي",profile?.secondary_position ? (POSITION_LABELS[profile.secondary_position] || profile.secondary_position) : (POSITION_LABELS[registrationRecord?.secondary_position] || "غير مسجل")],
    ["الجنسية",profile?.nationality || registrationRecord?.nationality || "غير محددة"],
    ["تاريخ الميلاد",profile?.birth_date || registrationRecord?.date_of_birth || "غير مسجل"],
    ["الطول",(profile?.height_cm ?? registrationRecord?.height_cm) ? (profile?.height_cm ?? registrationRecord?.height_cm)+" سم" : "غير مسجل"],
    ["الوزن",(profile?.weight_kg ?? registrationRecord?.weight_kg) ? (profile?.weight_kg ?? registrationRecord?.weight_kg)+" كجم" : "غير مسجل"],
    ["القدم المفضلة",profile?.dominant_foot || (registrationRecord?.preferred_foot==="right"?"اليمنى":registrationRecord?.preferred_foot==="left"?"اليسرى":registrationRecord?.preferred_foot==="both"?"كلتا القدمين":"غير مسجل")],
    ["النادي / الفريق",profile?.club_name || profile?.team_name || clubClaim?.linked_club_name || "يظهر بعد ربط الانتماء"],
    ["الرقم الرياضي",profile?.jersey_number ?? registrationRecord?.jersey_number ?? "غير مسجل"]
  ],[displayName,position,nationality,profile,registrationRecord,clubClaim]);
  const playerSkills = Array.isArray(profile?.skills) ? profile.skills : Array.isArray(profile?.football_skills) ? profile.football_skills : [];
  const playerAchievements = Array.isArray(profile?.achievements) ? profile.achievements : Array.isArray(profile?.honors) ? profile.honors : [];
  const historySource=playerHistory||ownedHistory;
  const recordedMatches = Array.isArray(historySource?.matches) ? historySource.matches : [];
  const playedMatches = recordedMatches.filter(match=>match.participation_status==="played");
  const seasonTotals = playedMatches.reduce((totals,match)=>({
    appearances:totals.appearances+1,
    goals:totals.goals+Number(match.goals||0),
    assists:totals.assists+Number(match.assists||0),
    minutes:totals.minutes+Number(match.minutes_played||0)
  }),{appearances:0,goals:0,assists:0,minutes:0});
  const perAppearance = value => seasonTotals.appearances ? (value/seasonTotals.appearances).toFixed(1) : "—";

  useEffect(()=>{
    let alive=true;
    async function loadPlayerEntries(){
      if(!selfProfile||!supabaseClient||!user?.id){setPlayerEntries([]);setEntriesLoading(false);return;}
      setPlayerEntries([]);setEntriesLoading(true);setEntryNotice("");
      const {data,error}=await supabaseClient.from("player_profile_entries")
        .select("id,entry_type,title,level,year,organization,created_at")
        .eq("user_id",user.id).order("created_at",{ascending:false}).limit(100);
      if(!alive)return;
      if(error)setEntryNotice("تعذر تحميل المهارات والإنجازات: "+error.message);
      else setPlayerEntries(data||[]);
      setEntriesLoading(false);
    }
    loadPlayerEntries();
    return ()=>{alive=false;};
  },[selfProfile,supabaseClient,user?.id]);

  useEffect(()=>{
    const nextOwner=user?.id||"demo";
    if(nextOwner===nutritionOwnerId)return;
    setNutritionOwnerId(nextOwner);
    try { setMeals(JSON.parse(localStorage.getItem(`liorven-nutrition:${nextOwner}`) || '{"breakfast":"","snack":"","lunch":"","dinner":""}')); }
    catch { setMeals({breakfast:"",snack:"",lunch:"",dinner:""}); }
    try { setBestScores(JSON.parse(localStorage.getItem(`liorven-game-best:${nextOwner}`)||"{}")); }
    catch { setBestScores({}); }
  },[user?.id,nutritionOwnerId]);
  useEffect(()=>{
    if(nutritionOwnerId!==(user?.id||"demo"))return;
    try { localStorage.setItem(nutritionKey, JSON.stringify(meals)); }
    catch { /* local storage may be unavailable; retain current session values */ }
  },[nutritionKey,meals,nutritionOwnerId,user?.id]);
  useEffect(()=>{
    let alive=true;
    async function buildPublicPassportQr(){
      setPassportQrUrl("");
      if(!selfProfile||!supabaseClient||!user?.id||profile?.profile_visibility!=="public"||registrationRecord?.registration_status!=="approved"){
        setPassportQrLoading(false);return;
      }
      setPassportQrLoading(true);
      const {data,error}=await supabaseClient.rpc("get_public_player_passport",{p_player_user_id:user.id});
      if(!alive)return;
      if(!error&&data){
        const publicUrl=window.location.origin+"/player/"+user.id;
        try{const image=await QRCode.toDataURL(publicUrl,{errorCorrectionLevel:"M",margin:2,width:240});if(alive)setPassportQrUrl(image);}
        catch{if(alive)setPassportQrUrl("");}
      }
      if(alive)setPassportQrLoading(false);
    }
    buildPublicPassportQr();
    return ()=>{alive=false;};
  },[selfProfile,supabaseClient,user?.id,profile?.profile_visibility,registrationRecord?.registration_status]);

  useEffect(()=>{
    let alive=true;
    async function loadAvatar(){
      setAvatarUrl("");
      if(!supabaseClient||!profile?.avatar_path)return;
      const {data,error}=await supabaseClient.storage.from("liorven-avatars").createSignedUrl(profile.avatar_path,300);
      if(alive&&!error)setAvatarUrl(data?.signedUrl||"");
    }
    loadAvatar();
    return ()=>{alive=false;};
  },[supabaseClient,profile?.avatar_path]);
  async function uploadPlayerAvatar(event){
    const file=event.target.files?.[0];
    event.target.value="";
    if(!file||!selfProfile||!supabaseClient||!user?.id||avatarBusy)return;
    const allowed=["image/jpeg","image/png","image/webp"];
    if(!allowed.includes(file.type)){setAvatarNotice("الصورة يجب أن تكون JPG أو PNG أو WebP.");return;}
    if(file.size>5*1024*1024){setAvatarNotice("الحد الأقصى لحجم الصورة 5 ميجابايت.");return;}
    setAvatarBusy(true);setAvatarNotice("");
    const extension=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
    const newPath=user.id+"/"+crypto.randomUUID()+"."+extension;
    const oldPath=profile?.avatar_path||null;
    const {error:uploadError}=await supabaseClient.storage.from("liorven-avatars").upload(newPath,file,{contentType:file.type,upsert:false});
    if(uploadError){setAvatarBusy(false);setAvatarNotice("تعذر رفع الصورة: "+uploadError.message);return;}
    const {error:updateError}=await supabaseClient.from("profiles").update({avatar_path:newPath}).eq("id",user.id);
    if(updateError){
      await supabaseClient.storage.from("liorven-avatars").remove([newPath]);
      setAvatarBusy(false);setAvatarNotice("تم رفع الصورة لكن تعذر ربطها بالحساب: "+updateError.message);return;
    }
    const {data:signedData,error:signedError}=await supabaseClient.storage.from("liorven-avatars").createSignedUrl(newPath,300);
    if(!signedError)setAvatarUrl(signedData?.signedUrl||"");
    if(oldPath&&oldPath!==newPath)await supabaseClient.storage.from("liorven-avatars").remove([oldPath]);
    setAvatarBusy(false);
    setAvatarNotice(signedError?"تم حفظ الصورة. أعد فتح الصفحة لعرضها.":"تم تحديث صورة اللاعب.");
  }
  useEffect(()=>{
    let alive=true;
    async function loadOwnRegistration(){
      if(!selfProfile || !user?.id || !supabaseClient){
        setRegistrationRecord(null);setRegistrationAffiliations([]);setRegistrationDocuments([]);
        setRegistrationLoading(false);return;
      }
      setRegistrationRecord(null);setRegistrationAffiliations([]);setRegistrationDocuments([]);setClubClaim(null);setClubClaimName("");
      setRegistrationLoading(true);setRegistrationNotice("");
      const [recordResult,affiliationResult,documentResult,claimResult]=await Promise.all([
        supabaseClient.from("player_records")
          .select("user_id,date_of_birth,playing_position,secondary_position,nationality,jersey_number,preferred_foot,height_cm,weight_kg,registration_status,verified_at,rejection_reason,submitted_at,contact_phone")
          .eq("user_id",user.id).maybeSingle(),
        supabaseClient.from("player_affiliations")
          .select("id,entity_type,organization_id,academy_id,status,joined_at")
          .eq("player_user_id",user.id).order("joined_at",{ascending:false}),
        supabaseClient.from("player_documents")
          .select("id,document_type,review_status,rejection_reason,submitted_at")
          .eq("player_user_id",user.id).order("submitted_at",{ascending:false}),
        supabaseClient.rpc("get_my_player_club_claim")
      ]);
      if(!alive)return;
      if(recordResult.error || affiliationResult.error || documentResult.error){
        setRegistrationNotice("تعذر تحميل بعض بيانات التسجيل والانتماء وفق صلاحيات الحساب. لم نعرض بيانات بديلة أو تقديرية.");
      }
      const record=recordResult.error?null:recordResult.data||null;
      setRegistrationRecord(record);
      setRegistrationDraft({
        date_of_birth:record?.date_of_birth||"",
        playing_position:record?.playing_position||"",
        secondary_position:record?.secondary_position||"",
        nationality:record?.nationality||"",
        jersey_number:record?.jersey_number??"",
        preferred_foot:record?.preferred_foot||"",
        height_cm:record?.height_cm??"",
        weight_kg:record?.weight_kg??""
      });
      setRegistrationAffiliations(affiliationResult.error?[]:affiliationResult.data||[]);
      setRegistrationDocuments(documentResult.error?[]:documentResult.data||[]);
      setClubClaim(claimResult.error?null:claimResult.data?.[0]||null);
      setClubClaimName(claimResult.error?"":claimResult.data?.[0]?.club_name||"");
      setRegistrationLoading(false);
    }
    loadOwnRegistration();
    return ()=>{alive=false;};
  },[selfProfile,user?.id,supabaseClient]);
  useEffect(()=>{
    let alive=true;
    async function loadMedia(){
      if(!selfProfile || !supabaseClient || !user?.id){setMediaItems([]);setMediaLoading(false);return;}
      setMediaItems([]);setMediaLoading(true);setMediaNotice("");
      const {data,error}=await supabaseClient.from("user_personal_media")
        .select("id,user_id,title,kind,mime_type,size_bytes,created_at,object_path")
        .eq("user_id",user.id)
        .order("created_at",{ascending:false}).limit(100);
      if(!alive)return;
      if(error){setMediaItems([]);setMediaNotice("تعذر تحميل ملفات اللاعب وفق صلاحيات الحساب: "+error.message);}
      else setMediaItems(data||[]);
      setMediaLoading(false);
    }
    loadMedia();
    return ()=>{alive=false;};
  },[supabaseClient,user?.id,selfProfile]);
  useEffect(()=>{
    let alive=true;
    async function loadOwnHistory(){
      if(!selfProfile||!user?.id||!supabaseClient||playerHistory){
        setOwnedHistory(null);setHistoryLoading(false);return;
      }
      setOwnedHistory(null);setHistoryLoading(true);
      const {data:playerRows,error:playerError}=await supabaseClient.from("players")
        .select("id").eq("user_id",user.id);
      if(!alive)return;
      if(playerError||!playerRows?.length){
        setOwnedHistory(null);setHistoryLoading(false);return;
      }
      const playerIds=playerRows.map(row=>row.id);
      const [lineupsResult,membershipsResult]=await Promise.all([
        supabaseClient.from("match_lineups")
          .select("id,match_id,player_id,participation_status,selection_status,minutes_played,goals,assists,matches!match_lineup_match_org_fk(starts_at,opponent,team_score,opponent_score),teams!match_lineup_team_org_fk(name)")
          .in("player_id",playerIds),
        supabaseClient.from("team_memberships")
          .select("id,joined_on,left_on,teams!team_memberships_team_same_organization_fk(name)")
          .in("player_id",playerIds).order("joined_on",{ascending:false})
      ]);
      if(!alive)return;
      setOwnedHistory({
        matches:lineupsResult.error?[]:lineupsResult.data||[],
        memberships:membershipsResult.error?[]:membershipsResult.data||[]
      });
      setHistoryLoading(false);
    }
    loadOwnHistory();
    return ()=>{alive=false;};
  },[selfProfile,user?.id,supabaseClient,playerHistory]);
  async function savePlayerRegistration(submit=false){
    if(!selfProfile||!user?.id||!supabaseClient||registrationSaving)return;
    const birth=registrationDraft.date_of_birth;
    if(!birth||!registrationDraft.playing_position.trim()){
      setRegistrationNotice("أكمل تاريخ الميلاد والمركز الأساسي قبل الحفظ.");
      return;
    }
    if(birth<"1900-01-01"||birth>new Date().toISOString().slice(0,10)){
      setRegistrationNotice("تاريخ الميلاد يجب أن يكون تاريخًا صحيحًا غير مستقبلي.");return;
    }
    const height=registrationDraft.height_cm===""?null:Number(registrationDraft.height_cm);
    const weight=registrationDraft.weight_kg===""?null:Number(registrationDraft.weight_kg);
    const jersey=registrationDraft.jersey_number===""?null:Number(registrationDraft.jersey_number);
    if(height!==null&&(!Number.isInteger(height)||height<50||height>250)){
      setRegistrationNotice("الطول يجب أن يكون رقمًا صحيحًا بين 50 و250 سم.");return;
    }
    if(weight!==null&&(!Number.isFinite(weight)||weight<10||weight>250)){
      setRegistrationNotice("الوزن يجب أن يكون بين 10 و250 كجم.");return;
    }
    const currentStatus=registrationRecord?.registration_status;
    if(currentStatus==="approved"||currentStatus==="submitted"){
      setRegistrationNotice("لا يمكن تعديل سجل معتمد أو قيد المراجعة من هذه الشاشة.");return;
    }
    setRegistrationSaving(true);setRegistrationNotice("");
    const payload={
      user_id:user.id,
      date_of_birth:birth,
      playing_position:registrationDraft.playing_position.trim(),
      secondary_position:registrationDraft.secondary_position||null,
      nationality:registrationDraft.nationality.trim()||null,
      jersey_number:jersey,
      preferred_foot:registrationDraft.preferred_foot||null,
      height_cm:height,
      weight_kg:weight,
      registration_status:submit?"submitted":"incomplete",
      submitted_at:submit?new Date().toISOString():null
    };
    let result;
    if(registrationRecord){
      result=await supabaseClient.from("player_records").update(payload).eq("user_id",user.id)
        .select("user_id,date_of_birth,playing_position,secondary_position,nationality,jersey_number,preferred_foot,height_cm,weight_kg,registration_status,verified_at,rejection_reason,submitted_at").single();
    }else{
      const initialPayload={...payload,registration_status:"incomplete",submitted_at:null};
      result=await supabaseClient.from("player_records").insert(initialPayload)
        .select("user_id,date_of_birth,playing_position,secondary_position,nationality,jersey_number,preferred_foot,height_cm,weight_kg,registration_status,verified_at,rejection_reason,submitted_at").single();
      if(!result.error&&submit){
        result=await supabaseClient.from("player_records").update({registration_status:"submitted",submitted_at:new Date().toISOString()}).eq("user_id",user.id)
          .select("user_id,date_of_birth,playing_position,secondary_position,nationality,jersey_number,preferred_foot,height_cm,weight_kg,registration_status,verified_at,rejection_reason,submitted_at").single();
      }
    }
    setRegistrationSaving(false);
    if(result.error){setRegistrationNotice("تعذر حفظ بيانات التسجيل: "+result.error.message);return;}
    setRegistrationRecord(result.data);
    setRegistrationNotice(submit?"تم إرسال بيانات التسجيل للمراجعة. لن يظهر الملف كمعتمد قبل مراجعة LIORVEN.":"تم حفظ مسودة بياناتك. يمكنك إرسالها للمراجعة عند اكتمالها.");
  }
  async function savePlayerEntry(event){
    event?.preventDefault?.();
    if(!selfProfile||!supabaseClient||!user?.id||entrySaving)return;
    const title=entryDraft.title.trim();
    if(title.length<2||title.length>120){setEntryNotice("اكتب اسمًا من حرفين إلى 120 حرفًا.");return;}
    const year=entryDraft.year===""?null:Number(entryDraft.year);
    if(year!==null&&(!Number.isInteger(year)||year<1900||year>new Date().getFullYear())){setEntryNotice("اكتب سنة صحيحة بين 1900 والسنة الحالية.");return;}
    setEntrySaving(true);setEntryNotice("");
    const payload={user_id:user.id,entry_type:entryDraft.entry_type,title,level:entryDraft.entry_type==="skill"?(entryDraft.level.trim()||null):null,year:entryDraft.entry_type==="achievement"?year:null,organization:entryDraft.entry_type==="achievement"?(entryDraft.organization.trim()||null):null};
    const query=entryDraft.id
      ? supabaseClient.from("player_profile_entries").update(payload).eq("id",entryDraft.id).eq("user_id",user.id)
      : supabaseClient.from("player_profile_entries").insert(payload);
    const {data,error}=await query.select("id,entry_type,title,level,year,organization,created_at").single();
    setEntrySaving(false);
    if(error){setEntryNotice("تعذر حفظ السجل: "+error.message);return;}
    setPlayerEntries(rows=>entryDraft.id?rows.map(row=>row.id===data.id?data:row):[data,...rows]);
    setEntryDraft({id:null,entry_type:entryDraft.entry_type,title:"",level:"",year:"",organization:""});
    setEntryNotice("تم حفظ السجل في ملفك الخاص.");
  }
  function editPlayerEntry(entry){
    setEntryDraft({id:entry.id,entry_type:entry.entry_type,title:entry.title||"",level:entry.level||"",year:entry.year||"",organization:entry.organization||""});
    setEntryNotice("يمكنك تعديل السجل ثم الضغط على حفظ التعديل.");
  }
  async function deletePlayerEntry(entry){
    if(!selfProfile||!supabaseClient||!user?.id||!entry?.id)return;
    setEntryNotice("");
    const {error}=await supabaseClient.from("player_profile_entries").delete().eq("id",entry.id).eq("user_id",user.id);
    if(error){setEntryNotice("تعذر حذف السجل: "+error.message);return;}
    setPlayerEntries(rows=>rows.filter(row=>row.id!==entry.id));
    setEntryNotice("تم حذف السجل.");
  }
  async function saveClubClaim(){
    if(!supabaseClient||!user?.id||clubClaimSaving)return;
    if(!registrationRecord){setRegistrationNotice("احفظ البيانات الأساسية للاعب أولًا قبل تسجيل الانتماء.");return;}
    if(clubClaimName.trim().length<2){setRegistrationNotice("اكتب اسم النادي أو الجهة الرياضية بشكل صحيح.");return;}
    setClubClaimSaving(true);setRegistrationNotice("");
    const {error}=await supabaseClient.rpc("save_my_player_club_claim",{p_club_name:clubClaimName.trim()});
    if(error){setRegistrationNotice("تعذر تسجيل طلب ربط النادي: "+error.message);setClubClaimSaving(false);return;}
    const {data, error:readError}=await supabaseClient.rpc("get_my_player_club_claim");
    setClubClaim(readError?null:data?.[0]||null);
    setClubClaimSaving(false);
    setRegistrationNotice(readError?"تم حفظ طلب الربط، لكن تعذر تحديث حالة العرض.":"تم تسجيل اسم النادي كطلب ربط غير موثق. سيظل بانتظار مراجعة وربط مالك LIORVEN.");
  }
  async function uploadVerificationDocument(event){
    const file=event.target.files?.[0];event.target.value="";
    if(!file||!supabaseClient||!user?.id||documentBusy)return;
    if(!registrationRecord||!["incomplete","rejected"].includes(registrationRecord.registration_status)){
      setRegistrationNotice("رفع المستندات متاح أثناء استكمال التسجيل أو بعد إعادته للاستكمال فقط.");return;
    }
    const allowed=["application/pdf","image/jpeg","image/png"];
    if(!allowed.includes(file.type)){setRegistrationNotice("المستندات المقبولة: PDF أو JPG أو PNG.");return;}
    if(file.size>10*1024*1024){setRegistrationNotice("الحد الأقصى لحجم المستند 10 ميجابايت.");return;}
    setDocumentBusy(true);setRegistrationNotice("");
    const safeName=file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-80)||"document";
    const path=`${user.id}/${crypto.randomUUID()}-${safeName}`;
    const bucket="liorven-player-verification";
    const {error:uploadError}=await supabaseClient.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){setRegistrationNotice("تعذر رفع المستند: "+uploadError.message);setDocumentBusy(false);return;}
    const {error:rowError}=await supabaseClient.from("player_documents").insert({
      player_user_id:user.id,document_type:documentType,storage_path:path,mime_type:file.type,review_status:"pending"
    });
    if(rowError){
      await supabaseClient.storage.from(bucket).remove([path]);
      setRegistrationNotice("تم إلغاء رفع المستند لأن تسجيل بياناته لم يكتمل: "+rowError.message);
    }else{
      const {data,error}=await supabaseClient.from("player_documents")
        .select("id,document_type,review_status,rejection_reason,submitted_at")
        .eq("player_user_id",user.id).order("submitted_at",{ascending:false});
      if(!error)setRegistrationDocuments(data||[]);
      setRegistrationNotice("تم رفع المستند بصورة خاصة وإرساله للمراجعة. لن يكون ظاهرًا في الجواز العام.");
    }
    setDocumentBusy(false);
  }
  async function uploadPlayerMedia(event){
    const file=event.target.files?.[0];event.target.value="";
    if(!file)return;
    if(!selfProfile||!supabaseClient||!user?.id){setMediaNotice("مكتبة الوسائط الخاصة متاحة من حساب اللاعب نفسه فقط.");return;}
    const allowed=["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime"];
    if(!allowed.includes(file.type)){setMediaNotice("المسموح: صور JPG وPNG وWebP وGIF، وفيديو MP4 وWebM وMOV. مستندات الإثبات تُرفع من قسم التسجيل والانتماء.");return;}
    if(file.size>100*1024*1024){setMediaNotice("الحد الأقصى لحجم الملف 100 ميجابايت.");return;}
    setMediaBusy(true);setMediaNotice("");
    const bucket="liorven-personal-library";
    const safeName=file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-90)||"file";
    const path=`${user.id}/${crypto.randomUUID()}-${safeName}`;
    const {error:uploadError}=await supabaseClient.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){setMediaNotice("تعذر رفع الملف: "+uploadError.message);setMediaBusy(false);return;}
    const kind=file.type.startsWith("image/")?"image":file.type.startsWith("video/")?"video":"document";
    const {error:rowError}=await supabaseClient.from("user_personal_media").insert({
      user_id:user.id,object_path:path,kind,title:file.name,mime_type:file.type,size_bytes:file.size
    });
    if(rowError){
      await supabaseClient.storage.from(bucket).remove([path]);
      setMediaNotice("أُلغي رفع الملف لأن حفظ بياناته لم يكتمل: "+rowError.message);
    }else{
      const {data}=await supabaseClient.from("user_personal_media")
        .select("id,user_id,title,kind,mime_type,size_bytes,created_at,object_path")
        .eq("user_id",user.id)
        .order("created_at",{ascending:false}).limit(100);
      setMediaItems(data||[]);setMediaNotice("تم رفع الملف إلى مكتبة اللاعب الخاصة.");
    }
    setMediaBusy(false);
  }
  async function openPlayerMedia(item,download=false){
    if(!supabaseClient)return;
    const bucket="liorven-personal-library";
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
    const correct=quizAnswer===quizQuestions[quizIndex].correct;
    if(correct)setQuizScore(v=>v+1);
    if(quizIndex===quizQuestions.length-1){
      const finalScore=quizScore+(correct?1:0);setQuizDone(true);
      setBestScores(prev=>{const next={...prev,[quizCategory]:Math.max(Number(prev[quizCategory]||0),finalScore)};try{localStorage.setItem(`liorven-game-best:${user?.id||"guest"}`,JSON.stringify(next));}catch{}return next;});
      return;
    }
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
        <div className="player-avatar-frame">{avatarUrl?<img src={avatarUrl} alt={displayName}/>:<span>{displayName.trim().charAt(0)||"L"}</span>}<i><Trophy size={13}/></i>{selfProfile&&<label className="player-avatar-upload" title="تغيير صورة اللاعب"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPlayerAvatar} disabled={avatarBusy}/>{avatarBusy?"...":<Upload size={14}/>}</label>}</div>
        <div className="player-hero-copy">
          <div className="player-eyebrow">OFFICIAL PLAYER PROFILE</div>
          <h2>{displayName}</h2>
          <div className="player-hero-meta"><span><Activity size={14}/>{position}</span><span><ShieldCheck size={14}/>{nationality}</span>{profile?.jersey_number&&<span><Trophy size={14}/>#{profile.jersey_number}</span>}</div>
        </div>
        <div className="player-hero-seal"><Trophy size={25}/><b>PLAYER</b><small>LIORVEN IDENTITY</small></div>
      </div>
      <div className="player-hero-bottom"><span>ملف اللاعب الرياضي</span><span>الهوية الرسمية · كحلي ملكي وذهبي</span></div>
    </header>
    {selfProfile&&supabaseClient&&user?.id&&<PlayerInboxPreview user={user} supabaseClient={supabaseClient} onOpenCommunication={onOpenCommunication} onOpenCalls={()=>setTab("calls")}/>}
    {selfProfile&&avatarNotice&&<p className="player-inline-note" role="status">{avatarNotice}</p>}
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
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER CAREER</span><h3>المسيرة الرياضية والإحصائيات</h3><p>سجل المشاركات المسجل في الأندية والأكاديميات المرتبطة بحساب اللاعب فقط.</p></div><Trophy/></div>
      {historySource ? <>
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
          <div><b>{historySource.matches?.length || 0}</b><small>مباريات في السجل</small></div>
        </div>

        <h4 className="player-subheading">الفرق والانتماءات داخل المؤسسة</h4>
        {historySource.memberships?.length ? <div className="player-career-table"><table><thead><tr><th>الفريق</th><th>من</th><th>حتى</th><th>الحالة</th></tr></thead><tbody>{historySource.memberships.map(m=><tr key={m.id}><td>{m.teams?.name||"فريق غير محدد"}</td><td>{m.joined_on||"—"}</td><td>{m.left_on||"—"}</td><td>{m.left_on?"سابق":"حالي"}</td></tr>)}</tbody></table></div> : <p className="player-inline-note">لا توجد عضويات فرق مسجلة.</p>}
        <h4 className="player-subheading">سجل المباريات</h4>
        {historySource.matches?.length ? <div className="player-career-table"><table><thead><tr><th>التاريخ</th><th>المنافس</th><th>النتيجة</th><th>المشاركة</th><th>دقائق</th><th>أهداف</th><th>صناعة</th></tr></thead><tbody>{historySource.matches.map(row=>{const m=row.matches||{};return <tr key={row.id}><td>{m.starts_at?new Date(m.starts_at).toLocaleDateString("ar-EG"):"—"}</td><td>{m.opponent||"—"}</td><td>{m.team_score==null||m.opponent_score==null?"—":`${m.team_score} - ${m.opponent_score}`}</td><td>{row.participation_status==="played"?"شارك":row.selection_status==="starter"?"أساسي ولم يشارك":"احتياطي ولم يشارك"}</td><td>{row.participation_status==="played"?(row.minutes_played??0):0}</td><td>{row.participation_status==="played"?(row.goals??0):0}</td><td>{row.participation_status==="played"?(row.assists??0):0}</td></tr>;})}</tbody></table></div> : <p className="player-inline-note">لا توجد مباريات مسجلة بعد.</p>}
      </> : <div className="player-inline-note">{historyLoading?"جارٍ تحميل سجل المشاركات المرتبط بحسابك...":"لم يتم ربط سجل مباريات رسمي بهذا الحساب بعد. سيظهر هنا بعد ربط حساب اللاعب بسجلات النادي أو الأكاديمية."}</div>}
      <p className="player-feature-note">الأرقام محسوبة من سجلات التشكيل والمشاركة المسجلة فقط، ولا تشمل مؤسسات أو بطولات غير متصلة بـ LIORVEN.</p>
    </section>}

    {tab==="skills"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER SKILLS & HONORS</span><h3>المهارات والإنجازات</h3><p>يعرض هذا القسم المعلومات المسجلة في ملف اللاعب فقط، دون إضافة تقييمات أو إنجازات افتراضية.</p></div><Trophy/></div>
      <h4 className="player-subheading">إضافة مهارة أو إنجاز</h4>
      {selfProfile&&<form className="player-registration-form" onSubmit={savePlayerEntry}>
        <label>نوع السجل<select value={entryDraft.entry_type} onChange={e=>setEntryDraft(v=>({...v,entry_type:e.target.value}))}><option value="skill">مهارة كروية</option><option value="achievement">إنجاز أو بطولة</option></select></label>
        <label>الاسم<input value={entryDraft.title} onChange={e=>setEntryDraft(v=>({...v,title:e.target.value}))} maxLength={120} required placeholder={entryDraft.entry_type==="skill"?"مثال: التحكم بالكرة":"مثال: بطولة منطقة"}/></label>
        {entryDraft.entry_type==="skill"?<label>المستوى (اختياري)<input value={entryDraft.level} onChange={e=>setEntryDraft(v=>({...v,level:e.target.value}))} maxLength={60} placeholder="مثال: متقدم"/></label>:<><label>السنة (اختياري)<input type="number" min="1900" max={new Date().getFullYear()} value={entryDraft.year} onChange={e=>setEntryDraft(v=>({...v,year:e.target.value}))}/></label><label>الجهة أو النادي (اختياري)<input value={entryDraft.organization} onChange={e=>setEntryDraft(v=>({...v,organization:e.target.value}))} maxLength={120}/></label></>}
        <button className="player-action-button" type="submit" disabled={entrySaving}>{entrySaving?"جارٍ الحفظ...":entryDraft.id?"حفظ التعديل":"حفظ السجل"}</button>
        {entryDraft.id&&<button type="button" className="player-action-button" onClick={()=>setEntryDraft({id:null,entry_type:"skill",title:"",level:"",year:"",organization:""})}>إلغاء التعديل</button>}
      </form>}
      {entryNotice&&<p className="player-inline-note" role="status">{entryNotice}</p>}
      <h4 className="player-subheading">المهارات الكروية</h4>
      {selfProfile?entriesLoading?<div className="player-inline-note">جارٍ تحميل المهارات...</div>:<div className="player-career-stats">{playerEntries.filter(item=>item.entry_type==="skill").map(item=><div key={item.id}><b>{item.title}</b>{item.level&&<small>{item.level}</small>}<button type="button" className="player-action-button" onClick={()=>editPlayerEntry(item)}>تعديل</button><button type="button" className="player-action-button" onClick={()=>deletePlayerEntry(item)}>حذف</button></div>)}{!playerEntries.some(item=>item.entry_type==="skill")&&<div className="player-inline-note">لا توجد مهارات مسجلة بعد.</div>}</div>:playerSkills.length?<div className="player-career-stats">{playerSkills.map((skill,index)=><div key={typeof skill==="object"&&skill?(skill.id||skill.name||index):index}><b>{typeof skill==="string"?skill:(skill&& (skill.name||skill.title))||"مهارة مسجلة"}</b>{typeof skill==="object"&&skill?.level&&<small>{skill.level}</small>}</div>)}</div>:<div className="player-inline-note">لا توجد مهارات مسجلة بعد.</div>}
      <h4 className="player-subheading">الإنجازات والبطولات</h4>
      {selfProfile?<div className="player-career-table"><table><thead><tr><th>الإنجاز</th><th>السنة</th><th>الجهة</th><th>إجراء</th></tr></thead><tbody>{playerEntries.filter(item=>item.entry_type==="achievement").map(item=><tr key={item.id}><td>{item.title}</td><td>{item.year||"—"}</td><td>{item.organization||"—"}</td><td><button type="button" className="player-action-button" onClick={()=>editPlayerEntry(item)}>تعديل</button><button type="button" className="player-action-button" onClick={()=>deletePlayerEntry(item)}>حذف</button></td></tr>)}</tbody></table>{!playerEntries.some(item=>item.entry_type==="achievement")&&<div className="player-inline-note">لا توجد إنجازات أو بطولات مسجلة بعد.</div>}</div>:playerAchievements.length?<div className="player-career-table"><table><thead><tr><th>الإنجاز</th><th>السنة</th><th>الجهة</th></tr></thead><tbody>{playerAchievements.map((item,index)=>{const entry=typeof item==="string"?{title:item}:(item||{});return <tr key={entry.id||index}><td>{entry.title||entry.name||"إنجاز مسجل"}</td><td>{entry.year||"—"}</td><td>{entry.organization||entry.club||"—"}</td></tr>;})}</tbody></table></div>:<div className="player-inline-note">لا توجد إنجازات أو بطولات مسجلة بعد.</div>}
      <p className="player-feature-note">تُحفظ الإضافات في قاعدة البيانات بحساب اللاعب نفسه، ولا تُعرض للعامة قبل بناء صفحة عامة وموافقة الظهور المناسبة.</p>
    </section>}
    {tab==="registration"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER REGISTRATION</span><h3>بيانات التسجيل والانتماء الرياضي</h3><p>بيانات حساب اللاعب نفسه كما هي محفوظة في LIORVEN.</p></div><ShieldCheck/></div>
      {!selfProfile?<div className="player-inline-note">هذه البيانات خاصة بصاحب الحساب، ولا تُعرض من ملف إداري أو ملف لاعب آخر.</div>:registrationLoading?<p className="player-inline-note">جارٍ تحميل بيانات التسجيل...</p>:<>
        <section className="player-registration-edit">
          <h4 className="player-subheading">استكمال البيانات الأساسية للاعب</h4>
          <p className="player-inline-note">أدخل بياناتك بنفسك. الحفظ ينشئ مسودة، والإرسال ينقلها للمراجعة. لا تعتبر البيانات معتمدة قبل مراجعتها.</p>
          {registrationRecord?.registration_status==="approved"||registrationRecord?.registration_status==="submitted"
            ? <div className="player-inline-note">حالة السجل تمنع التعديل الذاتي حاليًا: {registrationRecord.registration_status==="approved"?"معتمد":"قيد المراجعة"}.</div>
            : <div className="player-registration-form">
                <label>تاريخ الميلاد<input type="date" value={registrationDraft.date_of_birth} onChange={e=>setRegistrationDraft(v=>({...v,date_of_birth:e.target.value}))}/></label>
                <label>المركز الأساسي<select value={registrationDraft.playing_position} onChange={e=>setRegistrationDraft(v=>({...v,playing_position:e.target.value}))}><option value="">اختر المركز</option><option value="goalkeeper">حارس مرمى</option><option value="right_back">ظهير أيمن</option><option value="left_back">ظهير أيسر</option><option value="center_back">قلب دفاع</option><option value="defensive_midfielder">وسط دفاعي</option><option value="central_midfielder">وسط ملعب</option><option value="attacking_midfielder">وسط هجومي</option><option value="right_winger">جناح أيمن</option><option value="left_winger">جناح أيسر</option><option value="forward">مهاجم</option></select></label>
                <label>المركز الثانوي (اختياري)<select value={registrationDraft.secondary_position} onChange={e=>setRegistrationDraft(v=>({...v,secondary_position:e.target.value}))}><option value="">غير محدد</option><option value="goalkeeper">حارس مرمى</option><option value="right_back">ظهير أيمن</option><option value="left_back">ظهير أيسر</option><option value="center_back">قلب دفاع</option><option value="defensive_midfielder">وسط دفاعي</option><option value="central_midfielder">وسط ملعب</option><option value="attacking_midfielder">وسط هجومي</option><option value="right_winger">جناح أيمن</option><option value="left_winger">جناح أيسر</option><option value="forward">مهاجم</option></select></label>
                <label>الجنسية<input maxLength="80" value={registrationDraft.nationality} onChange={e=>setRegistrationDraft(v=>({...v,nationality:e.target.value}))} placeholder="اكتب الجنسية"/></label>
                <label>رقم القميص<input type="number" min="0" max="99" step="1" value={registrationDraft.jersey_number} onChange={e=>setRegistrationDraft(v=>({...v,jersey_number:e.target.value}))}/></label>
                <label>القدم المفضلة<select value={registrationDraft.preferred_foot} onChange={e=>setRegistrationDraft(v=>({...v,preferred_foot:e.target.value}))}><option value="">غير محدد</option><option value="right">اليمنى</option><option value="left">اليسرى</option><option value="both">كلتا القدمين</option></select></label>
                <label>الطول (سم)<input type="number" min="50" max="250" value={registrationDraft.height_cm} onChange={e=>setRegistrationDraft(v=>({...v,height_cm:e.target.value}))}/></label>
                <label>الوزن (كجم)<input type="number" min="10" max="250" step="0.1" value={registrationDraft.weight_kg} onChange={e=>setRegistrationDraft(v=>({...v,weight_kg:e.target.value}))}/></label>
                <div className="player-registration-actions"><button type="button" className="player-action-button" disabled={registrationSaving} onClick={()=>savePlayerRegistration(false)}>حفظ المسودة</button><button type="button" className="player-action-button" disabled={registrationSaving} onClick={()=>savePlayerRegistration(true)}>{registrationSaving?"جارٍ الإرسال...":"إرسال للمراجعة"}</button></div>
              </div>}
          <h4 className="player-subheading">تسجيل الانتماء إلى نادٍ</h4>
          <p className="player-inline-note">يمكنك كتابة اسم النادي حتى لو لم يكن مشتركًا في LIORVEN. سيظل الانتماء غير موثق حتى تتم مراجعته وربطه رسميًا.</p>
          <div className="player-registration-form">
            <label>اسم النادي<input maxLength="160" value={clubClaimName} onChange={e=>setClubClaimName(e.target.value)} placeholder="اكتب اسم النادي"/></label>
            <div className="player-registration-actions"><button type="button" className="player-action-button" disabled={clubClaimSaving||!registrationRecord} onClick={saveClubClaim}>{clubClaimSaving?"جارٍ التسجيل...":"حفظ طلب ربط النادي"}</button></div>
          </div>
          {clubClaim&&<div className="player-inline-note">الانتماء: {clubClaim.club_name} · {clubClaim.status==="linked"?"تم ربط النادي داخل LIORVEN":"بانتظار ربط النادي — غير موثق"}</div>}
        </section>
        {registrationRecord?<div className="player-career-stats">
          <div><b>{registrationRecord.registration_status==="approved"?"معتمد":registrationRecord.registration_status==="submitted"?"قيد المراجعة":registrationRecord.registration_status==="rejected"?"يحتاج استكمالًا":"غير مكتمل"}</b><small>حالة التسجيل</small></div>
          <div><b>{registrationRecord.date_of_birth||"—"}</b><small>تاريخ الميلاد</small></div>
          <div><b>{registrationRecord.playing_position||"—"}</b><small>المركز المسجل</small></div>
          <div><b>{registrationRecord.preferred_foot==="right"?"اليمنى":registrationRecord.preferred_foot==="left"?"اليسرى":registrationRecord.preferred_foot==="both"?"كلتا القدمين":"—"}</b><small>القدم المفضلة</small></div>
          <div><b>{registrationRecord.height_cm?registrationRecord.height_cm+" سم":"—"}</b><small>الطول</small></div>
          <div><b>{registrationRecord.weight_kg?registrationRecord.weight_kg+" كجم":"—"}</b><small>الوزن</small></div>
          <div><b>{registrationRecord.verified_at?"تم التحقق":"لم يتم التحقق"}</b><small>اعتماد الهوية</small></div>
        </div>:<div className="player-inline-note">لا يوجد سجل تسجيل لاعب مرتبط بهذا الحساب حتى الآن.</div>}
        {registrationRecord?.rejection_reason&&<div className="player-inline-note">ملاحظات المراجعة: {registrationRecord.rejection_reason}</div>}
        <h4 className="player-subheading">مستندات إثبات الهوية</h4>
        {registrationRecord&&["incomplete","rejected"].includes(registrationRecord.registration_status)&&<div className="player-registration-form">
          <label>نوع المستند<select value={documentType} onChange={e=>setDocumentType(e.target.value)}><option value="identity">إثبات هوية</option><option value="birth_certificate">شهادة ميلاد</option><option value="sports_license">كارنيه / رخصة رياضية</option><option value="other">مستند آخر</option></select></label>
          <label>رفع المستند (PDF / JPG / PNG)<input type="file" accept="application/pdf,image/jpeg,image/png" disabled={documentBusy} onChange={uploadVerificationDocument}/></label>
          <p className="player-inline-note">{documentBusy?"جارٍ رفع المستند...":"المستندات تحفظ في مساحة خاصة، ولا تظهر في الملف أو الجواز العام. الحد الأقصى 10 ميجابايت."}</p>
        </div>}
        {registrationDocuments.length?<div className="player-career-table"><table><thead><tr><th>نوع المستند</th><th>الحالة</th><th>تاريخ الإرسال</th><th>ملاحظة</th></tr></thead><tbody>{registrationDocuments.map(doc=><tr key={doc.id}><td>{doc.document_type==="identity"?"إثبات هوية":doc.document_type}</td><td>{doc.review_status==="approved"?"معتمد":doc.review_status==="rejected"?"مرفوض":doc.review_status==="pending"?"قيد المراجعة":doc.review_status}</td><td>{doc.submitted_at?new Date(doc.submitted_at).toLocaleDateString("ar-EG"):"—"}</td><td>{doc.rejection_reason||"—"}</td></tr>)}</tbody></table></div>:<p className="player-inline-note">لا توجد مستندات مسجلة.</p>}
        <h4 className="player-subheading">الانتماءات الرياضية</h4>
        {registrationAffiliations.length?<div className="player-career-table"><table><thead><tr><th>النوع</th><th>الحالة</th><th>تاريخ التسجيل</th></tr></thead><tbody>{registrationAffiliations.map(item=><tr key={item.id}><td>{item.entity_type==="club"?"نادي":item.entity_type==="academy"?"أكاديمية":"جهة رياضية"}</td><td>{item.status==="active"?"نشط":item.status==="pending"?"قيد المراجعة":item.status==="rejected"?"مرفوض":item.status||"—"}</td><td>{item.joined_at?new Date(item.joined_at).toLocaleDateString("ar-EG"):"—"}</td></tr>)}</tbody></table></div>:<p className="player-inline-note">لا توجد انتماءات موثقة مرتبطة بهذا الحساب. يمكن أن يكون اسم النادي المدخل في طلب الربط غير موثق حتى تتم مراجعته.</p>}
        <div className="player-inline-note">حالة التسجيل لا تعني تلقائيًا اعتماد النادي أو الأكاديمية. بيانات الهاتف والمستندات لا تظهر في الجواز العام. طلب النادي مستقل عن اعتماد هوية اللاعب ولا ينشئ انتماءً رسميًا قبل الربط.</div>
      </>}
      {registrationNotice&&<p className="player-media-notice" role="status">{registrationNotice}</p>}
    </section>}
    {tab==="media"&&<section className="player-feature-section">
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER MEDIA VAULT</span><h3>الصور والفيديوهات والمستندات</h3><p>ملفات اللاعب الخاصة مع إمكانية العرض والتنزيل.</p></div><Images/></div>
      {selfProfile&&user?.id&&supabaseClient ? <>
        <label className="player-media-upload"><Upload size={16}/>{mediaBusy?"جارٍ الرفع...":"رفع صورة أو فيديو"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" onChange={uploadPlayerMedia} disabled={mediaBusy}/></label>
        {mediaLoading?<p className="player-inline-note">جارٍ تحميل ملفات اللاعب...</p>:mediaItems.length?<div className="player-media-list">{mediaItems.map(item=><article key={item.id} className="player-media-item"><div className="player-media-type">{item.kind==="image"?<Images/>:item.kind==="video"?<Video/>:<FileText/>}</div><div className="player-media-details"><b>{item.title}</b><small>{item.kind==="image"?"صورة":item.kind==="video"?"فيديو":"مستند"} · {(Number(item.size_bytes||0)/1048576).toFixed(2)} MB · {new Date(item.created_at).toLocaleDateString("ar-EG")}</small></div><div className="player-media-actions"><button type="button" onClick={()=>openPlayerMedia(item,false)}>عرض</button><button type="button" onClick={()=>openPlayerMedia(item,true)}><Download size={14}/> تنزيل</button></div></article>)}</div>:<p className="player-inline-note">لا توجد ملفات مضافة لهذا اللاعب حتى الآن.</p>}
      </> : <div className="player-inline-note">المكتبة الخاصة لا تُعرض إلا لصاحب الحساب. لا يمكن فتح ملفات لاعب آخر من هذه الصفحة.</div>}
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
      <div className="player-qr-notice"><QrCode size={24}/><div><b>رابط الجواز الكروي العام</b><p>لا يتم إنشاء الرمز إلا بعد التحقق من إتاحة الجواز للعامة وموافقة ولي الأمر عند انطباقها.</p>{passportQrLoading?<small>جارٍ التحقق من صلاحية الرابط...</small>:passportQrUrl?<><img className="player-passport-qr" src={passportQrUrl} alt="رمز QR للجواز الكروي العام"/><button type="button" className="player-print-button" onClick={async()=>{const url=window.location.origin+"/player/"+user.id;try{await navigator.clipboard.writeText(url);setEntryNotice("تم نسخ رابط الجواز العام.");}catch{setEntryNotice("تعذر النسخ التلقائي. الرابط: "+url);}}}>نسخ رابط الجواز العام</button><a className="player-print-button" href={passportQrUrl} download={"LIORVEN-player-"+user.id+"-QR.png"}>تنزيل رمز QR</a></>:<small>الرابط والرمز غير متاحين حاليًا: يلزم تفعيل الظهور العام واعتماد التسجيل والموافقات المطلوبة.</small>}</div></div>
      {entryNotice&&tab==="passports"&&<p className="player-inline-note" role="status">{entryNotice}</p>}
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
        <div className="player-quiz-meta"><span>ألعاب وتحديات LIORVEN</span><span>أفضل نتيجة: {bestScores[quizCategory]||0} / {quizQuestions.length}</span></div>
        <div className="player-game-modes">{Object.entries(QUIZ_BANK).map(([key,game])=><button type="button" key={key} className={quizCategory===key?"active":""} onClick={()=>{setQuizCategory(key);setQuizIndex(0);setQuizAnswer(null);setQuizScore(0);setQuizDone(false);}}>{game.label}</button>)}</div>
        <div className="player-quiz-meta"><span>{QUIZ_BANK[quizCategory].label}</span><span>{quizDone?quizQuestions.length:quizIndex+1} / {quizQuestions.length}</span></div>
        {!quizDone?<><h4>{quizQuestions[quizIndex].q}</h4><div className="player-quiz-options">{quizQuestions[quizIndex].a.map((answer,index)=><button type="button" key={answer} className={quizAnswer===index?"selected":""} onClick={()=>setQuizAnswer(index)}>{answer}</button>)}</div><button type="button" className="player-action-button" disabled={quizAnswer===null} onClick={nextQuestion}>{quizIndex===quizQuestions.length-1?"إنهاء التحدي":"السؤال التالي"}</button></>:<div className="player-quiz-result"><Trophy size={30}/><h4>نتيجتك: {quizScore} من {quizQuestions.length}</h4><p>{quizScore===quizQuestions.length?"ممتاز! إجابات كاملة.":quizScore>=3?"أداء جيد، استمر في التدريب.":"حاول مرة أخرى وطوّر معلوماتك."}</p><button type="button" className="player-action-button" onClick={()=>{setQuizIndex(0);setQuizAnswer(null);setQuizScore(0);setQuizDone(false);}}>إعادة اللعب</button></div>}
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
      <div className="player-section-heading"><div><span className="player-eyebrow">PLAYER COMMUNICATION</span><h3>المكالمات الصوتية والمرئية</h3><p>اتصال مباشر عبر الإنترنت داخل محادثة خاصة مقبولة، دون إظهار رقم الهاتف.</p></div><Phone/></div>
      {selfProfile&&supabaseClient&&user?.id
        ? <p className="player-inline-note">مركز الاتصال وإدارة الرصيد يظهران أسفل الصفحة ويظلان متاحين أثناء التنقل بين أقسام ملفك.</p>
        : <p className="player-inline-note">إدارة المكالمات متاحة من الحساب الشخصي لصاحب الملف فقط.</p>}
      <div className="player-call-status">
        <div><MessageCircle/><b>الرسائل والبريد الصوتي</b><small>لا تستهلك دقائق المكالمات.</small><button type="button" className="player-action-button" onClick={onOpenCommunication} disabled={!onOpenCommunication}>فتح مركز التواصل</button></div>
      </div>
      <p className="player-feature-note">تُحتسب الدقائق من رصيد المتصل بعد إنهاء المكالمة. جودة الاتصال تعتمد على الشبكة وإتاحة الميكروفون والكاميرا؛ وقد تتطلب بعض الشبكات خادم TURN إضافيًا.</p>
    </section>}
    {selfProfile&&supabaseClient&&user?.id&&<PlayerCallCenter user={user} supabaseClient={supabaseClient} visible={tab==="calls"}/>}
    <div className="player-experience-footer">LIORVEN · هوية رياضية موحدة للاعب</div>
  </div>;
}


function PlayerInboxPreview({user,supabaseClient,onOpenCommunication,onOpenCalls}) {
  const [items,setItems]=useState([]);
  const [names,setNames]=useState({});
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let alive=true;
    async function load(){
      const {data,error}=await supabaseClient.rpc("get_message_inbox");
      if(!alive)return;
      if(error){setItems([]);setLoading(false);return;}
      const rows=data||[];
      const ids=rows.map(row=>row.conversation_id);
      const participants=ids.length?await supabaseClient.from("conversation_participants").select("conversation_id,user_id").in("conversation_id",ids).is("left_at",null):{data:[]};
      const peers=[...new Set((participants.data||[]).filter(row=>row.user_id!==user.id).map(row=>row.user_id))];
      const profiles=peers.length?await supabaseClient.from("profiles").select("id,display_name").in("id",peers):{data:[]};
      if(!alive)return;
      setNames(Object.fromEntries((profiles.data||[]).map(row=>[row.id,row.display_name||"حساب LIORVEN"])));
      const peerByConversation={};
      (participants.data||[]).filter(row=>row.user_id!==user.id).forEach(row=>{peerByConversation[row.conversation_id]=row.user_id;});
      setItems(rows.map(row=>({...row,peer_id:peerByConversation[row.conversation_id]})));
      setLoading(false);
    }
    load();const timer=window.setInterval(load,30000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[user?.id,supabaseClient]);
  const unread=items.reduce((sum,row)=>sum+Number(row.unread_messages_count||0),0);
  return <section className="player-inbox-preview">
    <div className="player-inbox-head">
      <div><span className="player-eyebrow">LIORVEN COMMUNICATION</span><h3><MessageSquare size={18}/> الرسائل الواردة <small>{unread} غير مقروءة</small></h3></div>
      <div className="player-inbox-actions">
        <button type="button" className="player-action-button" onClick={()=>onOpenCommunication?.(null,"inbox")}>فتح الرسائل</button>
        <button type="button" className="player-action-button" onClick={onOpenCalls}>المكالمات</button>
        <button type="button" className="player-action-button" onClick={()=>onOpenCommunication?.(null,"voicemail")}>البريد الصوتي</button>
      </div>
    </div>
    {loading?<p className="player-inline-note">جارٍ تحميل صندوق الوارد...</p>:items.length?<div className="player-inbox-items">{items.slice(0,3).map(row=><button type="button" key={row.conversation_id} onClick={()=>onOpenCommunication?.(row.conversation_id,"inbox")}>
      <b>{row.conversation_title||names[row.peer_id]||"محادثة LIORVEN"}</b><span>{row.last_message_body||"لا توجد رسائل بعد"}</span><small>{row.last_message_at?new Date(row.last_message_at).toLocaleString("ar-EG"):""}{Number(row.unread_messages_count)>0?" · "+row.unread_messages_count+" جديدة":""}</small>
    </button>)}</div>:<p className="player-inline-note">لا توجد رسائل واردة حتى الآن.</p>}
  </section>;
}

function PlayerCallCenter({ user, supabaseClient, visible=true }) {
  const [wallet,setWallet]=useState(null);
  const [conversations,setConversations]=useState([]);
  const [conversationId,setConversationId]=useState("");
  const [incomingCalls,setIncomingCalls]=useState([]);
  const [activeCall,setActiveCall]=useState(null);
  const [callNotice,setCallNotice]=useState("");
  const [callBusy,setCallBusy]=useState(false);
  const [remainingSeconds,setRemainingSeconds]=useState(0);
  const pcRef=useRef(null), channelRef=useRef(null), localStreamRef=useRef(null);
  const localVideoRef=useRef(null), remoteVideoRef=useRef(null), remoteStreamRef=useRef(null), pendingIceRef=useRef([]);
  const callRef=useRef(null), callerRef=useRef(false), offerStartedRef=useRef(false), finishingRef=useRef(false);

  async function loadWallet(){
    const {data,error}=await supabaseClient.from("call_wallets")
      .select("voice_minutes_remaining,video_minutes_remaining,voice_minutes_granted,video_minutes_granted,package_price_egp,package_status,package_expires_at")
      .eq("user_id",user.id).maybeSingle();
    if(!error)setWallet(data||null);
  }
  async function loadConversations(){
    const {data:members,error}=await supabaseClient.from("conversation_participants")
      .select("conversation_id,user_id").eq("user_id",user.id).is("left_at",null);
    if(error){setCallNotice("تعذر تحميل المحادثات المتاحة للمكالمات: "+error.message);return;}
    const ids=[...new Set((members||[]).map(x=>x.conversation_id))];
    if(!ids.length){setConversations([]);return;}
    const [convs,parts]=await Promise.all([
      supabaseClient.from("conversations").select("id,title,conversation_type").in("id",ids),
      supabaseClient.from("conversation_participants").select("conversation_id,user_id").in("conversation_id",ids).is("left_at",null)
    ]);
    if(convs.error||parts.error){setCallNotice("تعذر قراءة المحادثات الخاصة بالمكالمات.");return;}
    const peerIds=[...new Set((parts.data||[]).filter(x=>x.user_id!==user.id).map(x=>x.user_id))];
    const profiles=peerIds.length?await supabaseClient.from("profiles").select("id,display_name").in("id",peerIds):{data:[]};
    const names=new Map((profiles.data||[]).map(p=>[p.id,p.display_name]));
    const next=(convs.data||[]).map(row=>{
      const peer=(parts.data||[]).find(x=>x.conversation_id===row.id&&x.user_id!==user.id);
      return {...row,peer_id:peer?.user_id,label:names.get(peer?.user_id)||row.title||"محادثة خاصة"};
    }).filter(x=>x.peer_id);
    setConversations(next);
    if(!conversationId&&next.length)setConversationId(next[0].id);
  }
  async function refreshIncoming(){
    const {data,error}=await supabaseClient.from("call_sessions")
      .select("id,conversation_id,caller_user_id,callee_user_id,media_type,status,channel_topic,accepted_at,max_duration_seconds,created_at")
      .or("caller_user_id.eq."+user.id+",callee_user_id.eq."+user.id)
      .in("status",["ringing","accepted"]).order("created_at",{ascending:false}).limit(10);
    if(error)return;
    const calls=data||[];
    const expired=calls.filter(x=>x.callee_user_id===user.id&&x.status==="ringing"&&Date.now()-new Date(x.created_at).getTime()>45000);
    if(expired.length)await Promise.all(expired.map(call=>supabaseClient.rpc("finish_call",{p_call_id:call.id})));
    setIncomingCalls(calls.filter(x=>x.callee_user_id===user.id&&x.status==="ringing"&&!expired.some(item=>item.id===x.id)));
    const current=callRef.current;if(!current)return;
    const row=calls.find(x=>x.id===current.id);
    if(row){
      setActiveCall(row);
      if(callerRef.current&&row.status==="ringing"&&Date.now()-new Date(row.created_at).getTime()>45000){await finishCall();return;}
      if(callerRef.current&&row.status==="accepted"&&!offerStartedRef.current)await sendOffer();
      return;
    }
    const {data:closed}=await supabaseClient.from("call_sessions")
      .select("id,status,duration_seconds,billed_minutes,billing_status").eq("id",current.id).maybeSingle();
    if(closed&&["ended","cancelled","rejected","missed"].includes(closed.status)){
      setCallNotice((closed.status==="rejected"?"تم رفض المكالمة.":closed.status==="missed"?"لم يتم الرد على المكالمة.":"انتهت المكالمة.")+
        " المدة "+(closed.duration_seconds||0)+" ثانية، والمخصوم "+(closed.billed_minutes||0)+" دقيقة.");
      await cleanupCall();await loadWallet();
    }
  }
  useEffect(()=>{
    loadWallet();loadConversations();refreshIncoming();
    const timer=window.setInterval(()=>{refreshIncoming();loadWallet();},4000);
    return ()=>{window.clearInterval(timer);cleanupCall();};
  },[user?.id]);

  async function sendSignal(signalType,payload){
    if(channelRef.current){try{await channelRef.current.send({type:"broadcast",event:"signal",payload:{sender:user.id,signalType,payload}});}catch(error){setCallNotice("تعذر إرسال إشارة المكالمة: "+(error?.message||"خطأ"));}}
  }
  async function handleSignal(message){
    const signal=message?.payload;if(!signal||signal.sender===user.id||!pcRef.current)return;
    const pc=pcRef.current;
    try{
      if(signal.signalType==="offer"){
        await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
        for(const item of pendingIceRef.current.splice(0))await pc.addIceCandidate(new RTCIceCandidate(item));
        const answer=await pc.createAnswer();await pc.setLocalDescription(answer);
        await sendSignal("answer",{type:pc.localDescription.type,sdp:pc.localDescription.sdp});
      }else if(signal.signalType==="answer"&&callerRef.current){
        await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
        for(const item of pendingIceRef.current.splice(0))await pc.addIceCandidate(new RTCIceCandidate(item));
      }else if(signal.signalType==="ice"){
        const candidate=new RTCIceCandidate(signal.payload);
        if(pc.remoteDescription)await pc.addIceCandidate(candidate);else pendingIceRef.current.push(signal.payload);
      }else if(signal.signalType==="hangup"){await finishCall(false);}
    }catch(error){setCallNotice("تعذر إكمال إشارة الاتصال: "+(error?.message||"خطأ غير معروف"));}
  }
  async function joinCall(call,isCaller){
    callRef.current=call;callerRef.current=isCaller;setActiveCall(call);
    setCallBusy(true);setCallNotice("جارٍ تجهيز الاتصال...");
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:call.media_type==="video"});
      localStreamRef.current=stream;if(localVideoRef.current)localVideoRef.current.srcObject=stream;
      const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});pcRef.current=pc;
      stream.getTracks().forEach(track=>pc.addTrack(track,stream));
      pc.ontrack=event=>{remoteStreamRef.current=event.streams[0];if(remoteVideoRef.current)remoteVideoRef.current.srcObject=event.streams[0];};
      pc.onicecandidate=event=>{if(event.candidate)sendSignal("ice",event.candidate.toJSON());};
      const channel=supabaseClient.channel(call.channel_topic,{config:{private:true}});
      channel.on("broadcast",{event:"signal"},handleSignal);channelRef.current=channel;
      await new Promise((resolve,reject)=>{
        const timeout=window.setTimeout(()=>reject(new Error("انتهت مهلة قناة المكالمة")),12000);
        channel.subscribe(status=>{
          if(status==="SUBSCRIBED"){window.clearTimeout(timeout);resolve();}
          if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){window.clearTimeout(timeout);reject(new Error("تعذر فتح قناة المكالمة الآمنة"));}
        });
      });
      if(!isCaller){
        const {error}=await supabaseClient.rpc("respond_call",{p_call_id:call.id,p_accept:true});
        if(error)throw error;setCallNotice("تم قبول المكالمة. جارٍ الاتصال بالطرف الآخر...");
      }else setCallNotice("جارٍ انتظار رد الطرف الآخر...");
      setCallBusy(false);
    }catch(error){
      setCallBusy(false);setCallNotice("تعذر بدء الاتصال: "+(error?.message||"راجع أذونات الميكروفون والكاميرا"));
      if(call.id)await supabaseClient.rpc("finish_call",{p_call_id:call.id});
      await cleanupCall();
    }
  }
  async function sendOffer(){
    if(!pcRef.current||offerStartedRef.current)return;offerStartedRef.current=true;
    try{
      const offer=await pcRef.current.createOffer();await pcRef.current.setLocalDescription(offer);
      await sendSignal("offer",{type:pcRef.current.localDescription.type,sdp:pcRef.current.localDescription.sdp});setCallNotice("تم إرسال طلب الاتصال. جارٍ توصيل الصوت والصورة...");
    }catch(error){setCallNotice("تعذر إنشاء الاتصال: "+(error?.message||"خطأ"));}
  }
  async function startCall(mediaType){
    if(!conversationId||callBusy||callRef.current)return;
    setCallBusy(true);setCallNotice("");
    const {data:callId,error}=await supabaseClient.rpc("create_call_session",{p_conversation_id:conversationId,p_media_type:mediaType});
    if(error){setCallBusy(false);setCallNotice(error.message.includes("No active call minutes")?"لا يوجد رصيد كافٍ في الباقة لهذا النوع من المكالمات.":error.message.includes("Guardian approval")?"يلزم اعتماد ولي الأمر للمكالمات في حساب اللاعب القاصر.":"تعذر إنشاء المكالمة: "+error.message);return;}
    const {data:call,error:readError}=await supabaseClient.from("call_sessions")
      .select("id,conversation_id,caller_user_id,callee_user_id,media_type,status,channel_topic,accepted_at,max_duration_seconds,created_at")
      .eq("id",callId).single();
    if(readError){await supabaseClient.rpc("finish_call",{p_call_id:callId});setCallBusy(false);setCallNotice("تم إلغاء المكالمة لتعذر تحميل بيانات الاتصال.");return;}
    await joinCall(call,true);
  }
  async function acceptCall(call){if(callBusy||callRef.current)return;await joinCall(call,false);}
  async function declineCall(call){
    const {error}=await supabaseClient.rpc("respond_call",{p_call_id:call.id,p_accept:false});
    if(error)setCallNotice("تعذر رفض المكالمة: "+error.message);
    else{setIncomingCalls(items=>items.filter(x=>x.id!==call.id));setCallNotice("تم رفض المكالمة.");}
  }
  async function cleanupCall(){
    const channel=channelRef.current;channelRef.current=null;if(channel)await supabaseClient.removeChannel(channel);
    if(pcRef.current){pcRef.current.ontrack=null;pcRef.current.onicecandidate=null;pcRef.current.close();pcRef.current=null;}
    if(localStreamRef.current){localStreamRef.current.getTracks().forEach(track=>track.stop());localStreamRef.current=null;}
    if(localVideoRef.current)localVideoRef.current.srcObject=null;if(remoteVideoRef.current)remoteVideoRef.current.srcObject=null;remoteStreamRef.current=null;
    callRef.current=null;callerRef.current=false;offerStartedRef.current=false;pendingIceRef.current=[];
    setActiveCall(null);setRemainingSeconds(0);
  }
  async function finishCall(sendHangup=true){
    if(!callRef.current||finishingRef.current)return;finishingRef.current=true;
    const id=callRef.current.id;if(sendHangup)await sendSignal("hangup",{});
    const {data,error}=await supabaseClient.rpc("finish_call",{p_call_id:id});finishingRef.current=false;
    if(error){setCallNotice("تعذر إنهاء المكالمة وحساب الاستهلاك: "+error.message);return;}
    setCallNotice("انتهت المكالمة. المدة "+(data?.duration_seconds||0)+" ثانية، والمخصوم "+(data?.billed_minutes||0)+" دقيقة.");
    await cleanupCall();await loadWallet();
  }
  useEffect(()=>{
    if(!activeCall||activeCall.status!=="accepted"||!activeCall.accepted_at)return;
    const tick=()=>{
      const elapsed=Math.max(0,Math.floor((Date.now()-new Date(activeCall.accepted_at).getTime())/1000));
      const left=Math.max(0,(activeCall.max_duration_seconds||0)-elapsed);setRemainingSeconds(left);
      if(left===0)finishCall();
    };
    tick();const timer=window.setInterval(tick,1000);return ()=>window.clearInterval(timer);
  },[activeCall?.id,activeCall?.status,activeCall?.accepted_at,activeCall?.max_duration_seconds]);

  const formatTime=seconds=>Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
  useEffect(()=>{
    if(localVideoRef.current)localVideoRef.current.srcObject=localStreamRef.current;
    if(remoteVideoRef.current)remoteVideoRef.current.srcObject=remoteStreamRef.current;
  },[visible,activeCall?.id]);
  const walletActive=wallet?.package_status==="active"&&(!wallet.package_expires_at||new Date(wallet.package_expires_at)>new Date());
  if(!visible&&!activeCall&&!incomingCalls.length)return null;
  return <div className={"player-call-center "+(visible?"":"player-call-center-alert")}>
    {visible?<><div className="player-call-status">
      <div><Phone/><b>المكالمات الصوتية</b><small>المتاح: {walletActive?wallet.voice_minutes_remaining:0} دقيقة</small><button type="button" className="player-action-button" disabled={!walletActive||wallet.voice_minutes_remaining<=0||!conversationId||callBusy||!!activeCall} onClick={()=>startCall("audio")}>بدء مكالمة صوتية</button></div>
      <div><Video/><b>مكالمات الفيديو</b><small>المتاح: {walletActive?wallet.video_minutes_remaining:0} دقيقة</small><button type="button" className="player-action-button" disabled={!walletActive||wallet.video_minutes_remaining<=0||!conversationId||callBusy||!!activeCall} onClick={()=>startCall("video")}>بدء مكالمة فيديو</button></div>
    </div>
    <div className="player-package-usage">
      <div className="player-section-heading"><div><h4>باقة المكالمات</h4><p>20 جنيهًا: 20 دقيقة صوت و5 دقائق فيديو عند تفعيل الباقة.</p></div></div>
      <div className="player-career-stats">
        <div><b>{walletActive?Math.max(0,(wallet.voice_minutes_granted||20)-wallet.voice_minutes_remaining):0} دقيقة</b><small>استهلاك الصوت</small></div>
        <div><b>{walletActive?Math.max(0,(wallet.video_minutes_granted||5)-wallet.video_minutes_remaining):0} دقيقة</b><small>استهلاك الفيديو</small></div>
      </div>
      <p className="player-inline-note">{walletActive?"الأرقام تعرض الاستهلاك الفعلي والرصيد المتبقي.":"لا توجد باقة مكالمات مفعّلة لهذا الحساب حاليًا."}{wallet?.package_expires_at?" تنتهي في "+new Date(wallet.package_expires_at).toLocaleDateString("ar-EG")+".":""}</p>
    </div>
    <label className="player-call-conversation">المحادثة
      <select value={conversationId} onChange={e=>setConversationId(e.target.value)} disabled={!!activeCall||callBusy}>
        <option value="">اختر محادثة خاصة مقبولة</option>
        {conversations.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
    {incomingCalls.map(call=><div className="player-call-incoming" key={call.id}>
      <b>مكالمة واردة · {call.media_type==="video"?"فيديو":"صوت"}</b>
      <div className="player-call-actions"><button type="button" className="player-action-button" disabled={callBusy||!!activeCall} onClick={()=>acceptCall(call)}>قبول</button><button type="button" className="player-action-button" disabled={callBusy} onClick={()=>declineCall(call)}>رفض</button></div>
    </div>)}
    {activeCall&&<div className="player-call-live">
      <b>{activeCall.media_type==="video"?"مكالمة فيديو جارية":"مكالمة صوتية جارية"}</b>
      <span>الوقت المتبقي: {formatTime(remainingSeconds)}</span>
      <div className="player-call-media"><video ref={remoteVideoRef} autoPlay playsInline/><video ref={localVideoRef} autoPlay playsInline muted/></div>
      <button type="button" className="player-action-button" onClick={()=>finishCall()}>إنهاء المكالمة</button>
    </div>}
    {callNotice&&<p className="player-inline-note" role="status">{callNotice}</p>}</>:<>
      {incomingCalls.map(call=><div className="player-call-incoming" key={call.id}>
        <b>مكالمة واردة · {call.media_type==="video"?"فيديو":"صوت"}</b>
        <div className="player-call-actions"><button type="button" className="player-action-button" disabled={callBusy||!!activeCall} onClick={()=>acceptCall(call)}>قبول</button><button type="button" className="player-action-button" disabled={callBusy} onClick={()=>declineCall(call)}>رفض</button></div>
      </div>)}
      {activeCall&&<div className="player-call-live"><b>مكالمة جارية · {formatTime(remainingSeconds)}</b><div className="player-call-media player-call-media-compact"><video ref={remoteVideoRef} autoPlay playsInline className={activeCall.media_type==="video"?"":"player-call-audio-only"}/><video ref={localVideoRef} autoPlay playsInline muted className={activeCall.media_type==="video"?"":"player-call-audio-only"}/></div><button type="button" className="player-action-button" onClick={()=>finishCall()}>إنهاء المكالمة</button></div>}
      {callNotice&&<p className="player-inline-note" role="status">{callNotice}</p>}
    </>}
  </div>;
}
