import React, { useMemo, useState } from "react";
import { Building2, Users, Trophy, UserRound, MapPin, Plus, Search, Download, ShieldCheck, Sparkles, ChevronLeft, Trash2 } from "lucide-react";
import "./academy-portal.css";

export default function AcademyPortalExperience({
  academies = [], teams = [], players = [], coaches = [],
  onAdd, onDelete, onBackup, language = "ar"
}) {
  const [query, setQuery] = useState("");
  const isArabic = language === "ar";
  const visibleAcademies = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return academies;
    return academies.filter(item => `${item.name || ""} ${item.city || ""}`.toLocaleLowerCase().includes(term));
  }, [academies, query]);

  const metrics = [
    { label: isArabic ? "الأكاديميات" : "Academies", value: academies.length, icon: Building2 },
    { label: isArabic ? "اللاعبون" : "Players", value: players.length, icon: Users },
    { label: isArabic ? "الفرق" : "Teams", value: teams.length, icon: Trophy },
    { label: isArabic ? "المدربون" : "Coaches", value: coaches.length, icon: UserRound }
  ];

  return (
    <div className="academy-portal" dir={isArabic ? "rtl" : "ltr"}>
      <section className="academy-hero">
        <div className="academy-hero-pattern" aria-hidden="true" />
        <div className="academy-hero-content">
          <div className="academy-kicker"><Sparkles size={15} /> LIORVEN · ACADEMY PORTAL</div>
          <div className="academy-hero-copy">
            <span className="academy-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
            <h1>{isArabic ? "بوابة الأكاديمية الإلكترونية" : "Electronic Academy Portal"}</h1>
            <p>{isArabic ? "منظومة رياضية متكاملة… تُنظّم العمل، وتُبرز المواهب، وتفتح آفاقًا جديدة للنمو." : "One connected sports experience to organize operations, showcase talent and support growth."}</p>
          </div>
          <div className="academy-hero-actions">
            <button className="academy-primary-action" onClick={onAdd}><Plus size={18}/>{isArabic ? "إضافة أكاديمية" : "Add academy"}</button>
            <button className="academy-quiet-action" onClick={onBackup}><Download size={17}/>{isArabic ? "نسخة احتياطية" : "Backup"}</button>
          </div>
        </div>
        <div className="academy-hero-seal" aria-hidden="true">
          <div className="academy-seal-inner"><span>LIORVEN</span><Building2 size={35}/><small>ACADEMY</small></div>
        </div>
        <div className="academy-hero-ornament" aria-hidden="true">۞</div>
      </section>

      <div className="academy-stat-grid">
        {metrics.map(({label,value,icon:Icon}) => (
          <article className="academy-stat-card" key={label}>
            <span className="academy-stat-icon"><Icon size={20}/></span>
            <div><small>{label}</small><strong>{Number(value || 0).toLocaleString(isArabic ? "ar-EG" : "en-US")}</strong></div>
          </article>
        ))}
      </div>

      <section className="academy-section">
        <div className="academy-section-heading">
          <div><span className="academy-section-kicker">{isArabic ? "إدارة الكيانات الرياضية" : "SPORTS ORGANIZATION"}</span><h2>{isArabic ? "الأكاديميات التابعة للمؤسسة" : "Academies in this organization"}</h2><p>{isArabic ? "كل أكاديمية لها هويتها وسجلاتها وفروعها داخل منظومة LIORVEN." : "Each academy has its own identity, records and branches within LIORVEN."}</p></div>
          <label className="academy-search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={isArabic ? "ابحث باسم الأكاديمية أو المدينة" : "Search academy or city"} /></label>
        </div>

        {visibleAcademies.length ? (
          <div className="academy-card-grid">
            {visibleAcademies.map((academy,index) => (
              <article className="academy-card" key={academy.id || academy.name}>
                <div className="academy-card-top">
                  <div className="academy-card-emblem"><Building2 size={25}/></div>
                  <span className="academy-card-number">{String(index+1).padStart(2,"0")}</span>
                </div>
                <div className="academy-card-body">
                  <span className="academy-card-label">{isArabic ? "أكاديمية رياضية" : "SPORTS ACADEMY"}</span>
                  <h3>{academy.name}</h3>
                  <p className="academy-card-city"><MapPin size={15}/>{academy.city || (isArabic ? "لم تُحدد المدينة" : "City not specified")}</p>
                  <div className="academy-card-meta"><span>{isArabic ? "الفروع" : "Branches"}</span><b>{Number(academy.branches || 0).toLocaleString(isArabic ? "ar-EG" : "en-US")}</b></div>
                  <div className="academy-card-footer">
                    <span className="academy-status"><i/> {academy.status || (isArabic ? "مسجلة" : "Registered")}</span>
                    {onDelete && <button type="button" className="academy-delete" onClick={()=>onDelete(academy)} aria-label={isArabic ? "حذف الأكاديمية" : "Delete academy"}><Trash2 size={16}/></button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="academy-empty">
            <div className="academy-empty-mark"><Building2 size={30}/></div>
            <h3>{query ? (isArabic ? "لا توجد نتائج مطابقة" : "No matching academies") : (isArabic ? "ابدأ بتأسيس أول أكاديمية" : "Create your first academy")}</h3>
            <p>{query ? (isArabic ? "جرّب البحث باسم مختلف أو مدينة أخرى." : "Try another academy name or city.") : (isArabic ? "أضف الأكاديمية لتبدأ تنظيم الفروع والفرق واللاعبين من مكان واحد." : "Add an academy to begin organizing branches, teams and players in one place.")}</p>
            {!query && <button className="academy-primary-action" onClick={onAdd}><Plus size={18}/>{isArabic ? "إضافة أول أكاديمية" : "Add first academy"}</button>}
          </div>
        )}
      </section>

      <section className="academy-revenue-panel">
        <div className="academy-revenue-ornament" aria-hidden="true">۞</div>
        <div className="academy-revenue-copy">
          <span>{isArabic ? "مساحات النمو والرعاية" : "GROWTH & SPONSORSHIP"}</span>
          <h2>{isArabic ? "حضور أقوى للأكاديمية… وفرص أوسع للمنصة" : "A stronger academy presence. More opportunities for the platform."}</h2>
          <p>{isArabic ? "يمكن مستقبلًا إتاحة مساحات ترويج ورعاية معتمدة للأكاديميات، بعد مراجعة مالك المنصة وتحديد الشروط. لا توجد رسوم تلقائية أو مدفوعات مفعّلة في هذه المرحلة." : "Approved academy promotion and sponsorship placements may be introduced after platform-owner review. No automatic fees or payments are enabled at this stage."}</p>
        </div>
        <ShieldCheck size={32} className="academy-revenue-shield"/>
      </section>
      <div className="academy-footer-note"><span>۞</span>{isArabic ? "وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ" : "And say, ‘Do [as you will], for Allah will see your deeds.’"}<span>۞</span></div>
    </div>
  );
}
