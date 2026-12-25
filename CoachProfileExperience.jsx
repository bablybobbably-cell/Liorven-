import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Plus, Trash2, Clock3, Eye, EyeOff } from "lucide-react";

const COPY = {
  ar: {
    title: "أماكن ومواعيد التدريب", desc: "اعرض مواعيدك ومناطق التدريب للاعبين وأولياء الأمور.",
    add: "إضافة موعد تدريب", name: "اسم الحصة", nameHint: "مثال: تدريب مهارات فردية",
    day: "اليوم", time: "الوقت", duration: "المدة بالدقائق", place: "مكان التدريب",
    placeHint: "اسم الملعب أو مركز التدريب", city: "المدينة / المنطقة", cityHint: "مثال: الإسكندرية",
    public: "ظاهر في صفحة المدرب العامة", private: "غير ظاهر للعامة", save: "إضافة الموعد",
    loading: "جارٍ تحميل المواعيد...", empty: "لم تضف مواعيد تدريب حتى الآن.",
    error: "تعذر تحميل المواعيد: ", saveError: "تعذر حفظ الموعد: ",
    saved: "تمت إضافة موعد التدريب.", deleteError: "تعذر حذف الموعد: ",
    deleted: "تم حذف الموعد.", notDeleted: "لم يُحذف الموعد؛ تأكد من صلاحية عضوية المدرب.", notUpdated: "لم تتغير الخصوصية؛ تأكد من صلاحية عضوية المدرب.", remove: "حذف", days: ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"],
    minutes: "دقيقة", publicTag: "متاح للعامة", privateTag: "خاص", show: "إظهار للعامة", hide: "إخفاء من العامة", visibilityError: "تعذر تغيير الخصوصية: ", visibilityUpdated: "تم تحديث خصوصية الموعد.", invalid: "اكتب اسم الحصة ومكان التدريب بحرفين على الأقل، وتأكد من مدة التدريب."
  },
  en: {
    title: "Training locations & times", desc: "Show players and guardians when and where you train.",
    add: "Add training time", name: "Session name", nameHint: "e.g. Individual skills training",
    day: "Day", time: "Time", duration: "Duration (minutes)", place: "Training location",
    placeHint: "Pitch or training center", city: "City / area", cityHint: "e.g. Alexandria",
    public: "Visible on the public coach page", private: "Hidden from public", save: "Add session",
    loading: "Loading sessions...", empty: "No training times added yet.",
    error: "Could not load sessions: ", saveError: "Could not save session: ",
    saved: "Training time added.", deleteError: "Could not delete session: ",
    deleted: "Session deleted.", notDeleted: "No session was deleted; confirm the coach membership is active.", notUpdated: "Visibility was not changed; confirm the coach membership is active.", remove: "Delete", days: ["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"],
    minutes: "min", publicTag: "Public", privateTag: "Private", show: "Make public", hide: "Hide from public", visibilityError: "Could not update visibility: ", visibilityUpdated: "Session visibility updated.", invalid: "Enter a session name and location with at least two characters, and check the duration."
  }
};

export default function CoachProfileExperience({ user, language = "ar", supabaseClient }) {
  const isArabic = String(language || "ar").toLowerCase().startsWith("ar");
  const t = isArabic ? COPY.ar : COPY.en;
  const direction = isArabic ? "rtl" : "ltr";
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    title: "", day_of_week: "0", start_time: "17:00", duration_minutes: "90",
    location_name: "", city: "", is_public: true
  });

  const load = useCallback(async () => {
    if (!supabaseClient || !user?.id) { setLoading(false); setNotice(t.error + "Database unavailable"); return; }
    setLoading(true);
    try {
      const { data, error } = await supabaseClient
        .from("coach_training_sessions")
        .select("id,title,day_of_week,start_time,duration_minutes,location_name,city,is_public")
        .eq("coach_user_id", user.id)
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw error;
      setSessions(data || []);
      setNotice("");
    } catch (error) {
      setNotice(t.error + (error?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  }, [supabaseClient, user?.id, t.error]);

  useEffect(() => { load(); }, [load]);

  async function addSession(event) {
    event.preventDefault();
    if (!user?.id || !supabaseClient) return;
    if (form.title.trim().length < 2 || form.location_name.trim().length < 2 || !Number.isInteger(Number(form.duration_minutes)) || Number(form.duration_minutes) < 15 || Number(form.duration_minutes) > 300) {
      setNotice(t.invalid);
      return;
    }
    setBusy(true); setNotice("");
    try {
      const payload = {
        coach_user_id: user.id,
        title: form.title.trim(),
        day_of_week: Number(form.day_of_week),
        start_time: form.start_time,
        duration_minutes: Number(form.duration_minutes),
        location_name: form.location_name.trim(),
        city: form.city.trim() || null,
        is_public: Boolean(form.is_public)
      };
      const { error } = await supabaseClient.from("coach_training_sessions").insert(payload);
      if (error) throw error;
      setForm({ title: "", day_of_week: "0", start_time: "17:00", duration_minutes: "90", location_name: "", city: "", is_public: true });
      setNotice(t.saved);
      await load();
    } catch (error) {
      setNotice(t.saveError + (error?.message || "Unknown error"));
    } finally {
      setBusy(false);
    }
  }

  async function removeSession(id) {
    if (!user?.id || !supabaseClient) return;
    setBusy(true); setNotice("");
    try {
      const { data, error } = await supabaseClient.from("coach_training_sessions").delete().eq("id", id).eq("coach_user_id", user.id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error(t.notDeleted);
      setSessions(rows => rows.filter(row => row.id !== id));
      setNotice(t.deleted);
    } catch (error) {
      setNotice(t.deleteError + (error?.message || "Unknown error"));
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisibility(row) {
    if (!user?.id || !supabaseClient || busy) return;
    setBusy(true); setNotice("");
    const nextVisibility = !row.is_public;
    try {
      const { data, error } = await supabaseClient.from("coach_training_sessions")
        .update({ is_public: nextVisibility })
        .eq("id", row.id)
        .eq("coach_user_id", user.id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data?.id) throw new Error(t.notUpdated);
      setSessions(rows => rows.map(item => item.id === row.id ? { ...item, is_public: nextVisibility } : item));
      setNotice(t.visibilityUpdated);
    } catch (error) {
      setNotice(t.visibilityError + (error?.message || "Unknown error"));
    } finally {
      setBusy(false);
    }
  }

  const grouped = useMemo(() => t.days.map((day, index) => ({
    day, index, rows: sessions.filter(row => Number(row.day_of_week) === index)
  })).filter(group => group.rows.length), [sessions, t.days]);

  return <div className="training-schedule-page coach-training-profile" dir={direction}>
    <section className="panel training-add-panel">
      <div className="panel-head"><div><h2>{t.title}</h2><p>{t.desc}</p></div><CalendarDays color="#c7a45b" /></div>
      <form className="training-form" onSubmit={addSession}>
        <div><label>{t.name}</label><input required minLength={2} maxLength={100} value={form.title} placeholder={t.nameHint} onChange={e => setForm(v => ({...v, title:e.target.value}))} /></div>
        <div><label>{t.day}</label><select value={form.day_of_week} onChange={e => setForm(v => ({...v, day_of_week:e.target.value}))}>{t.days.map((day,index)=><option key={index} value={index}>{day}</option>)}</select></div>
        <div><label>{t.time}</label><input type="time" required value={form.start_time} onChange={e => setForm(v => ({...v, start_time:e.target.value}))} /></div>
        <div><label>{t.duration}</label><input type="number" required min="15" max="300" step="15" value={form.duration_minutes} onChange={e => setForm(v => ({...v, duration_minutes:e.target.value}))} /></div>
        <div><label>{t.place}</label><input required minLength={2} maxLength={120} value={form.location_name} placeholder={t.placeHint} onChange={e => setForm(v => ({...v, location_name:e.target.value}))} /></div>
        <div><label>{t.city}</label><input maxLength={80} value={form.city} placeholder={t.cityHint} onChange={e => setForm(v => ({...v, city:e.target.value}))} /></div>
        <label className="coach-session-visibility"><input type="checkbox" checked={form.is_public} onChange={e => setForm(v => ({...v, is_public:e.target.checked}))} /> {form.is_public ? t.public : t.private}</label>
        <button className="btn primary" type="submit" disabled={busy}><Plus size={16}/>{t.save}</button>
      </form>
    </section>
    <section className="panel">
      <div className="panel-head"><div><h2>{t.title}</h2><p>{sessions.length}</p></div><MapPin color="#c7a45b"/></div>
      {loading ? <p>{t.loading}</p> : grouped.length ? <div className="training-week-grid">
        {grouped.map(group=><div className="training-day" key={group.index}><h3>{group.day}</h3>
          {group.rows.map(row=><article className="training-session" key={row.id}>
            <div className="training-session-time"><Clock3 size={13}/> {String(row.start_time).slice(0,5)} · {row.duration_minutes} {t.minutes}</div>
            <b>{row.title}</b><small><MapPin size={13}/> {row.location_name}{row.city ? " · "+row.city : ""}</small>
            <small>{row.is_public ? <><Eye size={13}/> {t.publicTag}</> : <><EyeOff size={13}/> {t.privateTag}</>}</small>
            <button className="btn secondary" type="button" disabled={busy} onClick={()=>toggleVisibility(row)}>{row.is_public ? t.hide : t.show}</button>
            <button className="delete-btn" type="button" disabled={busy} onClick={()=>removeSession(row.id)}><Trash2 size={14}/> {t.remove}</button>
          </article>)}
        </div>)}
      </div> : <div className="empty-state">{t.empty}</div>}
    </section>
    {notice && <p className="media-notice" role="status">{notice}</p>}
  </div>;
}
