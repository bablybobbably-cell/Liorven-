import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

const AR = {
  goalkeeper: "حارس مرمى", right_back: "ظهير أيمن", left_back: "ظهير أيسر", center_back: "قلب دفاع",
  defensive_midfielder: "وسط دفاعي", central_midfielder: "وسط ملعب", attacking_midfielder: "وسط هجومي",
  right_winger: "جناح أيمن", left_winger: "جناح أيسر", forward: "مهاجم", right: "اليمنى", left: "اليسرى", both: "الاتنين",
};

export default function FootballPassport({ supabase, id }) {
  const [p, setP] = useState(undefined);
  const [qr, setQr] = useState("");
  useEffect(() => {
    supabase.rpc("get_public_player_passport", { p_player_user_id: id })
      .then(({ data, error }) => setP(error ? null : data));
    QRCode.toDataURL(window.location.href, { width: 160 }).then(setQr).catch(() => {});
  }, [id]);

  if (p === undefined) return <p dir="rtl">جاري التحميل…</p>;
  if (!p) return <p dir="rtl">الجواز غير متاح. سجّل دخولك أولًا، ولازم يكون ملف اللاعب معتمد وعام.</p>;
  const rows = [
    ["السن", p.age], ["المركز", p.primary_position], ["مركز إضافي", p.secondary_position],
    ["الجنسية", p.nationality], ["الطول (سم)", p.height_cm], ["الوزن (كجم)", p.weight_kg],
    ["القدم", p.preferred_foot], ["رقم القميص", p.jersey_number],
  ];
  return (
    <main dir="rtl" style={{ maxWidth: 560, margin: "auto", padding: 16 }}>
      <h2>LIORVEN Football Passport</h2>
      <h1>{p.display_name}</h1>
      {qr && <img src={qr} alt="QR" />}
      <table><tbody>
        {rows.filter(([, v]) => v != null).map(([k, v]) => <tr key={k}><th>{k}</th><td>{AR[v] || v}</td></tr>)}
      </tbody></table>
      {[["المهارات", p.skills, "level"], ["الإنجازات", p.achievements, "year"]].map(([title, list, extra]) =>
        list?.length ? (
          <section key={title}><h3>{title}</h3><ul>
            {list.map((x, i) => <li key={i}>{x.title} {x[extra]}</li>)}
          </ul></section>
        ) : null)}
      <button className="btn primary" onClick={() => window.print()}>حفظ PDF / طباعة</button>
    </main>
  );
}
