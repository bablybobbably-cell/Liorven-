import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Users, Building2, ClipboardList, Filter, ShieldCheck, MessageCircle, Globe2 } from "lucide-react";
import "./search-center.css";

function ageFromBirthDate(value) {
  if (!value) return null;
  const birth = new Date(value + "T00:00:00");
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday = today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 && age <= 100 ? age : null;
}
const normalized = value => String(value ?? "").normalize("NFKC").toLocaleLowerCase("ar").trim();
const SEARCH_TEXT = {
  en:{title:"Global Search",description:"Search your organization records or approved public player profiles.",org:"Organization Search",local:"Organization Talent",global:"Global LIORVEN Talent Search",query:"Search by name, position or specifications...",filters:"Filters",hide:"Hide filters",show:"Show filters",all:"All",players:"Players",coaches:"Coaches",academies:"Academies",teams:"Teams",position:"Position",team:"Team",branch:"Branch",nationality:"Nationality",foot:"Preferred foot",from:"Age from",to:"Age to",clear:"Clear search and filters",results:"Search results",none:"No matching results",request:"Send contact request",searching:"Searching public profiles..."},
  fr:{title:"Recherche globale",description:"Recherchez dans votre organisation ou les profils publics approuvés.",org:"Recherche organisation",local:"Talents de l’organisation",global:"Recherche globale des talents LIORVEN",query:"Nom, poste ou caractéristiques...",filters:"Filtres",hide:"Masquer les filtres",show:"Afficher les filtres",all:"Tout",players:"Joueurs",coaches:"Entraîneurs",academies:"Académies",teams:"Équipes",position:"Poste",team:"Équipe",branch:"Branche",nationality:"Nationalité",foot:"Pied préféré",from:"Âge min.",to:"Âge max.",clear:"Effacer",results:"Résultats",none:"Aucun résultat",request:"Demander un contact",searching:"Recherche des profils publics..."},
  es:{title:"Búsqueda global",description:"Busca en tu organización o en perfiles públicos aprobados.",org:"Buscar organización",local:"Talentos de la organización",global:"Búsqueda global de talentos LIORVEN",query:"Nombre, posición o características...",filters:"Filtros",hide:"Ocultar filtros",show:"Mostrar filtros",all:"Todos",players:"Jugadores",coaches:"Entrenadores",academies:"Academias",teams:"Equipos",position:"Posición",team:"Equipo",branch:"Sucursal",nationality:"Nacionalidad",foot:"Pie preferido",from:"Edad desde",to:"Edad hasta",clear:"Borrar filtros",results:"Resultados",none:"Sin resultados",request:"Enviar solicitud de contacto",searching:"Buscando perfiles públicos..."},
  de:{title:"Globale Suche",description:"Suche in deiner Organisation oder in genehmigten öffentlichen Spielerprofilen.",org:"Organisationssuche",local:"Talente der Organisation",global:"Globale LIORVEN-Talentsuche",query:"Name, Position oder Merkmale...",filters:"Filter",hide:"Filter ausblenden",show:"Filter anzeigen",all:"Alle",players:"Spieler",coaches:"Trainer",academies:"Akademien",teams:"Teams",position:"Position",team:"Team",branch:"Zweigstelle",nationality:"Nationalität",foot:"Bevorzugter Fuß",from:"Alter ab",to:"Alter bis",clear:"Filter löschen",results:"Suchergebnisse",none:"Keine Ergebnisse",request:"Kontaktanfrage senden",searching:"Öffentliche Profile werden gesucht..."},
  it:{title:"Ricerca globale",description:"Cerca nei dati della tua organizzazione o nei profili pubblici approvati.",org:"Ricerca organizzazione",local:"Talenti dell’organizzazione",global:"Ricerca globale talenti LIORVEN",query:"Nome, ruolo o caratteristiche...",filters:"Filtri",hide:"Nascondi filtri",show:"Mostra filtri",all:"Tutti",players:"Giocatori",coaches:"Allenatori",academies:"Accademie",teams:"Squadre",position:"Ruolo",team:"Squadra",branch:"Filiale",nationality:"Nazionalità",foot:"Piede preferito",from:"Età da",to:"Età a",clear:"Cancella filtri",results:"Risultati",none:"Nessun risultato",request:"Invia richiesta di contatto",searching:"Ricerca profili pubblici..."},
  pt:{title:"Pesquisa global",description:"Pesquise na sua organização ou em perfis públicos aprovados.",org:"Pesquisa da organização",local:"Talentos da organização",global:"Pesquisa global de talentos LIORVEN",query:"Nome, posição ou características...",filters:"Filtros",hide:"Ocultar filtros",show:"Mostrar filtros",all:"Todos",players:"Jogadores",coaches:"Treinadores",academies:"Academias",teams:"Equipes",position:"Posição",team:"Equipe",branch:"Filial",nationality:"Nacionalidade",foot:"Pé preferido",from:"Idade mínima",to:"Idade máxima",clear:"Limpar filtros",results:"Resultados",none:"Nenhum resultado",request:"Enviar pedido de contato",searching:"Buscando perfis públicos..."},
  tr:{title:"Genel Arama",description:"Kurum kayıtlarında veya onaylı herkese açık oyuncu profillerinde arayın.",org:"Kurum Araması",local:"Kurum Yetenekleri",global:"LIORVEN Genel Yetenek Araması",query:"İsim, pozisyon veya özellikler...",filters:"Filtreler",hide:"Filtreleri gizle",show:"Filtreleri göster",all:"Tümü",players:"Oyuncular",coaches:"Antrenörler",academies:"Akademiler",teams:"Takımlar",position:"Pozisyon",team:"Takım",branch:"Şube",nationality:"Uyruk",foot:"Tercih edilen ayak",from:"En az yaş",to:"En fazla yaş",clear:"Filtreleri temizle",results:"Arama sonuçları",none:"Sonuç bulunamadı",request:"İletişim isteği gönder",searching:"Herkese açık profiller aranıyor..."},
  ru:{title:"Глобальный поиск",description:"Поиск по организации или одобренным публичным профилям игроков.",org:"Поиск организации",local:"Таланты организации",global:"Глобальный поиск талантов LIORVEN",query:"Имя, позиция или характеристики...",filters:"Фильтры",hide:"Скрыть фильтры",show:"Показать фильтры",all:"Все",players:"Игроки",coaches:"Тренеры",academies:"Академии",teams:"Команды",position:"Позиция",team:"Команда",branch:"Филиал",nationality:"Гражданство",foot:"Ведущая нога",from:"Возраст от",to:"Возраст до",clear:"Очистить фильтры",results:"Результаты поиска",none:"Ничего не найдено",request:"Отправить запрос на связь",searching:"Поиск публичных профилей..."},
  zh:{title:"全局搜索",description:"搜索所在机构记录或已审核的公开球员资料。",org:"机构搜索",local:"机构人才",global:"LIORVEN 全球人才搜索",query:"姓名、位置或球员特征...",filters:"筛选",hide:"隐藏筛选",show:"显示筛选",all:"全部",players:"球员",coaches:"教练",academies:"学院",teams:"球队",position:"位置",team:"球队",branch:"分部",nationality:"国籍",foot:"惯用脚",from:"年龄从",to:"年龄至",clear:"清除筛选",results:"搜索结果",none:"没有匹配结果",request:"发送联系请求",searching:"正在搜索公开资料..."}
};


export default function SearchCenter({ data, organizationId, supabaseClient=null, language="ar", onOpenPlayer, loading = false }) {
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState("general");
  const [kind, setKind] = useState("all");
  const [position, setPosition] = useState("");
  const [team, setTeam] = useState("");
  const [branch, setBranch] = useState("");
  const [nationality, setNationality] = useState("");
  const [foot, setFoot] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [globalResults,setGlobalResults]=useState([]);
  const [globalLoading,setGlobalLoading]=useState(false);
  const [globalNotice,setGlobalNotice]=useState("");
  const [requestBusy,setRequestBusy]=useState("");
  const [selectedCoach,setSelectedCoach]=useState(null);
  const coachDialogRef=useRef(null);
  const coachOpenerRef=useRef(null);
  const [coachSessions,setCoachSessions]=useState([]);
  const [coachScheduleLoading,setCoachScheduleLoading]=useState(false);
  const [coachScheduleNotice,setCoachScheduleNotice]=useState("");
  const [coachContactBusy,setCoachContactBusy]=useState(false);
  const [coachContactNotice,setCoachContactNotice]=useState("");
  const direction=language==="ar"?"rtl":"ltr";
  const t=key=>SEARCH_TEXT[language]?.[key]||({title:"محرك البحث الشامل",description:"ابحث داخل سجلات المؤسسة أو في الملفات العامة المعتمدة.",org:"بحث المؤسسة",local:"مواهب المؤسسة",global:"بحث مواهب LIORVEN العام",query:"ابحث بالاسم أو المركز أو المواصفات...",filters:"تصفية النتائج",hide:"إخفاء الفلاتر",show:"إظهار الفلاتر",all:"الكل",players:"اللاعبون",coaches:"المدربون",academies:"الأكاديميات",teams:"الفرق",position:"المركز",team:"الفريق",branch:"الفرع",nationality:"الجنسية",foot:"القدم المفضلة",from:"السن من",to:"السن إلى",clear:"مسح البحث والفلاتر",results:"نتائج البحث",none:"لا توجد نتائج مطابقة",request:"إرسال طلب تواصل",searching:"جارٍ البحث..."}[key]||key);
  const players = Array.isArray(data?.players) ? data.players : [];
  const categories = useMemo(() => {
    const rows = [];
    players.forEach(player => {
      if (player.status !== "نشط") return;
      const age = ageFromBirthDate(player.birth_date);
      rows.push({ id:"player-"+player.id, type:"player", typeLabel:"لاعب", name:player.name, record:player, detail:[player.primary_position,player.secondary_position,player.team,player.branch,player.sport,player.jersey_number ? "رقم "+player.jersey_number : "",player.height_cm ? player.height_cm+" سم" : ""].filter(Boolean).join(" · "), age, nationality:player.nationality||"", foot:player.dominant_foot||"", position:[player.primary_position,player.secondary_position].filter(Boolean).join(" "), team:player.team||"", branch:player.branch||"", haystack:[player.name,player.primary_position,player.secondary_position,player.team,player.branch,player.sport,player.nationality,player.dominant_foot,player.jersey_number,player.height_cm].join(" ") });
    });
    (data?.coaches || []).forEach(coach => { if (coach.status && coach.status !== "active") return; rows.push({ id:"coach-"+coach.id, type:"coach", typeLabel:"مدرب", name:coach.name, detail:coach.specialty||"التخصص غير محدد", record:coach, haystack:[coach.name,coach.specialty].join(" ") }); });
    (data?.academies || []).forEach(academy => { if (academy.status !== "نشطة") return; rows.push({ id:"academy-"+academy.id, type:"academy", typeLabel:"أكاديمية", name:academy.name, detail:academy.city||"الموقع غير محدد", haystack:[academy.name,academy.city].join(" ") }); });
    (data?.teams || []).forEach(team => rows.push({ id:"team-"+team.id, type:"team", typeLabel:"فريق", name:team.name, detail:[team.sport,team.age,team.branch].filter(Boolean).join(" · "), haystack:[team.name,team.sport,team.age,team.branch].join(" ") }));
    return rows;
  }, [data, players]);
  const availableNationalities = useMemo(() => [...new Set(players.filter(p=>p.status==="نشط").map(p=>p.nationality).filter(Boolean))].sort(), [players]);
  const availableTeams = useMemo(() => [...new Set(players.filter(p=>p.status==="نشط").map(p=>p.team).filter(Boolean))].sort(), [players]);
  const availableBranches = useMemo(() => [...new Set(players.filter(p=>p.status==="نشط").map(p=>p.branch).filter(Boolean))].sort(), [players]);
  useEffect(()=>{
    if(searchMode!=="global"||!supabaseClient)return;
    const hasCriteria=query.trim().length>=2||position.trim()||nationality||foot||minAge||maxAge;
    if(!hasCriteria){setGlobalResults([]);setGlobalLoading(false);setGlobalNotice("اكتب حرفين على الأقل أو اختر فلترًا لبدء البحث العام.");return;}
    if(minAge&&maxAge&&Number(minAge)>Number(maxAge)){setGlobalResults([]);setGlobalLoading(false);setGlobalNotice("الحد الأدنى للعمر لا يمكن أن يكون أكبر من الحد الأقصى.");return;}
    let alive=true;
    const timer=window.setTimeout(async()=>{
      setGlobalLoading(true);setGlobalNotice("");
      try {
        const {data:rows,error}=await supabaseClient.rpc("search_public_player_directory",{
          p_search:query.trim()||null,p_position:position.trim()||null,p_nationality:nationality||null,
          p_foot:foot||null,p_min_age:minAge?Number(minAge):null,p_max_age:maxAge?Number(maxAge):null
        });
        if(!alive)return;
        if(error)throw error;
        setGlobalResults(rows||[]);
        setGlobalNotice((rows||[]).length?"":"لا توجد ملفات عامة معتمدة تطابق البحث.");
      } catch(error) {
        if(alive){
          setGlobalResults([]);
          setGlobalNotice("تعذر البحث العام: "+(error?.message||"Unknown error"));
        }
      } finally {
        if(alive)setGlobalLoading(false);
      }
    },350);
    return ()=>{alive=false;window.clearTimeout(timer);};
  },[searchMode,query,position,nationality,foot,minAge,maxAge,supabaseClient]);
  useEffect(()=>{
    setCoachSessions([]);
    setCoachScheduleNotice("");
    setCoachContactNotice("");
    setCoachContactBusy(false);
    if(!selectedCoach?.user_id||!supabaseClient){setCoachScheduleLoading(false);return;}
    let alive=true;
    setCoachScheduleLoading(true);setCoachScheduleNotice("");
    (async()=>{
      try {
        const {data:rows,error}=await supabaseClient.from("public_coach_training_sessions")
          .select("id,title,day_of_week,start_time,duration_minutes,location_name,city")
          .eq("coach_user_id",selectedCoach.user_id)
          .order("day_of_week",{ascending:true})
          .order("start_time",{ascending:true});
        if(!alive)return;
        if(error){setCoachSessions([]);setCoachScheduleNotice("تعذر تحميل مواعيد المدرب: "+error.message);}
        else setCoachSessions(rows||[]);
      } catch(error) {
        if(alive){setCoachSessions([]);setCoachScheduleNotice("تعذر تحميل مواعيد المدرب: "+(error?.message||"Unknown error"));}
      } finally {
        if(alive)setCoachScheduleLoading(false);
      }
    })();
    return ()=>{alive=false;};
  },[selectedCoach?.user_id,supabaseClient]);

  useEffect(()=>{
    if(!selectedCoach)return;
    const dialog=coachDialogRef.current;
    const focusable=()=>Array.from(dialog?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')||[]);
    focusable()[0]?.focus();
    function handleCoachDialogKeyDown(event){
      if(event.key==="Escape"){
        event.preventDefault();
        setSelectedCoach(null);
        return;
      }
      if(event.key!=="Tab")return;
      const items=focusable();
      if(!items.length){event.preventDefault();return;}
      const first=items[0], last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
    window.addEventListener("keydown",handleCoachDialogKeyDown);
    return ()=>{
      window.removeEventListener("keydown",handleCoachDialogKeyDown);
      coachOpenerRef.current?.focus?.();
    };
  },[selectedCoach]);

  async function sendCoachContactRequest(){
    if(!selectedCoach?.user_id||!supabaseClient||coachContactBusy)return;
    setCoachContactBusy(true);setCoachContactNotice("");
    try {
      const {error}=await supabaseClient.rpc("create_contact_request",{
        p_recipient_user_id:selectedCoach.user_id,
        p_note:"طلب تواصل عبر صفحة المدرب في LIORVEN"
      });
      if(error)throw error;
      setCoachContactNotice("تم إرسال طلب التواصل، وسيظل مغلقًا حتى موافقة المدرب.");
    } catch(error) {
      setCoachContactNotice("تعذر إرسال الطلب: "+(error?.message||"Unknown error"));
    } finally {
      setCoachContactBusy(false);
    }
  }

  async function sendGlobalContactRequest(person){
    if(!supabaseClient||requestBusy||!person?.user_id)return;
    setRequestBusy(person.user_id);setGlobalNotice("");
    try {
      const {error}=await supabaseClient.rpc("create_contact_request",{
        p_recipient_user_id:person.user_id,
        p_note:"طلب تواصل عبر محرك البحث LIORVEN"
      });
      if(error)throw error;
      setGlobalNotice("تم إرسال طلب التواصل، وسيظل مغلقًا حتى موافقة اللاعب.");
    } catch(error) {
      setGlobalNotice("تعذر إرسال الطلب: "+(error?.message||"Unknown error"));
    } finally {
      setRequestBusy("");
    }
  }

  const results = useMemo(() => {
    const q = normalized(query);
    return categories.filter(row=>(searchMode==="talent"?row.type==="player":kind==="all"||row.type===kind)).filter(row=>!q||normalized(row.haystack).includes(q))
       .filter(row=>!position||(row.type==="player"&&normalized(row.position).includes(normalized(position))))
      .filter(row=>!team||(row.type==="player"&&row.team===team)).filter(row=>!branch||(row.type==="player"&&row.branch===branch))
      .filter(row=>!nationality||(row.type==="player"&&row.nationality===nationality)).filter(row=>!foot||(row.type==="player"&&row.foot===foot))
      .filter(row=>!minAge||(row.type==="player"&&row.age!==null&&row.age>=Number(minAge))).filter(row=>!maxAge||(row.type==="player"&&row.age!==null&&row.age<=Number(maxAge)))
      .sort((a,b)=>{ const ae=q&&normalized(a.name)===q?1:0; const be=q&&normalized(b.name)===q?1:0; return be-ae||String(a.name||"").localeCompare(String(b.name||""),"ar"); });
  }, [categories,query,kind,searchMode,position,team,branch,nationality,foot,minAge,maxAge]);
  function clearFilters(){setQuery("");setKind("all");setPosition("");setTeam("");setBranch("");setNationality("");setFoot("");setMinAge("");setMaxAge("");setGlobalResults([]);setGlobalNotice("");}
  if (!organizationId && !supabaseClient) return <div className="search-center" dir={direction}><div className="search-hero"><span>LIORVEN DISCOVERY</span><h1>{t("title")}</h1><p>اربط مساحة عمل مؤسستك لعرض سجلاتها، أو سجّل الدخول للبحث في الملفات العامة المعتمدة.</p></div><div className="search-empty"><ShieldCheck size={25}/><b>البحث العام يحتاج اتصال حساب</b><p>لن نعرض بيانات تجريبية أو بيانات ملفات خاصة.</p></div></div>;
  if (loading) return <div className="search-center" dir={direction}><div className="search-hero"><span>LIORVEN DISCOVERY</span><h1>{t("title")}</h1><p>جارٍ تحميل سجلات المؤسسة والتحقق من نطاق البيانات...</p></div><div className="search-empty" role="status"><ShieldCheck size={25}/><b>جارٍ تحميل البيانات بأمان</b><p>لن نعرض السجلات المحلية أو التجريبية أثناء تحميل بيانات المؤسسة.</p></div></div>;
  return <div className="search-center" dir={direction}>
    <div className="search-hero"><span>LIORVEN DISCOVERY</span><h1>{t("title")}</h1><p>{t("description")}</p><div className="search-mode-switch" role="group" aria-label="مسار البحث">{organizationId&&<button type="button" className={searchMode==="general"?"active":""} onClick={()=>setSearchMode("general")}>{t("org")}</button>}{organizationId&&<button type="button" className={searchMode==="talent"?"active":""} onClick={()=>{setSearchMode("talent");setKind("player");}}>{t("local")}</button>}<button type="button" className={searchMode==="global"?"active":""} onClick={()=>setSearchMode("global")}><Globe2 size={14}/> {t("global")}</button></div>{searchMode==="talent"&&<div className="talent-search-note"><b>بحث مواصفات المواهب داخل المؤسسة</b><span>يعرض لاعبي المؤسسة الحالية فقط.</span></div>}{searchMode==="global"&&<div className="talent-search-note"><b>بحث عام آمن</b><span>يعرض الملفات العامة المعتمدة فقط ولا يكشف بيانات الاتصال أو المستندات.</span></div>}<label className="search-main-input"><Search size={21}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("query")} aria-label={t("query")}/></label><div className="search-scope"><ShieldCheck size={15}/> {searchMode==="global"?"النتائج من الملفات العامة المعتمدة فقط.":"النتائج محصورة في المؤسسة الحالية وضمن صلاحيات الوصول."}</div></div>
    <section className="search-panel"><div className="search-panel-head"><div><h2><Filter size={18}/> {t("filters")}</h2><p>الفلاتر الرياضية متاحة لملفات اللاعبين التي تحتوي على البيانات.</p></div><button type="button" className="search-text-button" onClick={()=>setFiltersOpen(v=>!v)}>{filtersOpen?t("hide"):t("show")}</button></div>
      {searchMode!=="global"&&<div className="search-kind-tabs" role="group" aria-label="نوع النتائج">{[["all",t("all")],["player",t("players")],["coach",t("coaches")],["academy",t("academies")],["team",t("teams")]].map(([value,label])=><button type="button" key={value} className={kind===value?"active":""} onClick={()=>setKind(value)}>{label}</button>)}</div>}
      {filtersOpen&&<div className="search-filters"><label>{t("position")}<input value={position} onChange={e=>setPosition(e.target.value)} placeholder="مثال: مهاجم"/></label>{organizationId&&searchMode!=="global"&&<label>{t("team")}<select value={team} onChange={e=>setTeam(e.target.value)}><option value="">كل الفرق</option>{availableTeams.map(t=><option key={t} value={t}>{t}</option>)}</select></label>}{organizationId&&searchMode!=="global"&&<label>{t("branch")}<select value={branch} onChange={e=>setBranch(e.target.value)}><option value="">كل الفروع</option>{availableBranches.map(b=><option key={b} value={b}>{b}</option>)}</select></label>}{searchMode==="global"?<label>{t("nationality")}<input value={nationality} onChange={e=>setNationality(e.target.value)} placeholder={t("nationality")}/></label>:<label>{t("nationality")}<select value={nationality} onChange={e=>setNationality(e.target.value)}><option value="">كل الجنسيات</option>{availableNationalities.map(n=><option key={n} value={n}>{n}</option>)}</select></label>}<label>{t("foot")}<select value={foot} onChange={e=>setFoot(e.target.value)}><option value="">الكل</option><option value="right">اليمنى</option><option value="left">اليسرى</option><option value="both">كلتا القدمين</option></select></label><label>{t("from")}<input type="number" min="4" max={maxAge||60} value={minAge} onChange={e=>setMinAge(e.target.value)} placeholder="من"/></label><label>{t("to")}<input type="number" min={minAge||4} max="60" value={maxAge} onChange={e=>setMaxAge(e.target.value)} placeholder="إلى"/></label><button type="button" className="search-clear" onClick={clearFilters}>{t("clear")}</button></div>}</section>
    <section className="search-results"><div className="search-results-head"><div><h2>{t("results")}</h2><p>{searchMode==="global"?globalResults.length+" لاعبًا في الملفات العامة":results.length+" "+(searchMode==="talent"?"لاعب مطابق للفلاتر داخل المؤسسة":"نتيجة من السجلات المتاحة")}</p></div><span className="search-count">{searchMode==="global"?globalResults.length:results.length}</span></div>
      {searchMode==="global"?(globalLoading?<div className="search-empty" role="status" aria-live="polite">{t("searching")}</div>:globalResults.length?<div className="search-result-grid">{globalResults.map(person=><article className="search-result-card" key={person.user_id}><div className="search-result-icon"><Users/></div><div className="search-result-copy"><span>لاعب · ملف عام معتمد</span><h3>{person.display_name||"لاعب LIORVEN"}</h3><p>{[person.primary_position,person.secondary_position,person.nationality].filter(Boolean).join(" · ")||"بيانات رياضية عامة"}</p><small>{person.age===null?"السن غير متاح":person.age+" سنة"}{person.height_cm?" · "+person.height_cm+" سم":""}{person.dominant_foot?" · "+person.dominant_foot:""}</small><p>{person.profile_summary||""}</p><button type="button" className="search-open-player" disabled={requestBusy===person.user_id} onClick={()=>sendGlobalContactRequest(person)}><MessageCircle size={14}/> {requestBusy===person.user_id?"جارٍ الإرسال...":"إرسال طلب تواصل"}</button></div></article>)}</div>:<div className="search-empty" role="status" aria-live="polite"><Search size={24}/><b>{globalNotice||"لا توجد نتائج مطابقة"}</b><p>النتائج لا تشمل الحسابات الخاصة أو غير المعتمدة.</p></div>):(results.length?<div className="search-result-grid">{results.map(row=><article className="search-result-card" key={row.id}><div className="search-result-icon">{row.type==="player"?<Users/>:row.type==="academy"?<Building2/>:row.type==="coach"?<ClipboardList/>:<Users/>}</div><div className="search-result-copy"><span>{row.typeLabel}</span><h3>{row.name||"اسم غير متاح"}</h3><p>{row.detail||"لا توجد تفاصيل إضافية"}</p>{row.type==="player"&&<><small>{row.age===null?"السن غير متاح":"السن: "+row.age+" سنة"}</small><button type="button" className="search-open-player" onClick={()=>onOpenPlayer?.(row.record)}>فتح ملف اللاعب</button></>}{row.type==="coach"&&<button type="button" className="search-open-player" onClick={e=>{coachOpenerRef.current=e.currentTarget;setSelectedCoach(row.record);}}>{language==="ar"?"فتح صفحة المدرب":"Open coach profile"}</button>}</div></article>)}</div>:<div className="search-empty"><Search size={24}/><b>{t("none")}</b><p>جرّب تعديل عبارة البحث أو إزالة بعض الفلاتر.</p></div>)}</section>
    <section className="search-limit-note"><ShieldCheck size={18}/><div><b>حدود البحث</b><p>بحث المؤسسة يقتصر على سجلاتها. البحث العام يعرض اللاعبين الذين جعلوا ملفاتهم عامة واجتازوا اعتماد LIORVEN فقط. لا توجد مقارنة أداء أو ترتيب مواهب أو ترشيحات آلية في هذه المرحلة.</p></div></section>
    {selectedCoach&&<div className="coach-public-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedCoach(null);}}>
      <section ref={coachDialogRef} className="coach-public-card" role="dialog" aria-modal="true" aria-label={language==="ar"?"صفحة المدرب":"Coach profile"}>
        <button type="button" className="coach-public-close" onClick={()=>setSelectedCoach(null)} aria-label={language==="ar"?"إغلاق":"Close"}>×</button>
        <div className="coach-public-heading"><span>LIORVEN · COACH</span><h2>{selectedCoach.name||selectedCoach.full_name||"مدرب LIORVEN"}</h2><p>{selectedCoach.specialty||"التخصص غير محدد"}</p></div>
        <div className="coach-public-schedule"><h3>{language==="ar"?"أماكن ومواعيد التدريب":"Training locations & times"}</h3>
          {coachScheduleLoading?<p>{language==="ar"?"جارٍ تحميل المواعيد...":"Loading schedule..."}</p>:coachScheduleNotice?<p role="status">{coachScheduleNotice}</p>:coachSessions.length?<div className="coach-public-session-list">{coachSessions.map(row=><article key={row.id}><b>{row.title}</b><span>{(language==="ar"?["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"]:["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"])[Number(row.day_of_week)]} · {String(row.start_time).slice(0,5)} · {row.duration_minutes} {language==="ar"?"دقيقة":"min"}</span><small>{row.location_name}{row.city?" · "+row.city:""}</small></article>)}</div>:<p>{language==="ar"?"لم يعلن المدرب عن مواعيد تدريب عامة حتى الآن.":"No public training times have been listed yet."}</p>}
        </div>
        {selectedCoach.user_id&&<div className="coach-public-actions"><button type="button" className="btn primary" disabled={coachContactBusy} onClick={sendCoachContactRequest}>{coachContactBusy?(language==="ar"?"جارٍ الإرسال...":"Sending..."):(language==="ar"?"إرسال طلب تواصل":"Request contact")}</button>{coachContactNotice&&<p role="status">{coachContactNotice}</p>}</div>}
        <p className="coach-public-privacy">{language==="ar"?"بيانات الاتصال الشخصية لا تظهر للعامة. التواصل يتم من داخل LIORVEN بعد موافقة المدرب.":"Personal contact details are never public. Contact takes place inside LIORVEN after the coach accepts."}</p>
      </section>
    </div>}
  </div>;
}