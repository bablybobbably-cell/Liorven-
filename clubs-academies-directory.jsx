import React, { useMemo, useState } from "react";
import { Building2, Search, ShieldCheck, Plus, MapPin, Info } from "lucide-react";

/**
 * Shared Clubs / Academies directory shell.
 * Intentionally does not query raw organization/player tables: the public
 * projection and owner-reviewed registration workflow are not deployed yet.
 */
export default function ClubsAcademiesDirectory() {
  const [kind, setKind] = useState("club");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  const heading = kind === "club" ? "دليل النوادي" : "دليل الأكاديميات";
  const registrationLabel = kind === "club" ? "سجّل ناديك" : "سجّل أكاديميتك";
  const normalizedName = useMemo(() => name.trim(), [name]);
  const normalizedCity = useMemo(() => city.trim(), [city]);

  return (
    <div className="organization-directory">
      <div className="page-heading">
        <div>
          <div className="eyebrow">LIORVEN · شبكة كرة القدم</div>
          <h1>{heading}</h1>
          <p>اكتشف الجهات الرياضية المعتمدة وصفحاتها الرسمية.</p>
        </div>
      </div>

      <section className="panel">
        <div className="form-grid">
          <div className="form-field">
            <label>نوع الجهة</label>
            <div className="heading-actions">
              <button type="button" className={kind === "club" ? "btn primary" : "btn secondary"} onClick={() => setKind("club")}>النوادي</button>
              <button type="button" className={kind === "academy" ? "btn primary" : "btn secondary"} onClick={() => setKind("academy")}>الأكاديميات</button>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="org-directory-name">البحث باسم الجهة</label>
            <div className="searchbox"><Search size={17}/><input id="org-directory-name" value={name} onChange={event => setName(event.target.value)} placeholder="اكتب اسم النادي أو الأكاديمية"/></div>
          </div>
          <div className="form-field">
            <label htmlFor="org-directory-city">المدينة</label>
            <div className="searchbox"><MapPin size={17}/><input id="org-directory-city" value={city} onChange={event => setCity(event.target.value)} placeholder="ابحث بالمدينة"/></div>
          </div>
        </div>
        <div className="heading-actions" style={{marginTop:16}}>
          <button className="btn primary" type="button" disabled title="يُفعّل بعد تجهيز مسار التسجيل ومراجعة المالك"><Plus size={17}/>{registrationLabel}</button>
        </div>
      </section>

      <section className="panel coming-soon" aria-live="polite">
        <div className="coming-icon"><Building2 size={26}/></div>
        <h2>دليل الجهات قيد التجهيز الآمن</h2>
        <p>لن نعرض سجلات غير موثقة أو نفتح بيانات اللاعبين من جداول الإدارة. سيظهر هنا فقط النادي أو الأكاديمية المعتمدة بعد تجهيز واجهة القراءة العامة الآمنة.</p>
        {(normalizedName || normalizedCity) && <p className="security-muted">فلاتر البحث جاهزة: {normalizedName ? `الاسم: ${normalizedName}` : ""}{normalizedName && normalizedCity ? " · " : ""}{normalizedCity ? `المدينة: ${normalizedCity}` : ""}. لم يتم إرسال البحث إلى قاعدة البيانات بعد.</p>}
        <div className="coming-note"><ShieldCheck size={16}/> قوائم اللاعبين القُصّر وملفاتهم لن تظهر في الدليل العام.</div>
        <p className="security-muted"><Info size={14} style={{display:"inline",verticalAlign:"middle"}}/> التسجيل والتوثيق وربط اللاعب ستظل تحت مراجعة وصلاحيات مالك LIORVEN.</p>
      </section>
    </div>
  );
}
