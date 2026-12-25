import React, { useEffect, useState } from "react";

const POSITION_LABELS = {
  goalkeeper:"حارس مرمى",right_back:"ظهير أيمن",left_back:"ظهير أيسر",center_back:"قلب دفاع",
  defensive_midfielder:"وسط دفاعي",central_midfielder:"وسط ملعب",attacking_midfielder:"وسط هجومي",
  right_winger:"جناح أيمن",left_winger:"جناح أيسر",forward:"مهاجم"
};

export default function PublicPlayerPassport({ supabaseClient, playerId }) {
  const [record,setRecord]=useState(null);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState("");

  useEffect(()=>{
    let alive=true;
    async function load(){
      if(!supabaseClient||!playerId){setNotice("تعذر فتح الجواز الكروي.");setLoading(false);return;}
      const {data,error}=await supabaseClient.rpc("get_public_player_passport",{p_player_user_id:playerId});
      if(!alive)return;
      if(error){setNotice("تعذر تحميل الجواز الكروي حاليًا.");setRecord(null);}
      else if(!data){setNotice("هذا الجواز غير متاح للعامة أو لم يحصل على الاعتماد والموافقة المطلوبة.");setRecord(null);}
      else{setRecord(data);setNotice("");}
      setLoading(false);
    }
    load();
    return ()=>{alive=false;};
  },[supabaseClient,playerId]);

  if(loading)return <main className="auth-screen" dir="rtl"><section className="auth-card"><b>LIORVEN</b><p>جارٍ تحميل الجواز الكروي العام...</p></section></main>;
  if(!record)return <main className="auth-screen" dir="rtl"><section className="auth-card"><b>LIORVEN</b><h1>الجواز الكروي العام</h1><p role="status">{notice||"الملف غير متاح."}</p><small>لا يتم عرض بيانات الاتصال أو المستندات الخاصة في هذا الرابط.</small></section></main>;

  const fields=[
    ["المركز الأساسي",POSITION_LABELS[record.primary_position]||"غير مسجل"],
    ["المركز الثانوي",POSITION_LABELS[record.secondary_position]||"غير مسجل"],
    ["العمر",record.age?record.age+" سنة":"غير مسجل"],
    ["الجنسية",record.nationality||"غير مسجلة"],
    ["الطول",record.height_cm?record.height_cm+" سم":"غير مسجل"],
    ["الوزن",record.weight_kg?record.weight_kg+" كجم":"غير مسجل"],
    ["القدم المفضلة",record.preferred_foot==="right"?"اليمنى":record.preferred_foot==="left"?"اليسرى":record.preferred_foot==="both"?"كلتا القدمين":"غير مسجل"],
    ["رقم القميص",record.jersey_number??"غير مسجل"]
  ];
  return <main className="auth-screen" dir="rtl">
    <section className="auth-card" style={{width:"min(760px,94vw)",maxWidth:"760px"}}>
      <div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>الجواز الكروي العام</small></div></div>
      <h1>{record.display_name}</h1>
      <p className="auth-sub">ملف رياضي عام · البيانات المعروضة معتمدة ومسموح بنشرها.</p>
      <div className="player-career-stats">{fields.map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
      <h3>المهارات الكروية</h3>
      {record.skills?.length?<div className="player-career-stats">{record.skills.map((item,index)=><div key={index}><b>{item.title}</b>{item.level&&<small>{item.level}</small>}</div>)}</div>:<p>لا توجد مهارات منشورة.</p>}
      <h3>الإنجازات والبطولات</h3>
      {record.achievements?.length?<div className="player-career-table"><table><thead><tr><th>الإنجاز</th><th>السنة</th><th>الجهة</th></tr></thead><tbody>{record.achievements.map((item,index)=><tr key={index}><td>{item.title}</td><td>{item.year||"—"}</td><td>{item.organization||"—"}</td></tr>)}</tbody></table></div>:<p>لا توجد إنجازات منشورة.</p>}
      <p className="security-muted">لا يتضمن هذا الجواز رقم الهاتف أو البريد الإلكتروني أو المستندات أو بيانات التواصل الخاصة.</p>
    </section>
  </main>;
}
