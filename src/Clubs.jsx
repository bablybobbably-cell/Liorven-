import React, { useEffect, useState } from "react";

export default function Clubs({ supabase, id }) {
  const [data, setData] = useState(undefined);
  const [notice, setNotice] = useState("");
  const [mine, setMine] = useState([]);
  async function load() {
    const { data, error } = id
      ? await supabase.rpc("get_club_page", { p_org: id })
      : await supabase.rpc("get_club_directory");
    setData(error ? null : data);
  }
  useEffect(() => {
    load();
    if (!id) supabase.rpc("get_my_clubs").then(({ data }) => setMine(data || []));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    const f = new FormData(event.target);
    const { error } = await supabase.rpc("save_club_page", {
      p_org: id, p_about: f.get("about"), p_youth: f.get("youth"), p_published: f.get("published") === "on",
    });
    setNotice(error ? "تعذر الحفظ: " + error.message : "تم الحفظ.");
    if (!error) load();
  }

  const box = { maxWidth: 640, margin: "auto", padding: 16 };
  if (data === undefined) return <p dir="rtl">جاري التحميل…</p>;
  if (!data) return <p dir="rtl">الصفحة غير متاحة.</p>;
  if (!id) return (
    <main dir="rtl" style={box}>
      <a href="/">الرجوع للمنصة</a>
      {mine.length > 0 && <><h2>إدارة أنديتي</h2>
        {mine.map((c) => <p key={c.id}><a className="btn primary" href={"?club=" + c.id}>{c.name}</a></p>)}</>}
      <h1>الأندية المشتركة</h1>
      {data.length ? data.map((c) => <p key={c.id}><a className="btn" href={"?club=" + c.id}>{c.name}</a></p>) : <p>لسه مفيش أندية منشورة.</p>}
    </main>
  );
  return (
    <main dir="rtl" style={box}>
      <a href="?clubs">كل الأندية</a>
      <h1>{data.name}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{data.about}</p>
      <h2>البراعم والناشئين</h2>
      <p style={{ whiteSpace: "pre-wrap" }}>{data.youth_info}</p>
      {data.teams.map((t) => (
        <details key={t.id}>
          <summary>{t.name} {t.age_group}</summary>
          {t.players.map((p) => <p key={p.id}><a href={"?passport=" + p.id}>{p.name}</a></p>)}
          {!t.players.length && <p>مفيش ملفات لاعبين متاحة للعرض.</p>}
        </details>
      ))}
      {data.can_edit && (
        <form onSubmit={save} className="auth-form">
          <h3>إدارة صفحة النادي</h3>
          <label>عن النادي<textarea name="about" defaultValue={data.about} maxLength={3000} /></label>
          <label>قسم البراعم والناشئين (المواعيد، المدربين، الاختبارات)<textarea name="youth" defaultValue={data.youth_info} maxLength={3000} /></label>
          <label><input type="checkbox" name="published" defaultChecked={data.published} /> نشر الصفحة</label>
          <button className="btn primary">حفظ</button>
          {notice && <p>{notice}</p>}
        </form>
      )}
    </main>
  );
}
