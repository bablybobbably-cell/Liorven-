import React, { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";

const screeningLabels = {
  email_contact: "بريد إلكتروني داخل النص",
  external_link: "رابط خارجي",
  direct_contact_request: "طلب تواصل مباشر",
  fee_or_payment_language: "إشارة إلى رسوم أو دفع"
};

export default function OpportunityModerationCenter({ supabase, role }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [reasons, setReasons] = useState({});
  const [notice, setNotice] = useState("");
  const isOwner = role === "platform_owner";

  async function refresh() {
    if (!supabase || !isOwner) { setRows([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.rpc("list_club_opportunity_moderation_queue");
    if (error) { setRows([]); setNotice("تعذر تحميل طلبات مراجعة الفرص: " + error.message); }
    else { setRows(data || []); setNotice(""); }
    setLoading(false);
  }

  useEffect(() => { refresh(); }, [role]);

  async function decide(row, decision) {
    const reason = (reasons[row.opportunity_id] || "").trim();
    if (decision === "rejected" && reason.length < 5) {
      setNotice("اكتب سببًا واضحًا للرفض (5 أحرف على الأقل).");
      return;
    }
    setBusyId(row.opportunity_id);
    setNotice("");
    const { error } = await supabase.rpc("review_club_opportunity_moderation", {
      p_opportunity_id: row.opportunity_id,
      p_decision: decision,
      p_reason: reason || null
    });
    setBusyId("");
    if (error) { setNotice("تعذرت مراجعة الفرصة: " + error.message); return; }
    setNotice(decision === "approved" ? "تم اعتماد الفرصة ونشرها." : "تم رفض النشر مع حفظ السبب وإتاحة الاستئناف للمؤسسة.");
    await refresh();
  }

  return <div className="opportunities-page" dir="rtl">
    <div className="page-heading">
      <div><div className="eyebrow">LIORVEN CONTENT SAFETY</div><h1>مراجعة فرص الأندية</h1>
        <p>لا تظهر الفرصة للاعبين إلا بعد اعتمادها. ويحق للمؤسسة تقديم استئناف عند الرفض.</p></div>
      <button className="btn secondary" onClick={refresh} disabled={loading || Boolean(busyId)}><RefreshCw size={16}/>تحديث</button>
    </div>
    {notice && <div className="notice" role="status">{notice}</div>}
    {!isOwner ? <section className="panel"><div className="empty-state">هذه الصفحة متاحة لمالك المنصة فقط.</div></section> :
      <section className="panel">
        <div className="panel-head"><div><h2>طلبات النشر والاستئناف</h2><p>فحص أولي آلي بقواعد ثابتة، ثم مراجعة بشرية إلزامية لكل فرصة.</p></div><ShieldCheck size={20}/></div>
        {loading ? <div className="empty-state">جارٍ تحميل الطلبات...</div> :
          rows.length === 0 ? <div className="empty-state">لا توجد طلبات مراجعة مفتوحة حاليًا.</div> :
          <div className="table-wrap"><table><thead><tr><th>المؤسسة</th><th>الفرصة</th><th>المركز</th><th>الوصف</th><th>الفحص الأولي</th><th>الحالة</th><th>قرار المراجعة</th></tr></thead>
            <tbody>{rows.map(row => {
              const flags = Array.isArray(row.screening_flags) ? row.screening_flags : [];
              return <tr key={row.opportunity_id}>
                <td>{row.organization_name}</td><td>{row.title}</td><td>{row.playing_position}</td>
                <td>{row.description || "—"}</td>
                <td>
                  {row.screening_status === "clear" && flags.length === 0 ? <span className="status">لم ترصد القواعد مؤشرات</span> :
                    <div><b>{flags.length ? "تحتاج انتباه المراجع" : "لم يكتمل الفحص"}</b>
                      {flags.length > 0 && <ul>{flags.map(flag => <li key={flag}>{screeningLabels[flag] || "مؤشر إضافي"}</li>)}</ul>}
                    </div>}
                </td>
                <td>{row.review_status === "appeal_pending" ? "استئناف" : "طلب جديد"}</td>
                <td><textarea rows={2} maxLength={2000} value={reasons[row.opportunity_id] || ""}
                  onChange={e => setReasons(v => ({ ...v, [row.opportunity_id]: e.target.value }))}
                  placeholder="سبب الرفض (إلزامي عند الرفض)"/>
                  <div className="opportunity-actions">
                    <button className="btn primary small" disabled={Boolean(busyId)} onClick={() => decide(row, "approved")}>اعتماد ونشر</button>
                    <button className="btn danger small" disabled={Boolean(busyId)} onClick={() => decide(row, "rejected")}>رفض مع السبب</button>
                  </div>
                </td>
              </tr>;
            })}</tbody></table></div>}
      </section>}
  </div>;
}
