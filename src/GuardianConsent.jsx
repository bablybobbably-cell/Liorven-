import React, { useEffect, useState } from "react";

// Link request (guardian), approval (player), verification (owner), consent (guardian).
export default function GuardianConsent({ supabase, user, isOwner = false }) {
  const [code, setCode] = useState("");
  const [pending, setPending] = useState([]);
  const [queue, setQueue] = useState([]);
  const [links, setLinks] = useState([]);
  const [last, setLast] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const [l, e] = await Promise.all([
      supabase.from("guardian_links").select("player_user_id").eq("guardian_user_id", user.id).eq("status", "active"),
      supabase.from("guardian_consent_events").select("player_user_id,event_type,id").order("id"),
    ]);
    if (l.error || e.error) return setNotice("تعذر تحميل موافقات ولي الأمر.");
    setLinks(l.data);
    const p = await supabase.from("guardian_links").select("id,relationship_label").eq("player_user_id", user.id).eq("status", "pending");
    setPending(p.data || []);
    if (isOwner) {
      const q = await supabase.rpc("owner_guardian_queue");
      setQueue(q.data || []);
    }
    setLast(Object.fromEntries(e.data.map((x) => [x.player_user_id, x.event_type])));
  }
  useEffect(() => { refresh(); }, [user.id, isOwner]);

  async function run(request, done) {
    setBusy(true); setNotice("");
    const { error } = await request;
    if (error) setNotice("تعذر تنفيذ الطلب: " + error.message);
    else { setNotice(done); await refresh(); }
    setBusy(false);
  }
  const requestLink = () => run(supabase.from("guardian_links").insert({
    player_user_id: code.trim(), guardian_user_id: user.id, relationship_label: "parent",
  }), "الطلب اتبعت. اللاعب يوافق من حسابه وبعدها الإدارة تعتمده.");

  async function decide(player, grant) {
    const msg = grant
      ? "أقر بأني ولي الأمر وأوافق على تسجيل بيانات القاصر في LIORVEN."
      : "هتسحب موافقتك وتطلب حذف حساب القاصر. متأكد؟";
    if (!window.confirm(msg)) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.rpc("record_guardian_consent", { p_player: player, p_grant: grant });
    if (error) setNotice("تعذر حفظ القرار: " + error.message);
    else await refresh();
    setBusy(false);
  }

  return (
    <section className="auth-alert" dir="rtl">
      <h3>ولي الأمر</h3>
      <p>كود اللاعب بتاعك (ابعته لولي أمرك): <b dir="ltr">{user.id}</b></p>
      {pending.map((x) => (
        <p key={x.id}>
          طلب ربط ولي أمر{" "}
          {[true, false].map((ok) => (
            <button key={String(ok)} className="btn" disabled={busy}
              onClick={() => run(supabase.rpc("respond_to_guardian_request", { p_link_id: x.id, p_approve: ok }), "تم.")}>
              {ok ? "موافق" : "رفض"}
            </button>
          ))}
        </p>
      ))}
      <label>أنا ولي أمر: اكتب كود اللاعب <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} /></label>
      <button className="btn" disabled={busy || !code.trim()} onClick={requestLink}>إرسال طلب الربط</button>
      {links.map(({ player_user_id: id }) => {
        const granted = last[id] === "consent_granted";
        return (
          <p key={id}>
            لاعب {id.slice(0, 8)}: {granted ? "الموافقة سارية" : "لا توجد موافقة سارية"}{" "}
            <button className="btn primary" disabled={busy} onClick={() => decide(id, !granted)}>
              {granted ? "سحب الموافقة" : "أوافق"}
            </button>
            {granted && (
              <button className="btn" disabled={busy}
                onClick={() => window.confirm("تسمح إن صفحة اللاعب تبقى عامة؟") && run(supabase.rpc("set_player_public_profile_consent", { p_player_user_id: id, p_allow: true }), "تم السماح بالصفحة العامة.")}>
                السماح بصفحة عامة
              </button>
            )}
          </p>
        );
      })}
      {queue.map((x) => (
        <p key={x.kind + x.ref + x.guardian_name}>
          {x.player_name} / ولي الأمر: {x.guardian_name}{" "}
          {x.kind === "verify" ? (
            <button className="btn primary" disabled={busy}
              onClick={() => window.confirm("اتأكدت من إثبات صلة ولي الأمر؟") && run(supabase.rpc("verify_guardian_link", { p_link: x.ref }), "تم الاعتماد.")}>
              اعتماد الصلة
            </button>
          ) : (
            <b>مطلوب حذف الحساب قبل {new Date(x.due).toLocaleDateString("ar-EG")}</b>
          )}
        </p>
      ))}
      {notice && <p>{notice}</p>}
    </section>
  );
}
