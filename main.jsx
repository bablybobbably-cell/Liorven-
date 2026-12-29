import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { createRoot } from "react-dom/client";
import {
  Activity, Bell, Building2, CalendarDays, LockKeyhole, ChevronLeft, CircleHelp, Camera, MapPin, Star, CalendarCheck, Banknote, Stethoscope, Store, Brain, HeartHandshake, Newspaper,
  ClipboardList, LayoutDashboard, Menu, Search, Settings, ShieldCheck,
  Trophy, UserRound, Users, Wallet, X, Plus, Download, Trash2, Gift, Megaphone, CheckCircle2, Facebook, MessageCircle, Share2, Copy, Check, RefreshCw, ShieldCheck as ShieldIcon, Clock3, AlertCircle, Images, Upload, FileText, Video, Mail, MessageSquare, Send, Mic, Square, Play, Inbox, UsersRound, Receipt
} from "lucide-react";
import "./style.css";
import NutritionCenter from "./src/NutritionCenter.jsx";
import PrayerDhikrCenter from "./src/PrayerDhikrCenter.jsx";
import Clubs from "./src/Clubs.jsx";
import FootballPassport from "./src/FootballPassport.jsx";
import GuardianConsent from "./src/GuardianConsent.jsx";
import { LIORVEN_LANGUAGES, liorvenNavLabel } from "./src/i18n.js";

// LIORVEN 1.10.19 release sync
const APP_VERSION = "1.10.20";

const AuthContext = createContext(null);
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
const AUTH_REDIRECT_URL = "https://liorven.vercel.app";

const organizationManagementNavIds = new Set(["finance", "payroll", "staff_attendance", "staff_reviews", "staff_contracts", "staff_profiles", "recruitment", "org_structure", "academy_members"]);
const hiddenNonCoreNavIds = new Set(["finance", "payroll", "staff_attendance", "staff_reviews", "staff_contracts", "staff_profiles", "recruitment", "org_structure", "player_media"]);

const navItems = [
  { id: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { id: "platform_admin", label: "إدارة LIORVEN المركزية", icon: ShieldCheck, ownerOnly: true },
  { id: "pages_network", label: "صفحات الأندية والأخبار", icon: Newspaper },
  { id: "ads", label: "الإعلانات والرعاية", icon: Megaphone, ownerOnly: true },
  { id: "commercial_network", label: "شبكة الفيتنس والمحلات", icon: Store },
  { id: "physiotherapy", label: "المركز العالمي للعلاج الطبيعي والتأهيل الرياضي", icon: Stethoscope },
  { id: "doctors", label: "شبكة الأطباء", icon: Stethoscope },
  { id: "behavioral_support", label: "شبكة تعديل السلوك", icon: HeartHandshake },
  { id: "mental_health", label: "شبكة الصحة النفسية", icon: Brain },
  { id: "support_network_admin", label: "إدارة شبكات الدعم الخاصة", icon: ShieldCheck, ownerOnly: true },
  { id: "support_promotion", label: "طلب الترويج المدفوع", icon: Megaphone },
  { id: "security", label: "الأمان والجلسات", icon: LockKeyhole },
  { id: "notifications", label: "مركز الإشعارات", icon: Bell },
  { id: "social", label: "التواصل والرسائل", icon: MessageSquare },
  { id: "academies", label: "الأكاديميات والفروع", icon: Building2 },
  { id: "academy_members", label: "إدارة أعضاء الأكاديميات", icon: Users },
  { id: "teams", label: "الفرق", icon: Users },
  { id: "players", label: "اللاعبون", icon: UserRound },
  { id: "player_profile", label: "ملفي الرياضي", icon: UserRound },
  { id: "opportunities", label: "فرص اللاعبين والاختبارات", icon: Trophy },
  { id: "football_nutrition", label: "أكاديمية التغذية الكروية", icon: Activity },
  { id: "prayer_dhikr", label: "مواقيت الصلاة والأذكار", icon: Clock3 },
  { id: "invitations", label: "دعوة الأصدقاء إلى LIORVEN", icon: Users },
  { id: "player_media", label: "مكتبة ملفات اللاعبين", icon: Images },
  { id: "official_docs", label: "المستندات الرسمية", icon: FileText },
  { id: "highlight_reels", label: "فيديوهات اللاعبين للأندية", icon: Video },
  { id: "photographers", label: "شبكة المصورين الرياضيين", icon: Camera },
  { id: "coaches", label: "المدربون", icon: ClipboardList },
  { id: "attendance", label: "الحضور والغياب", icon: CalendarDays },
  { id: "matches", label: "المباريات والبطولات", icon: Trophy },
  { id: "finance", label: "الحسابات", icon: Wallet },
  { id: "payroll", label: "الرواتب والمكافآت", icon: Banknote },
  { id: "staff_attendance", label: "حضور وانصراف الموظفين", icon: CalendarCheck },
  { id: "staff_reviews", label: "تقييم أداء الموظفين", icon: Activity },
  { id: "branch_reports", label: "تقارير الفروع والأقسام", icon: Building2 },
  { id: "staff_contracts", label: "العقود والاتفاقيات", icon: FileText },
  { id: "staff_profiles", label: "ملفات الموظفين والمدربين", icon: UserRound },
  { id: "recruitment", label: "التوظيف والوظائف الشاغرة", icon: Users },
  { id: "org_structure", label: "الهيكل الإداري والتبعية", icon: Building2 },
  { id: "branch_scopes", label: "نطاقات مديري الفروع", icon: ShieldCheck },
  { id: "access_control", label: "حوكمة الصلاحيات", icon: ShieldCheck },
  { id: "accounts", label: "الحسابات والأدوار", icon: ShieldCheck },
  { id: "updates", label: "التحديثات", icon: RefreshCw },
];

const initialData = {
  academies: [{ id: 1, name: "أكاديمية ليورڤن التجريبية", city: "الإسكندرية", branches: 1, status: "نشطة" }],
  teams: [{ id: 1, name: "فريق الناشئين", sport: "كرة القدم", age: "تحت 15 سنة", players: 18 }],
  players: [
    { id: 1, name: "أحمد محمد", team: "فريق الناشئين", sport: "كرة القدم", status: "نشط" },
    { id: 2, name: "عمر علي", team: "فريق الناشئين", sport: "كرة القدم", status: "نشط" },
    { id: 3, name: "يوسف خالد", team: "فريق الناشئين", sport: "كرة القدم", status: "نشط" }
  ],
  coaches: [{ id: 1, name: "مدرب تجريبي", specialty: "تدريب الناشئين", teams: 1 }],
  matches: [],
  attendance: [],
  finance: []
};

function loadData() {
  try {
    const saved = localStorage.getItem("liorven-core-data");
    return saved ? { ...initialData, ...JSON.parse(saved) } : initialData;
  } catch { return initialData; }
}


function AcademyMembersCenter({ organizationId, role }) {
  const [academies,setAcademies]=useState([]);
  const [academyId,setAcademyId]=useState("");
  const [members,setMembers]=useState([]);
  const [email,setEmail]=useState("");
  const [memberRole,setMemberRole]=useState("coach");
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const isPlatformOwner=role==="platform_owner";
  const roleLabels={
    academy_owner:"القائم بالأعمال",
    org_admin:"إداري الأكاديمية",
    branch_manager:"مدير فرع",
    team_manager:"مدير فريق",
    technical_director:"مدير فني",
    acting_manager:"قائم بالأعمال",
    coach:"مدرب",
    staff:"إداري"
  };
  const assignableRoles=[
    ...(isPlatformOwner?[{value:"academy_owner",label:roleLabels.academy_owner}]:[]),
    {value:"org_admin",label:roleLabels.org_admin},
    {value:"branch_manager",label:roleLabels.branch_manager},
    {value:"team_manager",label:roleLabels.team_manager},
    {value:"technical_director",label:roleLabels.technical_director},
    {value:"acting_manager",label:roleLabels.acting_manager},
    {value:"coach",label:roleLabels.coach},
    {value:"staff",label:roleLabels.staff}
  ];

  async function loadAcademies(){
    if(!organizationId||!supabase){setLoading(false);setNotice("لا توجد مؤسسة مرتبطة بهذه المساحة.");return;}
    setLoading(true);
    const {data,error}=await supabase.from("academies").select("id,name,status").eq("organization_id",organizationId).eq("status","active").order("name");
    if(error){setAcademies([]);setNotice("تعذر تحميل الأكاديميات: "+error.message);}
    else {const rows=data||[];setAcademies(rows);setAcademyId(current=>rows.some(x=>x.id===current)?current:(rows[0]?.id||""));setNotice(rows.length?"":"لا توجد أكاديميات نشطة داخل هذه المؤسسة.");}
    setLoading(false);
  }
  async function loadMembers(){
    if(!academyId){setMembers([]);return;}
    setLoading(true);
    const {data,error}=await supabase.rpc("list_academy_members",{p_academy_id:academyId});
    if(error){setMembers([]);setNotice("تعذر عرض الأعضاء: "+error.message+" — يجب أن تكون مالك LIORVEN أو مالك هذه الأكاديمية.");}
    else {setMembers(data||[]);setNotice("");}
    setLoading(false);
  }
  useEffect(()=>{loadAcademies();},[organizationId]);
  useEffect(()=>{loadMembers();},[academyId]);

  async function addMember(event){
    event.preventDefault();
    if(!academyId||!email.trim())return;
    setBusy(true);setNotice("جارٍ إضافة العضو...");
    const {error}=await supabase.rpc("manage_academy_member_by_email",{
      p_academy_id:academyId,p_email:email.trim(),p_role:memberRole,p_status:"active"
    });
    setBusy(false);
    if(error){setNotice("لم تتم إضافة العضو: "+error.message);return;}
    setEmail("");setNotice("تمت إضافة العضو وتفعيل صلاحياته داخل الأكاديمية.");await loadMembers();
  }
  async function updateMember(member,nextRole,nextStatus){
    if(!academyId||busy)return;
    if(member.role==="academy_owner"&&!isPlatformOwner){setNotice("تغيير مالك الأكاديمية من اختصاص مالك LIORVEN فقط.");return;}
    setBusy(true);setNotice("جارٍ تحديث الصلاحيات...");
    const {error}=await supabase.rpc("manage_academy_member",{
      p_academy_id:academyId,p_user_id:member.user_id,p_role:nextRole||member.role,p_status:nextStatus||member.status
    });
    setBusy(false);
    if(error){setNotice("لم يتم تحديث العضو: "+error.message);return;}
    setNotice("تم تحديث صلاحيات العضو.");await loadMembers();
  }

  return <section className="panel">
    <div className="panel-head"><div><h2>إدارة أعضاء الأكاديميات</h2><p>إضافة المستخدمين الموجودين بالفعل في LIORVEN وتحديد أدوارهم داخل الأكاديمية فقط.</p></div></div>
    <div className="form-grid">
      <div className="form-field"><label>الأكاديمية</label><select value={academyId} onChange={e=>setAcademyId(e.target.value)}><option value="">اختر الأكاديمية</option>{academies.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
    </div>
    {academyId&&<form className="form-grid" onSubmit={addMember}>
      <div className="form-field"><label>البريد الإلكتروني لحساب LIORVEN</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></div>
      <div className="form-field"><label>الدور داخل الأكاديمية</label><select value={memberRole} onChange={e=>setMemberRole(e.target.value)}>{assignableRoles.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
      <div className="form-field"><button className="btn primary" type="submit" disabled={busy||!email.trim()}>{busy?"جارٍ الحفظ...":"إضافة العضو"}</button></div>
    </form>}
    <p className="security-muted">يشترط أن يكون للشخص حساب LIORVEN مسجل بهذا البريد. هذه الخطوة لا تنشئ حسابًا جديدًا ولا تفتح التسجيل الإداري للعامة.</p>
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
    {academyId&&<div className="table-wrap"><table><thead><tr><th>العضو</th><th>الدور</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>
      {members.map(member=><tr key={member.user_id}>
        <td>{member.display_name||"مستخدم LIORVEN"}</td>
        <td><select value={member.role} disabled={busy||(member.role==="academy_owner"&&!isPlatformOwner)} onChange={e=>updateMember(member,e.target.value,member.status)}>{assignableRoles.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></td>
        <td>{member.status==="active"?"نشط":"موقوف"}</td>
        <td><button className="btn secondary" type="button" disabled={busy||member.role==="academy_owner"&&!isPlatformOwner} onClick={()=>updateMember(member,member.role,member.status==="active"?"inactive":"active")}>{member.status==="active"?"إيقاف الصلاحية":"إعادة التفعيل"}</button></td>
      </tr>)}
      {!members.length&&!loading&&<tr><td colSpan="4">لا يوجد أعضاء مسجلون بهذه الأكاديمية حتى الآن.</td></tr>}
    </tbody></table></div>}
    {loading&&<p>جارٍ تحميل البيانات...</p>}
  </section>;
}


function DashboardApp({ workspace = null }) {
  const auth = useContext(AuthContext);
  const organizationId = workspace?.organization_id || null;
  const [data, setData] = useState(loadData);
  const [branchOptions, setBranchOptions] = useState([]);
  const [cloudLoading, setCloudLoading] = useState(Boolean(organizationId));
  const [cloudNotice, setCloudNotice] = useState("");
  const [active, setActive] = useState("dashboard");
  const [language, setLanguage] = useState(() => localStorage.getItem("liorven-language") || "ar");
  useEffect(() => {
    const selectedLanguage = LIORVEN_LANGUAGES.find(x => x.code === language) || LIORVEN_LANGUAGES[0];
    document.documentElement.lang = selectedLanguage.code;
    document.documentElement.dir = selectedLanguage.dir;
    localStorage.setItem("liorven-language", selectedLanguage.code);
  }, [language]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({});
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [profileDraft, setProfileDraft] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [playerHistory, setPlayerHistory] = useState({ memberships:[], matches:[] });
  const [playerHistoryLoading, setPlayerHistoryLoading] = useState(false);

  const save = (next) => {
    setData(next);
    if (!organizationId) localStorage.setItem("liorven-core-data", JSON.stringify(next));
  };

  useEffect(() => {
    setBranchOptions([]);
    if (!organizationId || !supabase) return;
    let alive = true;
    async function loadCloudData() {
      setCloudLoading(true); setCloudNotice("");
      const [academiesRes, teamsRes, playersRes, coachesRes, branchesRes] = await Promise.all([
        supabase.from("academies").select("id,name,city,status").eq("organization_id", organizationId).order("created_at", { ascending: false }),
        supabase.from("teams").select("id,name,branch_id,age_group,sports(name)").eq("organization_id", organizationId).order("created_at", { ascending: false }),
        supabase.from("players").select("id,full_name,branch_id,status,birth_date,primary_position,secondary_position,jersey_number,nationality,height_cm,weight_kg,dominant_foot,profile_summary,sports(name),team_memberships!team_memberships_player_id_fkey(team_id,joined_on,left_on,teams!team_memberships_team_id_fkey(name))").eq("organization_id", organizationId).order("created_at", { ascending: false }),
        supabase.from("coaches").select("id,full_name,specialty").eq("organization_id", organizationId).order("created_at", { ascending: false }),
        supabase.from("branches").select("id,name,academy_id").eq("organization_id", organizationId).order("name")
      ]);
      const failed = [academiesRes, teamsRes, playersRes, coachesRes, branchesRes].find(x => x.error);
      if (!alive) return;
      if (failed) {
        setData({ academies:[], teams:[], players:[], coaches:[], matches:[], attendance:[], finance:[] });
        setBranchOptions([]);
        setCloudNotice("تعذر تحميل بيانات المؤسسة من قاعدة البيانات: " + failed.error.message + ". راجع تطبيق ملفات SQL وسياسات الوصول.");
      } else {
        setBranchOptions(branchesRes.data || []);
        const branchCounts = (branchesRes.data || []).reduce((acc, row) => { acc[row.academy_id] = (acc[row.academy_id] || 0) + 1; return acc; }, {});
        const activeTeamCounts = (playersRes.data || []).reduce((acc, player) => {
          (player.team_memberships || []).filter(m => !m.left_on).forEach(m => { if (m.team_id) acc[m.team_id] = (acc[m.team_id] || 0) + 1; });
          return acc;
        }, {});
        setData({
          academies: (academiesRes.data || []).map(x => ({ id:x.id, name:x.name, city:x.city || "غير محدد", branches:branchCounts[x.id] || 0, status:x.status === "active" ? "نشطة" : x.status })),
          teams: (teamsRes.data || []).map(x => ({ id:x.id, name:x.name, branch_id:x.branch_id || "", branch:(branchesRes.data || []).find(b=>b.id===x.branch_id)?.name || "بدون فرع", sport:x.sports?.name || "غير محدد", age:x.age_group || "غير محدد", players:activeTeamCounts[x.id] || 0 })),
          players: (playersRes.data || []).map(x => ({ id:x.id, name:x.full_name, branch_id:x.branch_id || "", branch:(branchesRes.data || []).find(b=>b.id===x.branch_id)?.name || "بدون فرع", team:(x.team_memberships||[]).filter(m=>!m.left_on).map(m=>m.teams?.name).filter(Boolean).join("، ") || "بدون فريق", sport:x.sports?.name || "غير محدد", status:x.status === "active" ? "نشط" : x.status, birth_date:x.birth_date || "", primary_position:x.primary_position || "", secondary_position:x.secondary_position || "", jersey_number:x.jersey_number || "", nationality:x.nationality || "", height_cm:x.height_cm ?? "", weight_kg:x.weight_kg ?? "", dominant_foot:x.dominant_foot || "", profile_summary:x.profile_summary || "" })),
          coaches: (coachesRes.data || []).map(x => ({ id:x.id, name:x.full_name, specialty:x.specialty || "غير محدد", teams:0 })),
          matches:[], attendance:[], finance:[]
        });
        setCloudNotice("متصل بقاعدة بيانات المؤسسة — السجلات الأساسية تُحفظ سحابيًا.");
      }
      setCloudLoading(false);
    }
    loadCloudData();
    return () => { alive = false; };
  }, [organizationId]);

  const visibleNavItems = navItems.filter(x => !hiddenNonCoreNavIds.has(x.id) && (!x.ownerOnly || workspace?.role === "platform_owner") && (x.id !== "player_profile" || workspace?.role === "player") && (!organizationManagementNavIds.has(x.id) || Boolean(organizationId)) && (x.id !== "academy_members" || ["platform_owner","org_admin"].includes(workspace?.role)) && (x.id !== "access_control" || ["platform_owner","org_admin","branch_manager"].includes(workspace?.role)) && (x.id !== "branch_reports" || ["platform_owner","org_admin"].includes(workspace?.role)) && (x.id !== "branch_scopes" || ["platform_owner","org_admin","branch_manager"].includes(workspace?.role)));
  const activeItem = visibleNavItems.find(x => x.id === active) || navItems.find(x => x.id === active);
  const activeLabel = liorvenNavLabel(activeItem.id, language, activeItem.label);
  useEffect(() => { if (hiddenNonCoreNavIds.has(active) || (active === "platform_admin" && workspace?.role !== "platform_owner") || (!organizationId && organizationManagementNavIds.has(active))) setActive("dashboard"); }, [active, workspace?.role, organizationId]);
  const counts = useMemo(() => ({
    academies: data.academies.length,
    teams: data.teams.length,
    players: data.players.length,
    coaches: data.coaches.length
  }), [data]);

  async function addRecord() {
    const map = {
      academies: { name: form.name, city: form.city || "غير محدد", branches: Number(form.branches || 0), status: "نشطة" },
      teams: { name: form.name, branch_id:form.branch_id || "", branch:branchOptions.find(b=>b.id===form.branch_id)?.name || "بدون فرع", sport: form.sport || "غير محدد", age: form.age || "غير محدد", players: 0 },
      players: { name: form.name, branch_id:form.branch_id || "", branch:branchOptions.find(b=>b.id===form.branch_id)?.name || "بدون فرع", team: form.team || "بدون فريق", sport: form.sport || "غير محدد", status: "نشط" },
      coaches: { name: form.name, specialty: form.specialty || "غير محدد", teams: 0 }
    };
    const record = map[active];
    if (!record || !form.name?.trim()) return;
    if (organizationId && supabase) {
      setCloudNotice("جارٍ حفظ السجل في قاعدة البيانات...");
      let result;
      let secondaryWarning = "";
      if (active === "academies") {
        result = await supabase.from("academies").insert({ organization_id:organizationId, name:form.name.trim(), city:(form.city || "").trim() || null }).select("id").single();
        if (!result.error) {
          record.id = result.data.id;
          const branchCount = Math.max(0, Math.min(50, Number(form.branches || 0)));
          if (branchCount) {
            const branches = Array.from({ length:branchCount }, (_, index) => ({ organization_id:organizationId, academy_id:record.id, name:`فرع ${index + 1}`, address:(form.city || "").trim() || null }));
            const branchResult = await supabase.from("branches").insert(branches);
            if (branchResult.error) secondaryWarning = "تم إنشاء الأكاديمية، لكن تعذر إنشاء الفروع: " + branchResult.error.message;
          }
        }
      } else if (active === "teams") {
        const sport = await supabase.from("sports").select("id").eq("name", form.sport || "غير محدد").maybeSingle();
        result = await supabase.from("teams").insert({ organization_id:organizationId, name:form.name.trim(), branch_id:form.branch_id || null, age_group:form.age || null, sport_id:sport.data?.id || null }).select("id").single();
        if (!result.error) record.id = result.data.id;
      } else if (active === "players") {
        let selectedTeam = null;
        if (form.team?.trim()) {
          const teamLookup = await supabase.from("teams").select("id,branch_id").eq("organization_id", organizationId).eq("name", form.team.trim()).maybeSingle();
          if (teamLookup.error || !teamLookup.data) { setCloudNotice("لم يتم إنشاء اللاعب: الفريق المحدد غير موجود أو غير متاح ضمن صلاحياتك."); return; }
          selectedTeam = teamLookup.data;
          if ((selectedTeam.branch_id || null) !== (form.branch_id || null)) { setCloudNotice("لم يتم إنشاء اللاعب: يجب أن يكون اللاعب والفريق في الفرع نفسه."); return; }
        }
        const sport = await supabase.from("sports").select("id").eq("name", form.sport || "غير محدد").maybeSingle();
        result = await supabase.from("players").insert({ organization_id:organizationId, branch_id:form.branch_id || null, full_name:form.name.trim(), sport_id:sport.data?.id || null, gender:"male", status:"active" }).select("id").single();
        if (!result.error) {
          record.id = result.data.id;
          if (selectedTeam?.id) {
            const link = await supabase.from("team_memberships").insert({ organization_id:organizationId, team_id:selectedTeam.id, player_id:record.id });
            if (link.error) secondaryWarning = "تم حفظ اللاعب، لكن تعذر ربطه بالفريق: " + link.error.message;
          }
        }
      } else {
        result = await supabase.from("coaches").insert({ organization_id:organizationId, full_name:form.name.trim(), specialty:form.specialty || null }).select("id").single();
        if (!result.error) record.id = result.data.id;
      }
      if (result?.error) { setCloudNotice("تعذر حفظ السجل: " + result.error.message); return; }
      setData(prev => ({ ...prev, [active]: [...prev[active], record] }));
      setCloudNotice(secondaryWarning || "تم حفظ السجل في قاعدة بيانات المؤسسة بنجاح.");
    } else {
      save({ ...data, [active]: [...data[active], { ...record, id: Date.now() }] });
    }
    setModal(null); setForm({});
  }

  async function openPlayerProfile(player) {
    setSelectedPlayer(player);
    setPlayerHistory({ memberships:[], matches:[] });
    setProfileDraft({ birth_date:player.birth_date || "", primary_position:player.primary_position || "", secondary_position:player.secondary_position || "", jersey_number:player.jersey_number || "", nationality:player.nationality || "", height_cm:player.height_cm ?? "", weight_kg:player.weight_kg ?? "", dominant_foot:player.dominant_foot || "", profile_summary:player.profile_summary || "", phone:"", whatsapp:"", facebook_url:"" });
    if (organizationId && supabase) {
      setPlayerHistoryLoading(true);
      const [contactResult, membershipsResult, matchesResult] = await Promise.all([
        workspace?.role === "platform_owner" ? supabase.from("player_private_contacts").select("phone,whatsapp,facebook_url").eq("player_id", player.id).maybeSingle() : Promise.resolve({ data:null, error:null }),
        supabase.from("team_memberships").select("id,joined_on,left_on,teams!team_memberships_team_id_fkey(name,branch_id)").eq("organization_id", organizationId).eq("player_id", player.id).order("joined_on", { ascending:true }),
        supabase.from("match_lineups").select("id,match_id,team_id,selection_status,participation_status,minutes_played,goals,assists,matches!inner(id,opponent,starts_at,status,team_score,opponent_score,team_id,teams(name),tournaments(name))").eq("organization_id", organizationId).eq("player_id", player.id)
      ]);
      if (contactResult.error) setCloudNotice("تعذر تحميل بيانات التواصل الخاصة. تأكد من تطبيق Migration 047.");
      else if (contactResult.data) setProfileDraft(prev => ({ ...prev, phone:contactResult.data.phone || "", whatsapp:contactResult.data.whatsapp || "", facebook_url:contactResult.data.facebook_url || "" }));
      if (membershipsResult.error || matchesResult.error) {
        setCloudNotice("تعذر تحميل سجل اللاعب التاريخي بالكامل. تحقق من صلاحيات RLS وملفات migrations الخاصة بالفرق والمباريات.");
      } else {
        const historyMatches = (matchesResult.data || []).sort((a,b)=>new Date(a.matches?.starts_at||0)-new Date(b.matches?.starts_at||0));
        setPlayerHistory({ memberships:membershipsResult.data || [], matches:historyMatches });
      }
      setPlayerHistoryLoading(false);
    }
  }

  async function savePlayerProfile() {
    if (!selectedPlayer) return;
    const height = profileDraft.height_cm === "" ? null : Number(profileDraft.height_cm);
    const weight = profileDraft.weight_kg === "" ? null : Number(profileDraft.weight_kg);
    if ((height !== null && (!Number.isFinite(height) || height < 50 || height > 250)) || (weight !== null && (!Number.isFinite(weight) || weight < 10 || weight > 250))) {
      setCloudNotice("راجع القياسات: الطول من 50 إلى 250 سم، والوزن من 10 إلى 250 كجم."); return;
    }
    const payload = { birth_date:profileDraft.birth_date || null, primary_position:profileDraft.primary_position.trim() || null, secondary_position:profileDraft.secondary_position.trim() || null, jersey_number:profileDraft.jersey_number.trim() || null, nationality:profileDraft.nationality.trim() || null, height_cm:height, weight_kg:weight, dominant_foot:profileDraft.dominant_foot || null, profile_summary:profileDraft.profile_summary.trim() || null };
    const privateContact = { player_id:selectedPlayer.id, organization_id:organizationId, phone:profileDraft.phone.trim() || null, whatsapp:profileDraft.whatsapp.trim() || null, facebook_url:profileDraft.facebook_url.trim() || null, updated_at:new Date().toISOString() };
    const hasPrivateContact = Boolean(privateContact.phone || privateContact.whatsapp || privateContact.facebook_url);
    setProfileSaving(true);
    if (organizationId && supabase) {
      const result = await supabase.from("players").update(payload).eq("id", selectedPlayer.id).eq("organization_id", organizationId).select("id").maybeSingle();
      if (result.error || !result.data) { setCloudNotice("لم يتم تحديث الملف. راجع صلاحيات تعديل اللاعبين واتصال قاعدة البيانات." + (result.error ? " " + result.error.message : "")); setProfileSaving(false); return; }
      if (workspace?.role === "platform_owner") {
        const contactResult = await supabase.from("player_private_contacts").upsert(privateContact, { onConflict:"player_id" });
        if (contactResult.error) { setCloudNotice("تم تحديث الملف الرياضي، لكن تعذر حفظ بيانات التواصل الخاصة. يلزم استكمال جدول التواصل وصلاحياته: " + contactResult.error.message); setProfileSaving(false); return; }
      }
    }
    save({ ...data, players:data.players.map(p => p.id === selectedPlayer.id ? { ...p, ...payload } : p) });
    setSelectedPlayer(null); setProfileSaving(false);
    setCloudNotice(organizationId ? (workspace?.role === "platform_owner" ? "تم تحديث الملف الرياضي وبيانات التواصل الخاصة في قاعدة بيانات المؤسسة." : "تم تحديث الملف الرياضي. بيانات التواصل الخاصة متاحة لمالك المنصة فقط.") : (hasPrivateContact ? "تم تحديث البيانات الرياضية محليًا فقط. لم تُحفظ بيانات الهاتف أو واتساب أو فيسبوك لأن الوضع المحلي غير آمن لتخزين بيانات التواصل الخاصة." : "تم تحديث الملف الرياضي في النسخة المحلية التجريبية."));
  }

  async function deleteRecord(key, id) {
    if (!confirm("هل تريد حذف هذا السجل؟")) return;
    if (organizationId && supabase) {
      const table = { academies:"academies", teams:"teams", players:"players", coaches:"coaches" }[key];
      if (key === "academies") {
        const branchDelete = await supabase.from("branches").delete().eq("academy_id", id).eq("organization_id", organizationId);
        if (branchDelete.error) { setCloudNotice("تعذر حذف فروع الأكاديمية: " + branchDelete.error.message); return; }
      }
      const { error } = await supabase.from(table).delete().eq("id", id).eq("organization_id", organizationId);
      if (error) { setCloudNotice("تعذر حذف السجل: " + error.message); return; }
      setCloudNotice("تم حذف السجل من قاعدة البيانات.");
    }
    save({ ...data, [key]: data[key].filter(row => row.id !== id) });
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "liorven-core-backup.json"; a.click();
    URL.revokeObjectURL(url);
  }

  const searchable = ["academies", "teams", "players", "coaches"].includes(active);
  const rows = searchable ? data[active].filter(r => JSON.stringify(r).includes(search)) : [];

  return <div className="app-shell">
    <PWAController />
    <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">L</div>
        <div><div className="brand-name">LIORVEN</div><div className="brand-sub">SPORTS MANAGEMENT</div></div>
        <button className="icon-btn close-menu" onClick={() => setSidebarOpen(false)}><X size={19}/></button>
      </div>
      <div className="workspace"><span className="workspace-dot"/> مساحة العمل</div>
      <div className="nav-caption">القائمة الرئيسية</div>
      <nav>{visibleNavItems.map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={`nav-link ${active === item.id ? "selected" : ""}`}
          onClick={() => { setActive(item.id); setSidebarOpen(false); setSearch(""); }}>
          <Icon size={18}/><span>{liorvenNavLabel(item.id, language, item.label)}</span>{active === item.id && <ChevronLeft size={16} className="nav-arrow"/>}
        </button>;
      })}<a className="nav-link" href="?clubs"><span>الأندية</span></a></nav>
      <div className="sidebar-bottom">
        <div className="secure"><ShieldCheck size={17}/><span>نسخة أولية للتجربة</span></div>
        <div className="version">LIORVEN Core · v{APP_VERSION}</div>
      </div>
    </aside>

    {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)}/>}
    <main className="main">
      <header className="topbar">
        <div className="top-left">
          <button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(true)}><Menu/></button>
          <div className="breadcrumb">LIORVEN <span>/</span> {activeLabel}</div>
        </div>
        <div className="top-actions">
          <label className="language-picker" title="لغة المنصة"><span>🌐</span><select aria-label="لغة المنصة" value={language} onChange={e=>setLanguage(e.target.value)}>{LIORVEN_LANGUAGES.map(item=><option key={item.code} value={item.code}>{item.label}</option>)}</select></label><SocialInboxBadge user={auth?.user} onClick={() => setActive("social")}/><button className="icon-btn" title="مركز الإشعارات" onClick={() => setActive("notifications")}><Bell size={18}/></button>
          <div className="admin-chip"><div className="avatar">م</div><div><b>{auth?.user?.email || "مستخدم LIORVEN"}</b><small>{auth?.user?.email_confirmed_at || auth?.user?.phone_confirmed_at ? "وسيلة اتصال موثقة" : "لم يكتمل التحقق"}</small></div><button className="btn secondary small" onClick={() => auth?.signOut?.()}>خروج</button></div>
        </div>
      </header>

      <div className="content">
        <UniversalMediaUpload user={auth?.user} />
        <PlatformAdBanner surface="main" />
        {cloudNotice && <div className={`notice ${cloudNotice.startsWith("تعذر") ? "cloud-error" : "cloud-ok"}`} role="status"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>{organizationId ? "حالة قاعدة البيانات" : "وضع التخزين المحلي"}</b><p>{cloudNotice}</p></div></div>}
        {cloudLoading ? <div className="panel coming-soon"><h2>جارٍ تحميل بيانات المؤسسة...</h2><p>لن نعرض بيانات تجريبية بدلًا من بيانات حسابك أثناء المزامنة.</p></div> : active === "platform_admin" && workspace?.role === "platform_owner" ? <PlatformAdminDashboard /> : active === "pages_network" ? <ClubNewsPagesCenter user={auth?.user} isOwner={workspace?.role === "platform_owner"}/> : active === "ads" && workspace?.role === "platform_owner" ? <AdvertisingCenter /> : active === "commercial_network" ? <CommercialNetwork isOwner={workspace?.role === "platform_owner"} /> : active === "doctors" ? <DoctorsNetwork isOwner={workspace?.role === "platform_owner"} /> : active === "physiotherapy" ? (workspace?.role === "platform_owner" ? <PhysiotherapyNetwork /> : <PhysiotherapyPublicNetwork />) : active === "behavioral_support" ? <SupportPublicNetwork networkType="behavioral" user={auth?.user} /> : active === "mental_health" ? <SupportPublicNetwork networkType="mental_health" user={auth?.user} /> : active === "support_network_admin" && workspace?.role === "platform_owner" ? <SupportNetworkAdmin /> : active === "support_promotion" ? <SupportPromotionCenter user={auth?.user} isOwner={workspace?.role === "platform_owner"}/> : active === "security" ? <AccountSecurityCenter user={auth?.user} isOwner={workspace?.role === "platform_owner"}/> : active === "social" ? <SocialCommunicationCenter user={auth?.user} isPlatformOwner={workspace?.role === "platform_owner"}/> : active === "notifications" ? <NotificationsCenter organizationId={organizationId} user={auth?.user} /> : active === "finance" ? <FinanceCenter organizationId={organizationId} role={workspace?.role} players={data.players} /> : active === "payroll" ? <PayrollCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_attendance" ? <StaffAttendanceCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_reviews" ? <StaffPerformanceReviews organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "branch_reports" ? <BranchDepartmentReports organizationId={organizationId} role={workspace?.role} /> : active === "staff_contracts" ? <StaffContractsCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_profiles" ? <StaffProfessionalProfiles organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "recruitment" ? <RecruitmentCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "org_structure" ? <OrganizationStructureCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "branch_scopes" ? <BranchManagerScopesCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "access_control" ? <AccessGovernanceCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "academy_members" ? <AcademyMembersCenter organizationId={organizationId} role={workspace?.role} /> : active === "opportunities" ? <PlayerOpportunitiesCenter user={auth?.user} organizationId={organizationId} role={workspace?.role}/> : active === "football_nutrition" ? <NutritionCenter supabase={supabase} user={auth?.user} isOwner={workspace?.role === "platform_owner"} role={workspace?.role} language={language}/> : active === "prayer_dhikr" ? <div className="prayer-page"><div className="panel prayer-push-panel"><div className="panel-head"><div><h2>إشعارات الهاتف</h2><p>فعّلها لاستقبال تذكيرات الصلاة والذكر حتى عند إغلاق LIORVEN، حسب دعم الجهاز والمتصفح.</p></div></div><PushNotifications user={auth?.user}/></div><PrayerDhikrCenter language={language} supabase={supabase} user={auth?.user}/></div> : active === "invitations" ? <LiorvenInvitationsCenter user={auth?.user} role={workspace?.role}/> : active === "player_profile" && workspace?.role === "player" ? <div className="section-page"><div className="page-heading"><div><div className="eyebrow">LIORVEN PLAYER PROFILE</div><h1>ملفي الرياضي</h1><p>إدارة المهارات والإنجازات وخصوصية ظهورها في جواز اللاعب العام.</p></div></div><PlayerProfileEntriesManager user={auth?.user}/></div> : active === "dashboard" ? <Dashboard counts={counts} data={data} onNavigate={setActive} onBackup={exportBackup} cloudConnected={Boolean(organizationId)}/> :
          active === "attendance" ? <PlayerAttendanceCenter organizationId={organizationId} /> :
          active === "matches" ? <MatchesTournamentsCenter organizationId={organizationId} /> :
          active === "player_media" ? <PlayerMediaLibrary players={data.players} organizationId={organizationId} /> :
          active === "official_docs" ? <OfficialDocuments players={data.players} coaches={data.coaches} /> :
          active === "highlight_reels" ? <HighlightReels players={data.players} /> :
          active === "photographers" ? <PhotographersNetwork teams={data.teams} players={data.players} isOwner={workspace?.role === "platform_owner"} /> :
          active === "updates" ? <UpdatesSection /> :
          active === "accounts" ? <AccountsSection workspace={workspace} /> :
          <Section active={active} title={activeLabel} rows={rows} search={search} setSearch={setSearch}
            onAdd={() => { setForm({}); setModal(active); }} onDelete={deleteRecord} onBackup={exportBackup} onOpenPlayer={openPlayerProfile}/>}
        <footer>© {new Date().getFullYear()} LIORVEN · جميع الحقوق محفوظة <span>نسخة تجريبية محلية</span></footer>
      </div>
    </main>

    {selectedPlayer && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelectedPlayer(null)}>
      <div className="modal profile-modal">
        <div className="modal-head"><div><h3>الملف الرياضي — {selectedPlayer.name}</h3><p>بيانات رياضية أساسية قابلة للتحديث.</p></div><button className="icon-btn" onClick={() => setSelectedPlayer(null)}><X/></button></div>
        <div className="profile-grid">
          <div><label>تاريخ الميلاد</label><input type="date" value={profileDraft.birth_date} onChange={e=>setProfileDraft({...profileDraft,birth_date:e.target.value})}/></div>
          <div><label>الجنسية</label><input value={profileDraft.nationality} onChange={e=>setProfileDraft({...profileDraft,nationality:e.target.value})} placeholder="الجنسية"/></div>
          <div><label>المركز الأساسي</label><input value={profileDraft.primary_position} onChange={e=>setProfileDraft({...profileDraft,primary_position:e.target.value})} placeholder="مثال: مهاجم"/></div>
          <div><label>مركز إضافي</label><input value={profileDraft.secondary_position} onChange={e=>setProfileDraft({...profileDraft,secondary_position:e.target.value})} placeholder="مركز بديل"/></div>
          <div><label>رقم القميص</label><input value={profileDraft.jersey_number} onChange={e=>setProfileDraft({...profileDraft,jersey_number:e.target.value})} placeholder="رقم اللاعب"/></div>
          <div><label>القدم المفضلة</label><select value={profileDraft.dominant_foot} onChange={e=>setProfileDraft({...profileDraft,dominant_foot:e.target.value})}><option value="">غير محدد</option><option value="right">اليمنى</option><option value="left">اليسرى</option><option value="both">كلتا القدمين</option></select></div>
          <div><label>الطول (سم)</label><input type="number" min="50" max="250" value={profileDraft.height_cm} onChange={e=>setProfileDraft({...profileDraft,height_cm:e.target.value})} placeholder="سم"/></div>
          <div><label>الوزن (كجم)</label><input type="number" min="10" max="250" value={profileDraft.weight_kg} onChange={e=>setProfileDraft({...profileDraft,weight_kg:e.target.value})} placeholder="كجم"/></div>
        </div>
        <label>نبذة رياضية ومهارات مميزة</label><textarea rows="3" value={profileDraft.profile_summary} onChange={e=>setProfileDraft({...profileDraft,profile_summary:e.target.value})} placeholder="اكتب نبذة مختصرة عن اللاعب ومميزاته الرياضية"/>
        <section className="profile-history">
          <h4>السجل التاريخي داخل المؤسسة</h4>
          <p className="security-muted">يعرض انتقالات الفرق المسجلة ومشاركات المباريات المتاحة ضمن صلاحيات المؤسسة الحالية. لا يدمج بيانات مؤسسات أخرى.</p>
          {playerHistoryLoading ? <p>جارٍ تحميل السجل التاريخي...</p> : <>
            <h5>الفرق التي لعب لها</h5>
            {playerHistory.memberships.length ? <div className="table-wrap"><table><thead><tr><th>الفريق</th><th>من تاريخ</th><th>حتى</th><th>الحالة</th></tr></thead><tbody>{playerHistory.memberships.map(m=><tr key={m.id}><td>{m.teams?.name || "فريق غير متاح"}</td><td>{m.joined_on || "—"}</td><td>{m.left_on || "—"}</td><td>{m.left_on ? "عضوية سابقة" : "عضوية حالية"}</td></tr>)}</tbody></table></div> : <p className="security-muted">لا توجد سجلات عضوية فرق متاحة.</p>}
            <h5>سجل المباريات</h5>
            {playerHistory.matches.length ? <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>الفريق</th><th>المنافس</th><th>النتيجة</th><th>المشاركة</th><th>الدقائق</th><th>أهداف</th><th>صناعة</th></tr></thead><tbody>{playerHistory.matches.map(row=>{const m=row.matches||{};return <tr key={row.id}><td>{m.starts_at?new Date(m.starts_at).toLocaleDateString("ar-EG"):"—"}</td><td>{m.teams?.name||"—"}</td><td>{m.opponent||"—"}</td><td>{m.team_score==null||m.opponent_score==null?"—":`${m.team_score} - ${m.opponent_score}`}</td><td>{row.participation_status==="played"?"شارك":row.selection_status==="starter"?"أساسي ولم يشارك":"احتياطي ولم يشارك"}</td><td>{row.participation_status==="played"?(row.minutes_played??0):0}</td><td>{row.participation_status==="played"?(row.goals??0):0}</td><td>{row.participation_status==="played"?(row.assists??0):0}</td></tr>})}</tbody></table></div> : <p className="security-muted">لا توجد مشاركات مسجلة لهذا اللاعب حتى الآن.</p>}
          </>}
        </section>
        {workspace?.role === "platform_owner" && <section className="profile-private-contact">
          <h4>بيانات التواصل الخاصة باللاعب</h4>
          <p>كل حقل أدناه بجواره توضيح: <strong>(مخفي عن الكل)</strong> — لا يظهر للاعبين أو المدربين أو زوار الصفحة.</p>
          {!organizationId && <div className="profile-note">بيانات التواصل الخاصة متوقفة في الوضع التجريبي المحلي. يلزم الاتصال بقاعدة بيانات المؤسسة وتطبيق Migration 047 لحفظها بأمان؛ لن نخزنها على هذا الجهاز.</div>}
          <div className="profile-grid">
            <div><label>رقم الهاتف <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="tel" maxLength="40" value={profileDraft.phone} onChange={e=>setProfileDraft({...profileDraft,phone:e.target.value})} placeholder="رقم الهاتف" autoComplete="off"/></div>
            <div><label>رقم واتساب <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="tel" maxLength="40" value={profileDraft.whatsapp} onChange={e=>setProfileDraft({...profileDraft,whatsapp:e.target.value})} placeholder="رقم واتساب" autoComplete="off"/></div>
            <div className="full-width"><label>حساب فيسبوك <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="url" maxLength="500" value={profileDraft.facebook_url} onChange={e=>setProfileDraft({...profileDraft,facebook_url:e.target.value})} placeholder="رابط حساب اللاعب" autoComplete="off"/></div>
          </div>
          <small>تُحفظ هذه البيانات في جدول منفصل بسياسات وصول مستقلة. يراها اللاعب المرتبط بحسابه وإدارة المؤسسة المخولة فقط؛ ولا يحصل المدرب على صلاحية الاطلاع عليها. واجهة إدخالها الذاتية للاعب لم تُنفذ بعد.</small>
        </section>}
        <div className="profile-note">البيانات الطبية والإصابات غير مشمولة في هذه المرحلة، وسيتم تصميمها لاحقًا بصلاحيات وموافقات منفصلة.</div>
        <div className="modal-actions"><button className="btn secondary" onClick={() => setSelectedPlayer(null)}>إلغاء</button><button className="btn primary" onClick={savePlayerProfile} disabled={profileSaving}>{profileSaving ? "جارٍ الحفظ..." : "حفظ الملف"}</button></div>
      </div>
    </div>}
    {modal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(null)}>
      <div className="modal">
        <div className="modal-head"><div><h3>إضافة سجل جديد</h3><p>أدخل البيانات الأساسية ثم احفظ.</p></div><button className="icon-btn" onClick={() => setModal(null)}><X/></button></div>
        <label>الاسم *</label><input autoFocus value={form.name || ""} onChange={e => setForm({...form, name:e.target.value})} placeholder="اكتب الاسم"/>
        {active === "academies" && <><label>المدينة</label><input value={form.city || ""} onChange={e=>setForm({...form,city:e.target.value})} placeholder="مثال: الإسكندرية"/><label>عدد الفروع</label><input type="number" min="1" value={form.branches || ""} onChange={e=>setForm({...form,branches:e.target.value})}/></>}
        {active === "teams" && <>{organizationId && supabase && <><label>الفرع {workspace?.role === "branch_manager" ? "*" : "(اختياري)"}</label><select value={form.branch_id || ""} onChange={e=>setForm({...form,branch_id:e.target.value})}><option value="">{workspace?.role === "branch_manager" ? "اختر فرعًا من نطاقك" : "بدون فرع محدد"}</option>{branchOptions.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></>}<label>اللعبة الرياضية</label><input value={form.sport || ""} onChange={e=>setForm({...form,sport:e.target.value})} placeholder="مثال: كرة السلة"/><label>الفئة العمرية</label><input value={form.age || ""} onChange={e=>setForm({...form,age:e.target.value})} placeholder="مثال: تحت 15 سنة"/></>}
        {active === "players" && <>{organizationId && supabase && <><label>الفرع {workspace?.role === "branch_manager" ? "*" : "(اختياري)"}</label><select value={form.branch_id || ""} onChange={e=>setForm({...form,branch_id:e.target.value})}><option value="">{workspace?.role === "branch_manager" ? "اختر فرعًا من نطاقك" : "بدون فرع محدد"}</option>{branchOptions.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></>}<label>الفريق</label><input value={form.team || ""} onChange={e=>setForm({...form,team:e.target.value})} placeholder="اسم الفريق"/><label>اللعبة الرياضية</label><input value={form.sport || ""} onChange={e=>setForm({...form,sport:e.target.value})} placeholder="اللعبة"/></>}
        {active === "coaches" && <><label>التخصص</label><input value={form.specialty || ""} onChange={e=>setForm({...form,specialty:e.target.value})} placeholder="التخصص الرياضي"/></>}
        <div className="modal-actions"><button className="btn secondary" onClick={() => setModal(null)}>إلغاء</button><button className="btn primary" onClick={addRecord} disabled={!form.name?.trim() || (organizationId && supabase && workspace?.role === "branch_manager" && ["teams","players"].includes(active) && !form.branch_id)}>حفظ السجل</button></div>
      </div>
    </div>}
  </div>;
}


function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}

function OfficialDocuments({ players, coaches }) {
  const [kind, setKind] = useState("certificate");
  const [playerId, setPlayerId] = useState(players[0]?.id || "");
  const [coachName, setCoachName] = useState("");
  const [platformEmail, setPlatformEmail] = useState("");
  const [platformPhone, setPlatformPhone] = useState("");
  const [platformAddress, setPlatformAddress] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [photoUrl, setPhotoUrl] = useState("");
  const [analysis, setAnalysis] = useState({ strengths:"", development:"", recommendations:"", summary:"" });
  const [approved, setApproved] = useState(false);
  const [notice, setNotice] = useState("المستندات هنا تُجهّز محليًا للطباعة. لا يتم إصدار شهادة معتمدة أو إرسال ملف فعلي قبل ربط النظام بخادم ومراجعة المدير.");
  const player = players.find(p => String(p.id) === String(playerId));
  const documentTitle = kind === "certificate" ? "شهادة قيد لاعب بالمنصة" : "تقرير تحليل الأداء الرياضي";
  const documentNo = `LVR-${kind === "certificate" ? "CERT" : "PERF"}-${String(player?.id || "DRAFT").slice(0,8)}-${date.replaceAll("-","")}`;

  function buildPrintableHtml() {
    const playerName = player?.name || "اسم اللاعب";
    const profileRows = [
      ["الاسم", playerName], ["رقم الملف", player?.id || "—"], ["اللعبة", player?.sport || "—"],
      ["الفريق", player?.team || "—"], ["الحالة", player?.status || "—"],
      ["المركز", player?.primary_position || "—"], ["رقم القميص", player?.jersey_number || "—"]
    ];
    const photo = photoUrl ? `<img class="player-photo" src="${escapeHtml(photoUrl)}" alt="صورة اللاعب">` : `<div class="player-photo photo-placeholder">صورة اللاعب</div>`;
    const profile = profileRows.map(([k,v]) => `<div class="field"><b>${escapeHtml(k)}</b><span>${escapeHtml(v)}</span></div>`).join("");
    const body = kind === "certificate" ? `
      <div class="certificate-copy">تشهد منصة <b>LIORVEN</b> بأن اللاعب الموضحة بياناته أدناه مقيد بملف المنصة وفق البيانات المسجلة لديها بتاريخ إصدار هذه الشهادة.</div>
      <div class="profile-grid">${profile}</div>
      <p class="disclaimer">هذه الشهادة تثبت وجود ملف لاعب بالمنصة فقط، ولا تُعد اعتمادًا من اتحاد رياضي أو جهة حكومية، ولا تثبت تسجيل اللاعب في نادٍ أو اتحاد إلا بمستند مستقل.</p>` : `
      <div class="profile-grid">${profile}</div>
      <section class="report-section"><h3>ملخص التقييم</h3><p>${escapeHtml(analysis.summary || "لم يُكتب ملخص بعد.")}</p></section>
      <section class="report-section"><h3>نقاط القوة</h3><p>${escapeHtml(analysis.strengths || "—")}</p></section>
      <section class="report-section"><h3>جوانب تحتاج إلى تطوير</h3><p>${escapeHtml(analysis.development || "—")}</p></section>
      <section class="report-section"><h3>توصيات المدرب</h3><p>${escapeHtml(analysis.recommendations || "—")}</p></section>`;
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(documentTitle)}</title><style>
      @page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#17243a;margin:0;background:#fff}.sheet{position:relative;min-height:268mm;border:2px solid #17344a;padding:20px 24px;overflow:hidden}.sheet:before{content:"LIORVEN";position:absolute;z-index:0;top:42%;left:7%;font-size:76px;font-weight:900;letter-spacing:8px;color:rgba(21,54,75,.055);transform:rotate(-28deg);white-space:nowrap}.content{position:relative;z-index:1}.header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #159c8b;padding-bottom:14px}.brand{font-size:27px;letter-spacing:3px;font-weight:900;color:#17344a}.sub{font-size:10px;letter-spacing:2px;color:#159c8b;margin-top:4px}.platform-data{text-align:left;font-size:10px;line-height:1.9;color:#526075}.logo{width:55px;height:55px;border-radius:14px;background:#17344a;color:#fff;display:inline-grid;place-items:center;font-size:30px;font-weight:900;margin-left:10px}.title{text-align:center;margin:24px 0 16px;color:#17344a;font-size:22px}.meta{display:flex;justify-content:space-between;font-size:10px;color:#667085;margin-bottom:14px}.identity{display:flex;align-items:center;gap:18px;margin-bottom:15px}.player-photo{width:105px;height:120px;object-fit:cover;border:2px solid #d8e3e8;border-radius:8px}.photo-placeholder{display:grid;place-items:center;color:#8492a6;font-size:11px;background:#f4f7f9}.certificate-copy{text-align:center;font-size:15px;line-height:2.1;margin:24px 0}.profile-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}.field{border:1px solid #e3eaf0;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;gap:10px;font-size:11px}.field b{color:#64748b}.report-section{border:1px solid #e3eaf0;border-radius:8px;padding:10px 13px;margin-top:10px;min-height:55px}.report-section h3{font-size:12px;color:#159c8b;margin:0 0 7px}.report-section p{font-size:11px;line-height:1.9;white-space:pre-wrap;margin:0}.disclaimer{font-size:10px;line-height:1.9;background:#f5f8fa;border-right:3px solid #159c8b;padding:9px 12px;margin-top:20px}.footer{position:absolute;bottom:18px;right:24px;left:24px;border-top:1px solid #dfe7ec;padding-top:12px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;text-align:center;font-size:10px}.sign{min-height:72px;display:grid;align-content:end;gap:6px}.sign strong{font-size:14px;color:#17344a}.stamp{width:66px;height:66px;border:2px solid #159c8b;border-radius:50%;display:grid;place-items:center;margin:auto;color:#159c8b;font-weight:900;font-size:10px;transform:rotate(-12deg)}.stamp span{border:1px solid #159c8b;border-radius:50%;padding:8px 4px}.line{border-top:1px solid #7d8a99;padding-top:5px;margin-top:5px}.small{font-size:9px;color:#758195}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{border:2px solid #17344a}}
      </style></head><body><main class="sheet"><div class="content"><header class="header"><div style="display:flex;align-items:center"><div class="logo">L</div><div><div class="brand">LIORVEN</div><div class="sub">SPORTS MANAGEMENT · TECHNOLOGIES</div></div></div><div class="platform-data">LIORVEN Technologies<br>البريد: ${escapeHtml(platformEmail || "يضاف من إعدادات المنصة")}<br>الهاتف: ${escapeHtml(platformPhone || "يضاف من إعدادات المنصة")}<br>العنوان: ${escapeHtml(platformAddress || "يضاف من إعدادات المنصة")}</div></header>
      <h1 class="title">${escapeHtml(documentTitle)}</h1><div class="meta"><span>رقم المستند: ${escapeHtml(documentNo)}</span><span>التاريخ: ${escapeHtml(date)}</span></div><div class="identity">${photo}<div><h2 style="margin:0 0 8px;font-size:19px">${escapeHtml(playerName)}</h2><div style="font-size:11px;color:#64748b">مستند صادر من منصة LIORVEN</div></div></div>${body}
      </div><footer class="footer"><div class="sign"><strong>LIORVEN</strong><div class="line">توقيع وختم المنصة</div><div class="stamp"><span>LIORVEN<br>OFFICIAL</span></div></div><div class="sign"><strong>${kind === "performance" ? escapeHtml(coachName || "اسم المدرب") : "إدارة المنصة"}</strong><div class="line">${kind === "performance" ? "توقيع المدرب محلل الأداء" : "اعتماد المدير"}</div></div><div class="sign"><strong>${escapeHtml(date)}</strong><div class="line">تاريخ الإصدار</div></div></footer></main></body></html>`;
  }

  function printDocument() {
    if (!player) { setNotice("اختر لاعبًا أولًا."); return; }
    if (!approved) { setNotice("لا يمكن تجهيز النسخة قبل مراجعة المدير وتأكيد اعتماده."); return; }
    if (!photoUrl) { setNotice("أضف صورة اللاعب أولًا حتى تظهر على المستند."); return; }
    const win = window.open("", "_blank", "width=1000,height=800");
    if (!win) { setNotice("اسمح بفتح النوافذ المنبثقة لهذا الموقع ثم أعد المحاولة."); return; }
    win.document.open(); win.document.write(buildPrintableHtml()); win.document.close();
    setNotice("تم فتح نسخة الطباعة. اختر (حفظ بتنسيق PDF) من نافذة الطباعة، ثم أرسل الملف للاعب.");
    setTimeout(() => { try { win.focus(); win.print(); } catch {} }, 500);
  }

  const shareText = `مرحبًا ${player?.name || "بك"}، أرفقنا لك مستند ${documentTitle} الصادر من LIORVEN. بعد حفظ نسخة PDF يمكنك طباعتها. رقم المستند: ${documentNo}`;
  function openWhatsApp() { window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer"); }
  function openEmail() { window.location.href = `mailto:?subject=${encodeURIComponent(documentTitle)}&body=${encodeURIComponent(shareText + "\n\nيرجى إرفاق ملف PDF المحفوظ قبل الإرسال.")}`; }
  async function copyShareText() { try { await navigator.clipboard.writeText(shareText + "\nيرجى إرفاق ملف PDF قبل الإرسال."); setNotice("تم نسخ رسالة الإرسال. افتح ماسنجر والصق الرسالة وأرفق ملف PDF."); } catch { setNotice("انسخ نص الرسالة يدويًا ثم أرفق ملف PDF في ماسنجر."); } }
  function openMessenger() { window.open("https://www.messenger.com/", "_blank", "noopener,noreferrer"); copyShareText(); }
  function loadPlayerPhoto(file) { if (!file) return; if (!file.type.startsWith("image/")) { setNotice("اختر ملف صورة صالحًا."); return; } if (file.size > 5 * 1024 * 1024) { setNotice("حجم الصورة يجب ألا يتجاوز 5 ميجابايت."); return; } const reader = new FileReader(); reader.onload = () => setPhotoUrl(String(reader.result || "")); reader.readAsDataURL(file); }

  return <div className="documents-page">
    <div className="page-heading"><div><div className="eyebrow">هوية LIORVEN الرسمية</div><h1>المستندات الرسمية</h1><p>إنشاء شهادة القيد وتقارير تحليل الأداء بتصميم موحد قابل للطباعة.</p></div></div>
    <div className="notice"><div className="notice-icon"><FileText size={18}/></div><div><b>طريقة التسليم</b><p>اطبع المستند واختر حفظ PDF، ثم أرفق الملف بنفسك في واتساب أو البريد أو ماسنجر. الإرسال الآلي للمرفقات يحتاج ربط خادم وتكامل رسمي لاحقًا.</p></div></div>
    <div className="panel document-form">
      <div className="panel-head"><div><h2>إعداد المستند</h2><p>تظهر البيانات المدخلة في النسخة القابلة للطباعة.</p></div></div>
      <div className="document-grid">
        <div><label>نوع المستند</label><select value={kind} onChange={e=>setKind(e.target.value)}><option value="certificate">شهادة قيد لاعب بالمنصة</option><option value="performance">تقرير تحليل الأداء الرياضي</option></select></div>
        <div><label>اللاعب</label><select value={playerId} onChange={e=>setPlayerId(e.target.value)}><option value="">اختر اللاعب</option>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div><label>تاريخ المستند</label><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
        <div><label>صورة اللاعب (اختياري)</label><input type="file" accept="image/*" onChange={e=>loadPlayerPhoto(e.target.files?.[0])}/></div>
        <div><label>بريد المنصة</label><input value={platformEmail} onChange={e=>setPlatformEmail(e.target.value)} placeholder="البريد الرسمي"/></div>
        <div><label>هاتف المنصة</label><input value={platformPhone} onChange={e=>setPlatformPhone(e.target.value)} placeholder="رقم التواصل"/></div>
        <div className="wide"><label>عنوان المنصة</label><input value={platformAddress} onChange={e=>setPlatformAddress(e.target.value)} placeholder="العنوان الرسمي (اختياري)"/></div>
        {kind === "performance" && <>
          <div><label>المدرب الذي أجرى التحليل</label><input list="coach-list" value={coachName} onChange={e=>setCoachName(e.target.value)} placeholder="اسم المدرب"/><datalist id="coach-list">{coaches.map(c=><option key={c.id} value={c.name}/>)}</datalist></div>
          <div className="wide"><label>ملخص التقييم</label><textarea value={analysis.summary} onChange={e=>setAnalysis({...analysis,summary:e.target.value})} rows="2"/></div>
          <div><label>نقاط القوة</label><textarea value={analysis.strengths} onChange={e=>setAnalysis({...analysis,strengths:e.target.value})} rows="3"/></div>
          <div><label>جوانب التطوير</label><textarea value={analysis.development} onChange={e=>setAnalysis({...analysis,development:e.target.value})} rows="3"/></div>
          <div className="wide"><label>توصيات المدرب</label><textarea value={analysis.recommendations} onChange={e=>setAnalysis({...analysis,recommendations:e.target.value})} rows="3"/></div>
        </>}
      </div>
      <label className="approval-check"><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/> تأكيد مراجعة المدير واعتماده للمستند (تجريبي في هذه النسخة)</label>
      <div className="document-actions"><button className="btn primary" onClick={printDocument}><Download size={16}/> تجهيز وطباعة / حفظ PDF</button><button className="btn secondary" onClick={openWhatsApp} disabled={!approved || !player}><MessageCircle size={16}/> واتساب</button><button className="btn secondary" onClick={openEmail} disabled={!approved || !player}><Mail size={16}/> البريد الإلكتروني</button><button className="btn secondary" onClick={openMessenger} disabled={!approved || !player}><MessageCircle size={16}/> ماسنجر</button></div>
      <p className="document-note">{notice}</p>
    </div>
    <div className="panel document-rules"><h2>ضوابط الإصدار</h2><ul><li>شهادة القيد تثبت وجود ملف لاعب في LIORVEN فقط، ولا تمثل اعتمادًا حكوميًا أو اتحادًا رياضيًا.</li><li>توقيع وختم LIORVEN هنا تصميم بصري أولي، وليس ختمًا قانونيًا مسجلًا أو توقيعًا إلكترونيًا موثقًا.</li><li>تقرير الأداء يتضمن مكانًا لتوقيع المدرب، ويجب أن يوقع المدرب فعليًا قبل التسليم الرسمي.</li><li>الإصدار والحفظ في هذه النسخة محليان؛ لا يوجد سجل إصدار مركزي أو إرسال مرفقات تلقائي حتى ربط الخادم.</li></ul></div>
  </div>;
}



function UniversalMediaUpload({ user }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [items, setItems] = useState([]);
  const imageRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const bucket = "liorven-personal-library";
  async function loadLibrary() {
    if (!supabase || !user?.id) { setNotice("المكتبة الشخصية تحتاج تسجيل الدخول وربط Supabase."); return; }
    const { data, error } = await supabase.from("user_personal_media").select("id,title,kind,mime_type,size_bytes,created_at,object_path").eq("user_id", user.id).order("created_at", {ascending:false}).limit(100);
    if (error) setNotice("تعذر تحميل المكتبة: " + error.message); else setItems(data || []);
  }
  async function upload(event, expectedKind) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    const isCorrect = expectedKind === "image" ? file.type.startsWith("image/") : file.type.startsWith("video/");
    if (!isCorrect) { setNotice(expectedKind === "image" ? "اختر ملف صورة صالحًا." : "اختر ملف فيديو صالحًا."); return; }
    if (!supabase || !user?.id) { setNotice("تم فتح مستعرض الملفات، لكن الحفظ السحابي يحتاج تسجيل الدخول وربط Supabase."); return; }
    const allowed = expectedKind === "image"
      ? ["image/jpeg","image/png","image/webp","image/gif"]
      : ["video/mp4","video/webm","video/quicktime"];
    if (!allowed.includes(file.type)) { setNotice("نوع الملف غير مدعوم. الصور: JPG/PNG/WEBP/GIF، الفيديو: MP4/WEBM/MOV."); return; }
    const limit = expectedKind === "image" ? 25 : 500;
    if (file.size > limit * 1024 * 1024) { setNotice(`حجم الملف يتجاوز الحد ${limit} ميجابايت.`); return; }
    setBusy(true); setNotice("جارٍ رفع الملف إلى مكتبتك الشخصية...");
    const safeName = file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-90) || "media";
    const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;
    const {error: storageError} = await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
    if (storageError) { setNotice("فشل الرفع: " + storageError.message); setBusy(false); return; }
    const {error: rowError} = await supabase.from("user_personal_media").insert({user_id:user.id,object_path:path,title:file.name,kind:expectedKind,mime_type:file.type,size_bytes:file.size});
    if (rowError) { await supabase.storage.from(bucket).remove([path]); setNotice("تعذر حفظ بيانات الملف: " + rowError.message); }
    else { setNotice("تم رفع الملف وحفظه في مكتبتك الشخصية."); if (libraryOpen) await loadLibrary(); }
    setBusy(false);
  }
  async function openFile(item) {
    const {data,error}=await supabase.storage.from(bucket).createSignedUrl(item.object_path,60);
    if(error){setNotice("تعذر فتح الملف: "+error.message);return;}
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }
  return <section className="universal-media-bar" aria-label="رفع الملفات الشخصية">
    <div className="universal-media-actions">
      <button className="btn secondary" type="button" disabled={busy} onClick={()=>imageRef.current?.click()}><Images size={16}/> رفع صورة</button>
      <input ref={imageRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={e=>upload(e,"image")}/>
      <button className="btn secondary" type="button" disabled={busy} onClick={()=>videoRef.current?.click()}><Video size={16}/> رفع فيديو</button>
      <input ref={videoRef} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={e=>upload(e,"video")}/>
      <button className="btn secondary small" type="button" onClick={()=>{setLibraryOpen(v=>!v);if(!libraryOpen)loadLibrary();}}><Images size={15}/> مكتبتي</button>
      {busy&&<small>جارٍ الرفع...</small>}
    </div>
    {notice&&<p className="universal-media-notice" role="status">{notice}</p>}
    {libraryOpen&&<div className="universal-media-library"><div className="panel-head"><div><b>مكتبتي الشخصية</b><p>ملفات خاصة بهذا الحساب فقط.</p></div><button className="btn secondary small" onClick={loadLibrary}>تحديث</button></div>
      {!supabase||!user?.id?<p>سجّل الدخول واربط قاعدة البيانات لاستخدام المكتبة.</p>:items.length===0?<p>لا توجد ملفات محفوظة بعد.</p>:<div className="universal-media-list">{items.map(item=><div key={item.id}><span>{item.kind==="image"?<Images size={16}/>:<Video size={16}/>}</span><b title={item.title}>{item.title}</b><small>{(item.size_bytes/1048576).toFixed(1)} MB</small><button className="btn secondary small" onClick={()=>openFile(item)}>فتح</button></div>)}</div>}
    </div>}
  </section>;
}

function PlayerMediaLibrary({ players, organizationId }) {
  const [selectedId, setSelectedId] = useState(players[0]?.id || "");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const player = players.find(p => String(p.id) === String(selectedId));
  const bucket = "liorven-player-media";

  async function refresh() {
    if (!supabase || !organizationId || !selectedId) { setItems([]); return; }
    setLoading(true); setNotice("");
    const { data, error } = await supabase.from("player_personal_media")
      .select("id,player_id,title,kind,mime_type,size_bytes,created_at,object_path,uploaded_by")
      .eq("organization_id", organizationId).eq("player_id", selectedId)
      .order("created_at", { ascending:false }).limit(100);
    if (error) { setNotice("تعذر تحميل الملفات: " + error.message); setItems([]); }
    else setItems(data || []);
    setLoading(false);
  }
  useEffect(() => { refresh(); }, [organizationId, selectedId]);

  async function uploadFile(event) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file || !player) return;
    if (!organizationId || !supabase) { setNotice("رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا."); return; }
    const allowed = ["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime","application/pdf"].includes(file.type);
    if (!allowed) { setNotice("المسموح: الصور والفيديوهات وملفات PDF فقط."); return; }
    if (file.size > 100 * 1024 * 1024) { setNotice("حجم الملف يتجاوز الحد الحالي 100 ميجابايت."); return; }
    setUploading(true); setNotice("");
    const safeName = file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-90) || "file";
    const path = `${organizationId}/${player.id}/${crypto.randomUUID()}-${safeName}`;
    const { error: storageError } = await supabase.storage.from(bucket).upload(path, file, { contentType:file.type, upsert:false });
    if (storageError) { setNotice("فشل رفع الملف: " + storageError.message); setUploading(false); return; }
    const kind = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "document";
    const { error: rowError } = await supabase.from("player_personal_media").insert({
      organization_id:organizationId, player_id:player.id, uploaded_by:(await supabase.auth.getUser()).data.user?.id,
      bucket_name:bucket, object_path:path, kind, title:file.name, mime_type:file.type, size_bytes:file.size
    });
    if (rowError) {
      await supabase.storage.from(bucket).remove([path]);
      setNotice("تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: " + rowError.message);
    } else { setNotice("تم رفع الملف بنجاح."); await refresh(); }
    setUploading(false);
  }

  async function downloadFile(item) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(item.object_path, 60);
    if (error) { setNotice("تعذر إنشاء رابط تنزيل آمن: " + error.message); return; }
    const link = document.createElement("a"); link.href = data.signedUrl; link.target = "_blank"; link.rel = "noopener noreferrer"; link.click();
  }

  async function deleteFile(item) {
    if (!window.confirm("هل تريد حذف هذا الملف نهائيًا؟")) return;
    const { error } = await supabase.from("player_personal_media").delete().eq("id", item.id).eq("organization_id", organizationId);
    if (error) { setNotice("تعذر حذف سجل الملف: " + error.message); return; }
    const removed = await supabase.storage.from(bucket).remove([item.object_path]);
    if (removed.error) setNotice("حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: " + removed.error.message);
    else setNotice("تم حذف الملف.");
    await refresh();
  }

  return <div className="media-library-page">
    <div className="page-heading"><div><div className="eyebrow">PLAYER MEDIA VAULT</div><h1>مكتبة ملفات اللاعبين</h1><p>مساحة خاصة للصور والفيديوهات والشهادات والمستندات.</p></div>
      <label className="btn primary media-upload-label"><Upload size={16}/>{uploading ? "جارٍ الرفع..." : "رفع ملف"}<input type="file" accept="image/*,video/*,application/pdf" onChange={uploadFile} disabled={uploading || !player}/></label>
    </div>
    <section className="panel">
      <div className="media-toolbar"><div><label className="field-label" htmlFor="media-player">اختر اللاعب</label><select id="media-player" className="player-select" value={selectedId} onChange={e=>setSelectedId(e.target.value)}>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="media-stats"><b>{items.length}</b><small>ملف ظاهر</small></div></div>
      {!player ? <div className="empty-state">أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.</div> : !organizationId || !supabase ? <div className="empty-state">المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.</div> : loading ? <div className="empty-state">جارٍ تحميل ملفات اللاعب...</div> : items.length === 0 ? <div className="empty-state">لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.</div> :
        <div className="media-grid">{items.map(item=><article className="media-card" key={item.id}><div className="media-type">{item.kind === "image" ? <Images/> : item.kind === "video" ? <Video/> : <FileText/>}</div><div className="media-info"><b title={item.title}>{item.title}</b><small>{item.kind === "image" ? "صورة" : item.kind === "video" ? "فيديو" : "مستند"} · {(item.size_bytes/1048576).toFixed(2)} MB</small><small>{new Date(item.created_at).toLocaleDateString("ar-EG")}</small></div><div className="media-actions"><button className="btn secondary small" onClick={()=>downloadFile(item)}><Download size={14}/> تنزيل</button><button className="delete-btn" onClick={()=>deleteFile(item)} title="حذف"><Trash2 size={15}/></button></div></article>)}</div>}
      {notice && <p className="media-notice" role="status">{notice}</p>}
    </section>
    <section className="panel media-rules"><div className="panel-head"><div><h2>قواعد المكتبة</h2><p>حماية ملفات اللاعبين وخصوصيتهم</p></div><ShieldCheck color="#159c8b"/></div><ul><li>الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.</li><li>اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.</li><li>ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.</li><li>روابط التنزيل مؤقتة لمدة دقيقة واحدة.</li><li>الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.</li></ul></section>
  </div>;
}


function PhotographersNetwork({teams=[],players=[],isOwner=false}) {
  const [photographers,setPhotographers]=useState([]);
  const [requests,setRequests]=useState([]);
  const [myPhotographer,setMyPhotographer]=useState(null);
  const [tab,setTab]=useState("requests");
  const [loading,setLoading]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [uploadingRequest,setUploadingRequest]=useState("");
  const [photographerForm,setPhotographerForm]=useState({full_name:"",contact_phone:"",city:"",work_areas:"",equipment:"",experience:""});
  const [requestForm,setRequestForm]=useState({team_name:"",sport:"كرة القدم",venue:"",city:"",match_date:"",match_time:"",service:"filming_analysis",notes:"",consent:false});
  async function load(){
    if(!supabase){setNotice("يلزم تسجيل الدخول لفتح شبكة المصورين.");return;}
    setLoading(true);
    if(isOwner){
      const [p,r]=await Promise.all([
        supabase.from("platform_photographers").select("*").order("created_at",{ascending:false}).limit(300),
        supabase.from("platform_photo_requests").select("*").order("match_date",{ascending:false}).limit(300)
      ]);
      if(p.error||r.error)setNotice("تعذر تحميل شبكة المصورين: "+(p.error?.message||r.error?.message));
      else{setPhotographers(p.data||[]);setRequests(r.data||[]);setMyPhotographer(null);setNotice("");}
    }else{
      const [p,r]=await Promise.all([supabase.rpc("get_my_photographer_profile"),supabase.rpc("get_my_photographer_requests")]);
      if(p.error||r.error)setNotice("تعذر تحميل صفحة المصور: "+(p.error?.message||r.error?.message));
      else{const profile=(p.data||[])[0]||null;setMyPhotographer(profile);setPhotographers(profile?[profile]:[]);setRequests(r.data||[]);setNotice(profile?"تم تحميل التكليفات المرتبطة بحسابك.":"لا يوجد ملف مصور مرتبط بهذا الحساب حتى الآن.");}
    }
    setLoading(false);
  }
  useEffect(()=>{load();},[isOwner]);
  async function addPhotographer(e){
    e.preventDefault();if(!isOwner||busy)return;
    setBusy(true);
    const payload={full_name:photographerForm.full_name.trim(),contact_phone:photographerForm.contact_phone.trim(),city:photographerForm.city.trim(),work_areas:photographerForm.work_areas.trim()||null,equipment:photographerForm.equipment.trim()||null,experience:photographerForm.experience.trim()||null,status:"pending"};
    const {error}=await supabase.from("platform_photographers").insert(payload);
    setBusy(false);
    if(error){setNotice("تعذر حفظ المصور: "+error.message);return;}
    setPhotographerForm({full_name:"",contact_phone:"",city:"",work_areas:"",equipment:"",experience:""});
    setNotice("تم حفظ المصور في قاعدة البيانات بانتظار مراجعة الإدارة.");setTab("directory");await load();
  }
  async function linkPhotographerAccount(row){
    const email=window.prompt("اكتب البريد الإلكتروني المؤكد لحساب LIORVEN الخاص بالمصور:");
    if(email===null)return;if(!email.trim()||!email.includes("@")){setNotice("اكتب بريدًا إلكترونيًا صحيحًا.");return;}
    setBusy(true);const {error}=await supabase.rpc("link_photographer_account_by_email",{p_photographer_id:row.id,p_email:email.trim().toLowerCase()});setBusy(false);
    setNotice(error?"تعذر ربط حساب المصور: "+error.message:"تم ربط حساب المصور.");if(!error)await load();
  }
  async function addRequest(e){
    e.preventDefault();if(!isOwner||busy)return;
    if(!requestForm.consent){setNotice("أكد مراجعة موافقات التصوير وحقوق استخدام الفيديو قبل تسجيل الطلب.");return;}
    setBusy(true);
    const payload={team_name:requestForm.team_name.trim(),sport:"كرة القدم",venue:requestForm.venue.trim(),city:requestForm.city.trim(),match_date:requestForm.match_date,match_time:requestForm.match_time||null,service:requestForm.service,notes:requestForm.notes.trim()||null,status:"new"};
    const {error}=await supabase.from("platform_photo_requests").insert(payload);
    setBusy(false);
    if(error){setNotice("تعذر تسجيل طلب التصوير: "+error.message);return;}
    setRequestForm({team_name:"",sport:"كرة القدم",venue:"",city:"",match_date:"",match_time:"",service:"filming_analysis",notes:"",consent:false});
    setNotice("تم تسجيل طلب التصوير في قاعدة البيانات.");setTab("requests");await load();
  }
  async function updatePhotographer(id,patch){
    setBusy(true);const {error}=await supabase.from("platform_photographers").update(patch).eq("id",id);setBusy(false);
    setNotice(error?"تعذر تحديث حالة المصور: "+error.message:"تم تحديث حالة المصور.");if(!error)await load();
  }
  async function updateRequest(id,patch){
    setBusy(true);const {error}=await supabase.from("platform_photo_requests").update(patch).eq("id",id);setBusy(false);
    setNotice(error?"تعذر تحديث طلب التصوير: "+error.message:"تم تحديث طلب التصوير.");if(!error)await load();
  }
  async function respondToPhotographerRequest(requestId,response){
    setBusy(true);const {error}=await supabase.rpc("respond_to_photographer_request",{p_request_id:requestId,p_response:response});setBusy(false);
    setNotice(error?"تعذر الرد على التكليف: "+error.message:(response==="accepted"?"تم قبول التكليف. يمكنك الآن رفع الفيديوهات للمباراة.":"تم الاعتذار عن التكليف."));if(!error)await load();
  }
  async function uploadDelivery(requestId,event){
    const files=Array.from(event.target.files||[]);event.target.value="";
    if(!files.length)return;
    const invalid=files.find(file=>!file.type.startsWith("video/")||!["video/mp4","video/webm","video/quicktime"].includes(file.type));
    if(invalid){setNotice("الصيغ المسموحة حاليًا MP4 وWebM وMOV.");return;}
    if(files.some(file=>file.size>500*1024*1024)){setNotice("حجم الملف الواحد يتجاوز الحد التشغيلي المؤقت 500 ميجابايت.");return;}
    setUploadingRequest(requestId);setNotice("");
    const existing=requests.find(x=>x.id===requestId)?.delivery_files||[];
    const uploaded=[];
    for(const file of files){
      const safeName=file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-100);
      const path=`photographers/${requestId}/${Date.now()}-${safeName}`;
      const {error}=await supabase.storage.from("liorven-media").upload(path,file,{contentType:file.type,upsert:false});
      if(error){setNotice("تعذر رفع الملف "+file.name+": "+error.message);setUploadingRequest("");return;}
      uploaded.push({path,name:file.name,size:file.size,content_type:file.type,uploaded_at:new Date().toISOString()});
    }
    const result=await supabase.rpc("attach_photographer_delivery_files",{p_request_id:requestId,p_files:uploaded});
    setUploadingRequest("");
    const error=result.error;
    setNotice(error?"تم رفع الملفات لكن تعذر تحديث سجل التسليم: "+error.message:"تم رفع الفيديوهات فعليًا إلى التخزين الخاص وتسجيل التسليم.");
    if(!error)await load();
  }
  async function openDeliveryFile(file){
    const {data,error}=await supabase.storage.from("liorven-media").createSignedUrl(file.path,300);
    if(error){setNotice("تعذر فتح الفيديو: "+error.message);return;}
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }
  const statusLabel={pending:"بانتظار المراجعة",approved:"مصور معتمد",paused:"موقوف مؤقتًا"};
  const requestStatus={new:"طلب جديد",review:"قيد المراجعة",assigned:"تم ترشيح مصور",confirmed:"تم تأكيد التكليف",filming:"جاري التصوير",delivered:"تم تسليم الفيديو",cancelled:"ملغي"};
  const serviceLabel={filming:"تصوير المباراة كاملة",filming_analysis:"تصوير وتحليل أداء",player_reels:"فيديوهات للاعبين",all:"تصوير وتحليل وفيديوهات"};
  const approved=photographers.filter(x=>x.status==="approved");
  if(!isOwner)return <div className="photographers-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PHOTOGRAPHER PORTAL</div><h1>صفحة المصور</h1><p>متابعة التكليفات وقبولها ورفع ملفات التصوير الخاصة.</p></div><button className="btn secondary" onClick={load} disabled={loading}><RefreshCw size={16}/>تحديث</button></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {loading?<div className="panel empty-state">جارٍ تحميل صفحة المصور...</div>:!myPhotographer?<div className="panel empty-state">لا يوجد ملف مصور مرتبط بحسابك. يجب أن تعتمد إدارة LIORVEN ملفك وتربطه بحسابك أولًا.</div>:<><section className="panel"><h2>{myPhotographer.full_name}</h2><p>{myPhotographer.city} · {statusLabel[myPhotographer.status]||myPhotographer.status}</p>{myPhotographer.status!=="approved"&&<p>لن تظهر لك تكليفات حتى تعتمد الإدارة ملفك.</p>}</section>
    <section className="panel"><h2>التكليفات المسندة إليك</h2>{requests.length===0?<div className="empty-state">لا توجد تكليفات مسندة حاليًا.</div>:requests.map(r=><article className="photo-request" key={r.id}><div className="photo-request-top"><div><b>{r.team_name}</b><small>{r.city} · {r.venue}</small><small>{r.match_date}{r.match_time?" · "+r.match_time:""}</small></div><span className="photo-request-status">{requestStatus[r.status]||r.status}</span></div><p>{serviceLabel[r.service]||r.service}</p>{r.notes&&<p>{r.notes}</p>}{r.status==="assigned"&&!r.photographer_response&&<div className="support-actions"><button className="btn primary small" disabled={busy} onClick={()=>respondToPhotographerRequest(r.id,"accepted")}>قبول التكليف</button><button className="btn secondary small" disabled={busy} onClick={()=>respondToPhotographerRequest(r.id,"declined")}>اعتذار</button></div>}{r.photographer_response==="accepted"&&["confirmed","filming"].includes(r.status)&&<label className="photo-wide">رفع فيديوهات المباراة<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple disabled={uploadingRequest===r.id} onChange={e=>uploadDelivery(r.id,e)}/></label>}{uploadingRequest===r.id&&<p>جارٍ رفع الفيديوهات...</p>}{(r.delivery_files||[]).map(file=><div className="document-actions" key={file.path}><span>{file.name}</span><button className="btn secondary small" onClick={()=>openDeliveryFile(file)}>فتح الملف الخاص</button></div>)}</article>)}</section></>}
  </div>;
  return <div className="photographers-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PHOTOGRAPHERS NETWORK</div><h1>شبكة المصورين الرياضيين</h1><p>إدارة ملفات المصورين وطلبات التصوير ورفع الفيديوهات إلى مساحة تخزين خاصة.</p></div><button className="btn secondary" onClick={load} disabled={loading||busy}><RefreshCw size={16}/>تحديث</button></div>
    <section className="photo-network-stats"><div className="panel"><Camera/><b>{photographers.length}</b><small>مصور مسجل</small></div><div className="panel"><ShieldCheck/><b>{approved.length}</b><small>مصور معتمد</small></div><div className="panel"><CalendarCheck/><b>{requests.length}</b><small>طلب تصوير</small></div></section>
    <div className="photo-tabs"><button className={tab==="requests"?"active":""} onClick={()=>setTab("requests")}>طلبات التصوير</button><button className={tab==="directory"?"active":""} onClick={()=>setTab("directory")}>دليل المصورين</button><button className={tab==="add"?"active":""} onClick={()=>setTab("add")}>إضافة مصور</button><button className={tab==="newrequest"?"active":""} onClick={()=>setTab("newrequest")}>طلب تصوير جديد</button></div>
    {notice&&<p className="photo-network-notice" role="status">{notice}</p>}
    {loading?<section className="panel empty-state">جارٍ تحميل بيانات الشبكة...</section>:null}
    {tab==="add"&&<form className="panel photo-form" onSubmit={addPhotographer}><div className="panel-head"><div><h2>تسجيل مصور</h2><p>يبدأ كل مصور بانتظار المراجعة ولا يُعتمد تلقائيًا.</p></div><Camera/></div><div className="photo-form-grid">
      <label>اسم المصور *<input required maxLength="120" value={photographerForm.full_name} onChange={e=>setPhotographerForm({...photographerForm,full_name:e.target.value})}/></label>
      <label>رقم التواصل *<input required maxLength="40" value={photographerForm.contact_phone} onChange={e=>setPhotographerForm({...photographerForm,contact_phone:e.target.value})}/></label>
      <label>المحافظة *<input required maxLength="100" value={photographerForm.city} onChange={e=>setPhotographerForm({...photographerForm,city:e.target.value})}/></label>
      <label>مناطق العمل<input maxLength="300" value={photographerForm.work_areas} onChange={e=>setPhotographerForm({...photographerForm,work_areas:e.target.value})}/></label>
      <label>المعدات والكاميرات<input maxLength="500" value={photographerForm.equipment} onChange={e=>setPhotographerForm({...photographerForm,equipment:e.target.value})}/></label>
      <label>الخبرة<input maxLength="300" value={photographerForm.experience} onChange={e=>setPhotographerForm({...photographerForm,experience:e.target.value})}/></label>
    </div><button className="btn primary" disabled={busy}>حفظ المصور للمراجعة</button></form>}
    {tab==="newrequest"&&<form className="panel photo-form" onSubmit={addRequest}><div className="panel-head"><div><h2>طلب تصوير مباراة</h2><p>لا يُسند الطلب إلا إلى مصور معتمد.</p></div><CalendarCheck/></div><div className="photo-form-grid">
      <label>اسم الفريق / الأكاديمية *<input required maxLength="160" value={requestForm.team_name} onChange={e=>setRequestForm({...requestForm,team_name:e.target.value})}/></label>
      <label>اللعبة<input value="كرة القدم" readOnly/></label>
      <label>المحافظة *<input required maxLength="100" value={requestForm.city} onChange={e=>setRequestForm({...requestForm,city:e.target.value})}/></label>
      <label>الملعب / العنوان *<input required maxLength="200" value={requestForm.venue} onChange={e=>setRequestForm({...requestForm,venue:e.target.value})}/></label>
      <label>تاريخ المباراة *<input type="date" required value={requestForm.match_date} onChange={e=>setRequestForm({...requestForm,match_date:e.target.value})}/></label>
      <label>موعد المباراة<input type="time" value={requestForm.match_time} onChange={e=>setRequestForm({...requestForm,match_time:e.target.value})}/></label>
      <label>الخدمة المطلوبة<select value={requestForm.service} onChange={e=>setRequestForm({...requestForm,service:e.target.value})}><option value="filming">تصوير المباراة كاملة</option><option value="filming_analysis">تصوير وتحليل أداء</option><option value="player_reels">فيديوهات للاعبين</option><option value="all">تصوير وتحليل وفيديوهات</option></select></label>
      <label className="photo-wide">ملاحظات<textarea rows="2" maxLength="1500" value={requestForm.notes} onChange={e=>setRequestForm({...requestForm,notes:e.target.value})}/></label>
    </div><label className="check-row"><input type="checkbox" checked={requestForm.consent} onChange={e=>setRequestForm({...requestForm,consent:e.target.checked})}/> أؤكد مراجعة موافقات الفريق واللاعبين وأولياء الأمور عند الحاجة وحقوق التصوير واستخدام التسجيل.</label><button className="btn primary" disabled={busy}>تسجيل طلب التصوير</button></form>}
    {tab==="directory"&&<section className="panel"><div className="panel-head"><div><h2>دليل المصورين</h2><p>البيانات الإدارية لا تظهر خارج إدارة المنصة.</p></div><Users/></div>{photographers.length===0?<div className="empty-state">لا يوجد مصورون مسجلون.</div>:<div className="photographer-cards">{photographers.map(p=><article className="photographer-card" key={p.id}><div className="photographer-avatar"><Camera/></div><div className="photographer-details"><b>{p.full_name}</b><small><MapPin size={12}/> {p.city} {p.work_areas?"· "+p.work_areas:""}</small><small>التواصل الإداري: {p.contact_phone}</small><small>المعدات: {p.equipment||"لم تحدد"} · الخبرة: {p.experience||"لم تحدد"}</small></div><div className="photographer-controls"><span className={`photo-approval ${p.status}`}>{statusLabel[p.status]}</span><button className="btn secondary small" disabled={busy||Boolean(p.user_id)} onClick={()=>linkPhotographerAccount(p)}>{p.user_id?"الحساب مرتبط":"ربط حساب المصور"}</button><select value={p.status} disabled={busy} onChange={e=>updatePhotographer(p.id,{status:e.target.value})}><option value="pending">بانتظار المراجعة</option><option value="approved">اعتماد المصور</option><option value="paused">إيقاف مؤقت</option></select></div></article>)}</div>}</section>}
    {tab==="requests"&&<section className="panel"><div className="panel-head"><div><h2>طلبات تصوير المباريات</h2><p>التكليف والمتابعة والتسليم الفعلي للملفات.</p></div><Video/></div>{requests.length===0?<div className="empty-state">لا توجد طلبات تصوير مسجلة.</div>:<div className="photo-request-list">{requests.map(r=><article className="photo-request" key={r.id}><div className="photo-request-top"><div><b>{r.team_name}</b><small>كرة القدم · {r.city} · {r.venue}</small><small>{r.match_date}{r.match_time?" · "+r.match_time:""} · {r.id.slice(0,8)}</small></div><span className="photo-request-status">{requestStatus[r.status]||r.status}</span></div><p>{serviceLabel[r.service]||r.service}</p>{r.notes&&<small>{r.notes}</small>}<div className="photo-request-controls"><label>المصور<select value={r.assigned_photographer_id||""} disabled={busy} onChange={e=>updateRequest(r.id,{assigned_photographer_id:e.target.value||null,status:e.target.value?"assigned":"review"})}><option value="">لم يتم التعيين</option>{approved.map(p=><option key={p.id} value={p.id}>{p.full_name} · {p.city}</option>)}</select></label><label>حالة الطلب<select value={r.status} disabled={busy} onChange={e=>updateRequest(r.id,{status:e.target.value})}>{Object.entries(requestStatus).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div><small>المصور المكلف: {photographers.find(p=>p.id===r.assigned_photographer_id)?.full_name||"لم يتم التعيين"}</small><div className="photo-form-grid"><label className="photo-wide">رفع فيديوهات التسليم إلى التخزين الخاص<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple disabled={uploadingRequest===r.id} onChange={e=>uploadDelivery(r.id,e)}/></label></div>{uploadingRequest===r.id&&<p>جارٍ رفع الفيديوهات...</p>}{(r.delivery_files||[]).map((file,i)=><div className="document-actions" key={file.path}><span>{file.name} · {(file.size/1048576).toFixed(1)} MB</span><button className="btn secondary small" onClick={()=>openDeliveryFile(file)}>فتح الملف الخاص</button></div>)}<label>مراجعة المدير<select value={r.admin_delivery_review||"pending"} disabled={busy} onChange={e=>updateRequest(r.id,{admin_delivery_review:e.target.value})}><option value="pending">بانتظار المراجعة</option><option value="accepted">تمت المراجعة</option><option value="rejected">مرفوض — طلب إعادة التسليم</option></select></label></article>)}</div>}</section>}
    <section className="panel photo-network-rules"><h2>سياسة العمل وحماية الحقوق</h2><ul><li>لا يُعتمد المصور تلقائيًا؛ الإدارة تراجع بياناته قبل الاعتماد.</li><li>لا يجوز نشر الفيديوهات أو إعادة استخدامها دون إذن مكتوب وصلاحية واضحة.</li><li>يجب توثيق موافقات الفريق واللاعبين والقاصرين عند الحاجة.</li><li>الفيديوهات المرفوعة تحفظ في مساحة خاصة ولا تُنشر تلقائيًا.</li><li>تحليل الفيديو وإنتاج المقاطع النهائية لا يتم تلقائيًا حتى توصيل خدمة التحليل والمونتاج.</li></ul></section>
  </div>;
}
function HighlightReels({ players }) {
  const [selectedPlayer, setSelectedPlayer] = useState(String(players[0]?.id || ""));
  const [taskType, setTaskType] = useState("performance");
  const [language, setLanguage] = useState("both");
  const [notes, setNotes] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [activeFile, setActiveFile] = useState("");
  const [jobs, setJobs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("liorven-manager-video-jobs") || "[]"); } catch { return []; }
  });
  const [notice, setNotice] = useState("");
  const player = players.find(p => String(p.id) === selectedPlayer);
  const active = selectedFiles.find(x => x.id === activeFile) || selectedFiles[0];
  const saveJobs = next => { setJobs(next); localStorage.setItem("liorven-manager-video-jobs", JSON.stringify(next)); };


  function pickVideos(event) {
    const incoming = Array.from(event.target.files || []).filter(file => file.type.startsWith("video/"));
    event.target.value = "";
    if (!incoming.length) { setNotice("اختر ملفات فيديو مدعومة من جهازك."); return; }
    const mapped = incoming.map(file => ({ id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`, file, name: file.name, size: file.size, url: URL.createObjectURL(file) }));
    setSelectedFiles(old => [...old, ...mapped]);
    setActiveFile(mapped[0].id);
    setNotice(`تم فتح ${incoming.length} فيديو من جهازك. الملفات لم تُرفع إلى LIORVEN أو إلى خادم خارجي.`);
  }

  function removeFile(id) {
    const item = selectedFiles.find(x => x.id === id);
    if (item) URL.revokeObjectURL(item.url);
    const next = selectedFiles.filter(x => x.id !== id);
    setSelectedFiles(next);
    if (activeFile === id) setActiveFile(next[0]?.id || "");
  }

  function createJob() {
    if (!player || !selectedFiles.length) { setNotice("اختر اللاعب وأضف فيديو مباراة واحدًا على الأقل من جهازك."); return; }
    const job = {
      id: `LVR-${Date.now().toString(36).toUpperCase()}`,
      playerId: player.id,
      playerName: player.name,
      taskType,
      language,
      files: selectedFiles.map(x => ({ name: x.name, size: x.size })),
      notes: notes.trim(),
      status: "local_review",
      createdAt: new Date().toISOString()
    };
    saveJobs([job, ...jobs]);
    setNotice("تم إنشاء بطاقة عمل محلية للمدير. لم يبدأ تحليل AI تلقائيًا؛ محرك المعالجة غير متصل بعد.");
    setNotes("");
  }

  function updateJob(id, status) {
    saveJobs(jobs.map(job => job.id === id ? { ...job, status, updatedAt: new Date().toISOString() } : job));
  }

  const jobLabels = { local_review: "بانتظار مراجعة المدير", ready_for_ai: "جاهز للربط بمحرك AI", in_progress: "قيد المعالجة (يدويًا/خارجيًا)", needs_review: "يحتاج مراجعة", approved: "معتمد من المدير", delivered: "تم التسليم" };
  return <div className="highlight-page manager-video-workbench">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PRIVATE VIDEO WORKBENCH</div><h1>مركز المدير للفيديو والتحليل</h1><p>استقبل الفيديو على هاتفك بشكل خاص، أو انقله إلى الكمبيوتر، ثم جهّز تحليل الأداء أو فيديو السيرة الرياضية.</p></div><span className="local-tag">مساحة عمل المدير</span></div>

    <section className="panel highlight-intro"><div className="highlight-icon"><Video size={25}/></div><div><h2>الفيديو يظل تحت سيطرتك</h2><p>يمكنك اختيار فيديو محفوظ على الجهاز الذي تعمل منه. الاختيار الحالي محلي داخل جلسة المتصفح ولا يرفع الملف إلى مكتبة اللاعبين أو إلى خادم.</p></div></section>

    <section className="panel"><div className="panel-head"><div><h2>1. استيراد فيديو من جهاز المدير</h2><p>افتح فيديو وصل إليك على الهاتف أو نُقل إلى الكمبيوتر.</p></div><span className="step-pill">ملفات خاصة</span></div>
      <div className="highlight-form">
        <div><label>ملف اللاعب</label><select value={selectedPlayer} onChange={e=>setSelectedPlayer(e.target.value)}>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div><label>نوع المهمة</label><select value={taskType} onChange={e=>setTaskType(e.target.value)}><option value="performance">تحليل الأداء الرياضي</option><option value="highlight_reel">فيديو السيرة الرياضية للأندية (CD/DVD)</option><option value="both">تحليل الأداء + فيديو السيرة الرياضية</option></select></div>
        <div><label>لغة المخرجات</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option value="both">العربية والإنجليزية</option><option value="ar">العربية</option><option value="en">الإنجليزية</option></select></div>
        <div className="wide"><label>ملاحظات المدير</label><textarea rows="2" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="مثال: رقم القميص 10، التركيز على التمرير والتحرك بدون كرة والتسديد."/></div>
        <div className="wide"><label className="btn primary media-upload-label"><Upload size={16}/> اختيار فيديوهات من الهاتف أو الكمبيوتر<input type="file" accept="video/*,.mp4,.mov,.m4v,.webm" multiple onChange={pickVideos}/></label></div>
      </div>
      {selectedFiles.length > 0 && <div className="manager-file-list">{selectedFiles.map(file=><div className={`manager-file-row ${activeFile===file.id?"is-active":""}`} key={file.id}><button className="text-link manager-file-name" onClick={()=>setActiveFile(file.id)}><Video size={16}/><span>{file.name}</span></button><small>{(file.size/1048576).toFixed(1)} MB</small><button className="delete-btn" onClick={()=>removeFile(file.id)} title="إزالة من قائمة العمل"><Trash2 size={15}/></button></div>)}</div>}
      {active && <div className="manager-video-preview"><video controls playsInline src={active.url}/><div><b>{active.name}</b><small>معاينة محلية على جهاز المدير</small></div></div>}
      <div className="document-actions"><button className="btn primary" onClick={createJob} disabled={!players.length || !selectedFiles.length}><ClipboardList size={16}/> إنشاء بطاقة عمل للاعب</button></div>
      {notice && <p className="highlight-notice" role="status">{notice}</p>}
    </section>

    <section className="panel"><div className="panel-head"><div><h2>2. العمل من الهاتف أو الكمبيوتر</h2><p>نفس المسار متاح على الأجهزة المختلفة.</p></div></div><div className="highlight-steps">
      <div className="highlight-step"><b>01</b><div><strong>على الهاتف</strong><small>استقبل الفيديو في محادثة خاصة، واحفظه على هاتفك ثم افتح LIORVEN واختره من الملفات.</small></div></div>
      <div className="highlight-step"><b>02</b><div><strong>النقل للكمبيوتر</strong><small>انقل الملف بكابل USB أو Quick Share أو وسيلة خاصة موثوقة، ثم اختر النسخة الموجودة على الكمبيوتر.</small></div></div>
      <div className="highlight-step"><b>03</b><div><strong>إنتاج النتيجة</strong><small>حدد نوع المهمة، جهّز ملاحظاتك، ثم راجع واعتمد التقرير أو فيديو اللاعب قبل التسليم.</small></div></div>
    </div></section>

    <section className="panel"><div className="panel-head"><div><h2>3. بطاقات عمل الفيديو</h2><p>سجل محلي على الجهاز الحالي؛ لا تتم مزامنته بين الهاتف والكمبيوتر تلقائيًا في هذه النسخة.</p></div></div>
      {jobs.length ? <div className="highlight-requests">{jobs.map(job=><article className="highlight-request" key={job.id}><div className="highlight-request-head"><div><b>{job.playerName}</b><small dir="ltr">{job.id} · {new Date(job.createdAt).toLocaleDateString("ar-EG")}</small></div><span className={`highlight-status ${job.status}`}>{jobLabels[job.status] || job.status}</span></div><p>{job.taskType === "performance" ? "تحليل الأداء" : job.taskType === "highlight_reel" ? "فيديو السيرة الرياضية CD/DVD" : "تحليل الأداء + فيديو السيرة الرياضية"} · {job.files.length} فيديو</p><small>{job.files.map(x=>x.name).join(" · ")}</small><div className="highlight-admin-actions"><label>حالة العمل</label><select value={job.status} onChange={e=>updateJob(job.id,e.target.value)}>{Object.entries(jobLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div></article>)}</div> : <div className="empty-state">لم تنشئ بطاقات عمل بعد. اختر فيديو من جهازك وابدأ أول مهمة.</div>}
    </section>

    <section className="panel highlight-rules"><div className="panel-head"><div><h2>الخصوصية وحدود التشغيل</h2><p>ضوابط مركز المدير</p></div><ShieldCheck color="#159c8b"/></div><ul><li>الفيديو المختار يُفتح محليًا في المتصفح ولا يُرفع تلقائيًا إلى المنصة.</li><li>قائمة الفيديوهات ومعاينتها متاحة خلال جلسة العمل الحالية فقط؛ لا تغلق الصفحة قبل إنهاء العمل.</li><li>بطاقات العمل تحفظ بيانات وصفية محليًا على الجهاز الحالي فقط، ولا تنقل ملفات الفيديو بين الأجهزة.</li><li>لم يتم توصيل محرك ذكاء اصطناعي أو خدمة مونتاج أو تخزين سحابي لهذا المسار بعد.</li><li>قبل استخدام أي خدمة AI خارجية، يجب الحصول على الموافقات المناسبة والتحقق من حقوق تصوير المباراة وخصوصية اللاعبين.</li></ul></section>
  </div>;
}


function CommercialNetwork({ isOwner = false }) {
  const [profiles,setProfiles] = useState([]);
  const [contracts,setContracts] = useState([]);
  const [videos,setVideos] = useState([]);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [tab,setTab] = useState("directory");
  const [profileDraft,setProfileDraft] = useState({business_type:"fitness",name:"",description:"",city:"",address:"",contact_phone:"",website_url:"",logo_url:"",cover_url:""});
  const [contractDraft,setContractDraft] = useState({profile_id:"",amount:"",starts_on:new Date().toISOString().slice(0,10),ends_on:""});
  const [videoDraft,setVideoDraft] = useState({profile_id:"",title:"",caption:"",video_url:"",duration_seconds:"",extra_fee:""});
  const [filter,setFilter] = useState("all");
  async function load(){
    if(!supabase){setNotice("يلزم إعداد Supabase وتطبيق Migration 065 لعرض شبكة الفيتنس والمحلات.");setLoading(false);return;}
    setLoading(true);
    try{
      if(isOwner){ await supabase.rpc("process_platform_commercial_lifecycle"); }
      const [{data:p,error:pe},{data:c,error:ce},{data:v,error:ve}]=await Promise.all([
        supabase.from("platform_commercial_profiles").select(isOwner?"*":"id,business_type,name,description,city,address,contact_phone,website_url,logo_url,cover_url,status,last_ad_activity_at,hidden_at").order("created_at",{ascending:false}),
        isOwner ? supabase.from("platform_commercial_contracts").select("*").order("created_at",{ascending:false}) : Promise.resolve({data:[],error:null}),
        isOwner ? supabase.from("platform_commercial_videos").select("*").order("created_at",{ascending:false}).limit(100) : supabase.from("platform_commercial_videos").select("id,profile_id,title,caption,video_url,duration_seconds,created_at").eq("status","approved").order("created_at",{ascending:false}).limit(100)
      ]);
      if(pe)throw pe;if(ce)throw ce;if(ve)throw ve;
      setProfiles(p||[]);setContracts(c||[]);setVideos(v||[]);setNotice("");
    }catch(err){setNotice("تعذر تحميل الشبكة: "+(err.message||"خطأ غير معروف")+". تأكد من تطبيق Migration 065.");}
    setLoading(false);
  }
  useEffect(()=>{load();},[isOwner]);
  async function addProfile(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      const payload={...profileDraft,name:profileDraft.name.trim(),description:profileDraft.description.trim(),city:profileDraft.city.trim(),address:profileDraft.address.trim()||null,contact_phone:profileDraft.contact_phone.trim()||null,website_url:profileDraft.website_url.trim()||null,logo_url:profileDraft.logo_url.trim()||null,cover_url:profileDraft.cover_url.trim()||null,status:"pending"};
      for(const field of ["website_url","logo_url","cover_url"]){if(payload[field]&&!/^https:\/\//i.test(payload[field]))throw new Error("الروابط يجب أن تبدأ بـ https://");}
      const {error}=await supabase.from("platform_commercial_profiles").insert(payload);if(error)throw error;
      setProfileDraft({business_type:"fitness",name:"",description:"",city:"",address:"",contact_phone:"",website_url:"",logo_url:"",cover_url:""});await load();setNotice("تم تسجيل الصفحة للمراجعة. الصفحة التعريفية مجانية وتظهر بعد الاعتماد.");
    }catch(err){setNotice("تعذر إضافة الصفحة: "+(err.message||"خطأ"));}finally{setBusy(false);}
  }
  async function addContract(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      if(!contractDraft.profile_id||!contractDraft.amount||!contractDraft.ends_on)throw new Error("أكمل المركز/المحل والمبلغ وتاريخ النهاية.");
      if(Number(contractDraft.amount)<=0)throw new Error("قيمة العقد يجب أن تكون أكبر من صفر.");
      if(new Date(contractDraft.ends_on)<new Date(contractDraft.starts_on))throw new Error("تاريخ النهاية يجب أن يكون بعد البداية.");
      const {error}=await supabase.from("platform_commercial_contracts").insert({profile_id:contractDraft.profile_id,amount:Number(contractDraft.amount),starts_on:contractDraft.starts_on,ends_on:contractDraft.ends_on,status:"paid"});if(error)throw error;
      setContractDraft({profile_id:"",amount:"",starts_on:new Date().toISOString().slice(0,10),ends_on:""});await load();setNotice("تم تسجيل العقد المدفوع وتحديث نشاط الصفحة.");
    }catch(err){setNotice("تعذر تسجيل العقد: "+(err.message||"خطأ"));}finally{setBusy(false);}
  }
  async function addVideo(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      if(!/^https:\/\//i.test(videoDraft.video_url))throw new Error("رابط الفيديو يجب أن يبدأ بـ https://");
      const duration=Number(videoDraft.duration_seconds);if(!Number.isInteger(duration)||duration<1||duration>120)throw new Error("مدة الفيديو يجب أن تكون من ثانية إلى 120 ثانية كحد أقصى.");
      const {error}=await supabase.from("platform_commercial_videos").insert({profile_id:videoDraft.profile_id,title:videoDraft.title.trim(),caption:videoDraft.caption.trim()||null,video_url:videoDraft.video_url.trim(),duration_seconds:duration,extra_fee:videoDraft.extra_fee?Number(videoDraft.extra_fee):0,status:"pending"});if(error)throw error;
      setVideoDraft({profile_id:"",title:"",caption:"",video_url:"",duration_seconds:"",extra_fee:""});await load();setNotice("تم تسجيل الفيديو للمراجعة. إذا تجاوز الفيديوهين الأسبوعيين فسيُسجل كترويج إضافي وفق قيمة الفيديو.");
    }catch(err){setNotice("تعذر تسجيل الفيديو: "+(err.message||"خطأ"));}finally{setBusy(false);}
  }
  async function updateProfile(profile,patch){setBusy(true);const nextPatch=patch.status==="approved"?{...patch,hidden_at:null}:patch;const {error}=await supabase.from("platform_commercial_profiles").update(nextPatch).eq("id",profile.id);await load();setNotice(error?"تعذر تحديث الصفحة: "+error.message:"تم تحديث الصفحة.");setBusy(false);}
  async function updateVideo(video,patch){setBusy(true);const {error}=await supabase.from("platform_commercial_videos").update(patch).eq("id",video.id);await load();setNotice(error?"تعذر تحديث الفيديو: "+error.message:"تم تحديث حالة الفيديو.");setBusy(false);}
  const ownerProfiles=profiles;
  const publicProfiles=profiles.filter(p=>p.status==="approved" && !p.hidden_at);
  const shownProfiles=(isOwner?ownerProfiles:publicProfiles).filter(p=>filter==="all"||p.business_type===filter);
  const profileName=id=>profiles.find(p=>p.id===id)?.name||"صفحة غير معروفة";
  const mondayStart=()=>{const d=new Date();const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);d.setHours(0,0,0,0);return d;};
  const weekCount=id=>videos.filter(v=>v.profile_id===id&&new Date(v.created_at)>=mondayStart()&&v.status!=="rejected").length;
  const overdue=profiles.filter(p=>p.last_ad_activity_at&&Date.now()-new Date(p.last_ad_activity_at).getTime()>=20*86400000&&Date.now()-new Date(p.last_ad_activity_at).getTime()<30*86400000);
  return <div className="commercial-network-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · COMMERCIAL NETWORK</div><h1>شبكة الفيتنس والمحلات الرياضية</h1><p>صفحات تعريفية ومحتوى إعلاني لمراكز اللياقة والمحلات الرياضية، دون متجر إلكتروني أو عمولات مبيعات.</p></div>{isOwner&&<button className="btn secondary" onClick={load} disabled={busy}>تحديث البيانات</button>}</div>
    <div className="commercial-policy"><b>سياسة الإعلان الموحدة</b><p>صفحة تعريف أساسية مجانية؛ الظهور التسويقي بعقد مدفوع؛ فيديوهان أسبوعيًا ضمن العقد، بحد أقصى دقيقتين لكل فيديو؛ الفيديو الزائد ترويج إضافي بموافقة مسبقة ومقابل مستقل. لا متجر إلكتروني ولا عمولات على المبيعات.</p></div>
    <div className="commercial-tabs"><button className={tab==="directory"?"active":""} onClick={()=>setTab("directory")}>دليل الصفحات</button>{isOwner&&<><button className={tab==="profiles"?"active":""} onClick={()=>setTab("profiles")}>إدارة الصفحات</button><button className={tab==="contracts"?"active":""} onClick={()=>setTab("contracts")}>العقود الإعلانية</button><button className={tab==="videos"?"active":""} onClick={()=>setTab("videos")}>الفيديوهات</button></>}</div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {isOwner&&overdue.length>0&&<div className="commercial-warning"><b>تنبيه متابعة اليوم العشرين</b><p>{overdue.length} صفحة اقتربت من إكمال 30 يومًا دون تجديد نشاط إعلاني. تواصل مع أصحابها قبل إخفائها.</p>{overdue.map(p=><div className="commercial-warning-row" key={p.id}><span>{p.name} — آخر نشاط إعلاني: {new Date(p.last_ad_activity_at).toLocaleDateString("ar-EG")}</span><button className="btn secondary small" onClick={()=>{const msg=`تنبيه من LIORVEN: مرّ 20 يومًا دون تجديد النشاط الإعلاني لصفحتكم. يرجى التواصل لتجديد الاتفاق قبل إخفاء الصفحة من شبكة LIORVEN في اليوم 30.`;navigator.clipboard?.writeText(msg).then(()=>setNotice("تم نسخ رسالة التحذير لإرسالها للمركز أو المحل." )).catch(()=>setNotice(msg));}}>نسخ رسالة التحذير</button></div>)}</div>}
    {tab==="directory"&&<><div className="commercial-filters"><button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>الكل</button><button className={filter==="fitness"?"active":""} onClick={()=>setFilter("fitness")}>مراكز الفيتنس</button><button className={filter==="shop"?"active":""} onClick={()=>setFilter("shop")}>المحلات الرياضية</button></div>{loading?<div className="empty-state">جارٍ تحميل الصفحات...</div>:shownProfiles.length?<div className="commercial-grid">{shownProfiles.map(p=><article className="commercial-card" key={p.id}>{p.cover_url&&<img className="commercial-cover" src={p.cover_url} alt="" loading="lazy"/>}<div className="commercial-card-body"><span className="commercial-type">{p.business_type==="fitness"?"مركز لياقة بدنية":"محل مستلزمات رياضية"}</span><h3>{p.name}</h3><p>{p.description||"لا يوجد وصف متاح."}</p><small>{p.city}{p.address?" · "+p.address:""}</small>{p.logo_url&&<img className="commercial-logo" src={p.logo_url} alt={"شعار "+p.name}/>}{p.contact_phone&&<a href={`tel:${p.contact_phone}`}>اتصال بالمركز</a>}{p.website_url&&<a href={p.website_url} target="_blank" rel="noreferrer">الموقع الإلكتروني</a>}<div className="commercial-videos">{videos.filter(v=>v.profile_id===p.id).map(v=><div key={v.id}><b>{v.title}</b><span>{v.duration_seconds} ثانية</span><a href={v.video_url} target="_blank" rel="noreferrer">مشاهدة الفيديو</a></div>)}</div></div></article>)}</div>:<div className="empty-state">لا توجد صفحات معتمدة في هذا القسم حتى الآن.</div>}</>}
    {isOwner&&tab==="profiles"&&<><section className="panel"><div className="panel-head"><div><h2>إضافة صفحة مركز أو محل</h2><p>الصفحة التعريفية مجانية وتظهر بعد اعتمادها؛ نشر الفيديوهات والظهور الإعلاني يتطلبان عقدًا مدفوعًا.</p></div></div><form className="commercial-form" onSubmit={addProfile}><label>نوع النشاط<select value={profileDraft.business_type} onChange={e=>setProfileDraft({...profileDraft,business_type:e.target.value})}><option value="fitness">مركز فيتنس / لياقة بدنية</option><option value="shop">محل أدوات وملابس رياضية</option></select></label><label>اسم المركز أو المحل<input required maxLength="140" value={profileDraft.name} onChange={e=>setProfileDraft({...profileDraft,name:e.target.value})}/></label><label>المحافظة / المدينة<input required maxLength="100" value={profileDraft.city} onChange={e=>setProfileDraft({...profileDraft,city:e.target.value})}/></label><label>العنوان (اختياري)<input value={profileDraft.address} onChange={e=>setProfileDraft({...profileDraft,address:e.target.value})}/></label><label>رقم التواصل المنشور (اختياري)<input value={profileDraft.contact_phone} onChange={e=>setProfileDraft({...profileDraft,contact_phone:e.target.value})}/></label><label>الموقع الإلكتروني (اختياري)<input value={profileDraft.website_url} onChange={e=>setProfileDraft({...profileDraft,website_url:e.target.value})}/></label><label className="full-width">نبذة عن النشاط<textarea maxLength="1200" value={profileDraft.description} onChange={e=>setProfileDraft({...profileDraft,description:e.target.value})}/></label><label>رابط الشعار (اختياري)<input value={profileDraft.logo_url} onChange={e=>setProfileDraft({...profileDraft,logo_url:e.target.value})}/></label><label>رابط صورة الغلاف (اختياري)<input value={profileDraft.cover_url} onChange={e=>setProfileDraft({...profileDraft,cover_url:e.target.value})}/></label><button className="btn primary" disabled={busy}>إضافة الصفحة للمراجعة</button></form></section><section className="panel"><h2>الصفحات المسجلة</h2>{profiles.map(p=><div className="commercial-admin-row" key={p.id}><div><b>{p.name}</b><small>{p.business_type==="fitness"?"فيتنس":"محل رياضي"} · {p.city} · {p.hidden_at?"مخفية تلقائيًا بعد 30 يومًا":p.status}</small></div><div>{p.status!=="approved"&&<button className="btn primary small" disabled={busy} onClick={()=>updateProfile(p,{status:"approved"})}>اعتماد الصفحة</button>}<button className="btn secondary small" disabled={busy} onClick={()=>updateProfile(p,{status:"suspended"})}>إيقاف الصفحة</button></div></div>)}</section></>}
    {isOwner&&tab==="contracts"&&<><section className="panel"><div className="panel-head"><div><h2>تسجيل عقد إعلاني مدفوع</h2><p>تسجل قيمة الاتفاق التي حددتها مع المركز أو المحل؛ لا توجد أسعار مفروضة مسبقًا.</p></div></div><form className="commercial-form" onSubmit={addContract}><label>الصفحة<select required value={contractDraft.profile_id} onChange={e=>setContractDraft({...contractDraft,profile_id:e.target.value})}><option value="">اختر الصفحة</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>قيمة العقد بالجنيه<input required type="number" min="1" step="0.01" value={contractDraft.amount} onChange={e=>setContractDraft({...contractDraft,amount:e.target.value})}/></label><label>بداية النشاط الإعلاني<input required type="date" value={contractDraft.starts_on} onChange={e=>setContractDraft({...contractDraft,starts_on:e.target.value})}/></label><label>نهاية النشاط الإعلاني<input required type="date" min={contractDraft.starts_on} value={contractDraft.ends_on} onChange={e=>setContractDraft({...contractDraft,ends_on:e.target.value})}/></label><button className="btn primary" disabled={busy}>تسجيل العقد المدفوع</button></form></section><section className="panel"><h2>سجل العقود</h2>{contracts.map(c=><div className="commercial-admin-row" key={c.id}><div><b>{profileName(c.profile_id)}</b><small>{Number(c.amount).toLocaleString("ar-EG")} جنيه · {c.starts_on} إلى {c.ends_on} · {c.status}</small></div></div>)}</section></>}
    {isOwner&&tab==="videos"&&<><section className="panel"><div className="panel-head"><div><h2>تسجيل فيديو إعلاني</h2><p>فيديوهان أساسيان لكل صفحة في الأسبوع. الفيديو الثالث وما بعده ترويج إضافي برسوم أعلى يوافق عليها صاحب النشاط مسبقًا.</p></div></div><form className="commercial-form" onSubmit={addVideo}><label>الصفحة<select required value={videoDraft.profile_id} onChange={e=>setVideoDraft({...videoDraft,profile_id:e.target.value})}><option value="">اختر الصفحة</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>عنوان الفيديو<input required maxLength="140" value={videoDraft.title} onChange={e=>setVideoDraft({...videoDraft,title:e.target.value})}/></label><label className="full-width">رابط الفيديو (HTTPS)<input required value={videoDraft.video_url} onChange={e=>setVideoDraft({...videoDraft,video_url:e.target.value})} placeholder="https://..."/></label><label>مدة الفيديو بالثواني<input required type="number" min="1" max="120" value={videoDraft.duration_seconds} onChange={e=>setVideoDraft({...videoDraft,duration_seconds:e.target.value})}/></label><label>رسوم الفيديو الإضافي (إن انطبق)<input type="number" min="0" step="0.01" value={videoDraft.extra_fee} onChange={e=>setVideoDraft({...videoDraft,extra_fee:e.target.value})}/></label><label className="full-width">وصف مختصر<textarea maxLength="500" value={videoDraft.caption} onChange={e=>setVideoDraft({...videoDraft,caption:e.target.value})}/></label><button className="btn primary" disabled={busy}>تسجيل الفيديو للمراجعة</button></form></section><section className="panel"><h2>الفيديوهات المسجلة</h2>{videos.map(v=><div className="commercial-admin-row" key={v.id}><div><b>{profileName(v.profile_id)} · {v.title}</b><small>{v.duration_seconds} ثانية · {v.is_extra?`ترويج إضافي (${v.extra_fee} جنيه)`:"ضمن فيديوهات الأسبوع"} · {v.status}</small></div><div>{v.status==="pending"&&<button className="btn primary small" disabled={busy|| (v.is_extra&&!v.extra_paid)} onClick={()=>updateVideo(v,{status:"approved"})}>اعتماد النشر</button>}{v.is_extra&&!v.extra_paid&&<button className="btn secondary small" disabled={busy} onClick={()=>updateVideo(v,{extra_paid:true})}>تأكيد تحصيل الإضافي</button>}{v.status!=="rejected"&&<button className="btn secondary small" disabled={busy} onClick={()=>updateVideo(v,{status:"rejected"})}>رفض</button>}</div></div>)}</section></>}
    {loading&&<div className="empty-state">جارٍ تحميل البيانات السحابية...</div>}
    <div className="commercial-footnote">ملاحظة: بيانات الصفحات والعقود والفيديوهات تحتاج اتصالًا سحابيًا. الصفحة لا تبيع المنتجات ولا تستقبل المدفوعات من اللاعبين، ولا تحصل LIORVEN على عمولة من أي عملية بيع مباشرة بين المركز/المحل واللاعب.</div>
  </div>;
}

function PlatformAdBanner({ surface = "main" }) {
  const [ads,setAds] = useState([]);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const now = new Date().toISOString();
    supabase.from("platform_ad_campaigns")
      .select("id,advertiser_name,title,body,creative_url,destination_url,placement")
      .eq("status","approved")
      .in("placement", surface === "social" ? ["all","social"] : ["all","main"])
      .lte("starts_at",now).gte("ends_at",now)
      .order("created_at",{ascending:false}).limit(2)
      .then(async ({data,error}) => {
        if (!alive || error) return;
        const rows = data || [];
        setAds(rows);
        if (rows.length) {
          await Promise.all(rows.map(ad => supabase.from("platform_ad_events").insert({campaign_id:ad.id,event_type:"impression"}).then(({error:eventError}) => {
            if (eventError && eventError.code !== "23505") console.warn("Ad impression metric unavailable", eventError.message);
          })));
        }
      });
    return () => { alive = false; };
  },[surface]);
  if (!ads.length) return null;
  return <section className="liorven-ad-strip" aria-label="إعلانات LIORVEN">
    {ads.map(ad => <article className="liorven-ad-card" key={ad.id}>
      {ad.creative_url && <img src={ad.creative_url} alt="" loading="lazy" referrerPolicy="no-referrer"/>}
      <div className="liorven-ad-copy"><span className="liorven-ad-label">إعلان</span><small>{ad.advertiser_name}</small><b>{ad.title}</b><p>{ad.body}</p></div>
      {ad.destination_url && <a className="btn secondary small" href={ad.destination_url} target="_blank" rel="noopener noreferrer" onClick={() => { supabase.from("platform_ad_events").insert({campaign_id:ad.id,event_type:"click"}).then(({error})=>{if(error)console.warn("Ad click metric unavailable",error.message);}); }}>اعرف المزيد</a>}
    </article>)}
  </section>;
}

function AdvertisingCenter() {
  const [campaigns,setCampaigns] = useState([]);
  const [metrics,setMetrics] = useState({});
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [draft,setDraft] = useState({advertiser_name:"",title:"",body:"",creative_url:"",destination_url:"",placement:"all",starts_at:new Date().toISOString().slice(0,10),ends_at:""});
  async function load(){
    if(!supabase){setNotice("يلزم إعداد اتصال Supabase وتطبيق Migration 056 لإدارة الحملات سحابيًا.");setLoading(false);return;}
    setLoading(true);
    const [{data,error},{data:metricRows,error:metricError}]=await Promise.all([
      supabase.from("platform_ad_campaigns").select("*").order("created_at",{ascending:false}),
      supabase.rpc("get_platform_ad_campaign_metrics")
    ]);
    if(error)setNotice("تعذر تحميل الحملات: "+error.message);else{
      setCampaigns(data||[]);
      if(!metricError){const next={};(metricRows||[]).forEach(row=>{next[row.campaign_id]={impressions:Number(row.impressions||0),clicks:Number(row.clicks||0)};});setMetrics(next);}
      setNotice(metricError?"تم تحميل الحملات، لكن إحصاءات المشاهدة والنقر تحتاج تطبيق Migration 057.":"");
    }
    setLoading(false);
  }
  useEffect(()=>{load();},[]);
  async function createCampaign(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      if(!supabase)throw new Error("اتصال قاعدة البيانات غير متاح.");
      if(!draft.ends_at)throw new Error("حدد تاريخ نهاية الحملة.");
      for(const field of ["creative_url","destination_url"]){if(draft[field] && !/^https:\/\//i.test(draft[field]))throw new Error("روابط الصور والوجهة يجب أن تبدأ بـ https://");}
      if(new Date(draft.ends_at+"T23:59:59")<new Date(draft.starts_at+"T00:00:00"))throw new Error("تاريخ النهاية يجب أن يكون بعد تاريخ البداية.");
      const payload={advertiser_name:draft.advertiser_name.trim(),title:draft.title.trim(),body:draft.body.trim(),creative_url:draft.creative_url.trim()||null,destination_url:draft.destination_url.trim()||null,placement:draft.placement,starts_at:new Date(draft.starts_at+"T00:00:00Z").toISOString(),ends_at:new Date(draft.ends_at+"T23:59:59Z").toISOString(),status:"pending"};
      const {error}=await supabase.from("platform_ad_campaigns").insert(payload);if(error)throw error;
      setDraft({advertiser_name:"",title:"",body:"",creative_url:"",destination_url:"",placement:"all",starts_at:new Date().toISOString().slice(0,10),ends_at:""});
      setNotice("تم تسجيل الحملة للمراجعة. لن تظهر للمستخدمين قبل اعتمادك لها.");await load();
    }catch(err){setNotice("تعذر حفظ الحملة: "+(err.message||"خطأ غير معروف"));}finally{setBusy(false);}
  }
  async function setStatus(campaign,status){
    setBusy(true);setNotice("");const {error}=await supabase.from("platform_ad_campaigns").update({status,updated_at:new Date().toISOString()}).eq("id",campaign.id);
    if(error)setNotice("تعذر تحديث حالة الحملة: "+error.message);else{setNotice("تم تحديث حالة الحملة.");await load();}setBusy(false);
  }
  const statusLabel={pending:"بانتظار المراجعة",approved:"معتمد ويظهر للجميع",paused:"متوقف مؤقتًا",rejected:"مرفوض",expired:"منتهي"};
  return <div className="ads-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · ADVERTISING & SPONSORSHIP</div><h1>الإعلانات والرعاية</h1><p>إدارة الحملات الإعلانية من مالك المنصة فقط. الإعلان المعتمد يظهر لجميع أنواع الحسابات دون اشتراط اشتراك مدفوع.</p></div><button className="btn secondary" onClick={load} disabled={busy}>تحديث</button></div>
    <div className="ads-policy-note"><Megaphone size={18}/><div><b>سياسة العرض المعتمدة</b><p>الإعلانات متاحة لكل الحسابات، بما فيها المجانية. لا توجد ميزة لإخفاء الإعلانات باشتراك. لا نستخدم بيانات اللاعبين الخاصة للاستهداف ولا نبيع بيانات المستخدمين.</p></div></div>
    <section className="panel"><div className="panel-head"><div><h2>إضافة حملة إعلانية</h2><p>تسجل الحملة أولًا كمسودة مراجعة، ولا تظهر قبل اعتمادها.</p></div></div>
      <form className="ads-form" onSubmit={createCampaign}>
        <label>اسم المعلن<input required maxLength="120" value={draft.advertiser_name} onChange={e=>setDraft({...draft,advertiser_name:e.target.value})} placeholder="اسم الشركة أو الأكاديمية الراعية"/></label>
        <label>عنوان الإعلان<input required maxLength="140" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder="عنوان واضح للإعلان"/></label>
        <label className="full-width">وصف الإعلان<textarea required maxLength="500" value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})} placeholder="وصف مختصر وصادق للخدمة أو المنتج"/></label>
        <label>مكان الظهور<select value={draft.placement} onChange={e=>setDraft({...draft,placement:e.target.value})}><option value="all">كل مساحات LIORVEN</option><option value="main">مساحات المنصة الرئيسية</option><option value="social">بوابة التواصل الاجتماعي</option></select></label>
        <label>رابط صورة الإعلان (اختياري)<input type="url" value={draft.creative_url} onChange={e=>setDraft({...draft,creative_url:e.target.value})} placeholder="https://..."/></label>
        <label className="full-width">رابط الوجهة (اختياري)<input type="url" value={draft.destination_url} onChange={e=>setDraft({...draft,destination_url:e.target.value})} placeholder="https://..."/></label>
        <label>بداية الحملة<input type="date" required value={draft.starts_at} onChange={e=>setDraft({...draft,starts_at:e.target.value})}/></label>
        <label>نهاية الحملة<input type="date" required min={draft.starts_at} value={draft.ends_at} onChange={e=>setDraft({...draft,ends_at:e.target.value})}/></label>
        <button className="btn primary" disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ الحملة للمراجعة"}</button>
      </form>
      {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>الحملات المسجلة</h2><p>الاعتماد أو الإيقاف يتم بقرار مالك المنصة.</p></div><span className="ads-count">{campaigns.length} حملة</span></div>
      {loading?<div className="empty-state">جارٍ تحميل الحملات...</div>:campaigns.length?campaigns.map(c=><article className="ads-campaign-row" key={c.id}><div className="ads-campaign-copy"><b>{c.title}</b><small>{c.advertiser_name} · {c.placement==="all"?"كل المساحات":c.placement==="social"?"التواصل الاجتماعي":"الرئيسية"}</small><p>{c.body}</p><span className={`ads-status ${c.status}`}>{statusLabel[c.status]||c.status}</span><small>من {new Date(c.starts_at).toLocaleDateString("ar-EG")} إلى {new Date(c.ends_at).toLocaleDateString("ar-EG")}</small><div className="ads-metrics"><span>المشاهدات: <b>{metrics[c.id]?.impressions ?? "—"}</b></span><span>النقرات: <b>{metrics[c.id]?.clicks ?? "—"}</b></span></div></div><div className="ads-row-actions">{c.status!=="approved"&&c.status!=="rejected"&&<button className="btn primary small" disabled={busy} onClick={()=>setStatus(c,"approved")}>اعتماد ونشر</button>}{c.status==="approved"&&<button className="btn secondary small" disabled={busy} onClick={()=>setStatus(c,"paused")}>إيقاف مؤقت</button>}{c.status!=="rejected"&&<button className="btn secondary small" disabled={busy} onClick={()=>setStatus(c,"rejected")}>رفض</button>}{c.status==="paused"&&<button className="btn primary small" disabled={busy} onClick={()=>setStatus(c,"approved")}>إعادة النشر</button>}</div></article>):<div className="empty-state">لا توجد حملات مسجلة بعد. أضف أول حملة من النموذج أعلاه.</div>}
    </section>
    <PlatformAdFinance campaigns={campaigns} />
    <div className="ads-policy-note"><ShieldCheck size={18}/><div><b>تنبيه تشغيلي</b><p>الإيرادات هنا سجل إداري لما تتفق عليه وتحصله يدويًا؛ لا توجد بوابة دفع أو تحصيل إلكتروني تلقائي. هذه الحسابات منفصلة تمامًا عن مالية الأكاديميات والأندية.</p></div></div>
  </div>;
}

function escapeReceiptHtml(value){
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}

function printAdvertiserReceipt(payment, agreement){
  if(!payment || !agreement) return;
  const receiptNo = `LIORVEN-REC-${String(payment.id || "").toUpperCase()}`;
  const money = n => new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP",maximumFractionDigits:2}).format(Number(n||0));
  const date = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString("ar-EG") : "—";
  const fields = [
    ["اسم المعلن", agreement.advertiser_name],
    ["وصف التعاقد", agreement.agreement_title],
    ["المبلغ المحصل", money(payment.amount)],
    ["تاريخ التحصيل", date(payment.payment_date)],
    ["طريقة التحصيل", payment.method || "غير محددة"],
    ["رقم المرجع", payment.reference || "غير مسجل"]
  ];
  const rows = fields.map(([label,value])=>`<tr><th>${escapeReceiptHtml(label)}</th><td>${escapeReceiptHtml(value)}</td></tr>`).join("");
  const popup = window.open("", "_blank", "width=760,height=850");
  if(!popup){ window.alert("يرجى السماح بفتح نافذة الإيصال من إعدادات المتصفح ثم المحاولة مرة أخرى."); return; }
  popup.document.open();
  popup.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>إيصال تحصيل LIORVEN</title><style>
    *{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#172033;margin:0;padding:34px;background:#f4f6f8}.sheet{max-width:720px;margin:auto;background:#fff;padding:38px;border:1px solid #dce2e8;border-radius:12px}.brand{font-size:26px;font-weight:800;letter-spacing:1px;color:#172b4d}.sub{color:#64748b;margin-top:5px}.head{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:2px solid #1d3557;padding-bottom:22px}.title{font-size:23px;font-weight:700;margin:26px 0 8px}.serial{font-size:12px;color:#475569;direction:ltr;text-align:left;overflow-wrap:anywhere}.amount{background:#f1f5f9;padding:18px;border-radius:9px;margin:22px 0}.amount small{display:block;color:#64748b}.amount strong{font-size:27px;display:block;margin-top:7px}table{width:100%;border-collapse:collapse;margin-top:15px}th,td{text-align:right;padding:13px 10px;border-bottom:1px solid #e2e8f0;font-size:14px}th{width:34%;color:#475569;font-weight:600}.note{margin-top:30px;padding-top:15px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;line-height:1.8}.actions{max-width:720px;margin:16px auto;display:flex;gap:10px;justify-content:flex-end}.actions button{border:0;border-radius:8px;padding:11px 18px;background:#1d3557;color:#fff;font-size:14px;cursor:pointer}.actions button.secondary{background:#e2e8f0;color:#172033}@media print{body{background:#fff;padding:0}.sheet{border:0;border-radius:0;padding:10mm;max-width:none}.actions{display:none}}
  </style></head><body><main class="sheet"><header class="head"><div><div class="brand">LIORVEN</div><div class="sub">إدارة الإعلانات والرعاية</div></div><div class="serial">${escapeReceiptHtml(receiptNo)}</div></header><h1 class="title">إيصال استلام مبلغ</h1><div class="sub">إيصال داخلي لإثبات تسجيل عملية التحصيل في سجلات LIORVEN.</div><div class="amount"><small>إجمالي المبلغ المستلم</small><strong>${escapeReceiptHtml(money(payment.amount))}</strong></div><table><tbody>${rows}</tbody></table><footer class="note">هذا إيصال داخلي صادر من سجل LIORVEN بناءً على بيانات التحصيل المسجلة. لا يُعد فاتورة ضريبية أو مستندًا ضريبيًا رسميًا، ولا يحل محل المستندات القانونية أو المحاسبية التي قد يتطلبها القانون. يُرجى مراجعة البيانات قبل الطباعة أو الحفظ.</footer></main><div class="actions"><button class="secondary" onclick="window.close()">إغلاق</button><button onclick="window.print()">طباعة / حفظ PDF</button></div></body></html>`);
  popup.document.close();
  popup.focus();
}

function PlatformAdFinance({campaigns=[]}){
  const [agreements,setAgreements]=useState([]);
  const [payments,setPayments]=useState([]);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [draft,setDraft]=useState({advertiser_name:"",agreement_title:"",campaign_id:"",amount:"",due_date:"",notes:""});
  const [paymentDraft,setPaymentDraft]=useState({agreement_id:"",amount:"",payment_date:new Date().toISOString().slice(0,10),method:"تحويل بنكي",reference:"",notes:""});
  async function load(){
    if(!supabase)return;
    const [{data:a,error:ae},{data:p,error:pe}]=await Promise.all([
      supabase.from("platform_advertiser_agreements").select("*").order("created_at",{ascending:false}),
      supabase.from("platform_advertiser_payments").select("*").order("payment_date",{ascending:false})
    ]);
    if(ae||pe){setNotice("تعذر تحميل سجل التعاقدات والتحصيل. تأكد من تطبيق Migration 058 وصلاحيات مالك المنصة.");return;}
    setAgreements(a||[]);setPayments(p||[]);
  }
  useEffect(()=>{load();},[]);
  const paidByAgreement=payments.reduce((acc,p)=>({...acc,[p.agreement_id]:(acc[p.agreement_id]||0)+Number(p.amount||0)}),{});
  const money=n=>new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP",maximumFractionDigits:2}).format(Number(n||0));
  const totalAgreed=agreements.filter(a=>a.status!=="cancelled").reduce((n,a)=>n+Number(a.amount||0),0);
  const totalPaid=payments.reduce((n,p)=>n+Number(p.amount||0),0);
  const outstanding=agreements.filter(a=>a.status!=="cancelled").reduce((n,a)=>n+Math.max(0,Number(a.amount||0)-(paidByAgreement[a.id]||0)),0);
  async function createAgreement(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      if(!supabase)throw new Error("اتصال قاعدة البيانات غير متاح.");
      const amount=Number(draft.amount);if(!Number.isFinite(amount)||amount<0)throw new Error("أدخل قيمة تعاقد صحيحة بالجنيه المصري.");
      const payload={advertiser_name:draft.advertiser_name.trim(),agreement_title:draft.agreement_title.trim(),campaign_id:draft.campaign_id||null,amount,currency:"EGP",due_date:draft.due_date||null,notes:draft.notes.trim()||null,status:"confirmed"};
      const {error}=await supabase.from("platform_advertiser_agreements").insert(payload);if(error)throw error;
      setDraft({advertiser_name:"",agreement_title:"",campaign_id:"",amount:"",due_date:"",notes:""});setNotice("تم حفظ التعاقد. أضف التحصيل عند استلام المبلغ فعليًا.");await load();
    }catch(err){setNotice("تعذر حفظ التعاقد: "+(err.message||"خطأ غير معروف"));}finally{setBusy(false);}
  }
  async function addPayment(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      const amount=Number(paymentDraft.amount);if(!paymentDraft.agreement_id)throw new Error("اختر التعاقد أولًا.");if(!Number.isFinite(amount)||amount<=0)throw new Error("قيمة التحصيل يجب أن تكون أكبر من صفر.");
      const {error}=await supabase.from("platform_advertiser_payments").insert({...paymentDraft,amount,payment_date:paymentDraft.payment_date,method:paymentDraft.method.trim()||null,reference:paymentDraft.reference.trim()||null,notes:paymentDraft.notes.trim()||null});if(error)throw error;
      setPaymentDraft({...paymentDraft,amount:"",reference:"",notes:""});setNotice("تم تسجيل التحصيل بنجاح.");await load();
    }catch(err){setNotice("تعذر تسجيل التحصيل: "+(err.message||"خطأ غير معروف"));}finally{setBusy(false);}
  }
  return <section className="panel ads-finance"><div className="panel-head"><div><h2><Receipt size={18} style={{verticalAlign:"middle",marginLeft:6}}/> التعاقدات والتحصيلات</h2><p>سجل مالي خاص بإيرادات LIORVEN من الإعلانات والرعاية، ولا يختلط بدفاتر المؤسسات الرياضية.</p></div><button className="btn secondary small" onClick={load} disabled={busy}>تحديث</button></div>
    <div className="ads-finance-summary"><div><small>إجمالي التعاقدات</small><b>{money(totalAgreed)}</b></div><div><small>المحصل فعليًا</small><b>{money(totalPaid)}</b></div><div><small>المتبقي للتحصيل</small><b>{money(outstanding)}</b></div></div>
    <h3>تسجيل اتفاق معلن</h3><form className="ads-form" onSubmit={createAgreement}>
      <label>اسم المعلن<input required maxLength="120" value={draft.advertiser_name} onChange={e=>setDraft({...draft,advertiser_name:e.target.value})}/></label>
      <label>وصف التعاقد<input required maxLength="160" value={draft.agreement_title} onChange={e=>setDraft({...draft,agreement_title:e.target.value})} placeholder="رعاية بطولة / حملة إعلانية"/></label>
      <label>الحملة المرتبطة (اختياري)<select value={draft.campaign_id} onChange={e=>setDraft({...draft,campaign_id:e.target.value})}><option value="">بدون ربط بحملة</option>{campaigns.map(c=><option key={c.id} value={c.id}>{c.title} — {c.advertiser_name}</option>)}</select></label>
      <label>قيمة الاتفاق بالجنيه<input required type="number" min="0" step="0.01" value={draft.amount} onChange={e=>setDraft({...draft,amount:e.target.value})}/></label>
      <label>تاريخ الاستحقاق (اختياري)<input type="date" value={draft.due_date} onChange={e=>setDraft({...draft,due_date:e.target.value})}/></label>
      <label className="full-width">ملاحظات الاتفاق<textarea maxLength="1000" value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
      <button className="btn primary" disabled={busy}>حفظ التعاقد</button>
    </form>
    <h3>تسجيل مبلغ تم تحصيله</h3><form className="ads-form" onSubmit={addPayment}>
      <label>التعاقد<select required value={paymentDraft.agreement_id} onChange={e=>setPaymentDraft({...paymentDraft,agreement_id:e.target.value})}><option value="">اختر التعاقد</option>{agreements.filter(a=>a.status!=="cancelled").map(a=><option key={a.id} value={a.id}>{a.advertiser_name} — {a.agreement_title}</option>)}</select></label>
      <label>المبلغ المحصل بالجنيه<input required type="number" min="0.01" step="0.01" value={paymentDraft.amount} onChange={e=>setPaymentDraft({...paymentDraft,amount:e.target.value})}/></label>
      <label>تاريخ التحصيل<input required type="date" value={paymentDraft.payment_date} onChange={e=>setPaymentDraft({...paymentDraft,payment_date:e.target.value})}/></label>
      <label>طريقة التحصيل<input value={paymentDraft.method} onChange={e=>setPaymentDraft({...paymentDraft,method:e.target.value})} placeholder="نقدي / تحويل / غير ذلك"/></label>
      <label className="full-width">رقم مرجع أو ملاحظات<input value={paymentDraft.reference} onChange={e=>setPaymentDraft({...paymentDraft,reference:e.target.value})}/></label>
      <button className="btn primary" disabled={busy||!agreements.length}>تسجيل التحصيل</button>
    </form>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    <div className="ads-agreement-list"><h3>سجل التعاقدات</h3>{agreements.length?agreements.map(a=>{const paid=paidByAgreement[a.id]||0;return <article className="ads-campaign-row" key={a.id}><div className="ads-campaign-copy"><b>{a.advertiser_name} — {a.agreement_title}</b><small>قيمة الاتفاق: {money(a.amount)} · المحصل: {money(paid)} · المتبقي: {money(Math.max(0,Number(a.amount)-paid))}</small><small>{a.due_date?"الاستحقاق: "+new Date(a.due_date+"T00:00:00").toLocaleDateString("ar-EG"):"لا يوجد تاريخ استحقاق"}</small></div><span className="ads-status approved">{paid>=Number(a.amount)?"تم التحصيل بالكامل":"قيد التحصيل"}</span></article>}):<div className="empty-state">لم تسجل تعاقدات بعد.</div>}</div>
    <div className="ads-agreement-list"><h3>حركة التحصيلات</h3>{payments.length?payments.slice(0,30).map(p=>{const agreement=agreements.find(a=>a.id===p.agreement_id);return <article className="ads-campaign-row" key={p.id}><div className="ads-campaign-copy"><b>{agreement?.advertiser_name||"معلن"} — {agreement?.agreement_title||"تعاقد"}</b><small>{money(p.amount)} · {p.method||"طريقة غير محددة"} · {new Date(p.payment_date+"T00:00:00").toLocaleDateString("ar-EG")}</small>{p.reference&&<small>المرجع: {p.reference}</small>}</div><div className="ads-row-actions"><span className="ads-status approved">تحصيل مسجل</span><button className="btn secondary small" onClick={()=>agreement&&printAdvertiserReceipt(p,agreement)} disabled={!agreement}>طباعة الإيصال</button></div></article>}):<div className="empty-state">لا توجد تحصيلات مسجلة بعد.</div>}</div>
  </section>;
}

// Lightweight client-side privacy guard for anonymous public support posts. It catches
// common contact details and explicit self-identification phrases; it cannot identify every name or re-identification clue.
function getPublicSupportPrivacyFlags(subject, message) {
  const text = `${subject || ""}\n${message || ""}`;
  const flags = [];
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) flags.push("بريد إلكتروني");
  const numberLike = text.match(/(?:\+|00)?[0-9٠-٩۰-۹][0-9٠-٩۰-۹\s().-]{7,}[0-9٠-٩۰-۹]/g) || [];
  if (numberLike.some(value => value.replace(/[^0-9٠-٩۰-۹]/g, "").length >= 9)) flags.push("رقم هاتف أو رقم تعريفي محتمل");
  if (/(?:أنا\s*(?:هو|هي)?\s*اسمي|اسمي الكامل|رقمي|عنواني|حسابي على|تواصلوا معي|رقم ولي أمري)/i.test(text)) flags.push("عبارة قد تكشف الهوية");
  return [...new Set(flags)];
}

function SupportPublicNetwork({networkType, players: suppliedPlayers = null, onBack = null, user = null, showMediaTools = false}) {
  const auth = useContext(AuthContext);
  const actorUser = user || auth?.user;
  const isBehavioral = networkType === "behavioral";
  const [professionals,setProfessionals] = useState([]);
  const [delegatedProfessionals,setDelegatedProfessionals] = useState([]);
  const [requestMode,setRequestMode] = useState("private");
  const [selectedProfessionalId,setSelectedProfessionalId] = useState("");
  const [privateReplies,setPrivateReplies] = useState([]);
  const [players,setPlayers] = useState(suppliedPlayers || []);
  const [playerId,setPlayerId] = useState(suppliedPlayers?.[0]?.player_id || "");
  const [subject,setSubject] = useState("");
  const [message,setMessage] = useState("");
  const [consent,setConsent] = useState(false);
  const [guardianConsent,setGuardianConsent] = useState(false);
  const [publicPrivacyConfirmed,setPublicPrivacyConfirmed] = useState(false);
  const [loading,setLoading] = useState(false);
  const [notice,setNotice] = useState("");
  const [search,setSearch] = useState("");
  useEffect(()=>{ if(suppliedPlayers) setPlayers(suppliedPlayers); },[suppliedPlayers]);
  async function refresh(){
    if(!supabase){setNotice("يلزم تسجيل الدخول والاتصال الآمن لعرض الشبكة وإرسال الطلبات.");return;}
    setLoading(true);setNotice("");
    const [directory,delegated,ownPlayers,replies] = await Promise.all([
      supabase.rpc("get_public_support_professionals",{p_network_type:networkType}),
      supabase.rpc("get_delegated_support_professionals",{p_network_type:networkType}),
      suppliedPlayers ? Promise.resolve({data:suppliedPlayers,error:null}) : supabase.rpc("get_my_physiotherapy_players"),
      supabase.rpc("get_my_private_support_replies",{p_network_type:networkType})
    ]);
    if(directory.error) setNotice("تعذر تحميل الدليل المهني. تأكد من تطبيق Migration 067.");
    else setProfessionals(directory.data || []);
    if(!delegated.error){const rows=delegated.data||[];setDelegatedProfessionals(rows);if(selectedProfessionalId&&!rows.some(p=>p.id===selectedProfessionalId))setSelectedProfessionalId("");}
    if(!ownPlayers.error){const rows=ownPlayers.data||[];setPlayers(rows);if(!rows.some(p=>p.player_id===playerId))setPlayerId(rows[0]?.player_id||"");}
    setPrivateReplies(!replies.error&&Array.isArray(replies.data)?replies.data:[]);
    setLoading(false);
  }
  useEffect(()=>{refresh();},[networkType]);
  const selected = players.find(p=>p.player_id===playerId) || null;
  const minorSubmittingAsPlayer = Boolean(selected?.is_minor && selected.player_id===actorUser?.id);
  const adultSubmittingAsGuardian = Boolean(selected && !selected.is_minor && selected.player_id!==actorUser?.id);
  const publicPrivacyFlags = requestMode === "public" ? getPublicSupportPrivacyFlags(subject,message) : [];
  const visible = professionals.filter(p=>`${p.full_name} ${p.professional_type} ${p.city||""} ${p.services||""}`.toLowerCase().includes(search.toLowerCase()));
  async function submit(e){
    e.preventDefault();
    if(!selected){setNotice("لا يوجد ملف لاعب مرتبط بحسابك أو بحساب ولي الأمر. لا يمكن إرسال طلب دون ربط صحيح.");return;}
    if(minorSubmittingAsPlayer){setNotice("يجب أن يرسل ولي الأمر الطلب من حسابه المسجل؛ لا تكفي علامة الموافقة من حساب اللاعب القاصر.");return;}
    if(adultSubmittingAsGuardian){setNotice("بعد بلوغ 18 عامًا، يرسل اللاعب استفساره الصحي من حسابه؛ صلاحية متابعة التقدم لا تمنح صلاحية طبية.");return;}
    if(!consent){setNotice(requestMode==="public"?"يجب الموافقة الصريحة على النشر العلني.":"يجب تأكيد الموافقة على مشاركة الطلب مع المختص المختار.");return;}
    if(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length)){setNotice(publicPrivacyFlags.length?"راجع النص واحذف: "+publicPrivacyFlags.join("، "):"أكد مراجعة النص وعدم تضمينه أي معلومات تكشف الهوية.");return;}
    if(selected.is_minor&&!guardianConsent){setNotice("يلزم تأكيد موافقة ولي الأمر للقاصر.");return;}
    if(requestMode==="private"&&!selectedProfessionalId){setNotice("اختر مختصًا مفوضًا من القائمة أولًا.");return;}
    setLoading(true);setNotice("");
    const result=requestMode==="public"
      ? await supabase.rpc("submit_public_support_post",{p_player_id:selected.player_id,p_network_type:networkType,p_subject:subject.trim(),p_message:message.trim(),p_public_consent:consent,p_guardian_consent:guardianConsent})
      : await supabase.rpc("submit_private_support_inquiry_to_professional",{p_player_id:selected.player_id,p_network_type:networkType,p_profile_id:selectedProfessionalId,p_subject:subject.trim(),p_message:message.trim(),p_consent:consent,p_guardian_consent:guardianConsent});
    setLoading(false);
    if(result.error){setNotice("تعذر إرسال الطلب. تأكد من صلاحية الحساب وموافقة ولي الأمر عند الحاجة. "+result.error.message);return;}
    setSubject("");setMessage("");setConsent(false);setGuardianConsent(false);setPublicPrivacyConfirmed(false);setSelectedProfessionalId("");
    setNotice(requestMode==="public"?"تم نشر المشكلة دون اسم اللاعب أو صورته، وأصبحت متاحة للمختصين الموثقين في هذه الشبكة. الرد المهني للمفوضين فقط.":"تم إرسال طلبك بسرية مباشرة إلى المختص المفوض الذي اخترته. لا يراه بقية المختصين أو اللاعبون.");
  }
  return <div className="support-network-page" dir="rtl">
    {showMediaTools && <UniversalMediaUpload user={user}/>}
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PUBLIC DIRECTORY · PRIVATE REQUESTS</div><h1>{isBehavioral?"شبكة تعديل ودعم السلوك":"شبكة الصحة النفسية"}</h1><p>{isBehavioral?"دليل مهني للتوعية والدعم السلوكي والتعامل الإيجابي مع التحديات.":"دليل مهني للأطباء والأخصائيين والمراكز النفسية المؤهلة."}</p></div><div className="support-heading-actions">{onBack&&<button className="btn secondary" onClick={onBack}>العودة لخدمات اللاعب</button>}<button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading?"جارٍ التحديث...":"تحديث"}</button></div></div>
    <div className="support-privacy"><ShieldCheck size={20}/><div><b>تصفحك وطلبك سريان عن بقية اللاعبين</b><p>لا يظهر نشاطك أو سجل زيارتك لبقية اللاعبين. عند اختيار النشر العام تظهر المشكلة دون اسمك أو صورتك لجميع المختصين الموثقين في الشبكة، ويقتصر الرد المهني على المفوضين. وعند اختيار الخاص تصل الرسالة إلى المختص المفوض الذي تختاره أنت فقط.</p></div></div>
    <section className="panel"><div className="panel-head"><div><h2>الدليل المهني المعتمد</h2><p>تظهر فقط الملفات التي راجعت LIORVEN مؤهلاتها وسمحت بنشرها.</p></div>{isBehavioral?<HeartHandshake/>:<Brain/>}</div>
      <input className="physio-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو التخصص أو المحافظة"/>
      {loading&&!professionals.length?<p>جارٍ تحميل الدليل...</p>:visible.length===0?<div className="empty-state">لا توجد ملفات منشورة في هذا التخصص حاليًا. يمكنك العودة لاحقًا.</div>:<div className="physio-doctor-directory">{visible.map(p=><article className="physio-doctor-card" key={p.id}><div><b>{p.full_name}</b><small>{p.professional_type}{p.city?` · ${p.city}`:""}</small>{p.qualifications&&<small>المؤهلات: {p.qualifications}</small>}{p.experience_years!==null&&<small>الخبرة: {p.experience_years} سنة</small>}{p.services&&<p>{p.services}</p>}{p.bio&&<p>{p.bio}</p>}</div><span className="physio-status verified">ملف مهني معتمد</span></article>)}</div>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>اطرح مشكلة أو اطلب استشارة</h2><p>أنت تختار النشر العلني المجهول أو إرسال رسالة خاصة إلى مختص مفوض تختاره بنفسك.</p></div><LockKeyhole/></div>
      {!players.length?<div className="empty-state">لإرسال طلب، يجب أن يكون لديك ملف لاعب نشط مرتبط بحسابك أو بحساب ولي الأمر.</div>:<form className="physio-form" onSubmit={submit}>
        <div className="physio-tabs"><button type="button" className={requestMode==="private"?"active":""} onClick={()=>{setRequestMode("private");setConsent(false);setPublicPrivacyConfirmed(false);}}>إرسال خاص لمختص</button><button type="button" className={requestMode==="public"?"active":""} onClick={()=>{setRequestMode("public");setConsent(false);setPublicPrivacyConfirmed(false);}}>نشر عام دون هوية</button></div>
        <div className="support-privacy"><ShieldCheck size={20}/><div><b>{requestMode==="public"?"منشور عام مجهول الهوية":"محادثة خاصة مع المختص الذي تختاره"}</b><p>{requestMode==="public"?"يرى المشكلة جميع المختصين الموثقين في هذه الشبكة، مفوضين وغير مفوضين. لا يظهر اسم اللاعب أو صورته أو رابط ملفه. الرد المهني العلني للمختصين المفوضين فقط. لا تكتب بنفسك معلومات تكشف هويتك.":"لن يرى الرسالة إلا ولي الأمر الذي أرسل الطلب أو اللاعب نفسه والمختص المفوض المختار. لا تصل إلى بقية المختصين ضمن هذا المسار."}</p></div></div>
        <div className="physio-grid"><label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>
          {requestMode==="private"&&<label>المختص المفوض<select value={selectedProfessionalId} onChange={e=>setSelectedProfessionalId(e.target.value)} required><option value="">اختر المختص بنفسك</option>{delegatedProfessionals.map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.professional_type}{p.city?` · ${p.city}`:""}</option>)}</select></label>}
          <label>موضوع الطلب<input required minLength="3" maxLength="140" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="اكتب عنوانًا مختصرًا للمشكلة"/></label>
          <label className="full">تفاصيل المشكلة<textarea required minLength="10" maxLength="3000" rows="4" value={message} onChange={e=>setMessage(e.target.value)} placeholder="اكتب التفاصيل الضرورية فقط، ولا تذكر بيانات شخصية أو معلومات تكشف الهوية في النشر العام."/></label></div>
        {requestMode==="public"&&<><div className="notice" role="note"><b>مراجعة الخصوصية قبل النشر:</b> احذف الاسم وأسماء الأقارب وأرقام الهاتف والبريد والعنوان والمدرسة/النادي وأي تفاصيل نادرة قد تكشف الشخصية. الفحص الآلي محدود ولا يضمن منع إعادة التعرف.</div>{publicPrivacyFlags.length>0&&<div className="notice" role="alert">رُصدت بيانات قد تكشف الهوية: {publicPrivacyFlags.join("، ")}. احذفها قبل النشر.</div>}<label className="check-row"><input type="checkbox" checked={publicPrivacyConfirmed} onChange={e=>setPublicPrivacyConfirmed(e.target.checked)}/> راجعت الموضوع والتفاصيل، ولا تتضمن أي اسم أو وسيلة تواصل أو معلومة تكشف هوية اللاعب أو أسرته.</label></>}
        <label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{requestMode==="public"?"أوافق صراحة على نشر المشكلة علنًا دون اسمي أو صورتي، وأفهم أن المختصين الموثقين في الشبكة سيتمكنون من قراءتها.":"أوافق على إرسال هذه الرسالة الخاصة إلى المختص المفوض الذي اخترته فقط."}</label>
        {selected?.is_minor&&!minorSubmittingAsPlayer&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على {requestMode==="public"?"النشر العلني المجهول لمشكلة اللاعب القاصر":"إرسال الطلب الخاص إلى المختص المختار"}.</label>}
        {minorSubmittingAsPlayer&&<div className="notice" role="note">يجب أن يرسل ولي الأمر الطلب من حسابه المسجل بعد تسجيل الدخول.</div>}
        {adultSubmittingAsGuardian&&<div className="notice" role="note">اللاعب البالغ يرسل الاستفسار من حسابه بنفسه.</div>}
        <button className="btn primary" disabled={minorSubmittingAsPlayer||adultSubmittingAsGuardian||loading||!consent||!subject.trim()||message.trim().length<10||(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length>0))||(requestMode==="private"&&(!selectedProfessionalId||!delegatedProfessionals.length))||(selected?.is_minor&&!guardianConsent)}>{loading?"جارٍ الإرسال...":requestMode==="public"?"نشر المشكلة دون هوية":"إرسال للمختص المختار"}</button>
      </form>}
      {notice&&<div className="notice" role="status">{notice}</div>}
    </section>
    {privateReplies.length>0&&<section className="panel"><div className="panel-head"><div><h2>الردود الخاصة على طلباتك</h2><p>لا يراها إلا ولي الأمر الذي أرسل الطلب أو اللاعب نفسه.</p></div><LockKeyhole/></div>{privateReplies.map(r=><article className="support-inquiry" key={r.id}><b>{r.subject}</b><small>{r.status==="closed"?"مغلق":"قيد المتابعة"} · {r.professional_responded_at?new Date(r.professional_responded_at).toLocaleString("ar-EG"):""}</small><p>{r.professional_response}</p></article>)}</section>}
    <section className="panel support-scope"><b>حدود الخدمة والسلامة</b><p>{isBehavioral?"الدعم السلوكي والتوجيه لا يعني تشخيصًا طبيًا أو علاجًا نفسيًا. الحالات التي تتطلب تقييمًا نفسيًا أو طبيًا تُحال إلى مختص مرخص.":"التشخيص والعلاج النفسي أو الطبي لا يقدمهما إلا مختص مؤهل ومرخص في نطاق اختصاصه."} هذه الصفحة ليست خدمة طوارئ ولا تراقب المخاطر بشكل فوري. في حالة الخطر المباشر، تواصل فورًا مع خدمات الطوارئ أو جهة طبية مناسبة.</p></section>
  </div>;
}


function PublicSupportBoard({networkType,canRespond=false}) {
  const [posts,setPosts]=useState([]),[replies,setReplies]=useState({}),[drafts,setDrafts]=useState({}),[loading,setLoading]=useState(false),[notice,setNotice]=useState("");
  const label=networkType==="physiotherapy"?"العلاج الطبيعي":networkType==="mental_health"?"الصحة النفسية":"تعديل السلوك";
  async function refresh(){if(!supabase)return;setLoading(true);const {data,error}=await supabase.rpc("get_public_support_board",{p_network_type:networkType});setLoading(false);if(error)setNotice("تعذر تحميل المنشورات العامة: "+error.message);else{setPosts(data||[]);setNotice("");}}
  useEffect(()=>{refresh();},[networkType]);
  async function loadReplies(id){const {data,error}=await supabase.rpc("get_public_support_post_replies",{p_post_id:id});if(error)setNotice("تعذر تحميل الردود: "+error.message);else setReplies(x=>({...x,[id]:data||[]}));}
  async function respond(id){const response=(drafts[id]||"").trim();if(response.length<10){setNotice("اكتب ردًا مهنيًا لا يقل عن 10 أحرف.");return;}setLoading(true);const {error}=await supabase.rpc("respond_to_public_support_post",{p_post_id:id,p_response:response});setLoading(false);if(error)setNotice("تعذر إرسال الرد: "+error.message);else{setDrafts(x=>({...x,[id]:""}));setNotice("تم نشر ردك المهني.");await loadReplies(id);}}
  return <section className="panel"><div className="panel-head"><div><h2>المشكلات المنشورة علنًا — {label}</h2><p>كل المختصين الموثقين في الشبكة يمكنهم القراءة؛ الرد العلني للمفوضين فقط. لا تظهر هوية اللاعب.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>{notice&&<div className="notice" role="status">{notice}</div>}{!loading&&!posts.length?<div className="empty-state">لا توجد مشكلات منشورة حاليًا.</div>:posts.map(post=><article className="support-inquiry" key={post.id}><b>{post.subject}</b><small>{new Date(post.created_at).toLocaleString("ar-EG")} · منشور مجهول الهوية</small><p>{post.message}</p><div className="support-actions"><button className="btn secondary small" onClick={()=>loadReplies(post.id)}>عرض الردود</button></div>{(replies[post.id]||[]).map(reply=><div className="physio-response" key={reply.id}><b>{reply.professional_name} — {reply.professional_type}</b><p>{reply.response}</p><small>{new Date(reply.created_at).toLocaleString("ar-EG")}</small></div>)}{canRespond&&<><textarea rows="3" maxLength="5000" value={drafts[post.id]||""} onChange={e=>setDrafts(x=>({...x,[post.id]:e.target.value}))} placeholder="اكتب ردك المهني..."/><button className="btn primary small" disabled={loading} onClick={()=>respond(post.id)}>نشر رد مهني</button></>}</article>)}</section>;
}

function SupportNetworkAdmin(){
  const [tab,setTab]=useState("inquiries");const [professionals,setProfessionals]=useState([]);const [inquiries,setInquiries]=useState([]);const [loading,setLoading]=useState(false);const [notice,setNotice]=useState("");const [networkFilter,setNetworkFilter]=useState("all");const [assignments,setAssignments]=useState({});
  const [draft,setDraft]=useState({network_type:"behavioral",professional_type:"",full_name:"",city:"",qualifications:"",license_number:"",experience_years:"",services:"",bio:"",contact_phone:"",contact_email:""});
  async function refresh(){if(!supabase){setNotice("يلزم اتصال قاعدة البيانات.");return;}setLoading(true);const [p,q]=await Promise.all([supabase.from("platform_support_professionals").select("id,network_type,professional_type,full_name,city,qualifications,license_number,experience_years,services,bio,contact_phone,contact_email,linked_user_id,verification_status,is_published,response_delegated,created_at").order("created_at",{ascending:false}).limit(300),supabase.rpc("get_platform_support_inquiries",{p_network_type:networkFilter==="all"?null:networkFilter,p_reason:"مراجعة صندوق طلبات شبكتي تعديل السلوك والصحة النفسية"})]);if(p.error||q.error)setNotice("تعذر تحميل البيانات. راجع Migration 067 و068 وصلاحيات مالك المنصة. "+(p.error?.message||q.error?.message));else{setProfessionals(p.data||[]);setInquiries(q.data||[]);setNotice("تم تحميل الملفات والطلبات الخاصة. الاطلاع على الطلبات مسجل في سجل التدقيق.");}setLoading(false);}
  useEffect(()=>{refresh();},[networkFilter]);
  async function addProfessional(e){e.preventDefault();if(!draft.full_name.trim()||!draft.professional_type.trim()){setNotice("الاسم ونوع التخصص مطلوبان.");return;}setLoading(true);const payload={...draft,full_name:draft.full_name.trim(),professional_type:draft.professional_type.trim(),city:draft.city.trim()||null,qualifications:draft.qualifications.trim()||null,license_number:draft.license_number.trim()||null,experience_years:draft.experience_years===""?null:Number(draft.experience_years),services:draft.services.trim()||null,bio:draft.bio.trim()||null,contact_phone:draft.contact_phone.trim()||null,contact_email:draft.contact_email.trim()||null,verification_status:"pending",is_published:false};delete payload.id;const {error}=await supabase.from("platform_support_professionals").insert(payload);setLoading(false);if(error)setNotice("تعذر إضافة الملف: "+error.message);else{setDraft({network_type:"behavioral",professional_type:"",full_name:"",city:"",qualifications:"",license_number:"",experience_years:"",services:"",bio:"",contact_phone:"",contact_email:""});setNotice("تم إنشاء الملف بانتظار مراجعة المؤهلات. لن يظهر في الدليل قبل التحقق والنشر.");await refresh();}}
  async function linkSupportProfessionalAccount(profileId){const email=window.prompt("اكتب البريد الإلكتروني لحساب LIORVEN الخاص بالمختص:");if(email===null)return;if(!email.trim()||!email.includes("@")){setNotice("اكتب بريدًا إلكترونيًا صحيحًا.");return;}setLoading(true);const {error}=await supabase.rpc("link_support_professional_account_by_email",{p_profile_id:profileId,p_email:email.trim().toLowerCase()});setLoading(false);setNotice(error?"تعذر ربط الحساب: "+error.message:"تم ربط الحساب. يمكن للمختص الآن الدخول إلى قسم طلب الترويج المدفوع.");if(!error)await refresh();}
  async function setProfessionalState(row,verification_status,is_published){setLoading(true);const {error}=await supabase.from("platform_support_professionals").update({verification_status,is_published:is_published&&verification_status==="verified"}).eq("id",row.id);setLoading(false);setNotice(error?"تعذر تحديث الملف: "+error.message:"تم تحديث حالة الملف. لا يظهر إلا إذا كان موثقًا ومنشورًا.");if(!error)await refresh();}
  async function updateInquiry(q,status){const reason=window.prompt("سبب تحديث حالة الطلب (للتدقيق):","متابعة إدارية للطلب");if(reason===null)return;setLoading(true);const {error}=await supabase.rpc("update_platform_support_inquiry",{p_inquiry_id:q.id,p_status:status,p_admin_note:q.admin_note||null,p_reason:reason.trim()});setLoading(false);setNotice(error?"تعذر تحديث الطلب: "+error.message:"تم تحديث الطلب وتسجيل الإجراء في سجل التدقيق.");if(!error)await refresh();}
  async function toggleResponseDelegation(row){setLoading(true);const {error}=await supabase.rpc("set_support_professional_response_delegation",{p_profile_id:row.id,p_enabled:!row.response_delegated});setLoading(false);setNotice(error?"تعذر تغيير تفويض الرد: "+error.message:(!row.response_delegated?"تم تفويض المختص بالرد.":"تم إلغاء تفويض الرد."));if(!error)await refresh();}
  async function assignInquiry(q){const profileId=assignments[q.id];if(!profileId){setNotice("اختر مختصًا مفوضًا من نفس الشبكة أولًا.");return;}const reason=window.prompt("سبب إسناد الطلب للمختص (للتدقيق):","إسناد الطلب إلى المختص المفوض المناسب");if(reason===null)return;setLoading(true);const {error}=await supabase.rpc("assign_private_support_inquiry",{p_inquiry_id:q.id,p_profile_id:profileId,p_reason:reason.trim()});setLoading(false);setNotice(error?"تعذر إسناد الطلب: "+error.message:"تم إسناد الطلب للمختص المحدد فقط.");if(!error)await refresh();}
  const eligibleProfessionals=professionals.filter(p=>p.verification_status==="verified"&&p.is_published&&p.response_delegated&&p.linked_user_id);
  return <div className="support-network-page" dir="rtl"><div className="page-heading"><div><div className="eyebrow">LIORVEN OWNER ONLY</div><h1>إدارة شبكات الدعم الخاصة</h1><p>إدارة الملفات المهنية وتفويض مختصين محددين للرد على الطلبات السرية.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>تحديث</button></div><div className="support-privacy"><LockKeyhole size={20}/><div><b>صندوق الطلبات لمالك المنصة فقط</b><p>لا يستطيع اللاعبون أو أولياء الأمور أو الأخصائيون أو موظفو المؤسسات قراءة الرسائل. كل فتح لصندوق الطلبات أو تحديث لحالة طلب يسجل في سجل التدقيق.</p></div></div>{notice&&<div className="notice" role="status">{notice}</div>}<div className="physio-tabs"><button className={tab==="inquiries"?"active":""} onClick={()=>setTab("inquiries")}>الطلبات السرية ({inquiries.length})</button><button className={tab==="professionals"?"active":""} onClick={()=>setTab("professionals")}>الملفات المهنية ({professionals.length})</button><button className={tab==="add"?"active":""} onClick={()=>setTab("add")}>إضافة مختص</button></div>
  {tab==="inquiries"&&<><div className="support-filter"><label>تصفية الشبكة<select value={networkFilter} onChange={e=>setNetworkFilter(e.target.value)}><option value="all">الكل</option><option value="behavioral">تعديل السلوك</option><option value="mental_health">الصحة النفسية</option></select></label></div>{!inquiries.length?<div className="panel empty-state">لا توجد طلبات واردة.</div>:inquiries.map(q=><article className="panel support-inquiry" key={q.id}><div className="physio-inquiry-head"><b>{q.subject}</b><span className="physio-status">{q.status==="new"?"جديد":q.status==="in_progress"?"قيد المتابعة":"مغلق"}</span></div><small>{q.network_type==="behavioral"?"تعديل السلوك":"الصحة النفسية"} · اللاعب: {q.player_name} · {new Date(q.created_at).toLocaleString("ar-EG")}</small><p>{q.message}</p><div className="physio-grid"><label>إسناد الطلب إلى مختص مفوض<select value={assignments[q.id]||""} onChange={e=>setAssignments(x=>({...x,[q.id]:e.target.value}))}><option value="">اختر المختص</option>{eligibleProfessionals.filter(p=>p.network_type===q.network_type).map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.professional_type}</option>)}</select></label><div className="support-actions"><button className="btn primary small" disabled={loading||!eligibleProfessionals.some(p=>p.network_type===q.network_type)} onClick={()=>assignInquiry(q)}>إسناد للمختص</button></div></div><div className="support-actions"><button className="btn secondary small" disabled={loading} onClick={()=>updateInquiry(q,"in_progress")}>قيد المتابعة</button><button className="btn secondary small" disabled={loading} onClick={()=>updateInquiry(q,"closed")}>إغلاق الطلب</button><button className="btn secondary small" disabled={loading} onClick={()=>updateInquiry(q,"new")}>إعادته جديدًا</button></div></article>)}</>}
  {tab==="professionals"&&<section className="panel">{professionals.map(row=><article className="physio-row" key={row.id}><div><b>{row.full_name} — {row.professional_type}</b><small>{row.network_type==="behavioral"?"تعديل السلوك":row.network_type==="mental_health"?"الصحة النفسية":"العلاج الطبيعي"} · {row.city||"المحافظة غير محددة"} · {row.qualifications||"المؤهلات غير مدخلة"}</small><small>رقم الترخيص داخلي: {row.license_number||"غير مسجل"} · الحالة: {row.verification_status} · النشر: {row.is_published?"منشور":"غير منشور"}</small><small>تواصل إداري خاص: {row.contact_phone||"لا يوجد هاتف"} · {row.contact_email||"لا يوجد بريد"}</small><small>حساب LIORVEN: {row.linked_user_id?"مرتبط":"غير مرتبط"} · صلاحية الرد: {row.response_delegated?"مفوّض":"غير مفوّض"}</small></div><div className="physio-row-actions"><button className="btn secondary small" disabled={loading} onClick={()=>linkSupportProfessionalAccount(row.id)}>ربط حساب المختص</button><button className="btn secondary small" disabled={loading} onClick={()=>setProfessionalState(row,"verified",true)}>اعتماد ونشر</button><button className={`btn small ${row.response_delegated?"danger":"secondary"}`} disabled={loading||(!row.response_delegated&&(row.verification_status!=="verified"||!row.is_published||!row.linked_user_id))} onClick={()=>toggleResponseDelegation(row)}>{row.response_delegated?"إلغاء تفويض الرد":"تفويض الرد"}</button><button className="btn secondary small" disabled={loading} onClick={()=>setProfessionalState(row,"pending",false)}>إخفاء/مراجعة</button><button className="btn secondary small" disabled={loading} onClick={()=>setProfessionalState(row,"suspended",false)}>إيقاف</button></div></article>)}</section>}
  {tab==="add"&&<form className="panel physio-form" onSubmit={addProfessional}><div className="physio-grid"><label>الشبكة<select value={draft.network_type} onChange={e=>setDraft({...draft,network_type:e.target.value})}><option value="behavioral">تعديل السلوك</option><option value="mental_health">الصحة النفسية</option></select></label><label>نوع المختص *<input required maxLength="100" value={draft.professional_type} onChange={e=>setDraft({...draft,professional_type:e.target.value})} placeholder="مثال: أخصائي تعديل سلوك / طبيب نفسي"/></label><label>الاسم الكامل *<input required maxLength="120" value={draft.full_name} onChange={e=>setDraft({...draft,full_name:e.target.value})}/></label><label>المحافظة<input maxLength="100" value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/></label><label>المؤهلات والشهادات<input maxLength="700" value={draft.qualifications} onChange={e=>setDraft({...draft,qualifications:e.target.value})}/></label><label>رقم الترخيص (داخلي)<input maxLength="120" value={draft.license_number} onChange={e=>setDraft({...draft,license_number:e.target.value})}/></label><label>سنوات الخبرة<input type="number" min="0" max="70" value={draft.experience_years} onChange={e=>setDraft({...draft,experience_years:e.target.value})}/></label><label>هاتف المختص (خاص بالإدارة)<input type="tel" maxLength="40" value={draft.contact_phone} onChange={e=>setDraft({...draft,contact_phone:e.target.value})}/></label><label>بريد المختص (خاص بالإدارة)<input type="email" maxLength="254" value={draft.contact_email} onChange={e=>setDraft({...draft,contact_email:e.target.value})}/></label><label className="full">الخدمات المقدمة<input maxLength="1200" value={draft.services} onChange={e=>setDraft({...draft,services:e.target.value})}/></label><label className="full">نبذة مهنية<textarea rows="3" maxLength="1800" value={draft.bio} onChange={e=>setDraft({...draft,bio:e.target.value})}/></label></div><button className="btn primary" disabled={loading}>حفظ الملف بانتظار المراجعة</button></form>}
  </div>;
}

function SupportPromotionCenter({user,isOwner=false}) {
  const [profiles,setProfiles]=useState([]),[media,setMedia]=useState([]),[requests,setRequests]=useState([]),[ownerRequests,setOwnerRequests]=useState([]);
  const [profileId,setProfileId]=useState(""),[profileKind,setProfileKind]=useState("support"),[mediaId,setMediaId]=useState(""),[title,setTitle]=useState(""),[details,setDetails]=useState("");
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[amounts,setAmounts]=useState({}),[methods,setMethods]=useState({}),[notes,setNotes]=useState({});
  const bucket="liorven-personal-library";
  async function load(){if(!supabase||!user?.id){setNotice("يلزم تسجيل الدخول وربط Supabase.");return;}setBusy(true);
    if(isOwner){const {data,error}=await supabase.rpc("get_platform_support_promotion_requests",{p_reason:"مراجعة طلبات الترويج المدفوع للمختصين"});if(error)setNotice("تعذر تحميل الطلبات. تأكد من Migration 070 وصلاحيات المالك. "+error.message);else setOwnerRequests(data||[]);}
    else {const [p,r]=await Promise.all([supabase.rpc("get_my_support_promotion_profiles"),supabase.rpc("get_my_support_promotion_requests")]);if(p.error||r.error)setNotice("لم يتم العثور على ملف مهني مرتبط بحسابك، أو لم تُطبق Migration 070. "+(p.error?.message||r.error?.message));else{setProfiles(p.data||[]);setRequests(r.data||[]);if(!profileId&&p.data?.length){setProfileId(p.data[0].id);setProfileKind(p.data[0].profile_kind||"support");}}}
    setBusy(false);
  }
  async function loadMedia(){if(!supabase||!user?.id)return;const {data,error}=await supabase.from("user_personal_media").select("id,title,kind,mime_type,size_bytes,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100);if(error)setNotice("تعذر قراءة مكتبتك الشخصية: "+error.message);else{setMedia(data||[]);setMediaId(data?.[0]?.id||"");}}
  useEffect(()=>{load();if(!isOwner)loadMedia();},[user?.id,isOwner]);
  async function submit(e){e.preventDefault();if(!profileId||!mediaId||!title.trim()){setNotice("اختر الملف المهني والوسيط واكتب عنوانًا للطلب.");return;}setBusy(true);const {error}=await supabase.rpc("submit_support_promotion_request",{p_professional_id:profileId,p_professional_kind:profileKind,p_media_id:mediaId,p_title:title.trim(),p_details:details.trim()||null});setBusy(false);if(error)setNotice("تعذر إرسال طلب الترويج: "+error.message);else{setTitle("");setDetails("");setNotice("تم إرسال طلبك بسرية إلى إدارة LIORVEN. سنتفق معك على المبلغ وطريقة السداد قبل أي اعتماد أو نشر.");await load();}}
  async function openRequestedMedia(row){const {data,error}=await supabase.storage.from(bucket).createSignedUrl(row.media_object_path,60);if(error)setNotice("تعذر فتح الملف المطلوب: "+error.message);else window.open(data.signedUrl,"_blank","noopener,noreferrer");}
  async function ownerUpdate(row,status){const reason=window.prompt("سبب الإجراء (للتدقيق):","التفاوض على طلب ترويج المختص");if(reason===null)return;setBusy(true);const {error}=await supabase.rpc("update_platform_support_promotion_request",{p_request_id:row.id,p_status:status,p_agreed_amount:((amounts[row.id]??row.agreed_amount)==null||(amounts[row.id]??row.agreed_amount)===""?null:Number(amounts[row.id]??row.agreed_amount)),p_payment_method:methods[row.id]??row.payment_method??null,p_admin_note:notes[row.id]??row.admin_note??null,p_reason:reason.trim()});setBusy(false);setNotice(error?"تعذر تحديث الطلب: "+error.message:"تم تحديث حالة طلب الترويج وتسجيل الإجراء.");if(!error)await load();}
  const statusLabel={new:"طلب جديد",negotiating:"جارٍ الاتفاق",awaiting_payment:"بانتظار السداد",paid:"تم تأكيد السداد",approved:"معتمد للتنفيذ",rejected:"مرفوض",completed:"مكتمل"};
  const allowedPromotionActions={new:["negotiating","rejected"],negotiating:["awaiting_payment","rejected"],awaiting_payment:["paid","rejected"],paid:["approved","rejected"],approved:["completed"],rejected:["completed"]};
  return <div className="support-network-page" dir="rtl"><div className="page-heading"><div><div className="eyebrow">LIORVEN PAID PROMOTION</div><h1>{isOwner?"إدارة طلبات الترويج المدفوع":"طلب ترويج مدفوع"}</h1><p>الصفحات المهنية الأساسية مجانية. الترويج اختياري، ولا يبدأ قبل الاتفاق على المبلغ وطريقة السداد وتأكيد الدفع وموافقة LIORVEN.</p></div><button className="btn secondary" onClick={load} disabled={busy}><RefreshCw size={16}/> تحديث</button></div>
  <div className="support-privacy"><LockKeyhole size={20}/><div><b>الملف المرفوع لا يُنشر تلقائيًا</b><p>يظل الملف خاصًا في مكتبة صاحبه. عند إرساله ضمن طلب ترويج، يُتاح لمالك المنصة وحده لمراجعته. لا توجد بوابة دفع أو خصم آلي أو نشر تلقائي في هذه المرحلة. بعد الاعتماد يتم تنفيذ النشر يدويًا بعد استكمال تجهيز الإعلان.</p></div></div>{notice&&<div className="notice" role="status">{notice}</div>}
  {isOwner?<section className="panel"><h2>الطلبات الواردة ({ownerRequests.length})</h2>{!ownerRequests.length?<div className="empty-state">لا توجد طلبات ترويج واردة.</div>:ownerRequests.map(row=><article className="panel support-inquiry" key={row.id}><div className="physio-inquiry-head"><b>{row.title}</b><span className="physio-status">{statusLabel[row.status]||row.status}</span></div><small>{row.full_name} · {row.network_type==="behavioral"?"تعديل السلوك":row.network_type==="mental_health"?"الصحة النفسية":"العلاج الطبيعي"} · {row.media_title} ({row.media_kind}) · {new Date(row.created_at).toLocaleString("ar-EG")}</small><p>{row.details||"لا توجد تفاصيل إضافية."}</p><div className="physio-grid"><label>المبلغ المتفق عليه بالجنيه<input type="number" min="1" step="0.01" value={amounts[row.id]??row.agreed_amount??""} onChange={e=>setAmounts({...amounts,[row.id]:e.target.value})} placeholder="يُحدد بعد الاتفاق"/></label><label>طريقة السداد<input value={methods[row.id]??row.payment_method??""} onChange={e=>setMethods({...methods,[row.id]:e.target.value})} placeholder="تحويل / نقدًا / وسيلة متفق عليها"/></label><label className="full">ملاحظة إدارية<textarea rows="2" value={notes[row.id]??row.admin_note??""} onChange={e=>setNotes({...notes,[row.id]:e.target.value})}/></label></div><div className="support-actions"><button className="btn secondary small" onClick={()=>openRequestedMedia(row)} disabled={busy}>معاينة الملف الخاص</button><button className="btn secondary small" onClick={()=>ownerUpdate(row,"negotiating")} disabled={busy||!allowedPromotionActions[row.status]?.includes("negotiating")}>بدء الاتفاق</button><button className="btn secondary small" onClick={()=>ownerUpdate(row,"awaiting_payment")} disabled={busy||!allowedPromotionActions[row.status]?.includes("awaiting_payment")}>تثبيت الاتفاق وطلب السداد</button><button className="btn secondary small" onClick={()=>ownerUpdate(row,"paid")} disabled={busy||!allowedPromotionActions[row.status]?.includes("paid")}>تأكيد استلام المبلغ</button><button className="btn primary small" onClick={()=>ownerUpdate(row,"approved")} disabled={busy||!allowedPromotionActions[row.status]?.includes("approved")}>اعتماد الترويج (النشر اليدوي لاحقًا)</button><button className="btn secondary small" onClick={()=>ownerUpdate(row,"rejected")} disabled={busy||!allowedPromotionActions[row.status]?.includes("rejected")}>رفض الطلب</button><button className="btn secondary small" onClick={()=>ownerUpdate(row,"completed")} disabled={busy||!allowedPromotionActions[row.status]?.includes("completed")}>إغلاق الطلب</button></div></article>)}</section>:<><section className="panel"><h2>إرسال طلب جديد</h2>{!profiles.length?<div className="empty-state">لا يوجد ملف مهني موثق ومربوط بحسابك حتى الآن. تواصل مع إدارة LIORVEN لربط حسابك بصفحتك المهنية.</div>:<form className="physio-form" onSubmit={submit}><div className="physio-grid"><label>صفحتك المهنية<select value={`${profileKind}:${profileId}`} onChange={e=>{const [kind,id]=e.target.value.split(":");setProfileKind(kind);setProfileId(id);}}>{profiles.map(p=><option key={`${p.profile_kind}:${p.id}`} value={`${p.profile_kind}:${p.id}`}>{p.full_name} — {p.network_type==="behavioral"?"تعديل السلوك":p.network_type==="mental_health"?"الصحة النفسية":"العلاج الطبيعي"}</option>)}</select></label><label>الصورة أو الفيديو من مكتبتك<select value={mediaId} onChange={e=>setMediaId(e.target.value)}><option value="">اختر ملفًا</option>{media.map(m=><option key={m.id} value={m.id}>{m.kind==="image"?"صورة":"فيديو"} · {m.title}</option>)}</select></label><label className="full">عنوان الترويج<input required minLength="3" maxLength="140" value={title} onChange={e=>setTitle(e.target.value)} placeholder="مثال: إعلان تعريفي بالخدمات المهنية"/></label><label className="full">تفاصيل إضافية (اختياري)<textarea rows="3" maxLength="1500" value={details} onChange={e=>setDetails(e.target.value)} placeholder="اكتب هدف الترويج أو ملاحظاتك."/></label></div><p className="document-note">إذا لم ترفع الملف بعد، استخدم زري رفع الصورة أو الفيديو أعلى الصفحة ثم حدّث قائمة الملفات. لا تكتب السعر هنا؛ يتم الاتفاق عليه مع إدارة LIORVEN.</p><button className="btn primary" disabled={busy||!mediaId||!title.trim()}>إرسال طلب الترويج</button></form>}</section><section className="panel"><h2>طلباتي السابقة</h2>{!requests.length?<div className="empty-state">لا توجد طلبات سابقة.</div>:requests.map(r=><article className="support-inquiry" key={r.id}><b>{r.title}</b><small>{statusLabel[r.status]||r.status} · {new Date(r.created_at).toLocaleString("ar-EG")}</small><p>{r.agreed_amount?`المبلغ المتفق عليه: ${r.agreed_amount} جنيه` : "لم يتم تحديد المبلغ بعد."}</p><p>{r.payment_method?`طريقة السداد: ${r.payment_method}` : "طريقة السداد لم تُحدد بعد."}</p><p>{r.admin_note||""}</p></article>)}</section></>}
  </div>;
}


function DoctorsNetwork({isOwner=false}) {
  const auth = useContext(AuthContext);
  const [directory,setDirectory]=useState([]);
  const [managed,setManaged]=useState([]);
  const [players,setPlayers]=useState([]);
  const [delegatedDoctors,setDelegatedDoctors]=useState([]);
  const [inquiries,setInquiries]=useState([]);
  const [assigned,setAssigned]=useState([]);
  const [drafts,setDrafts]=useState({});
  const [playerId,setPlayerId]=useState("");
  const [professionalId,setProfessionalId]=useState("");
  const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");
  const [consent,setConsent]=useState(false);
  const [guardianConsent,setGuardianConsent]=useState(false);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [search,setSearch]=useState("");
  const [draft,setDraft]=useState({full_name:"",specialty:"",city:"",qualifications:"",license_number:"",experience_years:"",services:"",bio:"",contact_phone:"",contact_email:""});
  async function load(){
    if(!supabase){setNotice("يلزم تسجيل الدخول والاتصال الآمن لعرض دليل الأطباء.");setLoading(false);return;}
    setLoading(true);
    const [publicResult,playersResult,delegatedResult,inquiriesResult,assignedResult]=await Promise.all([
      supabase.rpc("get_public_medical_professionals"),
      supabase.rpc("get_my_physiotherapy_players"),
      supabase.rpc("get_delegated_medical_professionals"),
      supabase.rpc("get_my_medical_inquiries"),
      supabase.rpc("get_my_assigned_medical_inquiries")
    ]);
    if(publicResult.error){setNotice("تعذر تحميل دليل الأطباء: "+publicResult.error.message);setLoading(false);return;}
    setDirectory(publicResult.data||[]);
    setPlayers(playersResult.error?[]:(playersResult.data||[]));
    setDelegatedDoctors(delegatedResult.error?[]:(delegatedResult.data||[]));
    setInquiries(inquiriesResult.error?[]:(inquiriesResult.data||[]));
    setAssigned(assignedResult.error?[]:(assignedResult.data||[]));
    if(!playerId&&playersResult.data?.length)setPlayerId(playersResult.data[0].player_id);
    if(!professionalId&&delegatedResult.data?.length)setProfessionalId(delegatedResult.data[0].id);
    if(isOwner){
      const adminResult=await supabase.from("platform_medical_professionals").select("id,user_id,full_name,specialty,city,qualifications,license_number,experience_years,services,bio,contact_phone,contact_email,verification_status,is_published,response_delegated,created_at").order("created_at",{ascending:false}).limit(300);
      if(adminResult.error)setNotice("تعذر تحميل ملفات الإدارة: "+adminResult.error.message);
      else setManaged(adminResult.data||[]);
    }
    setLoading(false);
  }
  useEffect(()=>{load();},[isOwner]);
  async function addDoctor(e){
    e.preventDefault();if(!isOwner||busy)return;
    if(!draft.full_name.trim()||!draft.specialty.trim()||!draft.license_number.trim()){setNotice("الاسم والتخصص ورقم الترخيص مطلوبون.");return;}
    setBusy(true);setNotice("");
    const payload={...draft,full_name:draft.full_name.trim(),specialty:draft.specialty.trim(),city:draft.city.trim()||null,qualifications:draft.qualifications.trim()||null,license_number:draft.license_number.trim()||null,experience_years:draft.experience_years===""?null:Number(draft.experience_years),services:draft.services.trim()||null,bio:draft.bio.trim()||null,contact_phone:draft.contact_phone.trim()||null,contact_email:draft.contact_email.trim()||null,verification_status:"pending",is_published:false};
    const {error}=await supabase.from("platform_medical_professionals").insert(payload);
    setBusy(false);
    if(error){setNotice("تعذر حفظ ملف الطبيب: "+error.message);return;}
    setDraft({full_name:"",specialty:"",city:"",qualifications:"",license_number:"",experience_years:"",services:"",bio:"",contact_phone:"",contact_email:""});
    setNotice("تم حفظ الملف بانتظار مراجعة الترخيص والمؤهلات. لن يظهر في الدليل قبل الاعتماد والنشر.");await load();
  }
  async function setDoctorStatus(row,status){
    if(!isOwner)return;setBusy(true);
    const {error}=await supabase.from("platform_medical_professionals").update({verification_status:status,is_published:status==="verified"&&row.is_published}).eq("id",row.id);
    setBusy(false);setNotice(error?"تعذر تحديث حالة الطبيب: "+error.message:"تم تحديث حالة الملف.");if(!error)await load();
  }
  async function togglePublish(row){
    if(!isOwner||row.verification_status!=="verified")return;setBusy(true);
    const {error}=await supabase.from("platform_medical_professionals").update({is_published:!row.is_published}).eq("id",row.id);
    setBusy(false);setNotice(error?"تعذر تحديث النشر: "+error.message:(!row.is_published?"تم نشر الطبيب في الدليل العام.":"تم إخفاء الطبيب من الدليل."));if(!error)await load();
  }
  async function linkAccount(row){
    const email=window.prompt("اكتب البريد الإلكتروني المؤكد لحساب LIORVEN الخاص بالطبيب:");
    if(email===null)return;if(!email.trim()||!email.includes("@")){setNotice("اكتب بريدًا إلكترونيًا صحيحًا.");return;}
    setBusy(true);const {error}=await supabase.rpc("link_medical_professional_account_by_email",{p_profile_id:row.id,p_email:email.trim().toLowerCase()});setBusy(false);
    setNotice(error?"تعذر ربط الحساب: "+error.message:"تم ربط حساب الطبيب.");if(!error)await load();
  }
  async function toggleDelegation(row){
    setBusy(true);const {error}=await supabase.rpc("set_medical_professional_response_delegation",{p_profile_id:row.id,p_enabled:!row.response_delegated});setBusy(false);
    setNotice(error?"تعذر تغيير صلاحية الرد: "+error.message:(!row.response_delegated?"تم تفويض الطبيب للرد ضمن الحد المعتمد.":"تم إلغاء تفويض الرد."));if(!error)await load();
  }
  async function submitInquiry(e){
    e.preventDefault();
    if(!playerId||!professionalId){setNotice("اختر ملف اللاعب والطبيب المفوض.");return;}
    if(!consent){setNotice("أكد موافقتك على إرسال الاستفسار الخاص إلى الطبيب المختار.");return;}
    const selected=players.find(p=>p.player_id===playerId);
    if(selected?.is_minor&&selected.player_id===auth?.user?.id){setNotice("يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل؛ لا تكفي علامة الموافقة من حساب اللاعب القاصر.");return;}
    if(selected&&!selected.is_minor&&selected.player_id!==auth?.user?.id){setNotice("بعد بلوغ 18 عامًا، يرسل اللاعب استفساره الصحي من حسابه؛ صلاحية متابعة التقدم لا تمنح صلاحية طبية.");return;}
    if(selected?.is_minor&&!guardianConsent){setNotice("يلزم تأكيد موافقة ولي الأمر للقاصر.");return;}
    setBusy(true);const {error}=await supabase.rpc("submit_medical_inquiry",{p_player_id:playerId,p_professional_id:professionalId,p_subject:subject.trim(),p_message:message.trim(),p_guardian_consent:guardianConsent});setBusy(false);
    if(error){setNotice("تعذر إرسال الاستفسار: "+error.message);return;}
    setSubject("");setMessage("");setConsent(false);setGuardianConsent(false);setNotice("تم إرسال الاستفسار بسرية إلى الطبيب الذي اخترته.");await load();
  }
  async function respondToInquiry(id){
    const response=(drafts[id]||"").trim();if(response.length<10){setNotice("اكتب ردًا مهنيًا لا يقل عن 10 أحرف.");return;}
    setBusy(true);const {error}=await supabase.rpc("respond_to_medical_inquiry",{p_inquiry_id:id,p_response:response});setBusy(false);
    setNotice(error?"تعذر إرسال الرد: "+error.message:"تم إرسال الرد الطبي.");if(!error){setDrafts(x=>({...x,[id]:""}));await load();}
  }
  const selectedPlayer=players.find(p=>p.player_id===playerId);
  const minorSubmittingAsPlayer=Boolean(selectedPlayer?.is_minor&&selectedPlayer.player_id===auth?.user?.id);
  const adultSubmittingAsGuardian=Boolean(selectedPlayer&&!selectedPlayer.is_minor&&selectedPlayer.player_id!==auth?.user?.id);
  const filtered=directory.filter(x=>`${x.full_name} ${x.specialty} ${x.city||""}`.toLowerCase().includes(search.toLowerCase()));
  const statusLabel={pending:"بانتظار التحقق",verified:"تم التحقق",suspended:"موقوف"};
  return <div className="physio-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN MEDICAL NETWORK</div><h1>شبكة الأطباء</h1><p>دليل الأطباء والمهنيين الطبيين المعتمدين والاستفسارات الخاصة.</p></div><button className="btn secondary" onClick={load} disabled={loading||busy}><RefreshCw size={16}/>تحديث</button></div>
    <div className="physio-notice"><ShieldCheck size={19}/><div><b>اعتماد مهني وخصوصية طبية</b><p>لا يظهر أي طبيب في الدليل العام إلا بعد مراجعة الترخيص والمؤهلات واعتماد الملف ونشره. بيانات الاتصال والترخيص التفصيلية خاصة بإدارة المنصة، والاستفسار الخاص لا يصل إلا للطبيب الذي تختاره.</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    <section className="panel"><div className="panel-head"><div><h2>دليل الأطباء المعتمدين</h2><p>تظهر البيانات المهنية العامة فقط؛ لا تظهر أرقام الهواتف أو البريد أو أرقام التراخيص.</p></div><Stethoscope/></div>
      <input className="physio-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث باسم الطبيب أو التخصص أو المحافظة"/>
      {loading?<div className="empty-state">جارٍ تحميل دليل الأطباء...</div>:filtered.length===0?<div className="empty-state">لا توجد ملفات أطباء معتمدة ومنشورة حاليًا.</div>:<div className="physio-doctor-directory">{filtered.map(p=><article className="physio-doctor-card" key={p.id}><div><b>{p.full_name}</b><small>{p.specialty}{p.city?" · "+p.city:""}</small>{p.qualifications&&<small>المؤهلات: {p.qualifications}</small>}{p.experience_years!==null&&<small>الخبرة: {p.experience_years} سنة</small>}{p.services&&<p>{p.services}</p>}{p.bio&&<p>{p.bio}</p>}</div><span className="physio-status verified">طبيب معتمد</span></article>)}</div>}
    </section>
    {!isOwner&&<><section className="panel"><div className="panel-head"><div><h2>إرسال استفسار طبي خاص</h2><p>اختر الطبيب بنفسك، ولن يرى الاستفسار بقية الأطباء أو اللاعبين.</p></div><LockKeyhole/></div>
      {!players.length?<div className="empty-state">لا يوجد ملف لاعب معتمد مرتبط بحسابك أو بحساب ولي الأمر المخوّل.</div>:!delegatedDoctors.length?<div className="empty-state">لا يوجد أطباء مفوضون لاستقبال الاستفسارات حاليًا.</div>:<form className="physio-form" onSubmit={submitInquiry}><div className="physio-grid">
        <label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>
        <label>الطبيب المختار<select value={professionalId} onChange={e=>setProfessionalId(e.target.value)}>{delegatedDoctors.map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.specialty}{p.city?" · "+p.city:""}</option>)}</select></label>
        <label className="full">موضوع الاستفسار<input required minLength="3" maxLength="160" value={subject} onChange={e=>setSubject(e.target.value)}/></label>
        <label className="full">تفاصيل الاستفسار<textarea required minLength="10" maxLength="4000" rows="4" value={message} onChange={e=>setMessage(e.target.value)}/></label>
      </div><label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> أوافق على إرسال الاستفسار الخاص إلى الطبيب المختار فقط.</label>
      {selectedPlayer?.is_minor&&!minorSubmittingAsPlayer&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على استفسار اللاعب القاصر.</label>}
      {minorSubmittingAsPlayer&&<div className="notice" role="note">يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل بعد تسجيل الدخول.</div>}
      {adultSubmittingAsGuardian&&<div className="notice" role="note">اللاعب البالغ يرسل الاستفسار من حسابه بنفسه.</div>}
      <button className="btn primary" disabled={busy||loading||minorSubmittingAsPlayer||adultSubmittingAsGuardian}>{busy?"جارٍ الإرسال...":"إرسال الاستفسار بسرية"}</button></form>}
    </section>
    {inquiries.length>0&&<section className="panel"><div className="panel-head"><div><h2>استفساراتي وردود الأطباء</h2><p>لا تظهر هذه الردود لبقية اللاعبين.</p></div><LockKeyhole/></div>{inquiries.map(q=><article className="support-inquiry" key={q.id}><b>{q.subject}</b><small>{q.status==="answered"?"تم الرد":q.status==="closed"?"مغلق":"قيد المتابعة"} · {new Date(q.created_at).toLocaleString("ar-EG")}</small>{q.response&&<p>{q.response}</p>}</article>)}</section>}
    <section className="panel"><div className="panel-head"><div><h2>الطلبات المسندة إلى حساب الطبيب</h2><p>لا يستطيع الطبيب رؤية إلا الاستفسارات التي اختاره أصحابها وأُسندت إلى حسابه.</p></div><LockKeyhole/></div>
      {assigned.length===0?<div className="empty-state">لا توجد استفسارات مسندة إلى حسابك.</div>:assigned.map(q=><article className="support-inquiry" key={q.id}><b>{q.subject}</b><small>{q.status==="answered"?"تم الرد":"بانتظار الرد"} · {new Date(q.created_at).toLocaleString("ar-EG")}</small><p>{q.message}</p><textarea rows="3" maxLength="5000" value={drafts[q.id]||""} onChange={e=>setDrafts(x=>({...x,[q.id]:e.target.value}))} placeholder="اكتب ردًا مهنيًا..."/><button className="btn primary small" disabled={busy} onClick={()=>respondToInquiry(q.id)}>إرسال الرد</button></article>)}
    </section></>}
    {isOwner&&<><section className="panel"><div className="panel-head"><div><h2>إدارة ملفات الأطباء</h2><p>التحقق والنشر وتفويض عدد محدود من الأطباء للرد.</p></div><ShieldCheck/></div>
      {managed.length===0?<div className="empty-state">لا توجد ملفات مسجلة بعد.</div>:managed.map(row=><article className="physio-row" key={row.id}><div><b>{row.full_name} — {row.specialty}</b><small>{[row.city,row.qualifications].filter(Boolean).join(" · ")}</small><small>الترخيص: {row.license_number||"غير مسجل"} · الحساب: {row.user_id?"مرتبط":"غير مرتبط"}</small><small>الحالة: {statusLabel[row.verification_status]||row.verification_status} · الدليل: {row.is_published?"منشور":"مخفي"} · الرد: {row.response_delegated?"مفوّض":"غير مفوّض"}</small><small>تواصل الإدارة: {row.contact_phone||"—"} · {row.contact_email||"—"}</small></div><div className="physio-row-actions"><button className="btn secondary small" disabled={busy||Boolean(row.user_id)} onClick={()=>linkAccount(row)}>{row.user_id?"الحساب مرتبط":"ربط الحساب"}</button><select value={row.verification_status} disabled={busy} onChange={e=>setDoctorStatus(row,e.target.value)}><option value="pending">بانتظار التحقق</option><option value="verified">تم التحقق</option><option value="suspended">إيقاف</option></select><button className="btn secondary small" disabled={busy||row.verification_status!=="verified"} onClick={()=>togglePublish(row)}>{row.is_published?"إخفاء من الدليل":"نشر في الدليل"}</button><button className={`btn small ${row.response_delegated?"danger":"secondary"}`} disabled={busy||(!row.response_delegated&&(row.verification_status!=="verified"||!row.is_published||!row.user_id))} onClick={()=>toggleDelegation(row)}>{row.response_delegated?"إلغاء تفويض الرد":"تفويض الرد"}</button></div></article>)}
    </section>
    <form className="panel physio-form" onSubmit={addDoctor}><div className="panel-head"><div><h2>إضافة طبيب</h2><p>يبدأ كل ملف بانتظار التحقق ولا يُنشر تلقائيًا.</p></div><Plus/></div><div className="physio-grid">
      <label>اسم الطبيب بالكامل *<input required maxLength="120" value={draft.full_name} onChange={e=>setDraft({...draft,full_name:e.target.value})}/></label>
      <label>التخصص الطبي *<input required maxLength="120" value={draft.specialty} onChange={e=>setDraft({...draft,specialty:e.target.value})} placeholder="مثال: طب إصابات الملاعب"/></label>
      <label>المحافظة<input maxLength="100" value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/></label>
      <label>المؤهلات والشهادات<input maxLength="700" value={draft.qualifications} onChange={e=>setDraft({...draft,qualifications:e.target.value})}/></label>
      <label>رقم الترخيص/القيد المهني *<input required maxLength="120" value={draft.license_number} onChange={e=>setDraft({...draft,license_number:e.target.value})}/></label>
      <label>سنوات الخبرة<input type="number" min="0" max="70" value={draft.experience_years} onChange={e=>setDraft({...draft,experience_years:e.target.value})}/></label>
      <label>هاتف الطبيب (خاص بالإدارة)<input type="tel" maxLength="40" value={draft.contact_phone} onChange={e=>setDraft({...draft,contact_phone:e.target.value})}/></label>
      <label>بريد الطبيب (خاص بالإدارة)<input type="email" maxLength="254" value={draft.contact_email} onChange={e=>setDraft({...draft,contact_email:e.target.value})}/></label>
      <label className="full">الخدمات المقدمة<input maxLength="1200" value={draft.services} onChange={e=>setDraft({...draft,services:e.target.value})}/></label>
      <label className="full">نبذة مهنية<textarea rows="3" maxLength="1800" value={draft.bio} onChange={e=>setDraft({...draft,bio:e.target.value})}/></label>
    </div><button className="btn primary" disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ ملف الطبيب للمراجعة"}</button></form></>}
  </div>;
}

function MedicalInjuryAdvisor({ players = [] }) {
  const [mode,setMode]=useState("text");
  const [playerId,setPlayerId]=useState(players[0]?.player_id||"");
  const [bodyArea,setBodyArea]=useState("");
  const [onset,setOnset]=useState("");
  const [description,setDescription]=useState("");
  const [severity,setSeverity]=useState("moderate");
  const [redFlags,setRedFlags]=useState([]);
  const [file,setFile]=useState(null);
  const [preview,setPreview]=useState(null);
  const [notice,setNotice]=useState("");
  useEffect(()=>{if(!playerId&&players.length)setPlayerId(players[0].player_id);},[players,playerId]);
  const prices={text:5,voice:10,visual:20,photo:40,video:50};
  const labels={text:"شرح الإصابة كتابة",voice:"رسالة صوتية",visual:"استشارة مرئية",photo:"رفع صور",video:"رفع فيديو"};
  const fileRules={voice:{accept:"audio/*",max:20},photo:{accept:"image/*",max:20},video:{accept:"video/*",max:50}};
  const urgentOptions=["ألم شديد جدًا أو متزايد بسرعة","تشوه واضح أو اشتباه كسر","عدم القدرة على الوقوف أو تحميل الوزن","فقدان الإحساس أو ضعف مفاجئ","جرح عميق أو نزيف لا يتوقف"];
  function toggleFlag(value){setRedFlags(current=>current.includes(value)?current.filter(x=>x!==value):[...current,value]);}
  function handleSubmit(event){
    event.preventDefault();setNotice("");
    if(!players.length){setNotice("لا يوجد ملف لاعب معتمد مرتبط بحسابك أو بحساب ولي الأمر المخوّل.");return;}
    if(!playerId){setNotice("اختر ملف اللاعب أولًا.");return;}
    if(!bodyArea.trim()||!description.trim()){setNotice("أكمل موضع الإصابة ووصف ما حدث.");return;}
    if(["voice","photo","video"].includes(mode)&&!file){setNotice("اختر الملف المطلوب قبل المعاينة.");return;}
    if(file){
      const limit=(fileRules[mode]?.max||20)*1024*1024;
      if(file.size>limit){setNotice("حجم الملف أكبر من الحد المسموح لهذه المعاينة.");return;}
      if(mode==="photo"&&!file.type.startsWith("image/")||mode==="video"&&!file.type.startsWith("video/")||mode==="voice"&&!file.type.startsWith("audio/")){setNotice("نوع الملف لا يتوافق مع الخدمة المختارة.");return;}
    }
    setPreview({mode,label:labels[mode],price:prices[mode],player:players.find(p=>p.player_id===playerId)?.full_name||"ملف اللاعب",bodyArea:bodyArea.trim(),onset,description:description.trim(),severity,redFlags:[...redFlags],fileName:file?.name||null});
    setNotice("تم إعداد معاينة الطلب على هذا الجهاز فقط. لم يتم إرسال بيانات صحية أو رفع ملف أو خصم MIX.");
  }
  return <section className="panel medical-advisor-panel">
    <div className="panel-head"><div><h2>المستشار الذكي للإصابات الرياضية</h2><p>إرشاد أولي منظم لمساعدتك على تحديد الخطوة المناسبة، دون تشخيص طبي.</p></div><Brain/></div>
    <div className="medical-advisor-intro"><ShieldCheck size={19}/><p>إذا كانت الإصابة خطيرة أو ظهرت علامة طارئة، لا تنتظر رد المستشار؛ اطلب الرعاية الطبية العاجلة.</p></div>
    <form className="physio-form" onSubmit={handleSubmit}>
      <div className="medical-advisor-modes">
        {Object.entries(labels).map(([key,label])=><button type="button" key={key} className={mode===key?"medical-mode active":"medical-mode"} onClick={()=>{setMode(key);setFile(null);setPreview(null);}}><b>{label}</b><span>{prices[key]} MIX</span></button>)}
      </div>
      {players.length>0?<label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>:<div className="empty-state">لا يوجد ملف لاعب معتمد مرتبط بحسابك أو بحساب ولي الأمر المخوّل.</div>}
      <div className="physio-grid">
        <label>موضع الإصابة *<input required maxLength="100" value={bodyArea} onChange={e=>{setBodyArea(e.target.value);setPreview(null);}} placeholder="مثال: الركبة اليمنى"/></label>
        <label>متى بدأت الإصابة؟<select value={onset} onChange={e=>setOnset(e.target.value)}><option value="">اختر</option><option value="أثناء التدريب">أثناء التدريب</option><option value="أثناء المباراة">أثناء المباراة</option><option value="بعد النشاط الرياضي">بعد النشاط الرياضي</option><option value="تدريجيًا">بدأت تدريجيًا</option><option value="غير محدد">غير متأكد</option></select></label>
        <label>شدة الألم حسب وصفك<select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="mild">خفيف</option><option value="moderate">متوسط</option><option value="severe">شديد</option><option value="none">لا يوجد ألم حاليًا</option></select></label>
        <label className="full">اشرح ما حدث والأعراض الحالية *<textarea required rows="4" maxLength="2500" value={description} onChange={e=>{setDescription(e.target.value);setPreview(null);}} placeholder="اكتب كيف حدثت الإصابة، وما الذي تشعر به الآن، وما الأنشطة التي أصبحت صعبة..."/></label>
      </div>
      {fileRules[mode]&&<label className="medical-file-field">الملف المطلوب<input type="file" accept={fileRules[mode].accept} onChange={e=>{setFile(e.target.files?.[0]||null);setPreview(null);}}/><small>الحد الأقصى للمعاينة: {fileRules[mode].max} ميجابايت. لن يتم رفع الملف في هذه المرحلة.</small>{file&&<span>{file.name}</span>}</label>}
      {mode==="visual"&&<div className="medical-advisor-intro"><Video size={18}/><p>الاستشارة المرئية المباشرة بسعر 20 MIX. واجهة الحجز والاتصال ستُربط بعد تجهيز خدمة المكالمات الطبية.</p></div>}
      <div className="medical-redflags"><b>هل يوجد أي مما يلي؟</b><p>حدد ما ينطبق، لتوضيح الحالات التي تحتاج تقييمًا عاجلًا.</p>{urgentOptions.map(item=><label key={item}><input type="checkbox" checked={redFlags.includes(item)} onChange={()=>toggleFlag(item)}/>{item}</label>)}</div>
      {redFlags.length>0&&<div className="medical-urgent" role="alert"><AlertCircle size={18}/><span>وجود إحدى هذه العلامات يستدعي تقييمًا طبيًا عاجلًا. لا تعتمد على المستشار الذكي لتحديد سلامة الإصابة.</span></div>}
      <div className="medical-advisor-footer"><span>سعر الخدمة المختارة: <b>{prices[mode]} MIX</b></span><button className="btn primary" type="submit">معاينة الطلب</button></div>
    </form>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {preview&&<div className="medical-preview"><div className="panel-head"><div><h3>معاينة طلب الإرشاد</h3><p>مراجعة البيانات قبل ربط الخدمة الفعلية.</p></div><FileText/></div><div className="medical-preview-grid"><span>الخدمة</span><b>{preview.label}</b><span>اللاعب</span><b>{preview.player}</b><span>موضع الإصابة</span><b>{preview.bodyArea}</b><span>بداية الإصابة</span><b>{preview.onset||"لم يحدد"}</b><span>شدة الألم</span><b>{({mild:"خفيف",moderate:"متوسط",severe:"شديد",none:"لا يوجد ألم"})[preview.severity]}</b><span>الملف</span><b>{preview.fileName||"لا يوجد"}</b><span>السعر المعلن</span><b>{preview.price} MIX</b></div>{preview.redFlags.length>0&&<p className="medical-preview-alert">علامات تستدعي تقييمًا عاجلًا: {preview.redFlags.join("، ")}</p>}<p className="medical-preview-note">هذه معاينة محلية فقط؛ لا يوجد تحليل ذكاء اصطناعي أو حفظ أو رفع ملفات أو خصم رصيد في هذه النسخة.</p></div>}
  </section>;
}

function PhysiotherapyPublicNetwork(){
  const auth = useContext(AuthContext);
  const [players,setPlayers]=useState([]);
  const [professionals,setProfessionals]=useState([]);
  const [centers,setCenters]=useState([]);
  const [centerSearch,setCenterSearch]=useState("");
  const [inquiries,setInquiries]=useState([]);
  const [playerId,setPlayerId]=useState("");
  const [profileId,setProfileId]=useState("");
  const [subject,setSubject]=useState("");
  const [question,setQuestion]=useState("");
  const [guardianConsent,setGuardianConsent]=useState(false);
  const [consent,setConsent]=useState(false);
  const [loading,setLoading]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const selectedPlayer=players.find(p=>p.player_id===playerId);
  const minorSubmittingAsPlayer=Boolean(selectedPlayer?.is_minor&&selectedPlayer.player_id===auth?.user?.id);
  const adultSubmittingAsGuardian=Boolean(selectedPlayer&&!selectedPlayer.is_minor&&selectedPlayer.player_id!==auth?.user?.id);
  async function refresh(){
    if(!supabase){setNotice("يلزم تسجيل الدخول لعرض المركز العالمي للعلاج الطبيعي والتأهيل الرياضي.");return;}
    setLoading(true);
    const [p,d,q,c]=await Promise.all([
      supabase.rpc("get_my_physiotherapy_players"),
      supabase.rpc("get_delegated_physiotherapists"),
      supabase.rpc("get_my_physiotherapy_inquiries"),
      supabase.from("platform_medical_centers").select("id,center_name,country,governorate,city,address,map_url,contact_phone,contact_email,website_url,opening_hours,specialties,services,booking_methods,remote_consultations,languages").eq("verification_status","verified").eq("is_published",true).order("center_name",{ascending:true}).limit(500)
    ]);
    if(p.error||d.error||q.error||c.error)setNotice("تعذر تحميل المركز الطبي: "+(p.error?.message||d.error?.message||q.error?.message||c.error?.message));
    else{
      setPlayers(p.data||[]);setProfessionals(d.data||[]);setInquiries(q.data||[]);setCenters(c.data||[]);
      if(!playerId&&p.data?.length)setPlayerId(p.data[0].player_id);
      if(!profileId&&d.data?.length)setProfileId(d.data[0].id);
      setNotice("");
    }
    setLoading(false);
  }
  useEffect(()=>{refresh();},[]);
  async function submit(e){
    e.preventDefault();
    if(!playerId||!profileId){setNotice("اختر ملف اللاعب والأخصائي المفوض.");return;}
    if(!consent){setNotice("أكد موافقتك على إرسال الاستفسار الخاص إلى الأخصائي المختار.");return;}
    const selected=players.find(p=>p.player_id===playerId);
    if(selected?.is_minor&&selected.player_id===auth?.user?.id){setNotice("يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل؛ لا تكفي علامة الموافقة من حساب اللاعب القاصر.");return;}
    if(selected&&!selected.is_minor&&selected.player_id!==auth?.user?.id){setNotice("بعد بلوغ 18 عامًا، يرسل اللاعب استفساره الصحي من حسابه؛ صلاحية متابعة التقدم لا تمنح صلاحية طبية.");return;}
    if(selected?.is_minor&&!guardianConsent){setNotice("يلزم تأكيد موافقة ولي الأمر للقاصر.");return;}
    setBusy(true);const {error}=await supabase.rpc("submit_physiotherapy_inquiry",{p_player_id:playerId,p_profile_id:profileId,p_subject:subject.trim(),p_question:question.trim(),p_guardian_consent:guardianConsent});setBusy(false);
    if(error){setNotice("تعذر إرسال الاستفسار: "+error.message);return;}
    setSubject("");setQuestion("");setConsent(false);setGuardianConsent(false);setNotice("تم إرسال الاستفسار بسرية إلى الأخصائي الذي اخترته.");await refresh();
  }
  return <div className="support-network-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN MEDICAL & RECOVERY</div><h1>المركز العالمي للعلاج الطبيعي والتأهيل الرياضي</h1><p>LIORVEN MEDICAL & RECOVERY · دليل الأخصائيين والاستشارات الخاصة.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>تحديث</button></div>
    <div className="support-privacy"><ShieldCheck size={20}/><div><b>خصوصية الاستفسارات</b><p>لا يرى الاستفسار إلا ولي الأمر الذي أرسله أو اللاعب نفسه والأخصائي المفوض الذي اخترته. لا يحصل الأخصائي على وصول عام إلى ملف اللاعب أو بياناته.</p></div></div>
    <MedicalInjuryAdvisor players={players}/>
    {notice&&<div className="notice" role="status">{notice}</div>}
    <section className="panel"><div className="panel-head"><div><h2>دليل المراكز الطبية المعتمدة</h2><p>المراكز التي اجتازت التحقق ونُشرت رسميًا في LIORVEN.</p></div><Building2/></div>
      <label className="medical-center-search">ابحث باسم المركز أو الدولة أو المدينة<input value={centerSearch} onChange={e=>setCenterSearch(e.target.value)} placeholder="اسم المركز، الدولة، المدينة أو التخصص"/></label>
      {centers.filter(c=>[c.center_name,c.country,c.governorate,c.city,...(c.specialties||[])].filter(Boolean).join(" ").toLocaleLowerCase().includes(centerSearch.trim().toLocaleLowerCase())).length===0?<div className="empty-state">{centers.length===0?"لا توجد مراكز معتمدة منشورة حاليًا.":"لا توجد نتائج مطابقة للبحث."}</div>:<div className="medical-center-directory">{centers.filter(c=>[c.center_name,c.country,c.governorate,c.city,...(c.specialties||[])].filter(Boolean).join(" ").toLocaleLowerCase().includes(centerSearch.trim().toLocaleLowerCase())).map(c=><article className="medical-center-card" key={c.id}><div className="medical-center-card-head"><div><b>{c.center_name}</b><small>{[c.city,c.governorate,c.country].filter(Boolean).join(" · ")}</small></div><span className="medical-center-verified">LIORVEN VERIFIED MEDICAL CENTER</span></div>{c.address&&<p>{c.address}</p>}{c.specialties?.length>0&&<div className="medical-center-tags">{c.specialties.map((x,i)=><span key={i}>{x}</span>)}</div>}{c.services?.length>0&&<small>الخدمات: {c.services.join("، ")}</small>}{c.booking_methods?.length>0&&<small>الحجز: {c.booking_methods.join("، ")}</small>}{c.opening_hours?.note&&<small>مواعيد العمل: {c.opening_hours.note}</small>}{c.languages?.length>0&&<small>اللغات: {c.languages.join("، ")}</small>}{c.remote_consultations&&<small>متاح للاستشارات عن بُعد</small>}<div className="medical-center-actions">{c.contact_phone&&<a href={"tel:"+c.contact_phone}>اتصال</a>}{c.contact_email&&<a href={"mailto:"+c.contact_email}>البريد الإلكتروني</a>}{c.map_url&&<a href={c.map_url} target="_blank" rel="noreferrer">الموقع على الخريطة</a>}{c.website_url&&<a href={c.website_url} target="_blank" rel="noreferrer">الموقع الإلكتروني</a>}</div></article>)}</div>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>الأخصائيون المفوضون</h2><p>تظهر الملفات التي تم التحقق منها وربطها بحساب LIORVEN وتفويضها للرد فقط.</p></div><Stethoscope/></div>
      {loading?<div className="empty-state">جارٍ تحميل الدليل...</div>:professionals.length===0?<div className="empty-state">لا يوجد أخصائيون مفوضون حاليًا.</div>:<div className="physio-doctor-directory">{professionals.map(p=><article className="physio-doctor-card" key={p.id}><div><b>{p.full_name}</b><small>{p.specialty}{p.city?" · "+p.city:""}</small>{p.qualifications&&<small>المؤهلات: {p.qualifications}</small>}{p.experience_years!==null&&<small>الخبرة: {p.experience_years} سنة</small>}</div><span className="physio-status verified">مفوض للرد</span></article>)}</div>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>إرسال استفسار خاص</h2><p>اختر اللاعب ثم اختر الأخصائي بنفسك.</p></div><LockKeyhole/></div>
      {!players.length?<div className="empty-state">لا يوجد ملف لاعب معتمد مرتبط بحسابك أو بحساب ولي الأمر المخوّل.</div>:!professionals.length?<div className="empty-state">لا يمكن إرسال استفسار حتى يتوفر أخصائي مفوض.</div>:<form className="physio-form" onSubmit={submit}><div className="physio-grid">
        <label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>
        <label>الأخصائي المختار<select value={profileId} onChange={e=>setProfileId(e.target.value)}>{professionals.map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.specialty}{p.city?" · "+p.city:""}</option>)}</select></label>
        <label className="full">موضوع الاستفسار<input required minLength="3" maxLength="160" value={subject} onChange={e=>setSubject(e.target.value)}/></label>
        <label className="full">تفاصيل الاستفسار<textarea required minLength="10" maxLength="3000" rows="4" value={question} onChange={e=>setQuestion(e.target.value)}/></label>
      </div><label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> أوافق على إرسال هذا الاستفسار الخاص إلى الأخصائي المختار فقط.</label>
      {selectedPlayer?.is_minor&&!minorSubmittingAsPlayer&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على إرسال استفسار اللاعب القاصر.</label>}
      {minorSubmittingAsPlayer&&<div className="notice" role="note">يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل بعد تسجيل الدخول.</div>}
      {adultSubmittingAsGuardian&&<div className="notice" role="note">اللاعب البالغ يرسل الاستفسار من حسابه بنفسه.</div>}
      <button className="btn primary" disabled={busy||loading||minorSubmittingAsPlayer||adultSubmittingAsGuardian}>{busy?"جارٍ الإرسال...":"إرسال الاستفسار بسرية"}</button></form>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>استفساراتي وردود الأخصائيين</h2><p>لا تظهر هذه الردود لبقية اللاعبين.</p></div><LockKeyhole/></div>
      {inquiries.length===0?<div className="empty-state">لا توجد استفسارات سابقة.</div>:inquiries.map(q=><article className="support-inquiry" key={q.id}><b>{q.subject}</b><small>{q.status==="answered"?"تم الرد":q.status==="closed"?"مغلق":"قيد المتابعة"} · {new Date(q.created_at).toLocaleString("ar-EG")}</small>{q.response&&<p>{q.response}</p>}</article>)}
    </section>
    <section className="panel support-scope"><b>حدود الخدمة</b><p>الدليل لا يقدم تشخيصًا آليًا أو طوارئ طبية. في الحالات العاجلة يجب التواصل مباشرة مع جهة طبية مناسبة.</p></section>
  </div>;
}

function PhysiotherapyNetwork() {
  const [tab,setTab]=useState("invites");
  const [invites,setInvites]=useState([]);
  const [profiles,setProfiles]=useState([]);
  const [inquiries,setInquiries]=useState([]);
  const [centers,setCenters]=useState([]);
  const [centerSpecialists,setCenterSpecialists]=useState([]);
  const [centerLinkDrafts,setCenterLinkDrafts]=useState({});
  const [centerForm,setCenterForm]=useState({center_name:"",country:"مصر",governorate:"",city:"",address:"",map_url:"",contact_phone:"",contact_email:"",website_url:"",opening_hours:"",booking_methods:"",specialties:"",services:"",languages:"العربية",remote_consultations:false});
  const [loading,setLoading]=useState(false);
  const [notice,setNotice]=useState("");
  const [search,setSearch]=useState("");
  const [delegationLimit,setDelegationLimit]=useState(20);
  const [delegationBusy,setDelegationBusy]=useState(false);
  const [invite,setInvite]=useState({name:"",email:"",phone:"",city:"",specialty:"علاج طبيعي رياضي",note:""});
  const [profile,setProfile]=useState({full_name:"",city:"",specialty:"",qualifications:"",license_number:"",experience_years:"",bio:""});
  const connected=Boolean(supabase);
  async function refresh(){
    if(!supabase){setNotice("يلزم إعداد اتصال Supabase لعرض الشبكة وحفظ بياناتها بأمان. لم يتم حفظ أي بيانات محليًا.");return;}
    setLoading(true);setNotice("");
    const [i,p,settings,q,c,links]=await Promise.all([
      supabase.from("platform_physiotherapist_invites").select("id,invitee_name,email,phone,city,specialty,note,status,created_at,sent_at").order("created_at",{ascending:false}).limit(300),
      supabase.from("platform_physiotherapist_profiles").select("id,user_id,full_name,city,specialty,qualifications,license_number,experience_years,bio,verification_status,response_delegated,response_delegated_at,created_at").order("created_at",{ascending:false}).limit(300),
      supabase.from("platform_physiotherapy_settings").select("max_delegated_responders").eq("id",1).maybeSingle(),
      supabase.from("platform_physiotherapy_inquiries").select("id,requester_id,subject,question,requester_is_minor,guardian_consent_confirmed,assigned_profile_id,status,response,created_at").order("created_at",{ascending:false}).limit(200),
      supabase.from("platform_medical_centers").select("id,center_name,country,governorate,city,address,contact_phone,contact_email,specialties,services,languages,verification_status,is_published,created_at").order("created_at",{ascending:false}).limit(300),
      supabase.from("platform_medical_center_specialists").select("id,center_id,physiotherapist_profile_id,employment_label,created_at").order("created_at",{ascending:false}).limit(1000)
    ]);
    if(i.error||p.error||settings.error||q.error||c.error||links.error){setNotice("تعذر تحميل الشبكة. "+(i.error?.message||p.error?.message||settings.error?.message||q.error?.message||c.error?.message||links.error?.message));}
    else {setInvites(i.data||[]);setProfiles(p.data||[]);setInquiries(q.data||[]);setCenters(c.data||[]);setCenterSpecialists(links.data||[]);setDelegationLimit(settings.data?.max_delegated_responders??20);setNotice("تم تحميل ملفات الأخصائيين والمراكز الطبية وروابط الأخصائيين والدعوات والاستفسارات.");}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[]);
  async function addCenter(e){
    e.preventDefault();if(!supabase)return;
    const {data:userResult,error:userError}=await supabase.auth.getUser();
    if(userError||!userResult?.user){setNotice("يلزم تسجيل الدخول قبل إضافة مركز.");return;}
    if(!centerForm.center_name.trim()||!centerForm.country.trim()||!centerForm.city.trim()){setNotice("اسم المركز والدولة والمدينة بيانات مطلوبة.");return;}
    const split=(value)=>value.split(/[،,]/).map(x=>x.trim()).filter(Boolean).slice(0,30);
    setLoading(true);
    const payload={created_by:userResult.user.id,center_name:centerForm.center_name.trim(),country:centerForm.country.trim(),governorate:centerForm.governorate.trim()||null,city:centerForm.city.trim(),address:centerForm.address.trim()||null,map_url:centerForm.map_url.trim()||null,contact_phone:centerForm.contact_phone.trim()||null,contact_email:centerForm.contact_email.trim()||null,website_url:centerForm.website_url.trim()||null,opening_hours:centerForm.opening_hours.trim()?{note:centerForm.opening_hours.trim()}: {},booking_methods:split(centerForm.booking_methods),specialties:split(centerForm.specialties),services:split(centerForm.services),languages:split(centerForm.languages),remote_consultations:centerForm.remote_consultations,verification_status:"pending",is_published:false};
    const {error}=await supabase.from("platform_medical_centers").insert(payload);
    setLoading(false);
    if(error)setNotice("تعذر تسجيل المركز: "+error.message);
    else{setCenterForm({center_name:"",country:"مصر",governorate:"",city:"",address:"",map_url:"",contact_phone:"",contact_email:"",website_url:"",opening_hours:"",booking_methods:"",specialties:"",services:"",languages:"العربية",remote_consultations:false});setNotice("تم تسجيل المركز بحالة انتظار المراجعة، ولن يظهر في الدليل العام قبل التحقق والاعتماد.");await refresh();}
  }
  async function linkCenterSpecialist(centerId){
    const profileId=centerLinkDrafts[centerId];
    const specialist=profiles.find(p=>p.id===profileId);
    if(!specialist||specialist.verification_status!=="verified"){setNotice("اختر أخصائيًا موثقًا قبل الربط.");return;}
    setLoading(true);const {error}=await supabase.from("platform_medical_center_specialists").insert({center_id:centerId,physiotherapist_profile_id:profileId});setLoading(false);
    if(error){setNotice(error.code==="23505"?"الأخصائي مرتبط بهذا المركز بالفعل.":"تعذر ربط الأخصائي: "+error.message);return;}
    setCenterLinkDrafts(prev=>({...prev,[centerId]:""}));setNotice("تم ربط الأخصائي بالمركز.");await refresh();
  }
  async function unlinkCenterSpecialist(linkId){
    if(!window.confirm("هل تريد إلغاء ربط الأخصائي بالمركز؟"))return;
    setLoading(true);const {error}=await supabase.from("platform_medical_center_specialists").delete().eq("id",linkId);setLoading(false);
    setNotice(error?"تعذر إلغاء الربط: "+error.message:"تم إلغاء ربط الأخصائي بالمركز.");if(!error)await refresh();
  }
  async function reviewCenter(id,status){
    if(!supabase)return;
    const {data:userResult,error:userError}=await supabase.auth.getUser();
    if(userError||!userResult?.user){setNotice("تعذر التحقق من جلسة الإدارة.");return;}
    const patch=status==="verified"?{verification_status:"verified",is_published:true,verified_at:new Date().toISOString(),verified_by:userResult.user.id,verification_notes:null}:{verification_status:status,is_published:false,verified_at:null,verified_by:null};
    setLoading(true);const {error}=await supabase.from("platform_medical_centers").update(patch).eq("id",id);setLoading(false);
    setNotice(error?"تعذر تحديث اعتماد المركز: "+error.message:status==="verified"?"تم اعتماد المركز ونشره في الدليل العام.":"تم إيقاف نشر المركز.");
    if(!error)await refresh();
  }
  async function addInvite(e){e.preventDefault();if(!supabase)return;if(!invite.name.trim()||(!invite.email.trim()&&!invite.phone.trim())){setNotice("اكتب اسم الأخصائي وبريدًا إلكترونيًا أو رقم هاتف واحدًا على الأقل.");return;}
    setLoading(true);const {error}=await supabase.from("platform_physiotherapist_invites").insert({invitee_name:invite.name.trim(),email:invite.email.trim()||null,phone:invite.phone.trim()||null,city:invite.city.trim()||null,specialty:invite.specialty.trim()||null,note:invite.note.trim()||null,status:"draft"});setLoading(false);
    if(error)setNotice("تعذر حفظ الدعوة: "+error.message);else{setInvite({name:"",email:"",phone:"",city:"",specialty:"علاج طبيعي رياضي",note:""});setNotice("تم إنشاء سجل الدعوة. لم تُرسل رسالة تلقائيًا؛ يمكنك نسخ نص الدعوة وإرساله بنفسك.");await refresh();}}
  async function updateInvite(id,status){if(!supabase)return;setLoading(true);const patch={status,...(status==="sent"?{sent_at:new Date().toISOString()}:{})};const {error}=await supabase.from("platform_physiotherapist_invites").update(patch).eq("id",id);setLoading(false);setNotice(error?"تعذر تحديث الدعوة: "+error.message:"تم تحديث حالة الدعوة.");if(!error)await refresh();}
  async function addProfile(e){e.preventDefault();if(!supabase)return;if(!profile.full_name.trim()||!profile.specialty.trim()){setNotice("الاسم والتخصص مطلوبان.");return;}setLoading(true);const payload={full_name:profile.full_name.trim(),city:profile.city.trim()||null,specialty:profile.specialty.trim(),qualifications:profile.qualifications.trim()||null,license_number:profile.license_number.trim()||null,experience_years:profile.experience_years===""?null:Number(profile.experience_years),bio:profile.bio.trim()||null,verification_status:"pending"};const {error}=await supabase.from("platform_physiotherapist_profiles").insert(payload);setLoading(false);if(error)setNotice("تعذر إنشاء الملف: "+error.message);else{setProfile({full_name:"",city:"",specialty:"",qualifications:"",license_number:"",experience_years:"",bio:""});setNotice("تم إنشاء الملف بحالة بانتظار التحقق. لا يظهر كأخصائي معتمد قبل مراجعة المستندات.");await refresh();}}
  async function updateProfile(id,verification_status){if(!supabase)return;setLoading(true);const {error}=await supabase.from("platform_physiotherapist_profiles").update({verification_status}).eq("id",id);setLoading(false);setNotice(error?"تعذر تحديث الاعتماد: "+error.message:"تم تحديث حالة الملف.");if(!error)await refresh();}
  async function linkPhysiotherapistAccount(profileId){
    const email=window.prompt("اكتب البريد الإلكتروني المستخدم في حساب LIORVEN للطبيب:");
    if(email===null)return;
    if(!email.trim()||!email.includes("@")){setNotice("اكتب بريدًا إلكترونيًا صحيحًا للحساب.");return;}
    setLoading(true);const {error}=await supabase.rpc("link_physiotherapist_account_by_email",{p_profile_id:profileId,p_email:email.trim().toLowerCase()});setLoading(false);
    if(error)setNotice("تعذر ربط حساب الطبيب: "+error.message);else{setNotice("تم ربط الملف بحساب LIORVEN. يمكن للطبيب الدخول بنفس البريد بعد تسجيل الدخول.");await refresh();}
  }
  async function setDelegation(profileId,enabled){
    if(!supabase)return;setDelegationBusy(true);setNotice("");
    const {error}=await supabase.rpc("set_physiotherapist_response_delegation",{p_profile_id:profileId,p_enabled:enabled});
    setDelegationBusy(false);
    if(error)setNotice("تعذر تغيير التفويض: "+error.message);else{setNotice(enabled?"تم منح الطبيب صلاحية الرد ضمن الحد المسموح.":"تم إلغاء صلاحية الرد.");await refresh();}
  }
  async function saveDelegationLimit(value){
    const n=Number(value);if(!Number.isInteger(n)||n<0||n>500){setNotice("الحد يجب أن يكون رقمًا صحيحًا من 0 إلى 500.");return;}
    if(!supabase)return;setDelegationBusy(true);const {error}=await supabase.rpc("set_physiotherapy_delegation_limit",{p_limit:n});setDelegationBusy(false);
    if(error)setNotice("تعذر تحديث الحد: "+error.message);else{setDelegationLimit(n);setNotice("تم تحديث الحد الأقصى للتفويض.");await refresh();}
  }
  async function copyInvite(row){const message=`مرحبًا ${row.invitee_name}،\nندعوك للانضمام إلى شبكة LIORVEN للعلاج الطبيعي، وهي شبكة مهنية للتواصل مع اللاعبين والمؤسسات الرياضية وفق ضوابط الخصوصية والتحقق من المؤهلات. إذا رغبت في الانضمام، يرجى الرد على هذه الدعوة لاستكمال التسجيل ومراجعة المؤهلات.\nتحياتنا، LIORVEN`;try{await navigator.clipboard.writeText(message);setNotice("تم نسخ نص الدعوة. أرسله يدويًا عبر وسيلة التواصل المناسبة.");}catch{setNotice("تعذر النسخ التلقائي في هذا المتصفح؛ جرّب من اتصال آمن أو انسخ نص الدعوة يدويًا.");}}
  const filtered=profiles.filter(p=>`${p.full_name} ${p.city||""} ${p.specialty}`.toLowerCase().includes(search.toLowerCase()));
  const statusLabel={draft:"مسودة",sent:"تم إرسالها يدويًا",accepted:"قبل الدعوة",declined:"رفض الدعوة",cancelled:"ملغاة"};
  const verifyLabel={pending:"بانتظار التحقق",verified:"تم التحقق من المؤهلات",suspended:"موقوف"};
  return <div className="physio-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN MEDICAL & RECOVERY</div><h1>المركز العالمي للعلاج الطبيعي والتأهيل الرياضي</h1><p>LIORVEN MEDICAL & RECOVERY · إدارة المراكز والأخصائيين والتحقق المهني.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading?"جارٍ التحديث...":"تحديث"}</button></div>
    <div className="physio-notice"><ShieldCheck size={19}/><div><b>شبكة مهنية وليست خدمة تشخيص أو علاج عن بُعد</b><p>المرحلة الحالية لا تجمع تشخيصات أو سجلات إصابات أو ملفات صحية للاعبين. بيانات التواصل والمؤهلات هنا إدارية وخاصة بمالك المنصة.</p></div></div>
    {!connected&&<div className="notice cloud-error">لا يوجد اتصال بقاعدة البيانات. تم تعطيل الحفظ المحلي عمدًا لحماية بيانات الأخصائيين.</div>}
    {notice&&<div className="notice" role="status">{notice}</div>}
    <div className="physio-tabs"><button className={tab==="invites"?"active":""} onClick={()=>setTab("invites")}>الدعوات ({invites.length})</button><button className={tab==="profiles"?"active":""} onClick={()=>setTab("profiles")}>الملفات المهنية ({profiles.length})</button><button className={tab==="add"?"active":""} onClick={()=>setTab("add")}>إضافة أخصائي</button><button className={tab==="centers"?"active":""} onClick={()=>setTab("centers")}>المراكز الطبية ({centers.length})</button><button className={tab==="inquiries"?"active":""} onClick={()=>setTab("inquiries")}>صندوق الاستفسارات ({inquiries.length})</button></div>
    {tab==="invites"&&<><form className="panel physio-form" onSubmit={addInvite}><div className="panel-head"><div><h2>إنشاء دعوة انضمام</h2><p>يُحفظ سجل الدعوة، ثم ترسلها يدويًا. لا توجد خدمة إرسال بريد أو SMS متصلة حاليًا.</p></div><Mail/></div><div className="physio-grid"><label>اسم الأخصائي *<input value={invite.name} onChange={e=>setInvite({...invite,name:e.target.value})} required maxLength="120"/></label><label>البريد الإلكتروني<input type="email" value={invite.email} onChange={e=>setInvite({...invite,email:e.target.value})} maxLength="254"/></label><label>رقم الهاتف<input value={invite.phone} onChange={e=>setInvite({...invite,phone:e.target.value})} maxLength="40"/></label><label>المحافظة<input value={invite.city} onChange={e=>setInvite({...invite,city:e.target.value})} maxLength="100"/></label><label>التخصص<input value={invite.specialty} onChange={e=>setInvite({...invite,specialty:e.target.value})} maxLength="120"/></label><label className="full">ملاحظة داخلية<textarea value={invite.note} onChange={e=>setInvite({...invite,note:e.target.value})} maxLength="1000" rows="2"/></label></div><button className="btn primary" disabled={!connected||loading}>حفظ الدعوة</button></form>
      <section className="panel"><div className="panel-head"><div><h2>سجل الدعوات</h2><p>تحديث الحالة يدوي بعد التواصل مع الأخصائي.</p></div><Users/></div>{invites.length===0?<div className="empty-state">لا توجد دعوات مسجلة حتى الآن.</div>:invites.map(row=><article className="physio-row" key={row.id}><div><b>{row.invitee_name}</b><small>{[row.specialty,row.city,row.email,row.phone].filter(Boolean).join(" · ")}</small><small>تاريخ التسجيل: {new Date(row.created_at).toLocaleDateString("ar-EG")}</small></div><div className="physio-row-actions"><span className={`physio-status ${row.status}`}>{statusLabel[row.status]||row.status}</span><button className="btn secondary small" onClick={()=>copyInvite(row)}>نسخ نص الدعوة</button><select aria-label="حالة الدعوة" value={row.status} disabled={loading} onChange={e=>updateInvite(row.id,e.target.value)}>{Object.entries(statusLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div></article>)}</section></>}
    {tab==="profiles"&&<section className="panel"><div className="panel-head"><div><h2>دليل الأخصائيين</h2><p>لا يُعرض أي ملف باعتباره معتمدًا إلا بعد مراجعة المؤهلات والترخيص المهني.</p></div><Search/></div><div className="physio-delegation-settings"><label>الحد الأقصى للأطباء المفوّضين<input type="number" min="0" max="500" value={delegationLimit} disabled={delegationBusy} onChange={e=>setDelegationLimit(e.target.value)} onBlur={e=>saveDelegationLimit(e.target.value)}/></label><b>المفوّضون حاليًا: {profiles.filter(x=>x.response_delegated).length} / {delegationLimit}</b><small>الصلاحية تمنحها الإدارة فقط. يجب ربط حساب LIORVEN للطبيب أولًا حتى يظهر للاعبين ويستقبل الاستفسارات.</small></div><input className="physio-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو المحافظة أو التخصص"/>{filtered.length===0?<div className="empty-state">لا توجد ملفات مطابقة.</div>:filtered.map(row=><article className="physio-row" key={row.id}><div><b>{row.full_name}</b><small>{[row.specialty,row.city,row.qualifications].filter(Boolean).join(" · ")}</small><small>رقم الترخيص: {row.license_number||"لم يسجل"} · الخبرة: {row.experience_years??"—"} سنة</small>{row.bio&&<p>{row.bio}</p>}</div><div className="physio-row-actions"><span className={`physio-status ${row.verification_status}`}>{verifyLabel[row.verification_status]||row.verification_status}</span><button className="btn secondary small" disabled={loading||Boolean(row.user_id)} onClick={()=>linkPhysiotherapistAccount(row.id)}>{row.user_id?"الحساب مرتبط":"ربط حساب الطبيب"}</button><select aria-label="حالة التحقق من الأخصائي" value={row.verification_status} disabled={loading||delegationBusy} onChange={e=>updateProfile(row.id,e.target.value)}><option value="pending">بانتظار التحقق</option><option value="verified">تم التحقق من المؤهلات</option><option value="suspended">إيقاف الملف</option></select><button className={`btn small ${row.response_delegated?"danger":"secondary"}`} disabled={loading||delegationBusy||(!row.response_delegated&&(row.verification_status!=="verified"||!row.user_id))} onClick={()=>setDelegation(row.id,!row.response_delegated)}>{row.response_delegated?"إلغاء تفويض الرد":"تفويض الرد"}</button></div></article>)}</section>}
    {tab==="centers"&&<><form className="panel physio-form" onSubmit={addCenter}><div className="panel-head"><div><h2>تسجيل مركز علاج طبيعي</h2><p>التسجيل مجاني. المركز يظل مخفيًا حتى مراجعة البيانات والتراخيص واعتماده يدويًا.</p></div><Building2/></div><div className="physio-grid"><label>اسم المركز *<input required maxLength="180" value={centerForm.center_name} onChange={e=>setCenterForm({...centerForm,center_name:e.target.value})}/></label><label>الدولة *<input required maxLength="100" value={centerForm.country} onChange={e=>setCenterForm({...centerForm,country:e.target.value})}/></label><label>المحافظة<input maxLength="100" value={centerForm.governorate} onChange={e=>setCenterForm({...centerForm,governorate:e.target.value})}/></label><label>المدينة *<input required maxLength="100" value={centerForm.city} onChange={e=>setCenterForm({...centerForm,city:e.target.value})}/></label><label className="full">العنوان التفصيلي<input maxLength="300" value={centerForm.address} onChange={e=>setCenterForm({...centerForm,address:e.target.value})}/></label><label className="full">رابط الموقع على الخريطة<input type="url" maxLength="500" value={centerForm.map_url} onChange={e=>setCenterForm({...centerForm,map_url:e.target.value})} placeholder="https://..."/></label><label>رقم التواصل<input maxLength="40" value={centerForm.contact_phone} onChange={e=>setCenterForm({...centerForm,contact_phone:e.target.value})}/></label><label>البريد الإلكتروني<input type="email" maxLength="254" value={centerForm.contact_email} onChange={e=>setCenterForm({...centerForm,contact_email:e.target.value})}/></label><label className="full">الموقع الإلكتروني<input type="url" maxLength="500" value={centerForm.website_url} onChange={e=>setCenterForm({...centerForm,website_url:e.target.value})}/></label><label className="full">مواعيد العمل<input maxLength="500" value={centerForm.opening_hours} onChange={e=>setCenterForm({...centerForm,opening_hours:e.target.value})} placeholder="يوميًا من 9 صباحًا إلى 9 مساءً"/></label><label className="full">وسائل الحجز<input maxLength="300" value={centerForm.booking_methods} onChange={e=>setCenterForm({...centerForm,booking_methods:e.target.value})} placeholder="هاتف، واتساب، حجز إلكتروني"/></label><label className="full">التخصصات (افصل بينها بفاصلة)<input maxLength="600" value={centerForm.specialties} onChange={e=>setCenterForm({...centerForm,specialties:e.target.value})} placeholder="تأهيل إصابات الملاعب، إصابات الركبة، إصابات الكتف"/></label><label className="full">الخدمات (افصل بينها بفاصلة)<input maxLength="600" value={centerForm.services} onChange={e=>setCenterForm({...centerForm,services:e.target.value})}/></label><label className="full">اللغات المتاحة (افصل بينها بفاصلة)<input maxLength="300" value={centerForm.languages} onChange={e=>setCenterForm({...centerForm,languages:e.target.value})}/></label><label className="check-row full"><input type="checkbox" checked={centerForm.remote_consultations} onChange={e=>setCenterForm({...centerForm,remote_consultations:e.target.checked})}/> يقدم المركز استشارات عن بُعد</label></div><button className="btn primary" disabled={!connected||loading}>حفظ المركز بانتظار المراجعة</button></form><section className="panel"><div className="panel-head"><div><h2>سجل المراكز وحالة التوثيق</h2><p>لا تستخدم زر الاعتماد إلا بعد مراجعة الترخيص والوثائق والتحقق من البيانات.</p></div><ShieldCheck/></div>{centers.length===0?<div className="empty-state">لا توجد مراكز مسجلة حتى الآن.</div>:centers.map(row=><article className="physio-row" key={row.id}><div><b>{row.center_name}</b><small>{[row.city,row.governorate,row.country].filter(Boolean).join(" · ")}</small><small>{row.contact_phone||"لا يوجد هاتف"} · {row.contact_email||"لا يوجد بريد"}</small><small>التخصصات: {(row.specialties||[]).join("، ")||"لم تحدد"}</small></div><div className="physio-row-actions"><span className={`physio-status ${row.verification_status}`}>{row.verification_status==="verified"?"موثق":row.verification_status==="rejected"?"مرفوض":row.verification_status==="suspended"?"موقوف":"بانتظار المراجعة"}</span>{row.is_published&&<span className="medical-center-verified">منشور</span>}<button className="btn small primary" disabled={loading||row.verification_status==="verified"} onClick={()=>reviewCenter(row.id,"verified")}>اعتماد ونشر</button><button className="btn small secondary" disabled={loading||(!row.is_published&&row.verification_status==="suspended")} onClick={()=>reviewCenter(row.id,"suspended")}>إيقاف النشر</button></div></article>)}</section></>}
    {tab==="centers"&&<section className="panel"><div className="panel-head"><div><h2>ربط الأخصائيين بالمراكز</h2><p>يمكن ربط الأخصائيين الذين تم التحقق من مؤهلاتهم فقط. هذا الربط لا يمنحهم صلاحيات إضافية على بيانات اللاعبين.</p></div><Stethoscope/></div>{centers.length===0?<div className="empty-state">سجل مركزًا أولًا لبدء الربط.</div>:centers.map(center=><article className="physio-row" key={center.id}><div><b>{center.center_name}</b><small>{[center.city,center.country].filter(Boolean).join(" · ")}</small>{centerSpecialists.filter(x=>x.center_id===center.id).map(link=>{const person=profiles.find(p=>p.id===link.physiotherapist_profile_id);return <div className="medical-center-linked-specialist" key={link.id}><span>{person?.full_name||"ملف أخصائي غير متاح"}{person?.specialty?" · "+person.specialty:""}</span><button className="btn small danger" disabled={loading} onClick={()=>unlinkCenterSpecialist(link.id)}>إلغاء الربط</button></div>})}</div><div className="physio-row-actions"><select aria-label={"اختيار أخصائي للمركز "+center.center_name} value={centerLinkDrafts[center.id]||""} onChange={e=>setCenterLinkDrafts(prev=>({...prev,[center.id]:e.target.value}))}><option value="">اختر أخصائيًا موثقًا</option>{profiles.filter(p=>p.verification_status==="verified").map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.specialty}</option>)}</select><button className="btn small secondary" disabled={loading||!centerLinkDrafts[center.id]} onClick={()=>linkCenterSpecialist(center.id)}>ربط الأخصائي</button></div></article>)}</section>}
    {tab==="inquiries"&&<section className="panel"><div className="panel-head"><div><h2>متابعة استفسارات العلاج الطبيعي</h2><p>أنت تعتمد وتفوض الأطباء مسبقًا؛ اللاعب أو ولي أمره يختار الطبيب بنفسه عند إرسال الاستفسار. هذه الشاشة للمتابعة والرقابة فقط.</p></div><ShieldCheck/></div>{inquiries.length===0?<div className="empty-state">لا توجد استفسارات حتى الآن. سيظهر هنا سجل الاستفسارات التي اختار أصحابها أطباءها بأنفسهم.</div>:inquiries.map(q=><article className="physio-row" key={q.id}><div><b>{q.subject}</b><small>{new Date(q.created_at).toLocaleString("ar-EG")} · {q.requester_is_minor?"قاصر":"بالغ"} · {q.guardian_consent_confirmed?"موافقة ولي الأمر مسجلة":"بالغ"}</small><p>{q.question}</p>{q.response&&<p><b>رد الطبيب:</b> {q.response}</p>}</div><div className="physio-row-actions"><span className={`physio-status ${q.status}`}>{q.status==="new"?"جديد":q.status==="assigned"?"اختار الطبيب":q.status==="answered"?"تم الرد":"مغلق"}</span><small>{q.assigned_profile_id?"اختار صاحب الاستفسار طبيبًا مفوضًا":"استفسار قديم لم يُحدد له طبيب"}</small></div></article>)}</section>}
    {tab==="add"&&<form className="panel physio-form" onSubmit={addProfile}><div className="panel-head"><div><h2>إضافة ملف مهني</h2><p>أضف الأخصائي بعد قبوله الدعوة. يبدأ الملف بانتظار التحقق.</p></div><Stethoscope/></div><div className="physio-grid"><label>الاسم بالكامل *<input required maxLength="120" value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})}/></label><label>المحافظة<input maxLength="100" value={profile.city} onChange={e=>setProfile({...profile,city:e.target.value})}/></label><label>التخصص *<input required maxLength="120" value={profile.specialty} onChange={e=>setProfile({...profile,specialty:e.target.value})} placeholder="مثال: تأهيل إصابات الملاعب"/></label><label>المؤهل والشهادات<input maxLength="500" value={profile.qualifications} onChange={e=>setProfile({...profile,qualifications:e.target.value})}/></label><label>رقم الترخيص/القيد المهني<input maxLength="100" value={profile.license_number} onChange={e=>setProfile({...profile,license_number:e.target.value})}/></label><label>سنوات الخبرة<input type="number" min="0" max="70" value={profile.experience_years} onChange={e=>setProfile({...profile,experience_years:e.target.value})}/></label><label className="full">نبذة مهنية<textarea rows="3" maxLength="1500" value={profile.bio} onChange={e=>setProfile({...profile,bio:e.target.value})}/></label></div><button className="btn primary" disabled={!connected||loading}>حفظ الملف بانتظار التحقق</button></form>}
    <section className="panel physio-rules"><h2>ضوابط الشبكة</h2><ul><li>الدعوة لا تعني اعتماد الأخصائي أو إثبات مؤهلاته.</li><li>صلاحية الرد منفصلة عن توثيق الحساب، ولا تمنح إلا من مالك المنصة للطبيب الموثّق، مع حد أقصى قابل للتعديل.</li><li>إلغاء التفويض يمنع الطبيب من الردود الجديدة؛ ولا يمنحه الوصول إلى ملفات اللاعبين أو بياناتهم الصحية.</li><li>لا يُمنح الأخصائي وصولًا إلى ملفات اللاعبين أو بياناتهم الصحية بمجرد الانضمام.</li><li>أي خدمة مستقبلية تتضمن بيانات صحية تحتاج موافقة صريحة وصلاحيات منفصلة ومراجعة قانونية وأمنية.</li><li>لا يوجد إرسال دعوات تلقائي بالبريد أو الرسائل القصيرة في هذه النسخة؛ النسخ والإرسال يدوي.</li></ul></section>
  </div>;
}

function PlatformAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [management, setManagement] = useState(null);
  const [security, setSecurity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("لوحة المالك تستخدم إجراءات خادمية تتحقق من دور مالك المنصة.");
  const [filter, setFilter] = useState("all");
  const [eventSeverity, setEventSeverity] = useState("all");
  const [eventType, setEventType] = useState("all");
  const [eventSearch, setEventSearch] = useState("");
  async function refresh() {
    if (!supabase) { setNotice("يلزم إعداد اتصال Supabase لتشغيل لوحة المالك."); return; }
    setLoading(true); setNotice("");
    const [overview, controls, securityResult] = await Promise.all([
      supabase.rpc("get_platform_admin_overview"),
      supabase.rpc("get_platform_admin_management"),
      supabase.rpc("get_platform_security_snapshot")
    ]);
    if (overview.error || controls.error || securityResult.error) {
      setStats(null); setManagement(null); setSecurity(null);
      setNotice("تعذر تحميل لوحة الإدارة. تأكد من تطبيق Migrations 015–018 ومنح دور platform_owner بطريقة إدارية آمنة. " + (overview.error?.message || controls.error?.message || ""));
    } else {
      setStats(overview.data); setManagement(controls.data); setSecurity(securityResult.data);
      setNotice("تم تحميل لوحة الإدارة وملخص سجل التدقيق عبر صلاحية مالك المنصة.");
    }
    setLoading(false);
  }
  useEffect(() => { refresh(); }, []);
  async function changeOrganizationStatus(org, nextStatus) {
    const action = nextStatus === "suspended" ? "تعليق المؤسسة" : "إعادة تفعيل المؤسسة";
    const reason = window.prompt(`${action}: ${org.name}\nاكتب سببًا واضحًا (5 أحرف على الأقل):`);
    if (reason === null) return;
    if (reason.trim().length < 5) { setNotice("لم يتم تنفيذ العملية: السبب مطلوب وبحد أدنى 5 أحرف."); return; }
    setLoading(true); setNotice("");
    const { error } = await supabase.rpc("set_platform_organization_status", {
      p_organization_id: org.id, p_new_status: nextStatus, p_reason: reason.trim()
    });
    if (error) setNotice("فشلت العملية: " + error.message);
    else { setNotice("تم تحديث حالة المؤسسة وتسجيل العملية في سجل المراجعة."); await refresh(); }
    setLoading(false);
  }
  const tiles = [
    ["إجمالي المؤسسات", stats?.organizations_total, Building2], ["الأكاديميات", stats?.academies_total, Users],
    ["الأندية", stats?.clubs_total, Trophy], ["الفرق", stats?.teams_total, ClipboardList],
    ["اللاعبون", stats?.players_total, UserRound], ["المدربون", stats?.coaches_total, UserRound],
    ["المؤسسات النشطة", stats?.organizations_active, CheckCircle2], ["المؤسسات المعلقة", stats?.organizations_suspended, AlertCircle]
  ];
  const organizations = (management?.organizations || []).filter(o => filter === "all" || o.status === filter || o.organization_type === filter);
  const months = management?.registrations_by_month || [];
  const maxMonth = Math.max(1, ...months.map(x => Number(x.count) || 0));
  const securityEvents = (security?.recent_events || []).filter(event =>
    (eventSeverity === "all" || event.severity === eventSeverity) &&
    (eventType === "all" || event.event_type === eventType) &&
    (!eventSearch.trim() || `${event.summary || ""} ${event.event_type || ""}`.toLowerCase().includes(eventSearch.trim().toLowerCase()))
  );
  return <div className="platform-admin-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PLATFORM CONTROL</div><h1>إدارة LIORVEN المركزية</h1><p>متابعة المؤسسات المسجلة وإدارة حالتها ومديريها.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading ? "جارٍ التحديث..." : "تحديث البيانات"}</button></div>
    <div className="platform-admin-notice"><ShieldCheck size={19}/><span>إدارة المالك لا تعرض بيانات اللاعبين الشخصية. التسجيل العام مغلق حاليًا؛ طلبات انضمام المؤسسات والصفحات تخضع لمراجعة وموافقة مالك المنصة.</span></div>
    {notice && <div className="notice" role="status"><p>{notice}</p></div>}
    <div className="platform-stat-grid">{tiles.map(([label,value,Icon])=><div className="panel platform-stat" key={label}><Icon size={20}/><small>{label}</small><strong>{value == null ? "—" : Number(value).toLocaleString("ar-EG")}</strong></div>)}</div>
    <section className="panel platform-section"><div className="platform-section-head"><div><h2>نمو التسجيل – آخر 6 أشهر</h2><p>عدد المؤسسات التي أُنشئت في كل شهر.</p></div></div>
      {months.length ? <div className="platform-months">{months.map(m=><div className="platform-month" key={m.month}><span>{m.month}</span><div><i style={{width:`${Math.max(3,(Number(m.count)||0)/maxMonth*100)}%`}}/></div><b>{Number(m.count).toLocaleString("ar-EG")}</b></div>)}</div> : <p className="platform-empty">لا توجد بيانات شهرية متاحة بعد.</p>}
    </section>
    <section className="panel platform-section"><div className="platform-section-head"><div><h2>المؤسسات المسجلة</h2><p>آخر 100 مؤسسة. يمكن تعليق المؤسسة أو إعادة تفعيلها بسبب موثق.</p></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">كل المؤسسات</option><option value="active">النشطة</option><option value="suspended">المعلقة</option><option value="global_platform">المنصة الرياضية العالمية</option><option value="academy">الأكاديميات</option><option value="club">الأندية</option></select></div>
      <div className="platform-org-list">{organizations.map(org=><article className="platform-org" key={org.id}><div className="platform-org-main"><b>{org.name}</b><small>{org.organization_type === "global_platform" ? "منصة رياضية عالمية" : org.organization_type === "club" ? "نادي" : "أكاديمية"} · {new Date(org.created_at).toLocaleDateString("ar-EG")} · {Number(org.manager_count||0).toLocaleString("ar-EG")} مدير</small><span className={`platform-org-status ${org.status}`}>{org.status === "suspended" ? "معلقة" : org.status === "active" ? "نشطة" : org.status}</span>{(org.managers||[]).length>0 && <div className="platform-manager-list">{org.managers.map(m=><small key={m.user_id}>مدير: {m.display_name} · {m.status === "active" ? "نشط" : m.status}</small>)}</div>}</div><div className="platform-org-actions">{org.status === "suspended" ? <button className="btn secondary" disabled={loading} onClick={()=>changeOrganizationStatus(org,"active")}>إعادة التفعيل</button> : <button className="btn danger" disabled={loading} onClick={()=>changeOrganizationStatus(org,"suspended")}>تعليق المؤسسة</button>}</div></article>)}{!organizations.length && <p className="platform-empty">لا توجد مؤسسات مطابقة للفلتر.</p>}</div>
    </section>
    <section className="panel platform-section"><div className="platform-section-head"><div><h2>آخر عمليات الإدارة</h2><p>سجل تدقيق لقرارات تغيير حالة المؤسسات، وتظهر نسختها في سجل أحداث الأمان.</p></div></div><div className="platform-org-list">{(management?.audit_events||[]).map((event,i)=><article className="platform-audit" key={`${event.organization_id}-${event.created_at}-${i}`}><b>{event.new_status === "suspended" ? "تعليق مؤسسة" : "إعادة تفعيل مؤسسة"}</b><small>{event.reason}</small><small>{new Date(event.created_at).toLocaleString("ar-EG")}</small></article>)}{!(management?.audit_events||[]).length && <p className="platform-empty">لا توجد عمليات إدارية مسجلة حتى الآن.</p>}</div></section>
    <section className="panel platform-section platform-security-section"><div className="platform-section-head"><div><h2>مركز أمان المنصة</h2><p>مؤشرات مؤكدة من سجل عمليات الإدارة، وليست فحص اختراق شاملًا.</p></div><span className="platform-security-chip">سجل تدقيق محمي</span></div>
      <div className="platform-security-grid"><div><small>عمليات إدارية مسجلة خلال 30 يومًا</small><b>{security?.events_30d == null ? "—" : Number(security.events_30d).toLocaleString("ar-EG")}</b></div><div><small>آخر عملية إدارية</small><b>{security?.last_event_at ? new Date(security.last_event_at).toLocaleString("ar-EG") : "لا توجد"}</b></div><div><small>حماية سجل التدقيق</small><b>{security?.audit_table_protected ? "تعديل/حذف مباشر محظور" : "تحتاج Migration 017"}</b></div></div>
      <div className="platform-security-notes"><p><ShieldCheck size={16}/> الوصول إلى سجل الأحداث يتم عبر RPC تتحقق من دور مالك المنصة.</p><p><LockKeyhole size={16}/> Migration 018 تضيف سجل أحداث مشتقًا من قرارات الإدارة مع منع التعديل والحذف المباشر.</p><p><AlertCircle size={16}/> هذه أحداث إدارية موثقة فقط؛ ليست مراقبة لمحاولات الدخول أو كشف اختراق لحظي.</p></div>
      <div className="platform-event-list"><div className="platform-event-toolbar"><h3>أحداث الأمان الإدارية</h3><span>{securityEvents.length} من {(security?.recent_events||[]).length}</span></div><div className="platform-event-filters"><input aria-label="بحث في أحداث الأمان" value={eventSearch} onChange={e=>setEventSearch(e.target.value)} placeholder="ابحث في وصف الحدث..."/><select aria-label="تصفية حسب مستوى الحدث" value={eventSeverity} onChange={e=>setEventSeverity(e.target.value)}><option value="all">كل المستويات</option><option value="warning">تنبيهات إدارية</option><option value="info">معلومات</option></select><select aria-label="تصفية حسب نوع الحدث" value={eventType} onChange={e=>setEventType(e.target.value)}><option value="all">كل الأحداث</option><option value="organization_suspended">تعليق مؤسسة</option><option value="organization_reactivated">إعادة تفعيل مؤسسة</option></select></div>{securityEvents.map((event,i)=><article className="platform-event" key={`${event.occurred_at}-${event.event_type}-${i}`}><span className={`platform-event-severity ${event.severity}`}>{event.severity === "warning" ? "تنبيه إداري" : "معلومة"}</span><div><b>{event.summary}</b><small>{new Date(event.occurred_at).toLocaleString("ar-EG")}</small></div></article>)}{!(security?.recent_events||[]).length && <p className="platform-empty">لا توجد أحداث أمنية إدارية مسجلة بعد.</p>}{(security?.recent_events||[]).length>0 && !securityEvents.length && <p className="platform-empty">لا توجد أحداث تطابق البحث والتصفية.</p>}</div>
    </section>
    <div className="panel platform-admin-rules"><h2>ضوابط إدارة المنصة</h2><ul><li>التسجيل العام مغلق حاليًا؛ لا يُفتح تسجيل المؤسسات أو الجمهور إلا بقرار مستقل من مالك المنصة.</li><li>التعليق لا يُستخدم بسبب رفض خدمة مدفوعة، ويستلزم سببًا واضحًا.</li><li>كل تغيير حالة يتم عبر RPC محمية ويسجل في سجل تدقيق غير متاح للتعديل المباشر من الواجهة.</li><li>مديرو المؤسسات معروضون بالاسم وحالة العضوية فقط؛ لا تعرض هذه الصفحة بيانات اللاعبين.</li><li>مراقبة محاولات تسجيل الدخول والهجمات تحتاج ربط سجلات Auth/مزود مراقبة؛ هذه النسخة لا تدّعي توفرها.</li></ul></div>
    <div className="platform-admin-warning"><AlertCircle size={18}/><p>لوحة المالك متصلة بإجراءات قاعدة بيانات محمية. أحداث الأمان المعروضة هنا مشتقة من قرارات الإدارة فقط؛ محاولات الدخول الفاشلة ومراقبة Auth اللحظية غير متصلة.</p></div>
  </div>;
}


function ClubNewsPagesCenter({ user, isOwner = false }) {
  const [tab,setTab]=useState("directory");
  const [directoryType,setDirectoryType]=useState("all");
  const [pages,setPages]=useState([]);
  const [mine,setMine]=useState([]);
  const [applications,setApplications]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [draft,setDraft]=useState({page_type:"club",page_name:"",source_page_url:"",city:"",age_groups:"",description:"",contact_name:"",contact_phone:"",contact_email:user?.email||""});
  const statusLabels={submitted:"طلب جديد",reviewing:"قيد المراجعة",in_progress:"قيد الموافقة والتنفيذ",approved:"مقبول والصفحة مفعّلة",rejected:"مرفوض"};
  const typeLabels={club:"نادي كرة قدم",news:"صفحة أخبار رياضية"};
  async function refresh(){
    if(!supabase){setNotice("يلزم إعداد اتصال Supabase لعرض الطلبات وحفظها.");setLoading(false);return;}
    setLoading(true);setNotice("");
    const calls=[supabase.rpc("get_active_platform_pages"),supabase.rpc("get_my_platform_page_applications")];
    if(isOwner) calls.push(supabase.rpc("get_platform_page_applications_admin"));
    const results=await Promise.all(calls);
    const failed=results.find(x=>x.error);
    if(failed){setNotice("تعذر تحميل صفحات أو طلبات الانضمام: "+failed.error.message+". تأكد من مراجعة وتطبيق Migration 075 في بيئة DEMO.");}
    else {setPages(results[0].data||[]);setMine(results[1].data||[]);if(isOwner)setApplications(results[2].data||[]);}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[user?.id,isOwner]);
  async function submit(e){
    e.preventDefault();if(!supabase||busy)return;
    if(draft.page_type==="club"&&!draft.age_groups.trim()){setNotice("اكتب المراحل السنية للبراعم والناشئين.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("submit_platform_page_application",{
      p_page_type:draft.page_type,p_page_name:draft.page_name.trim(),p_source_page_url:draft.source_page_url.trim(),
      p_city:draft.city.trim()||null,p_age_groups:draft.page_type==="club"?draft.age_groups.trim():null,
      p_description:draft.description.trim()||null,p_contact_name:draft.contact_name.trim(),
      p_contact_phone:draft.contact_phone.trim()||null,p_contact_email:draft.contact_email.trim()||null
    });
    setBusy(false);
    if(error){setNotice(error.message.includes("duplicate_active_application")?"لديك بالفعل طلب نشط بنفس اسم الصفحة.":"تعذر إرسال الطلب: "+error.message);return;}
    setNotice("تم إرسال طلبك بنجاح. سيظل قيد المراجعة حتى يصدر قرار إدارة LIORVEN.");
    setDraft({page_type:"club",page_name:"",source_page_url:"",city:"",age_groups:"",description:"",contact_name:"",contact_phone:"",contact_email:user?.email||""});
    setTab("my_requests");await refresh();
  }
  async function review(row,status){
    const note=window.prompt(status==="rejected"?"سبب الرفض (مطلوب توضيحه للمتقدم إن أمكن):":"ملاحظة المراجعة (اختياري):",row.review_note||"");
    if(note===null)return;
    setBusy(true);const {error}=await supabase.rpc("review_platform_page_application",{p_application_id:row.id,p_status:status,p_review_note:note.trim()||null});setBusy(false);
    if(error)setNotice("تعذر تحديث الطلب: "+error.message);else{setNotice("تم تحديث حالة الطلب.");await refresh();}
  }
  const visibleApps=isOwner?applications:mine;
  return <div className="page-network">
    <div className="welcome-row"><div><div className="eyebrow">LIORVEN FOOTBALL NETWORK</div><h1>صفحات الأندية والأخبار</h1><p>دليل صفحات أندية البراعم والناشئين ومصادر الأخبار الرياضية المعتمدة.</p></div><Newspaper size={34}/></div>
    <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>لا يوجد ربط بفيسبوك</b><p>رابط الصفحة يُستخدم كمرجع للتعريف والتحقق فقط. لا نطلب تسجيل الدخول إلى فيسبوك ولا نستورد أو نزامن أي منشورات أو بيانات.</p></div></div>
    {notice&&<div className={`notice ${notice.startsWith("تعذر")?"cloud-error":"cloud-ok"}`} role="status"><p>{notice}</p></div>}
    <div className="page-network-tabs">
      <button className={tab==="directory"?"active":""} onClick={()=>setTab("directory")}>دليل الصفحات ({pages.length})</button>
      <button className={tab==="apply"?"active":""} onClick={()=>setTab("apply")}>طلب انضمام صفحة</button>
      <button className={tab==="my_requests"?"active":""} onClick={()=>setTab("my_requests")}>طلباتي ({mine.length})</button>
      {isOwner&&<button className={tab==="review"?"active":""} onClick={()=>setTab("review")}>مراجعة الطلبات ({applications.filter(x=>["submitted","reviewing","in_progress"].includes(x.status)).length})</button>}
    </div>
    {loading?<section className="panel"><p>جارٍ تحميل الصفحات والطلبات...</p></section>:<>
      {tab==="directory"&&<section className="panel"><div className="panel-head"><div><h2>الصفحات المعتمدة</h2><p>تظهر الصفحة هنا بعد موافقة إدارة LIORVEN وتفعيلها.</p></div><Newspaper/></div>
        <div className="page-network-tabs page-network-directory-tabs"><button className={directoryType==="all"?"active":""} onClick={()=>setDirectoryType("all")}>كل الصفحات</button><button className={directoryType==="club"?"active":""} onClick={()=>setDirectoryType("club")}>صفحات الأندية</button><button className={directoryType==="news"?"active":""} onClick={()=>setDirectoryType("news")}>صفحات الأخبار</button></div>
        {(directoryType==="all"?pages:pages.filter(p=>p.page_type===directoryType)).length===0?<div className="empty-state">لا توجد صفحات في هذا القسم حتى الآن.</div>:<div className="cards-grid">{(directoryType==="all"?pages:pages.filter(p=>p.page_type===directoryType)).map(page=><article className="panel page-network-card" key={page.id}><span className="status">{typeLabels[page.page_type]||page.page_type}</span><h3>{page.page_name}</h3><p>{[page.city,page.age_groups].filter(Boolean).join(" · ")}</p>{page.description&&<p>{page.description}</p>}<a href={page.source_page_url} target="_blank" rel="noreferrer">رابط الصفحة المرجعي للتحقق</a></article>)}</div>}
      </section>}
      {tab==="apply"&&<section className="panel"><div className="panel-head"><div><h2>طلب انضمام صفحة</h2><p>يمكن لمسؤول النادي أو الصفحة الإخبارية تقديم الطلب من حسابه في LIORVEN.</p></div></div>
        <form className="physio-form" onSubmit={submit}><div className="physio-grid">
          <label>نوع الصفحة *<select value={draft.page_type} onChange={e=>setDraft({...draft,page_type:e.target.value,age_groups:e.target.value==="club"?draft.age_groups:""})}><option value="club">صفحة نادي كرة قدم</option><option value="news">صفحة أخبار رياضية</option></select></label>
          <label>اسم النادي أو الصفحة *<input required minLength="2" maxLength="160" value={draft.page_name} onChange={e=>setDraft({...draft,page_name:e.target.value})}/></label>
          <label className="full">رابط الصفحة على فيسبوك أو موقعها الرسمي *<input required type="url" pattern="https://.*" placeholder="https://..." value={draft.source_page_url} onChange={e=>setDraft({...draft,source_page_url:e.target.value})}/><small>رابط مرجعي فقط؛ لا يوجد تسجيل دخول أو ربط تقني بفيسبوك.</small></label>
          <label>المحافظة / المدينة<input maxLength="100" value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/></label>
          {draft.page_type==="club"&&<label>المراحل السنية المغطاة *<input required maxLength="300" placeholder="مثال: براعم 2015–2018، ناشئين 2008–2014" value={draft.age_groups} onChange={e=>setDraft({...draft,age_groups:e.target.value})}/><small>الانضمام مخصص للبراعم والناشئين، ولا يشمل الفريق الأول.</small></label>}
          <label className="full">نبذة عن النادي أو المصدر الإخباري<textarea rows="3" maxLength="1800" value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
          <label>اسم المسؤول مقدم الطلب *<input required minLength="2" maxLength="120" value={draft.contact_name} onChange={e=>setDraft({...draft,contact_name:e.target.value})}/></label>
          <label>رقم التواصل<input maxLength="40" value={draft.contact_phone} onChange={e=>setDraft({...draft,contact_phone:e.target.value})}/></label>
          <label className="full">البريد الإلكتروني<input type="email" maxLength="254" value={draft.contact_email} onChange={e=>setDraft({...draft,contact_email:e.target.value})}/></label>
        </div><p className="document-note">إرسال الطلب لا يعني القبول. قد تطلب إدارة LIORVEN مستند تفويض أو معلومات إضافية للتحقق من الصفة.</p><button className="btn primary" disabled={busy}>{busy?"جارٍ إرسال الطلب...":"إرسال طلب الانضمام"}</button></form>
      </section>}
      {tab==="my_requests"&&<section className="panel"><h2>طلباتي</h2>{mine.length===0?<div className="empty-state">لم ترسل أي طلبات انضمام بعد.</div>:mine.map(row=><article className="support-inquiry" key={row.id}><b>{row.page_name} · {typeLabels[row.page_type]}</b><small>{statusLabels[row.status]||row.status} · {new Date(row.created_at).toLocaleString("ar-EG")}</small>{row.review_note&&<p>ملاحظة الإدارة: {row.review_note}</p>}</article>)}</section>}
      {tab==="review"&&isOwner&&<section className="panel"><div className="panel-head"><div><h2>طلبات الانضمام</h2><p>الموافقة تنشئ صفحة داخل دليل LIORVEN؛ الرفض لا ينشئ صفحة.</p></div><ShieldCheck/></div>{applications.length===0?<div className="empty-state">لا توجد طلبات انضمام.</div>:applications.map(row=><article className="support-inquiry" key={row.id}><div className="support-inquiry-head"><b>{row.page_name} · {typeLabels[row.page_type]}</b><span className="status">{statusLabels[row.status]||row.status}</span></div><p>{row.description||"بدون نبذة"}</p><small>{row.city||"الموقع غير محدد"}{row.age_groups?" · "+row.age_groups:""} · مقدم الطلب: {row.contact_name} · {row.contact_phone||row.contact_email||"لا توجد وسيلة تواصل"}</small><p><a href={row.source_page_url} target="_blank" rel="noreferrer">فتح الرابط المرجعي للصفحة</a></p>{row.review_note&&<p>آخر ملاحظة: {row.review_note}</p>}
          <div className="page-network-actions"><button className="btn secondary small" disabled={busy} onClick={()=>review(row,"reviewing")}>قيد المراجعة</button><button className="btn secondary small" disabled={busy} onClick={()=>review(row,"in_progress")}>قيد الموافقة والتنفيذ</button><button className="btn primary small" disabled={busy||row.status==="approved"} onClick={()=>review(row,"approved")}>موافقة وتفعيل الصفحة</button><button className="btn secondary small" disabled={busy||row.status==="rejected"} onClick={()=>review(row,"rejected")}>رفض الطلب</button></div>
        </article>)}</section>}
    </>}
  </div>;
}

function Dashboard({ counts, data, onNavigate, onBackup, cloudConnected = false }) {
  const stats = [
    ["الأكاديميات", counts.academies, Building2, "academies"],
    ["الفرق", counts.teams, Users, "teams"],
    ["اللاعبون", counts.players, UserRound, "players"],
    ["المدربون", counts.coaches, ClipboardList, "coaches"]
  ];
  return <>
    <div className="welcome-row"><div><div className="eyebrow">نظرة عامة</div><h1>أهلاً بك في LIORVEN</h1><p>من هنا تبدأ إدارة منظومتك الرياضية.</p></div><button className="btn secondary" onClick={onBackup}><Download size={17}/> تصدير نسخة احتياطية</button></div>
    <div className="notice"><div className="notice-icon"><CircleHelp size={20}/></div><div><b>{cloudConnected ? "مساحة العمل متصلة" : "أنت تستخدم النسخة التجريبية"}</b><p>{cloudConnected ? "الأكاديميات والفرق واللاعبون والمدربون تُحمّل من قاعدة بيانات المؤسسة. بقية الأقسام ستُنقل تدريجيًا." : "البيانات التجريبية محفوظة على هذا الجهاز والمتصفح فقط."}</p></div></div>
    <div className="stats-grid">{stats.map(([label,value,Icon,key])=><button className="stat-card" key={key} onClick={()=>onNavigate(key)}><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className="stat-foot">عرض التفاصيل <ChevronLeft size={14}/></div></button>)}</div>
    <div className="dashboard-grid">
      <div className="panel">
        <div className="panel-head"><div><h2>الوصول السريع</h2><p>انتقل إلى الأقسام الأساسية</p></div></div>
        <div className="quick-grid">{[
          ["إضافة أكاديمية","academies",Building2],["إدارة الفرق","teams",Users],["ملفات اللاعبين","players",UserRound],["إدارة المدربين","coaches",ClipboardList]
        ].map(([label,key,Icon])=><button className="quick-item" key={key} onClick={()=>onNavigate(key)}><Icon size={20}/><span>{label}</span><ChevronLeft size={15}/></button>)}</div>
      </div>
      <div className="panel">
        <div className="panel-head"><div><h2>ملخص النظام</h2><p>{cloudConnected ? "بيانات مساحة العمل" : "حالة البيانات التجريبية"}</p></div><Activity size={19}/></div>
        <div className="summary-line"><span>الأكاديميات المسجلة</span><b>{counts.academies}</b></div>
        <div className="summary-line"><span>الفرق المسجلة</span><b>{counts.teams}</b></div>
        <div className="summary-line"><span>اللاعبون المسجلون</span><b>{counts.players}</b></div>
        <div className="summary-line"><span>المدربون المسجلون</span><b>{counts.coaches}</b></div>
      </div>
    </div>
    <div className="panel roadmap"><div className="panel-head"><div><h2>مراحل التطوير</h2><p>خريطة بناء النظام</p></div></div>
      <div className="steps"><div className="step done"><i>✓</i><span>الهيكل الأولي وواجهة لوحة التحكم</span></div><div className="step done"><i>✓</i><span>تسجيل الدخول وتأسيس مساحة العمل</span></div><div className="step current"><i>3</i><span>مزامنة الأكاديميات والفرق واللاعبين والمدربين</span></div><div className="step"><i>4</i><span>الحضور والمباريات والتقارير</span></div></div>
    </div>
  </>;
}

function PayrollCenter({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin"].includes(role);
  const [entries, setEntries] = useState([]);
  const [members, setMembers] = useState([]);
  const [draft, setDraft] = useState({ employee_user_id: "", position_label: "مدرب", pay_period: new Date().toISOString().slice(0,7)+"-01", base_amount: "", bonus_amount: "0", deductions_amount: "0", advances_amount: "0" });
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const statusLabels = { draft: "مسودة", approved: "معتمد للصرف", paid: "تم الصرف" };
  const money = value => `${Number(value || 0).toLocaleString("ar-EG", {minimumFractionDigits:2, maximumFractionDigits:2})} ج.م`;

  async function refresh() {
    if (!organizationId || !supabase) { setLoading(false); return; }
    setLoading(true);
    const result = await supabase.from("organization_payroll_entries").select("id,employee_user_id,employee_name_snapshot,position_label,pay_period,base_amount,bonus_amount,deductions_amount,advances_amount,net_amount,status,created_at,paid_at").eq("organization_id",organizationId).order("pay_period",{ascending:false}).limit(300);
    if (result.error) setNotice("تعذر تحميل الرواتب: "+result.error.message+" — تأكد من تطبيق Migration 025.");
    else { setEntries(result.data || []); setNotice(""); }
    if (canManage) {
      const m = await supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").in("role",["branch_manager","team_manager","coach","finance","staff"]).order("created_at",{ascending:true}).limit(300);
      if (m.error) setNotice("تم تحميل الرواتب لكن تعذر تحميل قائمة الموظفين: "+m.error.message);
      else setMembers(m.data || []);
    }
    setLoading(false);
  }
  useEffect(() => { refresh(); }, [organizationId, role]);

  async function createDraft(e) {
    e.preventDefault();
    if (!canManage || !draft.employee_user_id || Number(draft.base_amount)<0) return;
    setBusy(true); setNotice("جارٍ إنشاء مسودة الراتب...");
    const { error } = await supabase.rpc("create_payroll_draft",{
      p_organization_id:organizationId,p_employee_user_id:draft.employee_user_id,p_position_label:draft.position_label,
      p_pay_period:draft.pay_period,p_base_amount:Number(draft.base_amount),p_bonus_amount:Number(draft.bonus_amount||0),
      p_deductions_amount:Number(draft.deductions_amount||0),p_advances_amount:Number(draft.advances_amount||0)
    });
    setBusy(false);
    if(error) setNotice("تعذر إنشاء مسودة الراتب: "+error.message);
    else { setNotice("تم إنشاء مسودة الراتب. يلزم اعتمادها قبل تسجيل الصرف."); setDraft({...draft,employee_user_id:"",base_amount:"",bonus_amount:"0",deductions_amount:"0",advances_amount:"0"}); refresh(); }
  }
  async function transition(entry, action) {
    const label = action === "approve" ? "اعتماد الراتب" : "تأكيد صرف الراتب";
    if (!window.confirm(`هل تريد ${label} للموظف ${entry.employee_name_snapshot}؟`)) return;
    setBusy(true); setNotice("جارٍ تنفيذ العملية...");
    const { error } = await supabase.rpc(action === "approve" ? "approve_payroll_entry" : "mark_payroll_paid", action === "approve" ? {p_payroll_id:entry.id} : {p_payroll_id:entry.id,p_paid_at:new Date().toISOString()});
    setBusy(false);
    if(error) setNotice("تعذر تنفيذ العملية: "+error.message); else { setNotice(action === "approve" ? "تم اعتماد الراتب." : "تم تسجيل صرف الراتب وإضافته للمصروفات."); refresh(); }
  }
  const totalPaid = entries.filter(x=>x.status==="paid").reduce((n,x)=>n+Number(x.net_amount||0),0);
  const visibleEntries = canManage ? entries : entries.filter(x=>x.employee_user_id===user?.id);
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة مالية سرية</div><h1>الرواتب والمكافآت</h1><p>سجل رواتب الموظفين والمدربين مع فصل الإنشاء والاعتماد والصرف.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice && <div className="notice" role="status"><p>{notice}</p></div>}
    <div className="stats-grid finance-stats-grid"><div className="stat-card"><span>{canManage?"إجمالي ما تم صرفه ضمن السجلات المحملة":"سجلات راتبك"}</span><strong>{canManage?money(totalPaid):visibleEntries.length.toLocaleString("ar-EG")}</strong></div><div className="stat-card"><span>عدد السجلات المعروضة</span><strong>{visibleEntries.length.toLocaleString("ar-EG")}</strong></div><div className="stat-card"><span>صلاحية العرض</span><strong>{canManage?"إدارة الرواتب":"بياناتي فقط"}</strong></div></div>
    {canManage && <form className="panel" onSubmit={createDraft}><h2>إنشاء مسودة راتب</h2><p>يمكن إنشاء السجل للأعضاء النشطين من المدربين والموظفين والمديرين. لا يتم الصرف قبل الاعتماد.</p>
      <div className="grid-two">
        <label>الموظف أو المدرب<select required value={draft.employee_user_id} onChange={e=>setDraft({...draft,employee_user_id:e.target.value})}><option value="">اختر عضوًا</option>{members.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name || "عضو بدون اسم"} · {m.role}</option>)}</select></label>
        <label>المسمى الوظيفي<input required maxLength="100" value={draft.position_label} onChange={e=>setDraft({...draft,position_label:e.target.value})}/></label>
        <label>شهر الاستحقاق<input type="month" required value={draft.pay_period.slice(0,7)} onChange={e=>setDraft({...draft,pay_period:e.target.value+"-01"})}/></label>
        <label>الراتب الأساسي (جنيه)<input type="number" min="0" step="0.01" required value={draft.base_amount} onChange={e=>setDraft({...draft,base_amount:e.target.value})}/></label>
        <label>المكافآت (جنيه)<input type="number" min="0" step="0.01" value={draft.bonus_amount} onChange={e=>setDraft({...draft,bonus_amount:e.target.value})}/></label>
        <label>الخصومات (جنيه)<input type="number" min="0" step="0.01" value={draft.deductions_amount} onChange={e=>setDraft({...draft,deductions_amount:e.target.value})}/></label>
        <label>السلف المستقطعة (جنيه)<input type="number" min="0" step="0.01" value={draft.advances_amount} onChange={e=>setDraft({...draft,advances_amount:e.target.value})}/></label>
      </div><p className="security-muted">صافي المستحق = الأساسي + المكافآت − الخصومات − السلف. يشترط أن يكون الناتج موجبًا.</p><button className="btn primary" disabled={busy || !members.length}>إنشاء المسودة</button>
    </form>}
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>{canManage?"سجل رواتب المؤسسة":"سجل رواتبي"}</h2><p>{canManage?"آخر 300 سجل؛ الرواتب لا تظهر للموظفين الآخرين.":"لا يمكنك الاطلاع إلا على سجلاتك الشخصية."}</p></div></div>
      {loading ? <p>جارٍ تحميل الرواتب...</p> : visibleEntries.length ? <div className="table-wrap"><table><thead><tr>{canManage&&<th>الموظف</th>}<th>الشهر</th><th>المسمى</th><th>أساسي</th><th>مكافآت</th><th>خصومات</th><th>سلف</th><th>الصافي</th><th>الحالة</th>{canManage&&<th>الإجراء</th>}</tr></thead><tbody>{visibleEntries.map(x=><tr key={x.id}>{canManage&&<td>{x.employee_name_snapshot}</td>}<td>{x.pay_period?.slice(0,7)}</td><td>{x.position_label}</td><td>{money(x.base_amount)}</td><td>{money(x.bonus_amount)}</td><td>{money(x.deductions_amount)}</td><td>{money(x.advances_amount)}</td><td>{money(x.net_amount)}</td><td><span className="status">{statusLabels[x.status]||x.status}</span></td>{canManage&&<td>{x.status==="draft"?<button className="btn secondary small" disabled={busy} onClick={()=>transition(x,"approve")}>اعتماد</button>:x.status==="approved"?<button className="btn primary small" disabled={busy} onClick={()=>transition(x,"pay")}>تأكيد الصرف</button>:<span>—</span>}</td>}</tr>)}</tbody></table></div> : <div className="empty-state">لا توجد سجلات رواتب ظاهرة لهذا الحساب.</div>}
    </section>
    <section className="panel"><h2>ضوابط سرية الرواتب</h2><ul><li>إدارة الرواتب محصورة في مدير المؤسسة ومالك المنصة؛ موظف الحسابات لا يرى الرواتب في هذا الإصدار.</li><li>الموظف يرى سجلاته هو فقط، ولا يستطيع إنشاء أو اعتماد أو تعديل سجلات.</li><li>إنشاء المسودة ثم الاعتماد ثم تأكيد الصرف ثلاث خطوات منفصلة.</li><li>عند الصرف يُسجل المصروف تلقائيًا ضمن تصنيف الرواتب، ويضاف إلى دفتر المعاملات المالية.</li><li>السجلات لا تُحذف ولا تتغير تفاصيلها بعد الإنشاء؛ التصحيح يتطلب مسارًا مستقلًا.</li><li>لا يوجد تحويل بنكي أو دفع رواتب آلي؛ زر تأكيد الصرف يسجل إقرار الإدارة بإتمام الدفع خارج المنصة.</li></ul></section>
  </>;
}


function StaffPerformanceReviews({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin", "branch_manager"].includes(role);
  const [reviews, setReviews] = useState([]);
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState({ employee_user_id:"", review_period:new Date().toISOString().slice(0,7)+"-01", punctuality_score:3, quality_score:3, teamwork_score:3, communication_score:3, reliability_score:3, strengths:"", improvement_goals:"" });
  const [periodFilter, setPeriodFilter] = useState("");
  const scoreFields = [{key:"punctuality_score",label:"الالتزام بالمواعيد"},{key:"quality_score",label:"جودة العمل"},{key:"teamwork_score",label:"العمل الجماعي"},{key:"communication_score",label:"التواصل"},{key:"reliability_score",label:"تحمل المسؤولية"}];
  const roleLabels = { team_manager:"مدير فريق", coach:"مدرب", finance:"موظف مالي", staff:"موظف" };
  const scoreLabel = n => `${n}/5`;
  async function refresh() {
    if (!organizationId || !supabase) { setLoading(false); setNotice("يلزم ربط مؤسسة وقاعدة بيانات لعرض التقييمات الفعلية."); return; }
    setLoading(true);
    const [result, attendanceResult] = await Promise.all([
      supabase.from("organization_staff_performance_reviews").select("id,employee_user_id,employee_name_snapshot,role_snapshot,review_period,punctuality_score,quality_score,teamwork_score,communication_score,reliability_score,strengths,improvement_goals,status,created_at,published_at").eq("organization_id",organizationId).order("review_period",{ascending:false}).limit(300),
      supabase.from("organization_staff_attendance").select("id,employee_user_id,employee_name_snapshot,role_snapshot,work_date,status").eq("organization_id",organizationId).gte("work_date",new Date(Date.now()-90*86400000).toISOString().slice(0,10)).order("work_date",{ascending:false}).limit(3000)
    ]);
    if (result.error) setNotice("تعذر تحميل التقييمات: "+result.error.message+" — تأكد من تطبيق Migration 027.");
    else { setReviews(result.data||[]); }
    if (attendanceResult.error) setNotice(v=>v||"تعذر تحميل مؤشرات الحضور: "+attendanceResult.error.message+" — تأكد من تطبيق Migration 026.");
    else setAttendanceRows(attendanceResult.data||[]);
    if (!result.error && !attendanceResult.error) setNotice("");
    if (canManage) {
      const m=await supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").in("role",["team_manager","coach","finance","staff"]).order("created_at",{ascending:true}).limit(500);
      if(m.error) setNotice(v=>v||"تعذر تحميل قائمة الموظفين: "+m.error.message); else setMembers(m.data||[]);
    }
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  async function createReview(e) {
    e.preventDefault();
    if(!canManage || !draft.employee_user_id) return;
    setBusy(true); setNotice("جارٍ حفظ مسودة التقييم...");
    const {error}=await supabase.rpc("create_staff_performance_review",{
      p_organization_id:organizationId,p_employee_user_id:draft.employee_user_id,p_review_period:draft.review_period,
      p_punctuality_score:Number(draft.punctuality_score),p_quality_score:Number(draft.quality_score),p_teamwork_score:Number(draft.teamwork_score),
      p_communication_score:Number(draft.communication_score),p_reliability_score:Number(draft.reliability_score),p_strengths:draft.strengths.trim(),p_improvement_goals:draft.improvement_goals.trim()
    });
    setBusy(false);
    if(error) setNotice("تعذر إنشاء التقييم: "+error.message);
    else { setNotice("تم حفظ مسودة التقييم. راجعها ثم انشرها للموظف."); setDraft({...draft,employee_user_id:"",strengths:"",improvement_goals:""}); refresh(); }
  }
  async function publishReview(row) {
    if(!window.confirm("نشر التقييم للموظف؟ بعد النشر لن يمكن تعديل محتواه.")) return;
    setBusy(true); const {error}=await supabase.rpc("publish_staff_performance_review",{p_review_id:row.id}); setBusy(false);
    if(error) setNotice("تعذر نشر التقييم: "+error.message); else {setNotice("تم نشر التقييم وإرسال إشعار داخلي للموظف.");refresh();}
  }
  const visibleReviews=(canManage?reviews:reviews.filter(x=>x.employee_user_id===user?.id && x.status==="published")).filter(x=>!periodFilter || x.review_period.slice(0,7)===periodFilter);
  const metricReviews = reviews.filter(x=>x.status==="published");
  const metricAttendance = attendanceRows.filter(x=>x.status!=="excused");
  const attendedCount = metricAttendance.filter(x=>["present","late"].includes(x.status)).length;
  const attendanceRate = metricAttendance.length ? Math.round(attendedCount/metricAttendance.length*100) : null;
  const reviewAverage = metricReviews.length ? (metricReviews.reduce((sum,r)=>sum+[r.punctuality_score,r.quality_score,r.teamwork_score,r.communication_score,r.reliability_score].reduce((a,b)=>a+b,0)/5,0)/metricReviews.length).toFixed(1) : null;
  const reviewedPeople = new Set(metricReviews.map(x=>x.employee_user_id)).size;
  const coverage = canManage && members.length ? Math.round(reviewedPeople/members.length*100) : null;
  const recentMonths = [...new Set(metricReviews.map(x=>x.review_period.slice(0,7)))].sort().slice(-6);
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الموارد البشرية</div><h1>تقييم أداء الموظفين والمدربين</h1><p>تقييم دوري بمعايير واضحة، ومراجعة الإدارة قبل إتاحته للموظف.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    <section className="stats-grid finance-stats-grid" aria-label="مؤشرات الأداء الإداري">
      <div className="stat-card"><span>الالتزام بالحضور · آخر 90 يومًا</span><strong>{attendanceRate===null?"—":`${attendanceRate}%`}</strong><small>{metricAttendance.length} سجلًا غير مستثنى بإجازة</small></div>
      <div className="stat-card"><span>متوسط التقييمات المنشورة</span><strong>{reviewAverage===null?"—":`${reviewAverage}/5`}</strong><small>{metricReviews.length} تقييمًا منشورًا</small></div>
      {canManage&&<div className="stat-card"><span>تغطية التقييم للموظفين</span><strong>{coverage===null?"—":`${coverage}%`}</strong><small>{reviewedPeople} من {members.length} عضوًا نشطًا</small></div>}
      <div className="stat-card"><span>سجلات الحضور المتاحة</span><strong>{attendanceRows.length}</strong><small>ضمن آخر 90 يومًا · حسب صلاحيات الحساب</small></div>
    </section>
    {canManage&&<section className="panel"><h2>ملخص التقييمات حسب الفترة</h2><p className="security-muted">يعرض متوسط التقييمات المنشورة فقط؛ لا تدخل المسودات في المؤشرات.</p>{recentMonths.length?<div className="table-wrap"><table><thead><tr><th>الشهر</th><th>عدد التقييمات</th><th>متوسط الأداء</th></tr></thead><tbody>{recentMonths.map(month=>{const rows=metricReviews.filter(r=>r.review_period.slice(0,7)===month);const avg=rows.reduce((sum,r)=>sum+[r.punctuality_score,r.quality_score,r.teamwork_score,r.communication_score,r.reliability_score].reduce((a,b)=>a+b,0)/5,0)/rows.length;return <tr key={month}><td>{month}</td><td>{rows.length}</td><td><b>{avg.toFixed(1)}/5</b></td></tr>})}</tbody></table></div>:<div className="empty-state">لا توجد تقييمات منشورة كافية لعرض ملخص زمني.</div>}</section>}
    {canManage&&<form className="panel" onSubmit={createReview}><h2>إنشاء تقييم جديد</h2><p>يُحفظ التقييم كمسودة، ولا يراه الموظف إلا بعد نشره.</p><div className="grid-two">
      <label>الموظف أو المدرب<select required value={draft.employee_user_id} onChange={e=>setDraft({...draft,employee_user_id:e.target.value})}><option value="">اختر عضوًا</option>{members.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||"عضو بدون اسم"} · {roleLabels[m.role]||m.role}</option>)}</select></label>
      <label>فترة التقييم<input type="month" required value={draft.review_period.slice(0,7)} onChange={e=>setDraft({...draft,review_period:e.target.value+"-01"})}/></label>
      {scoreFields.map(f=><label key={f.key}>{f.label}<select value={draft[f.key]} onChange={e=>setDraft({...draft,[f.key]:Number(e.target.value)})}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} من 5</option>)}</select></label>)}
      <label>نقاط القوة<textarea required minLength={3} maxLength={1200} rows={3} value={draft.strengths} onChange={e=>setDraft({...draft,strengths:e.target.value})} placeholder="اذكر أمثلة عملية على الأداء الجيد"/></label>
      <label>أهداف التطوير<textarea required minLength={3} maxLength={1200} rows={3} value={draft.improvement_goals} onChange={e=>setDraft({...draft,improvement_goals:e.target.value})} placeholder="حدد خطوات قابلة للمتابعة والتحسين"/></label>
    </div><button className="btn primary" disabled={busy||!members.length}>حفظ مسودة التقييم</button></form>}
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>{canManage?"تقييمات المؤسسة":"تقييماتي الوظيفية"}</h2><p>{canManage?"المسودات لا تظهر للموظفين؛ النشر يجعل التقييم متاحًا لصاحبه فقط.":"تعرض التقييمات المنشورة لحسابك فقط."}</p></div><label>الفترة<input type="month" value={periodFilter} onChange={e=>setPeriodFilter(e.target.value)}/></label></div>
      {loading?<p>جارٍ تحميل التقييمات...</p>:visibleReviews.length?<div className="table-wrap"><table><thead><tr>{canManage&&<th>الموظف</th>}<th>الفترة</th><th>المتوسط</th><th>الالتزام</th><th>جودة العمل</th><th>الفريق</th><th>التواصل</th><th>المسؤولية</th><th>الحالة</th>{canManage&&<th>الإجراء</th>}</tr></thead><tbody>{visibleReviews.map(r=>{const avg=((r.punctuality_score+r.quality_score+r.teamwork_score+r.communication_score+r.reliability_score)/5).toFixed(1);return <tr key={r.id}>{canManage&&<td>{r.employee_name_snapshot}</td>}<td>{r.review_period.slice(0,7)}</td><td><b>{avg}/5</b></td><td>{scoreLabel(r.punctuality_score)}</td><td>{scoreLabel(r.quality_score)}</td><td>{scoreLabel(r.teamwork_score)}</td><td>{scoreLabel(r.communication_score)}</td><td>{scoreLabel(r.reliability_score)}</td><td><span className="status">{r.status==="published"?"منشور":"مسودة"}</span></td>{canManage&&<td>{r.status==="draft"?<button className="btn primary small" disabled={busy} onClick={()=>publishReview(r)}>نشر التقييم</button>:"—"}</td>}</tr>})}</tbody></table></div>:<div className="empty-state">لا توجد تقييمات في هذه الفترة.</div>}
    </section>
    {visibleReviews.filter(x=>!canManage || x.status==="published").map(r=><section className="panel" key={r.id}><h2>{canManage?`تفاصيل تقييم ${r.employee_name_snapshot}`:"تفاصيل تقييمي"} · {r.review_period.slice(0,7)}</h2><div className="grid-two"><div><b>نقاط القوة</b><p>{r.strengths}</p></div><div><b>أهداف التطوير</b><p>{r.improvement_goals}</p></div></div></section>)}
    <section className="panel"><h2>ضوابط التقييم</h2><ul><li>التقييم ملاحظات إدارية مهنية وليس تشخيصًا أو حكمًا نهائيًا على الشخص.</li><li>الموظف لا يرى المسودة؛ يرى تقييماته المنشورة فقط.</li><li>بعد النشر يصبح محتوى التقييم ثابتًا، ولا يسمح النظام بتعديله أو حذفه مباشرة.</li><li>لا يرتبط التقييم تلقائيًا بالراتب أو الخصومات أو المكافآت أو قرارات التوظيف.</li><li>يلزم تطبيق Migration 027 واختبار الصلاحيات على قاعدة اختبار قبل التشغيل.</li></ul></section>
  </>;
}



function BranchDepartmentReports({ organizationId, role }) {
  const canView = ["platform_owner", "org_admin"].includes(role);
  const [branches,setBranches]=useState([]),[departments,setDepartments]=useState([]),[members,setMembers]=useState([]),[lines,setLines]=useState([]),[attendance,setAttendance]=useState([]),[reviews,setReviews]=useState([]);
  const [selectedBranch,setSelectedBranch]=useState("all"),[loading,setLoading]=useState(Boolean(organizationId)),[notice,setNotice]=useState("");
  const roleLabels={branch_manager:"مدير فرع",team_manager:"مدير فريق",coach:"مدرب",finance:"مالي",staff:"موظف"};
  useEffect(()=>{let alive=true;async function load(){
    if(!organizationId||!supabase||!canView){setLoading(false);setNotice("هذا التقرير متاح لإدارة المؤسسة ومديري الفروع المخولين فقط.");return;}
    setLoading(true);
    const since=new Date(Date.now()-90*86400000).toISOString().slice(0,10);
    const [b,d,m,l,a,r]=await Promise.all([
      supabase.from("branches").select("id,name,status").eq("organization_id",organizationId).order("name"),
      supabase.from("organization_departments").select("id,name,branch_id,is_active").eq("organization_id",organizationId).eq("is_active",true).order("name"),
      supabase.from("organization_members").select("user_id,role").eq("organization_id",organizationId).eq("status","active").in("role",["branch_manager","team_manager","coach","finance","staff"]).limit(1000),
      supabase.from("organization_reporting_lines").select("member_user_id,branch_id,department_id,job_title").eq("organization_id",organizationId).limit(1000),
      supabase.from("organization_staff_attendance").select("employee_user_id,status,work_date").eq("organization_id",organizationId).gte("work_date",since).limit(10000),
      supabase.from("organization_staff_performance_reviews").select("employee_user_id,review_period,punctuality_score,quality_score,teamwork_score,communication_score,reliability_score,status").eq("organization_id",organizationId).eq("status","published").limit(3000)
    ]);
    if(!alive)return;
    const errors=[b,d,m,l,a,r].filter(x=>x.error);
    if(errors.length){setNotice("تعذر تحميل بعض بيانات التقرير. تحقق من تطبيق Migrations 026 و027 و040 ومن صلاحيات RLS. التفاصيل: "+errors.map(x=>x.error.message).join(" | "));}
    else setNotice("");
    setBranches(b.data||[]);setDepartments(d.data||[]);setMembers(m.data||[]);setLines(l.data||[]);setAttendance(a.data||[]);setReviews(r.data||[]);setLoading(false);
  }load();return()=>{alive=false};},[organizationId,role,canView]);
  const lineByUser=useMemo(()=>Object.fromEntries(lines.map(x=>[x.member_user_id,x])),[lines]);
  const selectedMembers=useMemo(()=>members.filter(m=>selectedBranch==="all"||(lineByUser[m.user_id]?.branch_id||"unassigned")===selectedBranch),[members,selectedBranch,lineByUser]);
  const branchRows=useMemo(()=>{
    const keys=[...branches.map(b=>b.id),"unassigned"];
    return keys.map(key=>{const staff=members.filter(m=>(lineByUser[m.user_id]?.branch_id||"unassigned")===key);const ids=new Set(staff.map(x=>x.user_id));const ar=attendance.filter(x=>ids.has(x.employee_user_id));const valid=ar.filter(x=>["present","late","absent"].includes(x.status));const rr=reviews.filter(x=>ids.has(x.employee_user_id));const scores=rr.map(x=>(x.punctuality_score+x.quality_score+x.teamwork_score+x.communication_score+x.reliability_score)/5);return {id:key,name:key==="unassigned"?"غير مصنف":branches.find(x=>x.id===key)?.name||"فرع",staff:staff.length,attendance:valid.length?Math.round(valid.filter(x=>["present","late"].includes(x.status)).length/valid.length*100):null,reviews:rr.length,average:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null};});
  },[branches,members,lineByUser,attendance,reviews]);
  const departmentRows=useMemo(()=>departments.filter(d=>selectedBranch==="all"||d.branch_id===selectedBranch||(!d.branch_id&&selectedBranch==="unassigned")).map(d=>{const staff=members.filter(m=>lineByUser[m.user_id]?.department_id===d.id);const ids=new Set(staff.map(x=>x.user_id));const rr=reviews.filter(x=>ids.has(x.employee_user_id));const ar=attendance.filter(x=>ids.has(x.employee_user_id)&&["present","late","absent"].includes(x.status));return {id:d.id,name:d.name,staff:staff.length,attendance:ar.length?Math.round(ar.filter(x=>["present","late"].includes(x.status)).length/ar.length*100):null,reviews:rr.length};}),[departments,members,lineByUser,attendance,reviews,selectedBranch]);
  const totalReviews=reviews.filter(x=>selectedMembers.some(m=>m.user_id===x.employee_user_id));
  const totalAttendance=attendance.filter(x=>selectedMembers.some(m=>m.user_id===x.employee_user_id)&&["present","late","absent"].includes(x.status));
  if(!canView)return <section className="panel"><h2>تقارير الفروع والأقسام</h2><p>ليس لديك صلاحية عرض التقارير الإدارية المجمعة.</p></section>;
  return <>
    <section className="panel"><div className="panel-head"><div><h2>مؤشرات الفروع والأقسام</h2><p>تجميع تشغيلي لبيانات الموظفين النشطين، وحضور آخر 90 يومًا، والتقييمات المنشورة فقط.</p></div><button className="btn secondary small" onClick={()=>window.location.reload()}>تحديث البيانات</button></div>
      {notice&&<div className="notice cloud-error">{notice}</div>}
      <label>تصفية حسب الفرع<select value={selectedBranch} onChange={e=>setSelectedBranch(e.target.value)}><option value="all">كل الفروع</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}<option value="unassigned">غير مصنف</option></select></label>
      {loading?<p>جارٍ تحميل المؤشرات...</p>:<div className="stats-grid"><div className="stat-card"><span>الموظفون النشطون</span><b>{selectedMembers.length}</b></div><div className="stat-card"><span>سجلات الحضور المحتسبة</span><b>{totalAttendance.length}</b></div><div className="stat-card"><span>التقييمات المنشورة</span><b>{totalReviews.length}</b></div><div className="stat-card"><span>متوسط التقييم</span><b>{totalReviews.length?(totalReviews.reduce((sum,x)=>sum+(x.punctuality_score+x.quality_score+x.teamwork_score+x.communication_score+x.reliability_score)/5,0)/totalReviews.length).toFixed(1)+"/5":"—"}</b></div></div>}
    </section>
    {selectedBranch==="all"&&<section className="panel"><h2>مقارنة الفروع</h2><p className="security-muted">نسبة الحضور = سجلات حاضر/متأخر ÷ سجلات حاضر/متأخر/غائب. لا تتضمن أيام العمل المتوقعة غير المسجلة.</p><div className="table-wrap"><table><thead><tr><th>الفرع</th><th>الموظفون</th><th>الحضور المسجل</th><th>التقييمات المنشورة</th><th>متوسط التقييم</th></tr></thead><tbody>{branchRows.map(x=><tr key={x.id}><td>{x.name}</td><td>{x.staff}</td><td>{x.attendance===null?"لا توجد بيانات":x.attendance+"%"}</td><td>{x.reviews}</td><td>{x.average===null?"—":x.average.toFixed(1)+"/5"}</td></tr>)}</tbody></table></div></section>}
    <section className="panel"><h2>ملخص الأقسام</h2>{departmentRows.length?<div className="table-wrap"><table><thead><tr><th>القسم</th><th>الموظفون</th><th>الحضور المسجل</th><th>التقييمات المنشورة</th></tr></thead><tbody>{departmentRows.map(x=><tr key={x.id}><td>{x.name}</td><td>{x.staff}</td><td>{x.attendance===null?"لا توجد بيانات":x.attendance+"%"}</td><td>{x.reviews}</td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد أقسام مطابقة للتصفية أو لم تُسند تبعيات الموظفين بعد.</div>}</section>
    <section className="panel"><h2>ضوابط قراءة التقرير</h2><ul><li>يعتمد التجميع على تعيين الفرع والقسم في الهيكل الإداري؛ الأعضاء غير المسندين يظهرون ضمن «غير مصنف».</li><li>لا تُنسب سجلات الحضور أو التقييم إلى فرع إذا لم يوجد تعيين إداري واضح.</li><li>لا يستخدم التقرير لاتخاذ خصم أو مكافأة أو قرار وظيفي تلقائي.</li><li>تظل سياسات RLS في قاعدة البيانات هي المرجع النهائي لإتاحة السجلات.</li></ul></section>
  </>;
}


function StaffContractsCenter({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin", "branch_manager"].includes(role);
  const [contracts, setContracts] = useState([]);
  const [renewalOffers, setRenewalOffers] = useState([]);
  const [renewalDraft, setRenewalDraft] = useState({contract_id:"",start_date:new Date().toISOString().slice(0,10),end_date:"",notes:""});
  const [members, setMembers] = useState([]);
  const [documents, setDocuments] = useState({});
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reminderWindow, setReminderWindow] = useState("30");
  const [selectedContract, setSelectedContract] = useState("");
  const [uploadFileValue, setUploadFileValue] = useState(null);
  const [documentTitle, setDocumentTitle] = useState("");
  const [documentKind, setDocumentKind] = useState("signed_contract");
  const draftDefault = {party_user_id:"",contract_type:"employment",contract_title:"",start_date:new Date().toISOString().slice(0,10),end_date:"",notes:""};
  const [draft, setDraft] = useState(draftDefault);
  const bucket = "liorven-contract-documents";
  const typeLabels = {employment:"عمل",coaching:"تدريب",photography:"تصوير",service:"خدمات",other:"أخرى"};
  const roleLabels = {branch_manager:"مدير فرع",team_manager:"مدير فريق",coach:"مدرب",finance:"موظف مالي",staff:"موظف"};
  const docLabels = {signed_contract:"عقد موقع",amendment:"ملحق عقد",identity_support:"مستند داعم",other:"أخرى"};
  function stateOf(row) {
    if (row.status === "terminated") return "منتهٍ";
    if (row.status === "draft") return "مسودة";
    if (row.end_date && row.end_date < new Date().toISOString().slice(0,10)) return "منتهي بالتاريخ";
    return "ساري";
  }
  async function refresh() {
    if (!organizationId || !supabase) { setLoading(false); setNotice("يلزم ربط المؤسسة وقاعدة البيانات لعرض العقود الفعلية."); return; }
    setLoading(true);
    const result = await supabase.from("organization_staff_contracts").select("id,party_user_id,party_name_snapshot,party_role_snapshot,contract_type,contract_title,start_date,end_date,notes,status,created_at,activated_at,terminated_at").eq("organization_id",organizationId).order("start_date",{ascending:false}).limit(500);
    if (result.error) { setNotice("تعذر تحميل العقود: "+result.error.message+" — تأكد من تطبيق Migrations 028 و029 و030."); setContracts([]); }
    else { setContracts(result.data||[]); setNotice(""); }
    const renewals=await supabase.from("organization_contract_renewal_offers").select("id,contract_id,party_user_id,proposed_start_date,proposed_end_date,proposed_notes,status,created_at,responded_at,new_contract_id").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(200);
    if(renewals.error) setNotice(v=>v||"تعذر تحميل طلبات التجديد: "+renewals.error.message+" — تأكد من تطبيق Migration 030."); else setRenewalOffers(renewals.data||[]);
    if (canManage) {
      const m=await supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").in("role",["branch_manager","team_manager","coach","finance","staff"]).order("created_at",{ascending:true}).limit(500);
      if(m.error) setNotice(v=>v||"تعذر تحميل قائمة الأطراف: "+m.error.message); else setMembers(m.data||[]);
    }
    setLoading(false);
  }
  async function loadDocuments(contractId) {
    if (!contractId || !supabase) return;
    const {data,error}=await supabase.from("organization_contract_documents").select("id,contract_id,document_title,document_kind,mime_type,size_bytes,created_at,object_path,uploaded_by").eq("contract_id",contractId).order("created_at",{ascending:false}).limit(30);
    if (error) setNotice("تعذر تحميل مستندات العقد: "+error.message+" — تأكد من تطبيق Migration 029.");
    else setDocuments(v=>({...v,[contractId]:data||[]}));
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  useEffect(()=>{if(selectedContract) loadDocuments(selectedContract);},[selectedContract,organizationId]);
  async function createContract(e) {
    e.preventDefault(); if(!canManage || !draft.party_user_id) return;
    setBusy(true); setNotice("جارٍ إنشاء مسودة العقد...");
    const {error}=await supabase.rpc("create_staff_contract",{p_organization_id:organizationId,p_party_user_id:draft.party_user_id,p_contract_type:draft.contract_type,p_contract_title:draft.contract_title.trim(),p_start_date:draft.start_date,p_end_date:draft.end_date||null,p_notes:draft.notes.trim()});
    setBusy(false);
    if(error) setNotice("تعذر إنشاء العقد: "+error.message);
    else {setNotice("تم إنشاء مسودة العقد. راجع البيانات قبل التفعيل.");setDraft(draftDefault);refresh();}
  }
  async function createRenewalOffer(e) {
    e.preventDefault(); if(!canManage || !renewalDraft.contract_id) return;
    setBusy(true); const {error}=await supabase.rpc("create_contract_renewal_offer",{p_contract_id:renewalDraft.contract_id,p_start_date:renewalDraft.start_date,p_end_date:renewalDraft.end_date||null,p_notes:renewalDraft.notes.trim()}); setBusy(false);
    if(error) setNotice("تعذر إرسال عرض التجديد: "+error.message); else {setNotice("تم إرسال عرض التجديد للطرف المعني.");setRenewalDraft({contract_id:"",start_date:new Date().toISOString().slice(0,10),end_date:"",notes:""});refresh();}
  }
  async function respondRenewal(offer,response) {
    const label=response==="accept"?"الموافقة على عرض التجديد":"رفض عرض التجديد";
    if(!window.confirm(`هل تريد ${label}؟`)) return;
    setBusy(true);const {error}=await supabase.rpc("respond_contract_renewal",{p_offer_id:offer.id,p_response:response});setBusy(false);
    if(error) setNotice("تعذر تسجيل الرد: "+error.message);else {setNotice("تم تسجيل ردك وإبلاغ إدارة المؤسسة.");refresh();}
  }
  async function approveRenewal(offer) {
    if(!window.confirm("سيتم إنشاء عقد جديد مرتبط بالعقد السابق. هل تعتمد التجديد؟")) return;
    setBusy(true);const {error}=await supabase.rpc("approve_contract_renewal",{p_offer_id:offer.id});setBusy(false);
    if(error) setNotice("تعذر اعتماد التجديد: "+error.message);else {setNotice("تم اعتماد التجديد وإنشاء عقد جديد مرتبط بالعقد السابق.");refresh();}
  }
  async function cancelRenewal(offer) {
    if(!window.confirm("هل تريد إلغاء عرض التجديد؟")) return;
    setBusy(true);const {error}=await supabase.rpc("cancel_contract_renewal",{p_offer_id:offer.id});setBusy(false);
    if(error) setNotice("تعذر إلغاء العرض: "+error.message);else {setNotice("تم إلغاء عرض التجديد.");refresh();}
  }
  async function transition(row,action) {
    const label=action==="activate"?"تفعيل العقد":"إنهاء العقد";
    if(!window.confirm(`هل تريد ${label} للطرف ${row.party_name_snapshot}؟`)) return;
    setBusy(true);const {error}=await supabase.rpc("transition_staff_contract",{p_contract_id:row.id,p_action:action});setBusy(false);
    if(error) setNotice("تعذر تحديث العقد: "+error.message); else {setNotice(action==="activate"?"تم تفعيل العقد وإرسال إشعار للطرف.":"تم إنهاء العقد وإرسال إشعار للطرف.");refresh();}
  }
  async function uploadDocument(event) {
    const file=event.target.files?.[0]; event.target.value="";
    const contract=contracts.find(x=>x.id===selectedContract);
    if(!file || !contract || !canManage) return;
    if(file.type!=="application/pdf") {setNotice("المسموح حاليًا ملفات PDF فقط.");return;}
    if(file.size>20*1024*1024) {setNotice("الحد الأقصى لحجم المستند 20 ميجابايت.");return;}
    if(!documentTitle.trim() || documentTitle.trim().length>160) {setNotice("اكتب اسمًا للمستند (حتى 160 حرفًا).");return;}
    setBusy(true);setNotice("جارٍ رفع المستند إلى التخزين الخاص...");
    const safeName=file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu,"_").slice(-80)||"contract.pdf";
    const path=`${organizationId}/${contract.id}/${crypto.randomUUID()}-${safeName}`;
    const {error:storageError}=await supabase.storage.from(bucket).upload(path,file,{contentType:"application/pdf",upsert:false});
    if(storageError) {setNotice("فشل رفع المستند: "+storageError.message);setBusy(false);return;}
    const {error:rowError}=await supabase.from("organization_contract_documents").insert({organization_id:organizationId,contract_id:contract.id,uploaded_by:user?.id,object_path:path,document_title:documentTitle.trim(),document_kind:documentKind,mime_type:"application/pdf",size_bytes:file.size});
    if(rowError) {await supabase.storage.from(bucket).remove([path]);setNotice("تم إلغاء الرفع لأن تسجيل بيانات المستند لم يكتمل: "+rowError.message);}
    else {setNotice("تم رفع المستند وحفظه في مساحة خاصة.");setDocumentTitle("");setUploadFileValue(null);await loadDocuments(contract.id);}
    setBusy(false);
  }
  async function downloadDocument(item) {
    const {data,error}=await supabase.storage.from(bucket).createSignedUrl(item.object_path,60);
    if(error) {setNotice("تعذر إنشاء رابط آمن: "+error.message);return;}
    const a=document.createElement("a");a.href=data.signedUrl;a.target="_blank";a.rel="noopener noreferrer";a.click();
  }
  async function deleteDocument(item) {
    if(!canManage || !window.confirm("حذف المستند نهائيًا؟")) return;
    setBusy(true);
    const removed=await supabase.storage.from(bucket).remove([item.object_path]);
    if(removed.error) setNotice("تعذر حذف الملف المخزن؛ لم نحذف سجل المستند: "+removed.error.message);
    else {const {error}=await supabase.from("organization_contract_documents").delete().eq("id",item.id).eq("organization_id",organizationId);if(error) setNotice("حُذف الملف لكن تعذر حذف سجل المستند: "+error.message);else setNotice("تم حذف المستند نهائيًا.");await loadDocuments(item.contract_id);}
    setBusy(false);
  }
  const todayKey = new Date().toISOString().slice(0,10);
  const todayUtc = Date.parse(todayKey + "T00:00:00Z");
  const daysUntil = row => row.end_date ? Math.round((Date.parse(row.end_date + "T00:00:00Z") - todayUtc) / 86400000) : null;
  const mine=contracts.filter(x=>x.party_user_id===user?.id && x.status!=="draft");
  const visible=(canManage?contracts:mine).filter(x=>statusFilter==="all" || (statusFilter==="expired"?stateOf(x)==="منتهي بالتاريخ":x.status===statusFilter));
  const activeWithEnd = contracts.filter(x=>x.status==="active" && x.end_date);
  const expiredContracts = activeWithEnd.filter(x=>daysUntil(x)<0);
  const upcomingContracts = activeWithEnd.filter(x=>daysUntil(x)>=0 && daysUntil(x)<=Number(reminderWindow)).sort((a,b)=>a.end_date.localeCompare(b.end_date));
  const dueSoonCount = activeWithEnd.filter(x=>daysUntil(x)>=0 && daysUntil(x)<=30).length;
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الموارد البشرية والاتفاقيات</div><h1>مركز العقود والاتفاقيات</h1><p>سجل العقود ومستنداتها الموقعة داخل مساحة تخزين خاصة.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {canManage&&<section className="panel"><div className="table-toolbar"><div><h2>متابعة انتهاء العقود</h2><p>ملخص فوري من تواريخ العقود المسجلة، دون إرسال تنبيهات مجدولة.</p></div><label>نافذة المتابعة<select value={reminderWindow} onChange={e=>setReminderWindow(e.target.value)}><option value="30">خلال 30 يومًا</option><option value="60">خلال 60 يومًا</option><option value="90">خلال 90 يومًا</option></select></label></div>
      <div className="stats-grid"><div className="stat-card"><span>تنتهي خلال 30 يومًا</span><strong>{dueSoonCount}</strong></div><div className="stat-card"><span>تنتهي ضمن النافذة المختارة</span><strong>{upcomingContracts.length}</strong></div><div className="stat-card"><span>انتهت تواريخها</span><strong>{expiredContracts.length}</strong></div></div>
      <h3>العقود التي تحتاج متابعة</h3>
      {upcomingContracts.length ? <div className="table-wrap"><table><thead><tr><th>الطرف</th><th>العقد</th><th>تاريخ النهاية</th><th>المتبقي</th></tr></thead><tbody>{upcomingContracts.map(row=><tr key={row.id}><td>{row.party_name_snapshot}</td><td>{row.contract_title}</td><td>{row.end_date}</td><td>{daysUntil(row)===0?"ينتهي اليوم":`بعد ${daysUntil(row)} يوم`}</td></tr>)}</tbody></table></div> : <div className="empty-state">لا توجد عقود سارية تنتهي خلال النافذة المختارة.</div>}
      {expiredContracts.length>0&&<p className="notice">يوجد {expiredContracts.length} عقدًا ساري الحالة تجاوز تاريخ نهايته؛ راجعها وحدّث حالتها إداريًا.</p>}
      <p className="security-muted">الحالة هنا محسوبة من التاريخ عند فتح الصفحة أو تحديثها. لا يتم تغيير حالة العقد تلقائيًا ولا إرسال بريد أو SMS أو إشعار Push.</p>
    </section>}
    {canManage&&<form className="panel" onSubmit={createContract}><h2>إنشاء مسودة عقد</h2><p>تُسجل بيانات العقد أولًا كمسودة، ثم يفعّلها المدير بعد المراجعة.</p><div className="grid-two">
      <label>الطرف<select required value={draft.party_user_id} onChange={e=>setDraft({...draft,party_user_id:e.target.value})}><option value="">اختر موظفًا أو مدربًا</option>{members.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||"عضو بدون اسم"} · {roleLabels[m.role]||m.role}</option>)}</select></label>
      <label>نوع العقد<select value={draft.contract_type} onChange={e=>setDraft({...draft,contract_type:e.target.value})}>{Object.entries(typeLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <label>عنوان العقد<input required minLength="3" maxLength="160" value={draft.contract_title} onChange={e=>setDraft({...draft,contract_title:e.target.value})} placeholder="مثال: عقد تدريب فريق الناشئين"/></label>
      <label>تاريخ البداية<input type="date" required value={draft.start_date} onChange={e=>setDraft({...draft,start_date:e.target.value,end_date:draft.end_date&&draft.end_date<e.target.value?"":draft.end_date})}/></label>
      <label>تاريخ النهاية (اختياري)<input type="date" min={draft.start_date} value={draft.end_date} onChange={e=>setDraft({...draft,end_date:e.target.value})}/></label>
      <label className="full-width">ملاحظات<textarea rows={3} maxLength="2000" value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} placeholder="الشروط أو تفاصيل مختصرة — لا تضع بيانات شديدة الحساسية هنا"/></label>
    </div><button className="btn primary" disabled={busy||!members.length}>حفظ مسودة العقد</button></form>}
    <section className="panel"><div className="table-toolbar"><div><h2>طلبات تجديد العقود</h2><p>موافقة الطرف المعني تسبق اعتماد الإدارة وإنشاء عقد جديد؛ لا يُعد ذلك توقيعًا إلكترونيًا.</p></div></div>
      {canManage&&<form onSubmit={createRenewalOffer} className="grid-two"><label>العقد المراد تجديده<select required value={renewalDraft.contract_id} onChange={e=>setRenewalDraft({...renewalDraft,contract_id:e.target.value})}><option value="">اختر عقدًا ساريًا</option>{contracts.filter(c=>c.status==="active").map(c=><option key={c.id} value={c.id}>{c.party_name_snapshot} · {c.contract_title}</option>)}</select></label><label>بداية التجديد المقترحة<input type="date" required value={renewalDraft.start_date} onChange={e=>setRenewalDraft({...renewalDraft,start_date:e.target.value,end_date:renewalDraft.end_date&&renewalDraft.end_date<e.target.value?"":renewalDraft.end_date})}/></label><label>نهاية التجديد (اختياري)<input type="date" min={renewalDraft.start_date} value={renewalDraft.end_date} onChange={e=>setRenewalDraft({...renewalDraft,end_date:e.target.value})}/></label><label>ملاحظات العرض<input maxLength="2000" value={renewalDraft.notes} onChange={e=>setRenewalDraft({...renewalDraft,notes:e.target.value})}/></label><div><button className="btn primary" disabled={busy||!renewalDraft.contract_id}>إرسال عرض التجديد</button></div></form>}
      {renewalOffers.length?<div className="table-wrap"><table><thead><tr><th>العقد</th><th>الفترة المقترحة</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>{renewalOffers.filter(o=>canManage||o.party_user_id===user?.id).map(o=>{const c=contracts.find(x=>x.id===o.contract_id);return <tr key={o.id}><td>{c?.contract_title||"عقد سابق"}</td><td>{o.proposed_start_date} إلى {o.proposed_end_date||"مفتوح"}</td><td>{({pending:"بانتظار رد الطرف",accepted:"وافق الطرف – بانتظار الإدارة",rejected:"مرفوض",approved:"تم اعتماد التجديد",cancelled:"ملغي"})[o.status]||o.status}</td><td>{!canManage&&o.party_user_id===user?.id&&o.status==="pending"?<><button className="btn primary small" disabled={busy} onClick={()=>respondRenewal(o,"accept")}>موافقة</button> <button className="btn danger small" disabled={busy} onClick={()=>respondRenewal(o,"reject")}>رفض</button></>:canManage&&o.status==="accepted"?<button className="btn primary small" disabled={busy} onClick={()=>approveRenewal(o)}>اعتماد وإنشاء العقد</button>:canManage&&["pending","accepted"].includes(o.status)?<button className="btn secondary small" disabled={busy} onClick={()=>cancelRenewal(o)}>إلغاء العرض</button>:o.status==="approved"?"تم إنشاء العقد": "—"}</td></tr>})}</tbody></table></div>:<div className="empty-state">لا توجد عروض تجديد حتى الآن.</div>}
    </section>
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>{canManage?"عقود المؤسسة":"عقودي"}</h2><p>{canManage?"يمكن للإدارة الاطلاع على العقود داخل المؤسسة.":"تعرض العقود المفعلة أو المنتهية الخاصة بحسابك فقط."}</p></div><label>تصفية الحالة<select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">الكل</option><option value="draft">مسودة</option><option value="active">ساري</option><option value="expired">منتهي بالتاريخ</option><option value="terminated">منتهٍ</option></select></label></div>
      {loading ? <p>جارٍ تحميل العقود...</p> : visible.length ? (
        <div className="table-wrap"><table><thead><tr>
          {canManage ? <th>الطرف</th> : null}<th>العقد</th><th>النوع</th><th>البداية</th><th>النهاية</th><th>الحالة</th><th>المستندات</th>{canManage ? <th>إجراء</th> : null}
        </tr></thead><tbody>{visible.map(row => (
          <tr key={row.id}>
            {canManage ? <td>{row.party_name_snapshot}<small className="security-muted">{roleLabels[row.party_role_snapshot]||row.party_role_snapshot}</small></td> : null}
            <td>{row.contract_title}</td><td>{typeLabels[row.contract_type]||row.contract_type}</td><td>{row.start_date}</td><td>{row.end_date||"مفتوح"}</td><td><span className="status">{stateOf(row)}</span></td>
            <td><button className="btn secondary small" onClick={()=>setSelectedContract(row.id)}>عرض المستندات</button></td>
            {canManage ? <td>{row.status === "draft" ? <button className="btn primary small" disabled={busy} onClick={()=>transition(row,"activate")}>تفعيل</button> : row.status === "active" ? <button className="btn secondary small" disabled={busy} onClick={()=>transition(row,"terminate")}>إنهاء</button> : "—"}</td> : null}
          </tr>
        ))}</tbody></table></div>
      ) : <div className="empty-state">لا توجد عقود مطابقة.</div>}
    </section>
    {selectedContract&&<section className="panel"><div className="table-toolbar"><div><h2>مستندات العقد</h2><p>{contracts.find(x=>x.id===selectedContract)?.contract_title||"العقد المحدد"} · ملفات PDF خاصة</p></div><button className="btn secondary small" onClick={()=>setSelectedContract("")}>إغلاق</button></div>
      {canManage&&<div className="grid-two"><label>اسم المستند<input maxLength="160" value={documentTitle} onChange={e=>setDocumentTitle(e.target.value)} placeholder="مثال: النسخة الموقعة من العقد"/></label><label>نوع المستند<select value={documentKind} onChange={e=>setDocumentKind(e.target.value)}>{Object.entries(docLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className="full-width">ملف PDF (حتى 20 ميجابايت)<input type="file" accept="application/pdf,.pdf" onChange={uploadDocument} disabled={busy}/></label></div>}
      {(documents[selectedContract]||[]).length?<div className="table-wrap"><table><thead><tr><th>المستند</th><th>النوع</th><th>الحجم</th><th>التاريخ</th><th>إجراء</th></tr></thead><tbody>{documents[selectedContract].map(item=><tr key={item.id}><td>{item.document_title}</td><td>{docLabels[item.document_kind]||item.document_kind}</td><td>{(item.size_bytes/1048576).toFixed(2)} MB</td><td>{new Date(item.created_at).toLocaleDateString("ar-EG")}</td><td><button className="btn secondary small" onClick={()=>downloadDocument(item)}>تنزيل آمن</button> {canManage&&<button className="btn danger small" disabled={busy} onClick={()=>deleteDocument(item)}>حذف</button>}</td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد مستندات مرفقة بهذا العقد.</div>}
      <p className="security-muted">لا يُنشأ رابط عام؛ التنزيل عبر رابط مؤقت لمدة 60 ثانية بعد تحقق صلاحيات التخزين.</p>
    </section>}
    <section className="panel"><h2>ضوابط المستندات</h2><ul><li>ملفات PDF تحفظ في bucket خاص غير عام، مع سياسات Storage للتحقق من المؤسسة والطرف المرتبط بالعقد.</li><li>الإدارة المخولة فقط ترفع وتحذف المستندات؛ الطرف يرى مستندات عقده المفعّل أو المنتهي فقط.</li><li>التنزيل عبر رابط موقع مؤقت، ولا تُحفظ الروابط الموقعة في قاعدة البيانات.</li><li>الحد الأقصى 20 ميجابايت لكل ملف، ونوع PDF فقط؛ الفحص المتقدم للبرمجيات الخبيثة غير متوفر في هذا الإصدار.</li><li>رفع نسخة موقعة لا يثبت صحة التوقيع أو قانونيته؛ يجب التحقق منها ومراجعة العقد قانونيًا خارج النظام.</li><li>تأكد من تطبيق Migration 029 قبل استخدام رفع المستندات؛ لم تُطبق على قاعدة بياناتك من هنا.</li></ul></section>
  </>;
}

function StaffAttendanceCenter({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin", "branch_manager"].includes(role);
  const [records, setRecords] = useState([]);
  const [members, setMembers] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [staffContracts, setStaffContracts] = useState([]);
  const [leaveDraft, setLeaveDraft] = useState({ starts_on: new Date().toISOString().slice(0,10), ends_on: new Date().toISOString().slice(0,10), reason: "" });
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [filterDate, setFilterDate] = useState(new Date().toISOString().slice(0,10));
  const statusLabels = { present:"حاضر", late:"متأخر", absent:"غائب", excused:"إذن/إجازة" };
  const roleLabels = { branch_manager:"مدير فرع", team_manager:"مدير فريق", coach:"مدرب", finance:"موظف مالي", staff:"موظف" };
  const time = value => value ? new Date(value).toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"}) : "—";

  async function refresh() {
    if (!organizationId || !supabase) { setLoading(false); setNotice("يلزم ربط مؤسسة وقاعدة بيانات لتسجيل الحضور الفعلي."); return; }
    setLoading(true);
    const [attendanceRes, leaveRes, contractsRes] = await Promise.all([
      supabase.from("organization_staff_attendance").select("id,employee_user_id,employee_name_snapshot,role_snapshot,work_date,check_in_at,check_out_at,status,note").eq("organization_id",organizationId).eq("work_date",filterDate).order("check_in_at",{ascending:false,nullsFirst:false}).limit(500),
      supabase.from("organization_staff_leave_requests").select("id,employee_user_id,employee_name_snapshot,starts_on,ends_on,reason,status,review_note,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(200),
      supabase.from("organization_staff_contracts").select("id,party_user_id,party_name_snapshot,contract_title,start_date,end_date,status").eq("organization_id",organizationId).order("start_date",{ascending:false}).limit(500)
    ]);
    if (attendanceRes.error) setNotice("تعذر تحميل الحضور: "+attendanceRes.error.message+" — تأكد من تطبيق Migration 026.");
    else { setRecords(attendanceRes.data||[]); setNotice(""); }
    if (leaveRes.error) setNotice(v=>v || "تعذر تحميل طلبات الإجازة: "+leaveRes.error.message);
    else setLeaveRequests(leaveRes.data||[]);
    if (contractsRes.error) setNotice(v=>v || "تعذر تحميل ملخص العقود: "+contractsRes.error.message+" — تأكد من تطبيق Migration 028.");
    else setStaffContracts(contractsRes.data||[]);
    if (canManage) {
      const m=await supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").in("role",["branch_manager","team_manager","coach","finance","staff"]).order("created_at",{ascending:true}).limit(500);
      if(m.error) setNotice(v=>v || "تعذر تحميل الموظفين: "+m.error.message); else setMembers(m.data||[]);
    }
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role,filterDate]);

  async function runRpc(name,args,success) {
    setBusy(true); setNotice("جارٍ تنفيذ العملية...");
    const {error}=await supabase.rpc(name,args);
    setBusy(false);
    if(error) setNotice("تعذر تنفيذ العملية: "+error.message); else { setNotice(success); refresh(); }
  }
  const todayRecord=records.find(x=>x.employee_user_id===user?.id);
  async function checkIn(){ await runRpc("staff_attendance_check_in",{p_organization_id:organizationId},"تم تسجيل حضورك."); }
  async function checkOut(){ await runRpc("staff_attendance_check_out",{p_organization_id:organizationId},"تم تسجيل انصرافك."); }
  async function requestLeave(e){ e.preventDefault(); if(!leaveDraft.reason.trim()) return; await runRpc("request_staff_leave",{p_organization_id:organizationId,p_starts_on:leaveDraft.starts_on,p_ends_on:leaveDraft.ends_on,p_reason:leaveDraft.reason.trim()},"تم إرسال طلب الإجازة للمراجعة."); setLeaveDraft({...leaveDraft,reason:""}); }
  async function reviewLeave(row,approve){ const note=window.prompt(approve?"ملاحظة الاعتماد (اختياري)":"سبب رفض الطلب (مطلوب)",""); if(note===null) return; if(!approve && !note.trim()){setNotice("اكتب سبب رفض الطلب.");return;} await runRpc("review_staff_leave",{p_request_id:row.id,p_approve:approve,p_review_note:note.trim()||null},approve?"تم اعتماد الإجازة.":"تم رفض طلب الإجازة."); }
  async function setStatus(row,status){ if(!window.confirm("تأكيد تحديث حالة حضور "+row.employee_name_snapshot+" إلى "+(statusLabels[status]||status)+"؟")) return; await runRpc("manager_set_staff_attendance_status",{p_attendance_id:row.id,p_status:status,p_note:null},"تم تحديث حالة الحضور."); }
  const shownRecords=canManage?records:records.filter(x=>x.employee_user_id===user?.id);
  const shownLeaves=canManage?leaveRequests:leaveRequests.filter(x=>x.employee_user_id===user?.id);
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الموارد البشرية</div><h1>حضور وانصراف الموظفين</h1><p>سجل يومي للمدربين والموظفين والمديرين، منفصل عن حضور اللاعبين.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {canManage&&<section className="panel"><div className="table-toolbar"><div><h2>الملف الإداري الموحد للفريق</h2><p>ملخص الموظفين والمدربين والعقود والحضور وطلبات الإجازة في شاشة واحدة، وفق صلاحيات المؤسسة.</p></div><span className="status">{members.length} عضو نشط</span></div>
      <div className="stats-grid finance-stats-grid"><div className="stat-card"><span>حاضرون اليوم</span><strong>{records.filter(x=>x.check_in_at).length}</strong></div><div className="stat-card"><span>طلبات إجازة معلقة</span><strong>{leaveRequests.filter(x=>x.status==="pending").length}</strong></div><div className="stat-card"><span>عقود سارية</span><strong>{staffContracts.filter(x=>x.status==="active"&&(!x.end_date||x.end_date>=filterDate)).length}</strong></div></div>
      {members.length?<div className="table-wrap"><table><thead><tr><th>عضو الفريق</th><th>الدور</th><th>الحضور ({filterDate})</th><th>العقد</th><th>طلبات الإجازة</th></tr></thead><tbody>{members.map(member=>{const contract=staffContracts.find(c=>c.party_user_id===member.user_id);const attendance=records.find(a=>a.employee_user_id===member.user_id);const pending=leaveRequests.filter(l=>l.employee_user_id===member.user_id&&l.status==="pending").length;return <tr key={member.user_id}><td>{member.profiles?.display_name||"عضو"}</td><td>{roleLabels[member.role]||member.role}</td><td>{attendance?(statusLabels[attendance.status]||attendance.status):"لم يسجل"}</td><td>{contract?`${contract.contract_title} · ${contract.status==="active"?"ساري":contract.status==="terminated"?"منتهي":"مسودة"}${contract.end_date?` حتى ${contract.end_date}`:""}`:"لا يوجد عقد مسجل"}</td><td>{pending?`${pending} قيد المراجعة`:"لا توجد"}</td></tr>})}</tbody></table></div>:<p className="security-muted">لا يوجد أعضاء نشطون ضمن الأدوار الوظيفية.</p>}
      <p className="security-muted">هذا ملخص إداري للقراءة فقط؛ لا ينشئ خصومات أو رواتب أو قرارات توظيف تلقائية، ولا يستبدل مراجعة تفاصيل كل عقد أو طلب.</p>
    </section>}
    {!canManage&&<section className="panel"><h2>تسجيل اليوم</h2><p>تسجيل الحضور والانصراف لحسابك داخل المؤسسة.</p><div className="stats-grid finance-stats-grid"><div className="stat-card"><span>الحضور</span><strong>{time(todayRecord?.check_in_at)}</strong></div><div className="stat-card"><span>الانصراف</span><strong>{time(todayRecord?.check_out_at)}</strong></div><div className="stat-card"><span>الحالة</span><strong>{statusLabels[todayRecord?.status]||"لم يسجل"}</strong></div></div><div className="heading-actions"><button className="btn primary" disabled={busy||Boolean(todayRecord?.check_in_at)} onClick={checkIn}>تسجيل الحضور</button><button className="btn secondary" disabled={busy||!todayRecord?.check_in_at||Boolean(todayRecord?.check_out_at)} onClick={checkOut}>تسجيل الانصراف</button></div><p className="security-muted">يستخدم النظام توقيت الخادم عند التسجيل. لا يعتمد على ساعة الجهاز لإثبات وقت الحضور.</p></section>}
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>{canManage?"سجل حضور المؤسسة":"سجل حضوري"}</h2><p>{canManage?"يمكن للإدارة مراجعة سجلات الأعضاء النشطين.":"تعرض سجلات حسابك فقط."}</p></div><label>التاريخ<input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)}/></label></div>
      {loading?<p>جارٍ تحميل السجلات...</p>:shownRecords.length?<div className="table-wrap"><table><thead><tr>{canManage&&<th>الموظف</th>}<th>الدور</th><th>التاريخ</th><th>الحضور</th><th>الانصراف</th><th>الحالة</th>{canManage&&<th>إجراء</th>}</tr></thead><tbody>{shownRecords.map(row=><tr key={row.id}>{canManage&&<td>{row.employee_name_snapshot}</td>}<td>{roleLabels[row.role_snapshot]||row.role_snapshot}</td><td>{row.work_date}</td><td>{time(row.check_in_at)}</td><td>{time(row.check_out_at)}</td><td><span className="status">{statusLabels[row.status]||row.status}</span></td>{canManage&&<td><select aria-label="تغيير حالة الحضور" value={row.status} disabled={busy} onChange={e=>setStatus(row,e.target.value)}><option value="present">حاضر</option><option value="late">متأخر</option><option value="absent">غائب</option><option value="excused">إذن/إجازة</option></select></td>}</tr>)}</tbody></table></div>:<div className="empty-state">لا توجد سجلات حضور لهذا التاريخ.</div>}
    </section>
    <section className="panel"><h2>طلبات الإجازات والأذونات</h2>{!canManage&&<form onSubmit={requestLeave} className="grid-two"><label>من تاريخ<input type="date" required value={leaveDraft.starts_on} onChange={e=>setLeaveDraft({...leaveDraft,starts_on:e.target.value})}/></label><label>إلى تاريخ<input type="date" min={leaveDraft.starts_on} required value={leaveDraft.ends_on} onChange={e=>setLeaveDraft({...leaveDraft,ends_on:e.target.value})}/></label><label className="full-width">السبب<textarea required maxLength={500} value={leaveDraft.reason} onChange={e=>setLeaveDraft({...leaveDraft,reason:e.target.value})} placeholder="اكتب سبب الإجازة أو الإذن"/></label><button className="btn primary" disabled={busy}>إرسال طلب الإجازة</button></form>}
      {shownLeaves.length?<div className="table-wrap"><table><thead><tr>{canManage&&<th>الموظف</th>}<th>الفترة</th><th>السبب</th><th>الحالة</th>{canManage&&<th>مراجعة</th>}</tr></thead><tbody>{shownLeaves.map(row=><tr key={row.id}>{canManage&&<td>{row.employee_name_snapshot}</td>}<td>{row.starts_on} — {row.ends_on}</td><td>{row.reason}</td><td><span className="status">{{pending:"قيد المراجعة",approved:"مقبول",rejected:"مرفوض"}[row.status]||row.status}</span></td>{canManage&&<td>{row.status==="pending"?<><button className="btn primary small" disabled={busy} onClick={()=>reviewLeave(row,true)}>اعتماد</button> <button className="btn secondary small" disabled={busy} onClick={()=>reviewLeave(row,false)}>رفض</button></>:row.review_note||"—"}</td>}</tr>)}</tbody></table></div>:<p className="security-muted">لا توجد طلبات إجازة.</p>}
    </section>
    <section className="panel"><h2>ضوابط الحضور</h2><ul><li>الموظف أو المدرب يسجل حضوره وانصرافه بنفسه، ولا يمكنه تعديل الأوقات بعد التسجيل.</li><li>الإدارة تستطيع تعديل حالة اليوم فقط إلى حاضر أو متأخر أو غائب أو إذن/إجازة، مع تسجيل التغيير.</li><li>طلبات الإجازة تحتاج اعتماد مدير مخول، ولا تتحول تلقائيًا إلى غياب أو حضور قبل المراجعة.</li><li>لا يوجد GPS أو بصمة أو تحقق من موقع الجهاز في هذا الإصدار.</li><li>ربط الحضور بالرواتب أو احتساب الخصومات تلقائيًا غير مفعل؛ لا يخصم النظام أموالًا بناءً على الحضور.</li></ul></section>
  </>;
}

function StaffProfessionalProfiles({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin", "branch_manager"].includes(role);
  const [members, setMembers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [selected, setSelected] = useState("");
  const [licenseDraft, setLicenseDraft] = useState({title:"",issuer:"",reference_number:"",issued_on:"",expires_on:"",document_id:""});
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [documentTitle, setDocumentTitle] = useState("");
  const [documentFile, setDocumentFile] = useState(null);
  const empty = { job_title:"", specialization:"", qualifications:"", certifications:"", experience_years:0, previous_experience:"", professional_notes:"" };
  const [draft, setDraft] = useState(empty);
  async function refresh() {
    if (!supabase || !organizationId) { setLoading(false); setNotice("يلزم ربط المؤسسة وقاعدة البيانات لعرض الملفات الوظيفية."); return; }
    setLoading(true);
    const [p, m, d, l] = await Promise.all([
      supabase.from("organization_staff_professional_profiles").select("id,employee_user_id,job_title,specialization,qualifications,certifications,experience_years,previous_experience,professional_notes,updated_at").eq("organization_id",organizationId).order("updated_at",{ascending:false}).limit(500),
      canManage ? supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").in("role",["branch_manager","team_manager","coach","finance","staff"]).order("created_at",{ascending:true}).limit(500) : Promise.resolve({data:[],error:null}),
      supabase.from("organization_staff_professional_documents").select("id,employee_user_id,document_title,document_kind,mime_type,size_bytes,object_path,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(500),
      supabase.from("organization_staff_professional_licenses").select("id,employee_user_id,title,issuer,reference_number,issued_on,expires_on,review_status,review_note,created_at,document_id").eq("organization_id",organizationId).order("expires_on",{ascending:true}).limit(500)
    ]);
    if (p.error) setNotice("تعذر تحميل الملفات الوظيفية: "+p.error.message+" — تأكد من تطبيق Migration 031.");
    else { setProfiles(p.data||[]); setNotice(""); }
    if (m.error) setNotice(v=>v||("تعذر تحميل أعضاء المؤسسة: "+m.error.message)); else setMembers(m.data||[]);
    if (d.error) setNotice(v=>v||("تعذر تحميل المستندات: "+d.error.message+" — تأكد من تطبيق Migration 032.")); else setDocuments(d.data||[]);
    if (l.error) setNotice(v=>v||("تعذر تحميل التراخيص: "+l.error.message+" — تأكد من تطبيق Migration 033.")); else setLicenses(l.data||[]);
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  const own = profiles.find(x=>x.employee_user_id===user?.id);
  const current = canManage ? profiles.find(x=>x.employee_user_id===selected) : own;
  const documentOwner = canManage ? selected : user?.id;
  const shown = canManage ? profiles : (own?[own]:[]);
  const visibleDocuments = documents.filter(d=>d.employee_user_id===documentOwner);
  const visibleLicenses = licenses.filter(x=>x.employee_user_id===documentOwner);
  async function addLicense(e) {
    e.preventDefault(); if(!canManage||!selected||!licenseDraft.title.trim()) return;
    if(licenseDraft.expires_on && licenseDraft.issued_on && licenseDraft.expires_on<licenseDraft.issued_on){setNotice("تاريخ الانتهاء لا يمكن أن يسبق تاريخ الإصدار.");return;}
    setBusy(true);setNotice("جارٍ تسجيل الشهادة أو الترخيص...");
    const {error}=await supabase.rpc("create_staff_professional_license",{p_organization_id:organizationId,p_employee_user_id:selected,p_title:licenseDraft.title.trim(),p_issuer:licenseDraft.issuer.trim(),p_reference_number:licenseDraft.reference_number.trim(),p_issued_on:licenseDraft.issued_on||null,p_expires_on:licenseDraft.expires_on||null,p_document_id:licenseDraft.document_id||null});
    setBusy(false);if(error){setNotice("تعذر تسجيل الشهادة: "+error.message);return;}setLicenseDraft({title:"",issuer:"",reference_number:"",issued_on:"",expires_on:"",document_id:""});setNotice("تم تسجيل الشهادة وإرسالها للمراجعة.");await refresh();
  }
  async function reviewLicense(row,status){
    if(!canManage)return;const note=window.prompt(status==="verified"?"ملاحظة اعتماد (اختياري)":"سبب الرفض");if(note===null)return;if(status==="rejected"&&!note.trim()){setNotice("اكتب سبب الرفض.");return;}
    setBusy(true);const {error}=await supabase.rpc("review_staff_professional_license",{p_license_id:row.id,p_review_status:status,p_review_note:note.trim()});setBusy(false);if(error)setNotice("تعذرت المراجعة: "+error.message);else{setNotice(status==="verified"?"تم اعتماد الشهادة.":"تم رفض الشهادة.");await refresh();}
  }
  useEffect(()=>{ setDraft(current ? {job_title:current.job_title||"",specialization:current.specialization||"",qualifications:current.qualifications||"",certifications:current.certifications||"",experience_years:current.experience_years||0,previous_experience:current.previous_experience||"",professional_notes:current.professional_notes||""} : empty); },[selected,profiles]);
  async function saveProfile(e) {
    e.preventDefault(); if (!canManage || !selected || !draft.job_title.trim()) return;
    setBusy(true); setNotice("جارٍ حفظ الملف الوظيفي...");
    const {error}=await supabase.rpc("save_staff_professional_profile",{p_organization_id:organizationId,p_employee_user_id:selected,p_job_title:draft.job_title.trim(),p_specialization:draft.specialization.trim(),p_qualifications:draft.qualifications.trim(),p_certifications:draft.certifications.trim(),p_experience_years:Number(draft.experience_years),p_previous_experience:draft.previous_experience.trim(),p_professional_notes:draft.professional_notes.trim()});
    setBusy(false); if(error) setNotice("تعذر الحفظ: "+error.message); else {setNotice("تم حفظ الملف الوظيفي.");await refresh();}
  }
  async function uploadProfessionalDocument(e) {
    e.preventDefault();
    if (!canManage || !selected || !documentFile || !supabase) return;
    const file=documentFile;
    if (file.type!=="application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) { setNotice("يُسمح بملفات PDF فقط."); return; }
    if (file.size<1 || file.size>10*1024*1024) { setNotice("الحد الأقصى لحجم المستند 10 ميجابايت."); return; }
    const safeId=crypto.randomUUID();
    const objectPath=`${organizationId}/${selected}/${safeId}.pdf`;
    setBusy(true); setNotice("جارٍ رفع المستند إلى التخزين الخاص...");
    const {error:uploadError}=await supabase.storage.from("liorven-staff-professional-documents").upload(objectPath,file,{contentType:"application/pdf",upsert:false});
    if(uploadError){setBusy(false);setNotice("تعذر رفع المستند: "+uploadError.message);return;}
    const {error:insertError}=await supabase.from("organization_staff_professional_documents").insert({organization_id:organizationId,employee_user_id:selected,uploaded_by:user.id,object_path:objectPath,document_title:(documentTitle.trim()||file.name.replace(/\.pdf$/i,"").trim()).slice(0,160),document_kind:"qualification_certificate",mime_type:"application/pdf",size_bytes:file.size});
    setBusy(false);
    if(insertError){setNotice("تم رفع الملف لكن تعذر تسجيل بياناته. أوقفنا إتاحته؛ يلزم تنظيف الملف اليتيم من التخزين بواسطة مسؤول النظام. "+insertError.message);return;}
    setDocumentTitle("");setDocumentFile(null);e.target.reset();setNotice("تم رفع المستند وحفظ بياناته في مساحة خاصة.");await refresh();
  }
  async function openProfessionalDocument(doc) {
    if(!supabase) return;
    const popup=window.open("about:blank","_blank");
    setBusy(true);setNotice("جارٍ تجهيز رابط آمن مؤقت...");
    const {data,error}=await supabase.storage.from("liorven-staff-professional-documents").createSignedUrl(doc.object_path,60);
    setBusy(false);
    if(error||!data?.signedUrl){if(popup)popup.close();setNotice("تعذر فتح المستند: "+(error?.message||"الرابط غير متاح"));return;}
    if(popup){popup.location.href=data.signedUrl;}else{setNotice("تعذر فتح نافذة المستند؛ اسمح بالنوافذ المنبثقة ثم حاول مجددًا.");return;}
    setNotice("رابط المستند مؤقت وصالح لمدة 60 ثانية.");
  }
  const roleLabels={branch_manager:"مدير فرع",team_manager:"مدير فريق",coach:"مدرب",finance:"موظف مالي",staff:"موظف"};
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الموارد البشرية</div><h1>ملفات الموظفين والمدربين</h1><p>الملف المهني والمؤهلات والخبرات والمستندات الداعمة داخل المؤسسة.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {canManage&&<section className="panel"><h2>إضافة أو تحديث ملف مهني</h2><p className="security-muted">اختر عضوًا نشطًا من المؤسسة. الحفظ يتم عبر تحقق خادمي من صلاحية المدير.</p>
      <form onSubmit={saveProfile} className="grid-two">
        <label className="full-width">الموظف أو المدرب<select required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">اختر عضوًا</option>{members.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||"عضو"} · {roleLabels[m.role]||m.role}</option>)}</select></label>
        <label>المسمى الوظيفي<input required minLength="2" maxLength="120" value={draft.job_title} onChange={e=>setDraft({...draft,job_title:e.target.value})} placeholder="مدرب كرة قدم"/></label>
        <label>التخصص<input maxLength="160" value={draft.specialization} onChange={e=>setDraft({...draft,specialization:e.target.value})} placeholder="تدريب الناشئين"/></label>
        <label>سنوات الخبرة<input type="number" min="0" max="60" value={draft.experience_years} onChange={e=>setDraft({...draft,experience_years:e.target.value})}/></label>
        <label className="full-width">المؤهلات العلمية والمهنية<textarea maxLength="2000" rows="3" value={draft.qualifications} onChange={e=>setDraft({...draft,qualifications:e.target.value})}/></label>
        <label className="full-width">الشهادات والدورات<textarea maxLength="2000" rows="3" value={draft.certifications} onChange={e=>setDraft({...draft,certifications:e.target.value})}/></label>
        <label className="full-width">الخبرات السابقة<textarea maxLength="3000" rows="4" value={draft.previous_experience} onChange={e=>setDraft({...draft,previous_experience:e.target.value})}/></label>
        <label className="full-width">ملاحظات مهنية<textarea maxLength="2000" rows="3" value={draft.professional_notes} onChange={e=>setDraft({...draft,professional_notes:e.target.value})}/></label>
        <div><button className="btn primary" disabled={busy||!selected}>{busy?"جارٍ الحفظ...":"حفظ الملف الوظيفي"}</button></div>
      </form>
    </section>}
    <section className="panel"><div className="table-toolbar"><div><h2>{canManage?"الملفات المهنية للمؤسسة":"ملفي المهني"}</h2><p>{canManage?"تظهر الملفات المهنية لأعضاء المؤسسة النشطين فقط.":"يمكنك الاطلاع على ملفك المهني ومستنداتك المسجلة لدى المؤسسة."}</p></div><span className="status">{shown.length} ملف</span></div>
      {loading?<p>جارٍ تحميل الملفات...</p>:shown.length?<div className="table-wrap"><table><thead><tr>{canManage&&<th>العضو</th>}<th>المسمى الوظيفي</th><th>التخصص</th><th>الخبرة</th><th>آخر تحديث</th></tr></thead><tbody>{shown.map(row=><tr key={row.id}>{canManage&&<td>{members.find(m=>m.user_id===row.employee_user_id)?.profiles?.display_name||"عضو"}</td>}<td>{row.job_title}</td><td>{row.specialization||"—"}</td><td>{row.experience_years} سنة</td><td>{new Date(row.updated_at).toLocaleDateString("ar-EG")}</td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد ملفات مهنية مسجلة حتى الآن.</div>}
    </section>
    {canManage&&<section className="panel"><h2>إرفاق شهادة أو مستند مهني</h2><p className="security-muted">المستندات مرتبطة بعضو محدد وتُحفظ في Bucket خاص غير عام. اختر العضو أولًا.</p>
      <form onSubmit={uploadProfessionalDocument} className="grid-two">
        <label>اسم المستند<input maxLength="160" value={documentTitle} onChange={e=>setDocumentTitle(e.target.value)} placeholder="شهادة تدريب معتمدة"/></label>
        <label>ملف PDF فقط<input type="file" accept="application/pdf,.pdf" onChange={e=>setDocumentFile(e.target.files?.[0]||null)} required/></label>
        <div><button className="btn primary" disabled={busy||!selected||!documentFile}>رفع المستند بشكل خاص</button></div>
      </form>
    </section>}
    <section className="panel"><div className="table-toolbar"><div><h2>{canManage?"مستندات العضو المحدد":"مستنداتي المهنية"}</h2><p>فتح المستند ينشئ رابط تنزيل مؤقتًا لمدة 60 ثانية.</p></div><span className="status">{visibleDocuments.length} مستند</span></div>
      {!documentOwner?<div className="empty-state">اختر عضوًا لعرض مستنداته.</div>:visibleDocuments.length?<div className="table-wrap"><table><thead><tr><th>اسم المستند</th><th>النوع</th><th>الحجم</th><th>تاريخ الرفع</th><th>فتح</th></tr></thead><tbody>{visibleDocuments.map(doc=><tr key={doc.id}><td>{doc.document_title}</td><td>شهادة / مؤهل</td><td>{(doc.size_bytes/1024/1024).toFixed(2)} MB</td><td>{new Date(doc.created_at).toLocaleDateString("ar-EG")}</td><td><button className="btn secondary small" disabled={busy} onClick={()=>openProfessionalDocument(doc)}>فتح آمن</button></td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد مستندات مرفقة لهذا العضو.</div>}
    </section>
    <section className="panel">
      <div className="table-toolbar"><div><h2>{canManage?"التراخيص والشهادات المهنية":"تراخيصي وشهاداتي المهنية"}</h2><p>متابعة جهة الإصدار وتاريخ الإصدار والانتهاء وحالة المراجعة.</p></div><span className="status">{visibleLicenses.length} سجل</span></div>
      {canManage&&<form onSubmit={addLicense} className="grid-two">
        <label>اسم الشهادة أو الترخيص<input required maxLength="160" value={licenseDraft.title} onChange={e=>setLicenseDraft({...licenseDraft,title:e.target.value})} placeholder="رخصة مدرب كرة قدم"/></label>
        <label>جهة الإصدار<input maxLength="160" value={licenseDraft.issuer} onChange={e=>setLicenseDraft({...licenseDraft,issuer:e.target.value})} placeholder="الاتحاد أو الجهة المانحة"/></label>
        <label>رقم مرجعي (اختياري)<input maxLength="80" value={licenseDraft.reference_number} onChange={e=>setLicenseDraft({...licenseDraft,reference_number:e.target.value})}/></label>
        <label>المستند المرتبط<select value={licenseDraft.document_id} onChange={e=>setLicenseDraft({...licenseDraft,document_id:e.target.value})}><option value="">بدون مستند مرفق</option>{visibleDocuments.map(d=><option key={d.id} value={d.id}>{d.document_title}</option>)}</select></label>
        <label>تاريخ الإصدار<input type="date" value={licenseDraft.issued_on} onChange={e=>setLicenseDraft({...licenseDraft,issued_on:e.target.value})}/></label>
        <label>تاريخ الانتهاء (اختياري)<input type="date" min={licenseDraft.issued_on||undefined} value={licenseDraft.expires_on} onChange={e=>setLicenseDraft({...licenseDraft,expires_on:e.target.value})}/></label>
        <div><button className="btn primary" disabled={busy||!selected}>تسجيل الشهادة أو الترخيص</button></div>
      </form>}
      {visibleLicenses.length?<div className="table-wrap"><table><thead><tr><th>الشهادة / الترخيص</th><th>جهة الإصدار</th><th>الإصدار</th><th>الانتهاء</th><th>الحالة</th>{canManage&&<th>مراجعة</th>}</tr></thead><tbody>{visibleLicenses.map(row=>{const expired=row.expires_on&&row.expires_on<new Date().toISOString().slice(0,10);const label=expired?"منتهي بالتاريخ":({pending:"بانتظار المراجعة",verified:"معتمد",rejected:"مرفوض"}[row.review_status]||row.review_status);return <tr key={row.id}><td>{row.title}{row.reference_number?` · ${row.reference_number}`:""}</td><td>{row.issuer||"—"}</td><td>{row.issued_on||"—"}</td><td>{row.expires_on||"غير محدد"}</td><td><span className="status">{label}</span></td>{canManage&&<td>{row.review_status==="pending"?<><button className="btn primary small" disabled={busy} onClick={()=>reviewLicense(row,"verified")}>اعتماد</button> <button className="btn secondary small" disabled={busy} onClick={()=>reviewLicense(row,"rejected")}>رفض</button></>:row.review_note||"—"}</td>}</tr>})}</tbody></table></div>:<div className="empty-state">لا توجد شهادات أو تراخيص مسجلة لهذا العضو.</div>}
      <p className="security-muted">الحالة «منتهي بالتاريخ» محسوبة عند عرض الصفحة ولا تُعدّل سجل الاعتماد الأصلي. النظام لا يتحقق من صحة الترخيص لدى الجهة المانحة ولا يجدد التراخيص تلقائيًا.</p>
    </section>
    <section className="panel"><h2>ضوابط البيانات والخصوصية</h2><ul><li>المعلومات هنا مهنية فقط. لا تُدخل الرقم القومي أو بيانات البنك أو كلمات المرور أو السجلات الطبية.</li><li>المدير المخول يدير الملفات، والعضو يقرأ ملفه ومستنداته فقط.</li><li>المستندات PDF فقط وبحد أقصى 10 ميجابايت، مع تخزين خاص وروابط مؤقتة.</li><li>لا يتوفر فحص برمجيات خبيثة أو OCR أو التحقق من صحة الشهادات في هذا الإصدار؛ يجب مراجعة الملف بشريًا قبل الاعتماد.</li><li>تطبيق migrations 032 و033 واختبار RLS وسياسات Storage على مشروع تجريبي مطلوب قبل استخدام بيانات حقيقية.</li></ul></section>
  </>;
}


function BranchManagerScopesCenter({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin"].includes(role);
  const [branches,setBranches]=useState([]),[managers,setManagers]=useState([]),[scopes,setScopes]=useState([]);
  const [draft,setDraft]=useState({manager_user_id:"",branch_id:""});
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  async function refresh(){
    if(!supabase||!organizationId){setLoading(false);setNotice("يلزم الاتصال بقاعدة بيانات المؤسسة لإدارة نطاقات الفروع.");return;}
    setLoading(true);
    const scopeRes=await supabase.from("organization_branch_manager_scopes").select("id,manager_user_id,branch_id,is_active,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false});
    if(scopeRes.error){setNotice("تعذر تحميل نطاقات الفروع. راجع تطبيق Migration 043 وصلاحيات RLS: "+scopeRes.error.message);setLoading(false);return;}
    const allowedBranchIds=[...new Set((scopeRes.data||[]).filter(x=>x.is_active).map(x=>x.branch_id))];
    const branchQuery=supabase.from("branches").select("id,name").eq("organization_id",organizationId).order("name");
    const [branchRes,memberRes]=await Promise.all([
      canManage ? branchQuery : (allowedBranchIds.length ? branchQuery.in("id",allowedBranchIds) : Promise.resolve({data:[],error:null})),
      canManage ? supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").eq("role","branch_manager").order("created_at") : Promise.resolve({data:[],error:null})
    ]);
    const failed=[branchRes,memberRes].find(x=>x.error);
    if(failed){setNotice("تعذر تحميل بيانات النطاقات: "+failed.error.message);}
    else {setScopes(scopeRes.data||[]);setBranches(branchRes.data||[]);setManagers(memberRes.data||[]);setNotice("");}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  async function saveScope(e){
    e.preventDefault();if(!draft.manager_user_id||!draft.branch_id)return;
    setBusy(true);const {error}=await supabase.rpc("set_organization_branch_manager_scope",{p_organization_id:organizationId,p_manager_user_id:draft.manager_user_id,p_branch_id:draft.branch_id,p_is_active:true});setBusy(false);
    if(error){setNotice("لم يتم حفظ النطاق: "+error.message);return;}
    setDraft({manager_user_id:"",branch_id:""});setNotice("تم حفظ نطاق مدير الفرع.");await refresh();
  }
  async function toggleScope(row){
    setBusy(true);const {error}=await supabase.rpc("set_organization_branch_manager_scope",{p_organization_id:organizationId,p_manager_user_id:row.manager_user_id,p_branch_id:row.branch_id,p_is_active:!row.is_active});setBusy(false);
    if(error){setNotice("تعذر تحديث النطاق: "+error.message);return;}await refresh();
  }
  const branchName=id=>branches.find(x=>x.id===id)?.name||"فرع غير متاح";
  const managerName=id=>managers.find(x=>x.user_id===id)?.profiles?.display_name||managers.find(x=>x.user_id===id)?.user_id?.slice(0,8)||id.slice(0,8);
  if(loading)return <div className="panel" dir="rtl"><h2>نطاقات مديري الفروع</h2><p>جارٍ تحميل الصلاحيات...</p></div>;
  return <div className="page-stack" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · BRANCH ACCESS</div><h1>نطاقات مديري الفروع</h1><p>تحديد الفروع التي يستطيع مدير الفرع الاطلاع على بياناتها الإدارية المسموح بها.</p></div><button className="btn secondary" onClick={refresh}>تحديث</button></div>
    {notice&&<div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>حالة نطاقات الوصول</b><p>{notice}</p></div></div>}
    {canManage&&<section className="panel"><h2>إسناد فرع إلى مدير</h2><p className="security-muted">يجب أن يكون الحساب عضوًا نشطًا بدور «مدير فرع» داخل المؤسسة نفسها.</p><form className="grid-two" onSubmit={saveScope}>
      <label>مدير الفرع<select required value={draft.manager_user_id} onChange={e=>setDraft({...draft,manager_user_id:e.target.value})}><option value="">اختر مديرًا</option>{managers.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||m.user_id.slice(0,8)}</option>)}</select></label>
      <label>الفرع<select required value={draft.branch_id} onChange={e=>setDraft({...draft,branch_id:e.target.value})}><option value="">اختر فرعًا</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <div><button className="btn primary" disabled={busy||!draft.manager_user_id||!draft.branch_id}>حفظ النطاق</button></div>
    </form></section>}
    <section className="panel"><div className="panel-head"><div><h2>{canManage?"سجل نطاقات مديري الفروع":"الفروع المسندة إليّ"}</h2><p>النطاق غير النشط لا يمنح وصولًا إلى بيانات الفرع.</p></div></div>
      {scopes.length?<div className="table-wrap"><table><thead><tr>{canManage&&<th>مدير الفرع</th>}<th>الفرع</th><th>الحالة</th>{canManage&&<th>الإجراء</th>}</tr></thead><tbody>{scopes.map(row=><tr key={row.id}>{canManage&&<td>{managerName(row.manager_user_id)}</td>}<td>{branchName(row.branch_id)}</td><td><span className="status">{row.is_active?"نشط":"موقوف"}</span></td>{canManage&&<td><button className="btn secondary small" disabled={busy} onClick={()=>toggleScope(row)}>{row.is_active?"إيقاف النطاق":"إعادة التفعيل"}</button></td>}</tr>)}</tbody></table></div>:<div className="empty-state">لا توجد نطاقات فروع مسجلة لهذا الحساب.</div>}
    </section>
    <section className="panel"><h2>حدود الحماية في هذا الإصدار</h2><ul><li>نطاقات الفرع تطبق على قراءة دليل الأقسام وخطوط التبعية الوظيفية.</li><li>مدير الفرع لا يستطيع إنشاء الأقسام أو تعديل خطوط التبعية من خلال إجراءات الهيكل الإداري.</li><li>هذا الإصدار لا يفرض نطاق الفرع بعد على كل وحدات اللاعبين والمالية والوسائط؛ يجب إضافة تحقق مستقل لكل جدول وRPC قبل منح مديري الفروع هذه الوحدات.</li><li>تطبيق Migration 043 على مشروع تجريبي واختبار حسابين من فرعين مختلفين شرط قبل بيانات الإنتاج.</li></ul></section>
  </div>;
}

function OrganizationStructureCenter({ organizationId, role, user }) {
  const canManage=["platform_owner","org_admin"].includes(role);
  const [members,setMembers]=useState([]),[branches,setBranches]=useState([]),[departments,setDepartments]=useState([]),[lines,setLines]=useState([]);
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [departmentDraft,setDepartmentDraft]=useState({name:"",branch_id:"",manager_user_id:""});
  const [lineDraft,setLineDraft]=useState({member_user_id:"",manager_user_id:"",department_id:"",branch_id:"",job_title:""});
  async function refresh(){
    if(!supabase||!organizationId){setLoading(false);setNotice("يلزم ربط المؤسسة وقاعدة البيانات لعرض الهيكل الإداري الحقيقي.");return;}
    setLoading(true);
    const [m,b,d,l]=await Promise.all([
      supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").order("created_at",{ascending:true}).limit(500),
      supabase.from("branches").select("id,name").eq("organization_id",organizationId).order("name"),
      supabase.from("organization_departments").select("id,name,branch_id,manager_user_id,is_active").eq("organization_id",organizationId).order("name"),
      supabase.from("organization_reporting_lines").select("id,member_user_id,manager_user_id,department_id,branch_id,job_title,updated_at").eq("organization_id",organizationId).order("updated_at",{ascending:false})
    ]);
    const failed=[m,b,d,l].find(x=>x.error);
    if(failed){setNotice("تعذر تحميل الهيكل الإداري. تأكد من تطبيق Migration 040 بعد مراجعتها: "+failed.error.message);}
    else {setMembers(m.data||[]);setBranches(b.data||[]);setDepartments(d.data||[]);setLines(l.data||[]);setNotice("");}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  const memberName=(id)=>members.find(x=>x.user_id===id)?.profiles?.display_name||members.find(x=>x.user_id===id)?.user_id?.slice(0,8)||"غير محدد";
  const departmentName=(id)=>departments.find(x=>x.id===id)?.name||"بدون قسم";
  async function saveDepartment(e){
    e.preventDefault(); if(!departmentDraft.name.trim())return;
    setBusy(true);const {error}=await supabase.rpc("save_organization_department",{p_organization_id:organizationId,p_department_id:null,p_name:departmentDraft.name.trim(),p_branch_id:departmentDraft.branch_id||null,p_manager_user_id:departmentDraft.manager_user_id||null,p_is_active:true});setBusy(false);
    if(error){setNotice("لم يتم حفظ القسم: "+error.message);return;}setDepartmentDraft({name:"",branch_id:"",manager_user_id:""});setNotice("تم إنشاء القسم.");await refresh();
  }
  async function saveLine(e){
    e.preventDefault();if(!lineDraft.member_user_id)return;
    setBusy(true);const {error}=await supabase.rpc("set_organization_reporting_line",{p_organization_id:organizationId,p_member_user_id:lineDraft.member_user_id,p_manager_user_id:lineDraft.manager_user_id||null,p_department_id:lineDraft.department_id||null,p_branch_id:lineDraft.branch_id||null,p_job_title:lineDraft.job_title.trim()});setBusy(false);
    if(error){setNotice("لم يتم حفظ التبعية: "+error.message);return;}setLineDraft({member_user_id:"",manager_user_id:"",department_id:"",branch_id:"",job_title:""});setNotice("تم تحديث التبعية الوظيفية.");await refresh();
  }
  const myLine=lines.find(x=>x.member_user_id===user?.id);
  const directReports=lines.filter(x=>x.manager_user_id===user?.id);
  if(loading)return <div className="panel" dir="rtl"><h2>الهيكل الإداري</h2><p>جارٍ تحميل بيانات المؤسسة...</p></div>;
  return <div className="page-stack" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · ORGANIZATION STRUCTURE</div><h1>الهيكل الإداري والتبعية الوظيفية</h1><p>تنظيم الأقسام والفروع وتحديد المدير المباشر لكل عضو داخل المؤسسة.</p></div><button className="btn secondary" onClick={refresh}>تحديث البيانات</button></div>
    {notice&&<div className="notice"><div className="notice-icon"><Building2 size={18}/></div><div><b>حالة الهيكل الإداري</b><p>{notice}</p></div></div>}
    <div className="stats-grid"><div className="stat-card"><div className="stat-top">الأعضاء النشطون</div><div className="stat-value">{members.length}</div></div><div className="stat-card"><div className="stat-top">الأقسام</div><div className="stat-value">{departments.filter(x=>x.is_active).length}</div></div><div className="stat-card"><div className="stat-top">خطوط التبعية المسجلة</div><div className="stat-value">{lines.length}</div></div></div>
    {canManage&&<section className="panel"><div className="panel-head"><div><h2>إضافة قسم جديد</h2><p>يمكن ربط القسم بفرع وتعيين مدير قسم من الأعضاء النشطين.</p></div></div><form className="grid-two" onSubmit={saveDepartment}><label>اسم القسم<input required maxLength={100} value={departmentDraft.name} onChange={e=>setDepartmentDraft({...departmentDraft,name:e.target.value})} placeholder="مثال: الإدارة الفنية"/></label><label>الفرع<select value={departmentDraft.branch_id} onChange={e=>setDepartmentDraft({...departmentDraft,branch_id:e.target.value})}><option value="">على مستوى المؤسسة</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label>مدير القسم<select value={departmentDraft.manager_user_id} onChange={e=>setDepartmentDraft({...departmentDraft,manager_user_id:e.target.value})}><option value="">لم يحدد بعد</option>{members.filter(m=>m.user_id!==user?.id||m.role!=="player").map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||m.user_id.slice(0,8)} · {m.role}</option>)}</select></label><div><button className="btn primary" disabled={busy||!departmentDraft.name.trim()}>حفظ القسم</button></div></form></section>}
    {canManage&&<section className="panel"><div className="panel-head"><div><h2>تحديد المدير المباشر والتبعية</h2><p>كل عضو نشط له سجل تبعية واحد. يمنع الخادم تعيين الشخص مديرًا لنفسه أو إنشاء دورة إدارية.</p></div></div><form className="grid-two" onSubmit={saveLine}><label>الموظف / العضو<select required value={lineDraft.member_user_id} onChange={e=>setLineDraft({...lineDraft,member_user_id:e.target.value})}><option value="">اختر العضو</option>{members.filter(m=>m.role!=="player"&&m.role!=="guardian").map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||m.user_id.slice(0,8)} · {m.role}</option>)}</select></label><label>المدير المباشر<select value={lineDraft.manager_user_id} onChange={e=>setLineDraft({...lineDraft,manager_user_id:e.target.value})}><option value="">بدون مدير مباشر</option>{members.filter(m=>m.user_id!==lineDraft.member_user_id&&m.role!=="player"&&m.role!=="guardian").map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||m.user_id.slice(0,8)} · {m.role}</option>)}</select></label><label>القسم<select value={lineDraft.department_id} onChange={e=>setLineDraft({...lineDraft,department_id:e.target.value})}><option value="">بدون قسم</option>{departments.filter(d=>d.is_active).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label>الفرع<select value={lineDraft.branch_id} onChange={e=>setLineDraft({...lineDraft,branch_id:e.target.value})}><option value="">بدون فرع محدد</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label>المسمى الوظيفي<input maxLength={120} value={lineDraft.job_title} onChange={e=>setLineDraft({...lineDraft,job_title:e.target.value})} placeholder="مثال: مشرف قطاع الناشئين"/></label><div><button className="btn primary" disabled={busy||!lineDraft.member_user_id}>حفظ التبعية</button></div></form></section>}
    <section className="panel"><div className="panel-head"><div><h2>دليل الأقسام</h2><p>الأقسام النشطة المسجلة للمؤسسة.</p></div></div>{departments.length?<div className="table-wrap"><table><thead><tr><th>القسم</th><th>الفرع</th><th>مدير القسم</th><th>الحالة</th></tr></thead><tbody>{departments.map(d=><tr key={d.id}><td>{d.name}</td><td>{branches.find(b=>b.id===d.branch_id)?.name||"المؤسسة"}</td><td>{d.manager_user_id?memberName(d.manager_user_id):"غير محدد"}</td><td>{d.is_active?"نشط":"موقوف"}</td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد أقسام مسجلة حتى الآن.</div>}</section>
    <section className="panel"><div className="panel-head"><div><h2>{canManage?"خريطة التبعية الوظيفية":"تبعيتي وفريقي المباشر"}</h2><p>تعرض البيانات التي تسمح بها صلاحيات حسابك.</p></div></div>{canManage?lines.length?<div className="table-wrap"><table><thead><tr><th>الموظف</th><th>المسمى</th><th>المدير المباشر</th><th>القسم</th><th>الفرع</th></tr></thead><tbody>{lines.map(x=><tr key={x.id}><td>{memberName(x.member_user_id)}</td><td>{x.job_title||"—"}</td><td>{x.manager_user_id?memberName(x.manager_user_id):"بدون مدير مباشر"}</td><td>{departmentName(x.department_id)}</td><td>{branches.find(b=>b.id===x.branch_id)?.name||"—"}</td></tr>)}</tbody></table></div>:<div className="empty-state">لم تسجل خطوط تبعية بعد.</div>:<><p><b>مديرك المباشر:</b> {myLine?.manager_user_id?memberName(myLine.manager_user_id):"لم يتم تحديده"}</p><p><b>القسم:</b> {departmentName(myLine?.department_id)}</p><p><b>المسمى الوظيفي:</b> {myLine?.job_title||"غير محدد"}</p><h3>الأعضاء التابعون لك</h3>{directReports.length?directReports.map(x=><p key={x.id}>{memberName(x.member_user_id)} · {x.job_title||"بدون مسمى"}</p>):<p className="empty-state">لا يوجد أعضاء تابعون لك في الهيكل المسجل.</p>}</>}</section>
    <section className="panel"><h2>ضوابط الصلاحيات</h2><ul><li>كل قسم وخط تبعية مرتبط بمؤسسة واحدة.</li><li>لا يمكن تعيين مدير من مؤسسة أخرى أو عضو غير نشط.</li><li>يمنع الخادم العلاقات الدائرية مثل مدير يتبع موظفًا تابعًا له.</li><li>تحديد المدير المباشر لا يمنحه تلقائيًا صلاحيات إضافية داخل النظام؛ الأدوار والصلاحيات تظل مستقلة.</li><li>هذه النسخة لا تنشئ تلقائيًا صلاحيات أو عقودًا أو جداول رواتب بناءً على الهيكل.</li></ul></section>
  </div>;
}


function AccessGovernanceCenter({ organizationId, role, user }) {
  const canManage = ["platform_owner", "org_admin"].includes(role);
  const roles = ["branch_manager", "team_manager", "coach", "finance", "staff", "player", "guardian"];
  const modules = [
    ["players", "ملفات اللاعبين"], ["teams", "الفرق والتدريب"], ["attendance", "الحضور والغياب"],
    ["matches", "المباريات والبطولات"], ["finance", "الحسابات المالية"], ["payroll", "الرواتب"],
    ["staff", "ملفات الموظفين"], ["recruitment", "التوظيف"], ["reports", "التقارير"], ["media", "الوسائط والملفات"]
  ];
  const [rows,setRows]=useState([]),[audit,setAudit]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  async function refresh(){
    if(!supabase||!organizationId){setLoading(false);setNotice("يلزم ربط المؤسسة وقاعدة البيانات لعرض سياسة الصلاحيات المحفوظة.");return;}
    setLoading(true);const [permissionsResult,auditResult]=await Promise.all([supabase.from("organization_role_permissions").select("id,role,module_key,can_view,can_create,can_update,can_delete").eq("organization_id",organizationId).order("role").order("module_key"),supabase.from("organization_role_permission_audit").select("id,actor_user_id,role,module_key,permission_key,old_value,new_value,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(100)]);
    if(permissionsResult.error)setNotice("تعذر تحميل إعدادات الصلاحيات. راجع Migration 041: "+permissionsResult.error.message);else{setRows(permissionsResult.data||[]);setNotice("");}
    if(auditResult.error)setNotice(v=>v||("تعذر تحميل سجل التغييرات. تأكد من تطبيق Migration 042: "+auditResult.error.message));else setAudit(auditResult.data||[]);setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  async function change(roleKey,moduleKey,field,value){
    if(!canManage||!supabase)return;setBusy(true);
    const {error}=await supabase.rpc("set_organization_role_permission",{p_organization_id:organizationId,p_role:roleKey,p_module_key:moduleKey,p_permission:field,p_allowed:value});
    setBusy(false);if(error){setNotice("لم يتم حفظ الصلاحية: "+error.message);return;}setNotice("تم حفظ إعداد الصلاحية.");await refresh();
  }
  const rowFor=(r,m)=>rows.find(x=>x.role===r&&x.module_key===m);
  const roleLabel={branch_manager:"مدير فرع",team_manager:"مدير فريق",coach:"مدرب",finance:"مسؤول مالي",staff:"موظف",player:"لاعب",guardian:"ولي أمر"};
  if(loading)return <div className="panel" dir="rtl"><h2>حوكمة الصلاحيات</h2><p>جارٍ تحميل الإعدادات...</p></div>;
  return <div className="page-stack" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · ACCESS GOVERNANCE</div><h1>حوكمة الصلاحيات حسب الدور</h1><p>إعداد مصفوفة صلاحيات المؤسسة لكل دور ووحدة عمل.</p></div><button className="btn secondary" onClick={refresh}>تحديث</button></div>
    {notice&&<div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>حالة إعدادات الصلاحيات</b><p>{notice}</p></div></div>}
    {!canManage&&<div className="notice"><div className="notice-icon"><LockKeyhole size={18}/></div><div><b>وضع القراءة فقط</b><p>تعديل المصفوفة متاح لمالك المؤسسة ومديرها فقط.</p></div></div>}
    <section className="panel"><h2>مصفوفة صلاحيات الأدوار</h2><p className="security-muted">فعّل فقط ما يحتاجه الدور. عدم وجود سجل يعني عدم وجود سماح إضافي من هذه المصفوفة.</p>
      <div className="table-wrap"><table><thead><tr><th>الدور</th><th>الوحدة</th><th>عرض</th><th>إضافة</th><th>تعديل</th><th>حذف</th></tr></thead><tbody>{roles.flatMap(r=>modules.map(([m,label])=>{const x=rowFor(r,m);return <tr key={r+"-"+m}><td>{roleLabel[r]}</td><td>{label}</td>{["can_view","can_create","can_update","can_delete"].map(f=><td key={f}><input aria-label={`${roleLabel[r]} ${label} ${f}`} type="checkbox" checked={Boolean(x?.[f])} disabled={!canManage||busy} onChange={e=>change(r,m,f,e.target.checked)}/></td>)}</tr>}))}</tbody></table></div>
    </section>
    <section className="panel"><div className="panel-head"><div><h2>سجل تغييرات الصلاحيات</h2><p>آخر 100 تغيير مسجل على مصفوفة صلاحيات هذه المؤسسة.</p></div></div>{audit.length?<div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>الدور</th><th>الوحدة</th><th>العملية</th><th>القيمة السابقة</th><th>القيمة الجديدة</th><th>منفذ التغيير</th></tr></thead><tbody>{audit.map(x=><tr key={x.id}><td>{new Date(x.created_at).toLocaleString("ar-EG")}</td><td>{roleLabel[x.role]||x.role}</td><td>{modules.find(m=>m[0]===x.module_key)?.[1]||x.module_key}</td><td>{{can_view:"عرض",can_create:"إضافة",can_update:"تعديل",can_delete:"حذف"}[x.permission_key]}</td><td>{x.old_value===null?"غير مسجل":x.old_value?"مسموح":"ممنوع"}</td><td>{x.new_value?"مسموح":"ممنوع"}</td><td>{x.actor_user_id===user?.id?"أنت":"مسؤول المؤسسة · "+x.actor_user_id.slice(0,8)}</td></tr>)}</tbody></table></div>:<div className="empty-state">لا توجد تغييرات مسجلة، أو أن Migration 042 لم تُطبق بعد.</div>}</section>
    <section className="panel"><h2>حدود هذا الإصدار</h2><ul><li>يسجل سجل التدقيق تغييرات قيم الصلاحيات القديمة والجديدة وهو محمي من التعديل والحذف المباشرين.</li><li>لا تُغيّر تلقائيًا صلاحيات RLS أو RPCs الحالية في الوحدات الأخرى؛ يجب ربط كل عملية خادمية بها واختبارها قبل اعتبارها حاجز وصول فعليًا.</li><li>الأدوار الحساسة مثل مالك المنصة ومدير المؤسسة لا يمكن منحها من هذه الشاشة.</li><li>هذه الإعدادات لا تتجاوز موافقات الخصوصية أو حقوق الملفات أو موافقات ولي الأمر.</li></ul></section>
  </div>;
}


function RecruitmentCenter({ organizationId, role, user }) {
  const canManage=["platform_owner","org_admin"].includes(role);
  const [jobs,setJobs]=useState([]),[applications,setApplications]=useState([]),[interviews,setInterviews]=useState([]),[evaluations,setEvaluations]=useState([]),[offers,setOffers]=useState([]),[onboardings,setOnboardings]=useState([]),[branches,setBranches]=useState([]),[setupTasks,setSetupTasks]=useState([]),[orgMembers,setOrgMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [draft,setDraft]=useState({title:"",department:"",location:"",employment_type:"full_time",description:"",requirements:"",closes_on:""});
  
  async function refresh(){
    if(!supabase||!organizationId){setLoading(false);setNotice("يلزم ربط المؤسسة وقاعدة البيانات لعرض الوظائف والتقديمات.");return;}
    setLoading(true);
    const [j,a,i,e,o,n,b,t]=await Promise.all([
      supabase.from("organization_job_openings").select("id,title,department,location,employment_type,description,requirements,closes_on,status,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(200),
      supabase.from("organization_job_applications").select("id,job_id,candidate_user_id,cover_note,status,review_note,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(500),
      supabase.from("organization_job_interviews").select("id,application_id,starts_at,interview_mode,location,interviewer_label,candidate_note,status,created_at").eq("organization_id",organizationId).order("starts_at",{ascending:true}).limit(500),
      canManage ? supabase.from("organization_job_interview_evaluations").select("id,interview_id,score,strengths,concerns,recommendation,evaluated_at").eq("organization_id",organizationId).limit(500) : Promise.resolve({data:[],error:null}),
      supabase.from("organization_job_offers").select("id,application_id,candidate_user_id,offered_role,job_title,department,proposed_start_date,terms_note,status,issued_at").eq("organization_id",organizationId).order("issued_at",{ascending:false}).limit(300),
      supabase.from("organization_employee_onboarding").select("id,offer_id,candidate_user_id,membership_id,branch_id,assigned_role,job_title,department,start_date,status,created_at").eq("organization_id",organizationId).order("created_at",{ascending:false}).limit(300),
      supabase.from("branches").select("id,name").eq("organization_id",organizationId).order("name"),
      supabase.from("organization_employee_setup_tasks").select("id,onboarding_id,candidate_user_id,task_key,title,status,due_on,manager_note,completed_at,updated_at,assigned_to").eq("organization_id",organizationId).order("created_at",{ascending:true}).limit(1000)
    ]);
    if(canManage){const m=await supabase.from("organization_members").select("user_id,role,profiles(display_name)").eq("organization_id",organizationId).eq("status","active").order("created_at");if(m.error)setNotice(v=>v||("تعذر تحميل أعضاء المؤسسة: "+m.error.message));else setOrgMembers(m.data||[]);}else setOrgMembers([]);
    if(j.error)setNotice("تعذر تحميل الوظائف: "+j.error.message+" — تأكد من تطبيق Migration 034.");else setJobs(j.data||[]);
    if(a.error)setNotice(v=>v||("تعذر تحميل طلبات التقديم: "+a.error.message));else setApplications(a.data||[]);
    if(i.error)setNotice(v=>v||("تعذر تحميل مواعيد المقابلات: "+i.error.message+" — تأكد من تطبيق Migration 035."));else setInterviews(i.data||[]);
    if(e.error)setNotice(v=>v||("تعذر تحميل تقييمات المقابلات: "+e.error.message));else setEvaluations(e.data||[]);
    if(o.error)setNotice(v=>v||("تعذر تحميل عروض التوظيف: "+o.error.message+" — تأكد من تطبيق Migration 036."));else setOffers(o.data||[]);
    if(n.error)setNotice(v=>v||("تعذر تحميل طلبات الانضمام: "+n.error.message+" — تأكد من تطبيق Migration 037."));else setOnboardings(n.data||[]);
    if(b.error)setNotice(v=>v||("تعذر تحميل الفروع: "+b.error.message));else setBranches(b.data||[]);
    if(t.error)setNotice(v=>v||("تعذر تحميل قائمة التهيئة: "+t.error.message+" — تأكد من تطبيق Migration 038."));else setSetupTasks(t.data||[]);
    setLoading(false);
  }
  useEffect(()=>{refresh();},[organizationId,role]);
  async function createJob(e){e.preventDefault();if(!canManage||!draft.title.trim())return;setBusy(true);setNotice("جارٍ نشر الوظيفة...");
    const {error}=await supabase.rpc("create_organization_job_opening",{p_organization_id:organizationId,p_title:draft.title.trim(),p_department:draft.department.trim(),p_location:draft.location.trim(),p_employment_type:draft.employment_type,p_description:draft.description.trim(),p_requirements:draft.requirements.trim(),p_closes_on:draft.closes_on||null});
    setBusy(false);if(error)setNotice("تعذر نشر الوظيفة: "+error.message);else{setDraft({title:"",department:"",location:"",employment_type:"full_time",description:"",requirements:"",closes_on:""});setNotice("تم نشر الوظيفة واستقبال طلبات التقديم.");await refresh();}}
  async function apply(job){const note=window.prompt("اكتب نبذة مختصرة عن خبرتك أو سبب اهتمامك بالوظيفة (اختياري):");if(note===null)return;setBusy(true);setNotice("جارٍ إرسال طلب التقديم...");
    const {error}=await supabase.rpc("apply_to_organization_job",{p_job_id:job.id,p_cover_note:note.trim()});setBusy(false);if(error)setNotice("تعذر إرسال الطلب: "+error.message);else{setNotice("تم إرسال طلبك بنجاح.");await refresh();}}
  async function review(app,status){const note=window.prompt(status==="rejected"?"سبب الرفض (اختياري):":"ملاحظة إدارية (اختياري):");if(note===null)return;setBusy(true);const {error}=await supabase.rpc("review_organization_job_application",{p_application_id:app.id,p_status:status,p_review_note:note.trim()});setBusy(false);if(error)setNotice("تعذرت مراجعة الطلب: "+error.message);else{setNotice("تم تحديث حالة طلب التقديم.");await refresh();}}
  async function scheduleInterview(app){
    const raw=window.prompt("موعد المقابلة بالتوقيت المحلي (مثال: 2027-01-05T16:30)");if(!raw)return;
    const starts=new Date(raw);if(Number.isNaN(starts.getTime())||starts<=new Date()){setNotice("أدخل موعدًا صحيحًا في المستقبل.");return;}
    const mode=window.prompt("طريقة المقابلة: حضوري / فيديو / هاتف","حضوري");if(mode===null)return;
    const location=window.prompt("مكان المقابلة أو رابطها (اختياري)","");if(location===null)return;
    const interviewer=window.prompt("اسم مسؤول المقابلة (اختياري)","");if(interviewer===null)return;
    const note=window.prompt("تعليمات للمتقدم (اختياري)","");if(note===null)return;
    setBusy(true);const {error}=await supabase.rpc("schedule_organization_job_interview",{p_application_id:app.id,p_starts_at:starts.toISOString(),p_interview_mode:mode.trim(),p_location:location.trim(),p_interviewer_label:interviewer.trim(),p_candidate_note:note.trim()});setBusy(false);
    if(error)setNotice("تعذر جدولة المقابلة: "+error.message);else{setNotice("تم تسجيل موعد المقابلة. لن يصل إشعار خارجي تلقائيًا.");await refresh();}
  }
  async function issueOffer(app){
    const roleChoice=window.prompt("الدور المقترح: staff أو coach","staff");if(roleChoice===null)return;
    if(!["staff","coach"].includes(roleChoice.trim())){setNotice("الدور المسموح: staff أو coach.");return;}
    const title=window.prompt("المسمى الوظيفي",jobs.find(j=>j.id===app.job_id)?.title||"");if(title===null)return;
    const department=window.prompt("القسم (اختياري)",jobs.find(j=>j.id===app.job_id)?.department||"");if(department===null)return;
    const start=window.prompt("تاريخ بداية العمل المقترح YYYY-MM-DD",new Date(Date.now()+7*86400000).toISOString().slice(0,10));if(start===null)return;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(start.trim())){setNotice("اكتب التاريخ بصيغة YYYY-MM-DD.");return;}
    const terms=window.prompt("شروط أو تعليمات العرض (اختياري، دون بيانات مالية حساسة)","");if(terms===null)return;
    setBusy(true);const {error}=await supabase.rpc("issue_organization_job_offer",{p_application_id:app.id,p_offered_role:roleChoice.trim(),p_job_title:title.trim(),p_department:department.trim(),p_proposed_start_date:start.trim(),p_terms_note:terms.trim()});setBusy(false);
    if(error)setNotice("تعذر إصدار عرض التوظيف: "+error.message);else{setNotice("تم إصدار عرض التوظيف وإتاحته للمتقدم داخل حسابه.");await refresh();}
  }
  async function respondOffer(offer,accept){
    if(!window.confirm(accept?"هل توافق على عرض التوظيف؟":"هل تريد رفض عرض التوظيف؟"))return;
    setBusy(true);const {error}=await supabase.rpc("respond_to_organization_job_offer",{p_offer_id:offer.id,p_accept:accept});setBusy(false);
    if(error)setNotice("تعذر تسجيل ردك: "+error.message);else{setNotice(accept?"تم تسجيل قبول العرض. يلزم استكمال إجراءات الانضمام منفصلًا.":"تم تسجيل رفض العرض.");await refresh();}
  }
  async function withdrawOffer(offer){if(!window.confirm("سحب عرض التوظيف المعلق؟"))return;setBusy(true);const {error}=await supabase.rpc("withdraw_organization_job_offer",{p_offer_id:offer.id});setBusy(false);if(error)setNotice("تعذر سحب العرض: "+error.message);else{setNotice("تم سحب العرض.");await refresh();}}
  async function startOnboarding(offer){
    const branchOptions=branches.map((b,i)=>`${i+1}. ${b.name}`).join("\n");
    const branchChoice=branches.length?window.prompt(`اختر رقم الفرع (اتركه فارغًا بدون فرع):\n${branchOptions}`,""):"";
    if(branchChoice===null)return;
    let branchId=null;
    if(branchChoice.trim()){const index=Number(branchChoice)-1;if(!Number.isInteger(index)||index<0||index>=branches.length){setNotice("اختيار الفرع غير صحيح.");return;}branchId=branches[index].id;}
    const start=window.prompt("تاريخ بداية العمل YYYY-MM-DD",offer.proposed_start_date);if(start===null)return;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(start.trim())||start.trim()<offer.proposed_start_date){setNotice("تاريخ البداية غير صحيح أو يسبق التاريخ المقترح في العرض.");return;}
    if(!window.confirm("سيتم إنشاء عضوية للمرشح بحالة معلّقة دون تفعيل دخوله. هل تريد المتابعة؟"))return;
    setBusy(true);const {error}=await supabase.rpc("start_organization_employee_onboarding",{p_offer_id:offer.id,p_branch_id:branchId,p_start_date:start.trim()});setBusy(false);
    if(error)setNotice("تعذر بدء إجراءات الانضمام: "+error.message);else{setNotice("تم إنشاء ملف الانضمام وعضوية معلّقة. يجب على الإدارة تفعيل العضوية من إدارة الحسابات بعد المراجعة.");await refresh();}
  }
  async function assignSetupTask(task,assigneeId){
    if(!canManage)return;setBusy(true);const {error}=await supabase.rpc("assign_employee_setup_task",{p_task_id:task.id,p_assigned_to:assigneeId||null});setBusy(false);if(error)setNotice("تعذر إسناد المهمة: "+error.message);else{setNotice("تم تحديث المسؤول عن المهمة.");await refresh();}
  }
  async function updateSetupTask(task,status){
    if(!canManage&&task.assigned_to!==user?.id)return;
    setBusy(true);
    const {error}=await supabase.rpc("update_employee_setup_task",{p_task_id:task.id,p_status:status,p_manager_note:task.manager_note||""});
    setBusy(false);
    if(error)setNotice("تعذر تحديث خطوة التهيئة: "+error.message);else{setNotice("تم تحديث خطوة التهيئة.");await refresh();}
  }
  async function evaluateInterview(interview){
    const score=window.prompt("التقييم من 1 إلى 5", "3");if(score===null)return;
    const n=Number(score);if(!Number.isInteger(n)||n<1||n>5){setNotice("التقييم يجب أن يكون رقمًا من 1 إلى 5.");return;}
    const strengths=window.prompt("نقاط القوة (اختياري)","");if(strengths===null)return;
    const concerns=window.prompt("نقاط تحتاج تطويرًا أو ملاحظات (اختياري)","");if(concerns===null)return;
    const recommendation=window.prompt("التوصية: hire / hold / reject", "hold");if(recommendation===null)return;
    if(!["hire","hold","reject"].includes(recommendation.trim())){setNotice("اكتب hire أو hold أو reject.");return;}
    setBusy(true);const {error}=await supabase.rpc("evaluate_organization_job_interview",{p_interview_id:interview.id,p_score:n,p_strengths:strengths.trim(),p_concerns:concerns.trim(),p_recommendation:recommendation.trim()});setBusy(false);
    if(error)setNotice("تعذر حفظ التقييم: "+error.message);else{setNotice("تم حفظ التقييم الإداري بسرية.");await refresh();}
  }
  const labels={full_time:"دوام كامل",part_time:"دوام جزئي",contract:"تعاقد",temporary:"مؤقت"};
  const offerLabels={pending:"بانتظار رد المتقدم",accepted:"وافق على العرض",declined:"رفض العرض",withdrawn:"تم سحب العرض"};
  const onboardingLabels={pending_activation:"بانتظار تفعيل العضوية",active:"عضوية مفعّلة",cancelled:"ملغي"};
  const statusLabels={open:"مفتوحة",closed:"مغلقة",draft:"مسودة"},appLabels={submitted:"جديد",reviewing:"قيد المراجعة",interview:"مقابلة",accepted:"مقبول",rejected:"مرفوض"};
  const ownApplications=applications.filter(a=>a.candidate_user_id===user?.id);
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الموارد البشرية</div><h1>التوظيف والوظائف الشاغرة</h1><p>نشر فرص العمل واستقبال طلبات المدربين والموظفين ومتابعة مراحل الاختيار.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {canManage&&<section className="panel"><h2>نشر وظيفة شاغرة</h2><form onSubmit={createJob} className="grid-two">
      <label>المسمى الوظيفي<input required minLength="2" maxLength="140" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder="مدرب كرة قدم"/></label>
      <label>القسم أو التخصص<input maxLength="120" value={draft.department} onChange={e=>setDraft({...draft,department:e.target.value})} placeholder="قطاع الناشئين"/></label>
      <label>مكان العمل<input maxLength="160" value={draft.location} onChange={e=>setDraft({...draft,location:e.target.value})} placeholder="الإسكندرية"/></label>
      <label>نوع التوظيف<select value={draft.employment_type} onChange={e=>setDraft({...draft,employment_type:e.target.value})}><option value="full_time">دوام كامل</option><option value="part_time">دوام جزئي</option><option value="contract">تعاقد</option><option value="temporary">مؤقت</option></select></label>
      <label>آخر موعد للتقديم<input type="date" value={draft.closes_on} onChange={e=>setDraft({...draft,closes_on:e.target.value})}/></label>
      <label className="full-width">وصف الوظيفة<textarea required maxLength="4000" value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
      <label className="full-width">المتطلبات والمؤهلات<textarea maxLength="4000" value={draft.requirements} onChange={e=>setDraft({...draft,requirements:e.target.value})}/></label>
      <button className="btn primary" disabled={busy||!organizationId}>نشر الوظيفة</button>
    </form></section>}
    <section className="panel"><div className="table-toolbar"><div><h2>الوظائف المتاحة</h2><p>يمكن للحسابات المسجلة إرسال طلب واحد لكل وظيفة.</p></div><span className="status">{jobs.filter(j=>j.status==="open"&&(!j.closes_on||j.closes_on>=new Date().toISOString().slice(0,10))).length} مفتوحة</span></div>
      {loading?<p>جارٍ تحميل الوظائف...</p>:jobs.length?<div className="cards-grid">{jobs.map(job=><article className="panel" key={job.id}><div className="table-toolbar"><h3>{job.title}</h3><span className="status">{statusLabels[job.status]||job.status}</span></div><p className="security-muted">{job.department||""} {job.location?"· "+job.location:""} · {labels[job.employment_type]||job.employment_type}</p><p>{job.description}</p>{job.requirements&&<p><strong>المتطلبات:</strong> {job.requirements}</p>}{job.closes_on&&<p className="security-muted">آخر موعد: {job.closes_on}</p>}{!canManage&&job.status==="open"&&(!job.closes_on||job.closes_on>=new Date().toISOString().slice(0,10))&&<button className="btn primary" disabled={busy} onClick={()=>apply(job)}>التقديم للوظيفة</button>}{canManage&&<p className="security-muted">عدد الطلبات: {applications.filter(a=>a.job_id===job.id).length}</p>}</article>)}</div>:<div className="empty-state">لا توجد وظائف منشورة حتى الآن.</div>}
    </section>
    {canManage&&<section className="panel table-panel"><h2>طلبات التقديم والمراجعة</h2>{applications.length?<div className="table-wrap"><table><thead><tr><th>الوظيفة</th><th>معرّف المتقدم</th><th>نبذة المتقدم</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>{applications.map(app=><tr key={app.id}><td>{jobs.find(j=>j.id===app.job_id)?.title||"وظيفة"}</td><td dir="ltr">{app.candidate_user_id}</td><td>{app.cover_note||"—"}</td><td>{appLabels[app.status]||app.status}</td><td><select value={app.status} disabled={busy} onChange={e=>review(app,e.target.value)}><option value="submitted">جديد</option><option value="reviewing">قيد المراجعة</option><option value="interview">مقابلة</option><option value="accepted">مقبول</option><option value="rejected">مرفوض</option></select> <button className="btn secondary small" disabled={busy} onClick={()=>scheduleInterview(app)}>جدولة مقابلة</button> {app.status==="accepted"&&<button className="btn primary small" disabled={busy} onClick={()=>issueOffer(app)}>إصدار عرض تعيين</button>}</td></tr>)}</tbody></table></div>:<p className="security-muted">لا توجد طلبات تقديم بعد.</p>}</section>}
    <section className="panel"><h2>{canManage?"عروض التوظيف الصادرة":"عروض التوظيف الخاصة بي"}</h2>{offers.length?<div className="table-wrap"><table><thead><tr><th>المسمى الوظيفي</th><th>الدور</th><th>بداية العمل المقترحة</th><th>الحالة</th>{!canManage&&<th>الشروط</th>}<th>الإجراء</th></tr></thead><tbody>{offers.filter(o=>canManage||o.candidate_user_id===user?.id).map(o=><tr key={o.id}><td>{o.job_title}</td><td>{o.offered_role==="coach"?"مدرب":"موظف"}</td><td>{o.proposed_start_date}</td><td>{offerLabels[o.status]||o.status}</td>{!canManage&&<td>{o.terms_note||"—"}</td>}<td>{!canManage&&o.status==="pending"?<><button className="btn primary small" disabled={busy} onClick={()=>respondOffer(o,true)}>قبول</button> <button className="btn secondary small" disabled={busy} onClick={()=>respondOffer(o,false)}>رفض</button></>:canManage&&o.status==="pending"?<button className="btn secondary small" disabled={busy} onClick={()=>withdrawOffer(o)}>سحب العرض</button>:canManage&&o.status==="accepted"&&!onboardings.some(x=>x.offer_id===o.id)?<button className="btn primary small" disabled={busy} onClick={()=>startOnboarding(o)}>بدء الانضمام</button>:"—"}</td></tr>)}</tbody></table></div>:<p className="security-muted">لا توجد عروض توظيف حتى الآن.</p>}</section>
    <section className="panel"><div className="table-toolbar"><div><h2>{canManage?"طلبات انضمام الموظفين":"حالة انضمامي للمؤسسة"}</h2><p>إنشاء العضوية لا يمنح صلاحية الدخول؛ تظل العضوية معلّقة حتى تفعيلها إداريًا.</p></div><span className="status">{onboardings.filter(x=>canManage||x.candidate_user_id===user?.id).length} سجل</span></div>{onboardings.filter(x=>canManage||x.candidate_user_id===user?.id).length?<div className="table-wrap"><table><thead><tr><th>المسمى الوظيفي</th><th>القسم</th><th>الفرع</th><th>بداية العمل</th><th>الدور</th><th>الحالة</th></tr></thead><tbody>{onboardings.filter(x=>canManage||x.candidate_user_id===user?.id).map(x=><tr key={x.id}><td>{x.job_title}</td><td>{x.department||"—"}</td><td>{branches.find(b=>b.id===x.branch_id)?.name||"—"}</td><td>{x.start_date}</td><td>{x.assigned_role==="coach"?"مدرب":"موظف"}</td><td>{onboardingLabels[x.status]||x.status}</td></tr>)}</tbody></table></div>:<p className="security-muted">لا توجد طلبات انضمام حتى الآن.</p>}</section>
    <section className="panel"><div className="table-toolbar"><div><h2>{canManage?"قائمة تهيئة الموظفين الجدد":"متابعة تهيئتي الوظيفية"}</h2><p>قائمة تحقق إدارية لتجهيز الموظف. لا تتضمن بيانات هوية أو بيانات بنكية أو طبية.</p></div><span className="status">{setupTasks.filter(t=>(canManage||t.candidate_user_id===user?.id||t.assigned_to===user?.id)&&t.status==="completed").length} / {setupTasks.filter(t=>canManage||t.candidate_user_id===user?.id||t.assigned_to===user?.id).length} مكتملة</span></div>
      {setupTasks.filter(t=>canManage||t.candidate_user_id===user?.id||t.assigned_to===user?.id).length?<div className="table-wrap"><table><thead><tr><th>الموظف / الطلب</th><th>خطوة التهيئة</th><th>المسؤول</th><th>موعد مستهدف</th><th>الحالة</th><th>تحديث الحالة</th></tr></thead><tbody>{setupTasks.filter(t=>canManage||t.candidate_user_id===user?.id||t.assigned_to===user?.id).map(task=><tr key={task.id}><td>{onboardings.find(o=>o.id===task.onboarding_id)?.job_title||"موظف جديد"}</td><td>{task.title}{canManage&&task.manager_note&&<p className="security-muted">{task.manager_note}</p>}</td><td>{canManage?<select value={task.assigned_to||""} disabled={busy} onChange={e=>assignSetupTask(task,e.target.value)}><option value="">غير مسندة</option>{orgMembers.map(m=><option key={m.user_id} value={m.user_id}>{m.profiles?.display_name||m.user_id.slice(0,8)} · {m.role}</option>)}</select>:(task.assigned_to===user?.id?"مسندة إليك": "—")}</td><td>{task.due_on||"—"}</td><td><span className="status">{{pending:"لم تبدأ",in_progress:"قيد التنفيذ",completed:"مكتملة",skipped:"غير مطلوبة"}[task.status]||task.status}</span></td>{(canManage||task.assigned_to===user?.id)&&<td><select value={task.status} disabled={busy} onChange={e=>updateSetupTask(task,e.target.value)}><option value="pending">لم تبدأ</option><option value="in_progress">قيد التنفيذ</option><option value="completed">مكتملة</option><option value="skipped">غير مطلوبة</option></select></td>}</tr>)}</tbody></table></div>:<p className="security-muted">لا توجد خطوات تهيئة بعد. تُنشأ تلقائيًا عند بدء إجراءات انضمام موظف جديد. ويمكن للإدارة إسناد كل خطوة إلى عضو نشط داخل المؤسسة.</p>}
      <p className="security-muted">الخطوات تشمل مراجعة بيانات التواصل، تأكيد الدور والفرع، مراجعة المؤهلات، إعداد الملف المهني، مراجعة التراخيص عند الحاجة، تجهيز العقد، إعداد الرواتب، وتجهيز الحضور وتحديد المشرف.</p>
    </section>
    <section className="panel"><h2>{canManage?"مواعيد المقابلات والتقييم":"مواعيد مقابلاتي"}</h2>{interviews.filter(i=>canManage||applications.some(a=>a.id===i.application_id&&a.candidate_user_id===user?.id)).length?<div className="table-wrap"><table><thead><tr><th>الوظيفة</th><th>الموعد</th><th>الطريقة</th><th>المكان / الرابط</th><th>المسؤول</th>{canManage&&<th>التقييم</th>}</tr></thead><tbody>{interviews.filter(i=>canManage||applications.some(a=>a.id===i.application_id&&a.candidate_user_id===user?.id)).map(i=><tr key={i.id}><td>{jobs.find(j=>j.id===applications.find(a=>a.id===i.application_id)?.job_id)?.title||"وظيفة"}</td><td>{new Date(i.starts_at).toLocaleString("ar-EG")}</td><td>{i.interview_mode}</td><td>{i.location||"—"}<br/>{!canManage&&i.candidate_note}</td><td>{i.interviewer_label||"—"}</td>{canManage&&<td>{(()=>{const ev=evaluations.find(x=>x.interview_id===i.id);return <><button className="btn secondary small" disabled={busy} onClick={()=>evaluateInterview(i)}>{ev?"تعديل التقييم":"تسجيل التقييم"}</button>{ev&&<p className="security-muted">{ev.score}/5 · {({hire:"يوصى بالتعيين",hold:"مراجعة إضافية",reject:"لا يوصى"}[ev.recommendation]||ev.recommendation)}</p>}</>;})()}</td>}</tr>)}</tbody></table></div>:<p className="security-muted">لا توجد مقابلات مجدولة.</p>}</section>
    {!canManage&&<section className="panel"><h2>طلبات التقديم الخاصة بي</h2><p className="security-muted">حالة طلباتك محفوظة بشكل خاص ولا تظهر للمتقدمين الآخرين.</p>{ownApplications.length?<div className="table-wrap"><table><thead><tr><th>الوظيفة</th><th>تاريخ التقديم</th><th>الحالة</th></tr></thead><tbody>{ownApplications.map(app=><tr key={app.id}><td>{jobs.find(j=>j.id===app.job_id)?.title||"وظيفة"}</td><td>{new Date(app.created_at).toLocaleDateString("ar-EG")}</td><td>{appLabels[app.status]||app.status}</td></tr>)}</tbody></table></div>:<p>لم ترسل طلبات تقديم حتى الآن.</p>}</section>}
    <section className="panel"><h2>ضوابط التوظيف</h2><ul><li>نشر الوظائف ومراجعة المتقدمين متاحان للإدارة المخولة فقط.</li><li>طلبات التقديم خاصة بالمتقدم والإدارة المعنية؛ لا يمكن للمتقدم الاطلاع على طلبات الآخرين.</li><li>هذا الإصدار لا يستقبل ملفات CV أو مستندات شخصية؛ تجنب إرسال بيانات حساسة في خانة النبذة.</li><li>بدء الانضمام يتطلب عرضًا مقبولًا وموافقة الإدارة؛ وينشئ عضوية معلّقة فقط، ولا يفعّل الحساب تلقائيًا ولا ينشئ عقدًا أو راتبًا.</li><li>بعد قبول العرض، تستكمل الإدارة إضافة الموظف وصلاحياته والعقد من المراكز الإدارية المعتمدة.</li><li>جدولة المقابلات وتقييمها متاحان داخل المنصة؛ لا تُرسل رسائل بريد أو واتساب أو SMS تلقائيًا.</li><li>تقييم المقابلة وملاحظات الإدارة لا تظهر للمتقدم؛ الموعد والتعليمات فقط تظهر له.</li></ul></section>
  </>;
}

function FinanceCenter({ organizationId, role, players = [] }) {
  const canManage = ["platform_owner", "org_admin", "finance"].includes(role);
  const [charges, setCharges] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [expenseDraft, setExpenseDraft] = useState({category:"rent",description:"",amount:"",spent_on:new Date().toISOString().slice(0,10),reference:""});
  const [reportMonth, setReportMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(Boolean(organizationId));
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState({ player_id: "", description: "اشتراك شهري", amount: "", due_date: "" });
  const [payment, setPayment] = useState({ charge_id: "", amount: "", payment_method: "cash", reference: "" });
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!organizationId || !supabase) { setLoading(false); return; }
    setLoading(true);
    const result = await supabase.from("player_fee_charges")
      .select("id,description,amount,paid_amount,currency,due_date,status,created_at,players(full_name)")
      .eq("organization_id", organizationId).order("created_at", { ascending: false }).limit(200);
    if (result.error) setNotice("تعذر تحميل سجل المستحقات: " + result.error.message + " — تأكد من تطبيق Migration 022.");
    else {
      setCharges(result.data || []);
      const paymentResult = await supabase.from("player_fee_payments")
        .select("id,receipt_code,charge_id,amount,currency,payment_method,reference,received_at,player_fee_charges(description,players(full_name))")
        .eq("organization_id", organizationId).order("received_at", { ascending: false }).limit(500);
      if (paymentResult.error) setNotice("تم تحميل المستحقات لكن تعذر تحميل سجل الإيصالات: " + paymentResult.error.message + " — تأكد من تطبيق Migration 023.");
      else setPayments(paymentResult.data || []);
      if (!paymentResult.error) {
        const expenseResult = await supabase.from("organization_expenses")
          .select("id,category,description,amount,currency,spent_on,reference,created_at")
          .eq("organization_id", organizationId).order("spent_on", { ascending: false }).limit(500);
        if (expenseResult.error) setNotice("تم تحميل الإيصالات لكن تعذر تحميل المصروفات: " + expenseResult.error.message + " — تأكد من تطبيق Migration 024.");
        else { setExpenses(expenseResult.data || []); setNotice(""); }
      }
    }
    setLoading(false);
  }
  useEffect(() => { refresh(); }, [organizationId]);

  async function createCharge(e) {
    e.preventDefault();
    if (!canManage || !draft.player_id || !draft.description.trim() || Number(draft.amount) <= 0) return;
    setBusy(true); setNotice("جارٍ تسجيل المستحق...");
    const { error } = await supabase.rpc("create_player_fee_charge", {
      p_organization_id: organizationId, p_player_id: draft.player_id,
      p_description: draft.description.trim(), p_amount: Number(draft.amount),
      p_due_date: draft.due_date || null, p_currency: "EGP"
    });
    setBusy(false);
    if (error) { setNotice("تعذر تسجيل المستحق: " + error.message); return; }
    setDraft({ player_id: "", description: "اشتراك شهري", amount: "", due_date: "" });
    setNotice("تم تسجيل المستحق وإرسال إشعار داخل التطبيق للمستخدمين المرتبطين المصرح لهم.");
    await refresh();
  }

  async function recordPayment(e) {
    e.preventDefault();
    if (!canManage || !payment.charge_id || Number(payment.amount) <= 0) return;
    setBusy(true); setNotice("جارٍ تسجيل الدفعة...");
    const { error } = await supabase.rpc("record_player_fee_payment", {
      p_charge_id: payment.charge_id, p_amount: Number(payment.amount),
      p_payment_method: payment.payment_method, p_reference: payment.reference || null
    });
    setBusy(false);
    if (error) { setNotice("تعذر تسجيل الدفعة: " + error.message); return; }
    setPayment({ charge_id: "", amount: "", payment_method: "cash", reference: "" });
    setNotice("تم تسجيل الدفعة وتحديث الرصيد المتبقي.");
    await refresh();
  }

  async function recordExpense(e) {
    e.preventDefault();
    if (!canManage || !expenseDraft.description.trim() || Number(expenseDraft.amount) <= 0) return;
    setBusy(true); setNotice("جارٍ تسجيل المصروف...");
    const { error } = await supabase.rpc("record_organization_expense", {
      p_organization_id: organizationId, p_category: expenseDraft.category,
      p_description: expenseDraft.description.trim(), p_amount: Number(expenseDraft.amount),
      p_spent_on: expenseDraft.spent_on || null, p_reference: expenseDraft.reference || null
    });
    setBusy(false);
    if (error) { setNotice("تعذر تسجيل المصروف: " + error.message); return; }
    setExpenseDraft({category:"rent",description:"",amount:"",spent_on:new Date().toISOString().slice(0,10),reference:""});
    setNotice("تم تسجيل المصروف وإضافته إلى سجل المؤسسة.");
    await refresh();
  }

  const openCharges = charges.filter(c => c.status === "open" || c.status === "partial");
  const total = charges.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const collected = charges.reduce((sum, c) => sum + Number(c.paid_amount || 0), 0);
  const remaining = Math.max(0, total - collected);
  const money = n => `${Number(n || 0).toLocaleString("ar-EG", { maximumFractionDigits: 2 })} ج.م`;
  const statusLabel = { open: "مستحق", partial: "سداد جزئي", paid: "مدفوع", void: "ملغي" };
  const methodLabel = { cash: "نقدًا", bank_transfer: "تحويل بنكي", instapay: "InstaPay", card: "بطاقة", other: "أخرى" };
  const monthPayments = payments.filter(p => (p.received_at || "").slice(0, 7) === reportMonth);
  const monthCollected = monthPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const monthCharges = charges.filter(c => (c.created_at || "").slice(0, 7) === reportMonth);
  const monthBilled = monthCharges.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const monthExpenses = expenses.filter(x => (x.spent_on || "").slice(0, 7) === reportMonth);
  const monthExpenseTotal = monthExpenses.reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const monthNet = monthCollected - monthExpenseTotal;
  const expenseCategoryLabel = {rent:"إيجار",salaries:"رواتب",fields:"ملاعب ومنشآت",equipment:"معدات وأدوات",transport:"انتقالات",medical:"رعاية طبية",marketing:"تسويق وإعلانات",utilities:"مرافق",maintenance:"صيانة",other:"أخرى"};
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  function printReceipt(paymentRow) {
    const printWindow = window.open("", "_blank", "width=820,height=720");
    if (!printWindow) { setNotice("تعذر فتح نافذة الإيصال. اسمح بالنوافذ المنبثقة ثم حاول مرة أخرى."); return; }
    printWindow.opener = null;
    const playerName = paymentRow.player_fee_charges?.players?.full_name || "لاعب";
    const chargeDescription = paymentRow.player_fee_charges?.description || "مستحق مالي";
    const receiptDate = new Date(paymentRow.received_at).toLocaleString("ar-EG");
    printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>إيصال ${escapeHtml(paymentRow.receipt_code || paymentRow.id)}</title><style>body{font-family:Arial,sans-serif;color:#17243a;padding:34px;max-width:760px;margin:auto}.head{display:flex;justify-content:space-between;border-bottom:2px solid #159c8b;padding-bottom:18px}.brand{font-size:24px;font-weight:bold;letter-spacing:2px}.muted{color:#667085;font-size:13px}.box{border:1px solid #dfe7ed;border-radius:12px;padding:22px;margin-top:22px}.row{display:flex;justify-content:space-between;gap:15px;padding:12px 0;border-bottom:1px solid #edf0f4}.row:last-child{border:0}.amount{font-size:24px;font-weight:bold;color:#118575}.foot{margin-top:28px;font-size:12px;color:#667085;line-height:1.9}@media print{button{display:none}}</style></head><body><div class="head"><div><div class="brand">LIORVEN</div><div class="muted">إيصال استلام دفعة — نسخة داخلية</div></div><div><b>رقم الإيصال</b><div>${escapeHtml(paymentRow.receipt_code || paymentRow.id)}</div><div class="muted">${escapeHtml(receiptDate)}</div></div></div><div class="box"><div class="row"><b>اسم اللاعب</b><span>${escapeHtml(playerName)}</span></div><div class="row"><b>بند السداد</b><span>${escapeHtml(chargeDescription)}</span></div><div class="row"><b>طريقة الدفع</b><span>${escapeHtml(methodLabel[paymentRow.payment_method] || paymentRow.payment_method)}</span></div><div class="row"><b>مرجع العملية</b><span>${escapeHtml(paymentRow.reference || "—")}</span></div><div class="row"><b>المبلغ المستلم</b><span class="amount">${escapeHtml(money(paymentRow.amount))}</span></div></div><div class="foot">هذا إيصال داخلي صادر من سجل المؤسسة بناءً على دفعة أدخلها الموظف المختص. لا يمثل فاتورة ضريبية ولا إثباتًا مصرفيًا مستقلًا. يلزم مراجعة المؤسسة للتأكد من صحة بيانات العملية.</div><p><button onclick="window.print()">طباعة / حفظ PDF</button></p><script>window.onload=()=>window.print()<\/script></body></html>`);
    printWindow.document.close();
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">الإدارة المالية للمؤسسة</div><h1>الحسابات والمستحقات</h1><p>تسجيل المستحقات ومتابعة السداد مع سجل مالي منفصل لكل مؤسسة.</p></div></div>
    {!organizationId ? <div className="panel coming-soon"><h2>يلزم الاتصال بمؤسسة</h2><p>سجل الحسابات التجريبي المحلي غير متصل بقاعدة البيانات. ادخل إلى مساحة عمل مؤسسة لاستخدام السجل المالي المحمي.</p></div> : <>
      {notice && <div className="notice" role="status"><div className="notice-icon"><Wallet size={18}/></div><div><p>{notice}</p></div></div>}
      <div className="stats-grid finance-stats-grid">
        <div className="stat-card"><span>إجمالي المستحقات</span><strong>{money(total)}</strong></div>
        <div className="stat-card"><span>المبالغ المحصلة</span><strong>{money(collected)}</strong></div>
        <div className="stat-card"><span>المتبقي للتحصيل</span><strong>{money(remaining)}</strong></div>
      </div>
      {canManage && <div className="grid-two">
        <form className="panel" onSubmit={createCharge}><h2>إضافة مستحق للاعب</h2><p>مثل الاشتراك أو رسوم نشاط متفق عليها.</p>
          <label>اللاعب<select required value={draft.player_id} onChange={e=>setDraft({...draft,player_id:e.target.value})}><option value="">اختر اللاعب</option>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>وصف المستحق<input required minLength="3" maxLength="180" value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
          <label>المبلغ بالجنيه المصري<input required type="number" min="0.01" step="0.01" value={draft.amount} onChange={e=>setDraft({...draft,amount:e.target.value})}/></label>
          <label>تاريخ الاستحقاق<input type="date" value={draft.due_date} onChange={e=>setDraft({...draft,due_date:e.target.value})}/></label>
          <button className="btn primary" disabled={busy || !players.length}>تسجيل المستحق</button>
        </form>
        <form className="panel" onSubmit={recordPayment}><h2>تسجيل دفعة</h2><p>يمكن تسجيل دفعات جزئية حتى اكتمال المبلغ.</p>
          <label>المستحق<select required value={payment.charge_id} onChange={e=>setPayment({...payment,charge_id:e.target.value})}><option value="">اختر مستحقًا مفتوحًا</option>{openCharges.map(c=><option key={c.id} value={c.id}>{c.players?.full_name || "لاعب"} · {c.description} · متبقي {money(Number(c.amount)-Number(c.paid_amount))}</option>)}</select></label>
          <label>المبلغ المدفوع<input required type="number" min="0.01" step="0.01" value={payment.amount} onChange={e=>setPayment({...payment,amount:e.target.value})}/></label>
          <label>طريقة الدفع<select value={payment.payment_method} onChange={e=>setPayment({...payment,payment_method:e.target.value})}><option value="cash">نقدًا</option><option value="bank_transfer">تحويل بنكي</option><option value="instapay">InstaPay</option><option value="card">بطاقة</option><option value="other">أخرى</option></select></label>
          <label>مرجع العملية (اختياري)<input maxLength="120" value={payment.reference} onChange={e=>setPayment({...payment,reference:e.target.value})}/></label>
          <button className="btn primary" disabled={busy || !openCharges.length}>تسجيل الدفعة</button>
        </form>
      </div>}
      <section className="panel table-panel"><div className="table-toolbar"><div><h2>سجل مستحقات اللاعبين</h2><p>آخر 200 مستحق — {charges.length} سجل</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>
        {loading ? <p>جارٍ تحميل السجل المالي...</p> : charges.length ? <div className="table-wrap"><table><thead><tr><th>اللاعب</th><th>الوصف</th><th>القيمة</th><th>المسدد</th><th>المتبقي</th><th>الاستحقاق</th><th>الحالة</th></tr></thead><tbody>{charges.map(c=><tr key={c.id}><td>{c.players?.full_name || "لاعب"}</td><td>{c.description}</td><td>{money(c.amount)}</td><td>{money(c.paid_amount)}</td><td>{money(Number(c.amount)-Number(c.paid_amount))}</td><td>{c.due_date || "—"}</td><td><span className="status">{statusLabel[c.status] || c.status}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">لا توجد مستحقات مسجلة بعد.</div>}
      </section>
      <section className="panel table-panel"><div className="table-toolbar"><div><h2>إيصالات السداد</h2><p>آخر 500 دفعة مسجلة — يمكنك طباعة الإيصال أو حفظه PDF.</p></div></div>
        {loading ? <p>جارٍ تحميل الإيصالات...</p> : payments.length ? <div className="table-wrap"><table><thead><tr><th>رقم الإيصال</th><th>اللاعب</th><th>بند السداد</th><th>المبلغ</th><th>التاريخ</th><th>العملية</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td>{p.receipt_code || p.id.slice(0,8)}</td><td>{p.player_fee_charges?.players?.full_name || "لاعب"}</td><td>{p.player_fee_charges?.description || "—"}</td><td>{money(p.amount)}</td><td>{new Date(p.received_at).toLocaleDateString("ar-EG")}</td><td><button className="btn secondary small" onClick={()=>printReceipt(p)}>طباعة الإيصال</button></td></tr>)}</tbody></table></div> : <div className="empty-state">لا توجد دفعات مسجلة حتى الآن.</div>}
      </section>
      <section className="panel finance-report"><div className="table-toolbar"><div><h2>التقرير المالي الشهري</h2><p>ملخص المستحقات المسجلة والدفعات الفعلية المدخلة خلال الشهر المحدد.</p></div><label>الشهر<input type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label></div><div className="stats-grid finance-stats-grid"><div className="stat-card"><span>مستحقات أُنشئت خلال الشهر</span><strong>{money(monthBilled)}</strong></div><div className="stat-card"><span>دفعات سُجلت خلال الشهر</span><strong>{money(monthCollected)}</strong></div><div className="stat-card"><span>عدد الدفعات</span><strong>{monthPayments.length.toLocaleString("ar-EG")}</strong></div></div><p className="security-muted">التقرير مبني على آخر 200 مستحق و500 دفعة محملة في الشاشة؛ ليس كشفًا محاسبيًا نهائيًا إذا تجاوزت البيانات هذه الحدود.</p><button className="btn secondary small" onClick={()=>window.print()}>طباعة التقرير / حفظ PDF</button></section>
      {canManage && <form className="panel" onSubmit={recordExpense}>
        <h2>تسجيل مصروف للمؤسسة</h2><p>سجل المصروفات التشغيلية مع التصنيف والتاريخ ومرجع المستند. لا ترفع مستندات حساسة إلى روابط عامة.</p>
        <div className="grid-two">
          <label>التصنيف<select value={expenseDraft.category} onChange={e=>setExpenseDraft({...expenseDraft,category:e.target.value})}><option value="rent">إيجار</option><option value="salaries">رواتب</option><option value="fields">ملاعب ومنشآت</option><option value="equipment">معدات وأدوات</option><option value="transport">انتقالات</option><option value="medical">رعاية طبية</option><option value="marketing">تسويق وإعلانات</option><option value="utilities">مرافق</option><option value="maintenance">صيانة</option><option value="other">أخرى</option></select></label>
          <label>وصف المصروف<input required minLength="3" maxLength="180" value={expenseDraft.description} onChange={e=>setExpenseDraft({...expenseDraft,description:e.target.value})}/></label>
          <label>المبلغ بالجنيه المصري<input required type="number" min="0.01" step="0.01" value={expenseDraft.amount} onChange={e=>setExpenseDraft({...expenseDraft,amount:e.target.value})}/></label>
          <label>تاريخ الصرف<input type="date" value={expenseDraft.spent_on} onChange={e=>setExpenseDraft({...expenseDraft,spent_on:e.target.value})}/></label>
          <label>مرجع المستند (اختياري)<input maxLength="120" value={expenseDraft.reference} onChange={e=>setExpenseDraft({...expenseDraft,reference:e.target.value})}/></label>
        </div><button className="btn primary" disabled={busy}>تسجيل المصروف</button>
      </form>}
      <section className="panel table-panel"><div className="table-toolbar"><div><h2>سجل مصروفات المؤسسة</h2><p>آخر 500 مصروف مسجل</p></div></div>
        {loading ? <p>جارٍ تحميل المصروفات...</p> : expenses.length ? <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>التصنيف</th><th>الوصف</th><th>المبلغ</th><th>المرجع</th></tr></thead><tbody>{expenses.map(x=><tr key={x.id}><td>{x.spent_on || "—"}</td><td>{expenseCategoryLabel[x.category] || "أخرى"}</td><td>{x.description}</td><td>{money(x.amount)}</td><td>{x.reference || "—"}</td></tr>)}</tbody></table></div> : <div className="empty-state">لا توجد مصروفات مسجلة بعد.</div>}
      </section>
      <section className="panel finance-report"><div className="table-toolbar"><div><h2>ملخص الإيرادات والمصروفات</h2><p>صافي التدفق النقدي للفترة وفق الدفعات والمصروفات المسجلة.</p></div></div><div className="stats-grid finance-stats-grid"><div className="stat-card"><span>المتحصل خلال الشهر</span><strong>{money(monthCollected)}</strong></div><div className="stat-card"><span>المصروف خلال الشهر</span><strong>{money(monthExpenseTotal)}</strong></div><div className="stat-card"><span>صافي التدفق</span><strong>{money(monthNet)}</strong></div></div><p className="security-muted">يعتمد الملخص على آخر 500 دفعة و500 مصروف محملين. صافي التدفق النقدي ليس ربحًا محاسبيًا أو قائمة دخل معتمدة.</p></section>
      <section className="panel"><h2>ضوابط السجل المالي</h2><ul><li>تسجيل المستحقات والدفعات متاح لمدير المؤسسة والموظف المالي فقط.</li><li>تسجيل الدفعة يتم عبر إجراء خادمي يتحقق من الرصيد ويمنع تجاوز المبلغ المتبقي.</li><li>لا يتم اعتبار أي دفعة مؤكدة من مجرد رفع صورة إيصال؛ يلزم تحقق الموظف المالي.</li><li>لا توجد بوابة دفع إلكترونية أو تحصيل تلقائي أو إيصالات ضريبية في هذه النسخة.</li><li>سجل المصروفات إضافي مستقل، ولا يمكن تعديله أو حذفه مباشرة؛ التصحيح يحتاج مسار عكس ومراجعة.</li><li>الحساب الأساسي للأكاديمية والنادي يظل مجانيًا؛ هذه الشاشة لإدارة مستحقات المؤسسة تجاه لاعبيها وليست رسومًا إلزامية من LIORVEN.</li></ul></section>
    </>}
  </>;
}


function PlayerAttendanceCenter({ organizationId }) {
  const [teams,setTeams]=useState([]),[players,setPlayers]=useState([]),[sessions,setSessions]=useState([]);
  const [teamId,setTeamId]=useState(""),[sessionDate,setSessionDate]=useState(new Date().toISOString().slice(0,16)),[reportMonth,setReportMonth]=useState(new Date().toISOString().slice(0,7));
  const [notes,setNotes]=useState(""),[statuses,setStatuses]=useState({}),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[loading,setLoading]=useState(true);
  const load=async()=>{
    if(!organizationId||!supabase){setLoading(false);return;}
    setLoading(true);
    const [t,s]=await Promise.all([
      supabase.from("teams").select("id,name,branch_id,age_group,sports(name)").eq("organization_id",organizationId).order("name"),
      supabase.from("attendance_sessions").select("id,team_id,session_at,notes,teams(name),attendance_records(id,player_id,attendance_status,note,players(full_name))").eq("organization_id",organizationId).gte("session_at",new Date(reportMonth+"-01T00:00:00").toISOString()).lt("session_at",new Date(new Date(reportMonth+"-01T00:00:00").getFullYear(),new Date(reportMonth+"-01T00:00:00").getMonth()+1,1).toISOString()).order("session_at",{ascending:false}).limit(500)
    ]);
    if(t.error||s.error){setNotice("تعذر تحميل بيانات الحضور. تحقق من تطبيق migrations 001–045 وصلاحيات RLS. "+(t.error?.message||s.error?.message));}
    else {setTeams(t.data||[]);setSessions(s.data||[]);if(!teamId&&t.data?.length)setTeamId(t.data[0].id);}
    setLoading(false);
  };
  useEffect(()=>{load();},[organizationId,reportMonth]);
  useEffect(()=>{(async()=>{if(!teamId||!supabase)return;const r=await supabase.from("team_memberships").select("player_id,players(id,full_name,status)").eq("organization_id",organizationId).eq("team_id",teamId).is("left_on",null);if(r.error){setNotice("تعذر تحميل لاعبي الفريق: "+r.error.message);return;}const rows=(r.data||[]).map(x=>x.players).filter(Boolean).filter(x=>x.status==="active");setPlayers(rows);setStatuses(Object.fromEntries(rows.map(x=>[x.id,"present"])));})();},[teamId,organizationId]);
  async function saveSession(e){e.preventDefault();if(!organizationId||!supabase){setNotice("يلزم ربط المؤسسة بقاعدة بيانات LIORVEN لحفظ الحضور بأمان. لم يتم الحفظ محليًا.");return;}if(!teamId||!players.length){setNotice("اختر فريقًا به لاعبون نشطون قبل تسجيل الحضور.");return;}setBusy(true);setNotice("");
    const sessionIso=new Date(sessionDate).toISOString();
    const duplicate=await supabase.from("attendance_sessions").select("id").eq("organization_id",organizationId).eq("team_id",teamId).eq("session_at",sessionIso).maybeSingle();
    if(duplicate.error){setNotice("تعذر التحقق من الجلسات المكررة: "+duplicate.error.message);setBusy(false);return;}
    if(duplicate.data){setNotice("توجد جلسة مسجلة بالفعل لهذا الفريق في نفس التاريخ والوقت.");setBusy(false);return;}
    const created=await supabase.from("attendance_sessions").insert({organization_id:organizationId,team_id:teamId,session_at:sessionIso,notes:notes.trim()||null}).select("id").single();
    if(created.error){setNotice("تعذر إنشاء جلسة الحضور: "+created.error.message);setBusy(false);return;}
    const rows=players.map(p=>({session_id:created.data.id,player_id:p.id,attendance_status:statuses[p.id]||"present"}));
    const saved=await supabase.from("attendance_records").insert(rows);
    if(saved.error){const rollback=await supabase.from("attendance_sessions").delete().eq("id",created.data.id);setNotice("لم تكتمل سجلات الحضور. "+saved.error.message+(rollback.error?" وتعذر التراجع عن الجلسة تلقائيًا: "+rollback.error.message:" وتم التراجع عن الجلسة."));}
    else {setNotice("تم حفظ جلسة الحضور وسجلات اللاعبين.");setNotes("");await load();}
    setBusy(false);
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة الفرق واللاعبين</div><h1>الحضور والغياب</h1><p>تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {!organizationId&&<div className="panel"><b>وضع تجريبي غير متصل</b><p>تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.</p></div>}
    <form className="panel form-grid" onSubmit={saveSession}>
      <h2>تسجيل جلسة جديدة</h2>
      <label>الفريق<select required value={teamId} onChange={e=>setTeamId(e.target.value)}><option value="">اختر الفريق</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
      <label>تاريخ ووقت التدريب<input required type="datetime-local" value={sessionDate} onChange={e=>setSessionDate(e.target.value)}/></label>
      <label className="full-width">ملاحظات الجلسة<input maxLength={300} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="اختياري"/></label>
      <div className="full-width"><h3>حالة اللاعبين ({players.length})</h3>{loading?<p>جارٍ التحميل...</p>:players.length?<div className="table-wrap"><table><thead><tr><th>اللاعب</th><th>الحالة</th></tr></thead><tbody>{players.map(p=><tr key={p.id}><td>{p.full_name}</td><td><select value={statuses[p.id]||"present"} onChange={e=>setStatuses(v=>({...v,[p.id]:e.target.value}))}><option value="present">حاضر</option><option value="absent">غائب</option><option value="late">متأخر</option><option value="excused">غياب بعذر</option></select></td></tr>)}</tbody></table></div>:<p className="security-muted">لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.</p>}</div>
      <button className="btn primary" disabled={busy||loading||!organizationId||!players.length}>{busy?"جارٍ الحفظ...":"حفظ الحضور"}</button>
    </form>
    <section className="panel table-panel"><div className="section-heading"><h2>تقرير الحضور الشهري</h2><label>الشهر<input type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label></div>{sessions.length?<><div className="table-wrap"><table><thead><tr><th>اللاعب</th><th>جلسات مسجلة</th><th>حاضر</th><th>غائب</th><th>متأخر</th><th>بعذر</th><th>نسبة الحضور</th></tr></thead><tbody>{(()=>{const totals=new Map();sessions.forEach(session=>(session.attendance_records||[]).forEach(record=>{const id=record.player_id;const current=totals.get(id)||{name:record.players?.full_name||"لاعب",sessions:0,present:0,absent:0,late:0,excused:0};current.sessions++;if(current[record.attendance_status]!==undefined)current[record.attendance_status]++;totals.set(id,current);}));return Array.from(totals.entries()).sort((a,b)=>a[1].name.localeCompare(b[1].name,"ar")).map(([id,x])=><tr key={id}><td>{x.name}</td><td>{x.sessions}</td><td>{x.present}</td><td>{x.absent}</td><td>{x.late}</td><td>{x.excused}</td><td>{Math.round((x.present+x.late)/Math.max(1,x.sessions-x.excused)*100)}%</td></tr>);})()}</tbody></table></div><h3>تفاصيل الجلسات</h3><div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>الفريق</th><th>حاضر</th><th>غائب</th><th>متأخر</th><th>بعذر</th></tr></thead><tbody>{sessions.map(x=>{const a=x.attendance_records||[];return <tr key={x.id}><td>{new Date(x.session_at).toLocaleString("ar-EG")}</td><td>{x.teams?.name||"—"}</td><td>{a.filter(r=>r.attendance_status==="present").length}</td><td>{a.filter(r=>r.attendance_status==="absent").length}</td><td>{a.filter(r=>r.attendance_status==="late").length}</td><td>{a.filter(r=>r.attendance_status==="excused").length}</td></tr>})}</tbody></table></div></>:<p className="security-muted">لا توجد جلسات حضور مسجلة في هذا الشهر.</p>}</section>
  </>;
}

function MatchesTournamentsCenter({ organizationId }) {
  const [teams,setTeams]=useState([]),[branches,setBranches]=useState([]),[tournaments,setTournaments]=useState([]),[matches,setMatches]=useState([]);
  const [tName,setTName]=useState(""),[tBranch,setTBranch]=useState(""),[match,setMatch]=useState({team_id:"",tournament_id:"",opponent:"",starts_at:new Date().toISOString().slice(0,16),venue:"",branch_id:"",notes:""});
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[loading,setLoading]=useState(true),[matchResults,setMatchResults]=useState({});
  const [lineupMatch,setLineupMatch]=useState(null),[roster,setRoster]=useState([]),[lineupRows,setLineupRows]=useState({}),[lineupLoading,setLineupLoading]=useState(false),[playerMatchStats,setPlayerMatchStats]=useState([]);
  const loadCompletedMatchStats=async()=>{
    const pageSize=1000;let from=0,all=[];
    while(true){
      const page=await supabase.from("match_lineups")
        .select("match_id,player_id,selection_status,participation_status,minutes_played,goals,assists,players(full_name),matches!inner(status)")
        .eq("organization_id",organizationId).eq("matches.status","completed")
        .order("match_id",{ascending:true}).order("player_id",{ascending:true}).range(from,from+pageSize-1);
      if(page.error)return {data:null,error:page.error};
      all=all.concat(page.data||[]);
      if(!page.data||page.data.length<pageSize)break;
      from+=pageSize;
    }
    return {data:all,error:null};
  };
  const load=async()=>{if(!organizationId||!supabase){setLoading(false);return;}setLoading(true);const [t,b,ts,m,stats]=await Promise.all([
    supabase.from("teams").select("id,name,branch_id").eq("organization_id",organizationId).order("name"),supabase.from("branches").select("id,name").eq("organization_id",organizationId).order("name"),
    supabase.from("tournaments").select("id,name,branch_id,starts_on,ends_on,status").eq("organization_id",organizationId).order("starts_on",{ascending:false}).limit(100),
    supabase.from("matches").select("id,team_id,branch_id,opponent,starts_at,venue,team_score,opponent_score,status,teams(name),tournaments(name)").eq("organization_id",organizationId).order("starts_at",{ascending:false}).limit(100),
    loadCompletedMatchStats()
  ]);const err=[t,b,ts,m,stats].find(x=>x.error);if(err)setNotice("تعذر تحميل المباريات والبطولات. تحقق من migrations 001 و045 و046 و071 و072 وسياسات RLS. "+err.error.message);else{setTeams(t.data||[]);setBranches(b.data||[]);setTournaments(ts.data||[]);setMatches(m.data||[]);setPlayerMatchStats(stats.data||[]);if(!match.team_id&&t.data?.length)setMatch(v=>({...v,team_id:t.data[0].id,branch_id:t.data[0].branch_id||""}));}setLoading(false);};
  useEffect(()=>{load();},[organizationId]);
  useEffect(()=>{const team=teams.find(t=>t.id===match.team_id);if(team)setMatch(v=>({...v,branch_id:team.branch_id||""}));},[match.team_id,teams]);
  async function updateMatchResult(id){const v=matchResults[id]||{};const teamScore=v.team_score===""||v.team_score==null?null:Number(v.team_score);const opponentScore=v.opponent_score===""||v.opponent_score==null?null:Number(v.opponent_score);if((teamScore!==null&&(!Number.isInteger(teamScore)||teamScore<0))||(opponentScore!==null&&(!Number.isInteger(opponentScore)||opponentScore<0))){setNotice("النتيجة يجب أن تكون أرقامًا صحيحة غير سالبة.");return;}setBusy(true);const r=await supabase.from("matches").update({team_score:teamScore,opponent_score:opponentScore,status:v.status||"completed"}).eq("id",id).eq("organization_id",organizationId).select("id").maybeSingle();setNotice(r.error?"تعذر تحديث نتيجة المباراة: "+r.error.message:(r.data?"تم تحديث النتيجة وحالة المباراة.":"لم يتم تحديث السجل؛ تحقق من صلاحيات المؤسسة."));if(!r.error&&r.data)await load();setBusy(false);}
  async function openLineup(m){
    setLineupMatch(m);setRoster([]);setLineupRows({});if(!m.team_id){setNotice("لا يمكن إعداد تشكيلة دون ربط المباراة بفريق.");return;}
    setLineupLoading(true);
    const [r,l]=await Promise.all([
      supabase.from("team_memberships").select("player_id,players(id,full_name,primary_position,jersey_number)").eq("organization_id",organizationId).eq("team_id",m.team_id).lte("joined_on",(m.starts_at||new Date().toISOString()).slice(0,10)).or(`left_on.is.null,left_on.gte.${(m.starts_at||new Date().toISOString()).slice(0,10)}`),
      supabase.from("match_lineups").select("player_id,selection_status,participation_status,position,shirt_number,minutes_played,goals,assists").eq("organization_id",organizationId).eq("match_id",m.id)
    ]);
    if(r.error||l.error){setNotice("تعذر تحميل قائمة المباراة. تأكد من تطبيق Migration 071 وسياسات RLS. "+(r.error?.message||l.error?.message));}
    else{setRoster((r.data||[]).map(x=>x.players).filter(Boolean));setLineupRows(Object.fromEntries((l.data||[]).map(x=>[x.player_id,x])));}
    setLineupLoading(false);
  }
  async function saveLineup(){
    if(!lineupMatch)return;const rows=Object.entries(lineupRows).filter(([,v])=>v?.selection_status);
    for(const [,v] of rows){const mins=v.minutes_played===""||v.minutes_played==null?null:Number(v.minutes_played),goals=Number(v.goals||0),assists=Number(v.assists||0);if((mins!==null&&(!Number.isInteger(mins)||mins<0||mins>300))||!Number.isInteger(goals)||goals<0||goals>99||!Number.isInteger(assists)||assists<0||assists>99){setNotice("راجع دقائق اللعب والأهداف وصناعة الأهداف؛ يجب إدخال أعداد صحيحة ضمن الحدود المسموحة.");return;}if(v.participation_status!=="played"&&(mins>0||goals>0||assists>0)){setNotice("لا يمكن تسجيل دقائق أو أهداف أو صناعة أهداف للاعب لم يشارك فعليًا.");return;}}
    setBusy(true);const payload=rows.map(([player_id,v])=>({organization_id:organizationId,match_id:lineupMatch.id,team_id:lineupMatch.team_id,player_id,selection_status:v.selection_status,participation_status:v.participation_status||"not_played",position:v.position||null,shirt_number:v.shirt_number||null,minutes_played:v.minutes_played===""||v.minutes_played==null?null:Number(v.minutes_played),goals:Number(v.goals||0),assists:Number(v.assists||0)}));
    const {error:err}=await supabase.rpc("save_match_lineup",{
      p_organization_id:organizationId,
      p_match_id:lineupMatch.id,
      p_team_id:lineupMatch.team_id,
      p_rows:payload.map(({player_id,selection_status,participation_status,position,shirt_number,minutes_played,goals,assists})=>({player_id,selection_status,participation_status,position,shirt_number,minutes_played,goals,assists}))
    });
    setNotice(err?"تعذر حفظ التشكيلة دون تغيير البيانات السابقة: "+err.message:"تم حفظ التشكيلة ومشاركة اللاعبين في عملية واحدة.");if(!err)await load();setBusy(false);
  }
  async function createTournament(e){e.preventDefault();if(!organizationId||!supabase)return;setBusy(true);const r=await supabase.from("tournaments").insert({organization_id:organizationId,name:tName.trim(),branch_id:tBranch||null}).select("id").single();if(r.error)setNotice("تعذر إنشاء البطولة: "+r.error.message);else{setTName("");setNotice("تم إنشاء البطولة.");await load();}setBusy(false);}
  async function createMatch(e){e.preventDefault();if(!organizationId||!supabase)return;setBusy(true);const payload={organization_id:organizationId,team_id:match.team_id||null,tournament_id:match.tournament_id||null,opponent:match.opponent.trim(),starts_at:new Date(match.starts_at).toISOString(),venue:match.venue.trim()||null,branch_id:match.branch_id||null,notes:match.notes.trim()||null,status:"scheduled"};const r=await supabase.from("matches").insert(payload).select("id").single();if(r.error)setNotice("تعذر تسجيل المباراة: "+r.error.message);else{setMatch(v=>({...v,opponent:"",venue:"",notes:""}));setNotice("تم تسجيل المباراة.");await load();}setBusy(false);}
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة المنافسات</div><h1>المباريات والبطولات</h1><p>تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {!organizationId&&<div className="panel"><b>وضع تجريبي غير متصل</b><p>تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.</p></div>}
    <div className="grid-two">
      <form className="panel form-grid" onSubmit={createTournament}><h2>إضافة بطولة</h2><label>اسم البطولة<input required maxLength={120} value={tName} onChange={e=>setTName(e.target.value)}/></label><label>الفرع<select value={tBranch} onChange={e=>setTBranch(e.target.value)}><option value="">على مستوى المؤسسة</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><button className="btn primary" disabled={busy||!organizationId}>حفظ البطولة</button></form>
      <form className="panel form-grid" onSubmit={createMatch}><h2>إضافة مباراة</h2><label>الفريق<select value={match.team_id} onChange={e=>setMatch(v=>({...v,team_id:e.target.value}))}><option value="">بدون فريق محدد</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>البطولة<select value={match.tournament_id} onChange={e=>setMatch(v=>({...v,tournament_id:e.target.value}))}><option value="">مباراة ودية / غير مرتبطة</option>{tournaments.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>الفريق المنافس<input required maxLength={120} value={match.opponent} onChange={e=>setMatch(v=>({...v,opponent:e.target.value}))}/></label><label>التاريخ والوقت<input required type="datetime-local" value={match.starts_at} onChange={e=>setMatch(v=>({...v,starts_at:e.target.value}))}/></label><label>مكان المباراة<input maxLength={160} value={match.venue} onChange={e=>setMatch(v=>({...v,venue:e.target.value}))}/></label><label>الفرع<select value={match.branch_id} onChange={e=>setMatch(v=>({...v,branch_id:e.target.value}))}><option value="">بدون فرع</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className="full-width">ملاحظات<input maxLength={300} value={match.notes} onChange={e=>setMatch(v=>({...v,notes:e.target.value}))}/></label><button className="btn primary" disabled={busy||!organizationId}>حفظ المباراة</button></form>
    </div>
    <section className="panel"><h2>سجل المباريات</h2>{loading?<p>جارٍ التحميل...</p>:matches.length?<div className="table-wrap"><table><thead><tr><th>الموعد</th><th>الفريق</th><th>المنافس</th><th>البطولة</th><th>المكان</th><th>النتيجة</th><th>الحالة</th><th>التشكيلة</th><th>تحديث</th></tr></thead><tbody>{matches.map(m=>{const v=matchResults[m.id]||{team_score:m.team_score??"",opponent_score:m.opponent_score??"",status:m.status};return <tr key={m.id}><td>{m.starts_at?new Date(m.starts_at).toLocaleString("ar-EG"):"—"}</td><td>{m.teams?.name||"—"}</td><td>{m.opponent}</td><td>{m.tournaments?.name||"—"}</td><td>{m.venue||"—"}</td><td><div className="inline-fields"><input aria-label="نتيجة الفريق" type="number" min="0" step="1" value={v.team_score} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,team_score:e.target.value}}))}/><span>:</span><input aria-label="نتيجة المنافس" type="number" min="0" step="1" value={v.opponent_score} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,opponent_score:e.target.value}}))}/></div></td><td><select value={v.status} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,status:e.target.value}}))}><option value="scheduled">مجدولة</option><option value="live">مباشرة</option><option value="completed">انتهت</option><option value="cancelled">ملغاة</option></select></td><td><button type="button" className="btn secondary small" disabled={busy||!m.teams?.name} onClick={()=>openLineup(m)}>إدارة التشكيلة</button></td><td><button type="button" className="btn secondary small" disabled={busy} onClick={()=>updateMatchResult(m.id)}>حفظ</button></td></tr>})}</tbody></table></div>:<p className="security-muted">لا توجد مباريات مسجلة.</p>}</section>
    {lineupMatch&&<section className="panel"><div className="section-heading"><h2>تشكيلة مباراة: {lineupMatch.opponent}</h2><button type="button" className="btn secondary small" onClick={()=>setLineupMatch(null)}>إغلاق</button></div><p>اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.</p>{lineupLoading?<p>جارٍ تحميل اللاعبين...</p>:roster.length?<><div className="table-wrap"><table><thead><tr><th>اللاعب</th><th>الاختيار</th><th>شارك فعليًا</th><th>المركز</th><th>رقم القميص</th><th>الدقائق</th><th>الأهداف</th><th>صناعة الأهداف</th></tr></thead><tbody>{roster.map(p=>{const v=lineupRows[p.id]||{};return <tr key={p.id}><td>{p.full_name}</td><td><select value={v.selection_status||""} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,selection_status:e.target.value}}))}><option value="">غير مختار</option><option value="starter">أساسي</option><option value="substitute">احتياطي</option></select></td><td><select value={v.participation_status||"not_played"} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,participation_status:e.target.value}}))}><option value="not_played">لم يشارك</option><option value="played">شارك</option></select></td><td><input value={v.position??p.primary_position??""} maxLength="80" onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,position:e.target.value}}))}/></td><td><input value={v.shirt_number??p.jersey_number??""} maxLength="12" onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,shirt_number:e.target.value}}))}/></td><td><input type="number" min="0" max="300" value={v.minutes_played??""} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,minutes_played:e.target.value}}))}/></td><td><input type="number" min="0" max="99" value={v.goals??0} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,goals:e.target.value}}))}/></td><td><input type="number" min="0" max="99" value={v.assists??0} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,assists:e.target.value}}))}/></td></tr>})}</tbody></table></div><button className="btn primary" type="button" disabled={busy} onClick={saveLineup}>حفظ التشكيلة</button></>:<p className="security-muted">لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.</p>}</section>}
    <section className="panel"><h2>إحصائيات مشاركات اللاعبين</h2><p className="security-muted">ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.</p>{playerMatchStats.length?<div className="table-wrap"><table><thead><tr><th>اللاعب</th><th>المباريات المختار لها</th><th>المشاركات الفعلية</th><th>شارك كأساسي</th><th>شارك كاحتياطي</th><th>دقائق اللعب</th><th>أهداف</th><th>صناعة أهداف</th></tr></thead><tbody>{(()=>{const totals=new Map();playerMatchStats.forEach(r=>{const id=r.player_id;const x=totals.get(id)||{name:r.players?.full_name||"لاعب",selected:0,played:0,starter:0,substitute:0,minutes:0,goals:0,assists:0};x.selected++;if(r.participation_status==="played"){x.played++;if(r.selection_status==="starter")x.starter++;if(r.selection_status==="substitute")x.substitute++;x.minutes+=Number(r.minutes_played||0);x.goals+=Number(r.goals||0);x.assists+=Number(r.assists||0);}totals.set(id,x);});return [...totals.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name,"ar")).map(([id,x])=><tr key={id}><td>{x.name}</td><td>{x.selected}</td><td>{x.played}</td><td>{x.starter}</td><td>{x.substitute}</td><td>{x.minutes}</td><td>{x.goals}</td><td>{x.assists}</td></tr>);})()}</tbody></table></div>:<p className="security-muted">لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.</p>}</section>
    <section className="panel"><h2>البطولات المسجلة</h2>{tournaments.length?<ul>{tournaments.map(t=><li key={t.id}>{t.name} · {t.starts_on||"لم يحدد تاريخ البداية"}</li>)}</ul>:<p className="security-muted">لا توجد بطولات مسجلة.</p>}</section>
  </>;
}

function Section({ active, title, rows, search, setSearch, onAdd, onDelete, onBackup, onOpenPlayer }) {
  const config = {
    academies: ["اسم الأكاديمية","المدينة","الفروع","الحالة"],
    teams: ["اسم الفريق","اللعبة","الفئة العمرية","الفرع","عدد اللاعبين"],
    players: ["اسم اللاعب","الفريق","اللعبة","الفرع","الحالة"],
    coaches: ["اسم المدرب","التخصص","الفرق",""],
    attendance: ["الحضور والغياب"],
    matches: ["المباريات والبطولات"],
    finance: ["الحسابات"],
    reports: ["التقارير والإحصائيات"],
    settings: ["إعدادات النظام"]
  };
  const addable = ["academies","teams","players","coaches"].includes(active);
  const titles = config[active] || [];
  return <>
    <div className="page-heading"><div><div className="eyebrow">إدارة المنظومة</div><h1>{title}</h1><p>إدارة ومراجعة بيانات {title} داخل النظام.</p></div>
      <div className="heading-actions">{addable && <button className="btn primary" onClick={onAdd}><Plus size={17}/> إضافة جديد</button>}<button className="btn secondary desktop-export" onClick={onBackup}><Download size={17}/> نسخة احتياطية</button></div>
    </div>
    {addable ? <div className="panel table-panel">
      <div className="table-toolbar"><div><h2>السجلات</h2><p>{rows.length} سجل ظاهر</p></div><div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث في السجلات..."/></div></div>
      <div className="table-wrap"><table><thead><tr>{titles.map(t=><th key={t}>{t}</th>)}<th>إجراء</th></tr></thead><tbody>
        {rows.map(row=><tr key={row.id}>
          {active==="academies" && <><td className="strong">{row.name}</td><td>{row.city}</td><td>{row.branches}</td><td><span className="status">{row.status}</span></td></>}
          {active==="teams" && <><td className="strong">{row.name}</td><td>{row.sport}</td><td>{row.age}</td><td>{row.branch || "بدون فرع"}</td><td>{row.players}</td></>}
          {active==="players" && <><td className="strong"><button className="text-link" onClick={()=>onOpenPlayer(row)}>{row.name}</button></td><td>{row.team}</td><td>{row.sport}</td><td>{row.branch || "بدون فرع"}</td><td><span className="status">{row.status}</span></td></>}
          {active==="coaches" && <><td className="strong">{row.name}</td><td>{row.specialty}</td><td>{row.teams}</td><td></td></>}
          <td>{active === "players" && <button className="btn secondary small" onClick={()=>onOpenPlayer(row)}>الملف الرياضي</button>} <button className="delete-btn" onClick={()=>onDelete(active,row.id)} title="حذف"><Trash2 size={16}/></button></td>
        </tr>)}
        {rows.length===0 && <tr><td colSpan="6" className="empty">لا توجد سجلات مطابقة. يمكنك إضافة سجل جديد.</td></tr>}
      </tbody></table></div>
    </div> : <div className="panel coming-soon"><div className="coming-icon"><Settings size={26}/></div><h2>هذا القسم ضمن خطة التطوير</h2><p>تم تجهيز مكانه في الهيكل الأساسي، وسيتم تفعيله في المرحلة التالية بعد بناء قاعدة البيانات والصلاحيات.</p><div className="coming-note">لن نفعل أي خدمة مدفوعة دون موافقتك.</div></div>}
  </>;
}

function PWAController() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register("/sw.js").then(registration => {
        if (registration.waiting) setWaitingWorker(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) setWaitingWorker(worker);
          });
        });
      }).catch(() => {});
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!refreshing) { refreshing = true; window.location.reload(); }
      });
    }
    const onBeforeInstall = event => { event.preventDefault(); setInstallPrompt(event); };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }
  function applyUpdate() {
    if (waitingWorker) waitingWorker.postMessage({ type: "SKIP_WAITING" });
  }
  return <>
    {waitingWorker && <div className="pwa-toast" role="status"><div><b>تحديث جديد جاهز</b><span>احفظ عملك ثم حدّث LIORVEN لتطبيق الإصدار الجديد.</span></div><button className="btn primary" onClick={applyUpdate}>تحديث الآن</button><button className="pwa-dismiss" onClick={() => setWaitingWorker(null)} aria-label="إغلاق">×</button></div>}
    {!installed && installPrompt && <button className="pwa-install" onClick={installApp}>تثبيت LIORVEN على الجهاز</button>}
  </>;
}


function AccountsSection({ workspace = null }) {
  const auth = useContext(AuthContext);
  const organizationId = workspace?.organization_id || null;
  const currentRole = workspace?.role || null;
  const canManage = ["platform_owner", "org_admin"].includes(currentRole);
  const canInviteAdmin = currentRole === "platform_owner";
  const [invites, setInvites] = useState(() => {
    try { return JSON.parse(localStorage.getItem("liorven-demo-invitations") || "[]"); } catch { return []; }
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("player");
  const [inviteNotice, setInviteNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cloudInvites, setCloudInvites] = useState([]);
  const [members, setMembers] = useState([]);
  const [memberNotice, setMemberNotice] = useState("");
  const [activityLogs, setActivityLogs] = useState([]);
  const [activityNotice, setActivityNotice] = useState("");
  const [activityLoading, setActivityLoading] = useState(false);
  const [newInviteLink, setNewInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const roleLabels = { org_admin: "القائم بالأعمال", branch_manager: "مدير الفرع", team_manager: "مدير الفريق", coach: "مدرب", finance: "موظف مالي", player: "لاعب", guardian: "ولي أمر", staff: "موظف" };
  const loadCloudInvites = async () => {
    if (!organizationId || !supabase || !canManage) return;
    const { data, error } = await supabase.from("organization_invitations")
      .select("id,email,invited_role,status,expires_at,created_at")
      .eq("organization_id", organizationId).order("created_at", { ascending: false }).limit(100);
    if (error) setInviteNotice("تعذر تحميل الدعوات: " + error.message);
    else setCloudInvites(data || []);
  };
  const loadMembers = async () => {
    if (!organizationId || !supabase || !canManage) return;
    const { data, error } = await supabase.from("organization_members")
      .select("id,user_id,role,status,created_at,profiles(display_name)")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false }).limit(200);
    if (error) setMemberNotice("تعذر تحميل أعضاء المؤسسة: " + error.message);
    else { setMembers(data || []); setMemberNotice(""); }
  };
  const loadActivity = async () => {
    if (!organizationId || !supabase || !canManage) return;
    setActivityLoading(true); setActivityNotice("");
    const { data, error } = await supabase.from("organization_activity_logs")
      .select("id,actor_user_id,action,entity_type,entity_id,changed_fields,created_at")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false }).limit(100);
    setActivityLoading(false);
    if (error) setActivityNotice("تعذر تحميل سجل النشاط. تأكد من تطبيق migration رقم 009. " + error.message);
    else setActivityLogs(data || []);
  };
  useEffect(() => { loadCloudInvites(); loadMembers(); loadActivity(); }, [organizationId, currentRole]);
  const changeMemberStatus = async (member, nextStatus) => {
    if (!canManage || !supabase || busy) return;
    const action = nextStatus === "suspended" ? "إيقاف عضوية هذا المستخدم مؤقتًا؟ لن تُحذف بياناته." : "إعادة تفعيل عضوية هذا المستخدم؟";
    if (!window.confirm(action)) return;
    setBusy(true); setMemberNotice("");
    const { error } = await supabase.rpc("set_organization_member_status", { p_member_id: member.id, p_new_status: nextStatus });
    setBusy(false);
    if (error) setMemberNotice("تعذر تحديث العضوية: " + error.message);
    else { setMemberNotice(nextStatus === "suspended" ? "تم إيقاف العضوية دون حذف البيانات." : "تمت إعادة تفعيل العضوية."); await loadMembers(); }
  };
  const saveInvites = (next) => { setInvites(next); localStorage.setItem("liorven-demo-invitations", JSON.stringify(next)); };
  const addInvite = async () => {
    const email = inviteEmail.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setInviteNotice("اكتب بريدًا إلكترونيًا صحيحًا."); return; }
    if (organizationId && supabase) {
      if (!canManage) { setInviteNotice("ليس لديك صلاحية إدارة الدعوات."); return; }
      setBusy(true); setInviteNotice(""); setNewInviteLink("");
      const { data, error } = await supabase.rpc("create_organization_invitation", {
        p_organization_id: organizationId, p_email: email, p_role: inviteRole
      });
      setBusy(false);
      if (error) { setInviteNotice("تعذر إنشاء الدعوة: " + error.message); return; }
      const row = Array.isArray(data) ? data[0] : data;
      if (!row?.invitation_token) { setInviteNotice("تم إنشاء الدعوة لكن لم يصل رمزها؛ راجع إعداد قاعدة البيانات."); return; }
      const link = `${window.location.origin}${window.location.pathname}?invite=${encodeURIComponent(row.invitation_token)}`;
      setNewInviteLink(link);
      setInviteEmail("");
      setInviteNotice("تم إنشاء دعوة حقيقية صالحة لمدة 7 أيام. انسخ الرابط وأرسله يدويًا إلى البريد المحدد؛ لا توجد خدمة إرسال بريد مربوطة بعد.");
      await loadCloudInvites();
      return;
    }
    if (invites.some(x => x.email === email && x.status === "بانتظار الإجراء")) { setInviteNotice("يوجد طلب دعوة تجريبي معلّق لهذا البريد."); return; }
    saveInvites([{ id: Date.now(), email, role: inviteRole, status: "بانتظار الإجراء", createdAt: new Date().toLocaleString("ar-EG") }, ...invites]);
    setInviteEmail(""); setInviteNotice("تم حفظ الدعوة في النموذج التجريبي على هذا الجهاز فقط.");
  };
  const updateInvite = (id, status) => saveInvites(invites.map(x => x.id === id ? { ...x, status } : x));
  const revokeCloudInvite = async (id) => {
    if (!canManage || !supabase) return;
    setBusy(true); setInviteNotice("");
    const { error } = await supabase.rpc("revoke_organization_invitation", { p_invitation_id: id });
    setBusy(false);
    if (error) setInviteNotice("تعذر إلغاء الدعوة: " + error.message);
    else { setInviteNotice("تم إلغاء الدعوة."); await loadCloudInvites(); }
  };
  const copyInviteLink = async () => {
    try { await navigator.clipboard.writeText(newInviteLink); setCopied(true); }
    catch { setInviteNotice("تعذر النسخ التلقائي. انسخ الرابط يدويًا."); }
  };
  const configured = Boolean(supabase);
  const roles = [
    ["مالك المنصة", "إدارة المنصة والإعدادات العامة وإدارة المؤسسات"],
    ["مدير الأكاديمية", "إدارة الأكاديمية والفروع والفرق ومنح الصلاحيات داخل مؤسسته"],
    ["مدير الفرع", "إدارة الفرع والفرق التابعة له"],
    ["مدير الفريق", "متابعة الفريق وقوائمه وجدوله"],
    ["المدرب", "إدارة التدريب والحضور ومتابعة لاعبيه وفق الصلاحيات"],
    ["الموظف المالي", "إدارة السجلات المالية المصرح بها فقط"],
    ["اللاعب", "ملفه الشخصي وطلب الخدمات وإدارة ملفاته الخاصة"],
    ["ولي الأمر", "متابعة اللاعب المرتبط به والموافقات المسموح بها"],
    ["الموظف", "صلاحيات محددة يمنحها المدير دون صلاحيات إدارية تلقائية"]
  ];
  const cloudStatus = { pending: "بانتظار القبول", accepted: "مقبولة", revoked: "ملغاة", expired: "منتهية" };
  return <div className="accounts-page">
    <div className="page-heading"><div><div className="eyebrow">أساس أمان LIORVEN</div><h1>الحسابات وتسجيل الدخول</h1><p>إدارة الدعوات والأدوار داخل المؤسسة.</p></div><span className="local-tag">{organizationId ? "مساحة عمل متصلة" : "مرحلة التأسيس"}</span></div>
    <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>الصلاحيات تُمنح من الخادم فقط</b><p>المستخدم لا يستطيع اختيار دور إداري لنفسه. إنشاء الدعوات وقبولها يتم عبر إجراءات قاعدة البيانات، وكلمات المرور لا تُحفظ في LIORVEN.</p></div></div>
    <section className="panel account-status"><div className="panel-head"><div><h2>حالة الاتصال بقاعدة البيانات</h2><p>إعدادات الربط من ملف البيئة على خادم النشر</p></div><span className={`connection-pill ${configured ? "ready" : "pending"}`}>{configured ? "الإعدادات موجودة" : "لم يتم الربط بعد"}</span></div>
      <div className="account-status-grid"><div><small>عنوان Supabase</small><b>{supabaseUrl ? "تم إدخال العنوان" : "غير مضبوط"}</b></div><div><small>المفتاح العام anon</small><b>{supabaseAnonKey ? "تم إدخال المفتاح" : "غير مضبوط"}</b></div><div><small>دورك الحالي</small><b>{roleLabels[currentRole] || (currentRole === "platform_owner" ? "مالك المنصة" : "وضع تجريبي")}</b></div></div>
      <p className="fine-print">لا تضع مفتاح service_role في الواجهة مطلقًا. لا تشارك كلمات المرور أو مفاتيح المشروع في المحادثة.</p>
    </section>
    <section className="panel roles-panel"><div className="panel-head"><div><h2>الأدوار المعتمدة</h2><p>كل مستخدم يرى الوظائف والبيانات التي تسمح بها صلاحياته فقط.</p></div></div>
      <div className="role-grid">{roles.map(([name, description], i) => <div className="role-card" key={name}><span>{String(i+1).padStart(2,"0")}</span><div><b>{name}</b><p>{description}</p></div></div>)}</div>
    </section>
    <section className="panel members-panel">
      <div className="panel-head"><div><h2>أعضاء المؤسسة</h2><p>إيقاف العضوية أو إعادة تفعيلها دون حذف ملف المستخدم أو سجلاته.</p></div><span className="local-tag">{organizationId ? "قاعدة البيانات" : "غير متصل"}</span></div>
      {!organizationId || !supabase ? <div className="empty-state">إدارة الأعضاء الفعلية ستظهر بعد ربط قاعدة البيانات وتطبيق migration رقم 008.</div> : !canManage ? <div className="empty-state">هذه القائمة متاحة لمالك المنصة ومدير الأكاديمية فقط.</div> : <>
        {memberNotice && <p className="fine-print" role="status">{memberNotice}</p>}
        <div className="member-list">{members.length ? members.map(member => {
          const isSuspended = member.status === "suspended";
          const label = member.profiles?.display_name || `عضو ${member.user_id.slice(0,8)}`;
          const protectedAdmin = member.role === "org_admin" && currentRole !== "platform_owner";
          const protectedSelf = member.user_id === auth?.user?.id;
          return <div className="member-row" key={member.id}>
            <div className="member-identity"><b>{label}</b><small>{roleLabels[member.role] || member.role} · {member.status === "active" ? "نشط" : isSuspended ? "موقوف مؤقتًا" : member.status}</small></div>
            <span className={`invite-status ${member.status === "active" ? "approved" : "rejected"}`}>{member.status === "active" ? "نشط" : isSuspended ? "موقوف" : member.status}</span>
            {!protectedSelf && !protectedAdmin && <button className={`btn small ${isSuspended ? "secondary" : "danger"}`} disabled={busy || !["active","suspended"].includes(member.status)} onClick={() => changeMemberStatus(member, isSuspended ? "active" : "suspended")}>{isSuspended ? "إعادة التفعيل" : "إيقاف العضوية"}</button>}
          </div>;
        }) : <div className="empty-state">لا يوجد أعضاء ظاهرون، أو لم يتم تحميلهم بعد.</div>}</div>
        <button className="btn secondary small" disabled={busy} onClick={loadMembers}>تحديث قائمة الأعضاء</button>
      </>}
      <p className="fine-print">لا يمكن للمدير إيقاف عضويته أو إيقاف مدير أكاديمية آخر. لا يمكن إيقاف آخر مدير أكاديمية نشط. كل تغيير يُسجل في سجل تدقيق محفوظ بالخادم.</p>
    </section>
    <section className="panel activity-panel">
      <div className="panel-head"><div><h2>سجل نشاط المؤسسة</h2><p>آخر 100 عملية مسجلة على بيانات الأكاديمية والأعضاء والوسائط والمالية. يسجل النظام نوع العملية والحقول المتغيرة فقط، وليس محتوى البيانات الحساسة.</p></div><span className="local-tag">{organizationId ? "سجل الخادم" : "غير متصل"}</span></div>
      {!organizationId || !supabase ? <div className="empty-state">سجل النشاط الفعلي يظهر بعد ربط قاعدة البيانات وتطبيق migration رقم 009.</div> : !canManage ? <div className="empty-state">سجل النشاط متاح لمالك المنصة ومدير الأكاديمية فقط.</div> : <>
        {activityNotice && <p className="fine-print" role="status">{activityNotice}</p>}
        <div className="activity-list">{activityLogs.length ? activityLogs.map(log => {
          const actionLabel = log.action === "created" ? "إضافة" : log.action === "updated" ? "تعديل" : "حذف";
          const entityLabel = ({academies:"أكاديمية",branches:"فرع",teams:"فريق",players:"لاعب",coaches:"مدرب",organization_members:"عضوية",access_grants:"صلاحية",access_requests:"طلب صلاحية",media_assets:"ملف وسائط",media_download_requests:"طلب تنزيل",attendance_sessions:"سجل حضور",tournaments:"بطولة",matches:"مباراة",financial_transactions:"معاملة مالية",team_memberships:"عضوية فريق",team_coaches:"ربط مدرب بفريق"})[log.entity_type] || log.entity_type;
          return <div className="activity-row" key={log.id}><div className="activity-mark">{log.action === "created" ? "+" : log.action === "deleted" ? "−" : "✎"}</div><div className="activity-content"><b>{actionLabel} {entityLabel}</b><small>معرّف السجل: {log.entity_id || "غير متاح"} · المنفذ: {log.actor_user_id ? log.actor_user_id.slice(0,8) : "إجراء نظام"}</small>{log.changed_fields?.length > 0 && <small>الحقول: {log.changed_fields.join("، ")}</small>}</div><time>{new Date(log.created_at).toLocaleString("ar-EG")}</time></div>;
        }) : <div className="empty-state">لا توجد نشاطات مسجلة بعد.</div>}</div>
        <button className="btn secondary small" onClick={loadActivity} disabled={activityLoading}>{activityLoading ? "جارٍ التحديث..." : "تحديث سجل النشاط"}</button>
      </>}
      <p className="fine-print">السجل مخصص للمراجعة الإدارية. لا يتيح تعديل أو حذف سجلات النشاط من واجهة المستخدم.</p>
    </section>
    <section className="panel invite-panel">
      <div className="panel-head"><div><h2>دعوة مستخدم جديد</h2><p>{organizationId ? "إنشاء دعوة محفوظة في قاعدة بيانات المؤسسة." : "في وضع التجربة تُحفظ الدعوات على هذا الجهاز فقط."}</p></div><span className="local-tag">{organizationId ? "دعوات فعلية" : "تجريبي محلي"}</span></div>
      {organizationId && !canManage && <p className="fine-print">حسابك لا يملك صلاحية إدارة الدعوات. يمكن لمدير الأكاديمية أو مالك المنصة تنفيذ هذه العملية.</p>}
      <div className="invite-form">
        <div className="field"><label>البريد الإلكتروني</label><input type="email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="name@example.com" disabled={organizationId && !canManage}/></div>
        <div className="field"><label>الدور المطلوب</label><select value={inviteRole} onChange={e=>setInviteRole(e.target.value)} disabled={organizationId && !canManage}>{Object.entries(roleLabels).filter(([value]) => value !== "org_admin" || canInviteAdmin || !organizationId).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
        <button className="btn primary" onClick={addInvite} disabled={busy || (organizationId && !canManage)}>{busy ? "جارٍ التنفيذ..." : organizationId ? "إنشاء دعوة" : "إضافة دعوة تجريبية"}</button>
      </div>
      {inviteNotice && <p className="fine-print" role="status">{inviteNotice}</p>}
      {newInviteLink && <div className="invite-box"><b>رابط الدعوة — يظهر الآن لنسخه وإرساله يدويًا</b><div className="invite-url" dir="ltr">{newInviteLink}</div><button className="btn secondary small" onClick={copyInviteLink}>{copied ? "تم النسخ" : "نسخ رابط الدعوة"}</button><p className="fine-print">الرابط يحتوي رمزًا سريًا لمرة واحدة؛ أرسله فقط إلى البريد المدعو ولا تنشره علنًا. لن نعرض الرمز مرة أخرى بعد مغادرة الصفحة.</p></div>}
      {organizationId ? <div className="invite-list">{cloudInvites.length ? cloudInvites.map(inv => <div className="invite-row" key={inv.id}><div><b>{inv.email}</b><small>{roleLabels[inv.invited_role] || inv.invited_role} · تنتهي {new Date(inv.expires_at).toLocaleDateString("ar-EG")}</small></div><span className={`invite-status ${inv.status === "accepted" ? "approved" : inv.status === "revoked" || inv.status === "expired" ? "rejected" : "pending"}`}>{cloudStatus[inv.status] || inv.status}</span>{inv.status === "pending" && canManage && <button className="btn danger small" disabled={busy} onClick={()=>revokeCloudInvite(inv.id)}>إلغاء الدعوة</button>}</div>) : <div className="empty-state">لا توجد دعوات محفوظة للمؤسسة، أو لم يتم تحميلها بعد.</div>}</div> : <div className="invite-list">{invites.length ? invites.map(inv=> <div className="invite-row" key={inv.id}><div><b>{inv.email}</b><small>{roleLabels[inv.role] || inv.role} · {inv.createdAt}</small></div><span className={`invite-status ${inv.status === "مقبول تجريبيًا" ? "approved" : inv.status === "مرفوض" ? "rejected" : "pending"}`}>{inv.status}</span>{inv.status === "بانتظار الإجراء" && <div className="invite-actions"><button className="btn secondary small" onClick={()=>updateInvite(inv.id,"مقبول تجريبيًا")}>قبول تجريبي</button><button className="btn danger small" onClick={()=>updateInvite(inv.id,"مرفوض")}>رفض</button></div>}</div>) : <div className="empty-state">لا توجد دعوات تجريبية حتى الآن.</div>}</div>}
      <p className="fine-print">إنشاء الدعوة وتخزينها حقيقيان عند اتصال المؤسسة وتطبيق migrations. لا يوجد مزود بريد مربوط؛ لذلك يجب إرسال الرابط يدويًا. الدعوة صالحة 7 أيام، وقبولها يتطلب تسجيل الدخول بنفس البريد المدعو.</p>
    </section>
    <section className="panel account-rules"><div className="panel-head"><div><h2>قواعد حماية الحسابات</h2><p>قواعد أساسية قبل إدخال بيانات حقيقية</p></div></div><ul><li>كل حساب يرتبط بهوية مستخدم موثقة، ولا تُمنح الأدوار الحساسة من المتصفح.</li><li>مدير المؤسسة الأول يُنشأ من إجراء خادمي آمن يربط المؤسسة بصاحبها.</li><li>لا يستطيع المستخدم ترقية دوره بنفسه أو إضافة نفسه إلى مؤسسة.</li><li>مدير الأكاديمية يستطيع دعوة الأدوار التشغيلية، ومالك المنصة وحده يستطيع دعوة مدير أكاديمية.</li><li>قبول الدعوة يتطلب تطابق البريد الإلكتروني مع البريد المسجل في الدعوة.</li><li>اختبار الصلاحيات بحسابات تجريبية قبل استخدام بيانات اللاعبين.</li></ul></section>
  </div>;
}

function UpdatesSection() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState({ state: "idle", message: "اضغط على الزر للتحقق من وجود إصدار أحدث." });
  const [manifest, setManifest] = useState(null);
  const compareVersions = (a, b) => {
    const aa = String(a).split(".").map(Number), bb = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
      const diff = (aa[i] || 0) - (bb[i] || 0);
      if (diff) return diff;
    }
    return 0;
  };
  async function checkUpdates() {
    setChecking(true);
    setResult({ state: "checking", message: "جارٍ الاتصال بمصدر التحديثات..." });
    try {
      const endpoint = import.meta.env.VITE_UPDATE_MANIFEST_URL || "/update-manifest.json";
      const response = await fetch(`${endpoint}${endpoint.includes("?") ? "&" : "?"}t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.version) throw new Error("ملف التحديث لا يحتوي على رقم إصدار.");
      setManifest(data);
      if (compareVersions(data.version, APP_VERSION) > 0) {
        setResult({ state: "available", message: `يتوفر إصدار جديد ${data.version}. حدّث الصفحة لتحميل ملفات الإصدار المنشورة.` });
      } else {
        setResult({ state: "current", message: "أنت تستخدم أحدث إصدار منشور حسب ملف التحديثات." });
      }
    } catch (error) {
      setResult({ state: "error", message: "تعذر التحقق من التحديثات. تأكد من نشر الموقع وملف update-manifest.json ثم حاول مرة أخرى." });
    } finally { setChecking(false); }
  }
  const statusIcon = result.state === "available" ? <RefreshCw/> : result.state === "error" ? <AlertCircle/> : result.state === "current" ? <CheckCircle2/> : <Clock3/>;
  return <div className="updates-page">
    <div className="page-heading"><div><div className="eyebrow">مركز صيانة وتطوير النظام</div><h1>تحديثات LIORVEN</h1><p>تابع رقم الإصدار وتحقق من توفر التحسينات الجديدة.</p></div><span className="local-tag">نظام التحديث الأولي</span></div>
    <div className="updates-grid">
      <section className="panel update-current">
        <div className="update-brand"><div className="update-logo">L</div><div><b>LIORVEN Core</b><small>منصة الإدارة الرياضية</small></div></div>
        <div className="version-label">الإصدار المثبت حاليًا</div><div className="big-version" dir="ltr">v{APP_VERSION}</div>
        <div className="update-status"><span className={`update-status-icon ${result.state}`}>{statusIcon}</span><div><b>{result.state === "available" ? "تحديث متاح" : result.state === "current" ? "النظام محدث" : result.state === "error" ? "تعذر التحقق" : "حالة التحديث"}</b><p>{result.message}</p></div></div>
        <div className="update-actions"><button className="btn primary" onClick={checkUpdates} disabled={checking}><RefreshCw size={16} className={checking ? "spin" : ""}/>{checking ? "جارٍ التحقق..." : "التحقق من وجود تحديث"}</button>{result.state === "available" && <button className="btn secondary" onClick={() => window.location.reload()}><RefreshCw size={16}/> تحديث الصفحة الآن</button>}</div>
        {manifest?.releaseNotes && <div className="release-notes"><b>أبرز التغييرات في الإصدار {manifest.version}</b><ul>{manifest.releaseNotes.map((note, i) => <li key={i}>{note}</li>)}</ul></div>}
      </section>
      <section className="panel update-info">
        <div className="panel-head"><div><h2>كيف تعمل التحديثات؟</h2><p>آلية التحديث المعتمدة للنسخة الحالية</p></div><ShieldIcon color="#159c8b"/></div>
        <div className="update-step"><i>1</i><div><b>نشر الإصدار الجديد</b><p>يتم رفع ملفات النسخة الجديدة إلى استضافة LIORVEN.</p></div></div>
        <div className="update-step"><i>2</i><div><b>التحقق من الإصدار</b><p>يقارن البرنامج رقم الإصدار المثبت بملف التحديثات المنشور.</p></div></div>
        <div className="update-step"><i>3</i><div><b>تحميل النسخة المنشورة</b><p>عند توفر إصدار أحدث، يتم تحديث الصفحة لتحميل ملفات الموقع الجديدة.</p></div></div>
        <div className="update-warning"><AlertCircle size={17}/><p>هذه النسخة ما زالت نموذجًا محليًا. التحقق المركزي سيعمل بعد نشر الموقع وملف التحديثات على عنوان عام. أصبح التخزين المؤقت والعمل دون اتصال والتقاط التحديثات الجديدة مدعومًا عبر Service Worker بعد النشر على HTTPS.</p></div>
      </section>
    </div>
    <section className="panel update-history"><div className="panel-head"><div><h2>سجل التطوير</h2><p>أهم الإضافات المعروفة حتى الآن</p></div></div>
      <div className="history-row"><b>v0.23.0</b><div><strong>Video Processing Backend Foundation</strong><p>إضافة طابور معالجة خاص ودالة إدراج خادمية تعيد فحص صلاحيات المدير وحقوق الفيديو وموافقات الذكاء الاصطناعي ومصدر الفيديو؛ لا يوجد عامل معالجة متصل بعد.</p></div><span>الحالي</span></div>
      <div className="history-row"><b>v0.22.0</b><div><strong>AI Video Worker Integration Contract</strong><p>تحديد عقود الربط الخادمي ومحطات المعالجة ورفع فيديوهات المباريات الكبيرة بشكل آمن؛ لا يوجد محرك AI أو رفع متعدد الأجزاء متصل بعد.</p></div></div>
      <div className="history-row"><b>v0.21.0</b><div><strong>LIORVEN AI Highlight Pipeline Foundation</strong><p>تأسيس قاعدة بيانات آمنة لطلبات إنتاج فيديو اللاعب ولقطات الذكاء الاصطناعي ومراجعة الهوية وسجل الأحداث؛ لا يوجد محرك AI متصل بعد.</p></div></div>
      <div className="history-row"><b>v0.20.0</b><div><strong>LIORVEN Player Highlight Reel</strong><p>واجهة طلب فيديو تسويقي للاعب، اختيار المباريات واللغة والتسليم، ومتابعة مراحل المراجعة والإنتاج والاعتماد والتسليم.</p></div></div>
      <div className="history-row"><b>v0.19.0</b><div><strong>المستندات الرسمية</strong><p>شهادات قيد وتقارير تحليل أداء قابلة للطباعة.</p></div></div>
      <div className="history-row"><b>v0.18.0</b><div><strong>مكتبة ملفات اللاعبين</strong><p>مساحة خاصة للصور والفيديوهات والمستندات مع تخزين خاص وروابط تنزيل مؤقتة وصلاحيات على مستوى المؤسسة واللاعب.</p></div></div>
      <div className="history-row"><b>v0.17.0</b><div><strong>الملف الرياضي للاعب</strong><p>تحديث بيانات اللاعب الرياضية الأساسية وقياساته ومراكزه والنبذة الرياضية.</p></div></div>
      <div className="history-row"><b>v0.16.0</b><div><strong>سجل نشاط المؤسسة</strong><p>تسجيل عمليات الإضافة والتعديل والحذف على السجلات التشغيلية، مع عرض إداري لآخر 100 نشاط وتسجيل أسماء الحقول المتغيرة دون نسخ قيم البيانات الحساسة.</p></div></div>
      <div className="history-row"><b>v0.15.0</b><div><strong>إدارة أعضاء المؤسسة</strong><p>قائمة أعضاء للمدير، وإيقاف العضوية أو إعادة تفعيلها بإجراء خادمي مع سجل تدقيق وحماية آخر مدير نشط.</p></div></div>
      <div className="history-row"><b>v0.14.0</b><div><strong>دعوات المستخدمين الفعلية</strong><p>إنشاء الدعوات وإلغاؤها من قاعدة البيانات والتحقق من البريد عند قبولها.</p></div></div>
      <div className="history-row"><b>v0.13.0</b><div><strong>سلامة روابط الأكاديميات والفروع</strong><p>منع ربط فرع بأكاديمية أو فريق بفرع تابع لمؤسسة أخرى، مع فحوصات على مستوى قاعدة البيانات.</p></div></div>
      <div className="history-row"><b>v0.11.0</b><div><strong>مزامنة السجلات الأساسية</strong><p>تحميل وحفظ الأكاديميات والفرق واللاعبين والمدربين من قاعدة بيانات المؤسسة، مع إبقاء الوضع التجريبي محليًا.</p></div></div>
      <div className="history-row"><b>v0.10.0</b><div><strong>تأسيس مساحة العمل وتأمين العضويات</strong><p>إضافة إنشاء المؤسسة الأولى من داخل الحساب، وقفل التعديل المباشر على العضويات لمنع ترقية الأدوار ذاتيًا.</p></div></div>
      <div className="history-row"><b>v0.9.0</b><div><strong>تسجيل الدخول والمصادقة</strong><p>إضافة الدخول وإنشاء الحساب واستعادة كلمة المرور عبر Supabase Auth عند إعداد مفاتيح البيئة.</p></div></div>
      <div className="history-row"><b>v0.8.0</b><div><strong>تجهيز دعوات المستخدمين</strong><p>إضافة واجهة تجريبية لإعداد دعوات المستخدمين حسب الدور المطلوب، مع سجل قبول ورفض محلي.</p></div></div>
      <div className="history-row"><b>v0.6.0</b><div><strong>PWA والتحديثات</strong><p>إضافة مركز تحديثات داخل البرنامج وتهيئة PWA والتخزين المؤقت وإشعار التحديث.</p></div></div>
      <div className="history-row"><b>v0.5.0</b><div><strong>مركز التحديثات</strong><p>إضافة صفحة إصدار البرنامج والتحقق من ملف التحديثات وإظهار ملاحظات الإصدار.</p></div></div>
      <div className="history-row"><b>v0.4.0</b><div><strong>مشاركة الدعوات</strong><p>إضافة المشاركة عبر واتساب وفيسبوك والنسخ والمشاركة من الهاتف.</p></div></div>
    </section>
  </div>;
}


function pushBase64ToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}

function PushNotifications({ user }) {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY || "BGstoBRO5scLwPu7YxkjdHI2mAw63oDqqDkLdFHfOE2zvDsLnghC-b28QMBveE9JqMixHV-FCITanoyZJ5nqqW8";

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase || !user?.id || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        if (active) setMessage("إشعارات الهاتف غير مدعومة في هذا المتصفح.");
        return;
      }
      try {
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = await registration?.pushManager.getSubscription();
        let registered = false;
        if (subscription && supabase) {
          const { data } = await supabase.from("push_subscriptions").select("id").eq("endpoint", subscription.endpoint).maybeSingle();
          registered = Boolean(data?.id);
        }
        if (active) {
          setEnabled(registered);
          if (Notification.permission === "denied") setMessage("تم منع الإشعارات من إعدادات المتصفح.");
        }
      } catch {
        if (active) setMessage("تعذر فحص إعدادات إشعارات الهاتف.");
      }
    })();
    return () => { active = false; };
  }, [user?.id]);

  async function enablePush() {
    if (!supabase || !user?.id) return;
    if (!vapidPublicKey) { setMessage("مفتاح إشعارات الخادم لم يُضبط بعد."); return; }
    setBusy(true); setMessage("");
    try {
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") throw new Error("لم تسمح بإرسال الإشعارات.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: pushBase64ToBytes(vapidPublicKey)
      });
      const data = subscription.toJSON();
      const { error } = await supabase.from("push_subscriptions").insert({
        user_id: user.id,
        endpoint: data.endpoint,
        p256dh: data.keys?.p256dh,
        auth_key: data.keys?.auth,
        user_agent: navigator.userAgent.slice(0, 512)
      });
      if (error && error.code !== "23505") throw error;
      if (error?.code === "23505") {
        const { data: updatedRow, error: updateError } = await supabase.from("push_subscriptions")
          .update({ p256dh: data.keys?.p256dh, auth_key: data.keys?.auth, user_agent: navigator.userAgent.slice(0, 512) })
          .eq("endpoint", data.endpoint).select("id").maybeSingle();
        if (updateError || !updatedRow) throw new Error("هذا الجهاز مسجل مسبقًا بحساب آخر أو يحتاج إلى إعادة ربط.");
      }
      setEnabled(true);
      setMessage("تم ربط هذا الجهاز لاستقبال الإشعارات.");
    } catch (error) {
      setMessage(error?.message || "تعذر تفعيل إشعارات الهاتف.");
    } finally { setBusy(false); }
  }

  async function disablePush() {
    setBusy(true); setMessage("");
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", subscription.endpoint);
        if (error) throw error;
        await subscription.unsubscribe();
      }
      setEnabled(false);
      setMessage("تم إيقاف إشعارات هذا الجهاز.");
    } catch (error) {
      setMessage(error?.message || "تعذر إيقاف إشعارات الهاتف.");
    } finally { setBusy(false); }
  }

  return <div className="push-notifications-control">
    <button className="btn secondary" type="button" disabled={busy || !user?.id} onClick={enabled ? disablePush : enablePush}>
      {busy ? "جارٍ التنفيذ..." : enabled ? "إيقاف إشعارات الهاتف" : "تفعيل إشعارات الهاتف"}
    </button>
    {message && <small role="status">{message}</small>}
  </div>;
}

function NotificationsCenter({ organizationId, user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetRole, setTargetRole] = useState("all");
  const [sending, setSending] = useState(false);
  const canSend = Boolean(organizationId);
  async function load() {
    if (!supabase || !user?.id) { setItems([]); setLoading(false); setNotice("مركز الإشعارات يحتاج ربط Supabase وتسجيل الدخول. لا توجد إشعارات تجريبية معروضة كأنها حقيقية."); return; }
    setLoading(true);
    const { data, error } = await supabase.from("notifications").select("id,notification_type,created_at,read_at,notification_data,message_id").order("created_at", { ascending:false }).limit(100);
    if (error) setNotice("تعذر تحميل الإشعارات: " + error.message); else {
      const labels = {
        new_message: ["رسالة جديدة", "لديك رسالة جديدة. افتح LIORVEN لعرضها."],
        player_registration_status_changed: ["تحديث حالة التسجيل", "تم تحديث حالة تسجيل اللاعب."],
        player_opportunity_application_submitted: ["تم إرسال طلب اهتمام", "تم إرسال طلبك إلى الجهة المعلنة."],
        player_opportunity_new_application: ["طلب اهتمام جديد", "تلقى إعلانك طلب اهتمام من لاعب."],
        player_opportunity_application_status: ["تحديث طلب فرصة", "تم تحديث حالة طلبك."],
        liorven_invite_registration: ["تسجيل جديد عبر دعوتك", "انضم حساب جديد إلى LIORVEN من خلال رابطك."],
        prayer_time_reminder: ["حان وقت الصلاة", "حان الآن وقت الصلاة."],
        hourly_dhikr_reminder: ["ذكر الساعة", "حان وقت الذكر."],
      };
      setItems((data || []).map(n => {
        const [defaultTitle, fallback] = labels[n.notification_type] || ["إشعار جديد", "لديك تحديث جديد في LIORVEN."];
        const title = n.notification_data?.title || defaultTitle;
        const status = n.notification_data?.status;
        const statusText = status === "approved" ? "تمت الموافقة على التسجيل." : status === "rejected" ? "التسجيل يحتاج إلى تعديل." : status === "pending" ? "التسجيل قيد المراجعة." : fallback;
        const opportunityStatus = {under_review:"طلبك قيد المراجعة.",shortlisted:"تم إدراجك في القائمة المختصرة.",contacted:"الجهة المعلنة سجلت أنها تواصلت معك.",accepted:"تم قبول طلبك.",rejected:"لم يتم قبول طلبك هذه المرة."};
        const body = n.notification_data?.body || (n.notification_type === "player_registration_status_changed" ? statusText
          : n.notification_type === "player_opportunity_application_status" ? (opportunityStatus[status] || fallback)
          : n.notification_type === "player_opportunity_new_application" ? ((n.notification_data?.player_name || "لاعب") + " أرسل طلب اهتمام بفرصتك: " + (n.notification_data?.title || ""))
          : n.notification_type === "player_opportunity_application_submitted" ? ("تم إرسال طلبك إلى: " + (n.notification_data?.title || "الفرصة المحددة") + ".")
          : n.notification_type === "liorven_invite_registration" ? "سجل مستخدم جديد من خلال رابط الدعوة الشخصي الخاص بك."
          : fallback);
        return { ...n, title, body };
      }));
      setNotice("");
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, [organizationId, user?.id]);
  async function markRead(id) {
    const { error } = await supabase.rpc("mark_notification_read", { p_notification_id:id });
    if (error) { setNotice("تعذر تحديث حالة الإشعار: " + error.message); return; }
    setItems(old => old.map(n => n.id === id ? { ...n, read_at:new Date().toISOString() } : n));
  }
  async function markAllRead() {
    const { error } = await supabase.rpc("mark_all_notifications_read");
    if (error) { setNotice("تعذر تحديث الإشعارات: " + error.message); return; }
    setItems(old => old.map(n => ({ ...n, read_at:n.read_at || new Date().toISOString() })));
  }
  async function sendAnnouncement(e) {
    e.preventDefault();
    if (!organizationId || title.trim().length < 3 || body.trim().length < 5) return;
    setSending(true);
    const { error } = await supabase.rpc("send_organization_notification", { p_organization_id:organizationId, p_title:title.trim(), p_body:body.trim(), p_category:"announcement", p_target_role:targetRole === "all" ? null : targetRole });
    setSending(false);
    if (error) { setNotice("لم يتم إرسال الإشعار. تأكد من صلاحية مدير المؤسسة وتطبيق migrations 019 و020. " + error.message); return; }
    setTitle(""); setBody(""); setNotice("تم إرسال الإشعار للفئة المحددة وفق عضويات المؤسسة النشطة."); await load();
  }
  const unread = items.filter(n => !n.read_at).length;
  return <div className="notifications-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · NOTIFICATIONS</div><h1>مركز الإشعارات</h1><p>إشعارات خاصة بحسابك، تشمل تذكيرات التدريب والمباريات عند تفعيل المجدول الخادمي.</p></div><div className="heading-actions"><PushNotifications user={user} /><button className="btn secondary" onClick={load}>تحديث</button><button className="btn secondary" onClick={markAllRead} disabled={!unread}>تحديد الكل كمقروء</button></div></div>
    <div className="stats-grid"><div className="stat-card"><div className="stat-top">إجمالي الإشعارات</div><div className="stat-value">{items.length}</div></div><div className="stat-card"><div className="stat-top">غير مقروءة</div><div className="stat-value">{unread}</div></div></div>
    {notice && <div className="notice"><div className="notice-icon"><Bell size={18}/></div><div><b>حالة مركز الإشعارات</b><p>{notice}</p></div></div>}
    {canSend && <form className="panel notification-compose" onSubmit={sendAnnouncement}><div className="panel-head"><div><h2>إرسال إعلان لأعضاء المؤسسة</h2><p>متاح فقط للأدوار الإدارية المصرح بها من قاعدة البيانات.</p></div></div><label>عنوان الإشعار<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={120} required placeholder="مثال: تحديث موعد التدريب"/></label><label>نص الإشعار<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} rows={3} required placeholder="اكتب تفاصيل الإعلان..."/></label><label>الفئة المستهدفة<select value={targetRole} onChange={e=>setTargetRole(e.target.value)}><option value="all">جميع أعضاء المؤسسة</option><option value="org_admin">مديرو المؤسسة</option><option value="branch_manager">مديرو الفروع</option><option value="team_manager">مديرو الفرق</option><option value="coach">المدربون</option><option value="finance">الموظفون الماليون</option><option value="player">اللاعبون</option><option value="guardian">أولياء الأمور</option><option value="staff">الموظفون</option></select></label><button className="btn primary" disabled={sending || title.trim().length<3 || body.trim().length<5}>{sending ? "جارٍ الإرسال..." : "إرسال إلى أعضاء المؤسسة"}</button></form>}
    <div className="panel"><div className="panel-head"><div><h2>الإشعارات الواردة</h2><p>تظهر الإشعارات الموجهة إلى حسابك فقط.</p></div></div>{loading ? <div className="empty-state">جارٍ تحميل الإشعارات...</div> : items.length ? <div className="notification-list">{items.map(n=><article className={`notification-row ${n.read_at ? "read" : "unread"}`} key={n.id}><div className="notification-symbol"><Bell size={17}/></div><div className="notification-copy"><div className="notification-title">{n.title}</div><p>{n.body}</p><small>{new Date(n.created_at).toLocaleString("ar-EG")}</small></div><div className="notification-actions">{n.read_at ? <span className="connection-pill ready">مقروء</span> : <button className="btn secondary small" onClick={()=>markRead(n.id)}>تحديد كمقروء</button>}</div></article>)}</div> : <div className="empty-state">لا توجد إشعارات حتى الآن.</div>}</div>
    <div className="notification-privacy">لا يستطيع المستخدم قراءة إشعارات حساب آخر. إرسال الإعلانات والتحكم في المستلمين يتحقق منهما الخادم، وليس إخفاء الأزرار فقط.</div>
  </div>;
}

function SocialInboxBadge({ user, onClick }) {
  const [count,setCount]=useState(0);
  useEffect(()=>{
    if(!supabase||!user?.id)return;
    let alive=true;
    const load=async()=>{
      const [m,v]=await Promise.all([
        supabase.rpc("get_message_inbox"),
        supabase.rpc("get_my_call_voicemails")
      ]);
      const unreadMessages=(m.data||[]).reduce((sum,row)=>sum+Number(row.unread_messages_count||0),0);
      const unreadVoicemails=(v.data||[]).filter(row=>row.recipient_user_id===user.id&&!row.read_at).length;
      if(alive)setCount(unreadMessages+unreadVoicemails);
    };
    load(); const timer=window.setInterval(load,30000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[user?.id]);
  return <button className="social-inbox-shortcut" title="الرسائل الواردة والبريد الصوتي" onClick={onClick}><MessageSquare size={18}/><span>الرسائل</span>{count>0&&<b>{count>99?"99+":count}</b>}</button>;
}

function SocialCommunicationCenter({ user, isPlatformOwner = false }) {
  const [requests, setRequests] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [voicemails, setVoicemails] = useState([]);
  const [missedCalls, setMissedCalls] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [recording, setRecording] = useState(false);
  const [recorder, setRecorder] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("inbox");
  const [moderationReports, setModerationReports] = useState([]);
  const [permanentSuspensions, setPermanentSuspensions] = useState([]);
  const [profileComments, setProfileComments] = useState([]);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentNotice, setCommentNotice] = useState("");
  const [pendingComments, setPendingComments] = useState([]);
  const [myRejectedComments, setMyRejectedComments] = useState([]);
  const [pendingAppeals, setPendingAppeals] = useState([]);

  async function refresh() {
    if (!supabase || !user?.id) { setLoading(false); setNotice("يلزم تسجيل الدخول وربط Supabase لتشغيل الرسائل الفعلية."); return; }
    setLoading(true); setNotice("");
    const [req, conv, calls, voice] = await Promise.all([
      supabase.from("contact_requests").select("id,sender_user_id,recipient_user_id,note,status,created_at,responded_at").or(`sender_user_id.eq.${user.id},recipient_user_id.eq.${user.id}`).order("created_at",{ascending:false}).limit(100),
      supabase.rpc("get_message_inbox"),
      supabase.from("call_sessions").select("id,conversation_id,caller_user_id,callee_user_id,status,created_at,ended_at").or(`caller_user_id.eq.${user.id},callee_user_id.eq.${user.id}`).order("created_at",{ascending:false}).limit(100),
      supabase.rpc("get_my_call_voicemails")
    ]);
    const convIds=(conv.data||[]).map(c=>c.conversation_id);
    const participants=convIds.length
      ? await supabase.from("conversation_participants").select("conversation_id,user_id").in("conversation_id",convIds).is("left_at",null)
      : {data:[],error:null};
    const participantRows=participants.data||[];
    const conversationRows=(conv.data||[]).map(c=>{
      const members=participantRows.filter(p=>p.conversation_id===c.conversation_id).map(p=>p.user_id);
      return {...c,id:c.conversation_id,participant_one:members[0],participant_two:members.find(id=>id!==user.id),created_at:c.last_message_at||new Date().toISOString()};
    });
    const callRows=(calls.data||[]).map(c=>({...c,started_at:c.created_at}));
    const voiceRows=(voice.data||[]).filter(v=>v.recipient_user_id===user.id).map(v=>{
      const call=callRows.find(c=>c.id===v.call_id);
      return {...v,conversation_id:call?.conversation_id||null};
    });
    const err=[req,conv,calls,voice,participants].find(x=>x?.error);
    if(err) setNotice("تعذر تحميل بعض بيانات مركز التواصل: "+err.error.message);
    setRequests(req.data||[]);
    setConversations(conversationRows);
    setMissedCalls(callRows.filter(c=>c.status==="missed"&&c.caller_user_id===user.id));
    setVoicemails(voiceRows);
    const [profiles, favoriteProfiles, ownRejected] = await Promise.all([
      isPlatformOwner
        ? supabase.rpc("get_platform_owner_social_directory",{p_search:search.trim()||null,p_reason:"مراجعة دليل الحسابات والتواصل الإداري"})
        : supabase.rpc("get_public_social_profiles",{p_search:search.trim()||null}),
      supabase.rpc("get_my_social_favorites"),
      supabase.rpc("get_my_rejected_social_comments")
    ]);
    if(profiles.error) setNotice("تعذر تحميل دليل الحسابات: "+profiles.error.message);
    if(favoriteProfiles.error) setNotice("تعذر تحميل المفضلين. يلزم استكمال ربط خدمة المفضّلين: "+favoriteProfiles.error.message);
    setDirectory(profiles.data||[]); setFavorites(favoriteProfiles.data||[]);
    if(ownRejected.error) setNotice("تعذر تحميل تعليقاتك المرفوضة: "+ownRejected.error.message);
    setMyRejectedComments(ownRejected.data||[]);
    if (isPlatformOwner) {
      const [moderation,pending,suspended,appeals]=await Promise.all([
        supabase.rpc("get_pending_social_comment_reports"),
        supabase.rpc("get_pending_social_comments"),
        supabase.rpc("get_permanently_suspended_social_accounts"),
        supabase.rpc("get_pending_social_comment_appeals")
      ]);
      if(moderation.error) setNotice("تعذر تحميل بلاغات التعليقات: "+moderation.error.message);
      if(pending.error) setNotice("تعذر تحميل التعليقات بانتظار المراجعة: "+pending.error.message);
      setModerationReports(moderation.data||[]);
      setPendingComments(pending.data||[]);
      if(suspended.error) setNotice("تعذر تحميل الحسابات الموقوفة نهائيًا: "+suspended.error.message);
      setPermanentSuspensions(suspended.data||[]);
      if(appeals.error) setNotice("تعذر تحميل اعتراضات التعليقات: "+appeals.error.message);
      setPendingAppeals(appeals.data||[]);
    }
    setLoading(false);
  }  useEffect(()=>{ refresh(); },[user?.id]);
  async function loadConversationMessages(conversationId) {
    const {data,error}=await supabase.rpc("get_conversation_messages",{p_conversation_id:conversationId,p_before_sent_at:null,p_before_message_id:null,p_limit:100});
    if(error){setNotice("تعذر تحميل المحادثة: "+error.message);return;}
    setMessages((data||[]).slice().reverse().map(m=>({id:m.message_id,conversation_id:conversationId,sender_user_id:m.sender_user_id,message_type:"text",body:m.message_body,created_at:m.message_sent_at,read_at:m.my_read_at})));
    await supabase.rpc("mark_conversation_messages_read",{p_conversation_id:conversationId});
  }
  useEffect(()=>{ if(!selected){setMessages([]);return;} let alive=true;(async()=>{await loadConversationMessages(selected.id);})();return ()=>{alive=false;};},[selected?.id,user?.id]);

  async function acceptRequest(row) { setBusy(true); const {error}=await supabase.rpc("respond_contact_request",{p_request_id:row.id,p_accept:true}); setBusy(false); if(error)setNotice("تعذر قبول الطلب: "+error.message); else {setNotice("تم قبول طلب التواصل وفتح المحادثة."); await refresh();} }
  async function rejectRequest(row) { setBusy(true); const {error}=await supabase.rpc("respond_contact_request",{p_request_id:row.id,p_accept:false}); setBusy(false); setNotice(error?"تعذر رفض الطلب: "+error.message:"تم رفض الطلب."); await refresh(); }
  async function sendRequest(person) { setBusy(true); const {error}=await supabase.rpc("create_contact_request",{p_recipient_user_id:person.user_id,p_note:"طلب تواصل عبر LIORVEN"}); setBusy(false); setNotice(error?"تعذر إرسال الدعوة: "+error.message:"تم إرسال طلب التواصل، ولن تفتح المحادثة قبل قبول الطرف الآخر."); await refresh(); }
  async function toggleFavorite(person) {
    const isFavorite=favorites.some(f=>f.user_id===person.user_id);
    setBusy(true);
    const result=await supabase.rpc(isFavorite?"remove_social_favorite":"add_social_favorite",{p_favorite_user_id:person.user_id});
    setBusy(false);
    if(result.error){setNotice("تعذر تحديث المفضلين: "+result.error.message);return;}
    setNotice(isFavorite?"تمت إزالة الحساب من المفضلين.":"تمت إضافة الحساب إلى مفضلينك.");
    const {data,error}=await supabase.rpc("get_my_social_favorites");
    if(error){setNotice("تم التحديث، لكن تعذر إعادة تحميل القائمة: "+error.message);return;}
    setFavorites(data||[]);
  }
  async function loadProfileComments(person){
    if(!person?.user_id){setProfileComments([]);return;}
    const {data,error}=await supabase.rpc("get_public_profile_comments",{p_profile_user_id:person.user_id});
    if(error){setCommentNotice("تعذر تحميل التعليقات: "+error.message);setProfileComments([]);return;}
    setProfileComments(data||[]);setCommentNotice("");
  }
  function viewProfile(person){setSelectedProfile(person);setActiveTab("directory");setCommentDraft("");loadProfileComments(person);}
  function switchProfileRole(person){const other=[...directory,...favorites].find(p=>p.user_id===person.user_id&&p.account_type!==person.account_type);if(other){setSelectedProfile(other);loadProfileComments(other);}}
  async function submitProfileComment(e){
    e.preventDefault();if(!selectedProfile||!commentDraft.trim())return;
    setCommentBusy(true);
    const {error}=await supabase.rpc("add_social_comment",{p_profile_user_id:selectedProfile.user_id,p_body:commentDraft.trim()});
    setCommentBusy(false);
    if(error){setCommentNotice("تعذر نشر التعليق: "+error.message);return;}
    setCommentDraft("");await loadProfileComments(selectedProfile);setCommentNotice("تم استلام تعليقك وسيظهر بعد مراجعة الإدارة.");
  }
  async function reportProfileComment(comment){
    const reason=(window.prompt("سبب الإبلاغ عن التعليق:", "تعليق مسيء أو مخالف لقواعد LIORVEN")||"").trim();
    if(reason.length<5)return;
    setCommentBusy(true);
    const {error}=await supabase.rpc("report_social_comment",{p_comment_id:comment.comment_id,p_reason:reason});
    setCommentBusy(false);
    setCommentNotice(error?"تعذر إرسال البلاغ: "+error.message:"تم إرسال البلاغ إلى مراجعة إدارة LIORVEN.");
  }
  async function openProfileConversation(person){
    const conversation=conversations.find(c=>(c.participant_one===user.id&&c.participant_two===person.user_id)||(c.participant_two===user.id&&c.participant_one===person.user_id));
    if(conversation){await openConversation(conversation);return;}
    const existing=requests.some(r=>r.sender_user_id===user.id&&r.recipient_user_id===person.user_id&&r.status==="pending");
    if(!existing) await sendRequest(person); else setNotice("طلب التواصل ما زال بانتظار موافقة الطرف الآخر.");
  }
  async function sendMessage(e) { e.preventDefault(); if(!selected||!draft.trim())return; setBusy(true); const {error}=await supabase.from("messages").insert({conversation_id:selected.id,sender_user_id:user.id,body:draft.trim()}); setBusy(false); if(error){setNotice("تعذر إرسال الرسالة: "+error.message);return;} setDraft(""); await loadConversationMessages(selected.id); }
  async function startRecording() {
    try { const stream=await navigator.mediaDevices.getUserMedia({audio:true}); const mr=new MediaRecorder(stream); const chunks=[]; mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}; mr.onstop=()=>{setRecordedBlob(new Blob(chunks,{type:mr.mimeType||"audio/webm"}));stream.getTracks().forEach(t=>t.stop());}; mr.start(); setRecorder(mr); setRecording(true); setNotice("جارٍ تسجيل رسالة البريد الصوتي. اضغط إيقاف عند الانتهاء."); }
    catch(e){setNotice("تعذر الوصول إلى الميكروفون. راجع إذن الميكروفون واتصال HTTPS.");}
  }
  function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();setRecording(false);}
  async function sendVoicemail(call) {
    if(!recordedBlob)return;
    if(!call?.id||call.caller_user_id!==user.id||call.status!=="missed"){setNotice("لا يمكن إرسال بريد صوتي إلا بعد اتصال فائت صادر من حسابك.");return;}
    const mimeType=(recordedBlob.type||"audio/webm").split(";")[0].trim().toLowerCase();
    if(!["audio/webm","audio/mp4","audio/ogg","audio/mpeg"].includes(mimeType)){setNotice("صيغة التسجيل الصوتي غير مدعومة.");return;}
    setBusy(true);
    const id=crypto.randomUUID();
    const ext=mimeType==="audio/mp4"?"m4a":mimeType==="audio/ogg"?"ogg":mimeType==="audio/mpeg"?"mp3":"webm";
    const path=`${user.id}/${call.id}/${id}.${ext}`;
    const up=await supabase.storage.from("liorven-call-voicemail").upload(path,recordedBlob,{contentType:mimeType,upsert:false});
    if(up.error){setBusy(false);setNotice("تعذر رفع الرسالة الصوتية: "+up.error.message);return;}
    const {data,error}=await supabase.functions.invoke("liorven-voicemail-send",{body:{call_id:call.id,voice_path:path,mime_type:mimeType}});
    setBusy(false);
    if(error||data?.error){
      await supabase.storage.from("liorven-call-voicemail").remove([path]);
      const reason=data?.error||error?.message||"تعذر إتمام إرسال البريد الصوتي.";
      setNotice(reason==="mix_insufficient_balance"?"رصيد MIX غير كافٍ لإرسال البريد الصوتي.":reason==="voicemail_already_sent"?"تم إرسال بريد صوتي لهذه المكالمة بالفعل.":"لم يتم إرسال البريد الصوتي: "+reason);
      return;
    }
    setRecordedBlob(null);
    setNotice(`تم إرسال البريد الصوتي بنجاح. المدة: ${data.duration_seconds} ثانية. الرصيد المتبقي: ${data.balance_mix??"—"} MIX.`);
    await refresh();
  }
  async function playVoicemail(item){
    const {data,error}=await supabase.storage.from("liorven-call-voicemail").createSignedUrl(item.voice_path,60);
    if(error){setNotice(error.message);return;}
    const audio=new Audio(data.signedUrl); await audio.play();
    if(!item.read_at){
      const {error:readError}=await supabase.rpc("mark_call_voicemail_read",{p_voicemail_id:item.id});
      if(readError){setNotice("تم تشغيل الرسالة، لكن تعذر تسجيلها كمقروءة: "+readError.message);return;}
      await refresh();
    }
  }
  async function reinstateSocialAccount(account) {
    const reason=(window.prompt(`سبب الموافقة على إعادة السماح بالتعليق لحساب ${account.display_name||"الحساب"}:`, "موافقة المدير بعد مراجعة الحالة")||"").trim(); if(reason.length<5)return;
    setBusy(true); const {error}=await supabase.rpc("reinstate_social_account",{p_user_id:account.user_id,p_reason:reason}); setBusy(false);
    if(error)setNotice("تعذر إعادة السماح بالتعليق: "+error.message); else setNotice("تمت إعادة السماح بالتعليق بقرار المالك وتسجيله."); await refresh();
  }
  async function reviewCommentReport(report, decision) {
    const promptTitle=decision==="violation"?"سبب اعتماد المخالفة:":"سبب رفض البلاغ:";
    const defaultReason=decision==="violation"?"تعليق غير لائق أو يتضمن إساءة":"لم تثبت مخالفة بعد مراجعة التعليق";
    const reason=(window.prompt(promptTitle,defaultReason)||"").trim();
    if(reason.length<5)return;
    setBusy(true); const {data,error}=await supabase.rpc("review_social_comment_report",{p_report_id:report.report_id,p_decision:decision,p_reason:reason}); setBusy(false);
    if(error){setNotice("تعذر تنفيذ المراجعة: "+error.message);return;}
    if(decision === "violation"){const result=data?.[0];setNotice(result?.permanently_suspended?"تم اعتماد المخالفة الرابعة: إيقاف التعليق نهائيًا حتى موافقة المالك.":`تم اعتماد المخالفة رقم ${result?.strike_count||""}. تم تطبيق مدة الإيقاف المقررة.`);} else setNotice("تم رفض البلاغ دون تسجيل مخالفة على الحساب.");
    await refresh();
  }
  async function submitCommentAppeal(comment) {
    const reason=(window.prompt("اكتب سبب اعتراضك على رفض التعليق:", "أطلب إعادة مراجعة التعليق لأنني أرى أنه لا يخالف قواعد LIORVEN")||"").trim();
    if(reason.length<5)return;
    setBusy(true);
    const {error}=await supabase.rpc("submit_social_comment_appeal",{p_comment_id:comment.comment_id,p_reason:reason});
    setBusy(false);
    if(error){setNotice("تعذر إرسال الاعتراض: "+error.message);return;}
    setNotice("تم إرسال اعتراضك إلى المالك للمراجعة.");
    await refresh();
  }
  async function reviewCommentAppeal(appeal, decision) {
    const promptTitle=decision==="accept"?"سبب قبول الاعتراض:":"سبب رفض الاعتراض:";
    const defaultReason=decision==="accept"?"يستحق التعليق إعادة المراجعة وفق قواعد النشر":"بعد المراجعة لا يغيّر الاعتراض قرار الرفض";
    const reason=(window.prompt(promptTitle,defaultReason)||"").trim();
    if(reason.length<5)return;
    setBusy(true);
    const {error}=await supabase.rpc("review_social_comment_appeal",{p_appeal_id:appeal.appeal_id,p_decision:decision,p_reason:reason});
    setBusy(false);
    if(error){setNotice("تعذر مراجعة الاعتراض: "+error.message);return;}
    setNotice(decision==="accept"?"قُبل الاعتراض وأعيد التعليق إلى قائمة مراجعة النشر، ولم يُنشر تلقائيًا.":"تم رفض الاعتراض وتسجيل السبب.");
    await refresh();
  }
  async function reviewPendingComment(comment, decision) {
    const promptTitle=decision==="approve"?"سبب الموافقة على نشر التعليق:":"سبب رفض نشر التعليق:";
    const defaultReason=decision==="approve"?"تمت مراجعة التعليق ولا يخالف قواعد النشر":"التعليق لا يلتزم بقواعد النشر";
    const reason=(window.prompt(promptTitle,defaultReason)||"").trim();
    if(reason.length<5)return;
    setBusy(true);
    const {error}=await supabase.rpc("review_social_comment_publication",{p_comment_id:comment.comment_id,p_decision:decision,p_reason:reason});
    setBusy(false);
    if(error){setNotice("تعذر مراجعة التعليق: "+error.message);return;}
    setNotice(decision==="approve"?"تم اعتماد التعليق ونشره.":"تم رفض التعليق ومنع ظهوره.");
    await refresh();
  }
  async function openConversation(c){setSelected(c);setActiveTab("inbox");}
  const pendingIn=requests.filter(r=>r.recipient_user_id===user.id&&r.status==="pending");
  const labelFor=(id)=>directory.find(p=>p.user_id===id)?.display_name||`حساب ${String(id).slice(0,8)}`;
  const unreadVoice=voicemails.filter(v=>!v.read_at).length;
  return <div className="social-center" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · SOCIAL</div><h1>التواصل والرسائل</h1><p>{isPlatformOwner?"مساحة المالك للتواصل مع الحسابات المؤهلة ومتابعة الطلبات والبريد الصوتي.":"رسائلك وطلبات التواصل والبريد الصوتي في مكان واحد."}</p></div><button className="btn secondary" onClick={refresh}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><div className="notice-icon"><MessageSquare size={18}/></div><div><b>حالة التواصل</b><p>{notice}</p></div></div>}
    <div className="social-tabs"><button className={activeTab==="inbox"?"active":""} onClick={()=>setActiveTab("inbox")}><Inbox size={16}/> الرسائل الواردة</button><button className={activeTab==="requests"?"active":""} onClick={()=>setActiveTab("requests")}><UsersRound size={16}/> طلبات التواصل ({pendingIn.length})</button><button className={activeTab==="voicemail"?"active":""} onClick={()=>setActiveTab("voicemail")}><Mic size={16}/> البريد الصوتي ({unreadVoice})</button><button className={activeTab==="directory"?"active":""} onClick={()=>setActiveTab("directory")}><Users size={16}/> دليل الحسابات</button>{!isPlatformOwner&&<button className={activeTab==="profile"?"active":""} onClick={()=>setActiveTab("profile")}>ملفي الشخصي</button>}<button className={activeTab==="favorites"?"active":""} onClick={()=>setActiveTab("favorites")}><Star size={16}/> المفضلون ({favorites.length})</button>{!isPlatformOwner&&<button className={activeTab==="appeals"?"active":""} onClick={()=>setActiveTab("appeals")}>اعتراضاتي ({myRejectedComments.length})</button>}{isPlatformOwner&&<button className={activeTab==="moderation"?"active":""} onClick={()=>setActiveTab("moderation")}>مراجعة التعليقات ({pendingComments.length+moderationReports.length+pendingAppeals.length})</button>}</div>
    {loading?<div className="panel empty-state">جارٍ تحميل التواصل...</div>:<>
      {activeTab==="inbox"&&<div className="social-columns"><section className="panel"><div className="panel-head"><div><h2>المحادثات</h2><p>تظهر الرسائل بعد قبول طلب التواصل.</p></div></div>{conversations.length?conversations.map(c=>{const other=c.participant_one===user.id?c.participant_two:c.participant_one;return <button className={`social-conversation ${selected?.id===c.id?"chosen":""}`} key={c.id} onClick={()=>openConversation(c)}><b>{labelFor(other)}</b><small>{c.last_message_at?new Date(c.last_message_at).toLocaleString("ar-EG"):"محادثة جديدة"}</small></button>}):<div className="empty-state">لا توجد محادثات حتى الآن.</div>}</section><section className="panel"><div className="panel-head"><div><h2>{selected?`محادثة مع ${labelFor(selected.participant_one===user.id?selected.participant_two:selected.participant_one)}`:"افتح محادثة"}</h2><p>لا تظهر بيانات الهاتف أو واتساب داخل المحادثة.</p></div></div>{selected?<><div className="social-message-list">{messages.map(m=><div key={m.id} className={`social-message ${m.sender_user_id===user.id?"mine":"theirs"}`}>{m.message_type==="text"?m.body:"رسالة صوتية"}<small>{new Date(m.created_at).toLocaleString("ar-EG")}</small></div>)}</div><form className="social-compose" onSubmit={sendMessage}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="اكتب رسالتك..." maxLength={4000}/><button className="btn primary" disabled={busy||!draft.trim()}><Send size={16}/> إرسال</button></form></>:<div className="empty-state">اختر محادثة من القائمة لعرض الرسائل.</div>}</section></div>}
      {activeTab==="requests"&&<div className="panel"><div className="panel-head"><div><h2>طلبات التواصل الواردة</h2><p>قبول الطلب ينشئ محادثة؛ الرفض لا يفتح التواصل.</p></div></div>{pendingIn.length?pendingIn.map(r=><div className="social-request" key={r.id}><div><b>{labelFor(r.sender_user_id)}</b><small>{new Date(r.created_at).toLocaleString("ar-EG")}</small>{r.note&&<p>{r.note}</p>}</div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>acceptRequest(r)}>قبول</button><button className="btn secondary small" disabled={busy} onClick={()=>rejectRequest(r)}>رفض</button></div></div>):<div className="empty-state">لا توجد طلبات واردة معلقة.</div>}</div>}
      {activeTab==="voicemail"&&<><div className="panel"><div className="panel-head"><div><h2>البريد الصوتي الوارد</h2><p>رسائل منفصلة يرسلها المتصل بعد عدم الرد على المكالمة.</p></div></div>{voicemails.length?voicemails.map(v=><div className="social-request" key={v.id}><div><b>{labelFor(v.caller_user_id)}</b><small>{new Date(v.created_at).toLocaleString("ar-EG")} · {v.read_at?"تم الاستماع":"جديدة"}</small></div><button className="btn secondary small" onClick={()=>playVoicemail(v)}><Play size={15}/> استماع</button></div>):<div className="empty-state">لا توجد رسائل صوتية واردة.</div>}</div><div className="panel"><div className="panel-head"><div><h2>اتصالات فائتة</h2><p>إذا لم يرد الطرف الآخر، يمكنك ترك رسالة صوتية منفصلة.</p></div></div>{missedCalls.filter(c=>c.caller_user_id===user.id).map(c=><div className="social-request" key={c.id}><div><b>لم يرد {labelFor(c.callee_user_id)}</b><small>{new Date(c.started_at).toLocaleString("ar-EG")}</small></div><div className="social-actions">{recording?<button className="btn secondary small" onClick={stopRecording}><Square size={14}/> إيقاف التسجيل</button>:<button className="btn secondary small" onClick={startRecording}><Mic size={14}/> تسجيل رسالة</button>}{recordedBlob&&<button className="btn primary small" disabled={busy} onClick={()=>sendVoicemail(c)}>إرسال البريد الصوتي</button>}</div></div>)}</div></>}
      {activeTab==="appeals"&&!isPlatformOwner&&<div className="panel"><div className="panel-head"><div><h2>تعليقاتي المرفوضة والاعتراضات</h2><p>يمكنك الاعتراض مرة واحدة على التعليق المرفوض قبل النشر. قبول الاعتراض يعيده للمراجعة ولا ينشره تلقائيًا.</p></div></div>{myRejectedComments.length?myRejectedComments.map(c=><div className="social-request" key={c.comment_id}><div><b>{c.profile_name||"صفحة LIORVEN"}</b><small>{c.rejected_at?new Date(c.rejected_at).toLocaleString("ar-EG"):""}</small><p>{c.comment_body}</p><small>سبب الرفض: {c.rejection_reason||"لم يذكر سبب"}</small>{c.appeal_status&&<small>حالة الاعتراض: {c.appeal_status==="pending"?"قيد المراجعة":c.appeal_status==="accepted"?"قُبل؛ عاد التعليق لمراجعة النشر":"رُفض"}</small>}{c.appeal_review_reason&&<small>ملاحظة المراجعة: {c.appeal_review_reason}</small>}</div>{!c.appeal_id&&<button className="btn primary small" disabled={busy} onClick={()=>submitCommentAppeal(c)}>تقديم اعتراض</button>}</div>):<div className="empty-state">لا توجد تعليقات مرفوضة تخص حسابك.</div>}</div>}
      {activeTab==="moderation"&&isPlatformOwner&&<div className="panel"><div className="panel-head"><div><h2>مراجعة التعليقات قبل النشر</h2><p>التعليقات الجديدة تظل مخفية حتى اعتمادها. راجع النص قبل السماح بظهوره.</p></div></div>{pendingComments.length?pendingComments.map(c=><div className="social-request" key={c.comment_id}><div><b>{c.author_name||"حساب LIORVEN"}</b><small>على صفحة: {c.profile_name||"صفحة LIORVEN"} · {new Date(c.created_at).toLocaleString("ar-EG")}</small><p>{c.comment_body}</p></div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>reviewPendingComment(c,"approve")}>اعتماد النشر</button><button className="btn secondary small" disabled={busy} onClick={()=>reviewPendingComment(c,"reject")}>رفض النشر</button></div></div>):<div className="empty-state">لا توجد تعليقات بانتظار مراجعة النشر.</div>}<div className="panel-head"><div><h2>اعتراضات أصحاب التعليقات</h2><p>قبول الاعتراض يعيد التعليق إلى قائمة مراجعة النشر، ولا يجعله ظاهرًا تلقائيًا.</p></div></div>{pendingAppeals.length?pendingAppeals.map(a=><div className="social-request" key={a.appeal_id}><div><b>{a.author_name||"حساب LIORVEN"} · {a.profile_name||"صفحة LIORVEN"}</b><small>{new Date(a.submitted_at).toLocaleString("ar-EG")}</small><p>{a.comment_body}</p><small>سبب الرفض الأصلي: {a.rejection_reason||"غير محدد"}</small><small>سبب الاعتراض: {a.appeal_reason}</small></div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>reviewCommentAppeal(a,"accept")}>قبول الاعتراض وإعادة المراجعة</button><button className="btn secondary small" disabled={busy} onClick={()=>reviewCommentAppeal(a,"reject")}>رفض الاعتراض</button></div></div>):<div className="empty-state">لا توجد اعتراضات معلقة.</div>}<div className="panel-head"><div><h2>بلاغات التعليقات المنشورة</h2><p>لا تُطبق عقوبة تلقائيًا من البلاغ وحده. راجع التعليق ثم اعتمد المخالفة أو ارفض البلاغ.</p></div></div>{moderationReports.length?moderationReports.map(r=><div className="social-request" key={r.report_id}><div><b>{r.author_name||"حساب لاعب/مدرب"}</b><small>عدد المخالفات السابقة: {r.prior_strikes} · {new Date(r.reported_at).toLocaleString("ar-EG")}</small><p>{r.comment_body}</p><small>سبب البلاغ: {r.report_reason}</small></div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>reviewCommentReport(r,"violation")}>اعتماد مخالفة</button><button className="btn secondary small" disabled={busy} onClick={()=>reviewCommentReport(r,"dismiss")}>رفض البلاغ</button></div></div>):<div className="empty-state">لا توجد بلاغات معلقة للمراجعة.</div>}<div className="panel-head"><div><h2>إيقاف التعليق نهائيًا وطلبات إعادة السماح</h2><p>هذا الإجراء يقيّد التعليق فقط، ولا يوقف الحساب أو تسجيل الدخول.</p></div></div>{permanentSuspensions.length?permanentSuspensions.map(a=><div className="social-request" key={a.user_id}><div><b>{a.display_name||"حساب موقوف"}</b><small>المخالفات: {a.strike_count} · {a.last_reason||"لا يوجد سبب مسجل"}</small></div><button className="btn primary small" disabled={busy} onClick={()=>reinstateSocialAccount(a)}>إعادة السماح بالتعليق</button></div>):<div className="empty-state">لا توجد حسابات موقوفة من التعليق نهائيًا.</div>}</div>}
      {activeTab==="directory"&&<div className="panel"><div className="panel-head"><div><h2>البحث عن لاعب أو مدرب</h2><p>{isPlatformOwner?"دليل الحسابات المؤهلة للعرض الإداري المسجل.":"ابحث عن الحسابات العامة المؤهلة، وافتح الصفحة أو أضفها للمفضلين."}</p></div></div><div className="social-search"><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&refresh()} placeholder="ابحث بالاسم أو التخصص..."/><button className="btn secondary" onClick={refresh}><Search size={15}/> بحث</button></div><div className="social-profile-grid">{directory.filter(p=>p.user_id!==user.id).map(p=>{const exists=requests.some(r=>r.sender_user_id===user.id&&r.recipient_user_id===p.user_id&&["pending","accepted"].includes(r.status));const fav=favorites.some(f=>f.user_id===p.user_id);return <article className="social-profile-card" key={`${p.user_id}:${p.account_type}`}><button className="social-avatar" onClick={()=>viewProfile(p)} aria-label={`عرض صفحة ${p.display_name}`}>{(p.display_name||"؟").trim().slice(0,1)}</button><button className="social-profile-name" onClick={()=>viewProfile(p)}>{p.display_name}</button><small>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[p.account_type]||p.account_type)}{p.sport_name?` · ${p.sport_name}`:""}</small><div className="social-actions"><button className="btn secondary small" onClick={()=>viewProfile(p)}>عرض الصفحة</button><button className="btn secondary small" disabled={busy} onClick={()=>toggleFavorite(p)} title={fav?"إزالة من المفضلين":"إضافة للمفضلين"}><Star size={14} fill={fav?"currentColor":"none"}/></button></div><button className="btn primary small" disabled={busy||exists} onClick={()=>sendRequest(p)}>{exists?"طلب التواصل قائم":"طلب تواصل"}</button></article>})}</div>{selectedProfile&&<div className="social-profile-detail"><div className="social-profile-detail-head"><div className="social-avatar large">{(selectedProfile.display_name||"؟").trim().slice(0,1)}</div><div><h3>{selectedProfile.display_name}</h3><p>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[selectedProfile.account_type]||selectedProfile.account_type)}{selectedProfile.sport_name?` · ${selectedProfile.sport_name}`:""}</p></div><button className="btn secondary small" onClick={()=>setSelectedProfile(null)}>رجوع</button></div><p>{selectedProfile.profile_summary||"لا توجد نبذة مهنية مسجلة."}</p><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>openProfileConversation(selectedProfile)}><MessageCircle size={14}/> رسالة / طلب تواصل</button>{!isPlatformOwner&&<button className="btn secondary small" disabled={busy} onClick={()=>toggleFavorite(selectedProfile)}><Star size={14}/> {favorites.some(f=>f.user_id===selectedProfile.user_id)?"إزالة من المفضلين":"إضافة للمفضلين"}</button>}</div>{[...directory,...favorites].some(p=>p.user_id===selectedProfile.user_id&&p.account_type!==selectedProfile.account_type)&&<button className="btn secondary small" onClick={()=>switchProfileRole(selectedProfile)}>الانتقال إلى صفحة {([...directory,...favorites].find(p=>p.user_id===selectedProfile.user_id&&p.account_type!==selectedProfile.account_type)?.account_type)==="player"?"اللاعب":"المدرب"}</button>}<div className="social-profile-comments"><h4>التعليقات</h4>{commentNotice&&<div className="notice" role="status">{commentNotice}</div>}{profileComments.length?profileComments.map(c=><article className="social-request" key={c.comment_id}><div><b>{c.author_name}</b><small>{new Date(c.created_at).toLocaleString("ar-EG")}</small><p>{c.comment_body}</p></div>{c.author_user_id!==user.id&&<button className="btn secondary small" disabled={commentBusy} onClick={()=>reportProfileComment(c)}>إبلاغ</button>}</article>):<div className="empty-state">لا توجد تعليقات منشورة على هذه الصفحة.</div>}{!isPlatformOwner&&<form className="social-search" onSubmit={submitProfileComment}><input value={commentDraft} onChange={e=>setCommentDraft(e.target.value)} maxLength={1000} placeholder="اكتب تعليقًا محترمًا..." aria-label="اكتب تعليقًا"/><button className="btn primary" type="submit" disabled={commentBusy||!commentDraft.trim()}>نشر التعليق</button></form>}</div><small>عرض الصفحة لا يرسل رسالة ولا ينشئ اتصالًا. التواصل الخاص يتطلب قبول الطلب.</small></div>}</div>}
      {activeTab==="profile"&&!isPlatformOwner&&<MySocialProfileSettings user={user}/>}
      {activeTab==="favorites"&&<div className="panel"><div className="panel-head"><div><h2>حساباتي المفضلة</h2><p>قائمة خاصة بك. اضغط الصورة لعرض الصفحة دون إرسال رسالة.</p></div></div>{favorites.length?<div className="social-profile-grid">{favorites.map(p=><article className="social-profile-card" key={`${p.user_id}:${p.account_type}`}><button className="social-avatar" onClick={()=>viewProfile(p)} aria-label={`عرض صفحة ${p.display_name}`}>{(p.display_name||"؟").trim().slice(0,1)}</button><button className="social-profile-name" onClick={()=>viewProfile(p)}>{p.display_name}</button><small>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[p.account_type]||p.account_type)}{p.sport_name?` · ${p.sport_name}`:""}</small><div className="social-actions"><button className="btn secondary small" onClick={()=>viewProfile(p)}>عرض الصفحة</button><button className="btn secondary small" onClick={()=>toggleFavorite(p)} disabled={busy}><Star size={14} fill="currentColor"/> إزالة</button></div><button className="btn primary small" disabled={busy} onClick={()=>openProfileConversation(p)}><MessageCircle size={14}/> رسالة / طلب تواصل</button></article>)}</div>:<div className="empty-state">لم تضف أي حساب للمفضلين بعد. ابحث في دليل الحسابات واضغط النجمة.</div>}</div>}
    </>}
    <div className="social-security-note">وصول المالك إلى ملخصات الملفات الخاصة المؤهلة يسجل خادميًا. لا يشمل ذلك بيانات التواصل الخاصة أو الصور والفيديوهات الخاصة. القاصرون لا يظهرون دون موافقة ولي الأمر المطلوبة، وقبول دعوة التواصل يظل بيد صاحب الحساب.</div>
  </div>;
}

function AccountSecurityCenter({ user, isOwner=false }) {
  const [factors, setFactors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionsError, setSessionsError] = useState("");
  const [aal, setAal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [enrollment, setEnrollment] = useState(null);
  const [factorName, setFactorName] = useState("هاتف المستخدم");
  const [challengeId, setChallengeId] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");

  async function refresh() {
    if (!supabase) { setLoading(false); setNotice("مركز الأمان يحتاج اتصال Supabase فعليًا."); return; }
    setLoading(true);
    const [factorResult, levelResult, sessionsResult] = await Promise.all([
      supabase.auth.mfa.listFactors(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.rpc("list_my_sessions")
    ]);
    if (factorResult.error) setNotice(factorResult.error.message);
    else setFactors([...(factorResult.data?.totp || []), ...(factorResult.data?.phone || [])]);
    if (levelResult.error) setNotice(levelResult.error.message);
    else setAal(levelResult.data);
    if (sessionsResult.error) { setSessions([]); setSessionsError("تعذر تحميل قائمة الجلسات: " + sessionsResult.error.message); }
    else { setSessions(sessionsResult.data || []); setSessionsError(""); }
    setLoading(false);
  }
  useEffect(() => { refresh(); }, []);

  async function beginEnrollment() {
    setBusy(true); setNotice("");
    const { data, error } = await supabase.auth.mfa.enroll({ factorType:"totp", friendlyName:factorName.trim() || "LIORVEN Authenticator" });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEnrollment(data); setFactorId(data.id); setNotice("امسح رمز QR باستخدام تطبيق مصادقة، ثم أدخل الرمز المكوّن من 6 أرقام.");
  }
  async function verifyEnrollment() {
    if (!enrollment?.id || !code.trim()) return;
    setBusy(true); setNotice("");
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId:enrollment.id });
    if (challengeError) { setBusy(false); setNotice(challengeError.message); return; }
    const { error } = await supabase.auth.mfa.verify({ factorId:enrollment.id, challengeId:challenge.id, code:code.trim() });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEnrollment(null); setCode(""); setNotice("تم تفعيل عامل المصادقة لهذا الحساب."); await refresh();
  }
  async function verifyExisting(factor) {
    setBusy(true); setNotice("");
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId:factor.id });
    if (challengeError) { setBusy(false); setNotice(challengeError.message); return; }
    setFactorId(factor.id); setChallengeId(challenge.id); setNotice("أدخل رمز المصادقة الحالي لإكمال التحقق."); setBusy(false);
  }
  async function submitExistingCode() {
    if (!factorId || !challengeId || !code.trim()) return;
    setBusy(true); const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code:code.trim() }); setBusy(false);
    setNotice(error ? error.message : "تم التحقق بنجاح."); setCode(""); setChallengeId(""); await refresh();
  }
  async function removeFactor(id) {
    if (!window.confirm("هل تريد إلغاء عامل المصادقة هذا؟ ستقل حماية الحساب بعد الإلغاء.")) return;
    setBusy(true); const { error } = await supabase.auth.mfa.unenroll({ factorId:id }); setBusy(false);
    setNotice(error ? error.message : "تم إلغاء عامل المصادقة."); await refresh();
  }
  async function signOutOtherSessions() {
    if (!window.confirm("سيتم إنهاء الجلسات الأخرى لهذا الحساب، مع إبقاء هذه الجلسة. هل تريد المتابعة؟")) return;
    setBusy(true); const { error } = await supabase.auth.signOut({ scope:"others" }); setBusy(false);
    setNotice(error ? error.message : "تم إرسال طلب إنهاء الجلسات الأخرى.");
    if (!error) await refresh();
  }
  const activeFactors = factors.filter(f => f.status === "verified");
  const formatSessionDate = value => value ? new Date(value).toLocaleString() : "غير متاح";
  return <div className="security-page">
    <GuardianConsent supabase={supabase} user={user} isOwner={isOwner}/>
    <div className="page-heading"><div><div className="eyebrow">حماية الحساب</div><h1>الأمان والجلسات</h1><p>إدارة المصادقة متعددة العوامل والتحكم في الجلسات المرتبطة بحسابك.</p></div><span className={`connection-pill ${supabase ? "ready" : "pending"}`}>{supabase ? "اتصال Supabase مضبوط" : "غير متصل"}</span></div>
    {notice && <div className="notice" role="status"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>رسالة الأمان</b><p>{notice}</p></div></div>}
    <div className="panel"><div className="panel-head"><div><h2>المصادقة متعددة العوامل (MFA)</h2><p>استخدم تطبيق مصادقة لإنشاء رمز مؤقت عند تسجيل الدخول.</p></div><ShieldCheck color="#159c8b"/></div>
      {isOwner&&!activeFactors.length&&<div className="security-mfa-warning"><ShieldCheck size={18}/><span>حساب مالك المنصة لم يسجل عامل MFA بعد. فعّل تطبيق المصادقة وأكمل التحقق قبل فتح LIORVEN للجمهور.</span></div>}
      <div className="account-status-grid"><div><small>الحساب</small><b>{user?.email || "غير معروف"}</b></div><div><small>مستوى الجلسة الحالي</small><b>{aal?.currentLevel || "غير متاح"}</b></div><div><small>مستوى الجلسة المطلوب</small><b>{aal?.nextLevel || "غير محدد"}</b></div></div>
      {loading ? <p className="security-muted">جارٍ تحميل عوامل المصادقة...</p> : activeFactors.length ? <div className="security-factor-list">{activeFactors.map(f=><div className="security-factor" key={f.id}><div><b>{f.friendly_name || "تطبيق مصادقة"}</b><small>عامل موثّق · {f.factor_type}</small></div><button className="btn secondary small" disabled={busy} onClick={()=>verifyExisting(f)}>اختبار الرمز</button><button className="btn secondary small" disabled={busy} onClick={()=>removeFactor(f.id)}>إلغاء</button></div>)}</div> : <div className="security-muted">لا يوجد عامل MFA موثّق لهذا الحساب حتى الآن.</div>}
      {!enrollment && <div className="security-enroll"><label>اسم الجهاز أو تطبيق المصادقة<input value={factorName} onChange={e=>setFactorName(e.target.value)} placeholder="مثال: هاتفي"/></label><button className="btn primary" disabled={!supabase || busy} onClick={beginEnrollment}>{busy ? "جارٍ التنفيذ..." : "إعداد المصادقة الثنائية"}</button></div>}
      {enrollment && <div className="security-enrollment"><h3>إكمال إعداد المصادقة</h3>{enrollment.totp?.qr_code && <div className="security-qr"><img src={enrollment.totp.qr_code} alt="رمز QR لإعداد المصادقة"/></div>}<p>إذا لم يعمل رمز QR، استخدم المفتاح السري في تطبيق المصادقة مع الاحتفاظ به في مكان آمن.</p><code>{enrollment.totp?.secret}</code><label>رمز التحقق<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000"/></label><button className="btn primary" disabled={busy || code.length !== 6} onClick={verifyEnrollment}>تأكيد وتفعيل</button><button className="btn secondary" onClick={()=>{setEnrollment(null);setCode("");}}>إلغاء الإعداد</button></div>}
      {challengeId && <div className="security-enrollment"><label>رمز المصادقة الحالي<input inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/></label><button className="btn primary" disabled={busy || code.length !== 6} onClick={submitExistingCode}>تحقق</button></div>}
    </div>
    <div className="panel"><div className="panel-head"><div><h2>الجلسات والأجهزة</h2><p>الجلسات النشطة المرتبطة بحسابك، مع تمييز الجلسة الحالية.</p></div><LockKeyhole color="#159c8b"/></div>
      {sessionsError ? <p className="security-muted">{sessionsError}</p> : sessions.length ? <div className="security-factor-list">{sessions.map(session=><div className="security-session-row" key={session.session_id}><div><b>{session.device_label || "جهاز غير معروف"}</b><small>بدأت: {formatSessionDate(session.created_at)} · آخر نشاط: {formatSessionDate(session.last_refreshed_at)} · تنتهي: {formatSessionDate(session.expires_at)}</small></div><span className={`connection-pill ${session.is_current ? "ready" : "pending"}`}>{session.is_current ? "الجلسة الحالية" : "جلسة أخرى"} · {session.assurance_level || "AAL غير معروف"}</span></div>)}</div> : <p className="security-muted">لا توجد جلسات نشطة أخرى مسجلة لهذا الحساب.</p>}
      <button className="btn secondary" disabled={!supabase || busy} onClick={signOutOtherSessions}>تسجيل الخروج من الأجهزة الأخرى</button><p className="security-muted">تعرض القائمة وصف الجهاز/المتصفح الذي سجله Auth وتوقيتات الجلسة فقط؛ لا تعرض عنوان IP ولا تتيح إنهاء جلسة منفردة.</p></div>
    <div className="panel account-rules"><h2>ملاحظات مهمة</h2><ul><li>إضافة MFA هنا اختيارية حاليًا وليست مفروضة على جميع المستخدمين.</li><li>فرض MFA على الأدوار الحساسة يحتاج سياسة Auth خادمية واختبارًا على المشروع الفعلي.</li><li>لا تحفظ رمز QR أو المفتاح السري في سجلات أو ملفات عامة، ولا تشاركه مع أي شخص.</li><li>لا يمكن اعتبار إخفاء عناصر الواجهة بديلًا عن التحقق من الصلاحيات على الخادم.</li></ul></div>
  </div>;
}

function isInvitationEntry() {
  try {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
    return Boolean(params.get("invite") || params.get("invitation") || params.get("ref") || params.get("type") === "invite" || hashParams.get("type") === "invite");
  } catch { return false; }
}

function InvitationWelcome({ onContinue }) {
  const [seconds, setSeconds] = useState(10);
  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, 10 - Math.floor((Date.now() - startedAt) / 1000));
      setSeconds(remaining);
      if (remaining <= 0) { window.clearInterval(interval); onContinue(); }
    }, 200);
    return () => window.clearInterval(interval);
  }, [onContinue]);
  return <main className="invitation-welcome" dir="rtl" aria-label="شاشة الترحيب في LIORVEN">
    <div className="welcome-orbit welcome-orbit-one"/><div className="welcome-orbit welcome-orbit-two"/>
    <section className="welcome-content">
      <div className="welcome-brand-symbol"><img src="/icons/liorven.svg" alt="شعار LIORVEN"/></div>
      <p className="welcome-kicker">SPORTS MANAGEMENT & NETWORK</p>
      <h1>مرحبًا بك</h1>
      <div className="welcome-wordmark">LIORVEN</div>
      <div className="welcome-rule"/>
      <h2>منصة تجمع الرياضة وأهلها</h2>
      <p className="welcome-description">مساحة واحدة للاعبين والمدربين والأكاديميات والأندية والمختصين؛ للتواصل والتطور وصناعة فرص جديدة.</p>
      <div className="welcome-pill"><span/> أهلًا بك في عائلة LIORVEN</div>
      <div className="welcome-countdown" role="timer" aria-live="off" aria-label={`الوقت المتبقي ${new Intl.NumberFormat("ar-EG").format(seconds)} ثوانٍ`}>{new Intl.NumberFormat("ar-EG").format(seconds)}</div>
      <div className="welcome-progress"><i style={{ width: `${(10 - seconds) * 10}%` }}/></div>
      <button type="button" className="welcome-skip" onClick={onContinue}>تخطي والدخول الآن</button>
    </section>
    <footer className="welcome-footer">LIORVEN · SPORTS MANAGEMENT</footer>
  </main>;
}

function AuthGate() {
  const [session, setSession] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [showInvitationWelcome, setShowInvitationWelcome] = useState(() => {
    if (!isInvitationEntry()) return false;
    try {
      if (sessionStorage.getItem("liorven-invitation-welcome-seen") === "1") return false;
      sessionStorage.setItem("liorven-invitation-welcome-seen", "1");
    } catch { /* Continue with the welcome screen when session storage is unavailable. */ }
    return true;
  });
  const continueFromWelcome = useCallback(() => setShowInvitationWelcome(false), []);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => { setSession(nextSession); if (event === "PASSWORD_RECOVERY") setRecoveryMode(true); });
    return () => listener.subscription.unsubscribe();
  }, []);
  const authValue = useMemo(() => ({ user: session?.user || null, signOut: () => supabase?.auth.signOut(), supabase }), [session]);
  if (showInvitationWelcome) return <InvitationWelcome onContinue={continueFromWelcome}/>;
  if (!supabase) return demoMode ? <AuthContext.Provider value={{ user: { email: "وضع تجريبي محلي" }, signOut: () => setDemoMode(false) }}><DashboardApp/></AuthContext.Provider> : <AuthScreen configured={false} onDemo={() => setDemoMode(true)}/>;
  if (loading) return <div className="auth-screen"><div className="auth-card"><div className="brand-mark">L</div><h1>LIORVEN</h1><p>جارٍ التحقق من جلسة الدخول...</p></div></div>;
  if (recoveryMode && session) return <PasswordUpdateScreen onComplete={() => setRecoveryMode(false)}/>;
  if (!session) return <AuthScreen configured={true}/>;
  return <AuthContext.Provider value={authValue}><WorkspaceGate user={session.user}/></AuthContext.Provider>;
}


function StandaloneSupportProfessionalPortal({user}) {
  return <div className="support-standalone" dir="rtl"><header className="topbar"><div className="breadcrumb">LIORVEN <span>/</span> بوابة المختص</div><div className="top-actions"><div className="admin-chip"><div className="avatar">م</div><div><b>{user?.email||"حساب المختص"}</b><small>صفحة مهنية مرتبطة</small></div></div></div></header><main className="main"><div className="content"><SupportProfessionalReplyInbox/><UniversalMediaUpload user={user}/><SupportPromotionCenter user={user}/></div></main></div>;
}

function SupportProfessionalReplyInbox(){
  const [access,setAccess]=useState([]),[items,setItems]=useState([]),[drafts,setDrafts]=useState({}),[loading,setLoading]=useState(false),[notice,setNotice]=useState("");
  async function refresh(){if(!supabase)return;setLoading(true);const [a,q]=await Promise.all([supabase.rpc("get_my_support_response_access"),supabase.rpc("get_my_private_support_inquiries")]);setAccess(!a.error&&Array.isArray(a.data)?a.data:[]);setItems(!q.error&&Array.isArray(q.data)?q.data:[]);setNotice(q.error?(q.error.message.includes("response_delegation_required")?"صلاحية الرد غير مفعّلة لحسابك. يمكنك امتلاك صفحة مهنية معتمدة دون صلاحية الاطلاع أو الرد.":"تعذر تحميل الطلبات المفوضة: "+q.error.message):"تظهر هنا الطلبات المسندة إليك فقط.");setLoading(false);}
  useEffect(()=>{refresh();},[]);
  async function respond(id){const response=(drafts[id]||"").trim();if(response.length<10){setNotice("اكتب ردًا مهنيًا لا يقل عن 10 أحرف.");return;}setLoading(true);const {error}=await supabase.rpc("respond_to_private_support_inquiry",{p_inquiry_id:id,p_response:response});setLoading(false);setNotice(error?"تعذر إرسال الرد: "+error.message:"تم إرسال الرد وتسجيله.");if(!error){setDrafts(x=>({...x,[id]:""}));await refresh();}}
  return <><PublicSupportBoard networkType="mental_health" canRespond={access.some(p=>p.network_type==="mental_health"&&p.can_respond)}/><PublicSupportBoard networkType="behavioral" canRespond={access.some(p=>p.network_type==="behavioral"&&p.can_respond)}/><section className="panel"><div className="panel-head"><div><h2>الطلبات السرية المسندة إليك</h2><p>لا تظهر لك إلا الطلبات التي أسندتها إدارة LIORVEN إلى ملفك المهني.</p></div><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button></div>{notice&&<div className="notice" role="status">{notice}</div>}{access.map(p=><small key={p.profile_id}>{p.full_name} · {p.network_type==="behavioral"?"تعديل السلوك":"الصحة النفسية"} · {p.can_respond?"صلاحية الرد مفعّلة":"صلاحية الرد غير مفعّلة"}</small>)}{items.map(q=><article className="support-inquiry" key={q.id}><b>{q.subject}</b><small>{q.network_type==="behavioral"?"تعديل السلوك":"الصحة النفسية"} · {new Date(q.created_at).toLocaleString("ar-EG")}</small><p>{q.message}</p>{q.professional_response?<div className="physio-response"><b>ردك المسجل</b><p>{q.professional_response}</p></div>:q.status!=="closed"?<><textarea rows="4" maxLength="5000" value={drafts[q.id]||""} onChange={e=>setDrafts(x=>({...x,[q.id]:e.target.value}))} placeholder="اكتب ردك المهني..."/><button className="btn primary" disabled={loading} onClick={()=>respond(q.id)}>إرسال الرد</button></>:<small>الطلب مغلق.</small>}</article>)}{!loading&&!items.length&&<div className="empty-state">لا توجد طلبات مسندة إليك حاليًا.</div>}</section></>;
}


function PlayerOpportunitiesCenter({ user, organizationId, role }) {
  const [items,setItems] = useState([]);
  const [player,setPlayer] = useState(null);
  const [playerRegistration,setPlayerRegistration] = useState(null);
  const [myApplications,setMyApplications] = useState([]);
  const [orgApplications,setOrgApplications] = useState([]);
  const [reviewQueue,setReviewQueue] = useState([]);
  const [reviewReasons,setReviewReasons] = useState({});
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [form,setForm] = useState({title:"",description:"",opportunity_type:"trial",city:"",min_age:"",max_age:"",positions:"",required_level:"",closes_at:""});
  const [applicationMessage,setApplicationMessage] = useState("");
  const canManage = Boolean(organizationId) && ["platform_owner","org_admin"].includes(role);
  const isOwner = role === "platform_owner";
  const statusLabel={draft:"مسودة",pending_review:"بانتظار المراجعة",published:"منشورة",paused:"متوقفة",closed:"مغلقة",rejected:"مرفوضة"};
  const aiLabel={pending:"لم تبدأ المراجعة الآلية",approved:"اجتازت المراجعة الآلية",rejected:"مرفوضة آليًا",failed:"تعذرت المراجعة الآلية"};
  const applicationStatusLabel={submitted:"مُرسل",under_review:"قيد المراجعة",shortlisted:"قائمة مختصرة",contacted:"تم التواصل",accepted:"مقبول",rejected:"مرفوض",withdrawn:"منسحب"};
  const typeLabel={club_join:"انضمام إلى نادٍ",academy_join:"انضمام إلى أكاديمية",trial:"اختبارات وتجارب",player_search:"البحث عن لاعب"};
  const ageLabel=o=>o.min_age||o.max_age?(o.min_age||"—")+" إلى "+(o.max_age||"—")+" سنة":"كل الأعمار";

  async function load() {
    if (!supabase || !user?.id) { setLoading(false); return; }
    setLoading(true);
    const [opResult,playerResult,recordResult,profileResult,queueResult] = await Promise.all([
      supabase.from("player_opportunities").select("id,organization_id,created_by,opportunity_type,title,description,city,min_age,max_age,positions,required_level,status,ai_moderation_status,ai_moderation_reason,closes_at,created_at").order("created_at",{ascending:false}).limit(100),
      supabase.from("players").select("id,full_name,birth_date,primary_position,secondary_position,nationality,status").eq("user_id",user.id).eq("status","active").limit(1),
      supabase.from("player_records").select("date_of_birth,playing_position,nationality,registration_status,verified_at").eq("user_id",user.id).maybeSingle(),
      supabase.from("profiles").select("display_name").eq("id",user.id).maybeSingle(),
      isOwner ? supabase.rpc("get_pending_player_opportunities") : Promise.resolve({data:[],error:null})
    ]);
    if (opResult.error) setNotice("تعذر تحميل الفرص: "+opResult.error.message);
    else { setItems(opResult.data||[]); setNotice(""); }
    if (isOwner) {
      if (queueResult.error) setNotice("تعذر تحميل قائمة مراجعة الفرص: "+queueResult.error.message);
      else setReviewQueue(queueResult.data||[]);
    } else setReviewQueue([]);
    const rosterPlayer = !playerResult.error ? (playerResult.data||[])[0]||null : null;
    const record = !recordResult.error ? recordResult.data : null;
    setPlayerRegistration(record);
    const approvedRecord = record?.registration_status === "approved" && Boolean(record?.verified_at);
    setPlayer(approvedRecord ? (rosterPlayer || {
      id:null,full_name:profileResult.data?.display_name||"لاعب LIORVEN",
      birth_date:record.date_of_birth,primary_position:record.playing_position,
      secondary_position:"",nationality:record.nationality,status:"active"
    }) : null);
    const [mine,orgApps] = await Promise.all([
      supabase.from("player_opportunity_applications").select("id,opportunity_id,status,created_at").eq("player_user_id",user.id).order("created_at",{ascending:false}).limit(100),
      canManage && organizationId
        ? supabase.from("player_opportunity_applications").select("id,opportunity_id,player_id,status,message,player_name_snapshot,player_age_snapshot,player_position_snapshot,player_nationality_snapshot,created_at").in("opportunity_id",(opResult.data||[]).filter(x=>x.organization_id===organizationId).map(x=>x.id)).order("created_at",{ascending:false}).limit(200)
        : Promise.resolve({data:[],error:null})
    ]);
    setMyApplications(mine.data||[]);
    setOrgApplications(orgApps.data||[]);
    setLoading(false);
  }

  useEffect(()=>{ load(); },[user?.id,organizationId,role]);

  async function submitOpportunity(e) {
    e.preventDefault();
    if (!canManage || !organizationId) return;
    if (!form.title.trim() || form.title.trim().length<5) { setNotice("اكتب عنوانًا واضحًا للفرصة (5 أحرف على الأقل)."); return; }
    if (form.min_age && form.max_age && Number(form.min_age)>Number(form.max_age)) { setNotice("الحد الأدنى للعمر أكبر من الحد الأقصى."); return; }
    setBusy(true); setNotice("");
    const payload={
      organization_id:organizationId,created_by:user.id,
      opportunity_type:form.opportunity_type,title:form.title.trim(),description:form.description.trim(),
      city:form.city.trim()||null,min_age:form.min_age?Number(form.min_age):null,
      max_age:form.max_age?Number(form.max_age):null,
      positions:form.positions.split(/[،,]/).map(x=>x.trim()).filter(Boolean).slice(0,8),
      required_level:form.required_level.trim()||null,
      status:"draft",
      closes_at:form.closes_at?new Date(form.closes_at+"T23:59:59").toISOString():null
    };
    const created=await supabase.from("player_opportunities").insert(payload).select("id").single();
    if(created.error){setBusy(false);setNotice("تعذر حفظ المسودة: "+created.error.message);return;}
    const submitted=await supabase.from("player_opportunities").update({status:"pending_review"}).eq("id",created.data.id);
    setBusy(false);
    if(submitted.error){setNotice("تم حفظ الفرصة كمسودة، لكن تعذر إرسالها للمراجعة: "+submitted.error.message);await load();return;}
    setForm({title:"",description:"",opportunity_type:"trial",city:"",min_age:"",max_age:"",positions:"",required_level:"",closes_at:""});
    setNotice("تم إرسال الفرصة إلى قائمة المراجعة. لن تظهر للاعبين قبل اجتياز المراجعة الآلية واعتماد مالك LIORVEN.");
    await load();
  }

  async function reviewPublication(opportunityId,decision) {
    const reason=(reviewReasons[opportunityId]||"").trim();
    if(reason.length<5){setNotice("اكتب سببًا واضحًا للمراجعة لا يقل عن 5 أحرف.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("review_player_opportunity_publication",{
      p_opportunity_id:opportunityId,p_decision:decision,p_reason:reason
    });
    setBusy(false);
    if(error){setNotice("تعذر تنفيذ قرار النشر: "+error.message);return;}
    setReviewReasons(current=>({...current,[opportunityId]:""}));
    setNotice(decision==="approve"?"تم اعتماد النشر وأصبحت الفرصة منشورة.":"تم رفض الفرصة مع تسجيل السبب.");
    await load();
  }

  async function apply(opportunity) {
    if(!player){setNotice("يلزم وجود ملف لاعب نشط وتاريخ ميلاد مكتمل للتقديم.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("submit_player_opportunity_application",{
      p_opportunity_id:opportunity.id,p_player_id:player.id||null,p_message:applicationMessage.trim()
    });
    setBusy(false);
    if(error){setNotice(error.message.includes("duplicate")?"سبق لك التقديم لهذه الفرصة.":"تعذر إرسال طلب الاهتمام: "+error.message);return;}
    setApplicationMessage("");
    setNotice("تم إرسال طلب الاهتمام، وستصلك حالة الطلب في الإشعارات.");
    await load();
  }

  async function reviewApplication(applicationId,status) {
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("review_player_opportunity_application",{
      p_application_id:applicationId,p_status:status,p_review_note:null
    });
    setBusy(false);
    if(error){setNotice("تعذر تحديث الطلب: "+error.message);return;}
    setNotice("تم تحديث حالة الطلب وإشعار اللاعب.");
    await load();
  }

  return <div className="section-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PLAYER OPPORTUNITIES</div><h1>فرص اللاعبين والاختبارات</h1><p>فرص الانضمام للأندية والأكاديميات، الاختبارات، وطلبات البحث عن لاعبين بمراكز محددة.</p></div><button className="btn secondary" onClick={load} disabled={loading||busy}>تحديث</button></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {isOwner&&<section className="panel">
      <div className="panel-head"><div><h2>مراجعة نشر الفرص</h2><p>لا يمكن اعتماد النشر إلا بعد تسجيل موافقة المراجعة الآلية من الخدمة الموثوقة.</p></div><span className="security-muted">{reviewQueue.length} طلبات معلقة</span></div>
      {reviewQueue.length===0?<div className="empty-state">لا توجد فرص بانتظار المراجعة حاليًا.</div>:<div className="cards-grid">{reviewQueue.map(o=><article className="panel" key={o.opportunity_id}>
        <div className="eyebrow">{typeLabel[o.opportunity_type]||"فرصة كروية"} · {o.organization_name||"مؤسسة غير معروفة"}</div>
        <h3>{o.title}</h3><p>{o.description||"لا توجد تفاصيل إضافية."}</p>
        <div className="security-muted">المدينة: {o.city||"غير محددة"} · العمر: {ageLabel(o)} · المراكز: {o.positions?.length?o.positions.join("، "):"مختلف المراكز"} · المستوى: {o.required_level||"غير محدد"}</div>
        <p><b>حالة المراجعة الآلية:</b> {aiLabel[o.ai_moderation_status]||o.ai_moderation_status}</p>
        {o.ai_moderation_reason&&<p className="security-muted">سبب المراجعة الآلية: {o.ai_moderation_reason}</p>}
        {o.ai_moderation_status==="approved"?<><label>سبب قرار المالك (5–500 حرف)</label><textarea rows="2" maxLength="500" value={reviewReasons[o.opportunity_id]||""} onChange={e=>setReviewReasons(x=>({...x,[o.opportunity_id]:e.target.value}))} placeholder="اكتب سبب اعتماد النشر أو رفضه"/><div className="opportunity-apply"><button className="btn primary" disabled={busy} onClick={()=>reviewPublication(o.opportunity_id,"approve")}>اعتماد النشر</button><button className="btn danger" disabled={busy} onClick={()=>reviewPublication(o.opportunity_id,"reject")}>رفض الفرصة</button></div></>:<div className="notice">النشر مقفول حتى تنتهي خدمة المراجعة الآلية وتسجل نتيجة معتمدة.</div>}
      </article>)}</div>}
    </section>}
    {canManage&&<form className="panel" onSubmit={submitOpportunity}>
      <h3>إرسال فرصة جديدة للمراجعة</h3>
      <p className="security-muted">تُحفظ الفرصة أولًا كمسودة ثم تُرسل للمراجعة. لا تُنشر مباشرة ولا تظهر للاعبين قبل استكمال الاعتماد.</p>
      <div className="form-grid">
        <div><label>نوع الفرصة</label><select value={form.opportunity_type} onChange={e=>setForm({...form,opportunity_type:e.target.value})}><option value="club_join">انضمام إلى نادٍ</option><option value="academy_join">انضمام إلى أكاديمية</option><option value="trial">اختبارات وتجارب</option><option value="player_search">البحث عن لاعب</option></select></div>
        <div><label>عنوان الفرصة</label><input required minLength="5" maxLength="160" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="مثال: اختبارات مواليد 2012"/></div>
        <div><label>المدينة</label><input maxLength="100" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></div>
        <div><label>المستوى المطلوب</label><input maxLength="100" value={form.required_level} onChange={e=>setForm({...form,required_level:e.target.value})} placeholder="مثال: ناشئ / متقدم"/></div>
        <div><label>أقل عمر</label><input type="number" min="5" max="60" value={form.min_age} onChange={e=>setForm({...form,min_age:e.target.value})}/></div>
        <div><label>أكبر عمر</label><input type="number" min="5" max="60" value={form.max_age} onChange={e=>setForm({...form,max_age:e.target.value})}/></div>
        <div><label>مراكز اللعب المطلوبة</label><input maxLength="200" value={form.positions} onChange={e=>setForm({...form,positions:e.target.value})} placeholder="حارس، قلب دفاع، مهاجم"/></div>
        <div><label>آخر موعد للتقديم</label><input type="date" value={form.closes_at} onChange={e=>setForm({...form,closes_at:e.target.value})}/></div>
      </div>
      <label>تفاصيل الفرصة</label><textarea rows="3" maxLength="5000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
      <button className="btn primary" type="submit" disabled={busy}>{busy?"جارٍ الإرسال...":"إرسال للمراجعة"}</button>
    </form>}
    {player&&<div className="panel"><h3>ملف اللاعب</h3><p>{player.full_name} · {player.primary_position||"المركز غير محدد"}{player.secondary_position?" / "+player.secondary_position:""}</p><small>طلباتك السابقة: {myApplications.length}</small></div>}
    {!player&&playerRegistration&&<div className="notice">التقديم على الفرص متاح بعد اعتماد ملف اللاعب والتحقق من الهوية. حالة ملفك الحالية: {playerRegistration.registration_status==="rejected"?"يحتاج إلى تعديل":playerRegistration.registration_status==="under_review"||playerRegistration.registration_status==="submitted"?"قيد المراجعة":"غير معتمد بعد"}.</div>}
    {loading?<div className="panel">جارٍ تحميل الفرص...</div>:items.filter(o=>o.status==="published"||o.organization_id===organizationId).length===0?<div className="empty-state">لا توجد فرص منشورة حاليًا.</div>:
      <div className="cards-grid">{items.filter(o=>o.status==="published"||o.organization_id===organizationId).map(o=>{
        const myApp=myApplications.find(a=>a.opportunity_id===o.id);
        const applications=orgApplications.filter(a=>a.opportunity_id===o.id);
        return <article className="panel" key={o.id}>
          <div className="eyebrow">{typeLabel[o.opportunity_type]||"فرصة كروية"} · {o.city||"الموقع غير محدد"}</div>
          <h3>{o.title}</h3><p>{o.description||"لا توجد تفاصيل إضافية."}</p>
          <div className="security-muted">العمر: {ageLabel(o)} · المراكز: {o.positions?.length?o.positions.join("، "):"مختلف المراكز"} · المستوى: {o.required_level||"غير محدد"}</div>
          <p><b>الحالة:</b> {statusLabel[o.status]||o.status}{o.status==="pending_review"?" · "+(aiLabel[o.ai_moderation_status]||"بانتظار المراجعة الآلية"):""}</p>
          {o.ai_moderation_reason&&o.status!=="published"&&<p className="security-muted">ملاحظة المراجعة: {o.ai_moderation_reason}</p>}
          {o.closes_at&&<small>آخر موعد: {new Date(o.closes_at).toLocaleDateString("ar-EG")}</small>}
          {myApp?<p className="notice">حالة طلبك: {applicationStatusLabel[myApp.status]||myApp.status}</p>:player&&o.status==="published"&&<div className="opportunity-apply"><textarea rows="2" maxLength="1500" value={applicationMessage} onChange={e=>setApplicationMessage(e.target.value)} placeholder="رسالة اهتمام اختيارية"/><button className="btn primary" disabled={busy} onClick={()=>apply(o)}>إرسال طلب اهتمام</button></div>}
          {canManage&&o.organization_id===organizationId&&<div className="opportunity-applications"><h4>طلبات الاهتمام ({applications.length})</h4>{applications.map(a=><div className="application-row" key={a.id}><div><b>{a.player_name_snapshot||"لاعب متقدم"}</b><small> · {a.player_age_snapshot??"—"} سنة · {a.player_position_snapshot||"المركز غير محدد"}</small>{a.player_nationality_snapshot&&<small> · {a.player_nationality_snapshot}</small>}<p>{a.message||"بدون رسالة"}</p></div><span>{applicationStatusLabel[a.status]||a.status}</span>{a.status==="submitted"&&<button className="btn secondary small" disabled={busy} onClick={()=>reviewApplication(a.id,"under_review")}>بدء المراجعة</button>}{["submitted","under_review"].includes(a.status)&&<button className="btn secondary small" disabled={busy} onClick={()=>reviewApplication(a.id,"shortlisted")}>قائمة مختصرة</button>}{a.status==="shortlisted"&&<button className="btn secondary small" disabled={busy} onClick={()=>reviewApplication(a.id,"contacted")}>تم التواصل</button>}{["shortlisted","contacted"].includes(a.status)&&<><button className="btn secondary small" disabled={busy} onClick={()=>reviewApplication(a.id,"accepted")}>قبول</button><button className="btn secondary small" disabled={busy} onClick={()=>reviewApplication(a.id,"rejected")}>رفض</button></>}</div>)}</div>}
        </article>;
      })}</div>}
  </div>;
}

function LiorvenInvitationsCenter({user,role}) {
  const [token,setToken]=useState("");
  const [platformToken,setPlatformToken]=useState("");
  const [count,setCount]=useState(0);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState("");
  const [copied,setCopied]=useState(false);
  const personalLink=token?window.location.origin+"/?ref="+encodeURIComponent(token):"";
  const platformLink=platformToken?window.location.origin+"/?ref="+encodeURIComponent(platformToken):"";
  async function load() {
    if(!user?.id||!supabase){setLoading(false);return;}
    setLoading(true);setNotice("");
    const [personal,attributions,global]=await Promise.all([
      supabase.rpc("get_or_create_liorven_invite_link",{p_platform_default:false}),
      supabase.from("liorven_invite_attributions").select("id").eq("referred_by_user_id",user.id),
      role==="platform_owner"?supabase.rpc("get_or_create_liorven_invite_link",{p_platform_default:true}):Promise.resolve({data:null,error:null})
    ]);
    if(personal.error)setNotice("تعذر إنشاء رابط الدعوة الشخصي: "+personal.error.message);
    else setToken(personal.data||"");
    setCount(attributions.error?0:(attributions.data||[]).length);
    if(role==="platform_owner"&&!global.error){
      setPlatformToken(global.data||"");
      if(global.data){
        const link=await supabase.from("liorven_invite_links").select("id").eq("token",global.data).maybeSingle();
        if(!link.error&&link.data){
          const stats=await supabase.from("liorven_invite_attributions").select("id").eq("invite_link_id",link.data.id);
          setPlatformCount(stats.error?0:(stats.data||[]).length);
        }
      }
    }
    setLoading(false);
  }
  useEffect(()=>{load();},[user?.id,role]);
  async function copy(text) {
    if(!text)return;
    try{await navigator.clipboard.writeText(text);setCopied(true);setNotice("تم نسخ رابط الدعوة.");}
    catch{setNotice("تعذر النسخ التلقائي. حدّد الرابط وانسخه يدويًا.");}
  }
  function share(channel,text) {
    const message="انضم إلى LIORVEN، منصة إدارة وتطوير كرة القدم. "+text;
    const url=channel==="whatsapp"?"https://wa.me/?text="+encodeURIComponent(message)
      :channel==="facebook"?"https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(text)
      :channel==="telegram"?"https://t.me/share/url?url="+encodeURIComponent(text)+"&text="+encodeURIComponent("انضم إلى LIORVEN")
      :channel==="email"?"mailto:?subject="+encodeURIComponent("دعوة للانضمام إلى LIORVEN")+"&body="+encodeURIComponent(message)
      :channel==="messenger"?"https://www.messenger.com/"
      :"https://www.instagram.com/";
    if(channel==="messenger"||channel==="instagram")copy(text);
    window.open(url,"_blank","noopener,noreferrer");
  }
  return <div className="section-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN UNIVERSAL INVITATION</div><h1>دعوة الأصدقاء إلى LIORVEN</h1><p>شارك رابطك الشخصي وتابع عدد الحسابات الجديدة التي سجلت من خلاله.</p></div><button className="btn secondary" onClick={load} disabled={loading}>تحديث</button></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {loading?<div className="panel">جارٍ تجهيز روابط الدعوة...</div>:<div className="panel">
      <h3>رابط الدعوة الشخصي</h3>
      <p>هذا الرابط مرتبط بحسابك، وتُسجل من خلاله التسجيلات الجديدة دون كشف بيانات المدعوين.</p>
      <div className="invite-link-row"><input readOnly value={personalLink} aria-label="رابط الدعوة الشخصي"/><button className="btn primary" onClick={()=>copy(personalLink)}>نسخ الرابط</button></div>
      <div className="stats-grid"><div className="stat-card"><div className="stat-top">التسجيلات المنسوبة لرابطك</div><div className="stat-value">{count}</div></div></div>
      <h4>مشاركة الرابط</h4>
      <div className="invite-share-actions">
        <button className="btn secondary" onClick={()=>share("whatsapp",personalLink)}>WhatsApp</button>
        <button className="btn secondary" onClick={()=>share("facebook",personalLink)}>Facebook</button>
        <button className="btn secondary" onClick={()=>share("telegram",personalLink)}>Telegram</button>
        <button className="btn secondary" onClick={()=>share("email",personalLink)}>البريد الإلكتروني</button>
        <button className="btn secondary" onClick={()=>share("messenger",personalLink)}>Messenger</button>
        <button className="btn secondary" onClick={()=>share("instagram",personalLink)}>Instagram</button>
      </div>
      <small className="security-muted">في Messenger وInstagram يتم نسخ الرابط أولًا، ثم تفتح المنصة لمشاركته يدويًا؛ لا نرسل رسائل تلقائية دون تكامل رسمي.</small>
    </div>}
    {role==="platform_owner"&&platformLink&&<div className="panel"><h3>الرابط العام للمنصة</h3><p>رابط دعوة عام باسم LIORVEN، غير منسوب إلى حساب لاعب بعينه.</p><div className="invite-link-row"><input readOnly value={platformLink}/><button className="btn primary" onClick={()=>copy(platformLink)}>نسخ الرابط العام</button></div><div className="stats-grid"><div className="stat-card"><div className="stat-top">التسجيلات عبر الرابط العام</div><div className="stat-value">{platformCount}</div></div></div></div>}
  </div>;
}


function PlayerProfileEntriesManager({user}) {
  const [items,setItems]=useState([]);
  const [profileVisibility,setProfileVisibility]=useState("private");
  const [type,setType]=useState("skill");
  const [title,setTitle]=useState("");
  const [level,setLevel]=useState("");
  const [year,setYear]=useState("");
  const [organization,setOrganization]=useState("");
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  async function load(){
    if(!user?.id||!supabase){setLoading(false);return;}
    setLoading(true);
    const [entries,profile]=await Promise.all([
      supabase.from("player_profile_entries").select("id,entry_type,title,level,year,organization,is_public,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100),
      supabase.from("profiles").select("profile_visibility").eq("id",user.id).maybeSingle()
    ]);
    if(entries.error)setNotice("تعذر تحميل المهارات والإنجازات: "+entries.error.message);
    else{setItems(entries.data||[]);setNotice("");}
    if(!profile.error)setProfileVisibility(profile.data?.profile_visibility||"private");
    setLoading(false);
  }
  useEffect(()=>{load();},[user?.id]);
  async function toggleProfileVisibility(nextPublic){
    setBusy(true);setNotice("");
    const {error}=await supabase.from("profiles").update({profile_visibility:nextPublic?"public":"private",updated_at:new Date().toISOString()}).eq("id",user.id);
    setBusy(false);
    if(error){setNotice("تعذر تحديث خصوصية جواز اللاعب: "+error.message);return;}
    setProfileVisibility(nextPublic?"public":"private");
    setNotice(nextPublic?"تم إتاحة جواز اللاعب العام. القاصر يحتاج أيضًا إلى موافقة ولي الأمر.":"تم جعل جواز اللاعب خاصًا.");
  }
  async function addEntry(e){
    e.preventDefault();
    if(title.trim().length<2){setNotice("اكتب عنوانًا صحيحًا.");return;}
    setBusy(true);setNotice("");
    const payload={user_id:user.id,entry_type:type,title:title.trim(),is_public:false,
      level:type==="skill"?(level.trim()||null):null,
      year:type==="achievement"?(year?Number(year):null):null,
      organization:type==="achievement"?(organization.trim()||null):null};
    const {error}=await supabase.from("player_profile_entries").insert(payload);
    setBusy(false);
    if(error){setNotice("تعذر حفظ العنصر: "+error.message);return;}
    setTitle("");setLevel("");setYear("");setOrganization("");
    setNotice("تم الحفظ كعنصر خاص. يمكنك مراجعة إعداد ظهوره قبل النشر.");
    await load();
  }
  async function togglePublic(item){
    setBusy(true);setNotice("");
    const {error}=await supabase.from("player_profile_entries")
      .update({is_public:!item.is_public,updated_at:new Date().toISOString()})
      .eq("id",item.id).eq("user_id",user.id);
    setBusy(false);
    if(error){setNotice("تعذر تحديث الخصوصية: "+error.message);return;}
    await load();
  }
  async function removeEntry(id){
    if(!window.confirm("حذف هذا العنصر نهائيًا؟"))return;
    setBusy(true);
    const {error}=await supabase.from("player_profile_entries").delete().eq("id",id).eq("user_id",user.id);
    setBusy(false);
    if(error){setNotice("تعذر حذف العنصر: "+error.message);return;}
    await load();
  }
  return <section className="panel player-profile-entries">
    <h3>مهارات اللاعب وإنجازاته</h3>
    <p className="security-muted">كل عنصر خاص افتراضيًا. لا يظهر في جواز اللاعب العام إلا إذا فعّلت نشره، مع استمرار تطبيق موافقة ولي الأمر للقاصر.</p>\n    <label className="entry-public-toggle"><input type="checkbox" checked={profileVisibility==="public"} disabled={busy} onChange={e=>toggleProfileVisibility(e.target.checked)}/> إتاحة جواز اللاعب العام</label><small className="security-muted">إذا كان اللاعب قاصرًا، فلن يظهر الجواز العام قبل موافقة ولي الأمر المصرح بها.</small>
    <form onSubmit={addEntry} className="profile-entry-form">
      <label>نوع العنصر<select value={type} onChange={e=>setType(e.target.value)}><option value="skill">مهارة</option><option value="achievement">إنجاز</option></select></label>
      <label>العنوان<input value={title} onChange={e=>setTitle(e.target.value)} required minLength="2" maxLength="120" placeholder={type==="skill"?"مثال: دقة التمرير":"مثال: بطولة المنطقة"}/></label>
      {type==="skill"?<label>المستوى أو التقييم<input value={level} onChange={e=>setLevel(e.target.value)} maxLength="60" placeholder="مثال: متقدم"/></label>:<>
        <label>السنة<input type="number" min="1900" max={new Date().getFullYear()} value={year} onChange={e=>setYear(e.target.value)}/></label>
        <label>الجهة أو البطولة<input value={organization} onChange={e=>setOrganization(e.target.value)} maxLength="120"/></label>
      </>}
      <button className="btn primary" disabled={busy}>{busy?"جارٍ الحفظ...":"إضافة العنصر"}</button>
    </form>
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
    {loading?<p>جارٍ تحميل العناصر...</p>:items.length===0?<p className="security-muted">لم تضف مهارات أو إنجازات بعد.</p>:<div className="profile-entry-list">{items.map(item=><div className="profile-entry-row" key={item.id}>
      <div><b>{item.title}</b><small>{item.entry_type==="skill"?"مهارة":"إنجاز"}{item.level?" · "+item.level:""}{item.year?" · "+item.year:""}{item.organization?" · "+item.organization:""}</small></div>
      <label className="entry-public-toggle"><input type="checkbox" checked={item.is_public} disabled={busy} onChange={()=>togglePublic(item)}/> إظهار في الملف العام</label>
      <button type="button" className="btn secondary small" disabled={busy} onClick={()=>removeEntry(item.id)}>حذف</button>
    </div>)}</div>}
  </section>;
}

function WorkspaceGate({ user }) {
  const [membership, setMembership] = useState(null);
  const [socialEligible, setSocialEligible] = useState(false);
  const [physioProfile, setPhysioProfile] = useState(null);
  const [physioPlayers, setPhysioPlayers] = useState([]);
  const [supportProfiles, setSupportProfiles] = useState([]);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [busy, setBusy] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [sportFocus, setSportFocus] = useState("كرة القدم");
  const [organizationType, setOrganizationType] = useState("global_platform");
  const [notice, setNotice] = useState("");
  const [playerAccount, setPlayerAccount] = useState(false);

  async function loadMembership() {
    setLoadingWorkspace(true);
    const { data, error } = await supabase
      .from("organization_members")
      .select("organization_id, role, status, organizations(name)")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(100);
    if (error) setNotice("تعذر تحميل مساحة العمل: " + error.message);
    const rows = data || [];
    const activeMembership = rows.find(row => row.role === "platform_owner") || rows[0] || null;
    setMembership(activeMembership);
    const [playerRows,supportRows] = await Promise.all([supabase.rpc("get_my_physiotherapy_players"),supabase.rpc("get_my_support_promotion_profiles")]);
    setPhysioPlayers(!playerRows.error && Array.isArray(playerRows.data) ? playerRows.data : []);
    setSupportProfiles(!supportRows.error && Array.isArray(supportRows.data) ? supportRows.data : []);
    if (!activeMembership) {
      const physio = await supabase.from("platform_physiotherapist_profiles").select("id,full_name,specialty,verification_status,response_delegated").eq("user_id",user.id).maybeSingle();
      if (!physio.error && physio.data) setPhysioProfile(physio.data);
      const social = await supabase.rpc("can_use_social_profile", { p_user_id: user.id });
      setSocialEligible(!social.error && social.data === true);
    } else setSocialEligible(false);
    setLoadingWorkspace(false);
  }

  useEffect(() => {
    let alive = true;
    async function start() {
      const params = new URLSearchParams(window.location.search);
      const inviteToken = params.get("invite");
      const referralToken = params.get("ref");
      if (referralToken) {
        params.delete("ref");
        const cleanUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
        const referral = await supabase.rpc("record_liorven_invite_signup", { p_token: referralToken });
        if (!alive) return;
        if (!referral.error && referral.data === true) setNotice("تم تسجيل انضمامك عبر دعوة LIORVEN.");
      }
      if (inviteToken) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
        const { error } = await supabase.rpc("accept_organization_invitation", { p_token: inviteToken });
        if (!alive) return;
        setNotice(error ? "تعذر قبول الدعوة: " + error.message : "تم قبول الدعوة وربط حسابك بالمؤسسة.");
      }
      const { data, error } = await supabase
        .from("organization_members")
        .select("organization_id, role, status, organizations(name)")
        .eq("user_id", user.id)
        .eq("status", "active")
        .limit(100);
      if (!alive) return;
      if (error) setNotice("تعذر تحميل مساحة العمل: " + error.message);
      const rows = data || [];
      const activeMembership = rows.find(row => row.role === "platform_owner") || rows[0] || null;
      if (!activeMembership) {
        const player = await supabase.from("player_records").select("user_id").eq("user_id",user.id).maybeSingle();
        if (!alive) return;
        setPlayerAccount(!player.error || user.user_metadata?.account_type === "player");
      } else setPlayerAccount(false);
      setMembership(activeMembership);
      const [playerRows,supportRows] = await Promise.all([supabase.rpc("get_my_physiotherapy_players"),supabase.rpc("get_my_support_promotion_profiles")]);
      if (!alive) return;
      setPhysioPlayers(!playerRows.error && Array.isArray(playerRows.data) ? playerRows.data : []);
      setSupportProfiles(!supportRows.error && Array.isArray(supportRows.data) ? supportRows.data : []);
      if (!activeMembership) {
        const physio = await supabase.from("platform_physiotherapist_profiles").select("id,full_name,specialty,verification_status,response_delegated").eq("user_id",user.id).maybeSingle();
        if (!alive) return;
        if (!physio.error && physio.data) setPhysioProfile(physio.data);
        const social = await supabase.rpc("can_use_social_profile", { p_user_id: user.id });
        if (!alive) return;
        setSocialEligible(!social.error && social.data === true);
      } else { setSocialEligible(false); setPhysioProfile(null); }
      if (!alive) return;
      setLoadingWorkspace(false);
    }
    start();
    return () => { alive = false; };
  }, [user.id]);

  async function createWorkspace(event) {
    event.preventDefault();
    if (orgName.trim().length < 2) { setNotice("اكتب اسم المنصة بشكل صحيح."); return; }
    setBusy(true); setNotice("");
    const { error } = await supabase.rpc("create_organization_with_owner", {
      p_name: orgName.trim(), p_slug: null, p_sport_focus: sportFocus, p_organization_type: organizationType
    });
    setBusy(false);
    if (error) { setNotice("لم نتمكن من إنشاء مساحة العمل: " + error.message); return; }
    setNotice("تم إنشاء مساحة المنصة الرياضية العالمية وربط حسابك بدور المدير.");
    await loadMembership();
  }

  if (loadingWorkspace) return <div className="auth-screen" dir="rtl"><div className="auth-card"><div className="brand-mark">L</div><h1>LIORVEN</h1><p>جارٍ تحميل مساحة العمل والصلاحيات...</p></div></div>;
  if (membership?.role === "platform_owner") return <DashboardApp workspace={membership}/>;
  if (!membership && playerAccount) return <PlayerSelfRegistrationStart user={user}/>;
  if (physioPlayers.length && (!membership || ["player","guardian"].includes(membership.role))) return <PlayerPhysiotherapyPortal user={user} players={physioPlayers}/>;
  if (membership) return <DashboardApp workspace={membership}/>;
  if (physioProfile) return <PhysiotherapistPortal user={user} profile={physioProfile}/>;
  if (supportProfiles.length) return <StandaloneSupportProfessionalPortal user={user}/>;
  if (socialEligible) return <><GuardianConsent supabase={supabase} user={user}/><StandaloneSocialPortal user={user}/></>;

  return <div className="auth-screen" dir="rtl"><div className="auth-card workspace-card">
    <div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>إعداد مساحة العمل</small></div></div>
    <h1>أهلاً بيك في LIORVEN</h1>
    <p className="auth-sub">حسابك اتسجل بنجاح. جهّز مساحة LIORVEN باعتبارها منصة رياضية عالمية، أو افتح رابط دعوة صالحًا للانضمام إلى مؤسسة موجودة.</p>
    <form className="auth-form" onSubmit={createWorkspace}>
      <label>نوع المؤسسة<select value={organizationType} onChange={e=>setOrganizationType(e.target.value)}><option value="global_platform">منصة رياضية عالمية</option></select></label>
      <label>اسم المنصة<input value={orgName} onChange={e=>setOrgName(e.target.value)} placeholder="LIORVEN Global Sports Academy" required minLength={2}/></label>
      <label>النشاط الرياضي الأساسي<select value={sportFocus} onChange={e=>setSportFocus(e.target.value)}><option>كرة القدم</option><option>كرة السلة</option><option>كرة اليد</option><option>الكرة الطائرة</option><option>السباحة</option><option>التنس</option><option>ألعاب القوى</option><option>متعدد الرياضات</option></select></label>
      <button className="btn primary auth-submit" disabled={busy}>{busy ? "جارٍ إنشاء المؤسسة..." : "إنشاء مساحة العمل"}</button>
    </form>
    {notice && <p className="auth-notice" role="status">{notice}</p>}
    <p className="auth-foot">مساحة المنصة الرياضية العالمية هي الكيان الأساسي، وتنضم إليها الأكاديميات والأندية ككيانات مستقلة. سيتم تعيين دور المدير من الخادم تلقائيًا، ولا يمكن اختيار دور مالك المنصة من هذه الشاشة.</p>
    <button className="btn secondary auth-submit" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button>
  </div></div>;
}


function PlayerPhysiotherapyPortal({user,players}) {
  const [serviceTab,setServiceTab]=useState("physio");
  const [requestMode,setRequestMode]=useState("private");
  const [playerId,setPlayerId]=useState(players[0]?.player_id||"");
  const [subject,setSubject]=useState("");const [question,setQuestion]=useState("");
  const [consent,setConsent]=useState(false);const [guardianConsent,setGuardianConsent]=useState(false);const [publicPrivacyConfirmed,setPublicPrivacyConfirmed]=useState(false);
  const [doctors,setDoctors]=useState([]);const [doctorId,setDoctorId]=useState("");
  const [items,setItems]=useState([]);const [loading,setLoading]=useState(false);const [notice,setNotice]=useState("");
  const selected=players.find(p=>p.player_id===playerId)||players[0];
  const minorSubmittingAsPlayer=Boolean(selected?.is_minor&&selected.player_id===user?.id);
  const adultSubmittingAsGuardian=Boolean(selected&&!selected.is_minor&&selected.player_id!==user?.id);
  const selectedDoctor=doctors.find(d=>d.id===doctorId);
  const publicPrivacyFlags=requestMode==="public"?getPublicSupportPrivacyFlags(subject,question):[];
  useEffect(()=>{if(!players.some(p=>p.player_id===playerId))setPlayerId(players[0]?.player_id||"");},[players,playerId]);
  async function refresh(){
    setLoading(true);
    const [inq,dir]=await Promise.all([
      supabase.rpc("get_my_player_physiotherapy_inquiries"),
      supabase.rpc("get_delegated_physiotherapists")
    ]);
    setLoading(false);
    if(inq.error)setNotice("تعذر تحميل استفساراتك: "+inq.error.message);else setItems(inq.data||[]);
    if(dir.error)setNotice("تعذر تحميل قائمة الأطباء المفوضين: "+dir.error.message);else{
      const rows=dir.data||[];setDoctors(rows);
      if(doctorId&&!rows.some(d=>d.id===doctorId))setDoctorId("");
    }
  }
  useEffect(()=>{refresh();},[]);
  async function submit(event){
    event.preventDefault();
    if(!selected){setNotice("لا يوجد ملف لاعب مؤهل لهذا الحساب.");return;}
    if(minorSubmittingAsPlayer){setNotice("يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل؛ لا تكفي علامة الموافقة من حساب اللاعب القاصر.");return;}
    if(adultSubmittingAsGuardian){setNotice("بعد بلوغ 18 عامًا، يرسل اللاعب استفساره الصحي من حسابه؛ صلاحية متابعة التقدم لا تمنح صلاحية طبية.");return;}
    if(requestMode==="private"&&!selectedDoctor){setNotice("اختر طبيبًا مفوضًا من القائمة أولًا.");return;}
    if(!consent){setNotice(requestMode==="public"?"يجب الموافقة الصريحة على النشر العلني.":"يجب تأكيد الموافقة على مشاركة الاستفسار مع الطبيب الذي اخترته.");return;}
    if(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length)){setNotice(publicPrivacyFlags.length?"راجع النص واحذف: "+publicPrivacyFlags.join("، "):"أكد مراجعة النص وعدم تضمينه أي معلومات تكشف الهوية.");return;}
    if(selected.is_minor&&!guardianConsent){setNotice("يلزم تأكيد موافقة ولي الأمر للقاصر.");return;}
    setLoading(true);setNotice("");
    const result=requestMode==="public"
      ? await supabase.rpc("submit_public_support_post",{p_player_id:selected.player_id,p_network_type:"physiotherapy",p_subject:subject.trim(),p_message:question.trim(),p_public_consent:consent,p_guardian_consent:guardianConsent})
      : await supabase.rpc("submit_physiotherapy_inquiry",{p_player_id:selected.player_id,p_profile_id:doctorId,p_subject:subject.trim(),p_question:question.trim(),p_consent:consent,p_guardian_consent:guardianConsent});
    setLoading(false);
    if(result.error){setNotice("تعذر إرسال الاستفسار: "+result.error.message);return;}
    setSubject("");setQuestion("");setConsent(false);setGuardianConsent(false);setPublicPrivacyConfirmed(false);setDoctorId("");
    setNotice(requestMode==="public"?"تم نشر المشكلة دون اسم اللاعب أو صورته، وأصبحت متاحة للمختصين الموثقين في العلاج الطبيعي. الرد المهني العلني للمفوضين فقط.":"تم إرسال استفسارك مباشرة إلى الطبيب المفوض الذي اخترته. يمكنك متابعة رده من هذه الصفحة.");if(requestMode==="private")await refresh();
  }
  const statusLabel={new:"قيد الإرسال",assigned:"وصل للطبيب المختار",answered:"تم الرد",closed:"مغلق"};
  const doctorName=(id)=>doctors.find(d=>d.id===id)?.full_name||"طبيب من الشبكة";
  if(serviceTab==="behavioral"||serviceTab==="mental_health") return <SupportPublicNetwork networkType={serviceTab} players={players} user={user} showMediaTools onBack={()=>setServiceTab("physio")}/>;
  return <main className="app-shell" dir="rtl"><header className="topbar"><div className="brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>خدمات اللاعب</small></div></div><div className="top-actions"><button className="btn secondary small" onClick={()=>setServiceTab("behavioral")}>تعديل السلوك</button><button className="btn secondary small" onClick={()=>setServiceTab("mental_health")}>الصحة النفسية</button><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث</button><button className="btn secondary small" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button></div></header><div className="content"><UniversalMediaUpload user={user}/><div className="page-heading"><div><div className="eyebrow">LIORVEN PHYSIOTHERAPY</div><h1>اختيار طبيب العلاج الطبيعي</h1><p>اختر بنفسك الطبيب الذي تفضله من قائمة الأطباء الذين اعتمدهم وفوضهم مالك المنصة.</p></div></div><section className="physio-notice"><ShieldCheck size={19}/><div><b>خصوصية ومعلومات مهمة</b><p>الأطباء الظاهرون هنا تم التحقق من ملفاتهم وتفويضهم لاستقبال الاستفسارات. لا تشارك إلا المعلومات اللازمة. الخدمة للاستفسارات العامة وليست تشخيصًا طبيًا أو بديلًا عن الكشف. في الحالات الطارئة، توجّه فورًا إلى خدمات الطوارئ الطبية.</p></div></section>
  <section className="panel"><div className="panel-head"><div><h2>الأطباء المفوضون المتاحون للاختيار</h2><p>قرار الاختيار لك أو لولي أمرك، وليس لمدير المنصة.</p></div><Stethoscope/></div>{doctors.length===0?<div className="empty-state">لا توجد حاليًا ملفات أطباء مفوضين ومرتبطة بحسابات LIORVEN. يرجى العودة لاحقًا.</div>:<div className="physio-doctor-directory">{doctors.map(d=><article className={`physio-doctor-card ${doctorId===d.id?"selected":""}`} key={d.id}><div><b>{d.full_name}</b><small>{[d.specialty,d.city,d.qualifications].filter(Boolean).join(" · ")}</small><small>الخبرة: {d.experience_years??"غير محددة"} سنة</small>{d.bio&&<p>{d.bio}</p>}</div><button type="button" className={`btn ${doctorId===d.id?"primary":"secondary"} small`} onClick={()=>setDoctorId(d.id)}>{doctorId===d.id?"تم اختيار الطبيب":"اختيار هذا الطبيب"}</button></article>)}</div>}</section>
  <section className="panel"><div className="panel-head"><div><h2>إرسال استفسار للطبيب المختار</h2><p>{selectedDoctor?`الطبيب المختار: ${selectedDoctor.full_name}`:"اختر طبيبًا من القائمة أعلاه أولًا"}</p></div><MessageCircle/></div><form className="physio-form" onSubmit={submit}><div className="physio-tabs"><button type="button" className={requestMode==="private"?"active":""} onClick={()=>{setRequestMode("private");setConsent(false);setPublicPrivacyConfirmed(false);}}>استفسار خاص لطبيب مفوض</button><button type="button" className={requestMode==="public"?"active":""} onClick={()=>{setRequestMode("public");setConsent(false);setPublicPrivacyConfirmed(false);}}>نشر عام دون هوية</button></div><div className="support-privacy"><ShieldCheck size={20}/><div><b>{requestMode==="public"?"مشكلة عامة مجهولة الهوية":"استفسار خاص للطبيب الذي تختاره"}</b><p>{requestMode==="public"?"يستطيع جميع أخصائيي العلاج الطبيعي الموثقين قراءة المشكلة، مفوضين وغير مفوضين، ولا يظهر اسم اللاعب أو صورته. الرد العلني للمفوضين فقط. لا تكتب معلومات تكشف هويتك.":"لا يرى الاستفسار إلا الطبيب المفوض الذي تختاره وولي الأمر الذي أرسل الطلب واللاعب نفسه."}</p></div></div><div className="physio-grid"><label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>{requestMode==="private"&&<label>الطبيب المختار<select value={doctorId} onChange={e=>setDoctorId(e.target.value)} required><option value="">اختر الطبيب</option>{doctors.map(d=><option key={d.id} value={d.id}>{d.full_name} — {d.specialty}</option>)}</select></label>}<label>عنوان الاستفسار<input required minLength="3" maxLength="140" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="مثال: ألم بعد التمرين"/></label><label className="full">تفاصيل الاستفسار<textarea required minLength="10" maxLength="4000" rows="5" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="اشرح طبيعة الاستفسار ووقت ظهوره وما تراه مهمًا..."/></label></div>{requestMode==="public"&&<><div className="notice" role="note"><b>مراجعة الخصوصية قبل النشر:</b> احذف الاسم وأسماء الأقارب وأرقام الهاتف والبريد والعنوان والمدرسة/النادي وأي تفاصيل نادرة قد تكشف الشخصية. الفحص الآلي محدود ولا يضمن منع إعادة التعرف.</div>{publicPrivacyFlags.length>0&&<div className="notice" role="alert">رُصدت بيانات قد تكشف الهوية: {publicPrivacyFlags.join("، ")}. احذفها قبل النشر.</div>}<label className="check-row"><input type="checkbox" checked={publicPrivacyConfirmed} onChange={e=>setPublicPrivacyConfirmed(e.target.checked)}/> راجعت الموضوع والتفاصيل، ولا تتضمن أي اسم أو وسيلة تواصل أو معلومة تكشف هوية اللاعب أو أسرته.</label></>}<label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{requestMode==="public"?"أوافق صراحة على نشر المشكلة علنًا دون اسمي أو صورتي، وأفهم أن جميع المختصين الموثقين في الشبكة سيتمكنون من قراءتها.":"أوافق على إرسال هذا الاستفسار ومشاركته مباشرة مع الطبيب المفوض الذي اخترته."}</label>{selected?.is_minor&&!minorSubmittingAsPlayer&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على {requestMode==="public"?"النشر العلني المجهول لمشكلة اللاعب القاصر":"إرسال استفسار هذا اللاعب القاصر إلى الطبيب المختار"}.</label>}{minorSubmittingAsPlayer&&<div className="notice" role="note">يجب أن يرسل ولي الأمر الاستفسار من حسابه المسجل بعد تسجيل الدخول.</div>}{adultSubmittingAsGuardian&&<div className="notice" role="note">اللاعب البالغ يرسل الاستفسار من حسابه بنفسه.</div>}<button className="btn primary" disabled={minorSubmittingAsPlayer||adultSubmittingAsGuardian||loading||(requestMode==="private"&&!selectedDoctor)||!subject.trim()||question.trim().length<10||!consent||(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length>0))||(selected?.is_minor&&!guardianConsent)}>{loading?"جارٍ الإرسال...":requestMode==="public"?"نشر المشكلة دون هوية":"إرسال للطبيب المختار"}</button></form></section>
  <section className="panel"><div className="panel-head"><div><h2>استفساراتي والردود</h2><p>تظهر هنا الاستفسارات التي أرسلتها أنت أو ولي أمرك والردود الواردة.</p></div><MessageCircle/></div>{loading&&<p>جارٍ التحديث...</p>}{!loading&&!items.length&&<div className="empty-state">لم ترسل أي استفسارات حتى الآن.</div>}{items.map(q=><article className="physio-doctor-inquiry" key={q.id}><div className="physio-inquiry-head"><b>{q.subject}</b><span className={`physio-status ${q.status}`}>{statusLabel[q.status]||q.status}</span></div><small>الطبيب المختار: {doctorName(q.assigned_profile_id)} · {new Date(q.created_at).toLocaleString("ar-EG")}</small><p>{q.question}</p>{q.response?<div className="physio-response"><b>رد الطبيب</b><p>{q.response}</p><small>{q.responded_at?new Date(q.responded_at).toLocaleString("ar-EG"):""}</small></div>:<small>في انتظار رد الطبيب الذي اخترته.</small>}</article>)}</section>{notice&&<div className="notice" role="status">{notice}</div>}</div></main>;
}

function PhysiotherapistPortal({user,profile}) {
  const [items,setItems]=useState([]);const [drafts,setDrafts]=useState({});const [loading,setLoading]=useState(false);const [notice,setNotice]=useState("");
  const active=profile.verification_status==="verified"&&profile.response_delegated===true;
  async function refresh(){if(!supabase||!active)return;setLoading(true);const {data,error}=await supabase.rpc("get_my_assigned_physiotherapy_inquiries");setLoading(false);if(error)setNotice("تعذر تحميل الاستفسارات: "+error.message);else{setItems(data||[]);setNotice("تم تحديث الاستفسارات المسندة إلى حسابك فقط.");}}
  useEffect(()=>{refresh();},[profile.id,active]);
  async function submitResponse(id){const response=(drafts[id]||"").trim();if(response.length<10){setNotice("اكتب ردًا لا يقل عن 10 أحرف.");return;}setLoading(true);const {error}=await supabase.rpc("respond_to_physiotherapy_inquiry",{p_inquiry_id:id,p_response:response});setLoading(false);if(error)setNotice("تعذر إرسال الرد: "+error.message);else{setDrafts(x=>({...x,[id]:""}));setNotice("تم إرسال الرد وتسجيله. سيظهر لصاحب الاستفسار.");await refresh();}}
  return <main className="app-shell" dir="rtl"><header className="topbar"><div className="brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>بوابة الأخصائي المفوّض</small></div></div><div className="top-actions"><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث الاستفسارات</button><button className="btn secondary small" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button></div></header><div className="content"><UniversalMediaUpload user={user}/><SupportPromotionCenter user={user}/><div className="page-heading"><div><div className="eyebrow">LIORVEN PHYSIOTHERAPY NETWORK</div><h1>مرحبًا د. {profile.full_name}</h1><p>{profile.specialty} · بوابة الاستفسارات المهنية</p></div></div>{notice&&<div className="notice" role="status">{notice}</div>}{!active?<>{profile.verification_status==="verified"&&<PublicSupportBoard networkType="physiotherapy" canRespond={false}/>}<section className="panel"><h2>صلاحية الرد غير مفعّلة حاليًا</h2><p>إذا كان ملفك موثقًا، يمكنك الاطلاع على المشكلات العامة في الشبكة، لكن لا يمكنك الرد المهني إلا بعد تفويض مالك LIORVEN. الطلبات الخاصة لا تظهر إلا للمختص الذي اختاره صاحب الطلب.</p><p>حالة التوثيق: {profile.verification_status} · التفويض: {profile.response_delegated?"مفعّل":"غير مفعّل"}</p></section></>:<><PublicSupportBoard networkType="physiotherapy" canRespond={active}/><section className="physio-notice"><ShieldCheck size={19}/><div><b>تظهر لك الاستفسارات المسندة إليك فقط</b><p>لا يمكنك البحث في استفسارات أخرى أو مشاهدة ملفات اللاعبين أو بياناتهم الصحية. لا تستخدم هذه المساحة لتشخيص طارئ؛ وجّه الحالات العاجلة إلى الرعاية الطبية المباشرة.</p></div></section><section className="panel"><div className="panel-head"><div><h2>استفسارات مسندة إليك</h2><p>{items.length} استفسارًا ظاهرًا لحسابك</p></div><Stethoscope/></div>{loading&&<p>جارٍ التحميل...</p>}{!loading&&!items.length&&<div className="empty-state">لا توجد استفسارات مسندة إليك حاليًا.</div>}{items.map(q=><article className="physio-doctor-inquiry" key={q.id}><div className="physio-inquiry-head"><b>{q.subject}</b><span className={`physio-status ${q.status}`}>{q.status==="assigned"?"بانتظار ردك":q.status==="answered"?"تم الرد":q.status}</span></div><small>{new Date(q.created_at).toLocaleString("ar-EG")} · {q.requester_is_minor?"استفسار لقاصر — تمت معالجة موافقة ولي الأمر عند الإرسال":"استفسار من بالغ"}</small><p>{q.question}</p>{q.status==="assigned"?<><textarea rows="4" maxLength="5000" value={drafts[q.id]||""} onChange={e=>setDrafts(x=>({...x,[q.id]:e.target.value}))} placeholder="اكتب ردك المهني مع توضيح حدود النصيحة عن بُعد..."/><button className="btn primary" disabled={loading} onClick={()=>submitResponse(q.id)}>إرسال الرد</button></>:q.response&&<div className="physio-response"><b>ردك المسجل</b><p>{q.response}</p><small>{q.responded_at?new Date(q.responded_at).toLocaleString("ar-EG"):""}</small></div>}</article>)}</section></>}</div></main>;
}

function StandaloneSocialPortal({ user }) {
  const [section,setSection]=useState("social");
  return <main className="app-shell" dir="rtl">
    <header className="topbar"><div className="brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>الحساب الاجتماعي المستقل</small></div></div>
      <div className="top-actions"><button className={`btn ${section==="social"?"primary":"secondary"} small`} onClick={()=>setSection("social")}>التواصل</button><button className={`btn ${section==="profile"?"primary":"secondary"} small`} onClick={()=>setSection("profile")}>ملفي الشخصي</button><button className="btn secondary small" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button></div>
    </header>
    <div className="content"><PlatformAdBanner surface="social" /><section className="panel">
      <div className="panel-head"><div><h1>مرحبًا بك في LIORVEN</h1><p>حسابك الاجتماعي يعمل دون الحاجة إلى إنشاء أكاديمية أو نادٍ.</p></div></div>
      <div className="social-security-note">تظهر الحسابات المؤهلة فقط وفق إعدادات الخصوصية وموافقات ولي الأمر عند الحاجة. لا تمنح مشاهدة الصفحة إذنًا تلقائيًا لعرض المحتوى الخاص أو بدء محادثة.</div>
    </section>
    {section==="profile"?<MySocialProfileSettings user={user}/>:<SocialCommunicationCenter user={user} isPlatformOwner={false}/>}
    </div>
  </main>;
}

function MySocialProfileSettings({ user }) {
  const [profiles,setProfiles]=useState([]);
  const [selectedType,setSelectedType]=useState("player");
  const [displayName,setDisplayName]=useState("");
  const [summaryDraft,setSummaryDraft]=useState("");
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [avatarUrl,setAvatarUrl]=useState("");
  const [avatarBusy,setAvatarBusy]=useState(false);
  const [avatarVersion,setAvatarVersion]=useState(0);
  const profile=profiles.find(p=>p.account_type===selectedType)||profiles[0]||null;
  async function loadAvatar(){
    if(!supabase||!user?.id){setAvatarUrl("");return;}
    const {data,error}=await supabase.from("profiles").select("avatar_path").eq("id",user.id).maybeSingle();
    if(error){setAvatarUrl("");return;}
    if(!data?.avatar_path){setAvatarUrl("");return;}
    const {data:signed,error:signedError}=await supabase.storage.from("liorven-avatars").createSignedUrl(data.avatar_path,3600);
    setAvatarUrl(signedError?"":signed?.signedUrl||"");
  }
  async function uploadAvatar(event){
    const file=event.target.files?.[0];event.target.value="";if(!file)return;
    const allowed=["image/jpeg","image/png","image/webp"];
    if(!allowed.includes(file.type)){setNotice("اختر صورة بصيغة JPG أو PNG أو WebP.");return;}
    if(file.size>5*1024*1024){setNotice("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");return;}
    if(!supabase||!user?.id){setNotice("يلزم تسجيل الدخول لرفع الصورة.");return;}
    setAvatarBusy(true);setNotice("");
    try{
      const path=`${user.id}/avatar`;
      const {error:uploadError}=await supabase.storage.from("liorven-avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
      if(uploadError)throw uploadError;
      const {data:existing,error:readError}=await supabase.from("profiles").select("id").eq("id",user.id).maybeSingle();
      if(readError)throw readError;
      const saveResult=existing
        ? await supabase.from("profiles").update({avatar_path:path}).eq("id",user.id)
        : await supabase.from("profiles").insert({id:user.id,avatar_path:path});
      if(saveResult.error)throw saveResult.error;
      setAvatarVersion(v=>v+1);await loadAvatar();setNotice("تم رفع صورة الحساب وحفظها بشكل خاص.");
    }catch(error){setNotice("تعذر رفع صورة الحساب: "+(error?.message||"خطأ غير معروف"));}
    finally{setAvatarBusy(false);}
  }
  async function loadProfile(preferredType=selectedType){
    if(!supabase||!user?.id){setLoading(false);setNotice("يلزم الاتصال بقاعدة البيانات لعرض ملفك الشخصي.");return;}
    setLoading(true);
    await loadAvatar();
    const {data,error}=await supabase.rpc("get_my_social_profile");
    if(error){setNotice("تعذر تحميل الملف الشخصي. تأكد من تطبيق Migration 066: "+error.message);setProfiles([]);}
    else {
      const rows=Array.isArray(data)?data:(data?[data]:[]);
      setProfiles(rows);
      const next=rows.some(r=>r.account_type===preferredType)?preferredType:(rows[0]?.account_type||"player");
      setSelectedType(next);
      setDisplayName(rows[0]?.display_name||"");
      const chosen=rows.find(r=>r.account_type===next)||rows[0];
      setSummaryDraft(chosen?.account_type==="coach"?"":chosen?.profile_summary||"");
      if(!rows.length)setNotice("لم يتم العثور على ملف اجتماعي مؤهل لهذا الحساب.");else setNotice("");
    }
    setLoading(false);
  }
  useEffect(()=>{loadProfile("player");},[user?.id]);
  function chooseProfile(type){const row=profiles.find(p=>p.account_type===type);if(!row)return;setSelectedType(type);setSummaryDraft(row.account_type==="coach"?"":row.profile_summary||"");}
  async function save(){
    if(displayName.trim().length<2||displayName.trim().length>120){setNotice("الاسم يجب أن يكون بين حرفين و120 حرفًا.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("update_my_social_display_name",{p_display_name:displayName.trim()});
    if(error)setNotice("تعذر حفظ الاسم: "+error.message);
    else {setNotice("تم حفظ اسم العرض للصفحتين المرتبطتين.");await loadProfile(selectedType);}
    setBusy(false);
  }
  async function saveSummary(){
    const limit=profile?.account_type==="photographer"?1500:1200;
    if(summaryDraft.length>limit){setNotice(`النبذة لا يمكن أن تتجاوز ${limit} حرفًا.`);return;}
    if(profile?.account_type!=="player"&&profile?.account_type!=="photographer"){setNotice("بيانات تخصص المدرب ومؤهلاته تدار من المؤسسة أو مراجعة LIORVEN.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("update_my_social_profile_summary",{p_summary:summaryDraft.trim()});
    if(error)setNotice("تعذر حفظ النبذة: "+error.message);
    else {setNotice("تم حفظ النبذة المهنية.");await loadProfile(selectedType);}
    setBusy(false);
  }
  const roleLabels={player:"صفحة اللاعب",coach:"صفحة المدرب",photographer:"صفحة المصور"};
  return <section className="panel">
    <div className="panel-head"><div><h2>ملفي الشخصي</h2><p>حساب دخول واحد، مع ملف مستقل لكل صفة رياضية مرتبطة به.</p></div></div>
    {loading?<p>جارٍ تحميل بيانات الملف...</p>:profile? <>
      {profiles.length>1&&<div className="social-tabs profile-role-tabs">{profiles.map(row=><button key={row.account_type} className={selectedType===row.account_type?"active":""} onClick={()=>chooseProfile(row.account_type)}>{roleLabels[row.account_type]||row.account_type}</button>)}</div>}
      <div className="social-profile-detail-head"><div className="social-avatar large profile-avatar-preview">{avatarUrl?<img src={`${avatarUrl}${avatarUrl.includes("?")?"&":"?"}v=${avatarVersion}`} alt="صورة الحساب"/>:(displayName||"؟").trim().slice(0,1)}</div><div><h3>{displayName||profile.display_name}</h3><p>{roleLabels[profile.account_type]||profile.account_type}{profile.sport_name?` · ${profile.sport_name}`:""}</p></div></div>
      <div className="auth-form profile-avatar-upload"><label>صورة الحساب (JPG أو PNG أو WebP، بحد أقصى 5 ميجابايت)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} disabled={avatarBusy||busy}/></label><small>الصورة محفوظة في مساحة خاصة، وتُعرض وفق صلاحيات الخصوصية.</small>{avatarBusy&&<small>جارٍ رفع الصورة...</small>}</div>
      <div className="auth-form"><label>اسم العرض المشترك بين الصفحات<input value={displayName} onChange={e=>setDisplayName(e.target.value)} maxLength={120} /></label><button className="btn primary" onClick={save} disabled={busy||displayName.trim().length<2}>{busy?"جارٍ الحفظ...":"حفظ الاسم"}</button></div>
      {profile.account_type==="player"||profile.account_type==="photographer"?<div className="auth-form profile-summary-editor"><label>النبذة المهنية<textarea value={summaryDraft} onChange={e=>setSummaryDraft(e.target.value)} maxLength={profile.account_type==="photographer"?1500:1200} rows={5} placeholder="اكتب نبذة مختصرة عن خبرتك أو ملفك الرياضي..." /></label><small>{summaryDraft.length}/{profile.account_type==="photographer"?1500:1200} حرف</small><button className="btn primary" onClick={saveSummary} disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ النبذة"}</button></div>:<div className="social-security-note">التخصص المهني للمدرب: {profile.profile_summary||"غير مسجل"}. تعديل التخصص والمؤهلات يتم من خلال المؤسسة أو مراجعة LIORVEN.</div>}
      <div className="social-security-note">بيانات العضوية والرياضة والتخصصات المعتمدة وحالة الحساب تظل تحت إدارة المؤسسة أو مراجعة LIORVEN. صلاحيات اللاعب والمدرب منفصلة، ووجود صفحة مدرب لا يمنح وصولًا تلقائيًا لملفات اللاعبين.</div>
    </>:<p>لا توجد بيانات ملف لعرضها.</p>}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
  </section>;
}

function PasswordUpdateScreen({ onComplete }) {
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setNotice("");
    if (password.length < 8) { setNotice("كلمة المرور يجب ألا تقل عن 8 أحرف."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setNotice(error.message);
    else { setNotice("تم تحديث كلمة المرور بنجاح."); onComplete(); }
  };
  return <div className="auth-screen" dir="rtl"><div className="auth-card"><div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>تحديث كلمة المرور</small></div></div><h1>اختر كلمة مرور جديدة</h1><form onSubmit={submit} className="auth-form"><label>كلمة المرور الجديدة<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required autoComplete="new-password"/></label><button className="btn primary auth-submit" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}</button></form>{notice && <p className="auth-notice" role="status">{notice}</p>}</div></div>;
}

function AuthScreen({ configured, onDemo }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setNotice("");
    if (!configured) { setNotice("لم يتم ربط Supabase بعد. أضف إعدادات الاتصال ثم أعد تشغيل التطبيق."); return; }
    if ((mode === "login" || mode === "signup") && password.length < 8) { setNotice("كلمة المرور يجب ألا تقل عن 8 أحرف."); return; }
    if (!email.trim()) { setNotice("أدخل البريد الإلكتروني أولًا."); return; }
    if (mode === "signup" && displayName.trim().length < 3) { setNotice("اكتب الاسم الكامل للاعب."); return; }
    setBusy(true);
    try {
      let result;
      if (mode === "login") result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      else if (mode === "signup") result = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: (() => { const ref = new URLSearchParams(window.location.search).get("ref"); return ref ? AUTH_REDIRECT_URL + "?ref=" + encodeURIComponent(ref) : AUTH_REDIRECT_URL; })(), data: { display_name: displayName.trim(), account_type: "player" } }
      });
      else if (mode === "reset") result = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: AUTH_REDIRECT_URL });
      else result = await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: AUTH_REDIRECT_URL } });
      if (result.error) throw result.error;
      setNotice(mode === "reset"
        ? "إذا كان البريد مسجلًا، ستصلك رسالة لاستعادة كلمة المرور."
        : mode === "resend"
          ? "إذا كان البريد لديه طلب تأكيد صالح، ستصلك رسالة تأكيد جديدة."
          : mode === "signup"
            ? (result.data?.session ? "تم إنشاء الحساب. أكمل بيانات تسجيل اللاعب." : "تم إنشاء طلب الحساب. افتح رسالة LIORVEN لتأكيد بريدك، ثم سجل الدخول لاستكمال بيانات اللاعب.")
            : "تم تسجيل الدخول.");
    } catch (error) { setNotice(error.message || "تعذر إكمال الطلب. راجع إعدادات الحساب."); }
    finally { setBusy(false); }
  };
  const heading = mode === "login" ? "تسجيل الدخول" : mode === "signup" ? "إنشاء حساب لاعب" : mode === "reset" ? "استعادة كلمة المرور" : "إعادة إرسال تأكيد البريد";
  const submitLabel = mode === "login" ? "دخول" : mode === "signup" ? "إنشاء حساب اللاعب" : mode === "reset" ? "إرسال رابط الاستعادة" : "إرسال رسالة التأكيد";
  return <div className="auth-screen" dir="rtl"><div className="auth-card"><div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>SPORTS MANAGEMENT</small></div></div><h1>{heading}</h1><p className="auth-sub">{configured ? (mode === "signup" ? "أنشئ حساب لاعب شخصيًا. اختيار النادي أو الأكاديمية يأتي لاحقًا دون اشتراط موافقتهم." : "ادخل إلى مساحة عملك الرياضية بأمان.") : "نظام الحسابات جاهز للربط، لكنه لا يتصل بخادم بعد."}</p>
    {!configured && <div className="auth-alert">لا يمكن إنشاء حساب قبل إعداد Supabase. لم يتم تخزين أي كلمة مرور.</div>}
    <form onSubmit={submit} className="auth-form">
      {mode === "signup" && <label>الاسم الكامل<input type="text" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="اسم اللاعب" required minLength={3} autoComplete="name"/></label>}
      <label>البريد الإلكتروني<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required autoComplete="email"/></label>
      {(mode === "login" || mode === "signup") && <label>كلمة المرور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 أحرف على الأقل" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"}/></label>}
      <button className="btn primary auth-submit" disabled={busy}>{busy ? "جارٍ التنفيذ..." : submitLabel}</button>
    </form>
    {notice && <p className="auth-notice" role="status">{notice}</p>}
    {!configured && <button type="button" className="btn secondary auth-submit" onClick={onDemo}>استعراض النسخة التجريبية بدون حساب</button>}
    <div className="auth-links">
      {mode !== "login" && <button onClick={()=>{setMode("login");setNotice("");}}>العودة لتسجيل الدخول</button>}
      {mode === "login" && <><button onClick={()=>{setMode("signup");setNotice("");}}>إنشاء حساب لاعب جديد</button><button onClick={()=>{setMode("reset");setNotice("");}}>نسيت كلمة المرور؟</button><button onClick={()=>{setMode("resend");setNotice("");}}>إعادة إرسال رسالة تأكيد البريد</button></>}
    </div>
    <p className="auth-foot">التسجيل الذاتي هنا لحساب اللاعب فقط. لا يمنح الحساب صلاحيات إدارية، ولا يتطلب الانضمام موافقة النادي أو الأكاديمية.</p></div></div>;
}

function PlayerSelfRegistrationStart({user}) {
  const [record,setRecord] = useState(null);
  const [birthDate,setBirthDate] = useState("");
  const [position,setPosition] = useState("forward");
  const [entities,setEntities] = useState([]);
  const [entityType,setEntityType] = useState("academy");
  const [entityId,setEntityId] = useState("");
  const [branchOptions,setBranchOptions] = useState([]);
  const [branchId,setBranchId] = useState("");
  const [branchLoading,setBranchLoading] = useState(false);
  const [affiliations,setAffiliations] = useState([]);
  const [documents,setDocuments] = useState([]);
  const [phone,setPhone] = useState(user.phone || "");
  const [smsCode,setSmsCode] = useState("");
  const [phoneCodeSent,setPhoneCodeSent] = useState(false);
  const [documentFile,setDocumentFile] = useState(null);
  const [documentType,setDocumentType] = useState("identity");
  const [busy,setBusy] = useState(true);
  const [notice,setNotice] = useState("");
  const positions = [
    ["goalkeeper","حارس مرمى"],["right_back","ظهير أيمن"],["left_back","ظهير أيسر"],["center_back","قلب دفاع"],
    ["defensive_midfielder","وسط دفاعي"],["central_midfielder","وسط ملعب"],["attacking_midfielder","وسط هجومي"],
    ["right_winger","جناح أيمن"],["left_winger","جناح أيسر"],["forward","مهاجم"]
  ];
  async function refresh() {
    setBusy(true);
    const [r,e,a,d] = await Promise.all([
      supabase.from("player_records").select("user_id,date_of_birth,playing_position,registration_status,verified_at,rejection_reason,submitted_at").eq("user_id",user.id).maybeSingle(),
      supabase.rpc("get_joinable_entities"),
      supabase.from("player_affiliations").select("id,entity_type,organization_id,academy_id,status,joined_at").eq("player_user_id",user.id).order("joined_at",{ascending:false}),
      supabase.from("player_documents").select("id,document_type,review_status,rejection_reason,submitted_at").eq("player_user_id",user.id).order("submitted_at",{ascending:false})
    ]);
    if (r.error) setNotice("تعذر تحميل ملف اللاعب: "+r.error.message);
    else setRecord(r.data || null);
    setEntities(!e.error && Array.isArray(e.data) ? e.data : []);
    setAffiliations(!a.error && Array.isArray(a.data) ? a.data : []);
    setDocuments(!d.error && Array.isArray(d.data) ? d.data : []);
    setBusy(false);
  }
  useEffect(()=>{refresh();},[user.id]);
  const eligible = record?.registration_status === "approved" && Boolean(record?.verified_at);
  const filteredEntities = entities.filter(x=>x.entity_type===entityType);
  async function chooseEntity(nextId) {
    setEntityId(nextId);setBranchId("");setBranchOptions([]);setNotice("");
    const selected=filteredEntities.find(x=>x.entity_id===nextId);
    if(!selected||selected.entity_type!=="academy")return;
    setBranchLoading(true);
    const {data,error}=await supabase.from("branches").select("id,name").eq("academy_id",nextId).eq("organization_id",selected.organization_id).order("name");
    setBranchLoading(false);
    if(error)setNotice("تعذر تحميل فروع الأكاديمية: "+error.message);
    else setBranchOptions(data||[]);
  }
  async function createPlayerRecord(event) {
    event.preventDefault(); setNotice("");
    if (!birthDate || birthDate > new Date().toISOString().slice(0,10)) { setNotice("أدخل تاريخ ميلاد صحيحًا."); return; }
    setBusy(true);
    const {error} = await supabase.from("player_records").insert({
      user_id:user.id,date_of_birth:birthDate,playing_position:position,registration_status:"incomplete"
    });
    if (error) setNotice("تعذر حفظ بيانات اللاعب: "+error.message);
    else setNotice("تم إنشاء ملف اللاعب. أكمل تأكيد الهاتف ومستندات إثبات الهوية حتى تراجع LIORVEN التسجيل.");
    await refresh();
  }
  async function sendPhoneCode() {
    const value=phone.trim();
    if (!/^\+[1-9]\d{7,14}$/.test(value)) {setNotice("اكتب رقم الهاتف بالصيغة الدولية، مثل +201xxxxxxxxx.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.auth.updateUser({phone:value});
    setBusy(false);
    if(error) setNotice("تعذر إرسال رمز الهاتف: "+error.message);
    else {setPhoneCodeSent(true);setNotice("أرسلنا رمز تحقق للهاتف إذا كانت خدمة SMS مفعلة. أدخل الرمز هنا.");}
  }
  async function verifyPhoneCode() {
    if (!/^\d{6}$/.test(smsCode.trim())) {setNotice("أدخل رمز التحقق المكون من 6 أرقام.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.auth.verifyOtp({phone:phone.trim(),token:smsCode.trim(),type:"phone_change"});
    setBusy(false);
    if(error) setNotice("تعذر تأكيد الهاتف: "+error.message);
    else {setPhoneCodeSent(false);setNotice("تم تأكيد رقم الهاتف.");}
  }
  async function uploadVerificationDocument() {
    if(!documentFile) {setNotice("اختر مستند إثبات أولًا.");return;}
    if(documentFile.size>10*1024*1024) {setNotice("الحد الأقصى لحجم المستند 10 ميجابايت.");return;}
    if(!["application/pdf","image/jpeg","image/png"].includes(documentFile.type)) {setNotice("الصيغ المسموحة PDF أو JPG أو PNG.");return;}
    const suffix=documentFile.name.split(".").pop()?.toLowerCase()||"file";
    const path=user.id+"/"+crypto.randomUUID()+"."+suffix;
    setBusy(true);setNotice("");
    const uploaded=await supabase.storage.from("liorven-player-verification").upload(path,documentFile,{upsert:false,contentType:documentFile.type});
    if(uploaded.error){setBusy(false);setNotice("تعذر رفع المستند: "+uploaded.error.message);return;}
    const {error}=await supabase.from("player_documents").insert({player_user_id:user.id,document_type:documentType,storage_path:path,mime_type:documentFile.type,review_status:"pending"});
    if(error){await supabase.storage.from("liorven-player-verification").remove([path]);setNotice("تعذر تسجيل المستند: "+error.message);}
    else {setDocumentFile(null);setNotice("تم رفع المستند وحفظه بشكل خاص للمراجعة.");}
    await refresh();
  }
  async function submitPlayerReview() {
    if(!user.email_confirmed_at) {setNotice("أكد بريدك الإلكتروني أولًا.");return;}
    if(!user.phone_confirmed_at) {setNotice("أكد رقم هاتفك أولًا.");return;}
    if(!documents.some(d=>["pending","approved"].includes(d.review_status))) {setNotice("ارفع مستند إثبات واحدًا على الأقل.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.from("player_records").update({registration_status:"submitted"}).eq("user_id",user.id).eq("registration_status","incomplete");
    setBusy(false);
    if(error) setNotice("تعذر إرسال التسجيل للمراجعة: "+error.message);
    else setNotice("تم إرسال ملف اللاعب لمراجعة LIORVEN. لا توجد موافقة مطلوبة من النادي أو الأكاديمية.");
    await refresh();
  }
  async function joinEntity(event) {
    event.preventDefault();
    const entity=filteredEntities.find(x=>x.entity_id===entityId);
    if (!entity) {setNotice("اختر النادي أو الأكاديمية أولًا.");return;}
    if(entity.entity_type==="academy"&&branchOptions.length>0&&!branchId){setNotice("اختر فرع الأكاديمية قبل الانضمام.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("register_my_player_affiliation",{
      p_entity_type:entity.entity_type,p_entity_id:entity.entity_id,p_branch_id:branchId||null,p_team_id:null
    });
    setBusy(false);
    if(error) setNotice("تعذر تسجيل الانضمام: "+error.message);
    else {setNotice("تم تسجيل انضمامك مباشرةً دون انتظار موافقة النادي أو الأكاديمية.");await refresh();}
  }
  if (busy && !record) return <div className="auth-screen" dir="rtl"><div className="auth-card"><h1>LIORVEN</h1><p>جارٍ تحميل ملف اللاعب...</p></div></div>;
  return <div className="auth-screen" dir="rtl"><div className="auth-card workspace-card">
    <div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>ملف اللاعب</small></div></div>
    <h1>مرحبًا بك في LIORVEN</h1>
    <p className="auth-sub">حساب اللاعب مستقل عن حسابات الأندية والأكاديميات.</p>
    <GuardianConsent supabase={supabase} user={user}/>
    {!record ? <form className="auth-form" onSubmit={createPlayerRecord}>
      <label>تاريخ الميلاد<input type="date" value={birthDate} onChange={e=>setBirthDate(e.target.value)} required max={new Date().toISOString().slice(0,10)}/></label>
      <label>مركز اللعب<select value={position} onChange={e=>setPosition(e.target.value)}>{positions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <button className="btn primary auth-submit" disabled={busy}>إنشاء ملف اللاعب</button>
    </form> : <>
      <div className="auth-alert">حالة ملفك: <b>{record.registration_status==="approved"?"معتمد":record.registration_status==="rejected"?"يحتاج إلى استكمال أو تعديل":record.registration_status==="submitted"||record.registration_status==="under_review"?"قيد المراجعة":"غير مكتمل"}</b>{record.rejection_reason ? " — "+record.rejection_reason : ""}</div>
      {eligible && <a className="btn" href={"?passport="+user.id}>Football Passport</a>}
      {!eligible ? <>
        <h3>استكمال التحقق من اللاعب</h3>
        <div className="auth-alert">البريد الإلكتروني: {user.email_confirmed_at?"مؤكد":"يحتاج إلى تأكيد من رسالة البريد"} · الهاتف: {user.phone_confirmed_at?"مؤكد":"غير مؤكد"}</div>
        {!user.phone_confirmed_at && <div className="auth-form">
          <label>رقم الهاتف بالصيغة الدولية<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+201xxxxxxxxx"/></label>
          {!phoneCodeSent ? <button type="button" className="btn secondary auth-submit" onClick={sendPhoneCode} disabled={busy}>إرسال رمز الهاتف</button> : <>
            <label>رمز التحقق<input inputMode="numeric" value={smsCode} onChange={e=>setSmsCode(e.target.value)} maxLength={6} placeholder="6 أرقام"/></label>
            <button type="button" className="btn secondary auth-submit" onClick={verifyPhoneCode} disabled={busy}>تأكيد الهاتف</button>
          </>}
        </div>}
        <div className="auth-form">
          <label>نوع مستند الإثبات<select value={documentType} onChange={e=>setDocumentType(e.target.value)}><option value="identity">إثبات هوية</option><option value="birth_certificate">شهادة ميلاد</option><option value="guardian_authorization">موافقة ولي الأمر</option><option value="other_required">مستند آخر مطلوب</option></select></label>
          <label>المستند (PDF أو JPG أو PNG)<input type="file" accept=".pdf,image/jpeg,image/png" onChange={e=>setDocumentFile(e.target.files?.[0]||null)}/></label>
          <button type="button" className="btn secondary auth-submit" onClick={uploadVerificationDocument} disabled={busy||!documentFile}>رفع المستند بشكل خاص</button>
        </div>
        {documents.length>0&&<div className="auth-alert"><b>المستندات المسجلة</b>{documents.map(d=><p key={d.id}>{d.document_type==="identity"?"إثبات هوية":d.document_type==="birth_certificate"?"شهادة ميلاد":d.document_type==="guardian_authorization"?"موافقة ولي الأمر":"مستند إضافي"} · {d.review_status==="approved"?"مقبول":d.review_status==="rejected"?"مرفوض":"قيد المراجعة"}{d.rejection_reason?" — "+d.rejection_reason:""}</p>)}</div>}
        <button type="button" className="btn primary auth-submit" onClick={submitPlayerReview} disabled={busy||record.registration_status==="submitted"||record.registration_status==="under_review"}>إرسال ملف اللاعب لمراجعة LIORVEN</button>
        <p className="auth-foot">التحقق من الهوية يتم بواسطة LIORVEN لحماية الحسابات. لا يشترط موافقة النادي أو الأكاديمية على اختيارك أو انضمامك.</p>
      </> : <>
        <h3>اختيار النادي أو الأكاديمية</h3>
        <form className="auth-form" onSubmit={joinEntity}>
          <label>نوع الجهة<select value={entityType} onChange={e=>{setEntityType(e.target.value);setEntityId("");setBranchId("");setBranchOptions([]);}}><option value="academy">أكاديمية</option><option value="club">نادي</option></select></label>
          <label>الجهة<select value={entityId} onChange={e=>chooseEntity(e.target.value)} required><option value="">اختر الجهة</option>{filteredEntities.map(x=><option key={x.entity_id} value={x.entity_id}>{x.name}{x.location?" — "+x.location:""}</option>)}</select></label>
          {entityType==="academy"&&entityId&&branchOptions.length>0&&<label>فرع الأكاديمية<select value={branchId} onChange={e=>setBranchId(e.target.value)} required disabled={branchLoading}><option value="">{branchLoading?"جارٍ تحميل الفروع...":"اختر الفرع"}</option>{branchOptions.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>}
          <button className="btn primary auth-submit" disabled={busy}>انضمام مباشر دون موافقة الجهة</button>
        </form>
        {affiliations.length>0&&<div className="auth-alert"><b>انتماءاتك المسجلة</b>{affiliations.map(x=><p key={x.id}>{x.entity_type==="academy"?"أكاديمية":"نادي"} · {new Date(x.joined_at).toLocaleDateString("ar-EG")}</p>)}</div>}
      </>}
    </>}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
    {record?.registration_status==="approved"&&record?.verified_at&&<PlayerOpportunitiesCenter user={user} organizationId={null} role={null}/>}
    <PlayerProfileEntriesManager user={user}/>
    <LiorvenInvitationsCenter user={user} role={null}/>
    <button className="btn secondary auth-submit" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button>
  </div></div>;
}

function App() { return <AuthGate/>; }

const params = new URLSearchParams(window.location.search);
const passportId = params.get("passport");
createRoot(document.getElementById("root")).render(params.has("club") || params.has("clubs") ? <Clubs supabase={supabase} id={params.get("club")}/> : passportId ? <FootballPassport supabase={supabase} id={passportId}/> : <App/>);