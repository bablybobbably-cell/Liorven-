import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, ChefHat, Dumbbell, Droplets, ShieldCheck, Plus, Save, X, Lock, ClipboardCheck, Apple, Pencil, Archive } from "lucide-react";

const SECTIONS = [
  ["food_encyclopedia","موسوعة الطعام والقيم الغذائية","معلومات غذائية عامة ومكونات الطعام",Apple],
  ["player_kitchen","مطبخ اللاعب والوصفات المصورة","وصفات وأفكار وجبات",ChefHat],
  ["training_meals","وجبات قبل وبعد التدريب والمباريات","إرشادات تعليمية لتوقيت الوجبات",Dumbbell],
  ["match_nutrition","التغذية أثناء المباريات","مبادئ عامة أثناء المنافسات",BookOpen],
  ["hydration","الترطيب ومكافحة الجفاف","الماء والسوائل ومؤشرات الجفاف",Droplets],
  ["youth_nutrition","تغذية الناشئين وأولياء الأمور","محتوى توعوي مناسب للأسر",ShieldCheck],
  ["mistakes_habits","الأخطاء والعادات الغذائية","عادات شائعة وتصحيح المفاهيم",ClipboardCheck],
  ["products_supplements","المنتجات والمكملات والتحذيرات","معلومات تحذيرية وتثقيفية",ShieldCheck],
  ["comprehension_tests","اختبارات الفهم","أسئلة تقييم المحتوى التعليمي",ClipboardCheck],
  ["personal_nutrition","الملف الغذائي الشخصي","ملاحظات خاصة لا يراها غير صاحب الحساب",Lock]
];

const LANGUAGES = [{code:"en",label:"English"},{code:"fr",label:"Français"},{code:"es",label:"Español"},{code:"de",label:"Deutsch"},{code:"it",label:"Italiano"},{code:"pt",label:"Português"},{code:"tr",label:"Türkçe"},{code:"ru",label:"Русский"},{code:"zh",label:"中文"}];
const EMPTY = {category_key:"food_encyclopedia",title:"",summary:"",body:"",translations:{},content_type:"article",media_url:"",duration_minutes:"",is_free:true,price_mix:"",status:"draft"};
export default function NutritionCenter({supabase,user,isOwner=false,role="",language="ar"}) {
  const [resources,setResources]=useState([]);
  const [profile,setProfile]=useState({goals:"",food_preferences:"",allergy_notes:""});
  const [selected,setSelected]=useState("food_encyclopedia");
  const [draft,setDraft]=useState(EMPTY);
  const [editing,setEditing]=useState(null);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [showEditor,setShowEditor]=useState(false);
  const [tab,setTab]=useState("library");
  const [privateEligibility,setPrivateEligibility]=useState({checked:false,allowed:false,reason:"جارٍ التحقق من أهلية الملف الخاص..."});

  useEffect(()=>{
    let alive=true;
    const check=async()=>{
      if(!supabase||!user?.id||role!=="player"){if(alive)setPrivateEligibility({checked:true,allowed:false,reason:"الملف الغذائي الشخصي متاح لحساب اللاعب الموثق البالغ فقط."});return;}
      const {data,error}=await supabase.from("player_records").select("date_of_birth,registration_status").eq("user_id",user.id).maybeSingle();
      if(!alive)return;
      if(error||!data){setPrivateEligibility({checked:true,allowed:false,reason:"يلزم وجود ملف لاعب موثق ومعتمد للتحقق من الأهلية."});return;}
      const birth=new Date(data.date_of_birth+"T00:00:00");
      const today=new Date();let age=today.getFullYear()-birth.getFullYear();
      if(today.getMonth()<birth.getMonth()||(today.getMonth()===birth.getMonth()&&today.getDate()<birth.getDate()))age--;
      if(data.registration_status==="approved"&&age>=18)setPrivateEligibility({checked:true,allowed:true,reason:""});
      else setPrivateEligibility({checked:true,allowed:false,reason:age<18?"الملف الغذائي الشخصي متوقف لهذا الحساب القاصر حتى توفير موافقة ولي الأمر ضمن مسار موافقات مستقل.":"يلزم اعتماد ملف اللاعب أولًا."});
    };
    check();return()=>{alive=false;};
  },[supabase,user?.id,role]);

  const load=async()=>{
    if(!supabase||!user?.id){setLoading(false);setNotice("يلزم تسجيل الدخول والاتصال بقاعدة البيانات.");return;}
    setLoading(true);
    const [r,p]=await Promise.all([
      supabase.from("nutrition_resources").select("*").order("created_at",{ascending:false}),
      privateEligibility.allowed ? supabase.from("player_nutrition_private_profiles").select("goals,food_preferences,allergy_notes").eq("user_id",user.id).maybeSingle() : Promise.resolve({data:null,error:null})
    ]);
    if(r.error)setNotice("تعذر تحميل مكتبة التغذية: "+r.error.message);
    else setResources(r.data||[]);
    if(p.error)setNotice("تعذر تحميل الملف الشخصي الخاص: "+p.error.message);
    else setProfile(p.data||{goals:"",food_preferences:"",allergy_notes:""});
    setLoading(false);
  };
  useEffect(()=>{load();},[user?.id,privateEligibility.allowed]);
  const visible=useMemo(()=>resources.filter(x=>x.category_key===selected && (isOwner || x.status==="published")),[resources,selected,isOwner]);
  const startNew=()=>{setDraft({...EMPTY,category_key:selected});setEditing(null);setShowEditor(true);};
  const startEdit=(item)=>{setDraft({...item,translations:item.translations||{},duration_minutes:item.duration_minutes??"",price_mix:item.price_mix??"",media_url:item.media_url||""});setEditing(item.id);setShowEditor(true);};
  const saveResource=async()=>{
    if(!isOwner||!draft.title.trim()){setNotice("اكتب عنوان المحتوى أولًا.");return;}
    setBusy(true);setNotice("");
    const payload={category_key:draft.category_key,title:draft.title.trim(),summary:draft.summary.trim(),body:draft.body,content_type:draft.content_type,media_url:draft.media_url.trim()||null,duration_minutes:draft.duration_minutes?Number(draft.duration_minutes):null,is_free:Boolean(draft.is_free),price_mix:draft.price_mix===""?null:Number(draft.price_mix),status:draft.status,translations:draft.translations||{},updated_by:user.id};
    const result=editing
      ? await supabase.from("nutrition_resources").update(payload).eq("id",editing)
      : await supabase.from("nutrition_resources").insert({...payload,created_by:user.id});
    setBusy(false);
    if(result.error){setNotice("تعذر حفظ المحتوى: "+result.error.message);return;}
    setNotice("تم حفظ المحتوى.");
    setShowEditor(false);await load();
  };
  const archive=async(item)=>{
    if(!isOwner||!window.confirm("أرشفة هذا المحتوى؟"))return;
    const {error}=await supabase.from("nutrition_resources").update({status:"archived",updated_by:user.id}).eq("id",item.id);
    setNotice(error?"تعذر الأرشفة: "+error.message:"تمت أرشفة المحتوى.");
    if(!error)await load();
  };
  const saveProfile=async()=>{
    if(!privateEligibility.allowed){setNotice(privateEligibility.reason||"الملف الخاص غير متاح لهذا الحساب.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.from("player_nutrition_private_profiles").upsert({user_id:user.id,...profile,updated_at:new Date().toISOString()},{onConflict:"user_id"});
    setBusy(false);setNotice(error?"تعذر حفظ الملف الخاص: "+error.message:"تم حفظ ملفك الغذائي الخاص.");
  };
  const section=SECTIONS.find(x=>x[0]===selected)||SECTIONS[0];
  const SectionIcon=section[3];
  return <div className="section-page nutrition-center">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN FOOTBALL NUTRITION</div><h1>أكاديمية التغذية الكروية</h1><p>مكتبة تعليمية منظمة للاعبين والأسر، مع ملف شخصي خاص بصاحبه.</p></div>{isOwner&&<button className="btn primary" onClick={startNew}><Plus size={16}/> إضافة محتوى</button>}</div>
    <div className="nutrition-notice"><ShieldCheck size={18}/><span>المحتوى تعليمي عام وليس تشخيصًا أو خطة علاجية. لا تُعرض بيانات الملف الغذائي الشخصي على المدربين أو الأندية أو إدارة المنصة.</span></div>
    <div className="nutrition-tabs"><button className={tab==="library"?"active":""} onClick={()=>setTab("library")}>المكتبة التعليمية</button><button className={tab==="private"?"active":""} onClick={()=>setTab("private")}>ملفي الغذائي الخاص</button></div>
    {tab==="library"&&<>
      <div className="nutrition-section-grid">{SECTIONS.filter(x=>x[0]!=="personal_nutrition").map(([key,label,desc,Icon])=><button key={key} className={selected===key?"nutrition-section-card selected":"nutrition-section-card"} onClick={()=>setSelected(key)}><Icon size={20}/><b>{label}</b><small>{desc}</small><span>{resources.filter(r=>r.category_key===key&&r.status==="published").length} محتوى منشور</span></button>)}</div>
      <div className="panel"><div className="panel-head"><div><div className="eyebrow">LIBRARY SECTION</div><h2><SectionIcon size={20}/> {section[1]}</h2><p>{section[2]}</p></div>{isOwner&&<button className="btn secondary small" onClick={startNew}><Plus size={15}/> إضافة</button>}</div>
        {loading?<p>جارٍ التحميل...</p>:visible.length===0?<div className="empty-state">لا يوجد محتوى منشور في هذا القسم حتى الآن.{isOwner?" أضف أول مادة من زر الإضافة.":" سيتم نشر المواد بعد مراجعتها واعتمادها."}</div>:
          <div className="nutrition-resource-list">{visible.map(item=><article className="nutrition-resource" key={item.id}><div className="nutrition-resource-head"><div><b>{item.translations?.[language]?.title||item.title}</b><small>{item.translations?.[language]?.summary||item.summary||"محتوى تعليمي"}</small></div><span className={item.is_free?"nutrition-free":"nutrition-locked"}>{item.is_free?"مجاني": "محتوى مدفوع"}</span></div>
            {item.is_free||isOwner?<div className="nutrition-body">{item.translations?.[language]?.body||item.body||"سيتم إضافة التفاصيل قريبًا."}{language!=="ar"&&!item.translations?.[language]?.body&&<small className="nutrition-translation-fallback">لا تتوفر ترجمة لهذه المادة بعد؛ المعروض هو النص العربي.</small>}</div>:<div className="nutrition-locked-note"><Lock size={16}/> المحتوى غير متاح حاليًا. لم يتم تفعيل الدفع أو خصم MIX.</div>}
            {item.media_url&&<a href={item.media_url} target="_blank" rel="noreferrer">فتح المادة المرئية</a>}
            <small>{({article:"مقال",video:"فيديو",recipe:"وصفة",meal_plan:"برنامج وجبات",quiz:"اختبار"}[item.content_type]||"محتوى")}{item.duration_minutes? " · "+item.duration_minutes+" دقيقة":""}{!item.is_free&&item.price_mix!=null?" · "+item.price_mix+" MIX":""}</small>
            {isOwner&&<div className="nutrition-actions"><button className="btn secondary small" onClick={()=>startEdit(item)}><Pencil size={14}/> تعديل</button>{item.status!=="archived"&&<button className="btn secondary small" onClick={()=>archive(item)}><Archive size={14}/> أرشفة</button>}</div>}
          </article>)}</div>}
      </div>
      {isOwner&&showEditor&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowEditor(false)}><div className="modal nutrition-editor"><div className="modal-head"><h2>{editing?"تعديل محتوى":"إضافة محتوى غذائي"}</h2><button className="icon-btn" onClick={()=>setShowEditor(false)}><X size={18}/></button></div>
        <label>القسم<select value={draft.category_key} onChange={e=>setDraft({...draft,category_key:e.target.value})}>{SECTIONS.filter(x=>x[0]!=="personal_nutrition").map(x=><option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></label>
        <label>العنوان<input value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} maxLength={180}/></label>
        <label>ملخص قصير<textarea value={draft.summary} onChange={e=>setDraft({...draft,summary:e.target.value})} maxLength={700}/></label>
        <label>نوع المادة<select value={draft.content_type} onChange={e=>setDraft({...draft,content_type:e.target.value})}><option value="article">مقال</option><option value="video">فيديو</option><option value="recipe">وصفة</option><option value="meal_plan">برنامج وجبات</option><option value="quiz">اختبار</option></select></label>
        <label>التفاصيل<textarea rows="8" value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})} maxLength={30000}/></label>
        <details className="nutrition-translations"><summary>إضافة ترجمات للمادة — 9 لغات</summary>
          {LANGUAGES.map(lang=><fieldset key={lang.code}><legend>{lang.label}</legend>
            <label>العنوان<input value={draft.translations?.[lang.code]?.title||""} onChange={e=>setDraft({...draft,translations:{...draft.translations,[lang.code]:{...draft.translations?.[lang.code],title:e.target.value}}})} maxLength={180}/></label>
            <label>الملخص<textarea rows="2" value={draft.translations?.[lang.code]?.summary||""} onChange={e=>setDraft({...draft,translations:{...draft.translations,[lang.code]:{...draft.translations?.[lang.code],summary:e.target.value}}})} maxLength={700}/></label>
            <label>النص<textarea rows="4" value={draft.translations?.[lang.code]?.body||""} onChange={e=>setDraft({...draft,translations:{...draft.translations,[lang.code]:{...draft.translations?.[lang.code],body:e.target.value}}})} maxLength={30000}/></label>
          </fieldset>)}
        </details>
        <label>رابط مادة مرئية (اختياري)<input type="url" value={draft.media_url} onChange={e=>setDraft({...draft,media_url:e.target.value})} placeholder="https://..."/></label>
        <div className="form-grid"><label>المدة بالدقائق<input type="number" min="1" max="240" value={draft.duration_minutes} onChange={e=>setDraft({...draft,duration_minutes:e.target.value})}/></label><label>السعر MIX (بيانات فقط)<input type="number" min="0" value={draft.price_mix} onChange={e=>setDraft({...draft,price_mix:e.target.value})}/></label></div>
        <label className="nutrition-check"><input type="checkbox" checked={draft.is_free} onChange={e=>setDraft({...draft,is_free:e.target.checked})}/> محتوى مجاني</label>
        <label>حالة النشر<select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}><option value="draft">مسودة</option><option value="published">منشور</option><option value="archived">مؤرشف</option></select></label>
        <p className="nutrition-privacy-note">الأسعار هنا بيانات إدارية فقط؛ لا يوجد تحصيل أو خصم MIX في هذه النسخة.</p>
        <div className="modal-actions"><button className="btn secondary" onClick={()=>setShowEditor(false)}>إلغاء</button><button className="btn primary" disabled={busy} onClick={saveResource}><Save size={15}/> حفظ</button></div>
      </div></div>}
    </>}
    {tab==="private"&&!privateEligibility.allowed&&<div className="panel nutrition-private"><div className="panel-head"><div><h2>الملف الغذائي الشخصي</h2><p>{privateEligibility.reason}</p></div><Lock size={22}/></div><p className="nutrition-privacy-note">لا نجمع ملاحظات الحساسية أو البيانات الغذائية الشخصية من حسابات القاصرين قبل بناء مسار موافقة ولي الأمر وتوثيقه. هذه الحماية مطبقة أيضًا في قاعدة البيانات.</p></div>}
    {tab==="private"&&privateEligibility.allowed&&<div className="panel nutrition-private"><div className="panel-head"><div><h2>ملفي الغذائي الشخصي</h2><p>اختياري وخاص بحسابك فقط؛ لا يراه المالك أو المدرب أو النادي أو ولي الأمر من خلال هذه الخدمة.</p></div><Lock size={22}/></div>
      <label>أهدافي الغذائية<textarea rows="3" maxLength={2000} value={profile.goals} onChange={e=>setProfile({...profile,goals:e.target.value})} placeholder="اكتب أهدافك أو ملاحظاتك..."/></label>
      <label>تفضيلات الطعام<textarea rows="3" maxLength={2000} value={profile.food_preferences} onChange={e=>setProfile({...profile,food_preferences:e.target.value})} placeholder="اختياري"/></label>
      <label>الحساسية أو ملاحظات غذائية خاصة<textarea rows="3" maxLength={2000} value={profile.allergy_notes} onChange={e=>setProfile({...profile,allergy_notes:e.target.value})} placeholder="اختياري — لا تكتب معلومات لا ترغب في حفظها"/></label>
      <p className="nutrition-privacy-note">لا تستخدم هذه الملاحظات بديلًا عن الطبيب أو أخصائي التغذية. الملف غير متاح للمدربين والأندية وإدارة المنصة عبر صلاحيات التطبيق.</p>
      <button className="btn primary" disabled={busy} onClick={saveProfile}><Save size={15}/> حفظ ملفي الخاص</button>
    </div>}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
  </div>;
}
