import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { createRoot } from "react-dom/client";
import {
  Activity, Bell, Building2, CalendarDays, LockKeyhole, ChevronLeft, CircleHelp, Camera, MapPin, Star, CalendarCheck, Banknote, Stethoscope, Store, Brain, HeartHandshake, Newspaper,
  ClipboardList, LayoutDashboard, Menu, Search, Settings, ShieldCheck,
  Trophy, UserRound, Users, Wallet, X, Plus, Download, Trash2, Gift, Megaphone, CheckCircle2, Facebook, MessageCircle, Share2, Copy, Check, RefreshCw, ShieldCheck as ShieldIcon, Clock3, AlertCircle, Images, Upload, FileText, Video, Mail, MessageSquare, Send, Mic, Square, Play, Inbox, UsersRound, Receipt, Phone
} from "lucide-react";
import "./style.css";
import PlayerProfileExperience from "./PlayerProfileExperience.jsx";
import CoachProfileExperience from "./CoachProfileExperience.jsx";
import SearchCenter from "./SearchCenter.jsx";
import PublicPlayerPassport from "./PublicPlayerPassport.jsx";
import OfficialDocumentsCenter from "./OfficialDocumentsCenter.jsx";
import AcademyPortalExperience from "./AcademyPortalExperience.jsx";

const APP_VERSION = "1.10.20";

const AuthContext = createContext(null);
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
const AUTH_REDIRECT_URL = "https://liorven.vercel.app";

const organizationManagementNavIds = new Set(["finance", "payroll", "staff_attendance", "staff_reviews", "staff_contracts", "staff_profiles", "recruitment", "org_structure", "academy_members"]);
const hiddenNonCoreNavIds = new Set(["finance", "payroll", "staff_attendance", "staff_reviews", "staff_contracts", "staff_profiles", "recruitment", "org_structure"]);

const navItems = [
  { id: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { id: "search", label: "محرك البحث الشامل", icon: Search },
  { id: "platform_admin", label: "إدارة LIORVEN المركزية", icon: ShieldCheck, ownerOnly: true },
  { id: "club_affiliation_links", label: "ربط انتماءات اللاعبين بالأندية", icon: Trophy, ownerOnly: true },
  { id: "pages_network", label: "صفحات الأندية والأخبار", icon: Newspaper },
  { id: "ads", label: "الإعلانات والرعاية", icon: Megaphone, ownerOnly: true },
  { id: "commercial_network", label: "شبكة الفيتنس والمحلات", icon: Store },
  { id: "physiotherapy", label: "شبكة العلاج الطبيعي", icon: Stethoscope },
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
  { id: "player_media", label: "مكتبة ملفات اللاعبين", icon: Images },
  { id: "official_docs", label: "المستندات الرسمية", icon: FileText },
  { id: "highlight_reels", label: "فيديوهات اللاعبين للأندية", icon: Video },
  { id: "photographers", label: "شبكة المصورين الرياضيين", icon: Camera },
  { id: "coaches", label: "المدربون", icon: ClipboardList },
  { id: "training_schedule", label: "جدول التدريبات والحصص", icon: CalendarDays },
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

const LANGUAGE_OPTIONS = [
  {code:"ar",label:"العربية",dir:"rtl"},{code:"en",label:"English",dir:"ltr"},{code:"fr",label:"Français",dir:"ltr"},
  {code:"es",label:"Español",dir:"ltr"},{code:"de",label:"Deutsch",dir:"ltr"},{code:"it",label:"Italiano",dir:"ltr"},
  {code:"pt",label:"Português",dir:"ltr"},{code:"tr",label:"Türkçe",dir:"ltr"},{code:"ru",label:"Русский",dir:"ltr"},{code:"zh",label:"中文",dir:"ltr"}
];
const NAV_TRANSLATIONS = {
  en:{dashboard:"Dashboard",search:"Global Search",platform_admin:"LIORVEN Administration",club_affiliation_links:"Player Club Linking",pages_network:"Club Pages & News",ads:"Advertising & Sponsorship",commercial_network:"Fitness & Sports Shops",physiotherapy:"Physiotherapy Network",doctors:"Doctors Network",security:"Security & Sessions",notifications:"Notifications",social:"Messages & Communication",academies:"Academies & Branches",teams:"Teams",players:"Players",player_media:"Player Media Library",official_docs:"Official Documents",highlight_reels:"Player Highlight Videos",photographers:"Sports Photographers",coaches:"Coaches",training_schedule:"Training Schedule",attendance:"Attendance",matches:"Matches & Tournaments",updates:"Updates"},
  fr:{dashboard:"Tableau de bord",search:"Recherche globale",platform_admin:"Administration LIORVEN",club_affiliation_links:"Liaison joueurs-clubs",pages_network:"Pages des clubs et actualités",ads:"Publicité et sponsoring",commercial_network:"Fitness et boutiques sportives",physiotherapy:"Réseau de physiothérapie",doctors:"Réseau de médecins",security:"Sécurité et sessions",notifications:"Notifications",social:"Messages et communication",academies:"Académies et branches",teams:"Équipes",players:"Joueurs",player_media:"Médias des joueurs",official_docs:"Documents officiels",highlight_reels:"Vidéos des joueurs",photographers:"Photographes sportifs",coaches:"Entraîneurs",training_schedule:"Planning d'entraînement",attendance:"Présence",matches:"Matchs et tournois",updates:"Mises à jour"},
  es:{dashboard:"Panel",search:"Búsqueda global",platform_admin:"Administración LIORVEN",club_affiliation_links:"Vincular jugadores y clubes",pages_network:"Páginas de clubes y noticias",ads:"Publicidad y patrocinio",commercial_network:"Fitness y tiendas deportivas",physiotherapy:"Red de fisioterapia",doctors:"Red de médicos",security:"Seguridad y sesiones",notifications:"Notificaciones",social:"Mensajes y comunicación",academies:"Academias y sucursales",teams:"Equipos",players:"Jugadores",player_media:"Archivos multimedia",official_docs:"Documentos oficiales",highlight_reels:"Vídeos destacados",photographers:"Fotógrafos deportivos",coaches:"Entrenadores",training_schedule:"Horario de entrenamiento",attendance:"Asistencia",matches:"Partidos y torneos",updates:"Actualizaciones"},
  de:{dashboard:"Dashboard",search:"Globale Suche",platform_admin:"LIORVEN-Verwaltung",club_affiliation_links:"Spieler-Vereinsverknüpfung",pages_network:"Vereinsseiten und Nachrichten",ads:"Werbung und Sponsoring",commercial_network:"Fitness und Sportgeschäfte",physiotherapy:"Physiotherapie-Netzwerk",doctors:"Ärztenetzwerk",security:"Sicherheit und Sitzungen",notifications:"Benachrichtigungen",social:"Nachrichten und Kommunikation",academies:"Akademien und Zweigstellen",teams:"Teams",players:"Spieler",player_media:"Spielermedien",official_docs:"Offizielle Dokumente",highlight_reels:"Spieler-Highlights",photographers:"Sportfotografen",coaches:"Trainer",training_schedule:"Trainingsplan",attendance:"Anwesenheit",matches:"Spiele und Turniere",updates:"Aktuelles"},
  it:{dashboard:"Dashboard",search:"Ricerca globale",platform_admin:"Amministrazione LIORVEN",club_affiliation_links:"Collegamento giocatori-club",pages_network:"Pagine dei club e notizie",ads:"Pubblicità e sponsorizzazioni",commercial_network:"Fitness e negozi sportivi",physiotherapy:"Rete di fisioterapia",doctors:"Rete medica",security:"Sicurezza e sessioni",notifications:"Notifiche",social:"Messaggi e comunicazione",academies:"Accademie e filiali",teams:"Squadre",players:"Giocatori",player_media:"Media dei giocatori",official_docs:"Documenti ufficiali",highlight_reels:"Video dei giocatori",photographers:"Fotografi sportivi",coaches:"Allenatori",training_schedule:"Programma allenamenti",attendance:"Presenze",matches:"Partite e tornei",updates:"Aggiornamenti"},
  pt:{dashboard:"Painel",search:"Pesquisa global",platform_admin:"Administração LIORVEN",club_affiliation_links:"Vínculo jogador-clube",pages_network:"Páginas de clubes e notícias",ads:"Publicidade e patrocínio",commercial_network:"Fitness e lojas esportivas",physiotherapy:"Rede de fisioterapia",doctors:"Rede médica",security:"Segurança e sessões",notifications:"Notificações",social:"Mensagens e comunicação",academies:"Academias e filiais",teams:"Equipes",players:"Jogadores",player_media:"Mídia dos jogadores",official_docs:"Documentos oficiais",highlight_reels:"Vídeos dos jogadores",photographers:"Fotógrafos esportivos",coaches:"Treinadores",training_schedule:"Agenda de treinos",attendance:"Presença",matches:"Jogos e torneios",updates:"Atualizações"},
  tr:{dashboard:"Kontrol Paneli",search:"Genel Arama",platform_admin:"LIORVEN Yönetimi",club_affiliation_links:"Oyuncu-Kulüp Bağlantısı",pages_network:"Kulüp Sayfaları ve Haberler",ads:"Reklam ve Sponsorluk",commercial_network:"Fitness ve Spor Mağazaları",physiotherapy:"Fizyoterapi Ağı",doctors:"Doktor Ağı",security:"Güvenlik ve Oturumlar",notifications:"Bildirimler",social:"Mesajlar ve İletişim",academies:"Akademiler ve Şubeler",teams:"Takımlar",players:"Oyuncular",player_media:"Oyuncu Medyası",official_docs:"Resmî Belgeler",highlight_reels:"Oyuncu Videoları",photographers:"Spor Fotoğrafçıları",coaches:"Antrenörler",training_schedule:"Antrenman Programı",attendance:"Yoklama",matches:"Maçlar ve Turnuvalar",updates:"Güncellemeler"},
  ru:{dashboard:"Панель управления",search:"Глобальный поиск",platform_admin:"Управление LIORVEN",club_affiliation_links:"Связь игроков с клубами",pages_network:"Страницы клубов и новости",ads:"Реклама и спонсорство",commercial_network:"Фитнес и спортивные магазины",physiotherapy:"Физиотерапия",doctors:"Сеть врачей",security:"Безопасность и сеансы",notifications:"Уведомления",social:"Сообщения и связь",academies:"Академии и филиалы",teams:"Команды",players:"Игроки",player_media:"Медиа игроков",official_docs:"Официальные документы",highlight_reels:"Видео игроков",photographers:"Спортивные фотографы",coaches:"Тренеры",training_schedule:"Расписание тренировок",attendance:"Посещаемость",matches:"Матчи и турниры",updates:"Обновления"},
  zh:{dashboard:"控制面板",search:"全局搜索",platform_admin:"LIORVEN 管理",club_affiliation_links:"球员俱乐部关联",pages_network:"俱乐部页面与新闻",ads:"广告与赞助",commercial_network:"健身与体育商店",physiotherapy:"物理治疗网络",doctors:"医生网络",security:"安全与会话",notifications:"通知",social:"消息与沟通",academies:"学院与分部",teams:"球队",players:"球员",player_media:"球员媒体",official_docs:"官方文件",highlight_reels:"球员精彩视频",photographers:"体育摄影师",coaches:"教练",training_schedule:"训练安排",attendance:"出勤",matches:"比赛与锦标赛",updates:"更新"}
};

// Complete the navigation dictionary so every visible navigation item has a label
// in each supported language instead of silently falling back to Arabic.
Object.assign(NAV_TRANSLATIONS, {
  en:{behavioral_support:"Behavior Change Support",mental_health:"Mental Health Network",support_network_admin:"Private Support Networks",support_promotion:"Promotion Request",academy_members:"Academy Members",branch_reports:"Branch & Department Reports",branch_scopes:"Branch Manager Scopes",access_control:"Permissions Governance",accounts:"Accounts & Roles"},
  fr:{behavioral_support:"Accompagnement comportemental",mental_health:"Réseau de santé mentale",support_network_admin:"Réseaux de soutien privés",support_promotion:"Demande de promotion",academy_members:"Membres de l’académie",branch_reports:"Rapports des branches et services",branch_scopes:"Périmètres des responsables de branche",access_control:"Gouvernance des autorisations",accounts:"Comptes et rôles"},
  es:{behavioral_support:"Apoyo para el cambio de conducta",mental_health:"Red de salud mental",support_network_admin:"Redes de apoyo privadas",support_promotion:"Solicitud de promoción",academy_members:"Miembros de la academia",branch_reports:"Informes de sucursales y departamentos",branch_scopes:"Ámbitos de responsables de sucursal",access_control:"Gobernanza de permisos",accounts:"Cuentas y roles"},
  de:{behavioral_support:"Unterstützung bei Verhaltensänderungen",mental_health:"Netzwerk für psychische Gesundheit",support_network_admin:"Private Unterstützungsnetzwerke",support_promotion:"Werbeanfrage",academy_members:"Akademiemitglieder",branch_reports:"Berichte der Filialen und Abteilungen",branch_scopes:"Zuständigkeiten der Filialleitungen",access_control:"Berechtigungsverwaltung",accounts:"Konten und Rollen"},
  it:{behavioral_support:"Supporto al cambiamento comportamentale",mental_health:"Rete per la salute mentale",support_network_admin:"Reti di supporto private",support_promotion:"Richiesta di promozione",academy_members:"Membri dell’accademia",branch_reports:"Report di filiali e reparti",branch_scopes:"Ambiti dei responsabili di filiale",access_control:"Governance delle autorizzazioni",accounts:"Account e ruoli"},
  pt:{behavioral_support:"Apoio à mudança comportamental",mental_health:"Rede de saúde mental",support_network_admin:"Redes de apoio privadas",support_promotion:"Pedido de promoção",academy_members:"Membros da academia",branch_reports:"Relatórios de filiais e departamentos",branch_scopes:"Escopos dos gestores de filial",access_control:"Governança de permissões",accounts:"Contas e funções"},
  tr:{behavioral_support:"Davranış Değişikliği Desteği",mental_health:"Ruh Sağlığı Ağı",support_network_admin:"Özel Destek Ağları",support_promotion:"Tanıtım Talebi",academy_members:"Akademi Üyeleri",branch_reports:"Şube ve Departman Raporları",branch_scopes:"Şube Yöneticisi Yetki Alanları",access_control:"İzin Yönetimi",accounts:"Hesaplar ve Roller"},
  ru:{behavioral_support:"Поддержка изменения поведения",mental_health:"Сеть психологического здоровья",support_network_admin:"Частные сети поддержки",support_promotion:"Запрос на продвижение",academy_members:"Участники академии",branch_reports:"Отчёты филиалов и отделов",branch_scopes:"Области ответственности руководителей филиалов",access_control:"Управление разрешениями",accounts:"Учётные записи и роли"},
  zh:{behavioral_support:"行为改变支持",mental_health:"心理健康网络",support_network_admin:"私人支持网络",support_promotion:"推广申请",academy_members:"学院成员",branch_reports:"分支机构与部门报告",branch_scopes:"分支经理权限范围",access_control:"权限治理",accounts:"账户与角色"}
});
const COMMUNICATION_TEXT = {
  en:{title:"Messages, Calls & Voicemail",description:"Private inbox, contact requests and voicemail after unanswered calls.",refresh:"Refresh",inbox:"Inbox",requests:"Contact Requests",calls:"Call History",voicemail:"Voicemail",directory:"Find Players",open:"Open inbox",send:"Send",placeholder:"Write a message...",noInbox:"No messages yet.",noRequests:"No pending contact requests.",incoming:"Incoming Voicemail",missed:"Missed Calls",record:"Record voicemail",stop:"Stop recording",sendVoice:"Send voicemail",listen:"Listen",search:"Search",request:"Send contact request"},
  fr:{title:"Messages, appels et messagerie vocale",description:"Boîte privée, demandes de contact et messages vocaux après les appels sans réponse.",refresh:"Actualiser",inbox:"Boîte de réception",requests:"Demandes de contact",calls:"Historique des appels",voicemail:"Messagerie vocale",directory:"Trouver des joueurs",open:"Ouvrir la boîte",send:"Envoyer",placeholder:"Écrire un message...",noInbox:"Aucun message.",noRequests:"Aucune demande en attente.",incoming:"Messages vocaux reçus",missed:"Appels manqués",record:"Enregistrer un message vocal",stop:"Arrêter",sendVoice:"Envoyer le message vocal",listen:"Écouter",search:"Rechercher",request:"Envoyer une demande"},
  es:{title:"Mensajes, llamadas y buzón de voz",description:"Bandeja privada, solicitudes de contacto y mensajes de voz tras llamadas sin respuesta.",refresh:"Actualizar",inbox:"Bandeja de entrada",requests:"Solicitudes de contacto",calls:"Historial de llamadas",voicemail:"Buzón de voz",directory:"Buscar jugadores",open:"Abrir bandeja",send:"Enviar",placeholder:"Escribe un mensaje...",noInbox:"Aún no hay mensajes.",noRequests:"No hay solicitudes pendientes.",incoming:"Buzón de voz recibido",missed:"Llamadas perdidas",record:"Grabar mensaje de voz",stop:"Detener",sendVoice:"Enviar mensaje de voz",listen:"Escuchar",search:"Buscar",request:"Enviar solicitud"},
  de:{title:"Nachrichten, Anrufe und Mailbox",description:"Privater Posteingang, Kontaktanfragen und Sprachnachrichten nach unbeantworteten Anrufen.",refresh:"Aktualisieren",inbox:"Posteingang",requests:"Kontaktanfragen",calls:"Anrufverlauf",voicemail:"Mailbox",directory:"Spieler finden",open:"Posteingang öffnen",send:"Senden",placeholder:"Nachricht schreiben...",noInbox:"Noch keine Nachrichten.",noRequests:"Keine offenen Anfragen.",incoming:"Eingehende Mailbox",missed:"Verpasste Anrufe",record:"Sprachnachricht aufnehmen",stop:"Aufnahme stoppen",sendVoice:"Sprachnachricht senden",listen:"Anhören",search:"Suchen",request:"Kontaktanfrage senden"},
  it:{title:"Messaggi, chiamate e segreteria",description:"Posta privata, richieste di contatto e messaggi vocali dopo chiamate senza risposta.",refresh:"Aggiorna",inbox:"Posta in arrivo",requests:"Richieste di contatto",calls:"Cronologia chiamate",voicemail:"Segreteria",directory:"Cerca giocatori",open:"Apri posta",send:"Invia",placeholder:"Scrivi un messaggio...",noInbox:"Nessun messaggio.",noRequests:"Nessuna richiesta in sospeso.",incoming:"Messaggi vocali ricevuti",missed:"Chiamate perse",record:"Registra messaggio vocale",stop:"Ferma registrazione",sendVoice:"Invia messaggio vocale",listen:"Ascolta",search:"Cerca",request:"Invia richiesta"},
  pt:{title:"Mensagens, chamadas e correio de voz",description:"Caixa privada, pedidos de contato e mensagens de voz após chamadas não atendidas.",refresh:"Atualizar",inbox:"Caixa de entrada",requests:"Pedidos de contato",calls:"Histórico de chamadas",voicemail:"Correio de voz",directory:"Encontrar jogadores",open:"Abrir caixa",send:"Enviar",placeholder:"Escreva uma mensagem...",noInbox:"Ainda não há mensagens.",noRequests:"Nenhum pedido pendente.",incoming:"Correio de voz recebido",missed:"Chamadas perdidas",record:"Gravar mensagem de voz",stop:"Parar gravação",sendVoice:"Enviar correio de voz",listen:"Ouvir",search:"Pesquisar",request:"Enviar pedido de contato"},
  tr:{title:"Mesajlar, Aramalar ve Sesli Mesaj",description:"Özel gelen kutusu, iletişim istekleri ve yanıtsız aramalardan sonra sesli mesaj.",refresh:"Yenile",inbox:"Gelen Kutusu",requests:"İletişim İstekleri",calls:"Arama Geçmişi",voicemail:"Sesli Mesaj",directory:"Oyuncu Bul",open:"Gelen kutusunu aç",send:"Gönder",placeholder:"Mesaj yaz...",noInbox:"Henüz mesaj yok.",noRequests:"Bekleyen istek yok.",incoming:"Gelen sesli mesajlar",missed:"Cevapsız aramalar",record:"Sesli mesaj kaydet",stop:"Kaydı durdur",sendVoice:"Sesli mesaj gönder",listen:"Dinle",search:"Ara",request:"İletişim isteği gönder"},
  ru:{title:"Сообщения, звонки и голосовая почта",description:"Личная почта, запросы на связь и голосовые сообщения после пропущенных звонков.",refresh:"Обновить",inbox:"Входящие",requests:"Запросы на связь",calls:"История звонков",voicemail:"Голосовая почта",directory:"Найти игроков",open:"Открыть входящие",send:"Отправить",placeholder:"Напишите сообщение...",noInbox:"Сообщений пока нет.",noRequests:"Нет ожидающих запросов.",incoming:"Входящая голосовая почта",missed:"Пропущенные звонки",record:"Записать голосовое сообщение",stop:"Остановить запись",sendVoice:"Отправить голосовое сообщение",listen:"Прослушать",search:"Поиск",request:"Отправить запрос"},
  zh:{title:"消息、通话与语音信箱",description:"私人收件箱、联系请求以及未接来电后的语音留言。",refresh:"刷新",inbox:"收件箱",requests:"联系请求",calls:"通话记录",voicemail:"语音信箱",directory:"查找球员",open:"打开收件箱",send:"发送",placeholder:"输入消息...",noInbox:"暂无消息。",noRequests:"没有待处理请求。",incoming:"收到的语音留言",missed:"未接来电",record:"录制语音留言",stop:"停止录制",sendVoice:"发送语音留言",listen:"收听",search:"搜索",request:"发送联系请求"}
};
const COMMUNICATION_EXTRA_TEXT = {
  ar:{status:"حالة التواصل",loading:"جارٍ تحميل الرسائل...",inboxHeading:"الرسائل الواردة",inboxDesc:"الأحدث أولًا. افتح المحادثة لعرض الرسائل وتأكيد قراءتها.",emptyInbox:"لا توجد رسائل واردة حتى الآن.",convoDefault:"المحادثة",openMessage:"افتح رسالة",privateOnly:"المراسلات خاصة بين أطراف المحادثة فقط.",chooseInbox:"اختر محادثة من صندوق الوارد.",readStatus:"مقروء",deliveredStatus:"تم التسليم",sentStatus:"تم الإرسال",requestsHeading:"طلبات التواصل",requestsDesc:"لا تُفتح محادثة جديدة إلا بعد موافقة الطرف المستلم.",emptyRequests:"لا توجد طلبات تواصل معلقة.",accept:"قبول وفتح المحادثة",reject:"رفض",callsHeading:"سجل المكالمات",callsDesc:"سجل مكالمات حسابك الصوتية والمرئية.",outgoingCall:"اتصال صادر",incomingCall:"اتصال وارد",video:"فيديو",audio:"صوت",ended:"انتهت",missedStatus:"لم يتم الرد",rejectedStatus:"مرفوضة",cancelledStatus:"ملغاة",acceptedStatus:"جارية",ringingStatus:"ترن",noCallHistory:"لا يوجد سجل مكالمات حتى الآن.",incomingVoicemail:"البريد الصوتي الوارد",voicemailDesc:"رسائل من المتصلين بعد عدم الرد على مكالماتهم.",noIncomingVoicemail:"لا توجد رسائل صوتية واردة.",listened:"تم الاستماع",new:"جديدة",voiceMessage:"رسالة صوتية",missedCallsHeading:"المكالمات الفائتة",missedCallsDesc:"يمكنك ترك رسالة صوتية منفصلة بعد مكالمة لم يتم الرد عليها.",noEligibleMissed:"لا توجد مكالمات فائتة مؤهلة للبريد الصوتي.",noReply:"لم يرد",accountOwner:"صاحب الحساب",sentVoicemailHeading:"البريد الصوتي المرسل",recipient:"المستلم",directoryHeading:"البحث في ملفات اللاعبين العامة",directoryDesc:"يعرض الملفات العامة المعتمدة فقط، ولا يكشف بيانات الاتصال أو المستندات الخاصة.",queryPlaceholder:"اسم اللاعب أو المركز أو المواصفات...",noPhoneNote:"لا تظهر بيانات الهاتف أو واتساب أو المستندات الخاصة. ملفات البحث عامة ومعتمدة فقط، وطلب التواصل لا يفتح محادثة قبل موافقة صاحب الحساب.",playerFallback:"لاعب LIORVEN",positionUnknown:"المركز غير محدد",ageUnknown:"السن غير متاح",years:"سنة",nationalityUnknown:"الجنسية غير محددة",footUnknown:"القدم غير محددة",sendRequest:"إرسال طلب تواصل",seconds:"ثانية",minutesDeducted:"دقيقة مخصومة",loginRequired:"يلزم تسجيل الدخول لتشغيل الرسائل.",loadPartial:"تعذر تحميل بعض أقسام التواصل: ",loadMessagesError:"تعذر تحميل الرسائل: ",sendMessageError:"تعذر إرسال الرسالة: ",contactError:"تعذر تنفيذ طلب التواصل: ",requestAccepted:"تم قبول الطلب وفتح المحادثة.",requestRejected:"تم رفض طلب التواصل.",minTwoChars:"اكتب حرفين على الأقل للبحث.",searchError:"تعذر البحث في ملفات اللاعبين العامة: ",noPublicProfiles:"لا توجد ملفات عامة مطابقة.",requestSent:"تم إرسال طلب التواصل. لن تُفتح المحادثة قبل قبول صاحب الحساب.",recordLimit:"التسجيل بحد أقصى 3 دقائق. اضغط إيقاف عند الانتهاء.",micError:"تعذر تشغيل الميكروفون. راجع الإذن واتصال HTTPS.",voicemailUploadError:"تعذر رفع البريد الصوتي: ",voicemailSaveError:"تعذر حفظ البريد الصوتي: ",voicemailSent:"تم إرسال البريد الصوتي إلى الطرف الآخر.",voicemailOpenError:"تعذر فتح البريد الصوتي: ",audioPlayError:"تعذر تشغيل الملف الصوتي على هذا الجهاز.",newConversation:"محادثة جديدة"},
  en:{status:"Communication status",loading:"Loading messages...",inboxHeading:"Inbox",inboxDesc:"Newest first. Open a conversation to view messages and mark them as read.",emptyInbox:"No incoming messages yet.",convoDefault:"Conversation",openMessage:"Open a message",privateOnly:"Messages are private to conversation participants.",chooseInbox:"Choose a conversation from your inbox.",readStatus:"Read",deliveredStatus:"Delivered",sentStatus:"Sent",requestsHeading:"Contact requests",requestsDesc:"A new conversation opens only after the recipient approves.",emptyRequests:"No pending contact requests.",accept:"Accept and open conversation",reject:"Decline",callsHeading:"Call history",callsDesc:"Your audio and video call history.",outgoingCall:"Outgoing call",incomingCall:"Incoming call",video:"Video",audio:"Audio",ended:"Ended",missedStatus:"Missed",rejectedStatus:"Declined",cancelledStatus:"Cancelled",acceptedStatus:"In progress",ringingStatus:"Ringing",noCallHistory:"No call history yet.",incomingVoicemail:"Incoming voicemail",voicemailDesc:"Messages left by callers when you did not answer.",noIncomingVoicemail:"No incoming voicemails.",listened:"Listened",new:"New",voiceMessage:"Voice message",missedCallsHeading:"Missed calls",missedCallsDesc:"Leave a separate voice message after an unanswered call.",noEligibleMissed:"No missed calls eligible for voicemail.",noReply:"No answer from",accountOwner:"account owner",sentVoicemailHeading:"Sent voicemails",recipient:"Recipient",directoryHeading:"Search public player profiles",directoryDesc:"Only approved public profiles appear. Contact details and private documents are never shown.",queryPlaceholder:"Player name, position or specifications...",noPhoneNote:"Phone numbers, WhatsApp details and private documents are hidden. Search results include approved public profiles only; a conversation opens only after the account owner accepts.",playerFallback:"LIORVEN player",positionUnknown:"Position not specified",ageUnknown:"Age unavailable",years:"years",nationalityUnknown:"Nationality not specified",footUnknown:"Preferred foot not specified",sendRequest:"Send contact request",seconds:"sec",minutesDeducted:"min billed",loginRequired:"Sign in to use messaging.",loadPartial:"Could not load some communication sections: ",loadMessagesError:"Could not load messages: ",sendMessageError:"Could not send message: ",contactError:"Could not process contact request: ",requestAccepted:"Request accepted and conversation opened.",requestRejected:"Contact request declined.",minTwoChars:"Enter at least two characters to search.",searchError:"Could not search public player profiles: ",noPublicProfiles:"No matching public profiles.",requestSent:"Contact request sent. The conversation will open only after the account owner accepts.",recordLimit:"Recording is limited to 3 minutes. Press Stop when finished.",micError:"Could not access the microphone. Check permission and HTTPS connection.",voicemailUploadError:"Could not upload voicemail: ",voicemailSaveError:"Could not save voicemail: ",voicemailSent:"Voicemail sent to the other participant.",voicemailOpenError:"Could not open voicemail: ",audioPlayError:"This device could not play the audio file.",newConversation:"New conversation"},
  fr:{status:"État de la communication",loading:"Chargement des messages...",inboxHeading:"Boîte de réception",inboxDesc:"Les plus récents d’abord. Ouvrez une conversation pour lire les messages et les marquer comme lus.",emptyInbox:"Aucun message reçu pour le moment.",convoDefault:"Conversation",openMessage:"Ouvrir un message",privateOnly:"Les messages sont privés aux participants de la conversation.",chooseInbox:"Choisissez une conversation dans la boîte de réception.",readStatus:"Lu",deliveredStatus:"Distribué",sentStatus:"Envoyé",requestsHeading:"Demandes de contact",requestsDesc:"Une nouvelle conversation ne s’ouvre qu’après l’accord du destinataire.",emptyRequests:"Aucune demande de contact en attente.",accept:"Accepter et ouvrir la conversation",reject:"Refuser",callsHeading:"Historique des appels",callsDesc:"Historique de vos appels audio et vidéo.",outgoingCall:"Appel sortant",incomingCall:"Appel entrant",video:"Vidéo",audio:"Audio",ended:"Terminé",missedStatus:"Manqué",rejectedStatus:"Refusé",cancelledStatus:"Annulé",acceptedStatus:"En cours",ringingStatus:"Sonnerie",noCallHistory:"Aucun historique d’appel.",incomingVoicemail:"Messages vocaux reçus",voicemailDesc:"Messages laissés par les appelants lorsque vous ne répondez pas.",noIncomingVoicemail:"Aucun message vocal reçu.",listened:"Écouté",new:"Nouveau",voiceMessage:"Message vocal",missedCallsHeading:"Appels manqués",missedCallsDesc:"Laissez un message vocal distinct après un appel sans réponse.",noEligibleMissed:"Aucun appel manqué ne permet de laisser un message vocal.",noReply:"Sans réponse de",accountOwner:"titulaire du compte",sentVoicemailHeading:"Messages vocaux envoyés",recipient:"Destinataire",directoryHeading:"Rechercher des profils publics de joueurs",directoryDesc:"Seuls les profils publics approuvés apparaissent. Les coordonnées et documents privés restent masqués.",queryPlaceholder:"Nom du joueur, poste ou caractéristiques...",noPhoneNote:"Les numéros de téléphone, coordonnées WhatsApp et documents privés sont masqués. Seuls les profils publics approuvés apparaissent ; une conversation ne s’ouvre qu’après acceptation.",playerFallback:"Joueur LIORVEN",positionUnknown:"Poste non précisé",ageUnknown:"Âge indisponible",years:"ans",nationalityUnknown:"Nationalité non précisée",footUnknown:"Pied préféré non précisé",sendRequest:"Envoyer une demande de contact",seconds:"s",minutesDeducted:"min facturées",loginRequired:"Connectez-vous pour utiliser la messagerie.",loadPartial:"Certaines sections de communication n’ont pas pu être chargées : ",loadMessagesError:"Impossible de charger les messages : ",sendMessageError:"Impossible d’envoyer le message : ",contactError:"Impossible de traiter la demande de contact : ",requestAccepted:"Demande acceptée et conversation ouverte.",requestRejected:"Demande de contact refusée.",minTwoChars:"Saisissez au moins deux caractères pour rechercher.",searchError:"Impossible de rechercher les profils publics : ",noPublicProfiles:"Aucun profil public correspondant.",requestSent:"Demande envoyée. La conversation ne s’ouvrira qu’après acceptation.",recordLimit:"L’enregistrement est limité à 3 minutes. Appuyez sur Arrêter à la fin.",micError:"Impossible d’accéder au microphone. Vérifiez l’autorisation et HTTPS.",voicemailUploadError:"Impossible de téléverser le message vocal : ",voicemailSaveError:"Impossible d’enregistrer le message vocal : ",voicemailSent:"Message vocal envoyé à l’autre participant.",voicemailOpenError:"Impossible d’ouvrir le message vocal : ",audioPlayError:"Cet appareil ne peut pas lire le fichier audio.",newConversation:"Nouvelle conversation"},
  es:{status:"Estado de comunicación",loading:"Cargando mensajes...",inboxHeading:"Bandeja de entrada",inboxDesc:"Primero los más recientes. Abre una conversación para ver los mensajes y marcarlos como leídos.",emptyInbox:"Todavía no hay mensajes recibidos.",convoDefault:"Conversación",openMessage:"Abrir un mensaje",privateOnly:"Los mensajes son privados para los participantes de la conversación.",chooseInbox:"Elige una conversación de la bandeja de entrada.",readStatus:"Leído",deliveredStatus:"Entregado",sentStatus:"Enviado",requestsHeading:"Solicitudes de contacto",requestsDesc:"La conversación solo se abre cuando el destinatario acepta.",emptyRequests:"No hay solicitudes de contacto pendientes.",accept:"Aceptar y abrir conversación",reject:"Rechazar",callsHeading:"Historial de llamadas",callsDesc:"Historial de tus llamadas de audio y vídeo.",outgoingCall:"Llamada saliente",incomingCall:"Llamada entrante",video:"Vídeo",audio:"Audio",ended:"Finalizada",missedStatus:"Perdida",rejectedStatus:"Rechazada",cancelledStatus:"Cancelada",acceptedStatus:"En curso",ringingStatus:"Llamando",noCallHistory:"Todavía no hay historial de llamadas.",incomingVoicemail:"Mensajes de voz recibidos",voicemailDesc:"Mensajes dejados por quienes llamaron cuando no respondiste.",noIncomingVoicemail:"No hay mensajes de voz recibidos.",listened:"Escuchado",new:"Nuevo",voiceMessage:"Mensaje de voz",missedCallsHeading:"Llamadas perdidas",missedCallsDesc:"Puedes dejar un mensaje de voz después de una llamada sin respuesta.",noEligibleMissed:"No hay llamadas perdidas aptas para dejar un mensaje de voz.",noReply:"No respondió",accountOwner:"el titular de la cuenta",sentVoicemailHeading:"Mensajes de voz enviados",recipient:"Destinatario",directoryHeading:"Buscar perfiles públicos de jugadores",directoryDesc:"Solo aparecen perfiles públicos aprobados. No se muestran datos de contacto ni documentos privados.",queryPlaceholder:"Nombre del jugador, posición o características...",noPhoneNote:"Los teléfonos, datos de WhatsApp y documentos privados permanecen ocultos. Solo aparecen perfiles públicos aprobados; la conversación se abre únicamente tras la aceptación del titular.",playerFallback:"Jugador LIORVEN",positionUnknown:"Posición no especificada",ageUnknown:"Edad no disponible",years:"años",nationalityUnknown:"Nacionalidad no especificada",footUnknown:"Pie preferido no especificado",sendRequest:"Enviar solicitud de contacto",seconds:"s",minutesDeducted:"min facturados",loginRequired:"Inicia sesión para usar los mensajes.",loadPartial:"No se pudieron cargar algunas secciones de comunicación: ",loadMessagesError:"No se pudieron cargar los mensajes: ",sendMessageError:"No se pudo enviar el mensaje: ",contactError:"No se pudo procesar la solicitud de contacto: ",requestAccepted:"Solicitud aceptada y conversación abierta.",requestRejected:"Solicitud de contacto rechazada.",minTwoChars:"Escribe al menos dos caracteres para buscar.",searchError:"No se pudieron buscar perfiles públicos: ",noPublicProfiles:"No hay perfiles públicos coincidentes.",requestSent:"Solicitud enviada. La conversación se abrirá solo cuando el titular acepte.",recordLimit:"La grabación está limitada a 3 minutos. Pulsa Detener al terminar.",micError:"No se pudo acceder al micrófono. Comprueba el permiso y la conexión HTTPS.",voicemailUploadError:"No se pudo subir el mensaje de voz: ",voicemailSaveError:"No se pudo guardar el mensaje de voz: ",voicemailSent:"Mensaje de voz enviado a la otra persona.",voicemailOpenError:"No se pudo abrir el mensaje de voz: ",audioPlayError:"Este dispositivo no pudo reproducir el archivo de audio.",newConversation:"Nueva conversación"},
  de:{status:"Kommunikationsstatus",loading:"Nachrichten werden geladen...",inboxHeading:"Posteingang",inboxDesc:"Neueste zuerst. Öffne einen Chat, um Nachrichten anzusehen und als gelesen zu markieren.",emptyInbox:"Noch keine eingegangenen Nachrichten.",convoDefault:"Unterhaltung",openMessage:"Nachricht öffnen",privateOnly:"Nachrichten sind nur für die Gesprächsteilnehmer sichtbar.",chooseInbox:"Wähle eine Unterhaltung aus deinem Posteingang.",readStatus:"Gelesen",deliveredStatus:"Zugestellt",sentStatus:"Gesendet",requestsHeading:"Kontaktanfragen",requestsDesc:"Ein neuer Chat wird erst nach Zustimmung des Empfängers geöffnet.",emptyRequests:"Keine offenen Kontaktanfragen.",accept:"Annehmen und Chat öffnen",reject:"Ablehnen",callsHeading:"Anrufverlauf",callsDesc:"Verlauf deiner Audio- und Videoanrufe.",outgoingCall:"Ausgehender Anruf",incomingCall:"Eingehender Anruf",video:"Video",audio:"Audio",ended:"Beendet",missedStatus:"Verpasst",rejectedStatus:"Abgelehnt",cancelledStatus:"Abgebrochen",acceptedStatus:"Aktiv",ringingStatus:"Klingelt",noCallHistory:"Noch kein Anrufverlauf.",incomingVoicemail:"Eingegangene Sprachnachrichten",voicemailDesc:"Nachrichten von Anrufern, wenn du nicht geantwortet hast.",noIncomingVoicemail:"Keine eingegangenen Sprachnachrichten.",listened:"Abgehört",new:"Neu",voiceMessage:"Sprachnachricht",missedCallsHeading:"Verpasste Anrufe",missedCallsDesc:"Nach einem unbeantworteten Anruf kannst du eine separate Sprachnachricht hinterlassen.",noEligibleMissed:"Keine verpassten Anrufe für eine Sprachnachricht vorhanden.",noReply:"Keine Antwort von",accountOwner:"Kontoinhaber",sentVoicemailHeading:"Gesendete Sprachnachrichten",recipient:"Empfänger",directoryHeading:"Öffentliche Spielerprofile suchen",directoryDesc:"Es werden nur genehmigte öffentliche Profile angezeigt. Kontaktdaten und private Dokumente bleiben verborgen.",queryPlaceholder:"Spielername, Position oder Merkmale...",noPhoneNote:"Telefonnummern, WhatsApp-Daten und private Dokumente bleiben verborgen. Nur genehmigte öffentliche Profile werden angezeigt; ein Chat wird erst nach Zustimmung geöffnet.",playerFallback:"LIORVEN-Spieler",positionUnknown:"Position nicht angegeben",ageUnknown:"Alter nicht verfügbar",years:"Jahre",nationalityUnknown:"Nationalität nicht angegeben",footUnknown:"Bevorzugter Fuß nicht angegeben",sendRequest:"Kontaktanfrage senden",seconds:"Sek.",minutesDeducted:"Min. abgerechnet",loginRequired:"Bitte anmelden, um Nachrichten zu verwenden.",loadPartial:"Einige Kommunikationsbereiche konnten nicht geladen werden: ",loadMessagesError:"Nachrichten konnten nicht geladen werden: ",sendMessageError:"Nachricht konnte nicht gesendet werden: ",contactError:"Kontaktanfrage konnte nicht verarbeitet werden: ",requestAccepted:"Anfrage angenommen und Unterhaltung geöffnet.",requestRejected:"Kontaktanfrage abgelehnt.",minTwoChars:"Gib mindestens zwei Zeichen für die Suche ein.",searchError:"Öffentliche Spielerprofile konnten nicht gesucht werden: ",noPublicProfiles:"Keine passenden öffentlichen Profile.",requestSent:"Kontaktanfrage gesendet. Der Chat wird erst nach Zustimmung geöffnet.",recordLimit:"Die Aufnahme ist auf 3 Minuten begrenzt. Drücke zum Beenden auf Stopp.",micError:"Mikrofonzugriff fehlgeschlagen. Prüfe die Berechtigung und HTTPS-Verbindung.",voicemailUploadError:"Sprachnachricht konnte nicht hochgeladen werden: ",voicemailSaveError:"Sprachnachricht konnte nicht gespeichert werden: ",voicemailSent:"Sprachnachricht an den anderen Teilnehmer gesendet.",voicemailOpenError:"Sprachnachricht konnte nicht geöffnet werden: ",audioPlayError:"Dieses Gerät konnte die Audiodatei nicht abspielen.",newConversation:"Neue Unterhaltung"},
  it:{status:"Stato comunicazione",loading:"Caricamento messaggi...",inboxHeading:"Posta in arrivo",inboxDesc:"Prima i più recenti. Apri una conversazione per leggere i messaggi e segnarli come letti.",emptyInbox:"Nessun messaggio ricevuto.",convoDefault:"Conversazione",openMessage:"Apri un messaggio",privateOnly:"I messaggi sono privati e visibili solo ai partecipanti.",chooseInbox:"Scegli una conversazione dalla posta in arrivo.",readStatus:"Letto",deliveredStatus:"Consegnato",sentStatus:"Inviato",requestsHeading:"Richieste di contatto",requestsDesc:"La nuova conversazione si apre solo dopo l’approvazione del destinatario.",emptyRequests:"Nessuna richiesta di contatto in sospeso.",accept:"Accetta e apri la conversazione",reject:"Rifiuta",callsHeading:"Cronologia chiamate",callsDesc:"Cronologia delle chiamate audio e video.",outgoingCall:"Chiamata in uscita",incomingCall:"Chiamata in entrata",video:"Video",audio:"Audio",ended:"Terminata",missedStatus:"Persa",rejectedStatus:"Rifiutata",cancelledStatus:"Annullata",acceptedStatus:"In corso",ringingStatus:"In chiamata",noCallHistory:"Nessuna chiamata registrata.",incomingVoicemail:"Messaggi vocali ricevuti",voicemailDesc:"Messaggi lasciati da chi ha chiamato quando non hai risposto.",noIncomingVoicemail:"Nessun messaggio vocale ricevuto.",listened:"Ascoltato",new:"Nuovo",voiceMessage:"Messaggio vocale",missedCallsHeading:"Chiamate perse",missedCallsDesc:"Puoi lasciare un messaggio vocale separato dopo una chiamata senza risposta.",noEligibleMissed:"Nessuna chiamata persa idonea per un messaggio vocale.",noReply:"Nessuna risposta da",accountOwner:"titolare dell’account",sentVoicemailHeading:"Messaggi vocali inviati",recipient:"Destinatario",directoryHeading:"Cerca profili pubblici dei giocatori",directoryDesc:"Sono mostrati solo i profili pubblici approvati. I contatti e i documenti privati non vengono mostrati.",queryPlaceholder:"Nome giocatore, ruolo o caratteristiche...",noPhoneNote:"Numeri di telefono, dati WhatsApp e documenti privati restano nascosti. Sono mostrati solo profili pubblici approvati; la conversazione si apre solo dopo l’accettazione.",playerFallback:"Giocatore LIORVEN",positionUnknown:"Ruolo non specificato",ageUnknown:"Età non disponibile",years:"anni",nationalityUnknown:"Nazionalità non specificata",footUnknown:"Piede preferito non specificato",sendRequest:"Invia richiesta di contatto",seconds:"sec",minutesDeducted:"min addebitati",loginRequired:"Accedi per usare i messaggi.",loadPartial:"Impossibile caricare alcune sezioni di comunicazione: ",loadMessagesError:"Impossibile caricare i messaggi: ",sendMessageError:"Impossibile inviare il messaggio: ",contactError:"Impossibile elaborare la richiesta di contatto: ",requestAccepted:"Richiesta accettata e conversazione aperta.",requestRejected:"Richiesta di contatto rifiutata.",minTwoChars:"Inserisci almeno due caratteri per cercare.",searchError:"Impossibile cercare i profili pubblici: ",noPublicProfiles:"Nessun profilo pubblico corrispondente.",requestSent:"Richiesta inviata. La conversazione si aprirà solo dopo l’accettazione.",recordLimit:"La registrazione è limitata a 3 minuti. Premi Stop al termine.",micError:"Impossibile accedere al microfono. Controlla i permessi e la connessione HTTPS.",voicemailUploadError:"Impossibile caricare il messaggio vocale: ",voicemailSaveError:"Impossibile salvare il messaggio vocale: ",voicemailSent:"Messaggio vocale inviato all’altro partecipante.",voicemailOpenError:"Impossibile aprire il messaggio vocale: ",audioPlayError:"Questo dispositivo non riesce a riprodurre il file audio.",newConversation:"Nuova conversazione"},
  pt:{status:"Estado da comunicação",loading:"Carregando mensagens...",inboxHeading:"Caixa de entrada",inboxDesc:"Mais recentes primeiro. Abra uma conversa para ver as mensagens e marcá-las como lidas.",emptyInbox:"Ainda não há mensagens recebidas.",convoDefault:"Conversa",openMessage:"Abrir mensagem",privateOnly:"As mensagens são privadas e visíveis apenas aos participantes.",chooseInbox:"Escolha uma conversa na caixa de entrada.",readStatus:"Lida",deliveredStatus:"Entregue",sentStatus:"Enviada",requestsHeading:"Solicitações de contato",requestsDesc:"Uma nova conversa só é aberta após a aprovação do destinatário.",emptyRequests:"Não há solicitações de contato pendentes.",accept:"Aceitar e abrir conversa",reject:"Recusar",callsHeading:"Histórico de chamadas",callsDesc:"Histórico das suas chamadas de áudio e vídeo.",outgoingCall:"Chamada efetuada",incomingCall:"Chamada recebida",video:"Vídeo",audio:"Áudio",ended:"Encerrada",missedStatus:"Perdida",rejectedStatus:"Recusada",cancelledStatus:"Cancelada",acceptedStatus:"Em andamento",ringingStatus:"Chamando",noCallHistory:"Ainda não há histórico de chamadas.",incomingVoicemail:"Mensagens de voz recebidas",voicemailDesc:"Mensagens deixadas por quem ligou quando você não atendeu.",noIncomingVoicemail:"Não há mensagens de voz recebidas.",listened:"Ouvida",new:"Nova",voiceMessage:"Mensagem de voz",missedCallsHeading:"Chamadas perdidas",missedCallsDesc:"Você pode deixar uma mensagem de voz separada após uma chamada não atendida.",noEligibleMissed:"Não há chamadas perdidas elegíveis para correio de voz.",noReply:"Não houve resposta de",accountOwner:"titular da conta",sentVoicemailHeading:"Mensagens de voz enviadas",recipient:"Destinatário",directoryHeading:"Pesquisar perfis públicos de jogadores",directoryDesc:"Apenas perfis públicos aprovados são exibidos. Dados de contato e documentos privados ficam ocultos.",queryPlaceholder:"Nome do jogador, posição ou características...",noPhoneNote:"Telefones, dados do WhatsApp e documentos privados ficam ocultos. Apenas perfis públicos aprovados são exibidos; a conversa só abre após a aceitação.",playerFallback:"Jogador LIORVEN",positionUnknown:"Posição não informada",ageUnknown:"Idade indisponível",years:"anos",nationalityUnknown:"Nacionalidade não informada",footUnknown:"Pé preferido não informado",sendRequest:"Enviar solicitação de contato",seconds:"s",minutesDeducted:"min cobrados",loginRequired:"Entre na conta para usar as mensagens.",loadPartial:"Não foi possível carregar algumas áreas de comunicação: ",loadMessagesError:"Não foi possível carregar as mensagens: ",sendMessageError:"Não foi possível enviar a mensagem: ",contactError:"Não foi possível processar o pedido de contato: ",requestAccepted:"Pedido aceito e conversa aberta.",requestRejected:"Pedido de contato recusado.",minTwoChars:"Digite pelo menos dois caracteres para pesquisar.",searchError:"Não foi possível pesquisar perfis públicos: ",noPublicProfiles:"Nenhum perfil público correspondente.",requestSent:"Pedido enviado. A conversa será aberta somente após a aceitação.",recordLimit:"A gravação é limitada a 3 minutos. Pressione Parar ao terminar.",micError:"Não foi possível acessar o microfone. Verifique a permissão e a conexão HTTPS.",voicemailUploadError:"Não foi possível enviar o correio de voz: ",voicemailSaveError:"Não foi possível salvar o correio de voz: ",voicemailSent:"Correio de voz enviado ao outro participante.",voicemailOpenError:"Não foi possível abrir o correio de voz: ",audioPlayError:"Este dispositivo não conseguiu reproduzir o arquivo de áudio.",newConversation:"Nova conversa"},
  tr:{status:"İletişim durumu",loading:"Mesajlar yükleniyor...",inboxHeading:"Gelen kutusu",inboxDesc:"En yeniler önce. Mesajları görmek ve okundu olarak işaretlemek için konuşmayı açın.",emptyInbox:"Henüz gelen mesaj yok.",convoDefault:"Konuşma",openMessage:"Mesaj aç",privateOnly:"Mesajlar yalnızca konuşma katılımcılarına özeldir.",chooseInbox:"Gelen kutusundan bir konuşma seçin.",readStatus:"Okundu",deliveredStatus:"Teslim edildi",sentStatus:"Gönderildi",requestsHeading:"İletişim istekleri",requestsDesc:"Yeni konuşma yalnızca alıcının onayından sonra açılır.",emptyRequests:"Bekleyen iletişim isteği yok.",accept:"Kabul et ve konuşmayı aç",reject:"Reddet",callsHeading:"Arama geçmişi",callsDesc:"Sesli ve görüntülü arama geçmişiniz.",outgoingCall:"Giden arama",incomingCall:"Gelen arama",video:"Görüntülü",audio:"Sesli",ended:"Sona erdi",missedStatus:"Cevapsız",rejectedStatus:"Reddedildi",cancelledStatus:"İptal edildi",acceptedStatus:"Devam ediyor",ringingStatus:"Çalıyor",noCallHistory:"Henüz arama geçmişi yok.",incomingVoicemail:"Gelen sesli mesajlar",voicemailDesc:"Yanıt vermediğiniz aramalardan sonra bırakılan mesajlar.",noIncomingVoicemail:"Gelen sesli mesaj yok.",listened:"Dinlendi",new:"Yeni",voiceMessage:"Sesli mesaj",missedCallsHeading:"Cevapsız aramalar",missedCallsDesc:"Yanıtsız aramadan sonra ayrı bir sesli mesaj bırakabilirsiniz.",noEligibleMissed:"Sesli mesaj bırakılabilecek cevapsız arama yok.",noReply:"Yanıt vermedi:",accountOwner:"hesap sahibi",sentVoicemailHeading:"Gönderilen sesli mesajlar",recipient:"Alıcı",directoryHeading:"Herkese açık oyuncu profillerini ara",directoryDesc:"Yalnızca onaylı herkese açık profiller gösterilir. İletişim bilgileri ve özel belgeler gösterilmez.",queryPlaceholder:"Oyuncu adı, pozisyon veya özellikler...",noPhoneNote:"Telefon numaraları, WhatsApp bilgileri ve özel belgeler gizlidir. Yalnızca onaylı herkese açık profiller görünür; konuşma hesap sahibinin onayından sonra açılır.",playerFallback:"LIORVEN oyuncusu",positionUnknown:"Pozisyon belirtilmedi",ageUnknown:"Yaş bilgisi yok",years:"yaş",nationalityUnknown:"Uyruk belirtilmedi",footUnknown:"Tercih edilen ayak belirtilmedi",sendRequest:"İletişim isteği gönder",seconds:"sn",minutesDeducted:"dk düşüldü",loginRequired:"Mesajları kullanmak için giriş yapın.",loadPartial:"Bazı iletişim bölümleri yüklenemedi: ",loadMessagesError:"Mesajlar yüklenemedi: ",sendMessageError:"Mesaj gönderilemedi: ",contactError:"İletişim isteği işlenemedi: ",requestAccepted:"İstek kabul edildi ve konuşma açıldı.",requestRejected:"İletişim isteği reddedildi.",minTwoChars:"Aramak için en az iki karakter girin.",searchError:"Herkese açık oyuncu profilleri aranamadı: ",noPublicProfiles:"Eşleşen herkese açık profil yok.",requestSent:"İstek gönderildi. Konuşma yalnızca hesap sahibi kabul edince açılır.",recordLimit:"Kayıt en fazla 3 dakika olabilir. Bitince Durdur'a basın.",micError:"Mikrofona erişilemedi. İzni ve HTTPS bağlantısını kontrol edin.",voicemailUploadError:"Sesli mesaj yüklenemedi: ",voicemailSaveError:"Sesli mesaj kaydedilemedi: ",voicemailSent:"Sesli mesaj diğer katılımcıya gönderildi.",voicemailOpenError:"Sesli mesaj açılamadı: ",audioPlayError:"Bu cihaz ses dosyasını oynatamadı.",newConversation:"Yeni konuşma"},
  ru:{status:"Состояние связи",loading:"Загрузка сообщений...",inboxHeading:"Входящие",inboxDesc:"Сначала новые. Откройте беседу, чтобы просмотреть сообщения и отметить их как прочитанные.",emptyInbox:"Входящих сообщений пока нет.",convoDefault:"Беседа",openMessage:"Открыть сообщение",privateOnly:"Сообщения доступны только участникам беседы.",chooseInbox:"Выберите беседу во входящих.",readStatus:"Прочитано",deliveredStatus:"Доставлено",sentStatus:"Отправлено",requestsHeading:"Запросы на связь",requestsDesc:"Новая беседа открывается только после согласия получателя.",emptyRequests:"Нет ожидающих запросов на связь.",accept:"Принять и открыть беседу",reject:"Отклонить",callsHeading:"История звонков",callsDesc:"История аудио- и видеозвонков.",outgoingCall:"Исходящий звонок",incomingCall:"Входящий звонок",video:"Видео",audio:"Аудио",ended:"Завершён",missedStatus:"Пропущен",rejectedStatus:"Отклонён",cancelledStatus:"Отменён",acceptedStatus:"Выполняется",ringingStatus:"Звонит",noCallHistory:"Истории звонков пока нет.",incomingVoicemail:"Входящие голосовые сообщения",voicemailDesc:"Сообщения от абонентов, если вы не ответили на звонок.",noIncomingVoicemail:"Входящих голосовых сообщений нет.",listened:"Прослушано",new:"Новое",voiceMessage:"Голосовое сообщение",missedCallsHeading:"Пропущенные звонки",missedCallsDesc:"После пропущенного звонка можно оставить отдельное голосовое сообщение.",noEligibleMissed:"Нет пропущенных звонков, для которых доступна голосовая почта.",noReply:"Не ответил",accountOwner:"владелец аккаунта",sentVoicemailHeading:"Отправленные голосовые сообщения",recipient:"Получатель",directoryHeading:"Поиск публичных профилей игроков",directoryDesc:"Показываются только одобренные публичные профили. Контакты и личные документы не отображаются.",queryPlaceholder:"Имя игрока, позиция или характеристики...",noPhoneNote:"Номера телефонов, данные WhatsApp и личные документы скрыты. Видны только одобренные публичные профили; беседа открывается после согласия владельца аккаунта.",playerFallback:"Игрок LIORVEN",positionUnknown:"Позиция не указана",ageUnknown:"Возраст недоступен",years:"лет",nationalityUnknown:"Гражданство не указано",footUnknown:"Ведущая нога не указана",sendRequest:"Отправить запрос на связь",seconds:"сек.",minutesDeducted:"мин. списано",loginRequired:"Войдите в систему, чтобы пользоваться сообщениями.",loadPartial:"Не удалось загрузить некоторые разделы связи: ",loadMessagesError:"Не удалось загрузить сообщения: ",sendMessageError:"Не удалось отправить сообщение: ",contactError:"Не удалось обработать запрос на связь: ",requestAccepted:"Запрос принят, беседа открыта.",requestRejected:"Запрос на связь отклонён.",minTwoChars:"Введите не менее двух символов для поиска.",searchError:"Не удалось найти публичные профили игроков: ",noPublicProfiles:"Подходящих публичных профилей нет.",requestSent:"Запрос отправлен. Беседа откроется только после согласия владельца аккаунта.",recordLimit:"Запись ограничена 3 минутами. Нажмите «Стоп» по завершении.",micError:"Не удалось получить доступ к микрофону. Проверьте разрешение и HTTPS.",voicemailUploadError:"Не удалось загрузить голосовое сообщение: ",voicemailSaveError:"Не удалось сохранить голосовое сообщение: ",voicemailSent:"Голосовое сообщение отправлено другому участнику.",voicemailOpenError:"Не удалось открыть голосовое сообщение: ",audioPlayError:"Это устройство не смогло воспроизвести аудиофайл.",newConversation:"Новая беседа"},
  zh:{status:"沟通状态",loading:"正在加载消息...",inboxHeading:"收件箱",inboxDesc:"按最新顺序排列。打开对话即可查看消息并标记为已读。",emptyInbox:"暂无收到的消息。",convoDefault:"对话",openMessage:"打开消息",privateOnly:"消息仅对话参与者可见。",chooseInbox:"请从收件箱中选择一个对话。",readStatus:"已读",deliveredStatus:"已送达",sentStatus:"已发送",requestsHeading:"联系请求",requestsDesc:"只有接收方同意后才会开启新对话。",emptyRequests:"没有待处理的联系请求。",accept:"接受并打开对话",reject:"拒绝",callsHeading:"通话记录",callsDesc:"您的语音和视频通话记录。",outgoingCall:"呼出",incomingCall:"呼入",video:"视频",audio:"语音",ended:"已结束",missedStatus:"未接",rejectedStatus:"已拒绝",cancelledStatus:"已取消",acceptedStatus:"进行中",ringingStatus:"响铃中",noCallHistory:"暂无通话记录。",incomingVoicemail:"收到的语音留言",voicemailDesc:"您未接听时来电者留下的留言。",noIncomingVoicemail:"没有收到语音留言。",listened:"已收听",new:"新留言",voiceMessage:"语音留言",missedCallsHeading:"未接来电",missedCallsDesc:"未接听来电后，您可以单独留下语音留言。",noEligibleMissed:"没有可留言的未接来电。",noReply:"未接听：",accountOwner:"账户持有人",sentVoicemailHeading:"已发送的语音留言",recipient:"接收人",directoryHeading:"搜索公开球员资料",directoryDesc:"仅显示已审核的公开资料，不会显示联系方式或私人文件。",queryPlaceholder:"球员姓名、位置或特征...",noPhoneNote:"电话号码、WhatsApp 信息和私人文件均为隐藏状态。仅显示已审核的公开资料；账户持有人同意后才会开启对话。",playerFallback:"LIORVEN 球员",positionUnknown:"未注明位置",ageUnknown:"年龄不可用",years:"岁",nationalityUnknown:"未注明国籍",footUnknown:"未注明惯用脚",sendRequest:"发送联系请求",seconds:"秒",minutesDeducted:"分钟已扣",loginRequired:"请登录后使用消息功能。",loadPartial:"无法加载部分沟通模块：",loadMessagesError:"无法加载消息：",sendMessageError:"无法发送消息：",contactError:"无法处理联系请求：",requestAccepted:"请求已接受，对话已开启。",requestRejected:"联系请求已拒绝。",minTwoChars:"请输入至少两个字符进行搜索。",searchError:"无法搜索公开球员资料：",noPublicProfiles:"没有匹配的公开资料。",requestSent:"联系请求已发送。账户持有人接受后才会开启对话。",recordLimit:"录音最长为 3 分钟。完成后请按停止。",micError:"无法访问麦克风。请检查权限和 HTTPS 连接。",voicemailUploadError:"无法上传语音留言：",voicemailSaveError:"无法保存语音留言：",voicemailSent:"语音留言已发送给对方。",voicemailOpenError:"无法打开语音留言：",audioPlayError:"此设备无法播放该音频文件。",newConversation:"新对话"}
};

const VOICEMAIL_PLAYBACK_TEXT = {
 ar:{voicemailPreparing:"جارٍ تجهيز التسجيل...",voicemailReadError:"تعذر تحديث حالة الاستماع: ",voicemailExpired:"انتهت صلاحية رابط الصوت المؤقت. اضغط استماع لإنشاء رابط جديد.",voicemailAccessDenied:"لا تملك صلاحية الوصول إلى هذا التسجيل.",voicemailUrlUnavailable:"رابط التسجيل المؤقت غير متاح."},
 en:{voicemailPreparing:"Preparing audio...",voicemailReadError:"Unable to update listening status: ",voicemailExpired:"The temporary audio link expired. Select Listen to create a new one.",voicemailAccessDenied:"You are not authorized to access this recording.",voicemailUrlUnavailable:"The temporary audio link is unavailable."},
 fr:{voicemailPreparing:"Préparation de l’audio...",voicemailReadError:"Impossible de mettre à jour l’état d’écoute : ",voicemailExpired:"Le lien audio temporaire a expiré. Sélectionnez Écouter pour en créer un nouveau.",voicemailAccessDenied:"Vous n’êtes pas autorisé à accéder à cet enregistrement.",voicemailUrlUnavailable:"Le lien audio temporaire est indisponible."},
 es:{voicemailPreparing:"Preparando el audio...",voicemailReadError:"No se pudo actualizar el estado de escucha: ",voicemailExpired:"El enlace de audio temporal ha caducado. Selecciona Escuchar para crear otro.",voicemailAccessDenied:"No tienes permiso para acceder a esta grabación.",voicemailUrlUnavailable:"El enlace de audio temporal no está disponible."},
 de:{voicemailPreparing:"Audio wird vorbereitet...",voicemailReadError:"Wiedergabestatus konnte nicht aktualisiert werden: ",voicemailExpired:"Der temporäre Audiolink ist abgelaufen. Wähle Anhören, um einen neuen zu erstellen.",voicemailAccessDenied:"Du bist nicht berechtigt, diese Aufnahme abzurufen.",voicemailUrlUnavailable:"Der temporäre Audiolink ist nicht verfügbar."},
 it:{voicemailPreparing:"Preparazione dell’audio...",voicemailReadError:"Impossibile aggiornare lo stato di ascolto: ",voicemailExpired:"Il collegamento audio temporaneo è scaduto. Seleziona Ascolta per crearne uno nuovo.",voicemailAccessDenied:"Non sei autorizzato ad accedere a questa registrazione.",voicemailUrlUnavailable:"Il collegamento audio temporaneo non è disponibile."},
 pt:{voicemailPreparing:"Preparando o áudio...",voicemailReadError:"Não foi possível atualizar o estado de reprodução: ",voicemailExpired:"O link temporário do áudio expirou. Selecione Ouvir para criar outro.",voicemailAccessDenied:"Você não tem permissão para acessar esta gravação.",voicemailUrlUnavailable:"O link temporário do áudio não está disponível."},
 tr:{voicemailPreparing:"Ses hazırlanıyor...",voicemailReadError:"Dinleme durumu güncellenemedi: ",voicemailExpired:"Geçici ses bağlantısının süresi doldu. Yeni bağlantı oluşturmak için Dinle'yi seçin.",voicemailAccessDenied:"Bu kayda erişim yetkiniz yok.",voicemailUrlUnavailable:"Geçici ses bağlantısı kullanılamıyor."},
 ru:{voicemailPreparing:"Подготовка аудио...",voicemailReadError:"Не удалось обновить статус прослушивания: ",voicemailExpired:"Срок действия временной аудиоссылки истёк. Нажмите «Прослушать», чтобы создать новую.",voicemailAccessDenied:"У вас нет доступа к этой записи.",voicemailUrlUnavailable:"Временная аудиоссылка недоступна."},
 zh:{voicemailPreparing:"正在准备音频...",voicemailReadError:"无法更新收听状态：",voicemailExpired:"临时音频链接已过期。请点击“收听”以创建新链接。",voicemailAccessDenied:"您无权访问此录音。",voicemailUrlUnavailable:"临时音频链接不可用。"}
};

const SHELL_TRANSLATIONS = {
  en:{workspace:"Workspace",mainMenu:"Main menu",logout:"Sign out",notifications:"Notifications"},
  fr:{workspace:"Espace de travail",mainMenu:"Menu principal",logout:"Déconnexion",notifications:"Notifications"},
  es:{workspace:"Espacio de trabajo",mainMenu:"Menú principal",logout:"Cerrar sesión",notifications:"Notificaciones"},
  de:{workspace:"Arbeitsbereich",mainMenu:"Hauptmenü",logout:"Abmelden",notifications:"Benachrichtigungen"},
  it:{workspace:"Area di lavoro",mainMenu:"Menu principale",logout:"Esci",notifications:"Notifiche"},
  pt:{workspace:"Espaço de trabalho",mainMenu:"Menu principal",logout:"Sair",notifications:"Notificações"},
  tr:{workspace:"Çalışma Alanı",mainMenu:"Ana Menü",logout:"Çıkış",notifications:"Bildirimler"},
  ru:{workspace:"Рабочая область",mainMenu:"Главное меню",logout:"Выйти",notifications:"Уведомления"},
  zh:{workspace:"工作区",mainMenu:"主菜单",logout:"退出",notifications:"通知"}
};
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


function AcademyMembersCenter({ organizationId, role, language="ar" }) {
  const copy = {
    ar:{title:"إدارة أعضاء الأكاديميات",desc:"إضافة المستخدمين الموجودين بالفعل في LIORVEN وتحديد أدوارهم داخل الأكاديمية فقط.",academy:"الأكاديمية",choose:"اختر الأكاديمية",email:"البريد الإلكتروني لحساب LIORVEN",role:"الدور داخل الأكاديمية",add:"إضافة العضو",saving:"جارٍ الحفظ...",required:"يشترط أن يكون للشخص حساب LIORVEN مسجل بهذا البريد. هذه الخطوة لا تنشئ حسابًا جديدًا ولا تفتح التسجيل الإداري للعامة.",member:"العضو",status:"الحالة",action:"الإجراء",active:"نشط",inactive:"موقوف",pause:"إيقاف الصلاحية",resume:"إعادة التفعيل",empty:"لا يوجد أعضاء مسجلون بهذه الأكاديمية حتى الآن.",loading:"جارٍ تحميل البيانات...",noAcademy:"لا توجد مؤسسة مرتبطة بهذه المساحة.",noActive:"لا توجد أكاديميات نشطة داخل هذه المؤسسة."},
    en:{title:"Academy Members",desc:"Add existing LIORVEN users and assign roles within this academy only.",academy:"Academy",choose:"Select an academy",email:"LIORVEN account email",role:"Academy role",add:"Add member",saving:"Saving...",required:"The person must already have a LIORVEN account registered with this email. This does not create an account or open public administrative registration.",member:"Member",status:"Status",action:"Action",active:"Active",inactive:"Suspended",pause:"Suspend access",resume:"Reactivate",empty:"No members are registered in this academy yet.",loading:"Loading data...",noAcademy:"No organization is linked to this workspace.",noActive:"There are no active academies in this organization."},
    fr:{title:"Membres de l’académie",desc:"Ajouter des utilisateurs LIORVEN existants et définir leurs rôles dans cette académie uniquement.",academy:"Académie",choose:"Choisir une académie",email:"E-mail du compte LIORVEN",role:"Rôle dans l’académie",add:"Ajouter le membre",saving:"Enregistrement...",required:"La personne doit déjà posséder un compte LIORVEN associé à cet e-mail. Cela ne crée aucun compte et n’ouvre pas l’inscription administrative publique.",member:"Membre",status:"Statut",action:"Action",active:"Actif",inactive:"Suspendu",pause:"Suspendre l’accès",resume:"Réactiver",empty:"Aucun membre n’est encore inscrit dans cette académie.",loading:"Chargement...",noAcademy:"Aucune organisation n’est liée à cet espace.",noActive:"Aucune académie active dans cette organisation."},
    es:{title:"Miembros de la academia",desc:"Añade usuarios existentes de LIORVEN y asigna funciones solo dentro de esta academia.",academy:"Academia",choose:"Seleccionar academia",email:"Correo de la cuenta LIORVEN",role:"Función en la academia",add:"Añadir miembro",saving:"Guardando...",required:"La persona debe tener ya una cuenta LIORVEN registrada con este correo. Esto no crea una cuenta ni abre el registro administrativo público.",member:"Miembro",status:"Estado",action:"Acción",active:"Activo",inactive:"Suspendido",pause:"Suspender acceso",resume:"Reactivar",empty:"Todavía no hay miembros registrados en esta academia.",loading:"Cargando datos...",noAcademy:"No hay una organización vinculada a este espacio.",noActive:"No hay academias activas en esta organización."},
    de:{title:"Akademiemitglieder",desc:"Bestehende LIORVEN-Nutzer hinzufügen und Rollen nur innerhalb dieser Akademie vergeben.",academy:"Akademie",choose:"Akademie auswählen",email:"E-Mail des LIORVEN-Kontos",role:"Rolle in der Akademie",add:"Mitglied hinzufügen",saving:"Speichern...",required:"Die Person benötigt bereits ein LIORVEN-Konto mit dieser E-Mail-Adresse. Es wird kein Konto erstellt und keine öffentliche Verwaltungsregistrierung geöffnet.",member:"Mitglied",status:"Status",action:"Aktion",active:"Aktiv",inactive:"Gesperrt",pause:"Zugriff sperren",resume:"Reaktivieren",empty:"In dieser Akademie sind noch keine Mitglieder registriert.",loading:"Daten werden geladen...",noAcademy:"Diesem Arbeitsbereich ist keine Organisation zugeordnet.",noActive:"In dieser Organisation gibt es keine aktive Akademie."},
    it:{title:"Membri dell’accademia",desc:"Aggiungi utenti LIORVEN esistenti e assegna ruoli solo all’interno di questa accademia.",academy:"Accademia",choose:"Seleziona un’accademia",email:"E-mail dell’account LIORVEN",role:"Ruolo nell’accademia",add:"Aggiungi membro",saving:"Salvataggio...",required:"La persona deve già avere un account LIORVEN registrato con questa e-mail. Non viene creato alcun account né aperta la registrazione amministrativa pubblica.",member:"Membro",status:"Stato",action:"Azione",active:"Attivo",inactive:"Sospeso",pause:"Sospendi accesso",resume:"Riattiva",empty:"Nessun membro è ancora registrato in questa accademia.",loading:"Caricamento dati...",noAcademy:"Nessuna organizzazione è collegata a questo spazio.",noActive:"Non ci sono accademie attive in questa organizzazione."},
    pt:{title:"Membros da academia",desc:"Adicione usuários LIORVEN existentes e atribua funções apenas nesta academia.",academy:"Academia",choose:"Selecionar academia",email:"E-mail da conta LIORVEN",role:"Função na academia",add:"Adicionar membro",saving:"Salvando...",required:"A pessoa já deve ter uma conta LIORVEN registrada com este e-mail. Isso não cria uma conta nem abre o cadastro administrativo público.",member:"Membro",status:"Status",action:"Ação",active:"Ativo",inactive:"Suspenso",pause:"Suspender acesso",resume:"Reativar",empty:"Ainda não há membros registrados nesta academia.",loading:"Carregando dados...",noAcademy:"Nenhuma organização está vinculada a este espaço.",noActive:"Não há academias ativas nesta organização."},
    tr:{title:"Akademi Üyeleri",desc:"Mevcut LIORVEN kullanıcılarını ekleyin ve yalnızca bu akademi içinde rol atayın.",academy:"Akademi",choose:"Akademi seçin",email:"LIORVEN hesap e-postası",role:"Akademideki rol",add:"Üye ekle",saving:"Kaydediliyor...",required:"Kişinin bu e-postayla kayıtlı bir LIORVEN hesabı olmalıdır. Bu işlem hesap oluşturmaz veya herkese açık yönetici kaydını açmaz.",member:"Üye",status:"Durum",action:"İşlem",active:"Aktif",inactive:"Askıya alındı",pause:"Erişimi askıya al",resume:"Yeniden etkinleştir",empty:"Bu akademide henüz kayıtlı üye yok.",loading:"Veriler yükleniyor...",noAcademy:"Bu çalışma alanına bağlı kuruluş yok.",noActive:"Bu kuruluşta aktif akademi yok."},
    ru:{title:"Участники академии",desc:"Добавляйте существующих пользователей LIORVEN и назначайте роли только в этой академии.",academy:"Академия",choose:"Выберите академию",email:"Электронная почта аккаунта LIORVEN",role:"Роль в академии",add:"Добавить участника",saving:"Сохранение...",required:"У пользователя уже должна быть учётная запись LIORVEN с этим адресом. Аккаунт не создаётся, публичная административная регистрация не открывается.",member:"Участник",status:"Статус",action:"Действие",active:"Активен",inactive:"Приостановлен",pause:"Приостановить доступ",resume:"Возобновить",empty:"В этой академии пока нет зарегистрированных участников.",loading:"Загрузка данных...",noAcademy:"К этому рабочему пространству не привязана организация.",noActive:"В этой организации нет действующих академий."},
    zh:{title:"学院成员管理",desc:"添加现有 LIORVEN 用户，并仅在此学院内分配角色。",academy:"学院",choose:"选择学院",email:"LIORVEN 账户邮箱",role:"学院内角色",add:"添加成员",saving:"正在保存...",required:"该用户必须已使用此邮箱注册 LIORVEN 账户。此操作不会创建账户，也不会开放公开管理注册。",member:"成员",status:"状态",action:"操作",active:"正常",inactive:"已停用",pause:"暂停权限",resume:"重新启用",empty:"此学院目前没有注册成员。",loading:"正在加载数据...",noAcademy:"此工作区未关联机构。",noActive:"该机构没有启用的学院。"}
  };
  const t = key => (copy[language] || copy.ar)[key] || copy.ar[key] || key;
  const direction = language === "ar" ? "rtl" : "ltr";
  const pkeys=["positionGoalkeeper","positionRightBack","positionLeftBack","positionCenterBack","positionDefensiveMidfielder","positionCentralMidfielder","positionAttackingMidfielder","positionRightWinger","positionLeftWinger","positionForward"];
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
    if(!organizationId||!supabase){setLoading(false);setNotice(t("noAcademy"));return;}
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

  return <section className="panel" dir={direction}>
    <div className="panel-head"><div><h2>{t("title")}</h2><p>{t("desc")}</p></div></div>
    <div className="form-grid">
      <div className="form-field"><label>{t("academy")}</label><select value={academyId} onChange={e=>setAcademyId(e.target.value)}><option value="">{t("choose")}</option>{academies.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
    </div>
    {academyId&&<form className="form-grid" onSubmit={addMember}>
      <div className="form-field"><label>{t("email")}</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></div>
      <div className="form-field"><label>{t("role")}</label><select value={memberRole} onChange={e=>setMemberRole(e.target.value)}>{assignableRoles.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
      <div className="form-field"><button className="btn primary" type="submit" disabled={busy||!email.trim()}>{busy?t("saving"):t("add")}</button></div>
    </form>}
    <p className="security-muted">يشترط أن يكون للشخص حساب LIORVEN مسجل بهذا البريد. هذه الخطوة لا تنشئ حسابًا جديدًا ولا تفتح التسجيل الإداري للعامة.</p>
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
    {academyId&&<div className="table-wrap"><table><thead><tr><th>{t("member")}</th><th>{t("role")}</th><th>{t("status")}</th><th>{t("action")}</th></tr></thead><tbody>
      {members.map(member=><tr key={member.user_id}>
        <td>{member.display_name||"مستخدم LIORVEN"}</td>
        <td><select value={member.role} disabled={busy||(member.role==="academy_owner"&&!isPlatformOwner)} onChange={e=>updateMember(member,e.target.value,member.status)}>{assignableRoles.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></td>
        <td>{member.status==="active"?t("active"):t("inactive")}</td>
        <td><button className="btn secondary" type="button" disabled={busy||member.role==="academy_owner"&&!isPlatformOwner} onClick={()=>updateMember(member,member.role,member.status==="active"?"inactive":"active")}>{member.status==="active"?t("pause"):t("resume")}</button></td>
      </tr>)}
      {!members.length&&!loading&&<tr><td colSpan="4">{t("empty")}</td></tr>}
    </tbody></table></div>}
    {loading&&<p>{t("loading")}</p>}
  </section>;
}


function WeeklyTrainingSchedule({ teams = [], userId = "", language = "ar" }) {
  const words = {
    ar:["جدول التدريبات والحصص","تنظيم مواعيد التدريب الأسبوعية والفرق والمدربين ومكان الحصة.","إضافة حصة جديدة","يمكنك إضافة أكثر من حصة في اليوم نفسه.","اسم الحصة *","مثال: تدريب مهارات فردية","اليوم","الوقت","المدة بالدقائق","الفريق","عام / جميع الفرق","نوع الحصة","تدريب","مباراة","اختبار بدني","استشفاء","اجتماع فني","المدرب المسؤول","اسم المدرب (اختياري)","مكان الحصة","الملعب أو المكان","إضافة الحصة","الحصص الأسبوعية","حصة حسب التصفية الحالية","تصفية حسب اليوم","كل أيام الأسبوع","تصفية حسب الفريق","كل الفرق","لا توجد حصص مطابقة. أضف أول حصة من النموذج أعلاه.","المدرب:","المكان:","حذف","دقيقة","حفظ محلي مرتبط بالحساب على هذا الجهاز","حفظ تجريبي على هذا الجهاز","تعذر حفظ الجدول محليًا على هذا الجهاز.","اكتب اسم الحصة أولًا.","أُضيفت الحصة إلى جدول هذا الجهاز.","تنبيه: الجدول في هذه النسخة التجريبية محفوظ محليًا على الجهاز والمتصفح الحالي، ولا تتم مزامنته مع حسابات أخرى أو قاعدة البيانات بعد.","السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"],
    en:["Weekly Training Schedule","Organize weekly training times, teams, coaches and session locations.","Add New Session","You can add more than one session on the same day.","Session name *","Example: Individual skills training","Day","Time","Duration (minutes)","Team","General / All teams","Session type","Training","Match","Fitness test","Recovery","Technical meeting","Coach in charge","Coach name (optional)","Session location","Pitch or location","Add Session","Weekly Sessions","sessions for the current filter","Filter by day","All days","Filter by team","All teams","No matching sessions. Add the first session using the form above.","Coach:","Location:","Delete","min","Saved locally for this account on this device","Demo saved on this device","Could not save the schedule locally on this device.","Enter a session name first.","Session added to this device's schedule.","Note: In this preview, the schedule is stored locally in the current browser only. It is not synchronized with other accounts or the database yet.","Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"],
    fr:["Planning hebdomadaire des entraînements","Organisez les horaires, équipes, entraîneurs et lieux des séances.","Ajouter une séance","Vous pouvez ajouter plusieurs séances le même jour.","Nom de la séance *","Exemple : entraînement technique individuel","Jour","Heure","Durée (minutes)","Équipe","Général / Toutes les équipes","Type de séance","Entraînement","Match","Test physique","Récupération","Réunion technique","Entraîneur responsable","Nom de l’entraîneur (facultatif)","Lieu de la séance","Terrain ou lieu","Ajouter la séance","Séances hebdomadaires","séances selon le filtre actuel","Filtrer par jour","Tous les jours","Filtrer par équipe","Toutes les équipes","Aucune séance correspondante. Ajoutez la première avec le formulaire ci-dessus.","Entraîneur :","Lieu :","Supprimer","min","Enregistré localement pour ce compte sur cet appareil","Démo enregistrée sur cet appareil","Impossible d’enregistrer le planning localement.","Saisissez d’abord le nom de la séance.","Séance ajoutée au planning de cet appareil.","Remarque : dans cette version de prévisualisation, le planning est enregistré uniquement dans le navigateur actuel. Il n’est pas encore synchronisé avec d’autres comptes ni avec la base de données.","Samedi","Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi"],
    es:["Horario semanal de entrenamientos","Organiza horarios, equipos, entrenadores y lugares de las sesiones.","Añadir sesión","Puedes añadir más de una sesión el mismo día.","Nombre de la sesión *","Ejemplo: entrenamiento de habilidades individuales","Día","Hora","Duración (minutos)","Equipo","General / Todos los equipos","Tipo de sesión","Entrenamiento","Partido","Prueba física","Recuperación","Reunión técnica","Entrenador responsable","Nombre del entrenador (opcional)","Lugar de la sesión","Campo o lugar","Añadir sesión","Sesiones semanales","sesiones según el filtro actual","Filtrar por día","Todos los días","Filtrar por equipo","Todos los equipos","No hay sesiones coincidentes. Añade la primera con el formulario anterior.","Entrenador:","Lugar:","Eliminar","min","Guardado localmente para esta cuenta en este dispositivo","Guardado de prueba en este dispositivo","No se pudo guardar el horario localmente.","Escribe primero el nombre de la sesión.","Sesión añadida al horario de este dispositivo.","Nota: en esta versión de prueba, el horario se guarda solo en el navegador actual. Aún no se sincroniza con otras cuentas ni con la base de datos.","Sábado","Domingo","Lunes","Martes","Miércoles","Jueves","Viernes"],
    de:["Wöchentlicher Trainingsplan","Plane Trainingszeiten, Teams, Trainer und Trainingsorte.","Einheit hinzufügen","Du kannst mehrere Einheiten am selben Tag hinzufügen.","Name der Einheit *","Beispiel: individuelles Techniktraining","Tag","Uhrzeit","Dauer (Minuten)","Team","Allgemein / Alle Teams","Einheitstyp","Training","Spiel","Fitnesstest","Regeneration","Teambesprechung","Verantwortlicher Trainer","Trainername (optional)","Ort der Einheit","Platz oder Ort","Einheit hinzufügen","Wöchentliche Einheiten","Einheiten gemäß aktuellem Filter","Nach Tag filtern","Alle Tage","Nach Team filtern","Alle Teams","Keine passenden Einheiten. Füge oben die erste Einheit hinzu.","Trainer:","Ort:","Löschen","Min.","Lokal für dieses Konto auf diesem Gerät gespeichert","Testweise auf diesem Gerät gespeichert","Der Plan konnte lokal nicht gespeichert werden.","Gib zuerst einen Namen für die Einheit ein.","Einheit zum Plan dieses Geräts hinzugefügt.","Hinweis: In dieser Vorschau wird der Plan nur im aktuellen Browser gespeichert. Eine Synchronisierung mit anderen Konten oder der Datenbank erfolgt noch nicht.","Samstag","Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag"],
    it:["Programma settimanale degli allenamenti","Organizza orari, squadre, allenatori e luoghi delle sessioni.","Aggiungi sessione","Puoi aggiungere più sessioni nello stesso giorno.","Nome della sessione *","Esempio: allenamento tecnico individuale","Giorno","Ora","Durata (minuti)","Squadra","Generale / Tutte le squadre","Tipo di sessione","Allenamento","Partita","Test fisico","Recupero","Riunione tecnica","Allenatore responsabile","Nome allenatore (facoltativo)","Luogo della sessione","Campo o luogo","Aggiungi sessione","Sessioni settimanali","sessioni secondo il filtro attuale","Filtra per giorno","Tutti i giorni","Filtra per squadra","Tutte le squadre","Nessuna sessione corrispondente. Aggiungi la prima con il modulo sopra.","Allenatore:","Luogo:","Elimina","min","Salvato localmente per questo account su questo dispositivo","Salvataggio di prova su questo dispositivo","Impossibile salvare il programma localmente.","Inserisci prima il nome della sessione.","Sessione aggiunta al programma di questo dispositivo.","Nota: in questa versione di prova il programma è salvato solo nel browser corrente. Non è ancora sincronizzato con altri account o con il database.","Sabato","Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì"],
    pt:["Agenda semanal de treinos","Organize horários, equipes, treinadores e locais das sessões.","Adicionar sessão","Você pode adicionar mais de uma sessão no mesmo dia.","Nome da sessão *","Exemplo: treino de habilidades individuais","Dia","Horário","Duração (minutos)","Equipe","Geral / Todas as equipes","Tipo de sessão","Treino","Partida","Teste físico","Recuperação","Reunião técnica","Treinador responsável","Nome do treinador (opcional)","Local da sessão","Campo ou local","Adicionar sessão","Sessões semanais","sessões conforme o filtro atual","Filtrar por dia","Todos os dias","Filtrar por equipe","Todas as equipes","Nenhuma sessão correspondente. Adicione a primeira usando o formulário acima.","Treinador:","Local:","Excluir","min","Salvo localmente para esta conta neste dispositivo","Salvo para demonstração neste dispositivo","Não foi possível salvar a agenda localmente.","Digite primeiro o nome da sessão.","Sessão adicionada à agenda deste dispositivo.","Nota: nesta versão de demonstração, a agenda fica salva apenas no navegador atual. Ainda não é sincronizada com outras contas ou com o banco de dados.","Sábado","Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira"],
    tr:["Haftalık Antrenman Programı","Haftalık antrenman saatlerini, takımları, antrenörleri ve konumları düzenleyin.","Yeni Seans Ekle","Aynı güne birden fazla seans ekleyebilirsiniz.","Seans adı *","Örnek: bireysel beceri antrenmanı","Gün","Saat","Süre (dakika)","Takım","Genel / Tüm takımlar","Seans türü","Antrenman","Maç","Fiziksel test","Toparlanma","Teknik toplantı","Sorumlu antrenör","Antrenör adı (isteğe bağlı)","Seans konumu","Saha veya konum","Seans Ekle","Haftalık Seanslar","geçerli filtreye göre seans","Güne göre filtrele","Tüm günler","Takıma göre filtrele","Tüm takımlar","Eşleşen seans yok. Yukarıdaki formdan ilk seansı ekleyin.","Antrenör:","Konum:","Sil","dk","Bu cihazda bu hesap için yerel olarak kaydedildi","Bu cihazda deneme kaydı","Program bu cihaza yerel olarak kaydedilemedi.","Önce seans adını girin.","Seans bu cihazın programına eklendi.","Not: Bu önizleme sürümünde program yalnızca mevcut tarayıcıya kaydedilir. Henüz diğer hesaplarla veya veritabanıyla senkronize edilmez.","Cumartesi","Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma"],
    ru:["Недельное расписание тренировок","Планируйте время тренировок, команды, тренеров и места занятий.","Добавить занятие","Можно добавить несколько занятий в один день.","Название занятия *","Например: индивидуальная тренировка навыков","День","Время","Продолжительность (минуты)","Команда","Общее / Все команды","Тип занятия","Тренировка","Матч","Физический тест","Восстановление","Техническое собрание","Ответственный тренер","Имя тренера (необязательно)","Место занятия","Поле или место","Добавить занятие","Занятия на неделю","занятий по текущему фильтру","Фильтр по дню","Все дни","Фильтр по команде","Все команды","Подходящих занятий нет. Добавьте первое с помощью формы выше.","Тренер:","Место:","Удалить","мин","Сохранено локально для этого аккаунта на устройстве","Демо сохранено на этом устройстве","Не удалось сохранить расписание локально.","Сначала введите название занятия.","Занятие добавлено в расписание этого устройства.","Примечание: в этой демонстрационной версии расписание хранится только в текущем браузере. Синхронизации с другими аккаунтами и базой данных пока нет.","Суббота","Воскресенье","Понедельник","Вторник","Среда","Четверг","Пятница"],
    zh:["每周训练安排","安排每周训练时间、球队、教练和训练地点。","添加训练课","同一天可以添加多节训练课。","训练课名称 *","例如：个人技术训练","星期","时间","时长（分钟）","球队","通用 / 所有球队","训练课类型","训练","比赛","体能测试","恢复训练","技术会议","负责教练","教练姓名（选填）","训练地点","球场或地点","添加训练课","每周训练课","符合当前筛选的训练课","按星期筛选","所有日期","按球队筛选","所有球队","没有符合条件的训练课。请使用上方表单添加第一节。","教练：","地点：","删除","分钟","已在此设备上为该账户本地保存","此设备上的演示保存","无法在此设备本地保存训练安排。","请先填写训练课名称。","训练课已添加到此设备的安排中。","提示：此预览版本仅将训练安排保存在当前浏览器中，尚未与其他账户或数据库同步。","星期六","星期日","星期一","星期二","星期三","星期四","星期五"]
  };
  const keys=["title","desc","addTitle","addDesc","sessionName","placeholder","day","time","duration","team","allTeams","kind","training","match","fitness","recovery","meeting","coach","coachPlaceholder","location","locationPlaceholder","add","weekly","count","filterDay","allDays","filterTeam","allTeamsFilter","empty","coachPrefix","locationPrefix","delete","minute","savedAccount","savedDemo","saveError","nameError","added","notice","sat","sun","mon","tue","wed","thu","fri"];
  const table=words[language]||words.ar; const t=k=>table[keys.indexOf(k)]??words.ar[keys.indexOf(k)]??k;
  const direction=language==="ar"?"rtl":"ltr";
  const days = [{id:"saturday",label:t("sat")},{id:"sunday",label:t("sun")},{id:"monday",label:t("mon")},{id:"tuesday",label:t("tue")},{id:"wednesday",label:t("wed")},{id:"thursday",label:t("thu")},{id:"friday",label:t("fri")}];
  const storageKey = userId ? `liorven-weekly-training:${userId}` : "liorven-weekly-training:demo";
  const [sessions,setSessions] = useState(() => { try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { return []; } });
  const [dayFilter,setDayFilter] = useState("all"), [teamFilter,setTeamFilter] = useState("all");
  const [form,setForm] = useState({title:"",day:"saturday",time:"17:00",duration:"90",team:"",coach:"",location:"",kind:"تدريب"});
  const [notice,setNotice] = useState("");
  useEffect(()=>{ try { localStorage.setItem(storageKey,JSON.stringify(sessions)); } catch { setNotice(t("saveError")); } },[sessions,storageKey,language]);
  function addSession(e) {
    e.preventDefault();
    if (!form.title.trim()) { setNotice(t("nameError")); return; }
    const teamName = form.team || "عام";
    setSessions(prev=>[...prev,{...form,id:crypto.randomUUID(),team:teamName,title:form.title.trim(),coach:form.coach.trim(),location:form.location.trim()}]);
    setNotice(t("added"));
    setForm({title:"",day:"saturday",time:"17:00",duration:"90",team:"",coach:"",location:"",kind:"تدريب"});
  }
  const visible = sessions.filter(s=>(dayFilter==="all"||s.day===dayFilter)&&(teamFilter==="all"||s.team===teamFilter)).sort((a,b)=>a.time.localeCompare(b.time));
  return <div className="training-schedule-page" dir={direction}>
    <div className="page-heading"><div><div className="eyebrow">WEEKLY TRAINING PLANNER</div><h1>{t("title")}</h1><p>{t("desc")}</p></div><span className="connection-pill pending">{userId ? t("savedAccount") : t("savedDemo")}</span></div>
    <section className="panel training-add-panel"><div className="panel-head"><div><h2>{t("addTitle")}</h2><p>{t("addDesc")}</p></div><CalendarDays color="#c7a45b"/></div>
      <form className="training-form" onSubmit={addSession}>
        <div><label>{t("sessionName")}</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={t("placeholder")} required/></div>
        <div><label>{t("day")}</label><select value={form.day} onChange={e=>setForm({...form,day:e.target.value})}>{days.map(d=><option key={d.id} value={d.id}>{d.label}</option>)}</select></div>
        <div><label>{t("time")}</label><input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></div>
        <div><label>{t("duration")}</label><input type="number" min="15" max="300" step="15" value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}/></div>
        <div><label>{t("team")}</label><select value={form.team} onChange={e=>setForm({...form,team:e.target.value})}><option value="">{t("allTeams")}</option>{teams.map(t=><option key={t.id} value={t.name}>{t.name}</option>)}</select></div>
        <div><label>{t("kind")}</label><select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}><option value="تدريب">{t("training")}</option><option value="مباراة">{t("match")}</option><option value="اختبار بدني">{t("fitness")}</option><option value="استشفاء">{t("recovery")}</option><option value="اجتماع فني">{t("meeting")}</option></select></div>
        <div><label>{t("coach")}</label><input value={form.coach} onChange={e=>setForm({...form,coach:e.target.value})} placeholder={t("coachPlaceholder")}/></div>
        <div><label>{t("location")}</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder={t("locationPlaceholder")}/></div>
        <button className="btn primary" type="submit"><Plus size={16}/> {t("add")}</button>
      </form>{notice&&<p className="media-notice" role="status">{notice}</p>}
    </section>
    <section className="panel"><div className="panel-head"><div><h2>{t("weekly")}</h2><p>{visible.length} {t("count")}</p></div><CalendarDays color="#c7a45b"/></div>
      <div className="training-filters"><div><label>{t("filterDay")}</label><select value={dayFilter} onChange={e=>setDayFilter(e.target.value)}><option value="all">{t("allDays")}</option>{days.map(d=><option key={d.id} value={d.id}>{d.label}</option>)}</select></div><div><label>{t("filterTeam")}</label><select value={teamFilter} onChange={e=>setTeamFilter(e.target.value)}><option value="all">{t("allTeamsFilter")}</option>{[...new Set(sessions.map(s=>s.team))].map(t=><option key={t} value={t}>{t}</option>)}</select></div></div>
      {visible.length===0?<div className="empty-state">{t("empty")}</div>:<div className="training-week-grid">{days.filter(d=>dayFilter==="all"||d.id===dayFilter).map(day=><div className="training-day" key={day.id}><h3>{day.label}</h3>{visible.filter(s=>s.day===day.id).map(s=><article className="training-session" key={s.id}><div className="training-session-time">{s.time} · {s.duration} {t("minute")}</div><b>{s.title}</b><small>{s.team} · {s.kind}</small>{s.coach&&<small>{t("coachPrefix")} {s.coach}</small>}{s.location&&<small>{t("locationPrefix")} {s.location}</small>}<button className="delete-btn" type="button" title={t("delete")} onClick={()=>setSessions(prev=>prev.filter(x=>x.id!==s.id))}><Trash2 size={14}/> {t("delete")}</button></article>)}</div>)}</div>}
    </section>
    <p className="security-muted">{t("notice")}</p>
  </div>;
}

function DashboardApp({ workspace = null }) {
  const auth = useContext(AuthContext);
  const organizationId = workspace?.organization_id || null;
  const [data, setData] = useState(loadData);
  const [branchOptions, setBranchOptions] = useState([]);
  const [coachAccounts, setCoachAccounts] = useState([]);
  const [coachLinkBusy, setCoachLinkBusy] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(Boolean(organizationId));
  const [cloudNotice, setCloudNotice] = useState("");
  const [active, setActive] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({});
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [profileDraft, setProfileDraft] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [playerHistory, setPlayerHistory] = useState({ memberships:[], matches:[] });
  const [playerHistoryLoading, setPlayerHistoryLoading] = useState(false);
  const [language,setLanguage]=useState(()=>localStorage.getItem("liorven-language")||"ar");
  useEffect(()=>{const option=LANGUAGE_OPTIONS.find(x=>x.code===language)||LANGUAGE_OPTIONS[0];document.documentElement.lang=option.code;document.documentElement.dir=option.dir;try{localStorage.setItem("liorven-language",option.code);}catch{}},[language]);
  const [socialConversationToOpen,setSocialConversationToOpen]=useState(null);
  const [socialStartTab,setSocialStartTab]=useState("inbox");

  const save = (next) => {
    setData(next);
    if (!organizationId) localStorage.setItem("liorven-core-data", JSON.stringify(next));
  };

  useEffect(() => {
    setBranchOptions([]);
    setCoachAccounts([]);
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
        // Optional account-link columns are added by the coach-profile migration.
        // Keep core organization data available before that migration is applied.
        const coachLinksRes = await supabase.from("coaches")
          .select("id,user_id,status")
          .eq("organization_id", organizationId);
        if (!alive) return;
        const coachLinks = coachLinksRes.error ? [] : (coachLinksRes.data || []);
        const coachLinkById = new Map(coachLinks.map(row => [row.id, row]));
        setData({
          academies: (academiesRes.data || []).map(x => ({ id:x.id, name:x.name, city:x.city || "غير محدد", branches:branchCounts[x.id] || 0, status:x.status === "active" ? "نشطة" : x.status })),
          teams: (teamsRes.data || []).map(x => ({ id:x.id, name:x.name, branch_id:x.branch_id || "", branch:(branchesRes.data || []).find(b=>b.id===x.branch_id)?.name || "بدون فرع", sport:x.sports?.name || "غير محدد", age:x.age_group || "غير محدد", players:activeTeamCounts[x.id] || 0 })),
          players: (playersRes.data || []).map(x => ({ id:x.id, name:x.full_name, branch_id:x.branch_id || "", branch:(branchesRes.data || []).find(b=>b.id===x.branch_id)?.name || "بدون فرع", team:(x.team_memberships||[]).filter(m=>!m.left_on).map(m=>m.teams?.name).filter(Boolean).join("، ") || "بدون فريق", sport:x.sports?.name || "غير محدد", status:x.status === "active" ? "نشط" : x.status, birth_date:x.birth_date || "", primary_position:x.primary_position || "", secondary_position:x.secondary_position || "", jersey_number:x.jersey_number || "", nationality:x.nationality || "", height_cm:x.height_cm ?? "", weight_kg:x.weight_kg ?? "", dominant_foot:x.dominant_foot || "", profile_summary:x.profile_summary || "" })),
          coaches: (coachesRes.data || []).map(x => {
            const link = coachLinkById.get(x.id);
            return { id:x.id, user_id:link?.user_id || null, status:link?.status || "active", name:x.full_name, specialty:x.specialty || "غير محدد", teams:0 };
          }),
          matches:[], attendance:[], finance:[]
        });
        if (["platform_owner","org_admin"].includes(workspace?.role)) {
          const membersRes = await supabase.rpc("list_active_coach_accounts", {
            p_organization_id: organizationId
          });
          if (!alive) return;
          if (membersRes.error) {
            setCoachAccounts([]);
            setCloudNotice("تم تحميل بيانات المؤسسة، لكن تعذر تحميل حسابات المدربين لربطها: " + membersRes.error.message);
          } else {
            setCoachAccounts((membersRes.data || []).map(member => ({
              user_id: member.user_id,
              display_name: (member.display_name || "مدرب") + " · " + member.user_id.slice(0,6)
            })));
            setCloudNotice("متصل بقاعدة بيانات المؤسسة — السجلات الأساسية تُحفظ سحابيًا.");
          }
        } else {
          setCoachAccounts([]);
          setCloudNotice("متصل بقاعدة بيانات المؤسسة — السجلات الأساسية تُحفظ سحابيًا.");
        }
      }
      setCloudLoading(false);
    }
    loadCloudData();
    return () => { alive = false; };
  }, [organizationId, workspace?.role]);

  const visibleNavItems = navItems.filter(x => !hiddenNonCoreNavIds.has(x.id) && (!x.ownerOnly || workspace?.role === "platform_owner") && (!organizationManagementNavIds.has(x.id) || Boolean(organizationId)) && (x.id !== "academy_members" || ["platform_owner","org_admin"].includes(workspace?.role)) && (x.id !== "access_control" || ["platform_owner","org_admin","branch_manager"].includes(workspace?.role)) && (x.id !== "branch_reports" || ["platform_owner","org_admin"].includes(workspace?.role)) && (x.id !== "branch_scopes" || ["platform_owner","org_admin","branch_manager"].includes(workspace?.role)));
  const localizedNavItems=visibleNavItems.map(item=>({...item,label:NAV_TRANSLATIONS[language]?.[item.id]||item.label}));
  const activeItem = localizedNavItems.find(x => x.id === active) || navItems.find(x => x.id === active);
  const shellText=SHELL_TRANSLATIONS[language]||{workspace:"مساحة العمل",mainMenu:"القائمة الرئيسية",logout:"خروج",notifications:"مركز الإشعارات"};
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
        supabase.from("player_private_contacts").select("phone,whatsapp,facebook_url").eq("player_id", player.id).maybeSingle(),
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
      const contactResult = await supabase.from("player_private_contacts").upsert(privateContact, { onConflict:"player_id" });
      if (contactResult.error) { setCloudNotice("تم تحديث الملف الرياضي، لكن تعذر حفظ بيانات التواصل الخاصة. تأكد من تطبيق Migration 047 وصلاحياتها: " + contactResult.error.message); setProfileSaving(false); return; }
    }
    save({ ...data, players:data.players.map(p => p.id === selectedPlayer.id ? { ...p, ...payload } : p) });
    setSelectedPlayer(null); setProfileSaving(false);
    setCloudNotice(organizationId ? "تم تحديث الملف الرياضي وبيانات التواصل الخاصة في قاعدة بيانات المؤسسة." : (hasPrivateContact ? "تم تحديث البيانات الرياضية محليًا فقط. لم تُحفظ بيانات الهاتف أو واتساب أو فيسبوك لأن الوضع المحلي غير آمن لتخزين بيانات التواصل الخاصة." : "تم تحديث الملف الرياضي في النسخة المحلية التجريبية."));
  }

  async function linkCoachAccount(coach, userId) {
    if (!organizationId || !supabase || !["platform_owner","org_admin"].includes(workspace?.role) || coachLinkBusy) return;
    if (userId && !coachAccounts.some(account => account.user_id === userId)) {
      setCloudNotice("لا يمكن ربط المدرب إلا بحساب نشط يحمل دور مدرب داخل المؤسسة نفسها.");
      return;
    }
    if (userId && data.coaches.some(other => other.id !== coach.id && other.user_id === userId)) {
      setCloudNotice("هذا الحساب مرتبط بالفعل بسجل مدرب آخر داخل المؤسسة.");
      return;
    }
    setCoachLinkBusy(true);
    setCloudNotice("جارٍ تحديث ربط حساب المدرب...");
    const { data: updated, error } = await supabase.from("coaches")
      .update({ user_id: userId || null })
      .eq("id", coach.id)
      .eq("organization_id", organizationId)
      .select("id,user_id")
      .single();
    setCoachLinkBusy(false);
    if (error) {
      setCloudNotice("تعذر ربط حساب المدرب: " + error.message);
      return;
    }
    setData(current => ({ ...current, coaches: current.coaches.map(row => row.id === coach.id ? { ...row, user_id: updated.user_id || null } : row) }));
    setCloudNotice(userId ? "تم ربط سجل المدرب بحسابه النشط داخل المؤسسة." : "تم إلغاء ربط حساب المدرب.");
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
      <div className="workspace"><span className="workspace-dot"/> {shellText.workspace}</div>
      <div className="nav-caption">{shellText.mainMenu}</div>
      <nav>{localizedNavItems.map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={`nav-link ${active === item.id ? "selected" : ""}`}
          onClick={() => { setActive(item.id); setSidebarOpen(false); setSearch(""); }}>
          <Icon size={18}/><span>{item.label}</span>{active === item.id && <ChevronLeft size={16} className="nav-arrow"/>}
        </button>;
      })}</nav>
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
          <div className="breadcrumb">LIORVEN <span>/</span> {activeItem.label}</div>
        </div>
        <div className="top-actions">
          <label className="language-switcher" aria-label="لغة المنصة"><span>🌐</span><select value={language} onChange={e=>setLanguage(e.target.value)}>{LANGUAGE_OPTIONS.map(item=><option key={item.code} value={item.code}>{item.label}</option>)}</select></label>
          <SocialInboxBadge user={auth?.user} onClick={() => setActive("social")}/><button className="icon-btn" title={shellText.notifications} onClick={() => setActive("notifications")}><Bell size={18}/></button>
          <div className="admin-chip"><div className="avatar">م</div><div><b>{auth?.user?.email || "مستخدم LIORVEN"}</b><small>حساب موثق</small></div><button className="btn secondary small" onClick={() => auth?.signOut?.()}>{shellText.logout}</button></div>
        </div>
      </header>

      <div className="content">
        <UniversalMediaUpload user={auth?.user} />
        <PlatformAdBanner surface="main" />
        {cloudNotice && <div className={`notice ${cloudNotice.startsWith("تعذر") ? "cloud-error" : "cloud-ok"}`} role="status"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>{organizationId ? "حالة قاعدة البيانات" : "وضع التخزين المحلي"}</b><p>{cloudNotice}</p></div></div>}
        {cloudLoading ? <div className="panel coming-soon"><h2>جارٍ تحميل بيانات المؤسسة...</h2><p>لن نعرض بيانات تجريبية بدلًا من بيانات حسابك أثناء المزامنة.</p></div> : active === "platform_admin" && workspace?.role === "platform_owner" ? <PlatformAdminDashboard /> : active === "club_affiliation_links" && workspace?.role === "platform_owner" ? <ClubAffiliationLinkCenter /> : active === "pages_network" ? <ClubNewsPagesCenter user={auth?.user} isOwner={workspace?.role === "platform_owner"}/> : active === "ads" && workspace?.role === "platform_owner" ? <AdvertisingCenter /> : active === "commercial_network" ? <CommercialNetwork isOwner={workspace?.role === "platform_owner"} /> : active === "doctors" ? <DoctorsNetwork isOwner={workspace?.role === "platform_owner"} /> : active === "physiotherapy" ? (workspace?.role === "platform_owner" ? <PhysiotherapyNetwork /> : <PhysiotherapyPublicNetwork />) : active === "behavioral_support" ? <SupportPublicNetwork networkType="behavioral" user={auth?.user} /> : active === "mental_health" ? <SupportPublicNetwork networkType="mental_health" user={auth?.user} /> : active === "support_network_admin" && workspace?.role === "platform_owner" ? <SupportNetworkAdmin /> : active === "support_promotion" ? <SupportPromotionCenter user={auth?.user} isOwner={workspace?.role === "platform_owner"}/> : active === "security" ? <AccountSecurityCenter user={auth?.user} language={language}/> : active === "social" ? <CoreMessagingCenter user={auth?.user} initialConversationId={socialConversationToOpen} initialTab={socialStartTab} language={language} onConversationOpened={()=>setSocialConversationToOpen(null)}/> : active === "notifications" ? <NotificationsCenter organizationId={organizationId} user={auth?.user} /> : active === "finance" ? <FinanceCenter organizationId={organizationId} role={workspace?.role} players={data.players} /> : active === "payroll" ? <PayrollCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_attendance" ? <StaffAttendanceCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_reviews" ? <StaffPerformanceReviews organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "branch_reports" ? <BranchDepartmentReports organizationId={organizationId} role={workspace?.role} /> : active === "staff_contracts" ? <StaffContractsCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "staff_profiles" ? <StaffProfessionalProfiles organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "recruitment" ? <RecruitmentCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "org_structure" ? <OrganizationStructureCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "branch_scopes" ? <BranchManagerScopesCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "access_control" ? <AccessGovernanceCenter organizationId={organizationId} role={workspace?.role} user={auth?.user} /> : active === "academies" ? <AcademyPortalExperience academies={data.academies} teams={data.teams} players={data.players} coaches={data.coaches} onAdd={() => { setForm({}); setModal("academies"); }} onDelete={deleteRecord} onBackup={exportBackup} language={language} /> : active === "academy_members" ? <AcademyMembersCenter organizationId={organizationId} role={workspace?.role} language={language} /> : active === "search" ? <SearchCenter data={data} organizationId={organizationId} supabaseClient={supabase} language={language} onOpenPlayer={openPlayerProfile} loading={cloudLoading}/> : active === "dashboard" ? <Dashboard counts={counts} data={data} onNavigate={setActive} onBackup={exportBackup} cloudConnected={Boolean(organizationId)}/> :
          active === "training_schedule" ? <WeeklyTrainingSchedule teams={data.teams} userId={auth?.user?.id || ""} language={language} /> :
          active === "attendance" ? <PlayerAttendanceCenter organizationId={organizationId} language={language} /> :
          active === "matches" ? <MatchesTournamentsCenter organizationId={organizationId} language={language} /> :
          active === "player_media" ? <PlayerMediaLibrary players={data.players} organizationId={organizationId} language={language} /> :
          active === "official_docs" ? <OfficialDocumentsCenter players={data.players} coaches={data.coaches} language={language} /> :
          active === "highlight_reels" ? <HighlightReels players={data.players} /> :
          active === "photographers" ? <PhotographersNetwork teams={data.teams} players={data.players} isOwner={workspace?.role === "platform_owner"} /> :
          active === "updates" ? <UpdatesSection /> :
          active === "accounts" ? <AccountsSection workspace={workspace} /> :
          <Section active={active} title={activeItem.label} rows={rows} search={search} setSearch={setSearch}
            onAdd={() => { setForm({}); setModal(active); }} onDelete={deleteRecord} onBackup={exportBackup} onOpenPlayer={openPlayerProfile}
            coachAccounts={coachAccounts} canManageCoachLinks={["platform_owner","org_admin"].includes(workspace?.role)}
            coachLinkBusy={coachLinkBusy} onLinkCoach={linkCoachAccount}/>}
        <footer>© {new Date().getFullYear()} LIORVEN · جميع الحقوق محفوظة <span>نسخة تجريبية محلية</span></footer>
      </div>
    </main>

    {selectedPlayer && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelectedPlayer(null)}>
      <div className="modal profile-modal">
        <div className="modal-head"><div><h3>الملف الرياضي — {selectedPlayer.name}</h3><p>بيانات رياضية أساسية قابلة للتحديث.</p></div><button className="icon-btn" onClick={() => setSelectedPlayer(null)}><X/></button></div>
        <section className="passport-card" aria-label="جواز سفر كروي عام">
          <div className="passport-card-top"><span className="passport-kicker">LIORVEN · GLOBAL FOOTBALL PASSPORT</span><button type="button" className="passport-print" onClick={()=>window.print()}>طباعة جواز اللاعب</button></div>
          <div className="passport-card-body">
            <div className="passport-emblem"><Trophy size={30}/><b>LIORVEN</b></div>
            <div className="passport-player">
              <small>جواز سفر كروي عام</small>
              <h2>{selectedPlayer.name}</h2>
              <p>{profileDraft.primary_position || selectedPlayer.primary_position || "المركز غير محدد"} · {profileDraft.nationality || selectedPlayer.nationality || "الجنسية غير محددة"}</p>
              <div className="passport-facts"><span>رقم القميص <b>{profileDraft.jersey_number || selectedPlayer.jersey_number || "—"}</b></span><span>الفريق <b>{selectedPlayer.team || "غير محدد"}</b></span></div>
            </div>
            <div className="passport-qr" aria-label="رمز الاستجابة السريعة غير مفعل"><div className="passport-qr-pattern"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><small>QR غير مُفعّل بعد</small></div>
          </div>
          <div className="passport-card-foot"><span>رقم الجواز: يصدر بعد اعتماد ملف اللاعب</span><span className="passport-status">{selectedPlayer.status || "ملف قيد الاستكمال"}</span></div>
          <p className="passport-disclaimer">بطاقة معاينة تصميمية فقط؛ لا تمثل اعتمادًا رسميًا ولا تحتوي حاليًا على رمز تحقق قابل للمسح.</p>
        </section>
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
        <section className="profile-private-contact">
          <h4>بيانات التواصل الخاصة باللاعب</h4>
          <p>كل حقل أدناه بجواره توضيح: <strong>(مخفي عن الكل)</strong> — لا يظهر للاعبين أو المدربين أو زوار الصفحة.</p>
          {!organizationId && <div className="profile-note">بيانات التواصل الخاصة متوقفة في الوضع التجريبي المحلي. يلزم الاتصال بقاعدة بيانات المؤسسة وتطبيق Migration 047 لحفظها بأمان؛ لن نخزنها على هذا الجهاز.</div>}
          <div className="profile-grid">
            <div><label>رقم الهاتف <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="tel" maxLength="40" value={profileDraft.phone} onChange={e=>setProfileDraft({...profileDraft,phone:e.target.value})} placeholder="رقم الهاتف" autoComplete="off"/></div>
            <div><label>رقم واتساب <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="tel" maxLength="40" value={profileDraft.whatsapp} onChange={e=>setProfileDraft({...profileDraft,whatsapp:e.target.value})} placeholder="رقم واتساب" autoComplete="off"/></div>
            <div className="full-width"><label>حساب فيسبوك <strong>(مخفي عن الكل)</strong></label><input disabled={!organizationId || !supabase} type="url" maxLength="500" value={profileDraft.facebook_url} onChange={e=>setProfileDraft({...profileDraft,facebook_url:e.target.value})} placeholder="رابط حساب اللاعب" autoComplete="off"/></div>
          </div>
          <small>تُحفظ هذه البيانات في جدول منفصل بسياسات وصول مستقلة. يراها اللاعب المرتبط بحسابه وإدارة المؤسسة المخولة فقط؛ ولا يحصل المدرب على صلاحية الاطلاع عليها. واجهة إدخالها الذاتية للاعب لم تُنفذ بعد.</small>
        </section>
        <div className="profile-note">البيانات الطبية والإصابات غير مشمولة في هذه المرحلة، وسيتم تصميمها لاحقًا بصلاحيات وموافقات منفصلة.</div>
        <div className="modal-actions"><button className="btn secondary" onClick={() => setSelectedPlayer(null)}>إغلاق الملف</button><button className="btn primary" onClick={savePlayerProfile} disabled={profileSaving}>{profileSaving ? "جارٍ الحفظ..." : "حفظ البيانات الرياضية"}</button></div>
        <div className="player-admin-profile-divider"><span>ملف اللاعب المتكامل</span><small>الأقسام التالية جزء من ملف اللاعب، وليست من قائمة السجلات الإدارية.</small></div>
        <PlayerProfileExperience
          user={auth.user}
          profile={{
            id:selectedPlayer.id,
            display_name:selectedPlayer.name,
            primary_position:profileDraft.primary_position || selectedPlayer.primary_position,
            nationality:profileDraft.nationality || selectedPlayer.nationality,
            club_name:selectedPlayer.club_name,
            team_name:selectedPlayer.team,
            jersey_number:profileDraft.jersey_number || selectedPlayer.jersey_number
          }}
          playerHistory={playerHistory}
          mediaPlayerId={selectedPlayer.id}
          organizationId={organizationId}
          supabaseClient={supabase}
          onOpenCommunication={(conversationId,section="inbox")=>{setSelectedPlayer(null);setSocialConversationToOpen(conversationId||null);setSocialStartTab(section);setActive("social");}}
        />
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
    {libraryOpen&&<div className="universal-media-library"><div className="panel-head"><div><b>مكتبتي الشخصية</b><p>ملفات خاصة بهذا الحساب فقط.</p></div><button className="btn secondary small" onClick={loadLibrary}>{t("refresh")}</button></div>
      {!supabase||!user?.id?<p>سجّل الدخول واربط قاعدة البيانات لاستخدام المكتبة.</p>:items.length===0?<p>لا توجد ملفات محفوظة بعد.</p>:<div className="universal-media-list">{items.map(item=><div key={item.id}><span>{item.kind==="image"?<Images size={16}/>:<Video size={16}/>}</span><b title={item.title}>{item.title}</b><small>{(item.size_bytes/1048576).toFixed(1)} MB</small><button className="btn secondary small" onClick={()=>openFile(item)}>فتح</button></div>)}</div>}
    </div>}
  </section>;
}

function PlayerMediaLibrary({ players, organizationId, language = "ar" }) {
  const mediaTranslations = {"en":{"مكتبة ملفات اللاعبين":"Player Media Library","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Private space for photos, videos, certificates and documents.","جارٍ الرفع...":"Uploading...","رفع ملف":"Upload file","اختر اللاعب":"Choose player","ملف ظاهر":"Visible files","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Add a player first to create a file library.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"The library is ready to connect, but uploads and cloud storage require Supabase setup and Migration 011.","جارٍ تحميل ملفات اللاعب...":"Loading player files...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"No files for this player yet. Start by uploading an image, video or certificate.","تنزيل":"Download","حذف":"Delete","قواعد المكتبة":"Library rules","حماية ملفات اللاعبين وخصوصيتهم":"Protecting player files and privacy","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Files are stored in private storage, not public links.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Players can view files linked to their account; only authorized staff can access them under organization policies.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"A guardian needs approved consent linked to the player.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Download links are temporary and expire after one minute.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Uploads support images, videos and PDF files up to 100 MB each.","صورة":"Image","فيديو":"Video","مستند":"Document","تعذر تحميل الملفات: ":"Could not load files: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Real file uploads require the organization database to be connected first.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Allowed: images, videos and PDF files only.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"File exceeds the current 100 MB limit.","فشل رفع الملف: ":"Upload failed: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Upload was rolled back because file metadata could not be saved: ","تم رفع الملف بنجاح.":"File uploaded successfully.","تعذر إنشاء رابط تنزيل آمن: ":"Could not create a secure download link: ","هل تريد حذف هذا الملف نهائيًا؟":"Permanently delete this file?","تعذر حذف سجل الملف: ":"Could not delete file record: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"File record deleted, but stored copy could not be removed: ","تم حذف الملف.":"File deleted."},"fr":{"مكتبة ملفات اللاعبين":"Bibliothèque média des joueurs","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Espace privé pour photos, vidéos, certificats et documents.","جارٍ الرفع...":"Téléversement...","رفع ملف":"Téléverser un fichier","اختر اللاعب":"Choisir un joueur","ملف ظاهر":"Fichiers visibles","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Ajoutez d’abord un joueur pour créer sa bibliothèque.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"La bibliothèque est prête à être connectée, mais le téléversement et le stockage cloud nécessitent Supabase et la migration 011.","جارٍ تحميل ملفات اللاعب...":"Chargement des fichiers du joueur...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Aucun fichier pour ce joueur. Ajoutez une photo, une vidéo ou un certificat.","تنزيل":"Télécharger","حذف":"Supprimer","قواعد المكتبة":"Règles de la bibliothèque","حماية ملفات اللاعبين وخصوصيتهم":"Protection des fichiers et de la vie privée","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Les fichiers sont stockés dans un espace privé, pas dans des liens publics.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Le joueur voit les fichiers liés à son compte ; seul le personnel autorisé y accède selon les règles de l’organisation.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"Le tuteur doit disposer d’un consentement approuvé lié au joueur.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Les liens de téléchargement expirent après une minute.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Les fichiers pris en charge sont les images, vidéos et PDF jusqu’à 100 Mo chacun.","صورة":"Image","فيديو":"Vidéo","مستند":"Document","تعذر تحميل الملفات: ":"Impossible de charger les fichiers : ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Le téléversement réel nécessite d’abord la connexion de la base de données de l’organisation.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Formats autorisés : images, vidéos et PDF uniquement.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"Le fichier dépasse la limite actuelle de 100 Mo.","فشل رفع الملف: ":"Échec du téléversement : ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Téléversement annulé car les métadonnées du fichier n’ont pas pu être enregistrées : ","تم رفع الملف بنجاح.":"Fichier téléversé avec succès.","تعذر إنشاء رابط تنزيل آمن: ":"Impossible de créer un lien de téléchargement sécurisé : ","هل تريد حذف هذا الملف نهائيًا؟":"Supprimer définitivement ce fichier ?","تعذر حذف سجل الملف: ":"Impossible de supprimer l’enregistrement : ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Enregistrement supprimé, mais la copie stockée n’a pas pu être supprimée : ","تم حذف الملف.":"Fichier supprimé."},"es":{"مكتبة ملفات اللاعبين":"Biblioteca multimedia de jugadores","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Espacio privado para fotos, vídeos, certificados y documentos.","جارٍ الرفع...":"Subiendo...","رفع ملف":"Subir archivo","اختر اللاعب":"Elegir jugador","ملف ظاهر":"Archivos visibles","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Añade primero un jugador para crear su biblioteca.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"La biblioteca está lista para conectarse, pero las cargas y el almacenamiento en la nube requieren configurar Supabase y aplicar la migración 011.","جارٍ تحميل ملفات اللاعب...":"Cargando archivos del jugador...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Aún no hay archivos para este jugador. Sube una imagen, vídeo o certificado.","تنزيل":"Descargar","حذف":"Eliminar","قواعد المكتبة":"Reglas de la biblioteca","حماية ملفات اللاعبين وخصوصيتهم":"Protección de archivos y privacidad de jugadores","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Los archivos se guardan en almacenamiento privado, no en enlaces públicos.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"El jugador ve los archivos vinculados a su cuenta; solo el personal autorizado puede acceder según las políticas de la organización.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"El tutor necesita un consentimiento aprobado vinculado al jugador.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Los enlaces de descarga son temporales y caducan en un minuto.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Se admiten imágenes, vídeos y PDF de hasta 100 MB por archivo.","صورة":"Imagen","فيديو":"Vídeo","مستند":"Documento","تعذر تحميل الملفات: ":"No se pudieron cargar los archivos: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"La carga real requiere conectar primero la base de datos de la organización.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Permitidos: imágenes, vídeos y archivos PDF únicamente.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"El archivo supera el límite actual de 100 MB.","فشل رفع الملف: ":"Error al subir el archivo: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Se canceló la carga porque no se pudieron guardar los metadatos: ","تم رفع الملف بنجاح.":"Archivo subido correctamente.","تعذر إنشاء رابط تنزيل آمن: ":"No se pudo crear un enlace de descarga seguro: ","هل تريد حذف هذا الملف نهائيًا؟":"¿Eliminar este archivo permanentemente?","تعذر حذف سجل الملف: ":"No se pudo eliminar el registro: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Se eliminó el registro, pero no se pudo borrar la copia almacenada: ","تم حذف الملف.":"Archivo eliminado."},"de":{"مكتبة ملفات اللاعبين":"Spieler-Mediathek","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Privater Bereich für Fotos, Videos, Zertifikate und Dokumente.","جارٍ الرفع...":"Wird hochgeladen...","رفع ملف":"Datei hochladen","اختر اللاعب":"Spieler auswählen","ملف ظاهر":"Sichtbare Dateien","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Fügen Sie zuerst einen Spieler hinzu, um eine Mediathek anzulegen.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"Die Mediathek ist bereit zur Verbindung; Uploads und Cloud-Speicherung erfordern jedoch die Supabase-Einrichtung und Migration 011.","جارٍ تحميل ملفات اللاعب...":"Spielerdateien werden geladen...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Für diesen Spieler gibt es noch keine Dateien. Laden Sie ein Bild, Video oder Zertifikat hoch.","تنزيل":"Herunterladen","حذف":"Löschen","قواعد المكتبة":"Mediathek-Regeln","حماية ملفات اللاعبين وخصوصيتهم":"Schutz der Spielerdaten und Privatsphäre","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Dateien werden privat gespeichert und nicht über öffentliche Links bereitgestellt.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Spieler sehen die mit ihrem Konto verknüpften Dateien; nur autorisiertes Personal hat gemäß Organisationsrichtlinien Zugriff.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"Für Erziehungsberechtigte ist eine genehmigte, dem Spieler zugeordnete Einwilligung erforderlich.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Download-Links sind temporär und laufen nach einer Minute ab.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Unterstützt werden Bilder, Videos und PDF-Dateien bis zu 100 MB pro Datei.","صورة":"Bild","فيديو":"Video","مستند":"Dokument","تعذر تحميل الملفات: ":"Dateien konnten nicht geladen werden: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Für echte Uploads muss zuerst die Organisationsdatenbank verbunden werden.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Erlaubt sind nur Bilder, Videos und PDF-Dateien.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"Die Datei überschreitet das aktuelle Limit von 100 MB.","فشل رفع الملف: ":"Upload fehlgeschlagen: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Upload wurde abgebrochen, da die Dateimetadaten nicht gespeichert werden konnten: ","تم رفع الملف بنجاح.":"Datei erfolgreich hochgeladen.","تعذر إنشاء رابط تنزيل آمن: ":"Sicherer Download-Link konnte nicht erstellt werden: ","هل تريد حذف هذا الملف نهائيًا؟":"Diese Datei dauerhaft löschen?","تعذر حذف سجل الملف: ":"Dateieintrag konnte nicht gelöscht werden: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Dateieintrag gelöscht, aber die gespeicherte Kopie konnte nicht entfernt werden: ","تم حذف الملف.":"Datei gelöscht."},"it":{"مكتبة ملفات اللاعبين":"Libreria media dei giocatori","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Spazio privato per foto, video, certificati e documenti.","جارٍ الرفع...":"Caricamento...","رفع ملف":"Carica file","اختر اللاعب":"Scegli giocatore","ملف ظاهر":"File visibili","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Aggiungi prima un giocatore per creare la sua libreria.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"La libreria è pronta per il collegamento, ma caricamenti e archiviazione cloud richiedono la configurazione di Supabase e la Migration 011.","جارٍ تحميل ملفات اللاعب...":"Caricamento dei file del giocatore...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Nessun file per questo giocatore. Carica una foto, un video o un certificato.","تنزيل":"Scarica","حذف":"Elimina","قواعد المكتبة":"Regole della libreria","حماية ملفات اللاعبين وخصوصيتهم":"Protezione dei file e della privacy dei giocatori","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"I file sono salvati in uno spazio privato, non tramite link pubblici.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Il giocatore vede i file collegati al proprio account; solo il personale autorizzato può accedervi secondo le regole dell’organizzazione.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"Il tutore necessita di un consenso approvato collegato al giocatore.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"I link di download sono temporanei e scadono dopo un minuto.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Sono supportati immagini, video e PDF fino a 100 MB per file.","صورة":"Immagine","فيديو":"Video","مستند":"Documento","تعذر تحميل الملفات: ":"Impossibile caricare i file: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Il caricamento effettivo richiede prima il collegamento del database dell’organizzazione.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Sono consentiti solo immagini, video e PDF.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"Il file supera il limite attuale di 100 MB.","فشل رفع الملف: ":"Caricamento non riuscito: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Caricamento annullato perché non è stato possibile salvare i metadati del file: ","تم رفع الملف بنجاح.":"File caricato correttamente.","تعذر إنشاء رابط تنزيل آمن: ":"Impossibile creare un link di download sicuro: ","هل تريد حذف هذا الملف نهائيًا؟":"Eliminare definitivamente questo file?","تعذر حذف سجل الملف: ":"Impossibile eliminare il record: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Record eliminato, ma non è stato possibile rimuovere la copia archiviata: ","تم حذف الملف.":"File eliminato."},"pt":{"مكتبة ملفات اللاعبين":"Biblioteca de mídia dos jogadores","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Espaço privado para fotos, vídeos, certificados e documentos.","جارٍ الرفع...":"Enviando...","رفع ملف":"Enviar arquivo","اختر اللاعب":"Escolher jogador","ملف ظاهر":"Arquivos visíveis","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Adicione primeiro um jogador para criar uma biblioteca.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"A biblioteca está pronta para conexão, mas o envio e o armazenamento em nuvem exigem configurar o Supabase e aplicar a migração 011.","جارٍ تحميل ملفات اللاعب...":"Carregando arquivos do jogador...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Ainda não há arquivos para este jogador. Envie uma imagem, vídeo ou certificado.","تنزيل":"Baixar","حذف":"Excluir","قواعد المكتبة":"Regras da biblioteca","حماية ملفات اللاعبين وخصوصيتهم":"Proteção dos arquivos e da privacidade dos jogadores","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Os arquivos são armazenados em espaço privado, não em links públicos.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"O jogador vê os arquivos vinculados à sua conta; somente funcionários autorizados podem acessá-los conforme as políticas da organização.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"O responsável precisa de consentimento aprovado vinculado ao jogador.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Os links de download são temporários e expiram em um minuto.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"São aceitos imagens, vídeos e PDFs de até 100 MB por arquivo.","صورة":"Imagem","فيديو":"Vídeo","مستند":"Documento","تعذر تحميل الملفات: ":"Não foi possível carregar os arquivos: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"O envio real exige conectar primeiro o banco de dados da organização.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Permitidos apenas imagens, vídeos e arquivos PDF.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"O arquivo excede o limite atual de 100 MB.","فشل رفع الملف: ":"Falha ao enviar arquivo: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"O envio foi revertido porque não foi possível salvar os metadados do arquivo: ","تم رفع الملف بنجاح.":"Arquivo enviado com sucesso.","تعذر إنشاء رابط تنزيل آمن: ":"Não foi possível criar um link seguro para download: ","هل تريد حذف هذا الملف نهائيًا؟":"Excluir este arquivo permanentemente?","تعذر حذف سجل الملف: ":"Não foi possível excluir o registro: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Registro excluído, mas não foi possível remover a cópia armazenada: ","تم حذف الملف.":"Arquivo excluído."},"tr":{"مكتبة ملفات اللاعبين":"Oyuncu Medya Kütüphanesi","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Fotoğraf, video, sertifika ve belgeler için özel alan.","جارٍ الرفع...":"Yükleniyor...","رفع ملف":"Dosya yükle","اختر اللاعب":"Oyuncu seç","ملف ظاهر":"Görünen dosya","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Dosya kütüphanesi oluşturmak için önce oyuncu ekleyin.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"Kütüphane bağlantıya hazır; ancak yükleme ve bulut depolama için Supabase kurulumu ve 011 numaralı geçiş gerekir.","جارٍ تحميل ملفات اللاعب...":"Oyuncu dosyaları yükleniyor...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"Bu oyuncu için henüz dosya yok. Bir fotoğraf, video veya sertifika yükleyin.","تنزيل":"İndir","حذف":"Sil","قواعد المكتبة":"Kütüphane kuralları","حماية ملفات اللاعبين وخصوصيتهم":"Oyuncu dosyalarının ve gizliliğinin korunması","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Dosyalar herkese açık bağlantılarda değil, özel depolama alanında saklanır.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Oyuncu hesabına bağlı dosyaları görür; yalnızca kurum politikalarına göre yetkili personel erişebilir.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"Veli için oyuncuya bağlı onaylı izin gerekir.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"İndirme bağlantıları geçicidir ve bir dakika sonra sona erer.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Dosya başına 100 MB'a kadar resim, video ve PDF desteklenir.","صورة":"Görsel","فيديو":"Video","مستند":"Belge","تعذر تحميل الملفات: ":"Dosyalar yüklenemedi: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Gerçek dosya yükleme için önce kurum veritabanı bağlanmalıdır.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Yalnızca resim, video ve PDF dosyalarına izin verilir.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"Dosya mevcut 100 MB sınırını aşıyor.","فشل رفع الملف: ":"Dosya yüklenemedi: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Dosya bilgileri kaydedilemediği için yükleme geri alındı: ","تم رفع الملف بنجاح.":"Dosya başarıyla yüklendi.","تعذر إنشاء رابط تنزيل آمن: ":"Güvenli indirme bağlantısı oluşturulamadı: ","هل تريد حذف هذا الملف نهائيًا؟":"Bu dosya kalıcı olarak silinsin mi?","تعذر حذف سجل الملف: ":"Dosya kaydı silinemedi: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Dosya kaydı silindi ancak depolanan kopya kaldırılamadı: ","تم حذف الملف.":"Dosya silindi."},"ru":{"مكتبة ملفات اللاعبين":"Медиатека игроков","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"Приватное пространство для фотографий, видео, сертификатов и документов.","جارٍ الرفع...":"Загрузка...","رفع ملف":"Загрузить файл","اختر اللاعب":"Выбрать игрока","ملف ظاهر":"Видимые файлы","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"Сначала добавьте игрока, чтобы создать его медиатеку.","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"Медиатека готова к подключению, но загрузка и облачное хранение требуют настройки Supabase и миграции 011.","جارٍ تحميل ملفات اللاعب...":"Загрузка файлов игрока...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"У этого игрока пока нет файлов. Загрузите фото, видео или сертификат.","تنزيل":"Скачать","حذف":"Удалить","قواعد المكتبة":"Правила медиатеки","حماية ملفات اللاعبين وخصوصيتهم":"Защита файлов и конфиденциальности игроков","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"Файлы хранятся в приватном хранилище, а не по общедоступным ссылкам.","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"Игрок видит файлы, связанные с его аккаунтом; доступ сотрудников ограничен правами организации.","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"Опекуну требуется подтвержденное согласие, связанное с игроком.","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"Ссылки для скачивания временные и действуют одну минуту.","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"Поддерживаются изображения, видео и PDF до 100 МБ на файл.","صورة":"Изображение","فيديو":"Видео","مستند":"Документ","تعذر تحميل الملفات: ":"Не удалось загрузить файлы: ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"Для загрузки файлов необходимо сначала подключить базу данных организации.","المسموح: الصور والفيديوهات وملفات PDF فقط.":"Разрешены только изображения, видео и PDF.","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"Размер файла превышает текущий лимит 100 МБ.","فشل رفع الملف: ":"Ошибка загрузки файла: ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"Загрузка отменена, так как не удалось сохранить метаданные файла: ","تم رفع الملف بنجاح.":"Файл успешно загружен.","تعذر إنشاء رابط تنزيل آمن: ":"Не удалось создать безопасную ссылку для скачивания: ","هل تريد حذف هذا الملف نهائيًا؟":"Удалить этот файл навсегда?","تعذر حذف سجل الملف: ":"Не удалось удалить запись файла: ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"Запись удалена, но сохраненную копию удалить не удалось: ","تم حذف الملف.":"Файл удален."},"zh":{"مكتبة ملفات اللاعبين":"球员媒体库","مساحة خاصة للصور والفيديوهات والشهادات والمستندات.":"用于照片、视频、证书和文档的私人空间。","جارٍ الرفع...":"正在上传...","رفع ملف":"上传文件","اختر اللاعب":"选择球员","ملف ظاهر":"可见文件","أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات.":"请先添加球员，再为其创建文件库。","المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011.":"媒体库已准备连接，但上传和云存储需要配置 Supabase 并应用迁移 011。","جارٍ تحميل ملفات اللاعب...":"正在加载球员文件...","لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة.":"该球员暂无文件。请先上传图片、视频或证书。","تنزيل":"下载","حذف":"删除","قواعد المكتبة":"媒体库规则","حماية ملفات اللاعبين وخصوصيتهم":"保护球员文件与隐私","الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة.":"文件保存在私人存储空间，不使用公开链接。","اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة.":"球员可查看与其账户关联的文件；只有符合机构权限的授权员工可以访问。","ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب.":"监护人需要获得与球员关联的批准同意。","روابط التنزيل مؤقتة لمدة دقيقة واحدة.":"下载链接为临时链接，一分钟后失效。","الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف.":"支持图片、视频和 PDF，每个文件最大 100 MB。","صورة":"图片","فيديو":"视频","مستند":"文档","تعذر تحميل الملفات: ":"无法加载文件： ","رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.":"实际上传文件前，需要先连接机构数据库。","المسموح: الصور والفيديوهات وملفات PDF فقط.":"仅允许图片、视频和 PDF 文件。","حجم الملف يتجاوز الحد الحالي 100 ميجابايت.":"文件超过当前 100 MB 限制。","فشل رفع الملف: ":"文件上传失败： ","تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ":"由于无法保存文件元数据，上传已回滚： ","تم رفع الملف بنجاح.":"文件上传成功。","تعذر إنشاء رابط تنزيل آمن: ":"无法创建安全下载链接： ","هل تريد حذف هذا الملف نهائيًا؟":"确定永久删除此文件吗？","تعذر حذف سجل الملف: ":"无法删除文件记录： ","حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ":"文件记录已删除，但无法移除存储副本： ","تم حذف الملف.":"文件已删除。"}};
  const t = (value) => mediaTranslations[language]?.[value] || value;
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
    if (error) { setNotice(t("تعذر تحميل الملفات: ") + error.message); setItems([]); }
    else setItems(data || []);
    setLoading(false);
  }
  useEffect(() => { refresh(); }, [organizationId, selectedId]);

  async function uploadFile(event) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file || !player) return;
    if (!organizationId || !supabase) { setNotice(t("رفع الملفات الحقيقي يحتاج ربط قاعدة بيانات المؤسسة أولًا.")); return; }
    const allowed = ["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime","application/pdf"].includes(file.type);
    if (!allowed) { setNotice(t("المسموح: الصور والفيديوهات وملفات PDF فقط.")); return; }
    if (file.size > 100 * 1024 * 1024) { setNotice(t("حجم الملف يتجاوز الحد الحالي 100 ميجابايت.")); return; }
    setUploading(true); setNotice("");
    const safeName = file.name.normalize("NFKC").replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-90) || "file";
    const path = `${organizationId}/${player.id}/${crypto.randomUUID()}-${safeName}`;
    const { error: storageError } = await supabase.storage.from(bucket).upload(path, file, { contentType:file.type, upsert:false });
    if (storageError) { setNotice(t("فشل رفع الملف: ") + storageError.message); setUploading(false); return; }
    const kind = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "document";
    const { error: rowError } = await supabase.from("player_personal_media").insert({
      organization_id:organizationId, player_id:player.id, uploaded_by:(await supabase.auth.getUser()).data.user?.id,
      bucket_name:bucket, object_path:path, kind, title:file.name, mime_type:file.type, size_bytes:file.size
    });
    if (rowError) {
      await supabase.storage.from(bucket).remove([path]);
      setNotice(t("تم إلغاء رفع الملف لأن تسجيل بياناته لم يكتمل: ") + rowError.message);
    } else { setNotice(t("تم رفع الملف بنجاح.")); await refresh(); }
    setUploading(false);
  }

  async function downloadFile(item) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(item.object_path, 60);
    if (error) { setNotice(t("تعذر إنشاء رابط تنزيل آمن: ") + error.message); return; }
    const link = document.createElement("a"); link.href = data.signedUrl; link.target = "_blank"; link.rel = "noopener noreferrer"; link.click();
  }

  async function deleteFile(item) {
    if (!window.confirm(t("هل تريد حذف هذا الملف نهائيًا؟"))) return;
    const { error } = await supabase.from("player_personal_media").delete().eq("id", item.id).eq("organization_id", organizationId);
    if (error) { setNotice(t("تعذر حذف سجل الملف: ") + error.message); return; }
    const removed = await supabase.storage.from(bucket).remove([item.object_path]);
    if (removed.error) setNotice(t("حُذف سجل الملف، لكن تعذر حذف النسخة المخزنة: ") + removed.error.message);
    else setNotice(t("تم حذف الملف."));
    await refresh();
  }

  return <div className="media-library-page">
    <div className="page-heading"><div><div className="eyebrow">PLAYER MEDIA VAULT</div><h1>{t("مكتبة ملفات اللاعبين" )}</h1><p>{t("مساحة خاصة للصور والفيديوهات والشهادات والمستندات." )}</p></div>
      <label className="btn primary media-upload-label"><Upload size={16}/>{uploading ? "جارٍ الرفع..." : "رفع ملف"}<input type="file" accept="image/*,video/*,application/pdf" onChange={uploadFile} disabled={uploading || !player}/></label>
    </div>
    <section className="panel">
      <div className="media-toolbar"><div><label className="field-label" htmlFor="media-player">{t("اختر اللاعب" )}</label><select id="media-player" className="player-select" value={selectedId} onChange={e=>setSelectedId(e.target.value)}>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="media-stats"><b>{items.length}</b><small>{t("ملف ظاهر" )}</small></div></div>
      {!player ? <div className="empty-state">{t("أضف لاعبًا أولًا حتى تنشئ له مكتبة ملفات." )}</div> : !organizationId || !supabase ? <div className="empty-state">{t("المكتبة جاهزة للربط، لكن رفع الملفات وتخزينها السحابي لن يعمل قبل إعداد Supabase وتطبيق Migration 011." )}</div> : loading ? <div className="empty-state">{t("جارٍ تحميل ملفات اللاعب..." )}</div> : items.length === 0 ? <div className="empty-state">{t("لا توجد ملفات لهذا اللاعب حتى الآن. ابدأ برفع صورة أو فيديو أو شهادة." )}</div> :
        <div className="media-grid">{items.map(item=><article className="media-card" key={item.id}><div className="media-type">{item.kind === "image" ? <Images/> : item.kind === "video" ? <Video/> : <FileText/>}</div><div className="media-info"><b title={item.title}>{item.title}</b><small>{item.kind === "image" ? t("صورة") : item.kind === "video" ? t("فيديو") : t("مستند")} · {(item.size_bytes/1048576).toFixed(2)} MB</small><small>{new Date(item.created_at).toLocaleDateString("ar-EG")}</small></div><div className="media-actions"><button className="btn secondary small" onClick={()=>downloadFile(item)}><Download size={14}/> {t("تنزيل")}</button><button className="delete-btn" onClick={()=>deleteFile(item)} title={t("حذف")}><Trash2 size={15}/></button></div></article>)}</div>}
      {notice && <p className="media-notice" role="status">{notice}</p>}
    </section>
    <section className="panel media-rules"><div className="panel-head"><div><h2>{t("قواعد المكتبة" )}</h2><p>{t("حماية ملفات اللاعبين وخصوصيتهم" )}</p></div><ShieldCheck color="#159c8b"/></div><ul><li>{t("الملفات تُحفظ في مساحة تخزين خاصة وليست روابط عامة." )}</li><li>{t("اللاعب يرى ملفاته المرتبطة بحسابه، والموظفون المصرح لهم فقط يمكنهم الوصول وفق سياسات المؤسسة." )}</li><li>{t("ولي الأمر يحتاج موافقة معتمدة مرتبطة باللاعب." )}</li><li>{t("روابط التنزيل مؤقتة لمدة دقيقة واحدة." )}</li><li>{t("الرفع الحالي يدعم الصور والفيديو وPDF حتى 100 ميجابايت للملف." )}</li></ul></section>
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
    const payload=[...existing,...uploaded];
    const result=isOwner
      ? await supabase.from("platform_photo_requests").update({delivery_files:payload,delivery_status:"uploaded",status:"delivered",delivered_at:new Date().toISOString()}).eq("id",requestId)
      : await supabase.rpc("attach_photographer_delivery_files",{p_request_id:requestId,p_files:uploaded});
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
  async function resolveVoicemailAvatars(rows){
    const entries=[];
    for(const row of rows||[]){
      if(row.caller_avatar_path)entries.push([row.id+":caller",row.caller_avatar_path]);
      if(row.recipient_avatar_path)entries.push([row.id+":recipient",row.recipient_avatar_path]);
    }
    const resolved=await Promise.all(entries.map(async([key,path])=>{
      const {data,error}=await supabase.storage.from("liorven-avatars").createSignedUrl(path,300);
      return [key,error?null:data?.signedUrl||null];
    }));
    setVoicemailAvatars(prev=>({...prev,...Object.fromEntries(resolved)}));
  }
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
  const publicPrivacyFlags = requestMode === "public" ? getPublicSupportPrivacyFlags(subject,message) : [];
  const visible = professionals.filter(p=>`${p.full_name} ${p.professional_type} ${p.city||""} ${p.services||""}`.toLowerCase().includes(search.toLowerCase()));
  async function submit(e){
    e.preventDefault();
    if(!selected){setNotice("لا يوجد ملف لاعب مرتبط بحسابك أو بحساب ولي الأمر. لا يمكن إرسال طلب دون ربط صحيح.");return;}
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
        <div className="support-privacy"><ShieldCheck size={20}/><div><b>{requestMode==="public"?"منشور عام مجهول الهوية":"محادثة خاصة مع المختص الذي تختاره"}</b><p>{requestMode==="public"?"يرى المشكلة جميع المختصين الموثقين في هذه الشبكة، مفوضين وغير مفوضين. لا يظهر اسم اللاعب أو صورته أو رابط ملفه. الرد المهني العلني للمختصين المفوضين فقط. لا تكتب بنفسك معلومات تكشف هويتك.":"لن يرى الرسالة إلا صاحب الطلب/ولي الأمر والمختص المفوض المختار. لا تصل إلى إدارة LIORVEN أو بقية المختصين ضمن هذا المسار."}</p></div></div>
        <div className="physio-grid"><label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>
          {requestMode==="private"&&<label>المختص المفوض<select value={selectedProfessionalId} onChange={e=>setSelectedProfessionalId(e.target.value)} required><option value="">اختر المختص بنفسك</option>{delegatedProfessionals.map(p=><option key={p.id} value={p.id}>{p.full_name} — {p.professional_type}{p.city?` · ${p.city}`:""}</option>)}</select></label>}
          <label>موضوع الطلب<input required minLength="3" maxLength="140" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="اكتب عنوانًا مختصرًا للمشكلة"/></label>
          <label className="full">تفاصيل المشكلة<textarea required minLength="10" maxLength="3000" rows="4" value={message} onChange={e=>setMessage(e.target.value)} placeholder="اكتب التفاصيل الضرورية فقط، ولا تذكر بيانات شخصية أو معلومات تكشف الهوية في النشر العام."/></label></div>
        {requestMode==="public"&&<><div className="notice" role="note"><b>مراجعة الخصوصية قبل النشر:</b> احذف الاسم وأسماء الأقارب وأرقام الهاتف والبريد والعنوان والمدرسة/النادي وأي تفاصيل نادرة قد تكشف الشخصية. الفحص الآلي محدود ولا يضمن منع إعادة التعرف.</div>{publicPrivacyFlags.length>0&&<div className="notice" role="alert">رُصدت بيانات قد تكشف الهوية: {publicPrivacyFlags.join("، ")}. احذفها قبل النشر.</div>}<label className="check-row"><input type="checkbox" checked={publicPrivacyConfirmed} onChange={e=>setPublicPrivacyConfirmed(e.target.checked)}/> راجعت الموضوع والتفاصيل، ولا تتضمن أي اسم أو وسيلة تواصل أو معلومة تكشف هوية اللاعب أو أسرته.</label></>}
        <label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{requestMode==="public"?"أوافق صراحة على نشر المشكلة علنًا دون اسمي أو صورتي، وأفهم أن المختصين الموثقين في الشبكة سيتمكنون من قراءتها.":"أوافق على إرسال هذه الرسالة الخاصة إلى المختص المفوض الذي اخترته فقط."}</label>
        {selected?.is_minor&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على {requestMode==="public"?"النشر العلني المجهول لمشكلة اللاعب القاصر":"إرسال الطلب الخاص إلى المختص المختار"}.</label>}
        <button className="btn primary" disabled={loading||!consent||!subject.trim()||message.trim().length<10||(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length>0))||(requestMode==="private"&&(!selectedProfessionalId||!delegatedProfessionals.length))||(selected?.is_minor&&!guardianConsent)}>{loading?"جارٍ الإرسال...":requestMode==="public"?"نشر المشكلة دون هوية":"إرسال للمختص المختار"}</button>
      </form>}
      {notice&&<div className="notice" role="status">{notice}</div>}
    </section>
    {privateReplies.length>0&&<section className="panel"><div className="panel-head"><div><h2>الردود الخاصة على طلباتك</h2><p>لا يراها إلا صاحب الطلب أو ولي الأمر صاحب الصلاحية.</p></div><LockKeyhole/></div>{privateReplies.map(r=><article className="support-inquiry" key={r.id}><b>{r.subject}</b><small>{r.status==="closed"?"مغلق":"قيد المتابعة"} · {r.professional_responded_at?new Date(r.professional_responded_at).toLocaleString("ar-EG"):""}</small><p>{r.professional_response}</p></article>)}</section>}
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
      {players.find(p=>p.player_id===playerId)?.is_minor&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على استفسار اللاعب القاصر.</label>}
      <button className="btn primary" disabled={busy||loading}>{busy?"جارٍ الإرسال...":"إرسال الاستفسار بسرية"}</button></form>}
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

function PhysiotherapyPublicNetwork(){
  const [players,setPlayers]=useState([]);
  const [professionals,setProfessionals]=useState([]);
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
  async function refresh(){
    if(!supabase){setNotice("يلزم تسجيل الدخول لعرض شبكة العلاج الطبيعي.");return;}
    setLoading(true);
    const [p,d,q]=await Promise.all([
      supabase.rpc("get_my_physiotherapy_players"),
      supabase.rpc("get_delegated_physiotherapists"),
      supabase.rpc("get_my_physiotherapy_inquiries")
    ]);
    if(p.error||d.error||q.error)setNotice("تعذر تحميل شبكة العلاج الطبيعي: "+(p.error?.message||d.error?.message||q.error?.message));
    else{
      setPlayers(p.data||[]);setProfessionals(d.data||[]);setInquiries(q.data||[]);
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
    if(selected?.is_minor&&!guardianConsent){setNotice("يلزم تأكيد موافقة ولي الأمر للقاصر.");return;}
    setBusy(true);const {error}=await supabase.rpc("submit_physiotherapy_inquiry",{p_player_id:playerId,p_profile_id:profileId,p_subject:subject.trim(),p_question:question.trim(),p_guardian_consent:guardianConsent});setBusy(false);
    if(error){setNotice("تعذر إرسال الاستفسار: "+error.message);return;}
    setSubject("");setQuestion("");setConsent(false);setGuardianConsent(false);setNotice("تم إرسال الاستفسار بسرية إلى الأخصائي الذي اخترته.");await refresh();
  }
  return <div className="support-network-page" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PHYSIOTHERAPY NETWORK</div><h1>شبكة العلاج الطبيعي</h1><p>دليل أخصائيي العلاج الطبيعي الرياضي المعتمدين والاستفسارات الخاصة.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>تحديث</button></div>
    <div className="support-privacy"><ShieldCheck size={20}/><div><b>خصوصية الاستفسارات</b><p>لا يرى الاستفسار إلا صاحبه أو ولي الأمر المخوّل والأخصائي المفوض الذي اخترته. لا يحصل الأخصائي على وصول عام إلى ملف اللاعب أو بياناته.</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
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
      {players.find(p=>p.player_id===playerId)?.is_minor&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على إرسال استفسار اللاعب القاصر.</label>}
      <button className="btn primary" disabled={busy||loading}>{busy?"جارٍ الإرسال...":"إرسال الاستفسار بسرية"}</button></form>}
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
    const [i,p,settings,q]=await Promise.all([
      supabase.from("platform_physiotherapist_invites").select("id,invitee_name,email,phone,city,specialty,note,status,created_at,sent_at").order("created_at",{ascending:false}).limit(300),
      supabase.from("platform_physiotherapist_profiles").select("id,user_id,full_name,city,specialty,qualifications,license_number,experience_years,bio,verification_status,response_delegated,response_delegated_at,created_at").order("created_at",{ascending:false}).limit(300),
      supabase.from("platform_physiotherapy_settings").select("max_delegated_responders").eq("id",1).maybeSingle(),
      supabase.from("platform_physiotherapy_inquiries").select("id,requester_id,subject,question,requester_is_minor,guardian_consent_confirmed,assigned_profile_id,status,response,created_at").order("created_at",{ascending:false}).limit(200)
    ]);
    if(i.error||p.error||settings.error||q.error){setNotice("تعذر تحميل الشبكة. راجع تطبيق Migration 059 وسياسات RLS. "+(i.error?.message||p.error?.message));}
    else {setInvites(i.data||[]);setProfiles(p.data||[]);setInquiries(q.data||[]);setDelegationLimit(settings.data?.max_delegated_responders??20);setNotice("تم تحميل الدعوات والملفات المهنية وصلاحيات التفويض من قاعدة البيانات.");}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[]);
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
    <div className="page-heading"><div><div className="eyebrow">LIORVEN PROFESSIONAL NETWORK</div><h1>شبكة العلاج الطبيعي</h1><p>إدارة دعوات الأخصائيين وملفاتهم المهنية والتحقق من المؤهلات.</p></div><button className="btn secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/>{loading?"جارٍ التحديث...":"تحديث"}</button></div>
    <div className="physio-notice"><ShieldCheck size={19}/><div><b>شبكة مهنية وليست خدمة تشخيص أو علاج عن بُعد</b><p>المرحلة الحالية لا تجمع تشخيصات أو سجلات إصابات أو ملفات صحية للاعبين. بيانات التواصل والمؤهلات هنا إدارية وخاصة بمالك المنصة.</p></div></div>
    {!connected&&<div className="notice cloud-error">لا يوجد اتصال بقاعدة البيانات. تم تعطيل الحفظ المحلي عمدًا لحماية بيانات الأخصائيين.</div>}
    {notice&&<div className="notice" role="status">{notice}</div>}
    <div className="physio-tabs"><button className={tab==="invites"?"active":""} onClick={()=>setTab("invites")}>الدعوات ({invites.length})</button><button className={tab==="profiles"?"active":""} onClick={()=>setTab("profiles")}>الملفات المهنية ({profiles.length})</button><button className={tab==="add"?"active":""} onClick={()=>setTab("add")}>إضافة أخصائي</button><button className={tab==="inquiries"?"active":""} onClick={()=>setTab("inquiries")}>صندوق الاستفسارات ({inquiries.length})</button></div>
    {tab==="invites"&&<><form className="panel physio-form" onSubmit={addInvite}><div className="panel-head"><div><h2>إنشاء دعوة انضمام</h2><p>يُحفظ سجل الدعوة، ثم ترسلها يدويًا. لا توجد خدمة إرسال بريد أو SMS متصلة حاليًا.</p></div><Mail/></div><div className="physio-grid"><label>اسم الأخصائي *<input value={invite.name} onChange={e=>setInvite({...invite,name:e.target.value})} required maxLength="120"/></label><label>البريد الإلكتروني<input type="email" value={invite.email} onChange={e=>setInvite({...invite,email:e.target.value})} maxLength="254"/></label><label>رقم الهاتف<input value={invite.phone} onChange={e=>setInvite({...invite,phone:e.target.value})} maxLength="40"/></label><label>المحافظة<input value={invite.city} onChange={e=>setInvite({...invite,city:e.target.value})} maxLength="100"/></label><label>التخصص<input value={invite.specialty} onChange={e=>setInvite({...invite,specialty:e.target.value})} maxLength="120"/></label><label className="full">ملاحظة داخلية<textarea value={invite.note} onChange={e=>setInvite({...invite,note:e.target.value})} maxLength="1000" rows="2"/></label></div><button className="btn primary" disabled={!connected||loading}>حفظ الدعوة</button></form>
      <section className="panel"><div className="panel-head"><div><h2>سجل الدعوات</h2><p>تحديث الحالة يدوي بعد التواصل مع الأخصائي.</p></div><Users/></div>{invites.length===0?<div className="empty-state">لا توجد دعوات مسجلة حتى الآن.</div>:invites.map(row=><article className="physio-row" key={row.id}><div><b>{row.invitee_name}</b><small>{[row.specialty,row.city,row.email,row.phone].filter(Boolean).join(" · ")}</small><small>تاريخ التسجيل: {new Date(row.created_at).toLocaleDateString("ar-EG")}</small></div><div className="physio-row-actions"><span className={`physio-status ${row.status}`}>{statusLabel[row.status]||row.status}</span><button className="btn secondary small" onClick={()=>copyInvite(row)}>نسخ نص الدعوة</button><select aria-label="حالة الدعوة" value={row.status} disabled={loading} onChange={e=>updateInvite(row.id,e.target.value)}>{Object.entries(statusLabel).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div></article>)}</section></>}
    {tab==="profiles"&&<section className="panel"><div className="panel-head"><div><h2>دليل الأخصائيين</h2><p>لا يُعرض أي ملف باعتباره معتمدًا إلا بعد مراجعة المؤهلات والترخيص المهني.</p></div><Search/></div><div className="physio-delegation-settings"><label>الحد الأقصى للأطباء المفوّضين<input type="number" min="0" max="500" value={delegationLimit} disabled={delegationBusy} onChange={e=>setDelegationLimit(e.target.value)} onBlur={e=>saveDelegationLimit(e.target.value)}/></label><b>المفوّضون حاليًا: {profiles.filter(x=>x.response_delegated).length} / {delegationLimit}</b><small>الصلاحية تمنحها الإدارة فقط. يجب ربط حساب LIORVEN للطبيب أولًا حتى يظهر للاعبين ويستقبل الاستفسارات.</small></div><input className="physio-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو المحافظة أو التخصص"/>{filtered.length===0?<div className="empty-state">لا توجد ملفات مطابقة.</div>:filtered.map(row=><article className="physio-row" key={row.id}><div><b>{row.full_name}</b><small>{[row.specialty,row.city,row.qualifications].filter(Boolean).join(" · ")}</small><small>رقم الترخيص: {row.license_number||"لم يسجل"} · الخبرة: {row.experience_years??"—"} سنة</small>{row.bio&&<p>{row.bio}</p>}</div><div className="physio-row-actions"><span className={`physio-status ${row.verification_status}`}>{verifyLabel[row.verification_status]||row.verification_status}</span><button className="btn secondary small" disabled={loading||Boolean(row.user_id)} onClick={()=>linkPhysiotherapistAccount(row.id)}>{row.user_id?"الحساب مرتبط":"ربط حساب الطبيب"}</button><select aria-label="حالة التحقق من الأخصائي" value={row.verification_status} disabled={loading||delegationBusy} onChange={e=>updateProfile(row.id,e.target.value)}><option value="pending">بانتظار التحقق</option><option value="verified">تم التحقق من المؤهلات</option><option value="suspended">إيقاف الملف</option></select><button className={`btn small ${row.response_delegated?"danger":"secondary"}`} disabled={loading||delegationBusy||(!row.response_delegated&&(row.verification_status!=="verified"||!row.user_id))} onClick={()=>setDelegation(row.id,!row.response_delegated)}>{row.response_delegated?"إلغاء تفويض الرد":"تفويض الرد"}</button></div></article>)}</section>}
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
  const [callPackageSearch,setCallPackageSearch]=useState("");
  const [callPackageUsers,setCallPackageUsers]=useState([]);
  const [callPackageBusy,setCallPackageBusy]=useState(false);
  const [callPackageNotice,setCallPackageNotice]=useState("");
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
  async function searchCallPackageUsers(event){
    event?.preventDefault();
    if(callPackageSearch.trim().length<2){setCallPackageNotice("اكتب حرفين على الأقل للبحث.");return;}
    setCallPackageBusy(true);setCallPackageNotice("");
    const {data,error}=await supabase.rpc("search_call_package_users",{p_search:callPackageSearch.trim()});
    setCallPackageBusy(false);
    if(error){setCallPackageNotice("تعذر البحث عن الحسابات: "+error.message);setCallPackageUsers([]);return;}
    setCallPackageUsers(data||[]);
    if(!(data||[]).length)setCallPackageNotice("لا توجد حسابات مطابقة للاسم.");
  }
  async function activateCallPackage(person){
    if(!window.confirm("تأكيد استلام 20 جنيهًا من "+(person.display_name||"هذا الحساب")+" وتفعيل 20 دقيقة صوت و5 دقائق فيديو لمدة 30 يومًا؟"))return;
    setCallPackageBusy(true);setCallPackageNotice("");
    const {error}=await supabase.rpc("grant_call_package",{
      p_user_id:person.user_id,p_package_price_egp:20,p_voice_minutes:20,p_video_minutes:5,p_valid_days:30
    });
    setCallPackageBusy(false);
    setCallPackageNotice(error?"تعذر تفعيل الباقة: "+error.message:"تم تفعيل باقة المكالمات وتسجيلها في سجل التحصيل.");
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
    <section className="panel platform-section">
      <div className="platform-section-head"><div><h2>إدارة باقات المكالمات</h2><p>بعد تأكيد استلام 20 جنيهًا يدويًا، فعّل 20 دقيقة صوت و5 دقائق فيديو لمدة 30 يومًا.</p></div></div>
      <form className="platform-event-filters" onSubmit={searchCallPackageUsers}>
        <input value={callPackageSearch} onChange={e=>setCallPackageSearch(e.target.value)} placeholder="ابحث باسم صاحب الحساب..." minLength={2}/>
        <button className="btn secondary" type="submit" disabled={callPackageBusy}>بحث عن حساب</button>
      </form>
      {callPackageNotice&&<p className="auth-notice" role="status">{callPackageNotice}</p>}
      <div className="platform-org-list">{callPackageUsers.map(person=><article className="platform-org" key={person.user_id}>
        <div className="platform-org-main"><b>{person.display_name||"حساب LIORVEN"}</b><small>معرّف الحساب: {person.user_id.slice(0,8)}…</small></div>
        <div className="platform-org-actions"><button className="btn primary" disabled={callPackageBusy} onClick={()=>activateCallPackage(person)}>تفعيل باقة 20 جنيهًا</button></div>
      </article>)}</div>
      <p className="platform-empty">لا يوجد تحصيل إلكتروني مدمج؛ لا تضغط التفعيل إلا بعد استلام المبلغ والتحقق منه خارج المنصة.</p>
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


const CLUB_NEWS_TEXT={"ar":{"title":"صفحات الأندية والأخبار","desc":"دليل صفحات أندية البراعم والناشئين ومصادر الأخبار الرياضية المعتمدة.","noFb":"لا يوجد ربط بفيسبوك","fbNote":"رابط الصفحة يُستخدم كمرجع للتعريف والتحقق فقط. لا نطلب تسجيل الدخول إلى فيسبوك ولا نستورد أو نزامن أي منشورات أو بيانات.","directory":"دليل الصفحات","applyTab":"طلب انضمام صفحة","myRequests":"طلباتي","reviewTab":"مراجعة الطلبات","loading":"جارٍ تحميل الصفحات والطلبات...","approvedPages":"الصفحات المعتمدة","approvedInfo":"تظهر الصفحة هنا بعد موافقة إدارة LIORVEN وتفعيلها.","all":"كل الصفحات","clubs":"صفحات الأندية","news":"صفحات الأخبار","empty":"لا توجد صفحات في هذا القسم حتى الآن.","refLink":"رابط الصفحة المرجعي للتحقق","applyTitle":"طلب انضمام صفحة","applyInfo":"يمكن لمسؤول النادي أو الصفحة الإخبارية تقديم الطلب من حسابه في LIORVEN.","pageType":"نوع الصفحة","clubType":"صفحة نادي كرة قدم","newsType":"صفحة أخبار رياضية","pageName":"اسم النادي أو الصفحة","source":"رابط الصفحة على فيسبوك أو موقعها الرسمي","sourceHint":"رابط مرجعي فقط؛ لا يوجد تسجيل دخول أو ربط تقني بفيسبوك.","city":"المحافظة / المدينة","ageGroups":"المراحل السنية المغطاة","ageExample":"مثال: براعم 2015–2018، ناشئين 2008–2014","ageHint":"الانضمام مخصص للبراعم والناشئين، ولا يشمل الفريق الأول.","description":"نبذة عن النادي أو المصدر الإخباري","contactName":"اسم المسؤول مقدم الطلب","contactPhone":"رقم التواصل","email":"البريد الإلكتروني","submitNote":"إرسال الطلب لا يعني القبول. قد تطلب إدارة LIORVEN مستند تفويض أو معلومات إضافية للتحقق من الصفة.","send":"إرسال طلب الانضمام","sending":"جارٍ إرسال الطلب...","newRequest":"طلب جديد","inReview":"قيد المراجعة","inProgress":"قيد الموافقة والتنفيذ","active":"مقبول والصفحة مفعّلة","rejected":"مرفوض","clubLabel":"نادي كرة قدم","newsLabel":"صفحة أخبار رياضية","duplicate":"لديك بالفعل طلب نشط بنفس اسم الصفحة.","submitted":"تم إرسال طلبك بنجاح. سيظل قيد المراجعة حتى يصدر قرار إدارة LIORVEN.","reviewReason":"سبب الرفض (مطلوب توضيحه للمتقدم إن أمكن):","reviewNote":"ملاحظة المراجعة (اختياري):","updateError":"تعذر تحديث الطلب: ","updated":"تم تحديث حالة الطلب.","mineEmpty":"لم ترسل أي طلبات انضمام بعد.","reviewTitle":"طلبات الانضمام","reviewInfo":"الموافقة تنشئ صفحة داخل دليل LIORVEN؛ الرفض لا ينشئ صفحة.","noRequests":"لا توجد طلبات انضمام.","noBio":"بدون نبذة","unknownLocation":"الموقع غير محدد","applicant":"مقدم الطلب","noContact":"لا توجد وسيلة تواصل","openRef":"فتح الرابط المرجعي للصفحة","lastNote":"آخر ملاحظة","reviewing":"قيد المراجعة","implementing":"قيد الموافقة والتنفيذ","approve":"موافقة وتفعيل الصفحة","reject":"رفض الطلب"},"en":{"title":"Club and news pages","desc":"Directory of youth and academy club pages and approved sports news sources.","noFb":"No Facebook integration","fbNote":"Page URLs are used only as references for identification and verification. LIORVEN does not request Facebook login or import or sync posts or data.","directory":"Page directory","applyTab":"Apply for a page","myRequests":"My requests","reviewTab":"Review requests","loading":"Loading pages and requests...","approvedPages":"Approved pages","approvedInfo":"A page appears here after LIORVEN approval and activation.","all":"All pages","clubs":"Club pages","news":"News pages","empty":"There are no pages in this section yet.","refLink":"Reference link for verification","applyTitle":"Page application","applyInfo":"A club or news-page representative can submit an application from their LIORVEN account.","pageType":"Page type","clubType":"Football club page","newsType":"Sports news page","pageName":"Club or page name","source":"Facebook page or official website URL","sourceHint":"Reference link only; no Facebook login or technical integration.","city":"Governorate / city","ageGroups":"Covered age groups","ageExample":"Example: U8–U11, U13–U18","ageHint":"Applications are for youth and academy age groups, not the first team.","description":"About the club or news source","contactName":"Applicant contact name","contactPhone":"Contact phone","email":"Email address","submitNote":"Submitting an application does not mean acceptance. LIORVEN may request authorization documents or additional information to verify the applicant’s role.","send":"Submit application","sending":"Submitting...","newRequest":"New request","inReview":"Under review","inProgress":"Approval and implementation in progress","active":"Approved and page active","rejected":"Rejected","clubLabel":"Football club","newsLabel":"Sports news page","duplicate":"You already have an active application with this page name.","submitted":"Your application was submitted successfully. It remains under review until LIORVEN makes a decision.","reviewReason":"Reason for rejection (explain to applicant if possible):","reviewNote":"Review note (optional):","updateError":"Could not update request: ","updated":"Request status updated.","mineEmpty":"You have not submitted any page applications yet.","reviewTitle":"Page applications","reviewInfo":"Approval creates a page in the LIORVEN directory; rejection does not create a page.","noRequests":"There are no applications.","noBio":"No description","unknownLocation":"Location not specified","applicant":"Applicant","noContact":"No contact method","openRef":"Open reference page link","lastNote":"Last note","reviewing":"Under review","implementing":"Approval and implementation in progress","approve":"Approve and activate page","reject":"Reject application"},"fr":{"title":"Pages des clubs et actualités","desc":"Répertoire des clubs de jeunes et des sources d’actualités sportives approuvées.","noFb":"Aucune intégration Facebook","fbNote":"Les liens servent uniquement de références d’identification et de vérification. Aucun accès Facebook ni importation ou synchronisation de publications ou de données.","directory":"Répertoire des pages","applyTab":"Demander une page","myRequests":"Mes demandes","reviewTab":"Examiner les demandes","loading":"Chargement des pages et demandes...","approvedPages":"Pages approuvées","approvedInfo":"Une page apparaît ici après approbation et activation par LIORVEN.","all":"Toutes les pages","clubs":"Pages des clubs","news":"Pages d’actualités","empty":"Aucune page dans cette rubrique pour le moment.","refLink":"Lien de référence pour vérification","applyTitle":"Demande de page","applyInfo":"Le représentant d’un club ou d’une page d’actualités peut envoyer une demande depuis son compte LIORVEN.","pageType":"Type de page","clubType":"Page de club de football","newsType":"Page d’actualités sportives","pageName":"Nom du club ou de la page","source":"Lien Facebook ou site officiel","sourceHint":"Lien de référence uniquement ; aucune connexion Facebook.","city":"Gouvernorat / ville","ageGroups":"Catégories d’âge couvertes","ageExample":"Exemple : U8–U11, U13–U18","ageHint":"Les demandes concernent les jeunes et les académies, pas l’équipe première.","description":"Présentation du club ou de la source","contactName":"Nom du responsable demandeur","contactPhone":"Téléphone","email":"Adresse e-mail","submitNote":"L’envoi ne vaut pas acceptation. LIORVEN peut demander une autorisation ou des informations supplémentaires.","send":"Envoyer la demande","sending":"Envoi en cours...","newRequest":"Nouvelle demande","inReview":"En cours d’examen","inProgress":"Approbation et mise en œuvre","active":"Approuvée et activée","rejected":"Refusée","clubLabel":"Club de football","newsLabel":"Page d’actualités sportives","duplicate":"Une demande active existe déjà pour ce nom de page.","submitted":"Demande envoyée. Elle restera en examen jusqu’à la décision de LIORVEN.","reviewReason":"Motif du refus (à expliquer au demandeur si possible) :","reviewNote":"Note de révision (facultative) :","updateError":"Impossible de mettre à jour la demande : ","updated":"État de la demande mis à jour.","mineEmpty":"Vous n’avez pas encore envoyé de demande.","reviewTitle":"Demandes de page","reviewInfo":"L’approbation crée une page dans l’annuaire LIORVEN ; le refus n’en crée aucune.","noRequests":"Aucune demande.","noBio":"Sans description","unknownLocation":"Lieu non précisé","applicant":"Demandeur","noContact":"Aucun moyen de contact","openRef":"Ouvrir le lien de référence","lastNote":"Dernière note","reviewing":"En cours d’examen","implementing":"Approbation et mise en œuvre","approve":"Approuver et activer","reject":"Refuser la demande"},"es":{"title":"Páginas de clubes y noticias","desc":"Directorio de clubes juveniles y fuentes de noticias deportivas aprobadas.","noFb":"Sin integración con Facebook","fbNote":"Los enlaces solo sirven como referencia de identificación y verificación. No se solicita acceso a Facebook ni se importan o sincronizan publicaciones o datos.","directory":"Directorio de páginas","applyTab":"Solicitar una página","myRequests":"Mis solicitudes","reviewTab":"Revisar solicitudes","loading":"Cargando páginas y solicitudes...","approvedPages":"Páginas aprobadas","approvedInfo":"La página aparece aquí después de la aprobación y activación de LIORVEN.","all":"Todas las páginas","clubs":"Páginas de clubes","news":"Páginas de noticias","empty":"Todavía no hay páginas en esta sección.","refLink":"Enlace de referencia para verificar","applyTitle":"Solicitud de página","applyInfo":"El representante del club o de la página de noticias puede solicitarla desde su cuenta LIORVEN.","pageType":"Tipo de página","clubType":"Página de club de fútbol","newsType":"Página de noticias deportivas","pageName":"Nombre del club o página","source":"Enlace de Facebook o sitio web oficial","sourceHint":"Solo enlace de referencia; no hay inicio de sesión ni integración con Facebook.","city":"Provincia / ciudad","ageGroups":"Categorías de edad cubiertas","ageExample":"Ejemplo: U8–U11, U13–U18","ageHint":"Las solicitudes son para categorías juveniles y academias, no para el primer equipo.","description":"Descripción del club o fuente de noticias","contactName":"Nombre del responsable solicitante","contactPhone":"Teléfono de contacto","email":"Correo electrónico","submitNote":"Enviar la solicitud no significa aceptación. LIORVEN puede pedir autorización u otra información para verificar la representación.","send":"Enviar solicitud","sending":"Enviando...","newRequest":"Nueva solicitud","inReview":"En revisión","inProgress":"Aprobación e implementación en curso","active":"Aprobada y activa","rejected":"Rechazada","clubLabel":"Club de fútbol","newsLabel":"Página de noticias deportivas","duplicate":"Ya existe una solicitud activa con ese nombre.","submitted":"Solicitud enviada. Permanecerá en revisión hasta que LIORVEN decida.","reviewReason":"Motivo del rechazo (explícalo al solicitante si es posible):","reviewNote":"Nota de revisión (opcional):","updateError":"No se pudo actualizar la solicitud: ","updated":"Estado de la solicitud actualizado.","mineEmpty":"Aún no has enviado solicitudes.","reviewTitle":"Solicitudes de páginas","reviewInfo":"La aprobación crea una página en el directorio LIORVEN; el rechazo no crea ninguna.","noRequests":"No hay solicitudes.","noBio":"Sin descripción","unknownLocation":"Ubicación no especificada","applicant":"Solicitante","noContact":"Sin medio de contacto","openRef":"Abrir enlace de referencia","lastNote":"Última nota","reviewing":"En revisión","implementing":"Aprobación e implementación","approve":"Aprobar y activar página","reject":"Rechazar solicitud"},"de":{"title":"Vereins- und Nachrichtenseiten","desc":"Verzeichnis von Jugendvereinen und genehmigten Sportnachrichtenquellen.","noFb":"Keine Facebook-Integration","fbNote":"Seitenlinks dienen nur als Referenz zur Identifikation und Prüfung. Es wird kein Facebook-Login verlangt und es werden keine Beiträge oder Daten importiert oder synchronisiert.","directory":"Seitenverzeichnis","applyTab":"Seite beantragen","myRequests":"Meine Anträge","reviewTab":"Anträge prüfen","loading":"Seiten und Anträge werden geladen...","approvedPages":"Genehmigte Seiten","approvedInfo":"Eine Seite erscheint hier nach Freigabe und Aktivierung durch LIORVEN.","all":"Alle Seiten","clubs":"Vereinsseiten","news":"Nachrichtenseiten","empty":"In diesem Bereich gibt es noch keine Seiten.","refLink":"Referenzlink zur Prüfung","applyTitle":"Seitenantrag","applyInfo":"Ein Vertreter des Vereins oder der Nachrichtenseite kann den Antrag über sein LIORVEN-Konto stellen.","pageType":"Seitentyp","clubType":"Fußballvereinsseite","newsType":"Sportnachrichtenseite","pageName":"Vereins- oder Seitenname","source":"Facebook-Link oder offizielle Website","sourceHint":"Nur Referenzlink; kein Facebook-Login und keine technische Integration.","city":"Regierungsbezirk / Stadt","ageGroups":"Abgedeckte Altersgruppen","ageExample":"Beispiel: U8–U11, U13–U18","ageHint":"Anträge gelten für Jugend- und Akademiegruppen, nicht für die erste Mannschaft.","description":"Beschreibung des Vereins oder der Nachrichtenquelle","contactName":"Name des antragstellenden Verantwortlichen","contactPhone":"Telefon","email":"E-Mail-Adresse","submitNote":"Ein Antrag bedeutet keine Annahme. LIORVEN kann eine Vollmacht oder weitere Angaben zur Prüfung anfordern.","send":"Antrag senden","sending":"Wird gesendet...","newRequest":"Neuer Antrag","inReview":"In Prüfung","inProgress":"Freigabe und Umsetzung laufen","active":"Genehmigt und aktiviert","rejected":"Abgelehnt","clubLabel":"Fußballverein","newsLabel":"Sportnachrichtenseite","duplicate":"Für diesen Seitennamen besteht bereits ein aktiver Antrag.","submitted":"Antrag gesendet. Er bleibt in Prüfung, bis LIORVEN entscheidet.","reviewReason":"Ablehnungsgrund (wenn möglich dem Antragsteller erläutern):","reviewNote":"Prüfhinweis (optional):","updateError":"Antrag konnte nicht aktualisiert werden: ","updated":"Antragsstatus aktualisiert.","mineEmpty":"Du hast noch keine Seitenanträge gestellt.","reviewTitle":"Seitenanträge","reviewInfo":"Eine Genehmigung erstellt eine Seite im LIORVEN-Verzeichnis; eine Ablehnung erstellt keine Seite.","noRequests":"Keine Anträge vorhanden.","noBio":"Keine Beschreibung","unknownLocation":"Standort nicht angegeben","applicant":"Antragsteller","noContact":"Keine Kontaktmöglichkeit","openRef":"Referenzlink öffnen","lastNote":"Letzter Hinweis","reviewing":"In Prüfung","implementing":"Freigabe und Umsetzung","approve":"Genehmigen und aktivieren","reject":"Antrag ablehnen"},"it":{"title":"Pagine di club e notizie","desc":"Elenco dei club giovanili e delle fonti di notizie sportive approvate.","noFb":"Nessuna integrazione Facebook","fbNote":"I link servono solo come riferimento per identificazione e verifica. Non viene richiesto l’accesso a Facebook e non vengono importati o sincronizzati post o dati.","directory":"Elenco pagine","applyTab":"Richiedi una pagina","myRequests":"Le mie richieste","reviewTab":"Esamina richieste","loading":"Caricamento pagine e richieste...","approvedPages":"Pagine approvate","approvedInfo":"La pagina appare qui dopo l’approvazione e l’attivazione di LIORVEN.","all":"Tutte le pagine","clubs":"Pagine dei club","news":"Pagine di notizie","empty":"Nessuna pagina in questa sezione.","refLink":"Link di riferimento per la verifica","applyTitle":"Richiesta pagina","applyInfo":"Il rappresentante del club o della pagina di notizie può inviare la richiesta dal proprio account LIORVEN.","pageType":"Tipo di pagina","clubType":"Pagina di club calcistico","newsType":"Pagina di notizie sportive","pageName":"Nome del club o della pagina","source":"Link Facebook o sito ufficiale","sourceHint":"Solo link di riferimento; nessun accesso o collegamento tecnico a Facebook.","city":"Governatorato / città","ageGroups":"Fasce d’età coperte","ageExample":"Esempio: U8–U11, U13–U18","ageHint":"Le richieste riguardano giovani e accademie, non la prima squadra.","description":"Descrizione del club o della fonte","contactName":"Nome del responsabile richiedente","contactPhone":"Telefono di contatto","email":"E-mail","submitNote":"L’invio non implica accettazione. LIORVEN può richiedere un’autorizzazione o ulteriori informazioni.","send":"Invia richiesta","sending":"Invio in corso...","newRequest":"Nuova richiesta","inReview":"In revisione","inProgress":"Approvazione e attuazione in corso","active":"Approvata e attiva","rejected":"Rifiutata","clubLabel":"Club calcistico","newsLabel":"Pagina di notizie sportive","duplicate":"Esiste già una richiesta attiva con questo nome.","submitted":"Richiesta inviata. Resterà in revisione fino alla decisione di LIORVEN.","reviewReason":"Motivo del rifiuto (da spiegare al richiedente se possibile):","reviewNote":"Nota di revisione (facoltativa):","updateError":"Impossibile aggiornare la richiesta: ","updated":"Stato della richiesta aggiornato.","mineEmpty":"Non hai ancora inviato richieste.","reviewTitle":"Richieste di pagina","reviewInfo":"L’approvazione crea una pagina nell’elenco LIORVEN; il rifiuto non crea alcuna pagina.","noRequests":"Nessuna richiesta.","noBio":"Nessuna descrizione","unknownLocation":"Località non specificata","applicant":"Richiedente","noContact":"Nessun contatto","openRef":"Apri il link di riferimento","lastNote":"Ultima nota","reviewing":"In revisione","implementing":"Approvazione e attuazione","approve":"Approva e attiva la pagina","reject":"Rifiuta la richiesta"},"pt":{"title":"Páginas de clubes e notícias","desc":"Diretório de clubes de base e fontes de notícias esportivas aprovadas.","noFb":"Sem integração com Facebook","fbNote":"Os links são usados apenas como referência de identificação e verificação. Não solicitamos login no Facebook nem importamos ou sincronizamos publicações ou dados.","directory":"Diretório de páginas","applyTab":"Solicitar uma página","myRequests":"Minhas solicitações","reviewTab":"Analisar solicitações","loading":"Carregando páginas e solicitações...","approvedPages":"Páginas aprovadas","approvedInfo":"A página aparece aqui após aprovação e ativação pela LIORVEN.","all":"Todas as páginas","clubs":"Páginas de clubes","news":"Páginas de notícias","empty":"Ainda não há páginas nesta seção.","refLink":"Link de referência para verificação","applyTitle":"Solicitação de página","applyInfo":"O representante do clube ou da página de notícias pode enviar a solicitação pela conta LIORVEN.","pageType":"Tipo de página","clubType":"Página de clube de futebol","newsType":"Página de notícias esportivas","pageName":"Nome do clube ou da página","source":"Link do Facebook ou site oficial","sourceHint":"Apenas link de referência; sem login ou integração técnica com Facebook.","city":"Província / cidade","ageGroups":"Categorias de idade abrangidas","ageExample":"Exemplo: U8–U11, U13–U18","ageHint":"As solicitações são para categorias de base e academias, não para o time principal.","description":"Descrição do clube ou fonte de notícias","contactName":"Nome do responsável solicitante","contactPhone":"Telefone de contato","email":"E-mail","submitNote":"Enviar a solicitação não significa aceitação. A LIORVEN pode pedir autorização ou informações adicionais.","send":"Enviar solicitação","sending":"Enviando...","newRequest":"Nova solicitação","inReview":"Em análise","inProgress":"Aprovação e implementação em andamento","active":"Aprovada e ativa","rejected":"Rejeitada","clubLabel":"Clube de futebol","newsLabel":"Página de notícias esportivas","duplicate":"Já existe uma solicitação ativa com esse nome.","submitted":"Solicitação enviada. Ela ficará em análise até a decisão da LIORVEN.","reviewReason":"Motivo da rejeição (explique ao solicitante se possível):","reviewNote":"Nota de análise (opcional):","updateError":"Não foi possível atualizar a solicitação: ","updated":"Status da solicitação atualizado.","mineEmpty":"Você ainda não enviou solicitações.","reviewTitle":"Solicitações de páginas","reviewInfo":"A aprovação cria uma página no diretório LIORVEN; a rejeição não cria uma página.","noRequests":"Não há solicitações.","noBio":"Sem descrição","unknownLocation":"Local não informado","applicant":"Solicitante","noContact":"Sem contato","openRef":"Abrir link de referência","lastNote":"Última observação","reviewing":"Em análise","implementing":"Aprovação e implementação","approve":"Aprovar e ativar página","reject":"Rejeitar solicitação"},"tr":{"title":"Kulüp ve haber sayfaları","desc":"Altyapı kulüpleri ve onaylı spor haber kaynakları dizini.","noFb":"Facebook entegrasyonu yok","fbNote":"Sayfa bağlantıları yalnızca tanımlama ve doğrulama referansı olarak kullanılır. Facebook girişi istenmez; gönderiler veya veriler içe aktarılmaz ya da eşitlenmez.","directory":"Sayfa dizini","applyTab":"Sayfa başvurusu","myRequests":"Başvurularım","reviewTab":"Başvuruları incele","loading":"Sayfalar ve başvurular yükleniyor...","approvedPages":"Onaylı sayfalar","approvedInfo":"Sayfa, LIORVEN onayı ve etkinleştirmesinden sonra burada görünür.","all":"Tüm sayfalar","clubs":"Kulüp sayfaları","news":"Haber sayfaları","empty":"Bu bölümde henüz sayfa yok.","refLink":"Doğrulama referans bağlantısı","applyTitle":"Sayfa başvurusu","applyInfo":"Kulüp veya haber sayfası temsilcisi LIORVEN hesabından başvuru gönderebilir.","pageType":"Sayfa türü","clubType":"Futbol kulübü sayfası","newsType":"Spor haber sayfası","pageName":"Kulüp veya sayfa adı","source":"Facebook sayfası veya resmi web sitesi bağlantısı","sourceHint":"Yalnızca referans bağlantısı; Facebook girişi veya teknik entegrasyon yok.","city":"İl / şehir","ageGroups":"Kapsanan yaş grupları","ageExample":"Örnek: U8–U11, U13–U18","ageHint":"Başvurular altyapı ve akademi yaş grupları içindir; A takım dahil değildir.","description":"Kulüp veya haber kaynağı açıklaması","contactName":"Başvuru sahibi yetkilinin adı","contactPhone":"İletişim telefonu","email":"E-posta","submitNote":"Başvuru göndermek kabul edildiği anlamına gelmez. LIORVEN yetki belgesi veya ek bilgi isteyebilir.","send":"Başvuruyu gönder","sending":"Gönderiliyor...","newRequest":"Yeni başvuru","inReview":"İncelemede","inProgress":"Onay ve uygulama aşamasında","active":"Onaylandı ve etkin","rejected":"Reddedildi","clubLabel":"Futbol kulübü","newsLabel":"Spor haber sayfası","duplicate":"Bu sayfa adıyla zaten etkin bir başvurunuz var.","submitted":"Başvurunuz gönderildi. LIORVEN karar verene kadar incelemede kalır.","reviewReason":"Ret nedeni (mümkünse başvuru sahibine açıklayın):","reviewNote":"İnceleme notu (isteğe bağlı):","updateError":"Başvuru güncellenemedi: ","updated":"Başvuru durumu güncellendi.","mineEmpty":"Henüz sayfa başvurusu göndermediniz.","reviewTitle":"Sayfa başvuruları","reviewInfo":"Onay, LIORVEN dizininde bir sayfa oluşturur; ret sayfa oluşturmaz.","noRequests":"Başvuru yok.","noBio":"Açıklama yok","unknownLocation":"Konum belirtilmedi","applicant":"Başvuru sahibi","noContact":"İletişim bilgisi yok","openRef":"Referans bağlantısını aç","lastNote":"Son not","reviewing":"İncelemede","implementing":"Onay ve uygulama","approve":"Onayla ve sayfayı etkinleştir","reject":"Başvuruyu reddet"},"ru":{"title":"Страницы клубов и новости","desc":"Каталог молодежных клубов и одобренных спортивных новостных источников.","noFb":"Интеграции с Facebook нет","fbNote":"Ссылки используются только для идентификации и проверки. Вход в Facebook не запрашивается; публикации и данные не импортируются и не синхронизируются.","directory":"Каталог страниц","applyTab":"Подать заявку на страницу","myRequests":"Мои заявки","reviewTab":"Проверка заявок","loading":"Загрузка страниц и заявок...","approvedPages":"Одобренные страницы","approvedInfo":"Страница появляется здесь после одобрения и активации LIORVEN.","all":"Все страницы","clubs":"Страницы клубов","news":"Новостные страницы","empty":"В этом разделе пока нет страниц.","refLink":"Ссылка для проверки","applyTitle":"Заявка на страницу","applyInfo":"Представитель клуба или новостной страницы может подать заявку из аккаунта LIORVEN.","pageType":"Тип страницы","clubType":"Страница футбольного клуба","newsType":"Спортивная новостная страница","pageName":"Название клуба или страницы","source":"Ссылка на Facebook или официальный сайт","sourceHint":"Только справочная ссылка; без входа или интеграции с Facebook.","city":"Регион / город","ageGroups":"Возрастные группы","ageExample":"Пример: U8–U11, U13–U18","ageHint":"Заявки предназначены для молодежных и академических групп, не для основной команды.","description":"Описание клуба или источника новостей","contactName":"Имя ответственного заявителя","contactPhone":"Контактный телефон","email":"Электронная почта","submitNote":"Отправка заявки не означает принятие. LIORVEN может запросить подтверждение полномочий или дополнительные сведения.","send":"Отправить заявку","sending":"Отправка...","newRequest":"Новая заявка","inReview":"На проверке","inProgress":"Одобрение и реализация","active":"Одобрено и активировано","rejected":"Отклонено","clubLabel":"Футбольный клуб","newsLabel":"Спортивная новостная страница","duplicate":"Для этого названия уже есть активная заявка.","submitted":"Заявка отправлена. Она останется на проверке до решения LIORVEN.","reviewReason":"Причина отказа (по возможности объясните заявителю):","reviewNote":"Примечание проверки (необязательно):","updateError":"Не удалось обновить заявку: ","updated":"Статус заявки обновлен.","mineEmpty":"Вы еще не отправляли заявки.","reviewTitle":"Заявки на страницы","reviewInfo":"Одобрение создает страницу в каталоге LIORVEN; отказ не создает страницу.","noRequests":"Заявок нет.","noBio":"Без описания","unknownLocation":"Местоположение не указано","applicant":"Заявитель","noContact":"Нет контактов","openRef":"Открыть ссылку","lastNote":"Последнее примечание","reviewing":"На проверке","implementing":"Одобрение и реализация","approve":"Одобрить и активировать","reject":"Отклонить заявку"},"zh":{"title":"俱乐部与新闻页面","desc":"青少年俱乐部页面及已批准体育新闻来源目录。","noFb":"不与 Facebook 集成","fbNote":"页面链接仅用作识别和验证参考。不要求登录 Facebook，也不会导入或同步帖子或数据。","directory":"页面目录","applyTab":"申请页面","myRequests":"我的申请","reviewTab":"审核申请","loading":"正在加载页面和申请...","approvedPages":"已批准页面","approvedInfo":"页面经 LIORVEN 批准并启用后会显示在此处。","all":"所有页面","clubs":"俱乐部页面","news":"新闻页面","empty":"此栏目目前没有页面。","refLink":"验证参考链接","applyTitle":"页面申请","applyInfo":"俱乐部或新闻页面负责人可通过 LIORVEN 账户提交申请。","pageType":"页面类型","clubType":"足球俱乐部页面","newsType":"体育新闻页面","pageName":"俱乐部或页面名称","source":"Facebook 页面或官方网站链接","sourceHint":"仅作为参考链接；不登录 Facebook，也不进行技术集成。","city":"省 / 城市","ageGroups":"涵盖年龄组","ageExample":"示例：U8–U11、U13–U18","ageHint":"申请仅适用于青少年和学院年龄组，不包括一线队。","description":"俱乐部或新闻来源简介","contactName":"申请负责人姓名","contactPhone":"联系电话","email":"电子邮箱","submitNote":"提交申请不代表已获批准。LIORVEN 可能要求提供授权文件或其他信息以核实身份。","send":"提交申请","sending":"正在提交...","newRequest":"新申请","inReview":"审核中","inProgress":"批准和实施中","active":"已批准并启用","rejected":"已拒绝","clubLabel":"足球俱乐部","newsLabel":"体育新闻页面","duplicate":"该页面名称已有一份有效申请。","submitted":"申请已提交，将等待 LIORVEN 作出决定。","reviewReason":"拒绝原因（如可能，请向申请人说明）：","reviewNote":"审核备注（可选）：","updateError":"无法更新申请：","updated":"申请状态已更新。","mineEmpty":"您尚未提交任何页面申请。","reviewTitle":"页面申请","reviewInfo":"批准后会在 LIORVEN 目录中创建页面；拒绝不会创建页面。","noRequests":"暂无申请。","noBio":"暂无简介","unknownLocation":"未注明地点","applicant":"申请人","noContact":"没有联系方式","openRef":"打开参考链接","lastNote":"最新备注","reviewing":"审核中","implementing":"批准和实施中","approve":"批准并启用页面","reject":"拒绝申请"}};
function clubNewsText(language){return CLUB_NEWS_TEXT[language]||CLUB_NEWS_TEXT.ar;}
function ClubNewsPagesCenter({ user, isOwner = false }) {
  const language=getSavedAuthLanguage();
  const tx=clubNewsText(language);
  const [tab,setTab]=useState("directory");
  const [directoryType,setDirectoryType]=useState("all");
  const [pages,setPages]=useState([]);
  const [mine,setMine]=useState([]);
  const [applications,setApplications]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [draft,setDraft]=useState({page_type:"club",page_name:"",source_page_url:"",city:"",age_groups:"",description:"",contact_name:"",contact_phone:"",contact_email:user?.email||""});
  const statusLabels={submitted:tx.newRequest,reviewing:tx.inReview,in_progress:tx.inProgress,approved:tx.active,rejected:tx.rejected};
  const typeLabels={club:tx.clubLabel,news:tx.newsLabel};
  async function refresh(){
    if(!supabase){setNotice("Supabase connection is required to load and save applications.");setLoading(false);return;}
    setLoading(true);setNotice("");
    const calls=[supabase.rpc("get_active_platform_pages"),supabase.rpc("get_my_platform_page_applications")];
    if(isOwner) calls.push(supabase.rpc("get_platform_page_applications_admin"));
    const results=await Promise.all(calls);
    const failed=results.find(x=>x.error);
    if(failed){setNotice("Could not load pages or applications: "+failed.error.message+". Check Migration 075 in the DEMO environment.");}
    else {setPages(results[0].data||[]);setMine(results[1].data||[]);if(isOwner)setApplications(results[2].data||[]);}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[user?.id,isOwner]);
  async function submit(e){
    e.preventDefault();if(!supabase||busy)return;
    if(draft.page_type==="club"&&!draft.age_groups.trim()){setNotice("Enter the covered youth age groups.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("submit_platform_page_application",{
      p_page_type:draft.page_type,p_page_name:draft.page_name.trim(),p_source_page_url:draft.source_page_url.trim(),
      p_city:draft.city.trim()||null,p_age_groups:draft.page_type==="club"?draft.age_groups.trim():null,
      p_description:draft.description.trim()||null,p_contact_name:draft.contact_name.trim(),
      p_contact_phone:draft.contact_phone.trim()||null,p_contact_email:draft.contact_email.trim()||null
    });
    setBusy(false);
    if(error){setNotice(error.message.includes("duplicate_active_application")?tx.duplicate:"Could not submit the application: "+error.message);return;}
    setNotice(tx.submitted);
    setDraft({page_type:"club",page_name:"",source_page_url:"",city:"",age_groups:"",description:"",contact_name:"",contact_phone:"",contact_email:user?.email||""});
    setTab("my_requests");await refresh();
  }
  async function review(row,status){
    const note=window.prompt(status==="rejected"?tx.reviewReason:tx.reviewNote,row.review_note||"");
    if(note===null)return;
    setBusy(true);const {error}=await supabase.rpc("review_platform_page_application",{p_application_id:row.id,p_status:status,p_review_note:note.trim()||null});setBusy(false);
    if(error)setNotice(tx.updateError+error.message);else{setNotice(tx.updated);await refresh();}
  }
  const visibleApps=isOwner?applications:mine;
  return <div className="page-network">
    <div className="welcome-row"><div><div className="eyebrow">LIORVEN FOOTBALL NETWORK</div><h1>{tx.title}</h1><p>{tx.desc}</p></div><Newspaper size={34}/></div>
    <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>{tx.noFb}</b><p>{tx.fbNote}</p></div></div>
    {notice&&<div className={`notice ${/^(تعذر|could not|impossible|no se pudo|nicht|impossibile|não foi|无法|не удалось|başvuru)/i.test(notice)?"cloud-error":"cloud-ok"}`} role="status"><p>{notice}</p></div>}
    <div className="page-network-tabs">
      <button className={tab==="directory"?"active":""} onClick={()=>setTab("directory")}>{tx.directory} ({pages.length})</button>
      <button className={tab==="apply"?"active":""} onClick={()=>setTab("apply")}>{tx.applyTab}</button>
      <button className={tab==="my_requests"?"active":""} onClick={()=>setTab("my_requests")}>{tx.myRequests} ({mine.length})</button>
      {isOwner&&<button className={tab==="review"?"active":""} onClick={()=>setTab("review")}>{tx.reviewTab} ({applications.filter(x=>["submitted","reviewing","in_progress"].includes(x.status)).length})</button>}
    </div>
    {loading?<section className="panel"><p>{tx.loading}</p></section>:<>
      {tab==="directory"&&<section className="panel"><div className="panel-head"><div><h2>{tx.approvedPages}</h2><p>{tx.approvedInfo}</p></div><Newspaper/></div>
        <div className="page-network-tabs page-network-directory-tabs"><button className={directoryType==="all"?"active":""} onClick={()=>setDirectoryType("all")}>{tx.all}</button><button className={directoryType==="club"?"active":""} onClick={()=>setDirectoryType("club")}>{tx.clubs}</button><button className={directoryType==="news"?"active":""} onClick={()=>setDirectoryType("news")}>{tx.news}</button></div>
        {(directoryType==="all"?pages:pages.filter(p=>p.page_type===directoryType)).length===0?<div className="empty-state">{tx.empty}</div>:<div className="cards-grid">{(directoryType==="all"?pages:pages.filter(p=>p.page_type===directoryType)).map(page=><article className="panel page-network-card" key={page.id}><span className="status">{typeLabels[page.page_type]||page.page_type}</span><h3>{page.page_name}</h3><p>{[page.city,page.age_groups].filter(Boolean).join(" · ")}</p>{page.description&&<p>{page.description}</p>}<a href={page.source_page_url} target="_blank" rel="noreferrer">{tx.refLink}</a></article>)}</div>}
      </section>}
      {tab==="apply"&&<section className="panel"><div className="panel-head"><div><h2>{tx.applyTitle}</h2><p>{tx.applyInfo}</p></div></div>
        <form className="physio-form" onSubmit={submit}><div className="physio-grid">
          <label>{tx.pageType} *<select value={draft.page_type} onChange={e=>setDraft({...draft,page_type:e.target.value,age_groups:e.target.value==="club"?draft.age_groups:""})}><option value="club">{tx.clubType}</option><option value="news">{tx.newsType}</option></select></label>
          <label>{tx.pageName} *<input required minLength="2" maxLength="160" value={draft.page_name} onChange={e=>setDraft({...draft,page_name:e.target.value})}/></label>
          <label className="full">{tx.source} *<input required type="url" pattern="https://.*" placeholder="https://..." value={draft.source_page_url} onChange={e=>setDraft({...draft,source_page_url:e.target.value})}/><small>{tx.sourceHint}</small></label>
          <label>{tx.city}<input maxLength="100" value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/></label>
          {draft.page_type==="club"&&<label>{tx.ageGroups} *<input required maxLength="300" placeholder={tx.ageExample} value={draft.age_groups} onChange={e=>setDraft({...draft,age_groups:e.target.value})}/><small>{tx.ageHint}</small></label>}
          <label className="full">{tx.description}<textarea rows="3" maxLength="1800" value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
          <label>{tx.contactName} *<input required minLength="2" maxLength="120" value={draft.contact_name} onChange={e=>setDraft({...draft,contact_name:e.target.value})}/></label>
          <label>{tx.contactPhone}<input maxLength="40" value={draft.contact_phone} onChange={e=>setDraft({...draft,contact_phone:e.target.value})}/></label>
          <label className="full">{tx.email}<input type="email" maxLength="254" value={draft.contact_email} onChange={e=>setDraft({...draft,contact_email:e.target.value})}/></label>
        </div><p className="document-note">{tx.submitNote}</p><button className="btn primary" disabled={busy}>{busy?tx.sending:tx.send}</button></form>
      </section>}
      {tab==="my_requests"&&<section className="panel"><h2>{tx.myRequests}</h2>{mine.length===0?<div className="empty-state">{tx.mineEmpty}</div>:mine.map(row=><article className="support-inquiry" key={row.id}><b>{row.page_name} · {typeLabels[row.page_type]}</b><small>{statusLabels[row.status]||row.status} · {new Date(row.created_at).toLocaleString(language==="ar"?"ar-EG":language)}</small>{row.review_note&&<p>{tx.lastNote}: {row.review_note}</p>}</article>)}</section>}
      {tab==="review"&&isOwner&&<section className="panel"><div className="panel-head"><div><h2>{tx.reviewTitle}</h2><p>{tx.reviewInfo}</p></div><ShieldCheck/></div>{applications.length===0?<div className="empty-state">{tx.noRequests}</div>:applications.map(row=><article className="support-inquiry" key={row.id}><div className="support-inquiry-head"><b>{row.page_name} · {typeLabels[row.page_type]}</b><span className="status">{statusLabels[row.status]||row.status}</span></div><p>{row.description||tx.noBio}</p><small>{row.city||tx.unknownLocation}{row.age_groups?" · "+row.age_groups:""} · {tx.applicant}: {row.contact_name} · {row.contact_phone||row.contact_email||tx.noContact}</small><p><a href={row.source_page_url} target="_blank" rel="noreferrer">{tx.openRef}</a></p>{row.review_note&&<p>{tx.lastNote}: {row.review_note}</p>}
          <div className="page-network-actions"><button className="btn secondary small" disabled={busy} onClick={()=>review(row,"reviewing")}>{tx.reviewing}</button><button className="btn secondary small" disabled={busy} onClick={()=>review(row,"in_progress")}>{tx.implementing}</button><button className="btn primary small" disabled={busy||row.status==="approved"} onClick={()=>review(row,"approved")}>{tx.approve}</button><button className="btn secondary small" disabled={busy||row.status==="rejected"} onClick={()=>review(row,"rejected")}>{tx.reject}</button></div>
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


function PlayerAttendanceCenter({ organizationId, language = "ar" }) {
  const attendanceTranslations = {"en":{"إدارة الفرق واللاعبين":"Team & Player Management","الحضور والغياب":"Attendance","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Record training sessions and each player's attendance status by team and date.","وضع تجريبي غير متصل":"Offline demo mode","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"Attendance requires an organization connected to the database; player records are not saved locally.","تسجيل جلسة جديدة":"Record a new session","الفريق":"Team","اختر الفريق":"Choose a team","تاريخ ووقت التدريب":"Training date and time","ملاحظات الجلسة":"Session notes","اختياري":"Optional","حالة اللاعبين":"Player status","جارٍ التحميل...":"Loading...","اللاعب":"Player","الحالة":"Status","حاضر":"Present","غائب":"Absent","متأخر":"Late","غياب بعذر":"Excused","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"No active players are linked to this team.","حفظ الحضور":"Save attendance","جارٍ الحفظ...":"Saving...","تقرير الحضور الشهري":"Monthly attendance report","الشهر":"Month","جلسات مسجلة":"Sessions recorded","بعذر":"Excused","نسبة الحضور":"Attendance rate","تفاصيل الجلسات":"Session details","التاريخ":"Date","لا توجد جلسات حضور مسجلة في هذا الشهر.":"No attendance sessions are recorded for this month."},"fr":{"إدارة الفرق واللاعبين":"Gestion des équipes et des joueurs","الحضور والغياب":"Présences et absences","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Enregistrer les séances et le statut de présence de chaque joueur par équipe et date.","وضع تجريبي غير متصل":"Mode démo hors ligne","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"La présence nécessite une organisation connectée à la base de données ; les données ne sont pas enregistrées localement.","تسجيل جلسة جديدة":"Enregistrer une séance","الفريق":"Équipe","اختر الفريق":"Choisir une équipe","تاريخ ووقت التدريب":"Date et heure de l'entraînement","ملاحظات الجلسة":"Notes de séance","اختياري":"Facultatif","حالة اللاعبين":"Statut des joueurs","جارٍ التحميل...":"Chargement...","اللاعب":"Joueur","الحالة":"Statut","حاضر":"Présent","غائب":"Absent","متأخر":"En retard","غياب بعذر":"Excusé","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"Aucun joueur actif dans cette équipe.","حفظ الحضور":"Enregistrer les présences","جارٍ الحفظ...":"Enregistrement...","تقرير الحضور الشهري":"Rapport mensuel de présence","الشهر":"Mois","جلسات مسجلة":"Séances enregistrées","بعذر":"Excusé","نسبة الحضور":"Taux de présence","تفاصيل الجلسات":"Détails des séances","التاريخ":"Date","لا توجد جلسات حضور مسجلة في هذا الشهر.":"Aucune séance enregistrée ce mois-ci."},"es":{"إدارة الفرق واللاعبين":"Gestión de equipos y jugadores","الحضور والغياب":"Asistencia y ausencias","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Registrar sesiones y el estado de asistencia de cada jugador por equipo y fecha.","وضع تجريبي غير متصل":"Modo de demostración sin conexión","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"La asistencia requiere una organización conectada a la base de datos; los registros no se guardan localmente.","تسجيل جلسة جديدة":"Registrar nueva sesión","الفريق":"Equipo","اختر الفريق":"Elegir equipo","تاريخ ووقت التدريب":"Fecha y hora del entrenamiento","ملاحظات الجلسة":"Notas de la sesión","اختياري":"Opcional","حالة اللاعبين":"Estado de los jugadores","جارٍ التحميل...":"Cargando...","اللاعب":"Jugador","الحالة":"Estado","حاضر":"Presente","غائب":"Ausente","متأخر":"Tarde","غياب بعذر":"Justificado","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"No hay jugadores activos vinculados a este equipo.","حفظ الحضور":"Guardar asistencia","جارٍ الحفظ...":"Guardando...","تقرير الحضور الشهري":"Informe mensual de asistencia","الشهر":"Mes","جلسات مسجلة":"Sesiones registradas","بعذر":"Justificado","نسبة الحضور":"Tasa de asistencia","تفاصيل الجلسات":"Detalles de sesiones","التاريخ":"Fecha","لا توجد جلسات حضور مسجلة في هذا الشهر.":"No hay sesiones de asistencia registradas este mes."},"de":{"إدارة الفرق واللاعبين":"Team- und Spielerverwaltung","الحضور والغياب":"Anwesenheit und Abwesenheit","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Trainingseinheiten und Anwesenheitsstatus jedes Spielers nach Team und Datum erfassen.","وضع تجريبي غير متصل":"Offline-Demomodus","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"Die Anwesenheit erfordert eine mit der Datenbank verbundene Organisation; Daten werden nicht lokal gespeichert.","تسجيل جلسة جديدة":"Neue Einheit erfassen","الفريق":"Team","اختر الفريق":"Team auswählen","تاريخ ووقت التدريب":"Trainingsdatum und -zeit","ملاحظات الجلسة":"Notizen zur Einheit","اختياري":"Optional","حالة اللاعبين":"Spielerstatus","جارٍ التحميل...":"Wird geladen...","اللاعب":"Spieler","الحالة":"Status","حاضر":"Anwesend","غائب":"Abwesend","متأخر":"Verspätet","غياب بعذر":"Entschuldigt","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"Diesem Team sind keine aktiven Spieler zugeordnet.","حفظ الحضور":"Anwesenheit speichern","جارٍ الحفظ...":"Wird gespeichert...","تقرير الحضور الشهري":"Monatlicher Anwesenheitsbericht","الشهر":"Monat","جلسات مسجلة":"Erfasste Einheiten","بعذر":"Entschuldigt","نسبة الحضور":"Anwesenheitsquote","تفاصيل الجلسات":"Einzelheiten der Einheiten","التاريخ":"Datum","لا توجد جلسات حضور مسجلة في هذا الشهر.":"Für diesen Monat sind keine Anwesenheitseinheiten erfasst."},"it":{"إدارة الفرق واللاعبين":"Gestione squadre e giocatori","الحضور والغياب":"Presenze e assenze","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Registra le sessioni e lo stato di presenza di ogni giocatore per squadra e data.","وضع تجريبي غير متصل":"Modalità demo offline","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"La presenza richiede un'organizzazione collegata al database; i dati non vengono salvati localmente.","تسجيل جلسة جديدة":"Registra una nuova sessione","الفريق":"Squadra","اختر الفريق":"Scegli squadra","تاريخ ووقت التدريب":"Data e ora allenamento","ملاحظات الجلسة":"Note della sessione","اختياري":"Facoltativo","حالة اللاعبين":"Stato dei giocatori","جارٍ التحميل...":"Caricamento...","اللاعب":"Giocatore","الحالة":"Stato","حاضر":"Presente","غائب":"Assente","متأخر":"In ritardo","غياب بعذر":"Giustificato","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"Nessun giocatore attivo associato a questa squadra.","حفظ الحضور":"Salva presenze","جارٍ الحفظ...":"Salvataggio...","تقرير الحضور الشهري":"Rapporto presenze mensile","الشهر":"Mese","جلسات مسجلة":"Sessioni registrate","بعذر":"Giustificato","نسبة الحضور":"Percentuale presenze","تفاصيل الجلسات":"Dettagli sessioni","التاريخ":"Data","لا توجد جلسات حضور مسجلة في هذا الشهر.":"Nessuna sessione di presenza registrata questo mese."},"pt":{"إدارة الفرق واللاعبين":"Gestão de equipes e jogadores","الحضور والغياب":"Presenças e ausências","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Registre sessões e o estado de presença de cada jogador por equipe e data.","وضع تجريبي غير متصل":"Modo de demonstração offline","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"A presença exige uma organização conectada ao banco de dados; os registros não são salvos localmente.","تسجيل جلسة جديدة":"Registrar nova sessão","الفريق":"Equipe","اختر الفريق":"Escolher equipe","تاريخ ووقت التدريب":"Data e hora do treino","ملاحظات الجلسة":"Notas da sessão","اختياري":"Opcional","حالة اللاعبين":"Status dos jogadores","جارٍ التحميل...":"Carregando...","اللاعب":"Jogador","الحالة":"Status","حاضر":"Presente","غائب":"Ausente","متأخر":"Atrasado","غياب بعذر":"Justificado","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"Não há jogadores ativos vinculados a esta equipe.","حفظ الحضور":"Salvar presença","جارٍ الحفظ...":"Salvando...","تقرير الحضور الشهري":"Relatório mensal de presença","الشهر":"Mês","جلسات مسجلة":"Sessões registradas","بعذر":"Justificado","نسبة الحضور":"Taxa de presença","تفاصيل الجلسات":"Detalhes das sessões","التاريخ":"Data","لا توجد جلسات حضور مسجلة في هذا الشهر.":"Não há sessões de presença registradas neste mês."},"tr":{"إدارة الفرق واللاعبين":"Takım ve Oyuncu Yönetimi","الحضور والغياب":"Devam ve Devamsızlık","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Antrenman oturumlarını ve her oyuncunun devam durumunu takım ve tarihe göre kaydedin.","وضع تجريبي غير متصل":"Çevrimdışı demo modu","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"Devam kaydı veritabanına bağlı bir kurum gerektirir; kayıtlar yerel olarak saklanmaz.","تسجيل جلسة جديدة":"Yeni oturum kaydet","الفريق":"Takım","اختر الفريق":"Takım seç","تاريخ ووقت التدريب":"Antrenman tarihi ve saati","ملاحظات الجلسة":"Oturum notları","اختياري":"İsteğe bağlı","حالة اللاعبين":"Oyuncu durumu","جارٍ التحميل...":"Yükleniyor...","اللاعب":"Oyuncu","الحالة":"Durum","حاضر":"Var","غائب":"Yok","متأخر":"Geç","غياب بعذر":"İzinli","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"Bu takıma bağlı aktif oyuncu yok.","حفظ الحضور":"Devamı kaydet","جارٍ الحفظ...":"Kaydediliyor...","تقرير الحضور الشهري":"Aylık devam raporu","الشهر":"Ay","جلسات مسجلة":"Kaydedilen oturumlar","بعذر":"İzinli","نسبة الحضور":"Devam oranı","تفاصيل الجلسات":"Oturum ayrıntıları","التاريخ":"Tarih","لا توجد جلسات حضور مسجلة في هذا الشهر.":"Bu ay için devam oturumu kaydı yok."},"ru":{"إدارة الفرق واللاعبين":"Управление командами и игроками","الحضور والغياب":"Посещаемость","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"Запись тренировок и статуса посещаемости каждого игрока по команде и дате.","وضع تجريبي غير متصل":"Автономный деморежим","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"Для учета посещаемости организация должна быть подключена к базе данных; локальное сохранение не используется.","تسجيل جلسة جديدة":"Добавить занятие","الفريق":"Команда","اختر الفريق":"Выберите команду","تاريخ ووقت التدريب":"Дата и время тренировки","ملاحظات الجلسة":"Заметки к занятию","اختياري":"Необязательно","حالة اللاعبين":"Статус игроков","جارٍ التحميل...":"Загрузка...","اللاعب":"Игрок","الحالة":"Статус","حاضر":"Присутствует","غائب":"Отсутствует","متأخر":"Опоздал","غياب بعذر":"По уважительной причине","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"В команде нет активных игроков.","حفظ الحضور":"Сохранить посещаемость","جارٍ الحفظ...":"Сохранение...","تقرير الحضور الشهري":"Месячный отчет о посещаемости","الشهر":"Месяц","جلسات مسجلة":"Занятий записано","بعذر":"Уважительная причина","نسبة الحضور":"Процент посещаемости","تفاصيل الجلسات":"Детали занятий","التاريخ":"Дата","لا توجد جلسات حضور مسجلة في هذا الشهر.":"За этот месяц занятия не зарегистрированы."},"zh":{"إدارة الفرق واللاعبين":"球队与球员管理","الحضور والغياب":"出勤与缺勤","تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ.":"按球队和日期记录训练场次及每位球员的出勤状态。","وضع تجريبي غير متصل":"离线演示模式","تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط.":"出勤记录需要连接数据库的机构；不会仅保存在单台设备上。","تسجيل جلسة جديدة":"记录新场次","الفريق":"球队","اختر الفريق":"选择球队","تاريخ ووقت التدريب":"训练日期和时间","ملاحظات الجلسة":"场次备注","اختياري":"可选","حالة اللاعبين":"球员状态","جارٍ التحميل...":"正在加载...","اللاعب":"球员","الحالة":"状态","حاضر":"出席","غائب":"缺席","متأخر":"迟到","غياب بعذر":"请假","لا يوجد لاعبون نشطون مرتبطون بهذا الفريق.":"该球队没有关联的活跃球员。","حفظ الحضور":"保存出勤记录","جارٍ الحفظ...":"正在保存...","تقرير الحضور الشهري":"月度出勤报告","الشهر":"月份","جلسات مسجلة":"已记录场次","بعذر":"请假","نسبة الحضور":"出勤率","تفاصيل الجلسات":"场次详情","التاريخ":"日期","لا توجد جلسات حضور مسجلة في هذا الشهر.":"本月没有出勤记录。"}};
  const t = (value) => attendanceTranslations[language]?.[value] || value;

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
    <div className="page-heading"><div><div className="eyebrow">{t("إدارة الفرق واللاعبين" )}</div><h1>{t("الحضور والغياب" )}</h1><p>{t("تسجيل جلسات التدريب وربط حالة كل لاعب بالفريق والتاريخ." )}</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {!organizationId&&<div className="panel"><b>{t("وضع تجريبي غير متصل" )}</b><p>{t("تسجيل الحضور يتطلب مؤسسة مرتبطة بقاعدة البيانات حتى لا تُحفظ سجلات اللاعبين على جهاز واحد فقط." )}</p></div>}
    <form className="panel form-grid" onSubmit={saveSession}>
      <h2>{t("تسجيل جلسة جديدة" )}</h2>
      <label>{t("الفريق" )}<select required value={teamId} onChange={e=>setTeamId(e.target.value)}><option value="">{t("اختر الفريق" )}</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
      <label>{t("تاريخ ووقت التدريب" )}<input required type="datetime-local" value={sessionDate} onChange={e=>setSessionDate(e.target.value)}/></label>
      <label className="full-width">{t("ملاحظات الجلسة" )}<input maxLength={300} value={notes} onChange={e=>setNotes(e.target.value)} placeholder={t("اختياري")}/></label>
      <div className="full-width"><h3>حالة اللاعبين ({players.length})</h3>{loading?<p>{t("جارٍ التحميل..." )}</p>:players.length?<div className="table-wrap"><table><thead><tr><th>{t("اللاعب" )}</th><th>{t("الحالة" )}</th></tr></thead><tbody>{players.map(p=><tr key={p.id}><td>{p.full_name}</td><td><select value={statuses[p.id]||"present"} onChange={e=>setStatuses(v=>({...v,[p.id]:e.target.value}))}><option value="present">{t("حاضر" )}</option><option value="absent">{t("غائب" )}</option><option value="late">{t("متأخر" )}</option><option value="excused">{t("غياب بعذر" )}</option></select></td></tr>)}</tbody></table></div>:<p className="security-muted">{t("لا يوجد لاعبون نشطون مرتبطون بهذا الفريق." )}</p>}</div>
      <button className="btn primary" disabled={busy||loading||!organizationId||!players.length}>{busy?"جارٍ الحفظ...":"حفظ الحضور"}</button>
    </form>
    <section className="panel table-panel"><div className="section-heading"><h2>{t("تقرير الحضور الشهري" )}</h2><label>{t("الشهر" )}<input type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label></div>{sessions.length?<><div className="table-wrap"><table><thead><tr><th>{t("اللاعب" )}</th><th>{t("جلسات مسجلة" )}</th><th>{t("حاضر" )}</th><th>{t("غائب" )}</th><th>{t("متأخر" )}</th><th>{t("بعذر" )}</th><th>{t("نسبة الحضور" )}</th></tr></thead><tbody>{(()=>{const totals=new Map();sessions.forEach(session=>(session.attendance_records||[]).forEach(record=>{const id=record.player_id;const current=totals.get(id)||{name:record.players?.full_name||"لاعب",sessions:0,present:0,absent:0,late:0,excused:0};current.sessions++;if(current[record.attendance_status]!==undefined)current[record.attendance_status]++;totals.set(id,current);}));return Array.from(totals.entries()).sort((a,b)=>a[1].name.localeCompare(b[1].name,"ar")).map(([id,x])=><tr key={id}><td>{x.name}</td><td>{x.sessions}</td><td>{x.present}</td><td>{x.absent}</td><td>{x.late}</td><td>{x.excused}</td><td>{Math.round((x.present+x.late)/Math.max(1,x.sessions-x.excused)*100)}%</td></tr>);})()}</tbody></table></div><h3>{t("تفاصيل الجلسات" )}</h3><div className="table-wrap"><table><thead><tr><th>{t("التاريخ" )}</th><th>{t("الفريق" )}</th><th>{t("حاضر" )}</th><th>{t("غائب" )}</th><th>{t("متأخر" )}</th><th>{t("بعذر" )}</th></tr></thead><tbody>{sessions.map(x=>{const a=x.attendance_records||[];return <tr key={x.id}><td>{new Date(x.session_at).toLocaleString("ar-EG")}</td><td>{x.teams?.name||"—"}</td><td>{a.filter(r=>r.attendance_status==="present").length}</td><td>{a.filter(r=>r.attendance_status==="absent").length}</td><td>{a.filter(r=>r.attendance_status==="late").length}</td><td>{a.filter(r=>r.attendance_status==="excused").length}</td></tr>})}</tbody></table></div></>:<p className="security-muted">{t("لا توجد جلسات حضور مسجلة في هذا الشهر." )}</p>}</section>
  </>;
}

function MatchesTournamentsCenter({ organizationId, language = "ar" }) {
  const matchTranslations = {"en":{"إدارة المنافسات":"Competition Management","المباريات والبطولات":"Matches & Tournaments","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Record tournaments and matches, linked to teams, branches and venues.","وضع تجريبي غير متصل":"Offline demo mode","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Matches and tournaments require an organization database to save data and apply branch permissions.","إضافة بطولة":"Add tournament","اسم البطولة":"Tournament name","الفرع":"Branch","على مستوى المؤسسة":"Organization-wide","حفظ البطولة":"Save tournament","إضافة مباراة":"Add match","الفريق":"Team","بدون فريق محدد":"No specific team","البطولة":"Tournament","مباراة ودية / غير مرتبطة":"Friendly / unlinked match","الفريق المنافس":"Opponent","التاريخ والوقت":"Date & time","مكان المباراة":"Match venue","بدون فرع":"No branch","ملاحظات":"Notes","حفظ المباراة":"Save match","سجل المباريات":"Match records","جارٍ التحميل...":"Loading...","الموعد":"Kickoff","المنافس":"Opponent","المكان":"Venue","النتيجة":"Score","الحالة":"Status","التشكيلة":"Lineup","تحديث":"Update","مجدولة":"Scheduled","مباشرة":"Live","انتهت":"Completed","ملغاة":"Cancelled","إدارة التشكيلة":"Manage lineup","حفظ":"Save","لا توجد مباريات مسجلة.":"No matches recorded.","إغلاق":"Close","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"Starting and substitute selection is separate from recording actual participation.","جارٍ تحميل اللاعبين...":"Loading players...","اللاعب":"Player","الاختيار":"Selection","شارك فعليًا":"Actually played","المركز":"Position","رقم القميص":"Shirt number","الدقائق":"Minutes","الأهداف":"Goals","صناعة الأهداف":"Assists","غير مختار":"Not selected","أساسي":"Starter","احتياطي":"Substitute","لم يشارك":"Did not play","شارك":"Played","حفظ التشكيلة":"Save lineup","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"No players were linked to this team on the match date.","إحصائيات مشاركات اللاعبين":"Player appearance statistics","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Cumulative summary of actual participation in completed matches only; all pages are loaded without a fixed record limit.","المباريات المختار لها":"Matches selected for","المشاركات الفعلية":"Actual appearances","شارك كأساسي":"Started","شارك كاحتياطي":"Substitute appearances","دقائق اللعب":"Playing minutes","أهداف":"Goals","صناعة أهداف":"Assists","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Not enough participation data yet. Statistics appear after saving lineups and match appearances.","البطولات المسجلة":"Registered tournaments","لا توجد بطولات مسجلة.":"No tournaments recorded."},"fr":{"إدارة المنافسات":"Gestion des compétitions","المباريات والبطولات":"Matchs et tournois","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Enregistrer les tournois et les matchs liés à l’équipe, à la branche et au lieu.","وضع تجريبي غير متصل":"Mode démo hors ligne","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Les matchs et tournois nécessitent une base de données d’organisation pour enregistrer les données et appliquer les autorisations des branches.","إضافة بطولة":"Ajouter un tournoi","اسم البطولة":"Nom du tournoi","الفرع":"Branche","على مستوى المؤسسة":"Toute l’organisation","حفظ البطولة":"Enregistrer le tournoi","إضافة مباراة":"Ajouter un match","الفريق":"Équipe","بدون فريق محدد":"Aucune équipe précise","البطولة":"Tournoi","مباراة ودية / غير مرتبطة":"Match amical / sans lien","الفريق المنافس":"Adversaire","التاريخ والوقت":"Date et heure","مكان المباراة":"Lieu du match","بدون فرع":"Aucune branche","ملاحظات":"Notes","حفظ المباراة":"Enregistrer le match","سجل المباريات":"Historique des matchs","جارٍ التحميل...":"Chargement...","الموعد":"Date du match","المنافس":"Adversaire","المكان":"Lieu","النتيجة":"Score","الحالة":"Statut","التشكيلة":"Composition","تحديث":"Actualiser","مجدولة":"Programmé","مباشرة":"En direct","انتهت":"Terminé","ملغاة":"Annulé","إدارة التشكيلة":"Gérer la composition","حفظ":"Enregistrer","لا توجد مباريات مسجلة.":"Aucun match enregistré.","إغلاق":"Fermer","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"La sélection des titulaires et remplaçants est distincte de la participation réelle.","جارٍ تحميل اللاعبين...":"Chargement des joueurs...","اللاعب":"Joueur","الاختيار":"Sélection","شارك فعليًا":"A réellement joué","المركز":"Poste","رقم القميص":"Numéro de maillot","الدقائق":"Minutes","الأهداف":"Buts","صناعة الأهداف":"Passes décisives","غير مختار":"Non sélectionné","أساسي":"Titulaire","احتياطي":"Remplaçant","لم يشارك":"N’a pas joué","شارك":"A joué","حفظ التشكيلة":"Enregistrer la composition","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"Aucun joueur n’était lié à cette équipe à la date du match.","إحصائيات مشاركات اللاعبين":"Statistiques de participation des joueurs","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Résumé cumulé des participations réelles aux matchs terminés uniquement ; toutes les pages sont chargées.","المباريات المختار لها":"Matchs sélectionnés pour","المشاركات الفعلية":"Participations réelles","شارك كأساسي":"Titulaire","شارك كاحتياطي":"Entrées comme remplaçant","دقائق اللعب":"Minutes jouées","أهداف":"Buts","صناعة أهداف":"Passes décisives","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Données de participation insuffisantes. Les statistiques apparaîtront après l’enregistrement des compositions et participations.","البطولات المسجلة":"Tournois enregistrés","لا توجد بطولات مسجلة.":"Aucun tournoi enregistré."},"es":{"إدارة المنافسات":"Gestión de competiciones","المباريات والبطولات":"Partidos y torneos","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Registra torneos y partidos vinculados al equipo, la sede y el lugar.","وضع تجريبي غير متصل":"Modo de demostración sin conexión","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Los partidos y torneos requieren una base de datos de la organización para guardar datos y aplicar permisos por sede.","إضافة بطولة":"Añadir torneo","اسم البطولة":"Nombre del torneo","الفرع":"Sede","على مستوى المؤسسة":"Toda la organización","حفظ البطولة":"Guardar torneo","إضافة مباراة":"Añadir partido","الفريق":"Equipo","بدون فريق محدد":"Sin equipo específico","البطولة":"Torneo","مباراة ودية / غير مرتبطة":"Amistoso / sin vínculo","الفريق المنافس":"Rival","التاريخ والوقت":"Fecha y hora","مكان المباراة":"Lugar del partido","بدون فرع":"Sin sede","ملاحظات":"Notas","حفظ المباراة":"Guardar partido","سجل المباريات":"Registro de partidos","جارٍ التحميل...":"Cargando...","الموعد":"Fecha del partido","المنافس":"Rival","المكان":"Lugar","النتيجة":"Resultado","الحالة":"Estado","التشكيلة":"Alineación","تحديث":"Actualizar","مجدولة":"Programado","مباشرة":"En directo","انتهت":"Finalizado","ملغاة":"Cancelado","إدارة التشكيلة":"Gestionar alineación","حفظ":"Guardar","لا توجد مباريات مسجلة.":"No hay partidos registrados.","إغلاق":"Cerrar","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"La selección de titulares y suplentes es distinta de registrar la participación real.","جارٍ تحميل اللاعبين...":"Cargando jugadores...","اللاعب":"Jugador","الاختيار":"Selección","شارك فعليًا":"Participó realmente","المركز":"Posición","رقم القميص":"Número de camiseta","الدقائق":"Minutos","الأهداف":"Goles","صناعة الأهداف":"Asistencias","غير مختار":"No seleccionado","أساسي":"Titular","احتياطي":"Suplente","لم يشارك":"No jugó","شارك":"Jugó","حفظ التشكيلة":"Guardar alineación","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"No había jugadores vinculados a este equipo en la fecha del partido.","إحصائيات مشاركات اللاعبين":"Estadísticas de participación de jugadores","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Resumen acumulado de participaciones reales solo en partidos finalizados; se cargan todas las páginas.","المباريات المختار لها":"Partidos seleccionados para","المشاركات الفعلية":"Participaciones reales","شارك كأساسي":"Como titular","شارك كاحتياطي":"Como suplente","دقائق اللعب":"Minutos jugados","أهداف":"Goles","صناعة أهداف":"Asistencias","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Aún no hay datos suficientes. Las estadísticas aparecerán al guardar alineaciones y participaciones.","البطولات المسجلة":"Torneos registrados","لا توجد بطولات مسجلة.":"No hay torneos registrados."},"de":{"إدارة المنافسات":"Wettbewerbsverwaltung","المباريات والبطولات":"Spiele und Turniere","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Turniere und Spiele mit Team, Standort und Spielort erfassen.","وضع تجريبي غير متصل":"Offline-Demomodus","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Für Spiele und Turniere ist eine Organisationsdatenbank erforderlich, um Daten zu speichern und Standortrechte anzuwenden.","إضافة بطولة":"Turnier hinzufügen","اسم البطولة":"Turniername","الفرع":"Standort","على مستوى المؤسسة":"Gesamte Organisation","حفظ البطولة":"Turnier speichern","إضافة مباراة":"Spiel hinzufügen","الفريق":"Team","بدون فريق محدد":"Kein bestimmtes Team","البطولة":"Turnier","مباراة ودية / غير مرتبطة":"Freundschaftsspiel / ohne Zuordnung","الفريق المنافس":"Gegner","التاريخ والوقت":"Datum und Uhrzeit","مكان المباراة":"Spielort","بدون فرع":"Kein Standort","ملاحظات":"Notizen","حفظ المباراة":"Spiel speichern","سجل المباريات":"Spielübersicht","جارٍ التحميل...":"Wird geladen...","الموعد":"Anstoß","المنافس":"Gegner","المكان":"Spielort","النتيجة":"Ergebnis","الحالة":"Status","التشكيلة":"Aufstellung","تحديث":"Aktualisieren","مجدولة":"Geplant","مباشرة":"Live","انتهت":"Beendet","ملغاة":"Abgesagt","إدارة التشكيلة":"Aufstellung verwalten","حفظ":"Speichern","لا توجد مباريات مسجلة.":"Keine Spiele erfasst.","إغلاق":"Schließen","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"Die Auswahl von Startelf und Ersatzspielern ist von der tatsächlichen Teilnahme getrennt.","جارٍ تحميل اللاعبين...":"Spieler werden geladen...","اللاعب":"Spieler","الاختيار":"Auswahl","شارك فعليًا":"Tatsächlich gespielt","المركز":"Position","رقم القميص":"Rückennummer","الدقائق":"Minuten","الأهداف":"Tore","صناعة الأهداف":"Vorlagen","غير مختار":"Nicht ausgewählt","أساسي":"Startelf","احتياطي":"Ersatzspieler","لم يشارك":"Nicht gespielt","شارك":"Gespielt","حفظ التشكيلة":"Aufstellung speichern","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"Zum Spielzeitpunkt waren diesem Team keine Spieler zugeordnet.","إحصائيات مشاركات اللاعبين":"Statistik der Spielereinsätze","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Zusammenfassung tatsächlicher Einsätze nur in beendeten Spielen; alle Seiten werden geladen.","المباريات المختار لها":"Spiele ausgewählt für","المشاركات الفعلية":"Tatsächliche Einsätze","شارك كأساسي":"In der Startelf","شارك كاحتياطي":"Als Ersatz","دقائق اللعب":"Spielminuten","أهداف":"Tore","صناعة أهداف":"Vorlagen","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Noch nicht genügend Einsatzdaten. Statistiken erscheinen nach dem Speichern von Aufstellungen und Einsätzen.","البطولات المسجلة":"Erfasste Turniere","لا توجد بطولات مسجلة.":"Keine Turniere erfasst."},"it":{"إدارة المنافسات":"Gestione competizioni","المباريات والبطولات":"Partite e tornei","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Registra tornei e partite collegandoli a squadra, sede e luogo.","وضع تجريبي غير متصل":"Modalità demo offline","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Partite e tornei richiedono un database dell’organizzazione per salvare i dati e applicare i permessi delle sedi.","إضافة بطولة":"Aggiungi torneo","اسم البطولة":"Nome torneo","الفرع":"Sede","على مستوى المؤسسة":"Intera organizzazione","حفظ البطولة":"Salva torneo","إضافة مباراة":"Aggiungi partita","الفريق":"Squadra","بدون فريق محدد":"Nessuna squadra specifica","البطولة":"Torneo","مباراة ودية / غير مرتبطة":"Amichevole / non collegata","الفريق المنافس":"Avversario","التاريخ والوقت":"Data e ora","مكان المباراة":"Luogo della partita","بدون فرع":"Nessuna sede","ملاحظات":"Note","حفظ المباراة":"Salva partita","سجل المباريات":"Registro partite","جارٍ التحميل...":"Caricamento...","الموعد":"Orario","المنافس":"Avversario","المكان":"Luogo","النتيجة":"Risultato","الحالة":"Stato","التشكيلة":"Formazione","تحديث":"Aggiorna","مجدولة":"Programmato","مباشرة":"In corso","انتهت":"Completata","ملغاة":"Annullata","إدارة التشكيلة":"Gestisci formazione","حفظ":"Salva","لا توجد مباريات مسجلة.":"Nessuna partita registrata.","إغلاق":"Chiudi","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"La scelta di titolari e riserve è distinta dalla registrazione della partecipazione effettiva.","جارٍ تحميل اللاعبين...":"Caricamento giocatori...","اللاعب":"Giocatore","الاختيار":"Selezione","شارك فعليًا":"Ha giocato davvero","المركز":"Ruolo","رقم القميص":"Numero maglia","الدقائق":"Minuti","الأهداف":"Gol","صناعة الأهداف":"Assist","غير مختار":"Non selezionato","أساسي":"Titolare","احتياطي":"Riserva","لم يشارك":"Non ha giocato","شارك":"Ha giocato","حفظ التشكيلة":"Salva formazione","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"Nessun giocatore era associato a questa squadra alla data della partita.","إحصائيات مشاركات اللاعبين":"Statistiche presenze giocatori","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Riepilogo cumulativo delle partecipazioni effettive solo nelle partite concluse; vengono caricate tutte le pagine.","المباريات المختار لها":"Partite selezionate per","المشاركات الفعلية":"Presenze effettive","شارك كأساسي":"Da titolare","شارك كاحتياطي":"Da riserva","دقائق اللعب":"Minuti giocati","أهداف":"Gol","صناعة أهداف":"Assist","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Dati di partecipazione ancora insufficienti. Le statistiche appariranno dopo il salvataggio di formazioni e presenze.","البطولات المسجلة":"Tornei registrati","لا توجد بطولات مسجلة.":"Nessun torneo registrato."},"pt":{"إدارة المنافسات":"Gestão de competições","المباريات والبطولات":"Partidas e torneios","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Registre torneios e partidas vinculados à equipe, filial e local.","وضع تجريبي غير متصل":"Modo de demonstração offline","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Partidas e torneios exigem um banco de dados da organização para salvar dados e aplicar permissões das filiais.","إضافة بطولة":"Adicionar torneio","اسم البطولة":"Nome do torneio","الفرع":"Filial","على مستوى المؤسسة":"Toda a organização","حفظ البطولة":"Salvar torneio","إضافة مباراة":"Adicionar partida","الفريق":"Equipe","بدون فريق محدد":"Nenhuma equipe específica","البطولة":"Torneio","مباراة ودية / غير مرتبطة":"Amistoso / sem vínculo","الفريق المنافس":"Adversário","التاريخ والوقت":"Data e hora","مكان المباراة":"Local da partida","بدون فرع":"Sem filial","ملاحظات":"Observações","حفظ المباراة":"Salvar partida","سجل المباريات":"Registro de partidas","جارٍ التحميل...":"Carregando...","الموعد":"Horário","المنافس":"Adversário","المكان":"Local","النتيجة":"Placar","الحالة":"Status","التشكيلة":"Escalação","تحديث":"Atualizar","مجدولة":"Agendada","مباشرة":"Ao vivo","انتهت":"Concluída","ملغاة":"Cancelada","إدارة التشكيلة":"Gerenciar escalação","حفظ":"Salvar","لا توجد مباريات مسجلة.":"Nenhuma partida registrada.","إغلاق":"Fechar","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"A seleção de titulares e reservas é separada do registro da participação real.","جارٍ تحميل اللاعبين...":"Carregando jogadores...","اللاعب":"Jogador","الاختيار":"Seleção","شارك فعليًا":"Participou de fato","المركز":"Posição","رقم القميص":"Número da camisa","الدقائق":"Minutos","الأهداف":"Gols","صناعة الأهداف":"Assistências","غير مختار":"Não selecionado","أساسي":"Titular","احتياطي":"Reserva","لم يشارك":"Não jogou","شارك":"Jogou","حفظ التشكيلة":"Salvar escalação","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"Nenhum jogador estava vinculado a esta equipe na data da partida.","إحصائيات مشاركات اللاعبين":"Estatísticas de participação dos jogadores","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Resumo acumulado das participações reais somente em partidas concluídas; todas as páginas são carregadas.","المباريات المختار لها":"Partidas selecionadas para","المشاركات الفعلية":"Participações reais","شارك كأساسي":"Como titular","شارك كاحتياطي":"Como reserva","دقائق اللعب":"Minutos jogados","أهداف":"Gols","صناعة أهداف":"Assistências","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Ainda não há dados suficientes. As estatísticas aparecerão após salvar escalações e participações.","البطولات المسجلة":"Torneios registrados","لا توجد بطولات مسجلة.":"Nenhum torneio registrado."},"tr":{"إدارة المنافسات":"Müsabaka Yönetimi","المباريات والبطولات":"Maçlar ve Turnuvalar","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Turnuvaları ve maçları takım, şube ve konumla ilişkilendirerek kaydedin.","وضع تجريبي غير متصل":"Çevrimdışı demo modu","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Maçları ve turnuvaları kaydetmek ve şube izinlerini uygulamak için kurum veritabanı gerekir.","إضافة بطولة":"Turnuva ekle","اسم البطولة":"Turnuva adı","الفرع":"Şube","على مستوى المؤسسة":"Tüm kurum","حفظ البطولة":"Turnuvayı kaydet","إضافة مباراة":"Maç ekle","الفريق":"Takım","بدون فريق محدد":"Belirli takım yok","البطولة":"Turnuva","مباراة ودية / غير مرتبطة":"Hazırlık / bağlantısız maç","الفريق المنافس":"Rakip","التاريخ والوقت":"Tarih ve saat","مكان المباراة":"Maç yeri","بدون فرع":"Şube yok","ملاحظات":"Notlar","حفظ المباراة":"Maçı kaydet","سجل المباريات":"Maç kayıtları","جارٍ التحميل...":"Yükleniyor...","الموعد":"Başlama zamanı","المنافس":"Rakip","المكان":"Yer","النتيجة":"Skor","الحالة":"Durum","التشكيلة":"Kadro","تحديث":"Güncelle","مجدولة":"Planlandı","مباشرة":"Canlı","انتهت":"Tamamlandı","ملغاة":"İptal edildi","إدارة التشكيلة":"Kadro yönetimi","حفظ":"Kaydet","لا توجد مباريات مسجلة.":"Kayıtlı maç yok.","إغلاق":"Kapat","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"İlk 11 ve yedek seçimi, fiilî katılım kaydından ayrıdır.","جارٍ تحميل اللاعبين...":"Oyuncular yükleniyor...","اللاعب":"Oyuncu","الاختيار":"Seçim","شارك فعليًا":"Gerçekten oynadı","المركز":"Pozisyon","رقم القميص":"Forma numarası","الدقائق":"Dakika","الأهداف":"Gol","صناعة الأهداف":"Asist","غير مختار":"Seçilmedi","أساسي":"İlk 11","احتياطي":"Yedek","لم يشارك":"Oynamadı","شارك":"Oynadı","حفظ التشكيلة":"Kadroyu kaydet","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"Maç tarihinde bu takıma bağlı oyuncu yoktu.","إحصائيات مشاركات اللاعبين":"Oyuncu katılım istatistikleri","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Yalnızca tamamlanan maçlardaki gerçek katılımların toplamı; tüm sayfalar yüklenir.","المباريات المختار لها":"Seçilen maçlar","المشاركات الفعلية":"Fiilî katılımlar","شارك كأساسي":"İlk 11 başladı","شارك كاحتياطي":"Yedek katılımı","دقائق اللعب":"Oynama dakikası","أهداف":"Goller","صناعة أهداف":"Asistler","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Henüz yeterli katılım verisi yok. Kadro ve katılım kayıtları kaydedildikten sonra istatistikler görünür.","البطولات المسجلة":"Kayıtlı turnuvalar","لا توجد بطولات مسجلة.":"Kayıtlı turnuva yok."},"ru":{"إدارة المنافسات":"Управление соревнованиями","المباريات والبطولات":"Матчи и турниры","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"Записывайте турниры и матчи с привязкой к команде, филиалу и месту проведения.","وضع تجريبي غير متصل":"Автономный деморежим","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"Для сохранения матчей и турниров и применения прав филиалов требуется база данных организации.","إضافة بطولة":"Добавить турнир","اسم البطولة":"Название турнира","الفرع":"Филиал","على مستوى المؤسسة":"Вся организация","حفظ البطولة":"Сохранить турнир","إضافة مباراة":"Добавить матч","الفريق":"Команда","بدون فريق محدد":"Без конкретной команды","البطولة":"Турнир","مباراة ودية / غير مرتبطة":"Товарищеский / не привязан","الفريق المنافس":"Соперник","التاريخ والوقت":"Дата и время","مكان المباراة":"Место матча","بدون فرع":"Без филиала","ملاحظات":"Заметки","حفظ المباراة":"Сохранить матч","سجل المباريات":"Список матчей","جارٍ التحميل...":"Загрузка...","الموعد":"Начало","المنافس":"Соперник","المكان":"Место","النتيجة":"Счет","الحالة":"Статус","التشكيلة":"Состав","تحديث":"Обновить","مجدولة":"Запланирован","مباشرة":"В эфире","انتهت":"Завершен","ملغاة":"Отменен","إدارة التشكيلة":"Управление составом","حفظ":"Сохранить","لا توجد مباريات مسجلة.":"Матчи не зарегистрированы.","إغلاق":"Закрыть","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"Выбор стартового состава и запасных не равен фактическому участию.","جارٍ تحميل اللاعبين...":"Загрузка игроков...","اللاعب":"Игрок","الاختيار":"Выбор","شارك فعليًا":"Фактически играл","المركز":"Позиция","رقم القميص":"Номер футболки","الدقائق":"Минуты","الأهداف":"Голы","صناعة الأهداف":"Голевые передачи","غير مختار":"Не выбран","أساسي":"В стартовом составе","احتياطي":"Запасной","لم يشارك":"Не играл","شارك":"Играл","حفظ التشكيلة":"Сохранить состав","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"На дату матча в этой команде не было связанных игроков.","إحصائيات مشاركات اللاعبين":"Статистика участия игроков","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"Сводка фактического участия только в завершенных матчах; загружаются все страницы.","المباريات المختار لها":"Выбранные матчи для","المشاركات الفعلية":"Фактические участия","شارك كأساسي":"В стартовом составе","شارك كاحتياطي":"Выходы на замену","دقائق اللعب":"Игровые минуты","أهداف":"Голы","صناعة أهداف":"Передачи","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"Пока недостаточно данных. Статистика появится после сохранения составов и участия.","البطولات المسجلة":"Зарегистрированные турниры","لا توجد بطولات مسجلة.":"Турниры не зарегистрированы."},"zh":{"إدارة المنافسات":"赛事管理","المباريات والبطولات":"比赛与锦标赛","تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان.":"记录锦标赛和比赛，并关联球队、分部及比赛地点。","وضع تجريبي غير متصل":"离线演示模式","تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع.":"比赛和锦标赛需要机构数据库来保存数据并应用分部权限。","إضافة بطولة":"添加锦标赛","اسم البطولة":"锦标赛名称","الفرع":"分部","على مستوى المؤسسة":"整个机构","حفظ البطولة":"保存锦标赛","إضافة مباراة":"添加比赛","الفريق":"球队","بدون فريق محدد":"未指定球队","البطولة":"锦标赛","مباراة ودية / غير مرتبطة":"友谊赛／未关联","الفريق المنافس":"对手","التاريخ والوقت":"日期和时间","مكان المباراة":"比赛地点","بدون فرع":"无分部","ملاحظات":"备注","حفظ المباراة":"保存比赛","سجل المباريات":"比赛记录","جارٍ التحميل...":"正在加载...","الموعد":"开赛时间","المنافس":"对手","المكان":"地点","النتيجة":"比分","الحالة":"状态","التشكيلة":"阵容","تحديث":"更新","مجدولة":"已安排","مباشرة":"进行中","انتهت":"已结束","ملغاة":"已取消","إدارة التشكيلة":"管理阵容","حفظ":"保存","لا توجد مباريات مسجلة.":"暂无比赛记录。","إغلاق":"关闭","اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية.":"首发和替补的选择与实际参赛记录分开。","جارٍ تحميل اللاعبين...":"正在加载球员...","اللاعب":"球员","الاختيار":"选择","شارك فعليًا":"实际出场","المركز":"位置","رقم القميص":"球衣号码","الدقائق":"分钟","الأهداف":"进球","صناعة الأهداف":"助攻","غير مختار":"未入选","أساسي":"首发","احتياطي":"替补","لم يشارك":"未出场","شارك":"已出场","حفظ التشكيلة":"保存阵容","لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة.":"比赛日期没有球员关联到该球队。","إحصائيات مشاركات اللاعبين":"球员出场统计","ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات.":"仅汇总已结束比赛中的实际出场记录；加载所有分页数据。","المباريات المختار لها":"所选比赛","المشاركات الفعلية":"实际出场次数","شارك كأساسي":"首发出场","شارك كاحتياطي":"替补出场","دقائق اللعب":"出场分钟","أهداف":"进球","صناعة أهداف":"助攻","لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات.":"目前没有足够的出场数据。保存阵容和参赛记录后将显示统计。","البطولات المسجلة":"已登记锦标赛","لا توجد بطولات مسجلة.":"暂无锦标赛记录。"}};
  const t = (value) => matchTranslations[language]?.[value] || value;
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
    <div className="page-heading"><div><div className="eyebrow">{t("إدارة المنافسات" )}</div><h1>{t("المباريات والبطولات" )}</h1><p>{t("تسجيل البطولات والمباريات وربطها بالفريق والفرع والمكان." )}</p></div></div>
    {notice&&<div className="notice" role="status">{notice}</div>}
    {!organizationId&&<div className="panel"><b>{t("وضع تجريبي غير متصل" )}</b><p>{t("تسجيل المباريات والبطولات يحتاج قاعدة بيانات مؤسسة حتى تحفظ البيانات وتطبق صلاحيات الفروع." )}</p></div>}
    <div className="grid-two">
      <form className="panel form-grid" onSubmit={createTournament}><h2>{t("إضافة بطولة" )}</h2><label>{t("اسم البطولة" )}<input required maxLength={120} value={tName} onChange={e=>setTName(e.target.value)}/></label><label>{t("الفرع" )}<select value={tBranch} onChange={e=>setTBranch(e.target.value)}><option value="">{t("على مستوى المؤسسة" )}</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><button className="btn primary" disabled={busy||!organizationId}>{t("حفظ البطولة" )}</button></form>
      <form className="panel form-grid" onSubmit={createMatch}><h2>{t("إضافة مباراة" )}</h2><label>{t("الفريق" )}<select value={match.team_id} onChange={e=>setMatch(v=>({...v,team_id:e.target.value}))}><option value="">{t("بدون فريق محدد" )}</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>{t("البطولة" )}<select value={match.tournament_id} onChange={e=>setMatch(v=>({...v,tournament_id:e.target.value}))}><option value="">{t("مباراة ودية / غير مرتبطة" )}</option>{tournaments.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>{t("الفريق المنافس" )}<input required maxLength={120} value={match.opponent} onChange={e=>setMatch(v=>({...v,opponent:e.target.value}))}/></label><label>{t("التاريخ والوقت" )}<input required type="datetime-local" value={match.starts_at} onChange={e=>setMatch(v=>({...v,starts_at:e.target.value}))}/></label><label>{t("مكان المباراة" )}<input maxLength={160} value={match.venue} onChange={e=>setMatch(v=>({...v,venue:e.target.value}))}/></label><label>{t("الفرع" )}<select value={match.branch_id} onChange={e=>setMatch(v=>({...v,branch_id:e.target.value}))}><option value="">{t("بدون فرع" )}</option>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className="full-width">{t("ملاحظات" )}<input maxLength={300} value={match.notes} onChange={e=>setMatch(v=>({...v,notes:e.target.value}))}/></label><button className="btn primary" disabled={busy||!organizationId}>{t("حفظ المباراة" )}</button></form>
    </div>
    <section className="panel"><h2>{t("سجل المباريات" )}</h2>{loading?<p>{t("جارٍ التحميل..." )}</p>:matches.length?<div className="table-wrap"><table><thead><tr><th>{t("الموعد" )}</th><th>{t("الفريق" )}</th><th>{t("المنافس" )}</th><th>{t("البطولة" )}</th><th>{t("المكان" )}</th><th>{t("النتيجة" )}</th><th>{t("الحالة" )}</th><th>{t("التشكيلة" )}</th><th>{t("تحديث" )}</th></tr></thead><tbody>{matches.map(m=>{const v=matchResults[m.id]||{team_score:m.team_score??"",opponent_score:m.opponent_score??"",status:m.status};return <tr key={m.id}><td>{m.starts_at?new Date(m.starts_at).toLocaleString("ar-EG"):"—"}</td><td>{m.teams?.name||"—"}</td><td>{m.opponent}</td><td>{m.tournaments?.name||"—"}</td><td>{m.venue||"—"}</td><td><div className="inline-fields"><input aria-label="نتيجة الفريق" type="number" min="0" step="1" value={v.team_score} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,team_score:e.target.value}}))}/><span>:</span><input aria-label="نتيجة المنافس" type="number" min="0" step="1" value={v.opponent_score} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,opponent_score:e.target.value}}))}/></div></td><td><select value={v.status} onChange={e=>setMatchResults(x=>({...x,[m.id]:{...v,status:e.target.value}}))}><option value="scheduled">{t("مجدولة" )}</option><option value="live">{t("مباشرة" )}</option><option value="completed">{t("انتهت" )}</option><option value="cancelled">{t("ملغاة" )}</option></select></td><td><button type="button" className="btn secondary small" disabled={busy||!m.teams?.name} onClick={()=>openLineup(m)}>{t("إدارة التشكيلة" )}</button></td><td><button type="button" className="btn secondary small" disabled={busy} onClick={()=>updateMatchResult(m.id)}>{t("حفظ" )}</button></td></tr>})}</tbody></table></div>:<p className="security-muted">{t("لا توجد مباريات مسجلة." )}</p>}</section>
    {lineupMatch&&<section className="panel"><div className="section-heading"><h2>تشكيلة مباراة: {lineupMatch.opponent}</h2><button type="button" className="btn secondary small" onClick={()=>setLineupMatch(null)}>{t("إغلاق" )}</button></div><p>{t("اختيار الأساسي والاحتياطي منفصل عن تسجيل المشاركة الفعلية." )}</p>{lineupLoading?<p>{t("جارٍ تحميل اللاعبين..." )}</p>:roster.length?<><div className="table-wrap"><table><thead><tr><th>{t("اللاعب" )}</th><th>{t("الاختيار" )}</th><th>{t("شارك فعليًا" )}</th><th>{t("المركز" )}</th><th>{t("رقم القميص" )}</th><th>{t("الدقائق" )}</th><th>{t("الأهداف" )}</th><th>{t("صناعة الأهداف" )}</th></tr></thead><tbody>{roster.map(p=>{const v=lineupRows[p.id]||{};return <tr key={p.id}><td>{p.full_name}</td><td><select value={v.selection_status||""} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,selection_status:e.target.value}}))}><option value="">{t("غير مختار" )}</option><option value="starter">{t("أساسي" )}</option><option value="substitute">{t("احتياطي" )}</option></select></td><td><select value={v.participation_status||"not_played"} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,participation_status:e.target.value}}))}><option value="not_played">{t("لم يشارك" )}</option><option value="played">{t("شارك" )}</option></select></td><td><input value={v.position??p.primary_position??""} maxLength="80" onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,position:e.target.value}}))}/></td><td><input value={v.shirt_number??p.jersey_number??""} maxLength="12" onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,shirt_number:e.target.value}}))}/></td><td><input type="number" min="0" max="300" value={v.minutes_played??""} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,minutes_played:e.target.value}}))}/></td><td><input type="number" min="0" max="99" value={v.goals??0} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,goals:e.target.value}}))}/></td><td><input type="number" min="0" max="99" value={v.assists??0} onChange={e=>setLineupRows(x=>({...x,[p.id]:{...v,assists:e.target.value}}))}/></td></tr>})}</tbody></table></div><button className="btn primary" type="button" disabled={busy} onClick={saveLineup}>{t("حفظ التشكيلة" )}</button></>:<p className="security-muted">{t("لا يوجد لاعبون مرتبطون بهذا الفريق في تاريخ المباراة." )}</p>}</section>}
    <section className="panel"><h2>{t("إحصائيات مشاركات اللاعبين" )}</h2><p className="security-muted">{t("ملخص تراكمي من سجلات المشاركة الفعلية في المباريات المنتهية فقط، مع تحميل جميع الصفحات دون حد ثابت لعدد السجلات." )}</p>{playerMatchStats.length?<div className="table-wrap"><table><thead><tr><th>{t("اللاعب" )}</th><th>{t("المباريات المختار لها" )}</th><th>{t("المشاركات الفعلية" )}</th><th>{t("شارك كأساسي" )}</th><th>{t("شارك كاحتياطي" )}</th><th>{t("دقائق اللعب" )}</th><th>{t("أهداف" )}</th><th>{t("صناعة أهداف" )}</th></tr></thead><tbody>{(()=>{const totals=new Map();playerMatchStats.forEach(r=>{const id=r.player_id;const x=totals.get(id)||{name:r.players?.full_name||"لاعب",selected:0,played:0,starter:0,substitute:0,minutes:0,goals:0,assists:0};x.selected++;if(r.participation_status==="played"){x.played++;if(r.selection_status==="starter")x.starter++;if(r.selection_status==="substitute")x.substitute++;x.minutes+=Number(r.minutes_played||0);x.goals+=Number(r.goals||0);x.assists+=Number(r.assists||0);}totals.set(id,x);});return [...totals.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name,"ar")).map(([id,x])=><tr key={id}><td>{x.name}</td><td>{x.selected}</td><td>{x.played}</td><td>{x.starter}</td><td>{x.substitute}</td><td>{x.minutes}</td><td>{x.goals}</td><td>{x.assists}</td></tr>);})()}</tbody></table></div>:<p className="security-muted">{t("لا توجد بيانات مشاركة كافية بعد. تبدأ الإحصائيات بالظهور بعد حفظ تشكيلات ومشاركات المباريات." )}</p>}</section>
    <section className="panel"><h2>{t("البطولات المسجلة" )}</h2>{tournaments.length?<ul>{tournaments.map(t=><li key={t.id}>{t.name} · {t.starts_on||"لم يحدد تاريخ البداية"}</li>)}</ul>:<p className="security-muted">{t("لا توجد بطولات مسجلة." )}</p>}</section>
  </>;
}

function Section({ active, title, rows, search, setSearch, onAdd, onDelete, onBackup, onOpenPlayer, coachAccounts = [], canManageCoachLinks = false, coachLinkBusy = false, onLinkCoach }) {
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
          {active==="coaches" && <><td className="strong">{row.name}</td><td>{row.specialty}</td><td>{row.teams}</td><td>{canManageCoachLinks ? <div className="coach-account-link"><select aria-label={"ربط حساب المدرب "+row.name} value={row.user_id || ""} disabled={coachLinkBusy} onChange={e=>onLinkCoach?.(row,e.target.value)}><option value="">غير مرتبط بحساب</option>{coachAccounts.filter(account=>!rows.some(other=>other.id!==row.id&&other.user_id===account.user_id)).map(account=><option key={account.user_id} value={account.user_id}>{account.display_name}</option>)}</select><small>{row.user_id ? "الحساب مرتبط" : coachAccounts.length ? "اختر حسابًا نشطًا بدور مدرب داخل المؤسسة." : "لا يوجد حساب نشط بدور مدرب؛ أضف عضوية المدرب أولًا."}</small></div> : <span className="security-muted">{row.user_id ? "مرتبط" : "غير مرتبط"}</span>}</td></>}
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
      .select("id,user_id,role,status,created_at,profiles(display_name,phone)")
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
  const shareInviteLink = async () => {
    if(!newInviteLink)return;
    const message="دعوة للانضمام إلى منصة LIORVEN: "+newInviteLink;
    if(navigator.share){
      try{await navigator.share({title:"دعوة LIORVEN",text:message,url:newInviteLink});}
      catch(error){if(error?.name!=="AbortError")setInviteNotice("تعذر فتح المشاركة. يمكنك نسخ الرابط أو إرساله عبر واتساب.");}
      return;
    }
    window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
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
          const label = member.profiles?.display_name || member.profiles?.phone || `عضو ${member.user_id.slice(0,8)}`;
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
      {newInviteLink && <div className="invite-box"><b>رابط الدعوة — يظهر الآن لنسخه وإرساله يدويًا</b><div className="invite-url" dir="ltr">{newInviteLink}</div><div className="invite-actions"><button type="button" className="btn secondary small" onClick={copyInviteLink}>{copied ? "تم النسخ" : "نسخ رابط الدعوة"}</button><button type="button" className="btn primary small" onClick={shareInviteLink}><Share2 size={14}/> إرسال رابط الدعوة</button></div><p className="fine-print">الرابط يحتوي رمزًا سريًا لمرة واحدة؛ أرسله فقط إلى البريد المدعو ولا تنشره علنًا. زر الإرسال يفتح المشاركة على الهاتف أو واتساب عند عدم توفرها.</p></div>}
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
      };
      setItems((data || []).map(n => {
        const [title, fallback] = labels[n.notification_type] || ["إشعار جديد", "لديك تحديث جديد في LIORVEN."];
        const status = n.notification_data?.status;
        const statusText = status === "approved" ? "تمت الموافقة على التسجيل." : status === "rejected" ? "التسجيل يحتاج إلى تعديل." : status === "pending" ? "التسجيل قيد المراجعة." : fallback;
        return { ...n, title, body: n.notification_type === "player_registration_status_changed" ? statusText : fallback };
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
      try{
        const [inbox,voice]=await Promise.all([supabase.rpc("get_message_inbox"),supabase.rpc("get_my_call_voicemails")]);
        if(!alive||inbox.error||voice.error)return;
        setCount((inbox.data||[]).reduce((sum,row)=>sum+Number(row.unread_messages_count||0),0)+(voice.data||[]).filter(row=>row.recipient_user_id===user.id&&!row.read_at).length);
      }catch{
        // Keep the last known badge count during temporary network failures.
      }
    };
    load();const timer=window.setInterval(load,30000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[user?.id]);
  return <button type="button" className="social-inbox-shortcut" title="الرسائل الواردة والبريد الصوتي" onClick={onClick}><MessageSquare size={18}/><span>الرسائل</span>{count>0&&<b>{count>99?"99+":count}</b>}</button>;
}

function CoreMessagingCenter({ user, initialConversationId=null, initialTab="inbox", language="ar", onConversationOpened }) {
  const [inbox,setInbox]=useState([]),[requests,setRequests]=useState([]),[voicemails,setVoicemails]=useState([]),[missedCalls,setMissedCalls]=useState([]),[callHistory,setCallHistory]=useState([]);
  const [names,setNames]=useState({}),[selected,setSelected]=useState(null),[messages,setMessages]=useState([]),[draft,setDraft]=useState("");
  const [voicemailAvatars,setVoicemailAvatars]=useState({});
  const [voicemailAudioUrls,setVoicemailAudioUrls]=useState({}),[voicemailAudioLoading,setVoicemailAudioLoading]=useState("");
  const [directory,setDirectory]=useState([]),[directorySearch,setDirectorySearch]=useState(""),[activeTab,setActiveTab]=useState("inbox");
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const [recording,setRecording]=useState(false),[recordedBlob,setRecordedBlob]=useState(null),[recordingCall,setRecordingCall]=useState(null),[recordingDuration,setRecordingDuration]=useState(null);
  const recorderRef=useRef(null),recordTimerRef=useRef(null),recordStartedAtRef=useRef(0);
  const direction=language==="ar"?"rtl":"ltr";
  const locale=({ar:"ar-EG",en:"en-US",fr:"fr-FR",es:"es-ES",de:"de-DE",it:"it-IT",pt:"pt-PT",tr:"tr-TR",ru:"ru-RU",zh:"zh-CN"})[language]||"ar-EG";
  const t=key=>COMMUNICATION_TEXT[language]?.[key]||COMMUNICATION_EXTRA_TEXT[language]?.[key]||VOICEMAIL_PLAYBACK_TEXT[language]?.[key]||({title:"الرسائل والمكالمات والبريد الصوتي",description:"صندوق وارد موحد ومحادثات خاصة ورسائل صوتية بعد المكالمات الفائتة.",refresh:"تحديث",inbox:"الرسائل الواردة",requests:"طلبات التواصل",calls:"سجل المكالمات",voicemail:"البريد الصوتي",directory:"البحث عن لاعب",open:"فتح الرسائل",send:"إرسال",placeholder:"اكتب رسالتك...",noInbox:"لا توجد رسائل واردة حتى الآن.",noRequests:"لا توجد طلبات تواصل معلقة.",incoming:"البريد الصوتي الوارد",missed:"المكالمات الفائتة",record:"تسجيل رسالة",stop:"إيقاف التسجيل",sendVoice:"إرسال البريد الصوتي",listen:"استماع",search:"بحث",request:"إرسال طلب تواصل"}[key]||key);

  async function refresh(){
    if(!supabase||!user?.id){setLoading(false);setNotice(t("loginRequired"));return;}
    setLoading(true);setNotice("");
    try{
      const [inboxRes,requestRes,voiceRes,missedRes]=await Promise.all([
        supabase.rpc("get_message_inbox"),
        supabase.from("contact_requests").select("id,sender_user_id,recipient_user_id,note,status,created_at,responded_at").or("sender_user_id.eq."+user.id+",recipient_user_id.eq."+user.id).order("created_at",{ascending:false}).limit(100),
        supabase.rpc("get_my_call_voicemails"),
        supabase.from("call_sessions").select("id,conversation_id,caller_user_id,callee_user_id,media_type,status,created_at,accepted_at,ended_at,duration_seconds,billed_minutes").or("caller_user_id.eq."+user.id+",callee_user_id.eq."+user.id).order("created_at",{ascending:false}).limit(50)
      ]);
      const failed=[inboxRes,requestRes,voiceRes,missedRes].find(x=>x.error);
      if(failed)setNotice(t("loadPartial")+failed.error.message);
      const rows=inboxRes.data||[],reqs=requestRes.data||[],voices=voiceRes.data||[],calls=missedRes.data||[];
      const missed=calls.filter(call=>call.caller_user_id===user.id&&call.status==="missed");
      setInbox(rows);setRequests(reqs);setVoicemails(voices);await resolveVoicemailAvatars(voices);setMissedCalls(missed);setCallHistory(calls);
      const ids=new Set([...reqs.map(x=>x.sender_user_id===user.id?x.recipient_user_id:x.sender_user_id),...voices.flatMap(x=>[x.caller_user_id,x.recipient_user_id]),...calls.map(x=>x.caller_user_id===user.id?x.callee_user_id:x.caller_user_id)]);
      const conversationIds=rows.map(x=>x.conversation_id);
      const participants=conversationIds.length?await supabase.from("conversation_participants").select("conversation_id,user_id").in("conversation_id",conversationIds).is("left_at",null):{data:[]};
      (participants.data||[]).filter(x=>x.user_id!==user.id).forEach(x=>ids.add(x.user_id));
      rows.map(x=>x.last_sender_user_id).filter(Boolean).forEach(x=>ids.add(x));
      if(ids.size){const profiles=await supabase.from("profiles").select("id,display_name").in("id",[...ids]);if(!profiles.error)setNames(Object.fromEntries((profiles.data||[]).map(x=>[x.id,x.display_name||t("playerFallback")])));}
    }catch(error){setNotice(t("loadPartial")+(error?.message||"Unknown error"));}
    finally{setLoading(false);}
  }
  useEffect(()=>{refresh();},[user?.id]);
  useEffect(()=>{
    if(!supabase||!user?.id)return;
    const timer=window.setInterval(async()=>{
      const [inboxRes,voiceRes]=await Promise.all([supabase.rpc("get_message_inbox"),supabase.rpc("get_my_call_voicemails")]);
      if(inboxRes.data)setInbox(inboxRes.data);
      if(voiceRes.data){setVoicemails(voiceRes.data);resolveVoicemailAvatars(voiceRes.data);}
    },15000);
    return ()=>window.clearInterval(timer);
  },[user?.id]);
  useEffect(()=>{if(initialTab)setActiveTab(initialTab);},[initialTab]);
  useEffect(()=>{
    if(!selected?.conversation_id)return;
    let alive=true;
    const updateReceipts=async()=>{
      try{
        const [deliveredResult,readResult]=await Promise.all([
          supabase.rpc("mark_conversation_messages_delivered",{p_conversation_id:selected.conversation_id}),
          supabase.rpc("mark_conversation_messages_read",{p_conversation_id:selected.conversation_id})
        ]);
        if(!alive)return;
        const receiptError=deliveredResult.error||readResult.error;
        if(receiptError)setNotice(t("loadMessagesError")+receiptError.message);
      }catch(error){
        if(alive)setNotice(t("loadMessagesError")+(error?.message||"Unknown error"));
      }
    };
    updateReceipts();
    const loadMessages=async()=>{
      const {data,error}=await supabase.rpc("get_conversation_messages",{p_conversation_id:selected.conversation_id,p_limit:100});
      if(!alive)return;
      if(error)setNotice(t("loadMessagesError")+error.message);else setMessages(data||[]);
    };
    loadMessages();const timer=window.setInterval(loadMessages,5000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[selected?.conversation_id,user?.id]);
  useEffect(()=>{
    if(!initialConversationId||!inbox.length)return;
    const row=inbox.find(x=>x.conversation_id===initialConversationId);
    if(row){setSelected(row);setActiveTab("inbox");onConversationOpened?.();}
  },[initialConversationId,inbox]);
  useEffect(()=>()=>{if(recordTimerRef.current)window.clearTimeout(recordTimerRef.current);if(recorderRef.current&&recorderRef.current.state!=="inactive")recorderRef.current.stop();},[]);

  async function sendMessage(event){
    event.preventDefault();if(!selected||!draft.trim()||busy)return;
    setBusy(true);
    try{
      const {error}=await supabase.from("messages").insert({conversation_id:selected.conversation_id,sender_user_id:user.id,body:draft.trim()});
      if(error)throw error;
      setDraft("");
      const {data,error:loadError}=await supabase.rpc("get_conversation_messages",{p_conversation_id:selected.conversation_id,p_limit:100});
      if(loadError)throw loadError;
      setMessages(data||[]);await refresh();
    }catch(error){setNotice(t("sendMessageError")+(error?.message||"Unknown error"));}
    finally{setBusy(false);}
  }
  async function respondRequest(row,accept){
    if(busy)return;setBusy(true);
    try{
      const {data,error}=await supabase.rpc("respond_contact_request",{p_request_id:row.id,p_accept:accept});
      if(error)throw error;
      setNotice(accept?t("requestAccepted"):t("requestRejected"));await refresh();
      if(accept&&data){const {data:items,error:inboxError}=await supabase.rpc("get_message_inbox");if(inboxError)throw inboxError;const found=(items||[]).find(x=>x.conversation_id===data);setSelected(found||{conversation_id:data,conversation_title:t("newConversation")});setActiveTab("inbox");}
    }catch(error){setNotice(t("contactError")+(error?.message||"Unknown error"));}
    finally{setBusy(false);}
  }
  async function searchDirectory(event){
    event?.preventDefault();const value=directorySearch.trim();
    if(value.length<2){setNotice(t("minTwoChars"));return;}
    if(busy)return;setBusy(true);setNotice("");
    try{
      const {data,error}=await supabase.rpc("search_public_player_directory",{p_search:value,p_position:null,p_nationality:null,p_foot:null,p_min_age:null,p_max_age:null});
      if(error)throw error;
      setDirectory(data||[]);if(!(data||[]).length)setNotice(t("noPublicProfiles"));
    }catch(error){setDirectory([]);setNotice(t("searchError")+(error?.message||"Unknown error"));}
    finally{setBusy(false);}
  }
  async function requestContact(person){
    if(busy||!person?.user_id)return;setBusy(true);
    try{
      const {error}=await supabase.rpc("create_contact_request",{p_recipient_user_id:person.user_id,p_note:"طلب تواصل عبر LIORVEN"});
      if(error)throw error;
      setNotice(t("requestSent"));setDirectory(rows=>rows.filter(x=>x.user_id!==person.user_id));
    }catch(error){setNotice(t("contactError")+(error?.message||"Unknown error"));}
    finally{setBusy(false);}
  }
  async function startRecording(call){
    let stream=null;
    try{
      if(!navigator.mediaDevices?.getUserMedia||typeof window.MediaRecorder==="undefined")throw new Error("Recording is not supported on this device.");
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=["audio/webm","audio/mp4","audio/ogg"].find(type=>window.MediaRecorder.isTypeSupported?.(type));
      const recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
      recorderRef.current=recorder;const chunks=[];
      recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data);};
      recorder.onerror=()=>{stream?.getTracks().forEach(track=>track.stop());setRecording(false);setNotice(t("micError"));};
      recorder.onstop=()=>{setRecordedBlob(chunks.length?new Blob(chunks,{type:recorder.mimeType||"audio/webm"}):null);setRecordingDuration(Math.max(1,Math.ceil((Date.now()-recordStartedAtRef.current)/1000)));stream?.getTracks().forEach(track=>track.stop());setRecording(false);if(recordTimerRef.current)window.clearTimeout(recordTimerRef.current);};
      setRecordingCall(call);setRecordedBlob(null);setRecordingDuration(null);recordStartedAtRef.current=Date.now();recorder.start();setRecording(true);
      recordTimerRef.current=window.setTimeout(()=>{if(recorder.state!=="inactive")recorder.stop();},180000);
      setNotice(t("recordLimit"));
    }catch(error){stream?.getTracks().forEach(track=>track.stop());setRecording(false);setNotice(t("micError"));}
  }
  function stopRecording(){if(recordTimerRef.current)window.clearTimeout(recordTimerRef.current);if(recorderRef.current&&recorderRef.current.state!=="inactive")recorderRef.current.stop();}
  async function sendVoicemail(){
    if(!recordedBlob||!recordingCall||busy||!supabase)return;
    setBusy(true);let uploadedPath=null;
    try{
      const mimeType=(recordedBlob.type||"audio/webm").split(";")[0].toLowerCase();
      const ext=mimeType==="audio/mp4"?"m4a":mimeType==="audio/ogg"?"ogg":mimeType==="audio/mpeg"?"mp3":"webm";
      const path=user.id+"/"+recordingCall.id+"/"+crypto.randomUUID()+"."+ext;
      const upload=await supabase.storage.from("liorven-call-voicemail").upload(path,recordedBlob,{contentType:mimeType,upsert:false});
      if(upload.error)throw new Error(t("voicemailUploadError")+upload.error.message);
      uploadedPath=path;
      const {error}=await supabase.rpc("create_call_voicemail",{p_call_id:recordingCall.id,p_voice_path:path,p_mime_type:mimeType,p_duration_seconds:recordingDuration});
      if(error)throw new Error(t("voicemailSaveError")+error.message);
      uploadedPath=null;
      setRecordedBlob(null);setRecordingCall(null);setRecordingDuration(null);setNotice(t("voicemailSent"));
      await refresh();
    }catch(error){
      if(uploadedPath){try{await supabase.storage.from("liorven-call-voicemail").remove([uploadedPath]);}catch{}}
      setNotice(error?.message||t("voicemailSaveError"));
    }finally{setBusy(false);}
  }
  async function playVoicemail(row){
    if(!supabase||!row?.id||!user?.id||voicemailAudioLoading)return;
    const isParticipant=row.caller_user_id===user.id||row.recipient_user_id===user.id;
    const expectedPrefix=String(row.caller_user_id||"")+"/"+String(row.call_id||"")+"/";
    if(!isParticipant||!row.voice_path||!row.voice_path.startsWith(expectedPrefix)){
      setNotice(t("voicemailAccessDenied"));
      return;
    }
    if(voicemailAudioUrls[row.id])return;
    setVoicemailAudioLoading(row.id);setNotice("");
    try{
      const {data,error}=await supabase.storage.from("liorven-call-voicemail").createSignedUrl(row.voice_path,300);
      if(error||!data?.signedUrl)throw error||new Error(t("voicemailUrlUnavailable"));
      setVoicemailAudioUrls(prev=>({...prev,[row.id]:data.signedUrl}));
    }catch(error){
      setNotice(t("voicemailOpenError")+(error?.message||"Unknown error"));
    }finally{setVoicemailAudioLoading("");}
  }
  async function markVoicemailRead(row){
    if(row.recipient_user_id!==user.id||row.read_at)return;
    try{
      const {error}=await supabase.from("call_voicemails").update({read_at:new Date().toISOString()})
        .eq("id",row.id).eq("recipient_user_id",user.id).is("read_at",null);
      if(error)throw error;
      setVoicemails(prev=>prev.map(item=>item.id===row.id?{...item,read_at:new Date().toISOString()}:item));
    }catch(error){setNotice(t("voicemailReadError")+(error?.message||"Unknown error"));}
  }
  const pending=requests.filter(x=>x.recipient_user_id===user.id&&x.status==="pending");
  const unread=inbox.reduce((sum,row)=>sum+Number(row.unread_messages_count||0),0);
  const incoming=voicemails.filter(x=>x.recipient_user_id===user.id),outgoing=voicemails.filter(x=>x.caller_user_id===user.id);
  return <div className="social-center" dir={direction}>
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · COMMUNICATION</div><h1>{t("title")}</h1><p>{t("description")}</p></div><button type="button" className="btn secondary" onClick={refresh} disabled={loading||busy}>{t("refresh")}</button></div>
    {notice&&<div className="notice" role="status"><div className="notice-icon"><MessageSquare size={18}/></div><div><b>{t("status")}</b><p>{notice}</p></div></div>}
    <div className="social-tabs">
      <button type="button" className={activeTab==="inbox"?"active":""} onClick={()=>setActiveTab("inbox")}><Inbox size={16}/> {t("inbox")} ({unread})</button>
      <button type="button" className={activeTab==="requests"?"active":""} onClick={()=>setActiveTab("requests")}><UsersRound size={16}/> {t("requests")} ({pending.length})</button>
      <button type="button" className={activeTab==="calls"?"active":""} onClick={()=>setActiveTab("calls")}><Phone size={16}/> {t("calls")} ({callHistory.length})</button>
      <button type="button" className={activeTab==="voicemail"?"active":""} onClick={()=>setActiveTab("voicemail")}><Mic size={16}/> {t("voicemail")} ({incoming.filter(x=>!x.read_at).length})</button>
      <button type="button" className={activeTab==="directory"?"active":""} onClick={()=>setActiveTab("directory")}><Users size={16}/> {t("directory")}</button>
    </div>
    {loading?<div className="panel empty-state">{t("loading")}</div>:<>
      {activeTab==="inbox"&&<div className="social-columns">
        <section className="panel"><div className="panel-head"><div><h2>{t("inboxHeading")}</h2><p>{t("inboxDesc")}</p></div></div>
          {inbox.length?inbox.map(row=><button type="button" key={row.conversation_id} className={"social-conversation "+(selected?.conversation_id===row.conversation_id?"chosen":"")} onClick={()=>{setSelected(row);setActiveTab("inbox");}}>
            <b>{row.conversation_title||names[row.last_sender_user_id]||t("convoDefault")}</b><small>{row.last_message_body||t("emptyInbox")}</small><small>{row.last_message_at?new Date(row.last_message_at).toLocaleString(locale):""}</small>{Number(row.unread_messages_count)>0&&<span className="social-unread-count">{row.unread_messages_count}</span>}
          </button>):<div className="empty-state">{t("emptyInbox")}</div>}
        </section>
        <section className="panel"><div className="panel-head"><div><h2>{selected?(selected.conversation_title||t("convoDefault")) :t("openMessage")}</h2><p>{t("privateOnly")}</p></div></div>
          {selected?<><div className="social-message-list">{messages.map(m=><div key={m.message_id} className={"social-message "+(m.sender_user_id===user.id?"mine":"theirs")}>{m.message_body}<small>{new Date(m.message_sent_at).toLocaleString(locale)}{m.sender_user_id===user.id?(m.my_read_at?" · "+t("readStatus"):m.my_delivered_at?" · "+t("deliveredStatus"):" · "+t("sentStatus")):""}</small></div>)}</div><form className="social-compose" onSubmit={sendMessage}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={t("placeholder")} maxLength={4000}/><button type="submit" className="btn primary" disabled={busy||!draft.trim()}><Send size={16}/> {t("send")}</button></form></>:<div className="empty-state">{t("chooseInbox")}</div>}
        </section>
      </div>}
      {activeTab==="requests"&&<section className="panel"><div className="panel-head"><div><h2>{t("requestsHeading")}</h2><p>{t("requestsDesc")}</p></div></div>{pending.length?pending.map(row=><div className="social-request" key={row.id}><div><b>{names[row.sender_user_id]||t("playerFallback")}</b><small>{new Date(row.created_at).toLocaleString(locale)}</small>{row.note&&<p>{row.note}</p>}</div><div className="social-actions"><button type="button" className="btn primary small" disabled={busy} onClick={()=>respondRequest(row,true)}>{t("accept")}</button><button type="button" className="btn secondary small" disabled={busy} onClick={()=>respondRequest(row,false)}>{t("reject")}</button></div></div>):<div className="empty-state">{t("emptyRequests")}</div>}</section>}
      {activeTab==="calls"&&<section className="panel"><div className="panel-head"><div><h2>{t("callsHeading")}</h2><p>{t("callsDesc")}</p></div></div>{callHistory.length?callHistory.map(call=><div className="social-request" key={call.id}><div><b>{call.caller_user_id===user.id?t("outgoingCall"):t("incomingCall")} · {call.media_type==="video"?t("video"):t("audio")}</b><small>{new Date(call.created_at).toLocaleString(locale)} · {({ended:t("ended"),missed:t("missedStatus"),rejected:t("rejectedStatus"),cancelled:t("cancelledStatus"),accepted:t("acceptedStatus"),ringing:t("ringingStatus")})[call.status]||call.status}</small><small>{call.duration_seconds?call.duration_seconds+" "+t("seconds")+" · ":""}{call.billed_minutes?call.billed_minutes+" "+t("minutesDeducted"):""}</small></div></div>):<div className="empty-state">{t("noCallHistory")}</div>}</section>}
      {activeTab==="voicemail"&&<><section className="panel"><div className="panel-head"><div><h2>{t("incomingVoicemail")}</h2><p>{t("voicemailDesc")}</p></div></div>{incoming.length?incoming.map(row=><div className="social-request" key={row.id}><div className="voicemail-person"><div className="social-avatar">{voicemailAvatars[row.id+":caller"]?<img src={voicemailAvatars[row.id+":caller"]} alt=""/>:(row.caller_name||"؟").trim().slice(0,1)}</div><div><b>{row.caller_name||t("playerFallback")}</b><small>{new Date(row.created_at).toLocaleString(locale)} · {row.read_at?t("listened"):t("new")} · {row.duration_seconds?row.duration_seconds+" "+t("seconds"):t("voiceMessage")}</small></div></div>{voicemailAudioUrls[row.id]?<audio className="social-voicemail-player" controls preload="none" src={voicemailAudioUrls[row.id]} onPlay={()=>markVoicemailRead(row)} onError={()=>{setVoicemailAudioUrls(prev=>{const next={...prev};delete next[row.id];return next;});setNotice(t("voicemailExpired"));}} aria-label={t("listen")+" · "+(row.caller_name||t("playerFallback"))}/>:<button type="button" className="btn secondary small" disabled={!!voicemailAudioLoading} onClick={()=>playVoicemail(row)}><Play size={15}/> {voicemailAudioLoading===row.id?t("voicemailPreparing"):t("listen")}</button>}</div>):<div className="empty-state">{t("noIncomingVoicemail")}</div>}</section>
        <section className="panel"><div className="panel-head"><div><h2>{t("missedCallsHeading")}</h2><p>{t("missedCallsDesc")}</p></div></div>{missedCalls.length?missedCalls.map(call=><div className="social-request" key={call.id}><div><b>{t("noReply")} {names[call.callee_user_id]||t("accountOwner")}</b><small>{new Date(call.created_at).toLocaleString(locale)}</small></div><div className="social-actions">{recording&&recordingCall?.id===call.id?<button type="button" className="btn secondary small" onClick={stopRecording}><Square size={14}/> {t("stop")}</button>:<button type="button" className="btn secondary small" disabled={recording||busy} onClick={()=>startRecording(call)}><Mic size={14}/> {t("record")}</button>}{recordedBlob&&recordingCall?.id===call.id&&<button type="button" className="btn primary small" disabled={busy} onClick={sendVoicemail}>{t("sendVoice")}</button>}</div></div>):<div className="empty-state">{t("noEligibleMissed")}</div>}</section>
        {outgoing.length>0&&<section className="panel"><div className="panel-head"><div><h2>{t("sentVoicemailHeading")}</h2></div></div>{outgoing.map(row=><div className="social-request" key={row.id}><div className="voicemail-person"><div className="social-avatar">{voicemailAvatars[row.id+":recipient"]?<img src={voicemailAvatars[row.id+":recipient"]} alt=""/>:(row.recipient_name||"؟").trim().slice(0,1)}</div><div><b>{row.recipient_name||t("recipient")}</b><small>{new Date(row.created_at).toLocaleString(locale)}</small></div></div>{voicemailAudioUrls[row.id]?<audio className="social-voicemail-player" controls preload="none" src={voicemailAudioUrls[row.id]} onPlay={()=>markVoicemailRead(row)} aria-label={t("listen")+" · "+(row.caller_name||t("playerFallback"))}/>:<button type="button" className="btn secondary small" disabled={!!voicemailAudioLoading} onClick={()=>playVoicemail(row)}><Play size={15}/> {voicemailAudioLoading===row.id?t("voicemailPreparing"):t("listen")}</button>}</div>)}</section>}
      </>}
      {activeTab==="directory"&&<section className="panel"><div className="panel-head"><div><h2>{t("directoryHeading")}</h2><p>{t("directoryDesc")}</p></div></div><form className="social-search" onSubmit={searchDirectory}><input value={directorySearch} onChange={e=>setDirectorySearch(e.target.value)} placeholder={t("queryPlaceholder")} minLength={2}/><button type="submit" className="btn secondary" disabled={busy}><Search size={15}/> {t("search")}</button></form><div className="social-profile-grid">{directory.map(person=><article className="social-profile-card" key={person.user_id}><div className="social-avatar">{(person.display_name||"؟").trim().slice(0,1)}</div><b>{person.display_name||t("playerFallback")}</b><small>{person.primary_position||t("positionUnknown")} · {person.age===null?t("ageUnknown"):person.age+" "+t("years")}</small><small>{person.nationality||t("nationalityUnknown")} · {person.dominant_foot||t("footUnknown")}</small><p>{person.profile_summary||""}</p><button type="button" className="btn primary small" disabled={busy} onClick={()=>requestContact(person)}>{t("sendRequest")}</button></article>)}</div></section>}
    </>}
    <div className="social-security-note">{t("noPhoneNote")}</div>
  </div>;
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

  async function refresh() {
    if (!supabase || !user?.id) { setLoading(false); setNotice("يلزم تسجيل الدخول وربط Supabase لتشغيل الرسائل الفعلية."); return; }
    setLoading(true); setNotice("");
    const [req, conv, calls, voice] = await Promise.all([
      supabase.from("social_contact_requests").select("id,sender_user_id,recipient_user_id,note,status,created_at,responded_at").or(`sender_user_id.eq.${user.id},recipient_user_id.eq.${user.id}`).order("created_at",{ascending:false}).limit(100),
      supabase.from("social_conversations").select("id,participant_one,participant_two,last_message_at,created_at").or(`participant_one.eq.${user.id},participant_two.eq.${user.id}`).order("last_message_at",{ascending:false,nullsFirst:false}).limit(100),
      supabase.from("social_voice_calls").select("id,conversation_id,caller_user_id,callee_user_id,status,started_at,ended_at").or(`caller_user_id.eq.${user.id},callee_user_id.eq.${user.id}`).order("started_at",{ascending:false}).limit(100),
      supabase.from("social_voicemails").select("id,call_id,conversation_id,caller_user_id,recipient_user_id,voice_path,duration_seconds,created_at,read_at").eq("recipient_user_id",user.id).order("created_at",{ascending:false}).limit(100)
    ]);
    const err = [req,conv,calls,voice].find(x=>x.error);
    if (err) setNotice("تعذر تحميل مركز التواصل. تأكد من تطبيق migrations 048–050: " + err.error.message);
    setRequests(req.data||[]); setConversations(conv.data||[]); setMissedCalls((calls.data||[]).filter(c=>c.status==="missed")); setVoicemails(voice.data||[]);
    const [profiles, favoriteProfiles] = await Promise.all([
      isPlatformOwner
        ? supabase.rpc("get_platform_owner_social_directory",{p_search:search.trim()||null,p_reason:"مراجعة دليل الحسابات والتواصل الإداري"})
        : supabase.rpc("get_public_social_profiles",{p_search:search.trim()||null}),
      supabase.rpc("get_my_social_favorites")
    ]);
    if(profiles.error) setNotice("تعذر تحميل دليل الحسابات: "+profiles.error.message);
    if(favoriteProfiles.error) setNotice("تعذر تحميل المفضلين. تأكد من تطبيق Migration 053: "+favoriteProfiles.error.message);
    setDirectory(profiles.data||[]); setFavorites(favoriteProfiles.data||[]);
    if (isPlatformOwner) { const moderation = await supabase.rpc("get_pending_social_comment_reports"); if (moderation.error) setNotice("تعذر تحميل مراجعة التعليقات: "+moderation.error.message); setModerationReports(moderation.data||[]); const suspended=await supabase.rpc("get_permanently_suspended_social_accounts"); if(suspended.error) setNotice("تعذر تحميل الحسابات الموقوفة نهائيًا: "+suspended.error.message); setPermanentSuspensions(suspended.data||[]); }
    setLoading(false);
  }
  useEffect(()=>{ refresh(); },[user?.id]);
  useEffect(()=>{ if(!selected){setMessages([]);return;} let alive=true; (async()=>{
    const {data,error}=await supabase.from("social_messages").select("id,conversation_id,sender_user_id,message_type,body,voice_path,created_at,read_at").eq("conversation_id",selected.id).order("created_at",{ascending:true}).limit(300);
    if(!alive)return; if(error)setNotice("تعذر تحميل المحادثة: "+error.message); else setMessages(data||[]);
    const unread=(data||[]).filter(m=>m.sender_user_id!==user.id&&!m.read_at).map(m=>m.id);
    if(unread.length) await supabase.rpc("mark_social_messages_read",{p_message_ids:unread});
  })(); return ()=>{alive=false;}; },[selected?.id,user?.id]);

  async function acceptRequest(row) { setBusy(true); const {error}=await supabase.rpc("accept_social_contact_request",{p_request_id:row.id}); setBusy(false); if(error)setNotice("تعذر قبول الطلب: "+error.message); else {setNotice("تم قبول طلب التواصل وفتح المحادثة."); await refresh();} }
  async function rejectRequest(row) { setBusy(true); const {error}=await supabase.from("social_contact_requests").update({status:"rejected",responded_at:new Date().toISOString()}).eq("id",row.id).eq("recipient_user_id",user.id); setBusy(false); setNotice(error?error.message:"تم رفض الطلب."); await refresh(); }
  async function sendRequest(person) { setBusy(true); const {error}=await supabase.from("social_contact_requests").insert({sender_user_id:user.id,recipient_user_id:person.user_id,note:"طلب تواصل عبر LIORVEN"}); setBusy(false); setNotice(error?"تعذر إرسال الدعوة: "+error.message:"تم إرسال طلب التواصل، ولن تفتح المحادثة قبل قبول الطرف الآخر."); await refresh(); }
  async function toggleFavorite(person) {
    const isFavorite=favorites.some(f=>f.user_id===person.user_id);
    setBusy(true);
    const result=isFavorite
      ? await supabase.from("social_favorites").delete().eq("user_id",user.id).eq("favorite_user_id",person.user_id)
      : await supabase.from("social_favorites").insert({user_id:user.id,favorite_user_id:person.user_id});
    setBusy(false);
    if(result.error){setNotice("تعذر تحديث المفضلين. تأكد من تطبيق Migration 053 وأن الحساب مؤهل: "+result.error.message);return;}
    setNotice(isFavorite?"تمت إزالة الحساب من المفضلين.":"تمت إضافة الحساب إلى مفضلينك.");
    const {data}=await supabase.rpc("get_my_social_favorites"); if(!data) {setNotice("تم التحديث، لكن تعذر إعادة تحميل القائمة.");return;} setFavorites(data);
  }
  function viewProfile(person){setSelectedProfile(person);setActiveTab("directory");}
  function switchProfileRole(person){const other=[...directory,...favorites].find(p=>p.user_id===person.user_id&&p.account_type!==person.account_type);if(other)setSelectedProfile(other);}
  async function openProfileConversation(person){
    const conversation=conversations.find(c=>(c.participant_one===user.id&&c.participant_two===person.user_id)||(c.participant_two===user.id&&c.participant_one===person.user_id));
    if(conversation){await openConversation(conversation);return;}
    const existing=requests.some(r=>r.sender_user_id===user.id&&r.recipient_user_id===person.user_id&&r.status==="pending");
    if(!existing) await sendRequest(person); else setNotice("طلب التواصل ما زال بانتظار موافقة الطرف الآخر.");
  }
  async function sendMessage(e) { e.preventDefault(); if(!selected||!draft.trim())return; setBusy(true); const {error}=await supabase.from("social_messages").insert({conversation_id:selected.id,sender_user_id:user.id,message_type:"text",body:draft.trim()}); setBusy(false); if(error){setNotice("تعذر إرسال الرسالة: "+error.message);return;} setDraft(""); const {data}=await supabase.from("social_messages").select("id,conversation_id,sender_user_id,message_type,body,voice_path,created_at,read_at").eq("conversation_id",selected.id).order("created_at",{ascending:true}).limit(300); setMessages(data||[]); }
  async function startRecording() {
    try { const stream=await navigator.mediaDevices.getUserMedia({audio:true}); const mr=new MediaRecorder(stream); const chunks=[]; mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}; mr.onstop=()=>{setRecordedBlob(new Blob(chunks,{type:mr.mimeType||"audio/webm"}));stream.getTracks().forEach(t=>t.stop());}; mr.start(); setRecorder(mr); setRecording(true); setNotice("جارٍ تسجيل رسالة البريد الصوتي. اضغط إيقاف عند الانتهاء."); }
    catch(e){setNotice("تعذر الوصول إلى الميكروفون. راجع إذن الميكروفون واتصال HTTPS.");}
  }
  function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();setRecording(false);}
  async function sendVoicemail(call) {
    if(!recordedBlob)return; setBusy(true);
    const ext=recordedBlob.type.includes("mp4")?"m4a":"webm"; const id=crypto.randomUUID(); const path=`${user.id}/${call.conversation_id}/voicemail/${id}.${ext}`;
    const up=await supabase.storage.from("liorven-social-voice").upload(path,recordedBlob,{contentType:recordedBlob.type,upsert:false});
    if(up.error){setBusy(false);setNotice("تعذر رفع الرسالة الصوتية: "+up.error.message);return;}
    const ins=await supabase.from("social_voicemails").insert({id,call_id:call.id,conversation_id:call.conversation_id,caller_user_id:user.id,recipient_user_id:call.callee_user_id,voice_path:path,duration_seconds:null});
    setBusy(false); if(ins.error){await supabase.storage.from("liorven-social-voice").remove([path]);setNotice("تعذر حفظ البريد الصوتي: "+ins.error.message);return;}
    setRecordedBlob(null);setNotice("تم إرسال البريد الصوتي إلى صاحب الاتصال.");await refresh();
  }
  async function playVoicemail(item){const {data,error}=await supabase.storage.from("liorven-social-voice").createSignedUrl(item.voice_path,60);if(error){setNotice(error.message);return;} const audio=new Audio(data.signedUrl); await audio.play(); if(!item.read_at){await supabase.from("social_voicemails").update({read_at:new Date().toISOString()}).eq("id",item.id).eq("recipient_user_id",user.id);await refresh();}}
  async function reinstateSocialAccount(account) {
    const reason=(window.prompt(`سبب الموافقة على إعادة صفحة ${account.display_name||"الحساب"}:`, "موافقة المدير بعد مراجعة الحالة")||"").trim(); if(reason.length<5)return;
    setBusy(true); const {error}=await supabase.rpc("reinstate_social_account",{p_user_id:account.user_id,p_reason:reason}); setBusy(false);
    if(error)setNotice("تعذر إعادة تفعيل الصفحة: "+error.message); else setNotice("تمت إعادة تفعيل الصفحة بموافقة المدير وتسجيل القرار."); await refresh();
  }
  async function reviewCommentReport(report, decision) {
    const reason = decision === "violation" ? (window.prompt("سبب اعتماد المخالفة:", "تعليق غير لائق أو يتضمن إساءة") || "").trim() : null;
    if (decision === "violation" && reason.length < 3) return;
    setBusy(true); const {data,error}=await supabase.rpc("review_social_comment_report",{p_report_id:report.report_id,p_decision:decision,p_reason:reason}); setBusy(false);
    if(error){setNotice("تعذر تنفيذ المراجعة: "+error.message);return;}
    if(decision === "violation"){const result=data?.[0];setNotice(result?.permanently_suspended?"تم اعتماد المخالفة الرابعة: إيقاف نهائي، ولا تعود الصفحة إلا بموافقة المدير.":`تم اعتماد المخالفة رقم ${result?.strike_count||""}. تم تطبيق مدة الإيقاف المقررة.`);} else setNotice("تم رفض البلاغ دون تسجيل مخالفة على الحساب.");
    await refresh();
  }
  async function openConversation(c){setSelected(c);setActiveTab("inbox");}
  const pendingIn=requests.filter(r=>r.recipient_user_id===user.id&&r.status==="pending");
  const labelFor=(id)=>directory.find(p=>p.user_id===id)?.display_name||`حساب ${String(id).slice(0,8)}`;
  const unreadVoice=voicemails.filter(v=>!v.read_at).length;
  return <div className="social-center" dir="rtl">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · SOCIAL</div><h1>التواصل والرسائل</h1><p>{isPlatformOwner?"مساحة المالك للتواصل مع الحسابات المؤهلة ومتابعة الطلبات والبريد الصوتي.":"رسائلك وطلبات التواصل والبريد الصوتي في مكان واحد."}</p></div><button className="btn secondary" onClick={refresh}>تحديث</button></div>
    {notice&&<div className="notice" role="status"><div className="notice-icon"><MessageSquare size={18}/></div><div><b>حالة التواصل</b><p>{notice}</p></div></div>}
    <div className="social-tabs"><button className={activeTab==="inbox"?"active":""} onClick={()=>setActiveTab("inbox")}><Inbox size={16}/> الرسائل الواردة</button><button className={activeTab==="requests"?"active":""} onClick={()=>setActiveTab("requests")}><UsersRound size={16}/> طلبات التواصل ({pendingIn.length})</button><button className={activeTab==="voicemail"?"active":""} onClick={()=>setActiveTab("voicemail")}><Mic size={16}/> البريد الصوتي ({unreadVoice})</button><button className={activeTab==="directory"?"active":""} onClick={()=>setActiveTab("directory")}><Users size={16}/> دليل الحسابات</button>{!isPlatformOwner&&<button className={activeTab==="profile"?"active":""} onClick={()=>setActiveTab("profile")}>ملفي الشخصي</button>}<button className={activeTab==="favorites"?"active":""} onClick={()=>setActiveTab("favorites")}><Star size={16}/> المفضلون ({favorites.length})</button>{isPlatformOwner&&<button className={activeTab==="moderation"?"active":""} onClick={()=>setActiveTab("moderation")}>مراجعة التعليقات ({moderationReports.length})</button>}</div>
    {loading?<div className="panel empty-state">جارٍ تحميل التواصل...</div>:<>
      {activeTab==="inbox"&&<div className="social-columns"><section className="panel"><div className="panel-head"><div><h2>المحادثات</h2><p>تظهر الرسائل بعد قبول طلب التواصل.</p></div></div>{conversations.length?conversations.map(c=>{const other=c.participant_one===user.id?c.participant_two:c.participant_one;return <button className={`social-conversation ${selected?.id===c.id?"chosen":""}`} key={c.id} onClick={()=>openConversation(c)}><b>{labelFor(other)}</b><small>{c.last_message_at?new Date(c.last_message_at).toLocaleString("ar-EG"):"محادثة جديدة"}</small></button>}):<div className="empty-state">لا توجد محادثات حتى الآن.</div>}</section><section className="panel"><div className="panel-head"><div><h2>{selected?`محادثة مع ${labelFor(selected.participant_one===user.id?selected.participant_two:selected.participant_one)}`:"افتح محادثة"}</h2><p>لا تظهر بيانات الهاتف أو واتساب داخل المحادثة.</p></div></div>{selected?<><div className="social-message-list">{messages.map(m=><div key={m.id} className={`social-message ${m.sender_user_id===user.id?"mine":"theirs"}`}>{m.message_type==="text"?m.body:"رسالة صوتية"}<small>{new Date(m.created_at).toLocaleString("ar-EG")}</small></div>)}</div><form className="social-compose" onSubmit={sendMessage}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="اكتب رسالتك..." maxLength={4000}/><button className="btn primary" disabled={busy||!draft.trim()}><Send size={16}/> إرسال</button></form></>:<div className="empty-state">اختر محادثة من القائمة لعرض الرسائل.</div>}</section></div>}
      {activeTab==="requests"&&<div className="panel"><div className="panel-head"><div><h2>طلبات التواصل الواردة</h2><p>قبول الطلب ينشئ محادثة؛ الرفض لا يفتح التواصل.</p></div></div>{pendingIn.length?pendingIn.map(r=><div className="social-request" key={r.id}><div><b>{labelFor(r.sender_user_id)}</b><small>{new Date(r.created_at).toLocaleString("ar-EG")}</small>{r.note&&<p>{r.note}</p>}</div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>acceptRequest(r)}>قبول</button><button className="btn secondary small" disabled={busy} onClick={()=>rejectRequest(r)}>رفض</button></div></div>):<div className="empty-state">لا توجد طلبات واردة معلقة.</div>}</div>}
      {activeTab==="voicemail"&&<><div className="panel"><div className="panel-head"><div><h2>البريد الصوتي الوارد</h2><p>رسائل منفصلة يرسلها المتصل بعد عدم الرد على المكالمة.</p></div></div>{voicemails.length?voicemails.map(v=><div className="social-request" key={v.id}><div><b>{labelFor(v.caller_user_id)}</b><small>{new Date(v.created_at).toLocaleString("ar-EG")} · {v.read_at?"تم الاستماع":"جديدة"}</small></div><button className="btn secondary small" onClick={()=>playVoicemail(v)}><Play size={15}/> استماع</button></div>):<div className="empty-state">لا توجد رسائل صوتية واردة.</div>}</div><div className="panel"><div className="panel-head"><div><h2>اتصالات فائتة</h2><p>إذا لم يرد الطرف الآخر، يمكنك ترك رسالة صوتية منفصلة.</p></div></div>{missedCalls.filter(c=>c.caller_user_id===user.id).map(c=><div className="social-request" key={c.id}><div><b>لم يرد {labelFor(c.callee_user_id)}</b><small>{new Date(c.started_at).toLocaleString("ar-EG")}</small></div><div className="social-actions">{recording?<button className="btn secondary small" onClick={stopRecording}><Square size={14}/> إيقاف التسجيل</button>:<button className="btn secondary small" onClick={startRecording}><Mic size={14}/> تسجيل رسالة</button>}{recordedBlob&&<button className="btn primary small" disabled={busy} onClick={()=>sendVoicemail(c)}>إرسال البريد الصوتي</button>}</div></div>)}</div></>}
      {activeTab==="moderation"&&isPlatformOwner&&<div className="panel"><div className="panel-head"><div><h2>مراجعة التعليقات والبلاغات</h2><p>لا تُطبق عقوبة تلقائيًا من البلاغ وحده. راجع التعليق ثم اعتمد المخالفة أو ارفض البلاغ.</p></div></div>{moderationReports.length?moderationReports.map(r=><div className="social-request" key={r.report_id}><div><b>{r.author_name||"حساب لاعب/مدرب"}</b><small>عدد المخالفات السابقة: {r.prior_strikes} · {new Date(r.reported_at).toLocaleString("ar-EG")}</small><p>{r.comment_body}</p><small>سبب البلاغ: {r.report_reason}</small></div><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>reviewCommentReport(r,"violation")}>اعتماد مخالفة</button><button className="btn secondary small" disabled={busy} onClick={()=>reviewCommentReport(r,"dismiss")}>رفض البلاغ</button></div></div>):<div className="empty-state">لا توجد بلاغات معلقة للمراجعة.</div>}<div className="panel-head"><div><h2>الإيقاف النهائي وطلبات إعادة التفعيل</h2><p>لا تعود الصفحة الموقوفة نهائيًا إلا بقرار صريح من مالك المنصة.</p></div></div>{permanentSuspensions.length?permanentSuspensions.map(a=><div className="social-request" key={a.user_id}><div><b>{a.display_name||"حساب موقوف"}</b><small>المخالفات: {a.strike_count} · {a.last_reason||"لا يوجد سبب مسجل"}</small></div><button className="btn primary small" disabled={busy} onClick={()=>reinstateSocialAccount(a)}>الموافقة على إعادة الصفحة</button></div>):<div className="empty-state">لا توجد صفحات موقوفة نهائيًا حاليًا.</div>}</div>}
      {activeTab==="directory"&&<div className="panel"><div className="panel-head"><div><h2>البحث عن لاعب أو مدرب</h2><p>{isPlatformOwner?"دليل الحسابات المؤهلة للعرض الإداري المسجل.":"ابحث عن الحسابات العامة المؤهلة، وافتح الصفحة أو أضفها للمفضلين."}</p></div></div><div className="social-search"><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&refresh()} placeholder="ابحث بالاسم أو التخصص..."/><button className="btn secondary" onClick={refresh}><Search size={15}/> بحث</button></div><div className="social-profile-grid">{directory.filter(p=>p.user_id!==user.id).map(p=>{const exists=requests.some(r=>r.sender_user_id===user.id&&r.recipient_user_id===p.user_id&&["pending","accepted"].includes(r.status));const fav=favorites.some(f=>f.user_id===p.user_id);return <article className="social-profile-card" key={`${p.user_id}:${p.account_type}`}><button className="social-avatar" onClick={()=>viewProfile(p)} aria-label={`عرض صفحة ${p.display_name}`}>{(p.display_name||"؟").trim().slice(0,1)}</button><button className="social-profile-name" onClick={()=>viewProfile(p)}>{p.display_name}</button><small>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[p.account_type]||p.account_type)}{p.sport_name?` · ${p.sport_name}`:""}</small><div className="social-actions"><button className="btn secondary small" onClick={()=>viewProfile(p)}>عرض الصفحة</button><button className="btn secondary small" disabled={busy} onClick={()=>toggleFavorite(p)} title={fav?"إزالة من المفضلين":"إضافة للمفضلين"}><Star size={14} fill={fav?"currentColor":"none"}/></button></div><button className="btn primary small" disabled={busy||exists} onClick={()=>sendRequest(p)}>{exists?"طلب التواصل قائم":"طلب تواصل"}</button></article>})}</div>{selectedProfile&&<div className="social-profile-detail"><div className="social-profile-detail-head"><div className="social-avatar large">{(selectedProfile.display_name||"؟").trim().slice(0,1)}</div><div><h3>{selectedProfile.display_name}</h3><p>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[selectedProfile.account_type]||selectedProfile.account_type)}{selectedProfile.sport_name?` · ${selectedProfile.sport_name}`:""}</p></div><button className="btn secondary small" onClick={()=>setSelectedProfile(null)}>رجوع</button></div><p>{selectedProfile.profile_summary||"لا توجد نبذة مهنية مسجلة."}</p><div className="social-actions"><button className="btn primary small" disabled={busy} onClick={()=>openProfileConversation(selectedProfile)}><MessageCircle size={14}/> رسالة / طلب تواصل</button>{!isPlatformOwner&&<button className="btn secondary small" disabled={busy} onClick={()=>toggleFavorite(selectedProfile)}><Star size={14}/> {favorites.some(f=>f.user_id===selectedProfile.user_id)?"إزالة من المفضلين":"إضافة للمفضلين"}</button>}</div>{[...directory,...favorites].some(p=>p.user_id===selectedProfile.user_id&&p.account_type!==selectedProfile.account_type)&&<button className="btn secondary small" onClick={()=>switchProfileRole(selectedProfile)}>الانتقال إلى صفحة {([...directory,...favorites].find(p=>p.user_id===selectedProfile.user_id&&p.account_type!==selectedProfile.account_type)?.account_type)==="player"?"اللاعب":"المدرب"}</button>}<small>عرض الصفحة لا يرسل رسالة ولا ينشئ اتصالًا. التواصل الخاص يتطلب قبول الطلب.</small></div>}</div>}
      {activeTab==="profile"&&!isPlatformOwner&&<MySocialProfileSettings user={user} onOpenCommunication={()=>setSection("social")}/>}
      {activeTab==="favorites"&&<div className="panel"><div className="panel-head"><div><h2>حساباتي المفضلة</h2><p>قائمة خاصة بك. اضغط الصورة لعرض الصفحة دون إرسال رسالة.</p></div></div>{favorites.length?<div className="social-profile-grid">{favorites.map(p=><article className="social-profile-card" key={`${p.user_id}:${p.account_type}`}><button className="social-avatar" onClick={()=>viewProfile(p)} aria-label={`عرض صفحة ${p.display_name}`}>{(p.display_name||"؟").trim().slice(0,1)}</button><button className="social-profile-name" onClick={()=>viewProfile(p)}>{p.display_name}</button><small>{({player:"لاعب",coach:"مدرب",photographer:"مصور"}[p.account_type]||p.account_type)}{p.sport_name?` · ${p.sport_name}`:""}</small><div className="social-actions"><button className="btn secondary small" onClick={()=>viewProfile(p)}>عرض الصفحة</button><button className="btn secondary small" onClick={()=>toggleFavorite(p)} disabled={busy}><Star size={14} fill="currentColor"/> إزالة</button></div><button className="btn primary small" disabled={busy} onClick={()=>openProfileConversation(p)}><MessageCircle size={14}/> رسالة / طلب تواصل</button></article>)}</div>:<div className="empty-state">لم تضف أي حساب للمفضلين بعد. ابحث في دليل الحسابات واضغط النجمة.</div>}</div>}
    </>}
    <div className="social-security-note">وصول المالك إلى ملخصات الملفات الخاصة المؤهلة يسجل خادميًا. لا يشمل ذلك بيانات التواصل الخاصة أو الصور والفيديوهات الخاصة. القاصرون لا يظهرون دون موافقة ولي الأمر المطلوبة، وقبول دعوة التواصل يظل بيد صاحب الحساب.</div>
  </div>;
}

const SECURITY_TEXT = {"ar":{"eyebrow":"حماية الحساب","title":"الأمان والجلسات","description":"إدارة المصادقة متعددة العوامل والتحكم في الجلسات المرتبطة بحسابك.","connected":"اتصال Supabase مضبوط","offline":"غير متصل","noticeTitle":"رسالة الأمان","mfa":"المصادقة متعددة العوامل (MFA)","mfaDesc":"استخدم تطبيق مصادقة لإنشاء رمز مؤقت عند تسجيل الدخول.","account":"الحساب","unknown":"غير معروف","currentLevel":"مستوى الجلسة الحالي","unavailable":"غير متاح","requiredLevel":"مستوى الجلسة المطلوب","unspecified":"غير محدد","loading":"جارٍ تحميل عوامل المصادقة...","authApp":"تطبيق مصادقة","verified":"عامل موثّق","testCode":"اختبار الرمز","cancel":"إلغاء","noMfa":"لا يوجد عامل MFA موثّق لهذا الحساب حتى الآن.","deviceName":"اسم الجهاز أو تطبيق المصادقة","phoneExample":"مثال: هاتفي","working":"جارٍ التنفيذ...","setup":"إعداد المصادقة الثنائية","finishSetup":"إكمال إعداد المصادقة","qrAlt":"رمز QR لإعداد المصادقة","qrHelp":"إذا لم يعمل رمز QR، استخدم المفتاح السري في تطبيق المصادقة مع الاحتفاظ به في مكان آمن.","verificationCode":"رمز التحقق","confirmEnable":"تأكيد وتفعيل","cancelSetup":"إلغاء الإعداد","currentCode":"رمز المصادقة الحالي","verify":"تحقق","sessions":"الجلسات والأجهزة","sessionsDesc":"يمكنك إنهاء الجلسات الأخرى التي تستخدم حسابك.","currentSession":"الجلسة الحالية","thisDevice":"هذا الجهاز · الحساب:","active":"نشطة","signOutOthers":"تسجيل الخروج من الأجهزة الأخرى","sessionLimit":"لا تعرض واجهة Supabase Auth هنا قائمة كاملة بأسماء الأجهزة أو عناوين IP؛ هذه الوظيفة تنهي الجلسات الأخرى ولا تمثل سجل أجهزة تفصيليًا.","notes":"ملاحظات مهمة","optional":"إضافة MFA هنا اختيارية حاليًا وليست مفروضة على جميع المستخدمين.","serverPolicy":"فرض MFA على الأدوار الحساسة يحتاج سياسة Auth خادمية واختبارًا على المشروع الفعلي.","secretSafety":"لا تحفظ رمز QR أو المفتاح السري في سجلات أو ملفات عامة، ولا تشاركه مع أي شخص.","serverPermissions":"لا يمكن اعتبار إخفاء عناصر الواجهة بديلًا عن التحقق من الصلاحيات على الخادم.","confirmRemove":"هل تريد إلغاء عامل المصادقة هذا؟ ستقل حماية الحساب بعد الإلغاء.","confirmSignout":"سيتم إنهاء الجلسات الأخرى لهذا الحساب، مع إبقاء هذه الجلسة. هل تريد المتابعة؟","supabaseNeeded":"مركز الأمان يحتاج اتصال Supabase فعليًا.","scanQr":"امسح رمز QR باستخدام تطبيق مصادقة، ثم أدخل الرمز المكوّن من 6 أرقام.","enrolled":"تم تفعيل عامل المصادقة لهذا الحساب.","enterCurrent":"أدخل رمز المصادقة الحالي لإكمال التحقق.","success":"تم التحقق بنجاح.","removed":"تم إلغاء عامل المصادقة.","signoutRequested":"تم إرسال طلب إنهاء الجلسات الأخرى.","factorPhone":"هاتف المستخدم","authenticator":"LIORVEN Authenticator"},"en":{"eyebrow":"Account protection","title":"Security and sessions","description":"Manage multi-factor authentication and sessions linked to your account.","connected":"Supabase connected","offline":"Offline","noticeTitle":"Security notice","mfa":"Multi-factor authentication (MFA)","mfaDesc":"Use an authenticator app to generate a temporary sign-in code.","account":"Account","unknown":"Unknown","currentLevel":"Current session level","unavailable":"Unavailable","requiredLevel":"Required session level","unspecified":"Not specified","loading":"Loading authentication factors...","authApp":"Authenticator app","verified":"Verified factor","testCode":"Test code","cancel":"Remove","noMfa":"No verified MFA factor is set up for this account yet.","deviceName":"Device or authenticator name","phoneExample":"Example: My phone","working":"Working...","setup":"Set up two-factor authentication","finishSetup":"Complete authenticator setup","qrAlt":"Authenticator setup QR code","qrHelp":"If the QR code does not work, enter the secret key in your authenticator app and keep it somewhere safe.","verificationCode":"Verification code","confirmEnable":"Confirm and enable","cancelSetup":"Cancel setup","currentCode":"Current authenticator code","verify":"Verify","sessions":"Sessions and devices","sessionsDesc":"You can end other sessions using your account.","currentSession":"Current session","thisDevice":"This device · Account:","active":"Active","signOutOthers":"Sign out other devices","sessionLimit":"Supabase Auth does not expose a complete list of device names or IP addresses here. This action ends other sessions; it is not a detailed device log.","notes":"Important notes","optional":"MFA setup here is currently optional and is not required for all users.","serverPolicy":"Requiring MFA for sensitive roles needs a server-side Auth policy and testing on the live project.","secretSafety":"Do not store QR codes or secret keys in logs or public files, and never share them.","serverPermissions":"Hiding interface elements is not a substitute for server-side permission checks.","confirmRemove":"Remove this authentication factor? Account protection will be reduced.","confirmSignout":"Other sessions for this account will end, while this session remains active. Continue?","supabaseNeeded":"The security center requires an active Supabase connection.","scanQr":"Scan the QR code with an authenticator app, then enter the 6-digit code.","enrolled":"The authentication factor has been enabled for this account.","enterCurrent":"Enter the current authentication code to complete verification.","success":"Verification successful.","removed":"Authentication factor removed.","signoutRequested":"A request to end other sessions was sent.","factorPhone":"User phone","authenticator":"LIORVEN Authenticator"},"fr":{"eyebrow":"Protection du compte","title":"Sécurité et sessions","description":"Gérez l’authentification multifacteur et les sessions liées à votre compte.","connected":"Supabase connecté","offline":"Hors ligne","noticeTitle":"Avis de sécurité","mfa":"Authentification multifacteur (MFA)","mfaDesc":"Utilisez une application d’authentification pour générer un code temporaire.","account":"Compte","unknown":"Inconnu","currentLevel":"Niveau actuel de session","unavailable":"Indisponible","requiredLevel":"Niveau de session requis","unspecified":"Non précisé","loading":"Chargement des facteurs d’authentification...","authApp":"Application d’authentification","verified":"Facteur vérifié","testCode":"Tester le code","cancel":"Supprimer","noMfa":"Aucun facteur MFA vérifié n’est encore configuré.","deviceName":"Nom de l’appareil ou de l’application","phoneExample":"Exemple : Mon téléphone","working":"En cours...","setup":"Configurer l’authentification à deux facteurs","finishSetup":"Terminer la configuration","qrAlt":"Code QR de configuration","qrHelp":"Si le code QR ne fonctionne pas, saisissez la clé secrète dans votre application et conservez-la en lieu sûr.","verificationCode":"Code de vérification","confirmEnable":"Confirmer et activer","cancelSetup":"Annuler la configuration","currentCode":"Code d’authentification actuel","verify":"Vérifier","sessions":"Sessions et appareils","sessionsDesc":"Vous pouvez mettre fin aux autres sessions de votre compte.","currentSession":"Session actuelle","thisDevice":"Cet appareil · Compte :","active":"Active","signOutOthers":"Déconnecter les autres appareils","sessionLimit":"Supabase Auth ne fournit pas ici la liste complète des appareils ni des adresses IP. Cette action termine les autres sessions sans créer un journal détaillé des appareils.","notes":"Remarques importantes","optional":"La configuration MFA est facultative et n’est pas imposée à tous les utilisateurs.","serverPolicy":"Imposer la MFA aux rôles sensibles nécessite une politique Auth côté serveur et des tests sur le projet réel.","secretSafety":"Ne stockez pas les codes QR ou clés secrètes dans des journaux ou fichiers publics et ne les partagez jamais.","serverPermissions":"Masquer des éléments de l’interface ne remplace pas les contrôles d’accès côté serveur.","confirmRemove":"Supprimer ce facteur d’authentification ? La protection du compte diminuera.","confirmSignout":"Les autres sessions seront terminées, mais celle-ci restera active. Continuer ?","supabaseNeeded":"Le centre de sécurité nécessite une connexion Supabase active.","scanQr":"Scannez le code QR avec une application d’authentification, puis saisissez le code à 6 chiffres.","enrolled":"Le facteur d’authentification a été activé pour ce compte.","enterCurrent":"Saisissez le code actuel pour terminer la vérification.","success":"Vérification réussie.","removed":"Facteur d’authentification supprimé.","signoutRequested":"La demande de fermeture des autres sessions a été envoyée.","factorPhone":"Téléphone de l’utilisateur","authenticator":"LIORVEN Authenticator"},"es":{"eyebrow":"Protección de la cuenta","title":"Seguridad y sesiones","description":"Administra la autenticación multifactor y las sesiones vinculadas a tu cuenta.","connected":"Supabase conectado","offline":"Sin conexión","noticeTitle":"Aviso de seguridad","mfa":"Autenticación multifactor (MFA)","mfaDesc":"Usa una aplicación de autenticación para generar un código temporal al iniciar sesión.","account":"Cuenta","unknown":"Desconocido","currentLevel":"Nivel actual de sesión","unavailable":"No disponible","requiredLevel":"Nivel de sesión requerido","unspecified":"Sin especificar","loading":"Cargando factores de autenticación...","authApp":"Aplicación de autenticación","verified":"Factor verificado","testCode":"Probar código","cancel":"Eliminar","noMfa":"Esta cuenta aún no tiene un factor MFA verificado.","deviceName":"Nombre del dispositivo o aplicación","phoneExample":"Ejemplo: Mi teléfono","working":"Procesando...","setup":"Configurar autenticación en dos pasos","finishSetup":"Completar configuración","qrAlt":"Código QR de configuración","qrHelp":"Si el código QR no funciona, introduce la clave secreta en tu aplicación y guárdala en un lugar seguro.","verificationCode":"Código de verificación","confirmEnable":"Confirmar y activar","cancelSetup":"Cancelar configuración","currentCode":"Código de autenticación actual","verify":"Verificar","sessions":"Sesiones y dispositivos","sessionsDesc":"Puedes finalizar otras sesiones que utilicen tu cuenta.","currentSession":"Sesión actual","thisDevice":"Este dispositivo · Cuenta:","active":"Activa","signOutOthers":"Cerrar sesión en otros dispositivos","sessionLimit":"Supabase Auth no muestra aquí una lista completa de dispositivos ni direcciones IP. Esta acción finaliza otras sesiones; no es un registro detallado de dispositivos.","notes":"Notas importantes","optional":"La configuración MFA es opcional y no es obligatoria para todos los usuarios.","serverPolicy":"Exigir MFA para roles sensibles requiere una política Auth del servidor y pruebas en el proyecto real.","secretSafety":"No guardes códigos QR ni claves secretas en registros o archivos públicos, ni los compartas.","serverPermissions":"Ocultar elementos de la interfaz no sustituye las comprobaciones de permisos del servidor.","confirmRemove":"¿Eliminar este factor de autenticación? La protección de la cuenta disminuirá.","confirmSignout":"Se cerrarán las demás sesiones de esta cuenta y esta sesión permanecerá activa. ¿Continuar?","supabaseNeeded":"El centro de seguridad necesita una conexión Supabase activa.","scanQr":"Escanea el código QR con una aplicación de autenticación e introduce el código de 6 dígitos.","enrolled":"El factor de autenticación se ha activado para esta cuenta.","enterCurrent":"Introduce el código actual para completar la verificación.","success":"Verificación correcta.","removed":"Factor de autenticación eliminado.","signoutRequested":"Se envió una solicitud para finalizar las demás sesiones.","factorPhone":"Teléfono del usuario","authenticator":"LIORVEN Authenticator"},"de":{"eyebrow":"Kontoschutz","title":"Sicherheit und Sitzungen","description":"Verwalte die Multi-Faktor-Authentifizierung und die mit deinem Konto verknüpften Sitzungen.","connected":"Supabase verbunden","offline":"Nicht verbunden","noticeTitle":"Sicherheitshinweis","mfa":"Multi-Faktor-Authentifizierung (MFA)","mfaDesc":"Verwende eine Authenticator-App, um einen temporären Anmeldecode zu erzeugen.","account":"Konto","unknown":"Unbekannt","currentLevel":"Aktuelle Sitzungsstufe","unavailable":"Nicht verfügbar","requiredLevel":"Erforderliche Sitzungsstufe","unspecified":"Nicht festgelegt","loading":"Authentifizierungsfaktoren werden geladen...","authApp":"Authenticator-App","verified":"Verifizierter Faktor","testCode":"Code testen","cancel":"Entfernen","noMfa":"Für dieses Konto ist noch kein verifizierter MFA-Faktor eingerichtet.","deviceName":"Geräte- oder App-Name","phoneExample":"Beispiel: Mein Telefon","working":"Wird ausgeführt...","setup":"Zwei-Faktor-Authentifizierung einrichten","finishSetup":"Einrichtung abschließen","qrAlt":"QR-Code zur Einrichtung","qrHelp":"Wenn der QR-Code nicht funktioniert, gib den geheimen Schlüssel in deiner Authenticator-App ein und bewahre ihn sicher auf.","verificationCode":"Bestätigungscode","confirmEnable":"Bestätigen und aktivieren","cancelSetup":"Einrichtung abbrechen","currentCode":"Aktueller Authenticator-Code","verify":"Überprüfen","sessions":"Sitzungen und Geräte","sessionsDesc":"Du kannst andere Sitzungen deines Kontos beenden.","currentSession":"Aktuelle Sitzung","thisDevice":"Dieses Gerät · Konto:","active":"Aktiv","signOutOthers":"Andere Geräte abmelden","sessionLimit":"Supabase Auth zeigt hier keine vollständige Liste von Gerätenamen oder IP-Adressen. Diese Aktion beendet andere Sitzungen, ist aber kein detailliertes Geräteprotokoll.","notes":"Wichtige Hinweise","optional":"Die MFA-Einrichtung ist derzeit optional und nicht für alle Nutzer verpflichtend.","serverPolicy":"Eine MFA-Pflicht für sensible Rollen erfordert eine serverseitige Auth-Richtlinie und Tests im tatsächlichen Projekt.","secretSafety":"Speichere QR-Codes oder geheime Schlüssel nicht in Protokollen oder öffentlichen Dateien und teile sie niemals.","serverPermissions":"Das Ausblenden von Oberflächenelementen ersetzt keine serverseitigen Berechtigungsprüfungen.","confirmRemove":"Diesen Authentifizierungsfaktor entfernen? Der Kontoschutz wird dadurch reduziert.","confirmSignout":"Andere Sitzungen dieses Kontos werden beendet; diese Sitzung bleibt aktiv. Fortfahren?","supabaseNeeded":"Das Sicherheitscenter benötigt eine aktive Supabase-Verbindung.","scanQr":"Scanne den QR-Code mit einer Authenticator-App und gib anschließend den sechsstelligen Code ein.","enrolled":"Der Authentifizierungsfaktor wurde für dieses Konto aktiviert.","enterCurrent":"Gib den aktuellen Authentifizierungscode ein, um die Prüfung abzuschließen.","success":"Verifizierung erfolgreich.","removed":"Authentifizierungsfaktor entfernt.","signoutRequested":"Die Anfrage zum Beenden anderer Sitzungen wurde gesendet.","factorPhone":"Telefon des Nutzers","authenticator":"LIORVEN Authenticator"},"it":{"eyebrow":"Protezione account","title":"Sicurezza e sessioni","description":"Gestisci l’autenticazione a più fattori e le sessioni collegate al tuo account.","connected":"Supabase connesso","offline":"Non connesso","noticeTitle":"Avviso di sicurezza","mfa":"Autenticazione a più fattori (MFA)","mfaDesc":"Usa un’app di autenticazione per generare un codice temporaneo di accesso.","account":"Account","unknown":"Sconosciuto","currentLevel":"Livello sessione attuale","unavailable":"Non disponibile","requiredLevel":"Livello sessione richiesto","unspecified":"Non specificato","loading":"Caricamento dei fattori di autenticazione...","authApp":"App di autenticazione","verified":"Fattore verificato","testCode":"Prova codice","cancel":"Rimuovi","noMfa":"Non è ancora configurato alcun fattore MFA verificato per questo account.","deviceName":"Nome del dispositivo o dell’app","phoneExample":"Esempio: Il mio telefono","working":"Operazione in corso...","setup":"Configura l’autenticazione a due fattori","finishSetup":"Completa la configurazione","qrAlt":"Codice QR di configurazione","qrHelp":"Se il codice QR non funziona, inserisci la chiave segreta nell’app e conservala in un luogo sicuro.","verificationCode":"Codice di verifica","confirmEnable":"Conferma e attiva","cancelSetup":"Annulla configurazione","currentCode":"Codice di autenticazione attuale","verify":"Verifica","sessions":"Sessioni e dispositivi","sessionsDesc":"Puoi terminare le altre sessioni che utilizzano il tuo account.","currentSession":"Sessione attuale","thisDevice":"Questo dispositivo · Account:","active":"Attiva","signOutOthers":"Disconnetti gli altri dispositivi","sessionLimit":"Supabase Auth non mostra qui l’elenco completo dei dispositivi o degli indirizzi IP. Questa azione termina le altre sessioni, ma non è un registro dettagliato dei dispositivi.","notes":"Note importanti","optional":"La configurazione MFA è attualmente facoltativa e non è obbligatoria per tutti gli utenti.","serverPolicy":"L’obbligo di MFA per i ruoli sensibili richiede una policy Auth lato server e test sul progetto reale.","secretSafety":"Non salvare codici QR o chiavi segrete nei log o in file pubblici e non condividerli.","serverPermissions":"Nascondere elementi dell’interfaccia non sostituisce i controlli delle autorizzazioni sul server.","confirmRemove":"Rimuovere questo fattore di autenticazione? La protezione dell’account diminuirà.","confirmSignout":"Le altre sessioni dell’account termineranno, mentre questa resterà attiva. Continuare?","supabaseNeeded":"Il centro sicurezza richiede una connessione Supabase attiva.","scanQr":"Scansiona il codice QR con un’app di autenticazione e inserisci il codice a 6 cifre.","enrolled":"Il fattore di autenticazione è stato attivato per questo account.","enterCurrent":"Inserisci il codice attuale per completare la verifica.","success":"Verifica riuscita.","removed":"Fattore di autenticazione rimosso.","signoutRequested":"È stata inviata la richiesta di terminare le altre sessioni.","factorPhone":"Telefono utente","authenticator":"LIORVEN Authenticator"},"pt":{"eyebrow":"Proteção da conta","title":"Segurança e sessões","description":"Gerencie a autenticação multifator e as sessões vinculadas à sua conta.","connected":"Supabase conectado","offline":"Desconectado","noticeTitle":"Aviso de segurança","mfa":"Autenticação multifator (MFA)","mfaDesc":"Use um aplicativo autenticador para gerar um código temporário de acesso.","account":"Conta","unknown":"Desconhecido","currentLevel":"Nível atual da sessão","unavailable":"Indisponível","requiredLevel":"Nível de sessão necessário","unspecified":"Não especificado","loading":"Carregando fatores de autenticação...","authApp":"Aplicativo autenticador","verified":"Fator verificado","testCode":"Testar código","cancel":"Remover","noMfa":"Esta conta ainda não possui um fator MFA verificado.","deviceName":"Nome do dispositivo ou aplicativo","phoneExample":"Exemplo: Meu telefone","working":"Processando...","setup":"Configurar autenticação de dois fatores","finishSetup":"Concluir configuração","qrAlt":"Código QR de configuração","qrHelp":"Se o código QR não funcionar, insira a chave secreta no aplicativo autenticador e guarde-a em local seguro.","verificationCode":"Código de verificação","confirmEnable":"Confirmar e ativar","cancelSetup":"Cancelar configuração","currentCode":"Código autenticador atual","verify":"Verificar","sessions":"Sessões e dispositivos","sessionsDesc":"Você pode encerrar outras sessões que usam sua conta.","currentSession":"Sessão atual","thisDevice":"Este dispositivo · Conta:","active":"Ativa","signOutOthers":"Sair dos outros dispositivos","sessionLimit":"O Supabase Auth não exibe aqui uma lista completa de nomes de dispositivos ou endereços IP. Esta ação encerra outras sessões, mas não é um registro detalhado de dispositivos.","notes":"Observações importantes","optional":"A configuração MFA é opcional e não é obrigatória para todos os usuários.","serverPolicy":"Exigir MFA para funções sensíveis requer uma política Auth no servidor e testes no projeto real.","secretSafety":"Não armazene códigos QR ou chaves secretas em registros ou arquivos públicos e não os compartilhe.","serverPermissions":"Ocultar elementos da interface não substitui verificações de permissão no servidor.","confirmRemove":"Remover este fator de autenticação? A proteção da conta será reduzida.","confirmSignout":"As outras sessões desta conta serão encerradas, mantendo esta sessão ativa. Continuar?","supabaseNeeded":"O centro de segurança requer uma conexão Supabase ativa.","scanQr":"Leia o código QR com um aplicativo autenticador e digite o código de 6 dígitos.","enrolled":"O fator de autenticação foi ativado para esta conta.","enterCurrent":"Digite o código atual para concluir a verificação.","success":"Verificação concluída.","removed":"Fator de autenticação removido.","signoutRequested":"Uma solicitação para encerrar as outras sessões foi enviada.","factorPhone":"Telefone do usuário","authenticator":"LIORVEN Authenticator"},"tr":{"eyebrow":"Hesap koruması","title":"Güvenlik ve oturumlar","description":"Çok faktörlü kimlik doğrulamayı ve hesabınıza bağlı oturumları yönetin.","connected":"Supabase bağlı","offline":"Bağlı değil","noticeTitle":"Güvenlik bildirimi","mfa":"Çok faktörlü kimlik doğrulama (MFA)","mfaDesc":"Girişte geçici kod oluşturmak için bir kimlik doğrulama uygulaması kullanın.","account":"Hesap","unknown":"Bilinmiyor","currentLevel":"Geçerli oturum düzeyi","unavailable":"Kullanılamıyor","requiredLevel":"Gerekli oturum düzeyi","unspecified":"Belirtilmedi","loading":"Kimlik doğrulama faktörleri yükleniyor...","authApp":"Kimlik doğrulama uygulaması","verified":"Doğrulanmış faktör","testCode":"Kodu dene","cancel":"Kaldır","noMfa":"Bu hesap için henüz doğrulanmış bir MFA faktörü ayarlanmadı.","deviceName":"Cihaz veya uygulama adı","phoneExample":"Örnek: Telefonum","working":"İşleniyor...","setup":"İki adımlı doğrulamayı ayarla","finishSetup":"Kurulumu tamamla","qrAlt":"Kurulum QR kodu","qrHelp":"QR kodu çalışmazsa gizli anahtarı kimlik doğrulama uygulamasına girin ve güvenli bir yerde saklayın.","verificationCode":"Doğrulama kodu","confirmEnable":"Onayla ve etkinleştir","cancelSetup":"Kurulumu iptal et","currentCode":"Geçerli kimlik doğrulama kodu","verify":"Doğrula","sessions":"Oturumlar ve cihazlar","sessionsDesc":"Hesabınızı kullanan diğer oturumları sonlandırabilirsiniz.","currentSession":"Geçerli oturum","thisDevice":"Bu cihaz · Hesap:","active":"Etkin","signOutOthers":"Diğer cihazlardan çıkış yap","sessionLimit":"Supabase Auth burada tüm cihaz adlarını veya IP adreslerini listelemez. Bu işlem diğer oturumları sonlandırır; ayrıntılı cihaz kaydı değildir.","notes":"Önemli notlar","optional":"MFA kurulumu şu anda isteğe bağlıdır ve tüm kullanıcılara zorunlu değildir.","serverPolicy":"Hassas roller için MFA zorunluluğu, sunucu tarafında Auth politikası ve gerçek projede test gerektirir.","secretSafety":"QR kodlarını veya gizli anahtarları günlüklerde ya da herkese açık dosyalarda saklamayın ve kimseyle paylaşmayın.","serverPermissions":"Arayüz öğelerini gizlemek, sunucu tarafı izin kontrollerinin yerini tutmaz.","confirmRemove":"Bu kimlik doğrulama faktörü kaldırılsın mı? Hesap koruması azalır.","confirmSignout":"Bu hesabın diğer oturumları kapatılacak, bu oturum açık kalacak. Devam edilsin mi?","supabaseNeeded":"Güvenlik merkezi etkin bir Supabase bağlantısı gerektirir.","scanQr":"QR kodunu bir kimlik doğrulama uygulamasıyla tarayın ve ardından 6 haneli kodu girin.","enrolled":"Kimlik doğrulama faktörü bu hesap için etkinleştirildi.","enterCurrent":"Doğrulamayı tamamlamak için geçerli kodu girin.","success":"Doğrulama başarılı.","removed":"Kimlik doğrulama faktörü kaldırıldı.","signoutRequested":"Diğer oturumları sonlandırma isteği gönderildi.","factorPhone":"Kullanıcı telefonu","authenticator":"LIORVEN Authenticator"},"ru":{"eyebrow":"Защита аккаунта","title":"Безопасность и сеансы","description":"Управляйте многофакторной аутентификацией и сеансами, связанными с аккаунтом.","connected":"Supabase подключён","offline":"Не подключён","noticeTitle":"Уведомление безопасности","mfa":"Многофакторная аутентификация (MFA)","mfaDesc":"Используйте приложение-аутентификатор для создания временного кода входа.","account":"Аккаунт","unknown":"Неизвестно","currentLevel":"Текущий уровень сеанса","unavailable":"Недоступно","requiredLevel":"Требуемый уровень сеанса","unspecified":"Не указано","loading":"Загрузка факторов аутентификации...","authApp":"Приложение-аутентификатор","verified":"Проверенный фактор","testCode":"Проверить код","cancel":"Удалить","noMfa":"Для этого аккаунта ещё не настроен проверенный фактор MFA.","deviceName":"Название устройства или приложения","phoneExample":"Например: Мой телефон","working":"Выполняется...","setup":"Настроить двухфакторную аутентификацию","finishSetup":"Завершить настройку","qrAlt":"QR-код настройки","qrHelp":"Если QR-код не работает, введите секретный ключ в приложение-аутентификатор и храните его в безопасном месте.","verificationCode":"Код подтверждения","confirmEnable":"Подтвердить и включить","cancelSetup":"Отменить настройку","currentCode":"Текущий код аутентификации","verify":"Проверить","sessions":"Сеансы и устройства","sessionsDesc":"Вы можете завершить другие сеансы, использующие ваш аккаунт.","currentSession":"Текущий сеанс","thisDevice":"Это устройство · Аккаунт:","active":"Активен","signOutOthers":"Выйти на других устройствах","sessionLimit":"Supabase Auth не показывает здесь полный список имён устройств или IP-адресов. Это действие завершает другие сеансы, но не является подробным журналом устройств.","notes":"Важные примечания","optional":"Настройка MFA сейчас необязательна и не требуется для всех пользователей.","serverPolicy":"Обязательная MFA для важных ролей требует серверной политики Auth и проверки на реальном проекте.","secretSafety":"Не сохраняйте QR-коды или секретные ключи в журналах и общедоступных файлах и никому их не передавайте.","serverPermissions":"Скрытие элементов интерфейса не заменяет серверную проверку разрешений.","confirmRemove":"Удалить этот фактор аутентификации? Защита аккаунта снизится.","confirmSignout":"Другие сеансы аккаунта будут завершены, текущий останется активным. Продолжить?","supabaseNeeded":"Для центра безопасности требуется активное подключение Supabase.","scanQr":"Отсканируйте QR-код приложением-аутентификатором, затем введите шестизначный код.","enrolled":"Фактор аутентификации включён для этого аккаунта.","enterCurrent":"Введите текущий код для завершения проверки.","success":"Проверка выполнена успешно.","removed":"Фактор аутентификации удалён.","signoutRequested":"Отправлен запрос на завершение других сеансов.","factorPhone":"Телефон пользователя","authenticator":"LIORVEN Authenticator"},"zh":{"eyebrow":"账户保护","title":"安全与会话","description":"管理多重身份验证以及与账户关联的会话。","connected":"Supabase 已连接","offline":"未连接","noticeTitle":"安全提示","mfa":"多重身份验证 (MFA)","mfaDesc":"使用身份验证器应用生成临时登录验证码。","account":"账户","unknown":"未知","currentLevel":"当前会话级别","unavailable":"不可用","requiredLevel":"所需会话级别","unspecified":"未指定","loading":"正在加载身份验证因素...","authApp":"身份验证器应用","verified":"已验证因素","testCode":"测试验证码","cancel":"移除","noMfa":"此账户尚未设置已验证的 MFA 因素。","deviceName":"设备或身份验证应用名称","phoneExample":"例如：我的手机","working":"处理中...","setup":"设置双重身份验证","finishSetup":"完成身份验证器设置","qrAlt":"设置用二维码","qrHelp":"如果二维码无法使用，请在身份验证器应用中输入密钥，并妥善保管。","verificationCode":"验证码","confirmEnable":"确认并启用","cancelSetup":"取消设置","currentCode":"当前身份验证码","verify":"验证","sessions":"会话与设备","sessionsDesc":"您可以结束使用此账户的其他会话。","currentSession":"当前会话","thisDevice":"此设备 · 账户：","active":"活动","signOutOthers":"退出其他设备","sessionLimit":"Supabase Auth 在此不会显示完整设备名称或 IP 地址列表。此操作会结束其他会话，但不提供详细设备记录。","notes":"重要说明","optional":"此处的 MFA 设置目前为可选项，并非所有用户都必须启用。","serverPolicy":"对敏感角色强制启用 MFA，需要服务器端 Auth 策略并在实际项目中测试。","secretSafety":"请勿将二维码或密钥保存在日志或公开文件中，也不要与任何人分享。","serverPermissions":"隐藏界面元素不能替代服务器端权限检查。","confirmRemove":"要移除此身份验证因素吗？账户保护级别将降低。","confirmSignout":"此账户的其他会话将结束，当前会话保持活动。是否继续？","supabaseNeeded":"安全中心需要有效的 Supabase 连接。","scanQr":"使用身份验证器应用扫描二维码，然后输入 6 位验证码。","enrolled":"此账户的身份验证因素已启用。","enterCurrent":"输入当前验证码以完成验证。","success":"验证成功。","removed":"身份验证因素已移除。","signoutRequested":"已发送结束其他会话的请求。","factorPhone":"用户电话","authenticator":"LIORVEN Authenticator"}};

function AccountSecurityCenter({ user, language="ar" }) {
  const t=key=>SECURITY_TEXT[language]?.[key]||SECURITY_TEXT.ar[key]||key;
  const [factors, setFactors] = useState([]);
  const [aal, setAal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [enrollment, setEnrollment] = useState(null);
  const [factorName, setFactorName] = useState(t("factorPhone"));
  const [challengeId, setChallengeId] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");

  async function refresh() {
    if (!supabase) { setLoading(false); setNotice(t("supabaseNeeded")); return; }
    setLoading(true);
    const [factorResult, levelResult] = await Promise.all([
      supabase.auth.mfa.listFactors(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    ]);
    if (factorResult.error) setNotice(factorResult.error.message);
    else setFactors([...(factorResult.data?.totp || []), ...(factorResult.data?.phone || [])]);
    if (levelResult.error) setNotice(levelResult.error.message);
    else setAal(levelResult.data);
    setLoading(false);
  }
  useEffect(() => { refresh(); }, []);

  async function beginEnrollment() {
    setBusy(true); setNotice("");
    const { data, error } = await supabase.auth.mfa.enroll({ factorType:"totp", friendlyName:factorName.trim() || t("authenticator") });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEnrollment(data); setFactorId(data.id); setNotice(t("scanQr"));
  }
  async function verifyEnrollment() {
    if (!enrollment?.id || !code.trim()) return;
    setBusy(true); setNotice("");
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId:enrollment.id });
    if (challengeError) { setBusy(false); setNotice(challengeError.message); return; }
    const { error } = await supabase.auth.mfa.verify({ factorId:enrollment.id, challengeId:challenge.id, code:code.trim() });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEnrollment(null); setCode(""); setNotice(t("enrolled")); await refresh();
  }
  async function verifyExisting(factor) {
    setBusy(true); setNotice("");
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId:factor.id });
    if (challengeError) { setBusy(false); setNotice(challengeError.message); return; }
    setFactorId(factor.id); setChallengeId(challenge.id); setNotice(t("enterCurrent")); setBusy(false);
  }
  async function submitExistingCode() {
    if (!factorId || !challengeId || !code.trim()) return;
    setBusy(true); const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code:code.trim() }); setBusy(false);
    setNotice(error ? error.message : t("success")); setCode(""); setChallengeId(""); await refresh();
  }
  async function removeFactor(id) {
    if (!window.confirm(t("confirmRemove"))) return;
    setBusy(true); const { error } = await supabase.auth.mfa.unenroll({ factorId:id }); setBusy(false);
    setNotice(error ? error.message : t("removed")); await refresh();
  }
  async function signOutOtherSessions() {
    if (!window.confirm(t("confirmSignout"))) return;
    setBusy(true); const { error } = await supabase.auth.signOut({ scope:"others" }); setBusy(false);
    setNotice(error ? error.message : t("signoutRequested"));
  }
  const activeFactors = factors.filter(f => f.status === "verified");
  return <div className="security-page">
    <div className="page-heading"><div><div className="eyebrow">{t("eyebrow")}</div><h1>{t("title")}</h1><p>{t("description")}</p></div><span className={`connection-pill ${supabase ? "ready" : "pending"}`}>{supabase ? t("connected") : t("offline")}</span></div>
    {notice && <div className="notice" role="status"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>{t("noticeTitle")}</b><p>{notice}</p></div></div>}
    <div className="panel"><div className="panel-head"><div><h2>{t("mfa")}</h2><p>{t("mfaDesc")}</p></div><ShieldCheck color="#159c8b"/></div>
      <div className="account-status-grid"><div><small>{t("account")}</small><b>{user?.email || t("unknown")}</b></div><div><small>{t("currentLevel")}</small><b>{aal?.currentLevel || t("unavailable")}</b></div><div><small>{t("requiredLevel")}</small><b>{aal?.nextLevel || t("unspecified")}</b></div></div>
      {loading ? <p className="security-muted">{t("loading")}</p> : activeFactors.length ? <div className="security-factor-list">{activeFactors.map(f=><div className="security-factor" key={f.id}><div><b>{f.friendly_name || t("authApp")}</b><small>{t("verified")} · {f.factor_type}</small></div><button className="btn secondary small" disabled={busy} onClick={()=>verifyExisting(f)}>{t("testCode")}</button><button className="btn secondary small" disabled={busy} onClick={()=>removeFactor(f.id)}>{t("cancel")}</button></div>)}</div> : <div className="security-muted">{t("noMfa")}</div>}
      {!enrollment && <div className="security-enroll"><label>{t("deviceName")}<input value={factorName} onChange={e=>setFactorName(e.target.value)} placeholder={t("phoneExample")}/></label><button className="btn primary" disabled={!supabase || busy} onClick={beginEnrollment}>{busy ? t("working") : t("setup")}</button></div>}
      {enrollment && <div className="security-enrollment"><h3>{t("finishSetup")}</h3>{enrollment.totp?.qr_code && <div className="security-qr"><img src={enrollment.totp.qr_code} alt={t("qrAlt")}/></div>}<p>{t("qrHelp")}</p><code>{enrollment.totp?.secret}</code><label>{t("verificationCode")}<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000"/></label><button className="btn primary" disabled={busy || code.length !== 6} onClick={verifyEnrollment}>{t("confirmEnable")}</button><button className="btn secondary" onClick={()=>{setEnrollment(null);setCode("");}}>{t("cancelSetup")}</button></div>}
      {challengeId && <div className="security-enrollment"><label>{t("currentCode")}<input inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/></label><button className="btn primary" disabled={busy || code.length !== 6} onClick={submitExistingCode}>{t("verify")}</button></div>}
    </div>
    <div className="panel"><div className="panel-head"><div><h2>{t("sessions")}</h2><p>{t("sessionsDesc")}</p></div><LockKeyhole color="#159c8b"/></div><div className="security-session-row"><div><b>{t("currentSession")}</b><small>{t("thisDevice")} {user?.email || "—"}</small></div><span className="connection-pill ready">{t("active")}</span></div><button className="btn secondary" disabled={!supabase || busy} onClick={signOutOtherSessions}>{t("signOutOthers")}</button><p className="security-muted">{t("sessionLimit")}</p></div>
    <div className="panel account-rules"><h2>{t("notes")}</h2><ul><li>{t("optional")}</li><li>{t("serverPolicy")}</li><li>{t("secretSafety")}</li><li>{t("serverPermissions")}</li></ul></div>
  </div>;
}

function isInvitationEntry() {
  try {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
    return Boolean(params.get("invite") || params.get("invitation") || params.get("ref") || params.get("type") === "invite" || hashParams.get("type") === "invite");
  } catch { return false; }
}

const INVITATION_TEXT = {"ar":{"aria":"شاشة الترحيب في LIORVEN","welcome":"مرحبًا بك","platform":"منصة تجمع الرياضة وأهلها","description":"مساحة واحدة للاعبين والمدربين والأكاديميات والأندية والمختصين؛ للتواصل والتطور وصناعة فرص جديدة.","family":"أهلًا بك في عائلة LIORVEN","remaining":"الوقت المتبقي","skip":"تخطي والدخول الآن"},"en":{"aria":"LIORVEN welcome screen","welcome":"Welcome","platform":"Where sports and its community come together","description":"One space for players, coaches, academies, clubs and specialists to connect, grow and create new opportunities.","family":"Welcome to the LIORVEN family","remaining":"Time remaining","skip":"Skip and enter now"},"fr":{"aria":"Écran de bienvenue LIORVEN","welcome":"Bienvenue","platform":"La plateforme qui rassemble le sport et sa communauté","description":"Un espace pour les joueurs, entraîneurs, académies, clubs et spécialistes afin d’échanger, progresser et créer de nouvelles opportunités.","family":"Bienvenue dans la famille LIORVEN","remaining":"Temps restant","skip":"Passer et entrer maintenant"},"es":{"aria":"Pantalla de bienvenida de LIORVEN","welcome":"Te damos la bienvenida","platform":"La plataforma que reúne el deporte y su comunidad","description":"Un espacio para jugadores, entrenadores, academias, clubes y especialistas para conectar, crecer y crear nuevas oportunidades.","family":"Bienvenido a la familia LIORVEN","remaining":"Tiempo restante","skip":"Omitir y entrar ahora"},"de":{"aria":"LIORVEN-Willkommensbildschirm","welcome":"Willkommen","platform":"Die Plattform, die den Sport und seine Gemeinschaft verbindet","description":"Ein gemeinsamer Ort für Spieler, Trainer, Akademien, Vereine und Fachleute, um sich zu vernetzen, weiterzuentwickeln und neue Chancen zu schaffen.","family":"Willkommen in der LIORVEN-Familie","remaining":"Verbleibende Zeit","skip":"Überspringen und jetzt eintreten"},"it":{"aria":"Schermata di benvenuto LIORVEN","welcome":"Benvenuto","platform":"La piattaforma che unisce lo sport e la sua comunità","description":"Uno spazio per giocatori, allenatori, accademie, club e specialisti per connettersi, crescere e creare nuove opportunità.","family":"Benvenuto nella famiglia LIORVEN","remaining":"Tempo rimanente","skip":"Salta ed entra ora"},"pt":{"aria":"Tela de boas-vindas da LIORVEN","welcome":"Boas-vindas","platform":"A plataforma que reúne o esporte e sua comunidade","description":"Um espaço para jogadores, treinadores, academias, clubes e especialistas se conectarem, evoluírem e criarem novas oportunidades.","family":"Boas-vindas à família LIORVEN","remaining":"Tempo restante","skip":"Pular e entrar agora"},"tr":{"aria":"LIORVEN karşılama ekranı","welcome":"Hoş geldiniz","platform":"Sporu ve spor topluluğunu bir araya getiren platform","description":"Oyuncuların, antrenörlerin, akademilerin, kulüplerin ve uzmanların bağlantı kurup gelişebileceği ve yeni fırsatlar oluşturabileceği tek alan.","family":"LIORVEN ailesine hoş geldiniz","remaining":"Kalan süre","skip":"Atla ve şimdi gir"},"ru":{"aria":"Приветственный экран LIORVEN","welcome":"Добро пожаловать","platform":"Платформа, объединяющая спорт и его сообщество","description":"Единое пространство для игроков, тренеров, академий, клубов и специалистов, где можно общаться, развиваться и создавать новые возможности.","family":"Добро пожаловать в семью LIORVEN","remaining":"Оставшееся время","skip":"Пропустить и войти"},"zh":{"aria":"LIORVEN 欢迎页面","welcome":"欢迎","platform":"连接体育与体育社群的平台","description":"为球员、教练、青训学院、俱乐部和专业人士提供交流、成长并创造新机会的一体化空间。","family":"欢迎加入 LIORVEN 大家庭","remaining":"剩余时间","skip":"跳过并立即进入"}};

function InvitationWelcome({ onContinue }) {
  const [seconds, setSeconds] = useState(10);
  const language=(()=>{try{return localStorage.getItem("liorven-language")||"ar";}catch{return "ar";}})();
  const t=key=>INVITATION_TEXT[language]?.[key]||INVITATION_TEXT.ar[key];
  const direction=language==="ar"?"rtl":"ltr";
  const numeralLocale=({ar:"ar-EG",en:"en-US",fr:"fr-FR",es:"es-ES",de:"de-DE",it:"it-IT",pt:"pt-PT",tr:"tr-TR",ru:"ru-RU",zh:"zh-CN"})[language]||"ar-EG";
  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, 10 - Math.floor((Date.now() - startedAt) / 1000));
      setSeconds(remaining);
      if (remaining <= 0) { window.clearInterval(interval); onContinue(); }
    }, 200);
    return () => window.clearInterval(interval);
  }, [onContinue]);
  return <main className="invitation-welcome" dir={direction} aria-label={t("aria")}>
    <div className="welcome-orbit welcome-orbit-one"/><div className="welcome-orbit welcome-orbit-two"/>
    <section className="welcome-content">
      <div className="welcome-brand-symbol"><img src="/icons/liorven.svg" alt="شعار LIORVEN"/></div>
      <p className="welcome-kicker">SPORTS MANAGEMENT & NETWORK</p>
      <h1>{t("welcome")}</h1>
      <div className="welcome-wordmark">LIORVEN</div>
      <div className="welcome-rule"/>
      <h2>{t("platform")}</h2>
      <p className="welcome-description">{t("description")}</p>
      <div className="welcome-pill"><span/> {t("family")}</div>
      <div className="welcome-countdown" role="timer" aria-live="off" aria-label={`${t("remaining")} ${new Intl.NumberFormat(numeralLocale).format(seconds)}`}>{new Intl.NumberFormat(numeralLocale).format(seconds)}</div>
      <div className="welcome-progress"><i style={{ width: `${(10 - seconds) * 10}%` }}/></div>
      <button type="button" className="welcome-skip" onClick={onContinue}>{t("skip")}</button>
    </section>
    <footer className="welcome-footer">LIORVEN · SPORTS MANAGEMENT</footer>
  </main>;
}

function AuthGate() {
  const [authLanguage,setAuthLanguageState] = useState(() => getSavedAuthLanguage());
  const setAuthLanguage = value => { setAuthLanguageState(value); try { localStorage.setItem("liorven-language",value); } catch {} };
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
  if (!supabase) return demoMode ? <AuthContext.Provider value={{ user: { email: "وضع تجريبي محلي" }, signOut: () => setDemoMode(false) }}><DashboardApp/></AuthContext.Provider> : <AuthScreen configured={false} onDemo={() => setDemoMode(true)} language={authLanguage} onLanguageChange={setAuthLanguage}/>;
  if (loading) return <div className="auth-screen"><div className="auth-card"><div className="brand-mark">L</div><h1>LIORVEN</h1><p>{(AUTH_TEXT[authLanguage]||AUTH_TEXT.ar).loading}</p></div></div>;
  if (recoveryMode && session) return <PasswordUpdateScreen language={authLanguage} onComplete={() => setRecoveryMode(false)}/>;
  if (!session) return <AuthScreen configured={true} language={authLanguage} onLanguageChange={setAuthLanguage}/>;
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
  if (socialEligible) return <StandaloneSocialPortal user={user}/>;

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
  const selectedDoctor=doctors.find(d=>d.id===doctorId);
  const publicPrivacyFlags=requestMode==="public"?getPublicSupportPrivacyFlags(subject,question):[];
  useEffect(()=>{if(!players.some(p=>p.player_id===playerId))setPlayerId(players[0]?.player_id||"");},[players,playerId]);
  async function refresh(){
    setLoading(true);
    const [inq,dir]=await Promise.all([
      supabase.from("platform_physiotherapy_inquiries").select("id,player_id,subject,question,status,response,created_at,responded_at,assigned_profile_id").order("created_at",{ascending:false}).limit(100),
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
  <section className="panel"><div className="panel-head"><div><h2>إرسال استفسار للطبيب المختار</h2><p>{selectedDoctor?`الطبيب المختار: ${selectedDoctor.full_name}`:"اختر طبيبًا من القائمة أعلاه أولًا"}</p></div><MessageCircle/></div><form className="physio-form" onSubmit={submit}><div className="physio-tabs"><button type="button" className={requestMode==="private"?"active":""} onClick={()=>{setRequestMode("private");setConsent(false);setPublicPrivacyConfirmed(false);}}>استفسار خاص لطبيب مفوض</button><button type="button" className={requestMode==="public"?"active":""} onClick={()=>{setRequestMode("public");setConsent(false);setPublicPrivacyConfirmed(false);}}>نشر عام دون هوية</button></div><div className="support-privacy"><ShieldCheck size={20}/><div><b>{requestMode==="public"?"مشكلة عامة مجهولة الهوية":"استفسار خاص للطبيب الذي تختاره"}</b><p>{requestMode==="public"?"يستطيع جميع أخصائيي العلاج الطبيعي الموثقين قراءة المشكلة، مفوضين وغير مفوضين، ولا يظهر اسم اللاعب أو صورته. الرد العلني للمفوضين فقط. لا تكتب معلومات تكشف هويتك.":"لا يرى الاستفسار إلا الطبيب المفوض الذي تختاره وصاحب الطلب أو ولي الأمر."}</p></div></div><div className="physio-grid"><label>ملف اللاعب<select value={playerId} onChange={e=>setPlayerId(e.target.value)}>{players.map(p=><option key={p.player_id} value={p.player_id}>{p.full_name}{p.is_minor?" — قاصر":""}</option>)}</select></label>{requestMode==="private"&&<label>الطبيب المختار<select value={doctorId} onChange={e=>setDoctorId(e.target.value)} required><option value="">اختر الطبيب</option>{doctors.map(d=><option key={d.id} value={d.id}>{d.full_name} — {d.specialty}</option>)}</select></label>}<label>عنوان الاستفسار<input required minLength="3" maxLength="140" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="مثال: ألم بعد التمرين"/></label><label className="full">تفاصيل الاستفسار<textarea required minLength="10" maxLength="4000" rows="5" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="اشرح طبيعة الاستفسار ووقت ظهوره وما تراه مهمًا..."/></label></div>{requestMode==="public"&&<><div className="notice" role="note"><b>مراجعة الخصوصية قبل النشر:</b> احذف الاسم وأسماء الأقارب وأرقام الهاتف والبريد والعنوان والمدرسة/النادي وأي تفاصيل نادرة قد تكشف الشخصية. الفحص الآلي محدود ولا يضمن منع إعادة التعرف.</div>{publicPrivacyFlags.length>0&&<div className="notice" role="alert">رُصدت بيانات قد تكشف الهوية: {publicPrivacyFlags.join("، ")}. احذفها قبل النشر.</div>}<label className="check-row"><input type="checkbox" checked={publicPrivacyConfirmed} onChange={e=>setPublicPrivacyConfirmed(e.target.checked)}/> راجعت الموضوع والتفاصيل، ولا تتضمن أي اسم أو وسيلة تواصل أو معلومة تكشف هوية اللاعب أو أسرته.</label></>}<label className="check-row"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{requestMode==="public"?"أوافق صراحة على نشر المشكلة علنًا دون اسمي أو صورتي، وأفهم أن جميع المختصين الموثقين في الشبكة سيتمكنون من قراءتها.":"أوافق على إرسال هذا الاستفسار ومشاركته مباشرة مع الطبيب المفوض الذي اخترته."}</label>{selected?.is_minor&&<label className="check-row"><input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)}/> أؤكد بصفتي ولي الأمر موافقتي على {requestMode==="public"?"النشر العلني المجهول لمشكلة اللاعب القاصر":"إرسال استفسار هذا اللاعب القاصر إلى الطبيب المختار"}.</label>}<button className="btn primary" disabled={loading||(requestMode==="private"&&!selectedDoctor)||!subject.trim()||question.trim().length<10||!consent||(requestMode==="public"&&(!publicPrivacyConfirmed||publicPrivacyFlags.length>0))||(selected?.is_minor&&!guardianConsent)}>{loading?"جارٍ الإرسال...":requestMode==="public"?"نشر المشكلة دون هوية":"إرسال للطبيب المختار"}</button></form></section>
  <section className="panel"><div className="panel-head"><div><h2>استفساراتي والردود</h2><p>تظهر هنا الاستفسارات التي أرسلتها أنت أو ولي أمرك والردود الواردة.</p></div><MessageCircle/></div>{loading&&<p>جارٍ التحديث...</p>}{!loading&&!items.length&&<div className="empty-state">لم ترسل أي استفسارات حتى الآن.</div>}{items.map(q=><article className="physio-doctor-inquiry" key={q.id}><div className="physio-inquiry-head"><b>{q.subject}</b><span className={`physio-status ${q.status}`}>{statusLabel[q.status]||q.status}</span></div><small>الطبيب المختار: {doctorName(q.assigned_profile_id)} · {new Date(q.created_at).toLocaleString("ar-EG")}</small><p>{q.question}</p>{q.response?<div className="physio-response"><b>رد الطبيب</b><p>{q.response}</p><small>{q.responded_at?new Date(q.responded_at).toLocaleString("ar-EG"):""}</small></div>:<small>في انتظار رد الطبيب الذي اخترته.</small>}</article>)}</section>{notice&&<div className="notice" role="status">{notice}</div>}</div></main>;
}

function PhysiotherapistPortal({user,profile}) {
  const [items,setItems]=useState([]);const [drafts,setDrafts]=useState({});const [loading,setLoading]=useState(false);const [notice,setNotice]=useState("");
  const active=profile.verification_status==="verified"&&profile.response_delegated===true;
  async function refresh(){if(!supabase||!active)return;setLoading(true);const {data,error}=await supabase.from("platform_physiotherapy_inquiries").select("id,subject,question,status,response,created_at,requester_is_minor").eq("assigned_profile_id",profile.id).order("created_at",{ascending:false}).limit(100);setLoading(false);if(error)setNotice("تعذر تحميل الاستفسارات: "+error.message);else{setItems(data||[]);setNotice("تم تحديث الاستفسارات المسندة إلى حسابك فقط.");}}
  useEffect(()=>{refresh();},[profile.id,active]);
  async function submitResponse(id){const response=(drafts[id]||"").trim();if(response.length<10){setNotice("اكتب ردًا لا يقل عن 10 أحرف.");return;}setLoading(true);const {error}=await supabase.rpc("respond_to_physiotherapy_inquiry",{p_inquiry_id:id,p_response:response});setLoading(false);if(error)setNotice("تعذر إرسال الرد: "+error.message);else{setDrafts(x=>({...x,[id]:""}));setNotice("تم إرسال الرد وتسجيله. سيظهر لصاحب الاستفسار.");await refresh();}}
  return <main className="app-shell" dir="rtl"><header className="topbar"><div className="brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>بوابة الأخصائي المفوّض</small></div></div><div className="top-actions"><button className="btn secondary small" onClick={refresh} disabled={loading}>تحديث الاستفسارات</button><button className="btn secondary small" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button></div></header><div className="content"><UniversalMediaUpload user={user}/><SupportPromotionCenter user={user}/><div className="page-heading"><div><div className="eyebrow">LIORVEN PHYSIOTHERAPY NETWORK</div><h1>مرحبًا د. {profile.full_name}</h1><p>{profile.specialty} · بوابة الاستفسارات المهنية</p></div></div>{notice&&<div className="notice" role="status">{notice}</div>}{!active?<>{profile.verification_status==="verified"&&<PublicSupportBoard networkType="physiotherapy" canRespond={false}/>}<section className="panel"><h2>صلاحية الرد غير مفعّلة حاليًا</h2><p>إذا كان ملفك موثقًا، يمكنك الاطلاع على المشكلات العامة في الشبكة، لكن لا يمكنك الرد المهني إلا بعد تفويض مالك LIORVEN. الطلبات الخاصة لا تظهر إلا للمختص الذي اختاره صاحب الطلب.</p><p>حالة التوثيق: {profile.verification_status} · التفويض: {profile.response_delegated?"مفعّل":"غير مفعّل"}</p></section></>:<><PublicSupportBoard networkType="physiotherapy" canRespond={active}/><section className="physio-notice"><ShieldCheck size={19}/><div><b>تظهر لك الاستفسارات المسندة إليك فقط</b><p>لا يمكنك البحث في استفسارات أخرى أو مشاهدة ملفات اللاعبين أو بياناتهم الصحية. لا تستخدم هذه المساحة لتشخيص طارئ؛ وجّه الحالات العاجلة إلى الرعاية الطبية المباشرة.</p></div></section><section className="panel"><div className="panel-head"><div><h2>استفسارات مسندة إليك</h2><p>{items.length} استفسارًا ظاهرًا لحسابك</p></div><Stethoscope/></div>{loading&&<p>جارٍ التحميل...</p>}{!loading&&!items.length&&<div className="empty-state">لا توجد استفسارات مسندة إليك حاليًا.</div>}{items.map(q=><article className="physio-doctor-inquiry" key={q.id}><div className="physio-inquiry-head"><b>{q.subject}</b><span className={`physio-status ${q.status}`}>{q.status==="assigned"?"بانتظار ردك":q.status==="answered"?"تم الرد":q.status}</span></div><small>{new Date(q.created_at).toLocaleString("ar-EG")} · {q.requester_is_minor?"استفسار لقاصر — تمت معالجة موافقة ولي الأمر عند الإرسال":"استفسار من بالغ"}</small><p>{q.question}</p>{q.status==="assigned"?<><textarea rows="4" maxLength="5000" value={drafts[q.id]||""} onChange={e=>setDrafts(x=>({...x,[q.id]:e.target.value}))} placeholder="اكتب ردك المهني مع توضيح حدود النصيحة عن بُعد..."/><button className="btn primary" disabled={loading} onClick={()=>submitResponse(q.id)}>إرسال الرد</button></>:q.response&&<div className="physio-response"><b>ردك المسجل</b><p>{q.response}</p><small>{q.responded_at?new Date(q.responded_at).toLocaleString("ar-EG"):""}</small></div>}</article>)}</section></>}</div></main>;
}

function StandaloneSocialPortal({ user }) {
  const [section,setSection]=useState("social");
  const [language,setLanguage]=useState(()=>localStorage.getItem("liorven-language")||"ar");
  useEffect(()=>{const option=LANGUAGE_OPTIONS.find(x=>x.code===language)||LANGUAGE_OPTIONS[0];document.documentElement.lang=option.code;document.documentElement.dir=option.dir;try{localStorage.setItem("liorven-language",option.code);}catch{}},[language]);
  const [socialConversationToOpen,setSocialConversationToOpen]=useState(null);
  const [socialStartTab,setSocialStartTab]=useState("inbox");
  const openCommunication=(conversationId=null,tab="inbox")=>{setSocialConversationToOpen(conversationId);setSocialStartTab(tab);setSection("social");};
  return <main className="app-shell" dir="rtl">
    <header className="topbar"><div className="brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>الحساب الاجتماعي المستقل</small></div></div>
      <div className="top-actions"><label className="language-switcher" aria-label="لغة المنصة"><span>🌐</span><select value={language} onChange={e=>setLanguage(e.target.value)}>{LANGUAGE_OPTIONS.map(item=><option key={item.code} value={item.code}>{item.label}</option>)}</select></label><button className={`btn ${section==="social"?"primary":"secondary"} small`} onClick={()=>setSection("social")}>التواصل</button><button className={`btn ${section==="profile"?"primary":"secondary"} small`} onClick={()=>setSection("profile")}>ملفي الشخصي</button><button className="btn secondary small" onClick={()=>supabase.auth.signOut()}>تسجيل الخروج</button></div>
    </header>
    <div className="content"><PlatformAdBanner surface="social" /><section className="panel">
      <div className="panel-head"><div><h1>مرحبًا بك في LIORVEN</h1><p>حسابك الاجتماعي يعمل دون الحاجة إلى إنشاء أكاديمية أو نادٍ.</p></div></div>
      <div className="social-security-note">تظهر الحسابات المؤهلة فقط وفق إعدادات الخصوصية وموافقات ولي الأمر عند الحاجة. لا تمنح مشاهدة الصفحة إذنًا تلقائيًا لعرض المحتوى الخاص أو بدء محادثة.</div>
    </section>
    {section==="profile"?<MySocialProfileSettings user={user} onOpenCommunication={openCommunication}/>:<CoreMessagingCenter user={user} initialConversationId={socialConversationToOpen} initialTab={socialStartTab} language={language} onConversationOpened={()=>setSocialConversationToOpen(null)}/>}
    </div>
  </main>;
}

function ProfileCommunicationShortcuts({user,onOpenCommunication}) {
  const [items,setItems]=useState([]);
  const [names,setNames]=useState({});
  useEffect(()=>{
    let alive=true;
    async function load(){
      if(!supabase||!user?.id)return;
      const {data,error}=await supabase.rpc("get_message_inbox");
      if(!alive)return;if(error)return;
      const rows=data||[],ids=rows.map(x=>x.conversation_id);
      const parts=ids.length?await supabase.from("conversation_participants").select("conversation_id,user_id").in("conversation_id",ids).is("left_at",null):{data:[]};
      const peers=[...new Set((parts.data||[]).filter(x=>x.user_id!==user.id).map(x=>x.user_id))];
      const profiles=peers.length?await supabase.from("profiles").select("id,display_name").in("id",peers):{data:[]};
      if(!alive)return;
      const peerByConversation={};(parts.data||[]).filter(x=>x.user_id!==user.id).forEach(x=>peerByConversation[x.conversation_id]=x.user_id);
      setNames(Object.fromEntries((profiles.data||[]).map(x=>[x.id,x.display_name||"حساب LIORVEN"])));
      setItems(rows.map(x=>({...x,peer_id:peerByConversation[x.conversation_id]})));
    }
    load();const timer=window.setInterval(load,30000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[user?.id]);
  const unread=items.reduce((sum,row)=>sum+Number(row.unread_messages_count||0),0);
  return <section className="panel profile-communication-shortcuts">
    <div className="panel-head"><div><h2>الرسائل الواردة</h2><p>{unread} رسالة غير مقروءة · الأحدث أولًا</p></div></div>
    <div className="social-actions">
      <button type="button" className="btn primary" onClick={()=>onOpenCommunication?.(null,"inbox")}><Inbox size={16}/> فتح صندوق الرسائل</button>
      <button type="button" className="btn secondary" onClick={()=>onOpenCommunication?.(null,"calls")}><Phone size={16}/> سجل المكالمات</button>
      <button type="button" className="btn secondary" onClick={()=>onOpenCommunication?.(null,"voicemail")}><Mic size={16}/> البريد الصوتي</button>
    </div>
    {items.slice(0,3).map(row=><button type="button" className="social-conversation" key={row.conversation_id} onClick={()=>onOpenCommunication?.(row.conversation_id,"inbox")}><b>{row.conversation_title||names[row.peer_id]||"محادثة LIORVEN"}</b><small>{row.last_message_body||"لا توجد رسائل بعد"}</small><small>{row.last_message_at?new Date(row.last_message_at).toLocaleString("ar-EG"):""}{Number(row.unread_messages_count)>0?" · "+row.unread_messages_count+" جديدة":""}</small></button>)}
    {!items.length&&<p className="empty-state">لا توجد رسائل واردة حتى الآن.</p>}
  </section>;
}

const SOCIAL_PROFILE_TEXT={"ar":{"title":"ملفي الشخصي","desc":"حساب دخول واحد، مع ملف مستقل لكل صفة رياضية مرتبطة به.","loading":"جارٍ تحميل بيانات الملف...","player":"صفحة اللاعب","coach":"صفحة المدرب","photographer":"صفحة المصور","imageAlt":"صورة الحساب","avatarLabel":"صورة الحساب (JPG أو PNG أو WebP، بحد أقصى 5 ميجابايت)","avatarHint":"الصورة محفوظة في مساحة خاصة، وتُعرض وفق صلاحيات الخصوصية.","avatarBusy":"جارٍ رفع الصورة...","displayName":"اسم العرض المشترك بين الصفحات","saving":"جارٍ الحفظ...","saveName":"حفظ الاسم","visibility":"ظهور الصفحة في البحث العام","private":"خاص — لا يظهر في البحث العام","public":"عام — يظهر بعد اعتماد LIORVEN وموافقة ولي الأمر عند الحاجة","savePrivacy":"حفظ إعداد الخصوصية","privacyHint":"بيانات الاتصال والمستندات الخاصة لا تظهر حتى عند اختيار الصفحة العامة. حسابات اللاعبين القُصّر لا تظهر في البحث العام دون موافقة ولي الأمر.","summary":"النبذة المهنية","summaryPlaceholder":"اكتب نبذة مختصرة عن خبرتك أو ملفك الرياضي...","chars":"حرف","saveSummary":"حفظ النبذة","coachSpecialty":"التخصص المهني للمدرب","notRegistered":"غير مسجل","coachManaged":"تعديل التخصص والمؤهلات يتم من خلال المؤسسة أو مراجعة LIORVEN.","membershipNote":"بيانات العضوية والرياضة والتخصصات المعتمدة وحالة الحساب تظل تحت إدارة المؤسسة أو مراجعة LIORVEN. صلاحيات اللاعب والمدرب منفصلة، ووجود صفحة مدرب لا يمنح وصولًا تلقائيًا لملفات اللاعبين.","noProfileData":"لا توجد بيانات ملف لعرضها.","imageFormat":"اختر صورة بصيغة JPG أو PNG أو WebP.","imageSize":"حجم الصورة يجب ألا يتجاوز 5 ميجابايت.","loginRequired":"يلزم تسجيل الدخول لرفع الصورة.","uploadSaved":"تم رفع صورة الحساب وحفظها بشكل خاص.","uploadError":"تعذر رفع صورة الحساب: ","loadRequired":"يلزم الاتصال بقاعدة البيانات لعرض ملفك الشخصي.","profileError":"تعذر تحميل الملف الشخصي: ","noEligible":"لم يتم العثور على ملف اجتماعي مؤهل لهذا الحساب.","nameError":"الاسم يجب أن يكون بين حرفين و120 حرفًا.","nameSaveError":"تعذر حفظ الاسم: ","nameSaved":"تم حفظ اسم العرض للصفحتين المرتبطتين.","privacyReadError":"تعذر قراءة إعدادات الخصوصية: ","privacySaveError":"تعذر حفظ الخصوصية: ","publicSaved":"أصبحت صفحتك قابلة للظهور في البحث العام وفق اعتماد LIORVEN وموافقة ولي الأمر عند الحاجة.","privateSaved":"أصبحت صفحتك خاصة ولا تظهر في البحث العام.","summaryLimit":"النبذة لا يمكن أن تتجاوز","summaryRole":"بيانات تخصص المدرب ومؤهلاته تدار من المؤسسة أو مراجعة LIORVEN.","summarySaveError":"تعذر حفظ النبذة: ","summarySaved":"تم حفظ النبذة المهنية.","noProfile":"لا توجد بيانات ملف لعرضها."},"en":{"title":"My profile","desc":"One sign-in account with a separate profile for each linked sports role.","loading":"Loading profile data...","player":"Player page","coach":"Coach page","photographer":"Photographer page","imageAlt":"Account photo","avatarLabel":"Account photo (JPG, PNG or WebP, up to 5 MB)","avatarHint":"The photo is stored privately and displayed according to privacy permissions.","avatarBusy":"Uploading photo...","displayName":"Display name shared across pages","saving":"Saving...","saveName":"Save name","visibility":"Visibility in public search","private":"Private — hidden from public search","public":"Public — visible after LIORVEN approval and guardian consent when required","savePrivacy":"Save privacy setting","privacyHint":"Contact details and private documents remain hidden even when the page is public. Minor players are excluded from public search without guardian consent.","summary":"Professional summary","summaryPlaceholder":"Write a short summary of your experience or sports profile...","chars":"characters","saveSummary":"Save summary","coachSpecialty":"Coach professional specialty","notRegistered":"Not registered","coachManaged":"Coach specialties and qualifications are managed by the organization or LIORVEN review.","membershipNote":"Membership, sport, approved specialties and account status remain managed by the organization or LIORVEN review. Player and coach permissions are separate; a coach page does not grant automatic access to player files.","noProfileData":"No profile data to display.","imageFormat":"Choose a JPG, PNG or WebP image.","imageSize":"Image size must not exceed 5 MB.","loginRequired":"Sign in to upload a photo.","uploadSaved":"Account photo uploaded and stored privately.","uploadError":"Could not upload account photo: ","loadRequired":"Connect to the database to view your profile.","profileError":"Could not load profile: ","noEligible":"No eligible social profile was found for this account.","nameError":"Name must be between 2 and 120 characters.","nameSaveError":"Could not save name: ","nameSaved":"Display name saved for the linked pages.","privacyReadError":"Could not read privacy settings: ","privacySaveError":"Could not save privacy: ","publicSaved":"Your page can appear in public search subject to LIORVEN approval and guardian consent when required.","privateSaved":"Your page is private and hidden from public search.","summaryLimit":"The summary cannot exceed","summaryRole":"Coach specialties and qualifications are managed by the organization or LIORVEN review.","summarySaveError":"Could not save summary: ","summarySaved":"Professional summary saved.","noProfile":"No profile data to display."},"fr":{"title":"Mon profil","desc":"Un seul compte avec un profil distinct pour chaque rôle sportif associé.","loading":"Chargement du profil...","player":"Page du joueur","coach":"Page de l’entraîneur","photographer":"Page du photographe","imageAlt":"Photo du compte","avatarLabel":"Photo du compte (JPG, PNG ou WebP, 5 Mo maximum)","avatarHint":"La photo est stockée en privé et affichée selon les autorisations de confidentialité.","avatarBusy":"Téléversement de la photo...","displayName":"Nom affiché sur les pages associées","saving":"Enregistrement...","saveName":"Enregistrer le nom","visibility":"Visibilité dans la recherche publique","private":"Privé — masqué de la recherche publique","public":"Public — visible après validation LIORVEN et accord du tuteur si nécessaire","savePrivacy":"Enregistrer la confidentialité","privacyHint":"Les coordonnées et documents privés restent masqués même si la page est publique. Les joueurs mineurs ne sont pas visibles sans accord du tuteur.","summary":"Présentation professionnelle","summaryPlaceholder":"Présentez brièvement votre expérience ou votre profil sportif...","chars":"caractères","saveSummary":"Enregistrer la présentation","coachSpecialty":"Spécialité de l’entraîneur","notRegistered":"Non renseigné","coachManaged":"Les spécialités et qualifications sont gérées par l’organisation ou LIORVEN.","membershipNote":"L’adhésion, le sport, les spécialités validées et l’état du compte restent gérés par l’organisation ou LIORVEN. Les droits du joueur et de l’entraîneur sont distincts.","noProfileData":"Aucune donnée de profil à afficher.","imageFormat":"Choisissez une image JPG, PNG ou WebP.","imageSize":"La taille de l’image ne doit pas dépasser 5 Mo.","loginRequired":"Connectez-vous pour téléverser une photo.","uploadSaved":"Photo du compte téléversée et stockée en privé.","uploadError":"Impossible de téléverser la photo : ","loadRequired":"Connectez la base de données pour afficher votre profil.","profileError":"Impossible de charger le profil : ","noEligible":"Aucun profil social admissible n’a été trouvé.","nameError":"Le nom doit contenir entre 2 et 120 caractères.","nameSaveError":"Impossible d’enregistrer le nom : ","nameSaved":"Nom affiché enregistré pour les pages associées.","privacyReadError":"Impossible de lire les paramètres de confidentialité : ","privacySaveError":"Impossible d’enregistrer la confidentialité : ","publicSaved":"Votre page peut apparaître dans la recherche publique après validation LIORVEN et accord du tuteur si nécessaire.","privateSaved":"Votre page est privée et masquée de la recherche publique.","summaryLimit":"La présentation ne peut pas dépasser","summaryRole":"Les spécialités et qualifications de l’entraîneur sont gérées par l’organisation ou LIORVEN.","summarySaveError":"Impossible d’enregistrer la présentation : ","summarySaved":"Présentation professionnelle enregistrée.","noProfile":"Aucune donnée de profil à afficher."},"es":{"title":"Mi perfil","desc":"Una sola cuenta con un perfil independiente para cada función deportiva vinculada.","loading":"Cargando datos del perfil...","player":"Página del jugador","coach":"Página del entrenador","photographer":"Página del fotógrafo","imageAlt":"Foto de la cuenta","avatarLabel":"Foto de la cuenta (JPG, PNG o WebP, máximo 5 MB)","avatarHint":"La foto se guarda en un espacio privado y se muestra según los permisos de privacidad.","avatarBusy":"Subiendo foto...","displayName":"Nombre visible compartido entre páginas","saving":"Guardando...","saveName":"Guardar nombre","visibility":"Visibilidad en la búsqueda pública","private":"Privado — oculto en la búsqueda pública","public":"Público — visible tras la aprobación de LIORVEN y del tutor cuando sea necesario","savePrivacy":"Guardar privacidad","privacyHint":"Los datos de contacto y documentos privados permanecen ocultos aunque la página sea pública. Los menores no aparecen en la búsqueda sin autorización del tutor.","summary":"Resumen profesional","summaryPlaceholder":"Escribe un breve resumen de tu experiencia o perfil deportivo...","chars":"caracteres","saveSummary":"Guardar resumen","coachSpecialty":"Especialidad profesional del entrenador","notRegistered":"No registrado","coachManaged":"Las especialidades y cualificaciones del entrenador las gestiona la organización o LIORVEN.","membershipNote":"La afiliación, el deporte, las especialidades aprobadas y el estado de la cuenta siguen bajo gestión de la organización o LIORVEN. Los permisos de jugador y entrenador son independientes.","noProfileData":"No hay datos de perfil para mostrar.","imageFormat":"Elige una imagen JPG, PNG o WebP.","imageSize":"La imagen no puede superar los 5 MB.","loginRequired":"Inicia sesión para subir una foto.","uploadSaved":"Foto de cuenta subida y guardada en privado.","uploadError":"No se pudo subir la foto: ","loadRequired":"Conecta la base de datos para ver tu perfil.","profileError":"No se pudo cargar el perfil: ","noEligible":"No se encontró un perfil social válido para esta cuenta.","nameError":"El nombre debe tener entre 2 y 120 caracteres.","nameSaveError":"No se pudo guardar el nombre: ","nameSaved":"Nombre guardado para las páginas vinculadas.","privacyReadError":"No se pudo leer la privacidad: ","privacySaveError":"No se pudo guardar la privacidad: ","publicSaved":"Tu página puede aparecer en la búsqueda pública tras la aprobación de LIORVEN y del tutor cuando corresponda.","privateSaved":"Tu página es privada y no aparece en la búsqueda pública.","summaryLimit":"El resumen no puede superar","summaryRole":"Las especialidades y cualificaciones del entrenador las gestiona la organización o LIORVEN.","summarySaveError":"No se pudo guardar el resumen: ","summarySaved":"Resumen profesional guardado.","noProfile":"No hay datos de perfil para mostrar."},"de":{"title":"Mein Profil","desc":"Ein Anmeldekonto mit eigenständigem Profil für jede verknüpfte Sportrolle.","loading":"Profildaten werden geladen...","player":"Spielerseite","coach":"Trainerseite","photographer":"Fotografenseite","imageAlt":"Kontobild","avatarLabel":"Kontobild (JPG, PNG oder WebP, maximal 5 MB)","avatarHint":"Das Bild wird privat gespeichert und gemäß den Datenschutzeinstellungen angezeigt.","avatarBusy":"Bild wird hochgeladen...","displayName":"Gemeinsamer Anzeigename für verknüpfte Seiten","saving":"Wird gespeichert...","saveName":"Namen speichern","visibility":"Sichtbarkeit in der öffentlichen Suche","private":"Privat — nicht in der öffentlichen Suche sichtbar","public":"Öffentlich — sichtbar nach LIORVEN-Freigabe und ggf. Zustimmung der Erziehungsberechtigten","savePrivacy":"Datenschutzeinstellung speichern","privacyHint":"Kontaktdaten und private Dokumente bleiben auch bei öffentlicher Seite verborgen. Minderjährige erscheinen nur mit Zustimmung der Erziehungsberechtigten in der Suche.","summary":"Berufliches Kurzprofil","summaryPlaceholder":"Beschreibe kurz deine Erfahrung oder dein Sportprofil...","chars":"Zeichen","saveSummary":"Kurzprofil speichern","coachSpecialty":"Fachgebiet des Trainers","notRegistered":"Nicht eingetragen","coachManaged":"Fachgebiete und Qualifikationen werden von der Organisation oder LIORVEN verwaltet.","membershipNote":"Mitgliedschaft, Sportart, bestätigte Fachgebiete und Kontostatus bleiben unter Verwaltung der Organisation oder LIORVEN. Spieler- und Trainerrechte sind getrennt.","noProfileData":"Keine Profildaten vorhanden.","imageFormat":"Wähle ein JPG-, PNG- oder WebP-Bild.","imageSize":"Das Bild darf höchstens 5 MB groß sein.","loginRequired":"Melde dich an, um ein Foto hochzuladen.","uploadSaved":"Kontobild hochgeladen und privat gespeichert.","uploadError":"Kontobild konnte nicht hochgeladen werden: ","loadRequired":"Verbinde die Datenbank, um dein Profil anzuzeigen.","profileError":"Profil konnte nicht geladen werden: ","noEligible":"Für dieses Konto wurde kein geeignetes soziales Profil gefunden.","nameError":"Der Name muss zwischen 2 und 120 Zeichen lang sein.","nameSaveError":"Name konnte nicht gespeichert werden: ","nameSaved":"Anzeigename für verknüpfte Seiten gespeichert.","privacyReadError":"Datenschutzeinstellungen konnten nicht gelesen werden: ","privacySaveError":"Datenschutz konnte nicht gespeichert werden: ","publicSaved":"Deine Seite kann nach LIORVEN-Freigabe und ggf. Zustimmung der Erziehungsberechtigten öffentlich erscheinen.","privateSaved":"Deine Seite ist privat und erscheint nicht in der öffentlichen Suche.","summaryLimit":"Das Kurzprofil darf nicht länger sein als","summaryRole":"Fachgebiete und Qualifikationen des Trainers werden von der Organisation oder LIORVEN verwaltet.","summarySaveError":"Kurzprofil konnte nicht gespeichert werden: ","summarySaved":"Berufliches Kurzprofil gespeichert.","noProfile":"Keine Profildaten vorhanden."},"it":{"title":"Il mio profilo","desc":"Un solo account con un profilo separato per ogni ruolo sportivo collegato.","loading":"Caricamento dati del profilo...","player":"Pagina giocatore","coach":"Pagina allenatore","photographer":"Pagina fotografo","imageAlt":"Foto account","avatarLabel":"Foto account (JPG, PNG o WebP, massimo 5 MB)","avatarHint":"La foto è archiviata in privato e mostrata secondo le autorizzazioni sulla privacy.","avatarBusy":"Caricamento foto...","displayName":"Nome visualizzato condiviso tra le pagine","saving":"Salvataggio...","saveName":"Salva nome","visibility":"Visibilità nella ricerca pubblica","private":"Privato — nascosto dalla ricerca pubblica","public":"Pubblico — visibile dopo l’approvazione LIORVEN e del tutore quando richiesta","savePrivacy":"Salva impostazione privacy","privacyHint":"I contatti e i documenti privati restano nascosti anche con pagina pubblica. I minori non appaiono nella ricerca senza il consenso del tutore.","summary":"Profilo professionale","summaryPlaceholder":"Scrivi una breve descrizione della tua esperienza o del tuo profilo sportivo...","chars":"caratteri","saveSummary":"Salva profilo","coachSpecialty":"Specialità professionale dell’allenatore","notRegistered":"Non registrato","coachManaged":"Specialità e qualifiche sono gestite dall’organizzazione o da LIORVEN.","membershipNote":"Affiliazione, sport, specialità approvate e stato dell’account restano gestiti dall’organizzazione o da LIORVEN. I permessi di giocatore e allenatore sono separati.","noProfileData":"Nessun dato del profilo da mostrare.","imageFormat":"Scegli un’immagine JPG, PNG o WebP.","imageSize":"L’immagine non può superare 5 MB.","loginRequired":"Accedi per caricare una foto.","uploadSaved":"Foto dell’account caricata e salvata in privato.","uploadError":"Impossibile caricare la foto: ","loadRequired":"Collega il database per visualizzare il profilo.","profileError":"Impossibile caricare il profilo: ","noEligible":"Nessun profilo social idoneo trovato per questo account.","nameError":"Il nome deve contenere da 2 a 120 caratteri.","nameSaveError":"Impossibile salvare il nome: ","nameSaved":"Nome visualizzato salvato per le pagine collegate.","privacyReadError":"Impossibile leggere le impostazioni privacy: ","privacySaveError":"Impossibile salvare la privacy: ","publicSaved":"La pagina può apparire nella ricerca pubblica dopo l’approvazione LIORVEN e del tutore quando necessaria.","privateSaved":"La pagina è privata e nascosta dalla ricerca pubblica.","summaryLimit":"Il profilo non può superare","summaryRole":"Specialità e qualifiche dell’allenatore sono gestite dall’organizzazione o da LIORVEN.","summarySaveError":"Impossibile salvare il profilo: ","summarySaved":"Profilo professionale salvato.","noProfile":"Nessun dato del profilo da mostrare."},"pt":{"title":"Meu perfil","desc":"Uma conta de acesso com um perfil separado para cada função esportiva vinculada.","loading":"Carregando dados do perfil...","player":"Página do jogador","coach":"Página do treinador","photographer":"Página do fotógrafo","imageAlt":"Foto da conta","avatarLabel":"Foto da conta (JPG, PNG ou WebP, até 5 MB)","avatarHint":"A foto é armazenada em privado e exibida conforme as permissões de privacidade.","avatarBusy":"Enviando foto...","displayName":"Nome de exibição compartilhado entre páginas","saving":"Salvando...","saveName":"Salvar nome","visibility":"Visibilidade na busca pública","private":"Privado — oculto na busca pública","public":"Público — visível após aprovação da LIORVEN e do responsável quando necessário","savePrivacy":"Salvar privacidade","privacyHint":"Dados de contato e documentos privados continuam ocultos mesmo com a página pública. Menores não aparecem na busca sem autorização do responsável.","summary":"Resumo profissional","summaryPlaceholder":"Escreva um breve resumo da sua experiência ou perfil esportivo...","chars":"caracteres","saveSummary":"Salvar resumo","coachSpecialty":"Especialidade profissional do treinador","notRegistered":"Não registrado","coachManaged":"Especialidades e qualificações são gerenciadas pela organização ou pela LIORVEN.","membershipNote":"Vínculo, esporte, especialidades aprovadas e status da conta continuam sob gestão da organização ou LIORVEN. As permissões de jogador e treinador são separadas.","noProfileData":"Não há dados de perfil para exibir.","imageFormat":"Escolha uma imagem JPG, PNG ou WebP.","imageSize":"A imagem não pode exceder 5 MB.","loginRequired":"Entre para enviar uma foto.","uploadSaved":"Foto da conta enviada e armazenada em privado.","uploadError":"Não foi possível enviar a foto: ","loadRequired":"Conecte o banco de dados para visualizar seu perfil.","profileError":"Não foi possível carregar o perfil: ","noEligible":"Nenhum perfil social elegível foi encontrado para esta conta.","nameError":"O nome deve ter entre 2 e 120 caracteres.","nameSaveError":"Não foi possível salvar o nome: ","nameSaved":"Nome de exibição salvo para as páginas vinculadas.","privacyReadError":"Não foi possível ler as configurações de privacidade: ","privacySaveError":"Não foi possível salvar a privacidade: ","publicSaved":"Sua página pode aparecer na busca pública após aprovação da LIORVEN e do responsável quando necessário.","privateSaved":"Sua página é privada e fica oculta na busca pública.","summaryLimit":"O resumo não pode exceder","summaryRole":"Especialidades e qualificações do treinador são gerenciadas pela organização ou pela LIORVEN.","summarySaveError":"Não foi possível salvar o resumo: ","summarySaved":"Resumo profissional salvo.","noProfile":"Não há dados de perfil para exibir."},"tr":{"title":"Profilim","desc":"Bağlı her spor rolü için ayrı profil içeren tek bir giriş hesabı.","loading":"Profil bilgileri yükleniyor...","player":"Oyuncu sayfası","coach":"Antrenör sayfası","photographer":"Fotoğrafçı sayfası","imageAlt":"Hesap fotoğrafı","avatarLabel":"Hesap fotoğrafı (JPG, PNG veya WebP, en fazla 5 MB)","avatarHint":"Fotoğraf özel alanda saklanır ve gizlilik izinlerine göre gösterilir.","avatarBusy":"Fotoğraf yükleniyor...","displayName":"Sayfalar arasında ortak görünen ad","saving":"Kaydediliyor...","saveName":"Adı kaydet","visibility":"Genel aramada görünürlük","private":"Özel — genel aramada görünmez","public":"Genel — LIORVEN onayı ve gerektiğinde veli izni sonrası görünür","savePrivacy":"Gizlilik ayarını kaydet","privacyHint":"Sayfa herkese açık olsa bile iletişim bilgileri ve özel belgeler gizli kalır. Reşit olmayan oyuncular veli izni olmadan aramada görünmez.","summary":"Profesyonel özet","summaryPlaceholder":"Deneyiminiz veya spor profiliniz hakkında kısa bilgi yazın...","chars":"karakter","saveSummary":"Özeti kaydet","coachSpecialty":"Antrenör uzmanlık alanı","notRegistered":"Kayıtlı değil","coachManaged":"Antrenör uzmanlıkları ve yeterlilikleri kuruluş veya LIORVEN tarafından yönetilir.","membershipNote":"Üyelik, spor dalı, onaylı uzmanlıklar ve hesap durumu kuruluş veya LIORVEN yönetimindedir. Oyuncu ve antrenör izinleri birbirinden ayrıdır.","noProfileData":"Gösterilecek profil verisi yok.","imageFormat":"JPG, PNG veya WebP biçiminde bir görsel seçin.","imageSize":"Görsel boyutu 5 MB'ı aşmamalıdır.","loginRequired":"Fotoğraf yüklemek için giriş yapın.","uploadSaved":"Hesap fotoğrafı yüklendi ve özel olarak saklandı.","uploadError":"Hesap fotoğrafı yüklenemedi: ","loadRequired":"Profilinizi görüntülemek için veritabanına bağlanın.","profileError":"Profil yüklenemedi: ","noEligible":"Bu hesap için uygun sosyal profil bulunamadı.","nameError":"Ad 2 ile 120 karakter arasında olmalıdır.","nameSaveError":"Ad kaydedilemedi: ","nameSaved":"Görünen ad bağlı sayfalar için kaydedildi.","privacyReadError":"Gizlilik ayarları okunamadı: ","privacySaveError":"Gizlilik kaydedilemedi: ","publicSaved":"Sayfanız LIORVEN onayı ve gerektiğinde veli izni sonrası genel aramada görünebilir.","privateSaved":"Sayfanız özeldir ve genel aramada görünmez.","summaryLimit":"Özet en fazla şu kadar karakter olabilir:","summaryRole":"Antrenör uzmanlıkları ve yeterlilikleri kuruluş veya LIORVEN tarafından yönetilir.","summarySaveError":"Özet kaydedilemedi: ","summarySaved":"Profesyonel özet kaydedildi.","noProfile":"Gösterilecek profil verisi yok."},"ru":{"title":"Мой профиль","desc":"Одна учетная запись с отдельным профилем для каждой связанной спортивной роли.","loading":"Загрузка данных профиля...","player":"Страница игрока","coach":"Страница тренера","photographer":"Страница фотографа","imageAlt":"Фото аккаунта","avatarLabel":"Фото аккаунта (JPG, PNG или WebP, до 5 МБ)","avatarHint":"Фото хранится в закрытом пространстве и отображается согласно настройкам приватности.","avatarBusy":"Загрузка фото...","displayName":"Общее отображаемое имя для страниц","saving":"Сохранение...","saveName":"Сохранить имя","visibility":"Видимость в публичном поиске","private":"Закрытый — не отображается в публичном поиске","public":"Публичный — после одобрения LIORVEN и согласия опекуна при необходимости","savePrivacy":"Сохранить настройки приватности","privacyHint":"Контакты и личные документы скрыты даже при публичной странице. Несовершеннолетние игроки не отображаются без согласия опекуна.","summary":"Профессиональная информация","summaryPlaceholder":"Кратко опишите опыт или спортивный профиль...","chars":"символов","saveSummary":"Сохранить описание","coachSpecialty":"Специализация тренера","notRegistered":"Не указано","coachManaged":"Специализации и квалификации тренера управляются организацией или LIORVEN.","membershipNote":"Членство, вид спорта, подтвержденные специализации и статус аккаунта остаются под управлением организации или LIORVEN. Права игрока и тренера разделены.","noProfileData":"Нет данных профиля для отображения.","imageFormat":"Выберите изображение JPG, PNG или WebP.","imageSize":"Размер изображения не должен превышать 5 МБ.","loginRequired":"Войдите, чтобы загрузить фото.","uploadSaved":"Фото аккаунта загружено и сохранено конфиденциально.","uploadError":"Не удалось загрузить фото: ","loadRequired":"Подключите базу данных, чтобы увидеть профиль.","profileError":"Не удалось загрузить профиль: ","noEligible":"Для этой учетной записи не найден подходящий социальный профиль.","nameError":"Имя должно содержать от 2 до 120 символов.","nameSaveError":"Не удалось сохранить имя: ","nameSaved":"Отображаемое имя сохранено для связанных страниц.","privacyReadError":"Не удалось прочитать настройки приватности: ","privacySaveError":"Не удалось сохранить приватность: ","publicSaved":"Страница может появляться в публичном поиске после одобрения LIORVEN и согласия опекуна при необходимости.","privateSaved":"Страница закрыта и не отображается в публичном поиске.","summaryLimit":"Описание не может превышать","summaryRole":"Специализации и квалификации тренера управляются организацией или LIORVEN.","summarySaveError":"Не удалось сохранить описание: ","summarySaved":"Профессиональная информация сохранена.","noProfile":"Нет данных профиля для отображения."},"zh":{"title":"我的个人资料","desc":"一个登录账户，可为关联的每种体育身份分别建立资料。","loading":"正在加载资料...","player":"球员页面","coach":"教练页面","photographer":"摄影师页面","imageAlt":"账户头像","avatarLabel":"账户头像（JPG、PNG 或 WebP，最大 5 MB）","avatarHint":"头像保存在私有空间，并根据隐私权限显示。","avatarBusy":"正在上传头像...","displayName":"各关联页面共用的显示名称","saving":"正在保存...","saveName":"保存名称","visibility":"公开搜索中的可见性","private":"私密 — 不会出现在公开搜索中","public":"公开 — 经 LIORVEN 审核并在需要时取得监护人同意后显示","savePrivacy":"保存隐私设置","privacyHint":"即使页面公开，联系方式和私人文件仍保持隐藏。未成年人未经监护人同意不会出现在公开搜索中。","summary":"专业简介","summaryPlaceholder":"简要介绍您的经验或体育资料...","chars":"个字符","saveSummary":"保存简介","coachSpecialty":"教练专业领域","notRegistered":"未登记","coachManaged":"教练专业领域和资质由所属机构或 LIORVEN 审核管理。","membershipNote":"成员关系、运动项目、已批准的专业领域和账户状态仍由机构或 LIORVEN 管理。球员与教练权限相互独立。","noProfileData":"没有可显示的资料。","imageFormat":"请选择 JPG、PNG 或 WebP 图片。","imageSize":"图片大小不得超过 5 MB。","loginRequired":"请登录后上传头像。","uploadSaved":"账户头像已上传并私密保存。","uploadError":"无法上传账户头像：","loadRequired":"请连接数据库以查看个人资料。","profileError":"无法加载个人资料：","noEligible":"未找到此账户符合条件的社交资料。","nameError":"名称长度必须为 2 至 120 个字符。","nameSaveError":"无法保存名称：","nameSaved":"关联页面的显示名称已保存。","privacyReadError":"无法读取隐私设置：","privacySaveError":"无法保存隐私设置：","publicSaved":"经 LIORVEN 审核并在需要时取得监护人同意后，您的页面可出现在公开搜索中。","privateSaved":"您的页面为私密状态，不会出现在公开搜索中。","summaryLimit":"简介长度不得超过","summaryRole":"教练专业领域和资质由机构或 LIORVEN 审核管理。","summarySaveError":"无法保存简介：","summarySaved":"专业简介已保存。","noProfile":"没有可显示的资料。"}};
function socialProfileText(language){return SOCIAL_PROFILE_TEXT[language]||SOCIAL_PROFILE_TEXT.ar;}
function MySocialProfileSettings({ user, onOpenCommunication }) {
  const language=getSavedAuthLanguage();
  const tx=socialProfileText(language);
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
  const [profileVisibility,setProfileVisibility]=useState("private");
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
    if(!allowed.includes(file.type)){setNotice(tx.imageFormat);return;}
    if(file.size>5*1024*1024){setNotice(tx.imageSize);return;}
    if(!supabase||!user?.id){setNotice(tx.loginRequired);return;}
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
      setAvatarVersion(v=>v+1);await loadAvatar();setNotice(tx.uploadSaved);
    }catch(error){setNotice(tx.uploadError+(error?.message||"Unknown error"));}
    finally{setAvatarBusy(false);}
  }
  async function loadProfile(preferredType=selectedType){
    if(!supabase||!user?.id){setLoading(false);setNotice(tx.loadRequired);return;}
    setLoading(true);
    await loadAvatar();
    const {data,error}=await supabase.rpc("get_my_social_profile");
    if(error){setNotice(tx.profileError+error.message);setProfiles([]);}
    else {
      const rows=Array.isArray(data)?data:(data?[data]:[]);
      setProfiles(rows);
      const next=rows.some(r=>r.account_type===preferredType)?preferredType:(rows[0]?.account_type||"player");
      setSelectedType(next);
      setDisplayName(rows[0]?.display_name||"");
      const chosen=rows.find(r=>r.account_type===next)||rows[0];
      setSummaryDraft(chosen?.account_type==="coach"?"":chosen?.profile_summary||"");
      if(!rows.length)setNotice(tx.noEligible);else setNotice("");
    }
    setLoading(false);
  }
  useEffect(()=>{loadProfile("player");},[user?.id]);
  useEffect(()=>{let alive=true;(async()=>{const {data,error}=await supabase.from("profiles").select("profile_visibility").eq("id",user.id).maybeSingle();if(alive&&!error)setProfileVisibility(data?.profile_visibility||"private");})();return ()=>{alive=false;};},[user?.id]);
  function chooseProfile(type){const row=profiles.find(p=>p.account_type===type);if(!row)return;setSelectedType(type);setSummaryDraft(row.account_type==="coach"?"":row.profile_summary||"");}
  async function save(){
    if(displayName.trim().length<2||displayName.trim().length>120){setNotice(tx.nameError);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("update_my_social_display_name",{p_display_name:displayName.trim()});
    if(error)setNotice(tx.nameSaveError+error.message);
    else {setNotice(tx.nameSaved);await loadProfile(selectedType);}
    setBusy(false);
  }
  async function saveProfileVisibility(){
    if(!supabase||!user?.id)return;
    setBusy(true);setNotice("");
    const {data:existing,error:readError}=await supabase.from("profiles").select("id").eq("id",user.id).maybeSingle();
    if(readError){setBusy(false);setNotice(tx.privacyReadError+readError.message);return;}
    const result=existing
      ? await supabase.from("profiles").update({profile_visibility:profileVisibility}).eq("id",user.id)
      : await supabase.from("profiles").insert({id:user.id,profile_visibility:profileVisibility});
    setBusy(false);
    setNotice(result.error?tx.privacySaveError+result.error.message:profileVisibility==="public"?tx.publicSaved:tx.privateSaved);
  }
  async function saveSummary(){
    const limit=profile?.account_type==="photographer"?1500:1200;
    if(summaryDraft.length>limit){setNotice(`${tx.summaryLimit} ${limit} ${tx.chars}.`);return;}
    if(profile?.account_type!=="player"&&profile?.account_type!=="photographer"){setNotice(tx.summaryRole);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("update_my_social_profile_summary",{p_summary:summaryDraft.trim()});
    if(error)setNotice(tx.summarySaveError+error.message);
    else {setNotice(tx.summarySaved);await loadProfile(selectedType);}
    setBusy(false);
  }
  const roleLabels={player:tx.player,coach:tx.coach,photographer:tx.photographer};
  return <>{profile&&profile.account_type!=="player"&&<ProfileCommunicationShortcuts user={user} onOpenCommunication={onOpenCommunication}/>}<section className="panel">
    <div className="panel-head"><div><h2>{tx.title}</h2><p>{tx.desc}</p></div></div>
    {loading?<p>{tx.loading}</p>:profile? <>
      {profiles.length>1&&<div className="social-tabs profile-role-tabs">{profiles.map(row=><button key={row.account_type} className={selectedType===row.account_type?"active":""} onClick={()=>chooseProfile(row.account_type)}>{roleLabels[row.account_type]||row.account_type}</button>)}</div>}
      <div className="social-profile-detail-head"><div className="social-avatar large profile-avatar-preview">{avatarUrl?<img src={`${avatarUrl}${avatarUrl.includes("?")?"&":"?"}v=${avatarVersion}`} alt={tx.imageAlt}/>:(displayName||"؟").trim().slice(0,1)}</div><div><h3>{displayName||profile.display_name}</h3><p>{roleLabels[profile.account_type]||profile.account_type}{profile.sport_name?` · ${profile.sport_name}`:""}</p></div></div>
      <div className="auth-form profile-avatar-upload"><label>{tx.avatarLabel}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} disabled={avatarBusy||busy}/></label><small>{tx.avatarHint}</small>{avatarBusy&&<small>{tx.avatarBusy}</small>}</div>
      <div className="auth-form"><label>{tx.displayName}<input value={displayName} onChange={e=>setDisplayName(e.target.value)} maxLength={120} /></label><button className="btn primary" onClick={save} disabled={busy||displayName.trim().length<2}>{busy?tx.saving:tx.saveName}</button></div>
      <div className="auth-form profile-visibility-settings"><label>{tx.visibility}<select value={profileVisibility} onChange={e=>setProfileVisibility(e.target.value)}><option value="private">{tx.private}</option><option value="public">{tx.public}</option></select></label><button type="button" className="btn secondary" onClick={saveProfileVisibility} disabled={busy}>{tx.savePrivacy}</button><small>{tx.privacyHint}</small></div>
      {profile.account_type==="player"||profile.account_type==="photographer"?<div className="auth-form profile-summary-editor"><label>{tx.summary}<textarea value={summaryDraft} onChange={e=>setSummaryDraft(e.target.value)} maxLength={profile.account_type==="photographer"?1500:1200} rows={5} placeholder={tx.summaryPlaceholder} /></label><small>{summaryDraft.length}/{profile.account_type==="photographer"?1500:1200} {tx.chars}</small><button className="btn primary" onClick={saveSummary} disabled={busy}>{busy?tx.saving:tx.saveSummary}</button></div>:<div className="social-security-note">{tx.coachSpecialty}: {profile.profile_summary||tx.notRegistered}. {tx.coachManaged}</div>}
      <div className="social-security-note">{tx.membershipNote}</div>
    </>:<p>{tx.noProfileData}</p>}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
  </section>
  {profile?.account_type==="player" && <PlayerProfileExperience user={user} profile={{...profile,display_name:displayName}} onOpenCommunication={onOpenCommunication} supabaseClient={supabase} selfProfile={true}/>}
  {profile?.account_type==="coach" && <CoachProfileExperience user={user} language={language} supabaseClient={supabase}/>}
  <GuardianCallConsentCenter user={user}/>
  </>;
}

function GuardianCallConsentCenter({ user }) {
  const [links,setLinks]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busyId,setBusyId]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    let alive=true;
    async function load(){
      if(!supabase||!user?.id){setLoading(false);return;}
      const {data,error}=await supabase.from("guardian_links")
        .select("id,player_user_id,relationship_label,can_make_calls,can_public_profile")
        .eq("guardian_user_id",user.id).eq("status","active");
      if(!alive)return;
      if(error)setNotice("تعذر تحميل موافقات ولي الأمر: "+error.message);
      else setLinks(data||[]);
      setLoading(false);
    }
    load();return ()=>{alive=false;};
  },[user?.id]);
  async function toggle(link){
    setBusyId(link.id);setNotice("");
    const {error}=await supabase.rpc("set_player_call_consent",{
      p_player_user_id:link.player_user_id,p_allow:!link.can_make_calls
    });
    setBusyId("");
    if(error){setNotice(error.message.includes("Adult players")?"بلغ اللاعب سن الرشد؛ صلاحية الموافقة أصبحت له وحده.":"تعذر تحديث موافقة المكالمات: "+error.message);return;}
    setLinks(rows=>rows.map(row=>row.id===link.id?{...row,can_make_calls:!row.can_make_calls}:row));
    setNotice(!link.can_make_calls?"تم السماح للاعب القاصر بإجراء واستقبال المكالمات.":"تم إيقاف إذن المكالمات لهذا اللاعب.");
  }
  if(loading||(!links.length&&!notice))return null;
  return <section className="panel guardian-call-consent">
    <div className="panel-head"><div><h2>موافقات ولي الأمر للمكالمات</h2><p>تظهر هنا روابط الولاية النشطة فقط. عند بلوغ اللاعب سن الرشد تنتهي سلطة الموافقة تلقائيًا.</p></div></div>
    {links.map(link=><div className="social-request" key={link.id}>
      <div><b>حساب اللاعب المرتبط</b><small>{link.relationship_label==="parent"?"ولي أمر":link.relationship_label==="legal_guardian"?"وصي قانوني":"وصي معتمد"}</small><small>{link.can_make_calls?"المكالمات مسموحة":"المكالمات غير مسموحة"}</small><small>{link.can_public_profile?"الظهور العام مسموح":"الظهور العام غير مسموح"}</small></div>
      <button className={link.can_make_calls?"btn secondary small":"btn primary small"} disabled={busyId===link.id} onClick={()=>toggle(link)}>
        {busyId===link.id?"جارٍ الحفظ...":link.can_make_calls?"إيقاف المكالمات":"السماح بالمكالمات"}
      </button>
      <button className={link.can_public_profile?"btn secondary small":"btn primary small"} disabled={busyId===link.id} onClick={async()=>{
        setBusyId(link.id);const {error}=await supabase.rpc("set_player_public_profile_consent",{p_player_user_id:link.player_user_id,p_allow:!link.can_public_profile});setBusyId("");
        if(error){setNotice(error.message.includes("Adult players")?"بلغ اللاعب سن الرشد؛ صلاحية الخصوصية أصبحت له وحده.":"تعذر تحديث إذن الظهور العام: "+error.message);return;}
        setLinks(rows=>rows.map(row=>row.id===link.id?{...row,can_public_profile:!row.can_public_profile}:row));
        setNotice(!link.can_public_profile?"تم السماح بظهور ملف اللاعب العام، إذا اختار اللاعب ذلك أيضًا.":"تم إيقاف إذن الظهور العام للاعب.");
      }}>{link.can_public_profile?"إيقاف الظهور العام":"السماح بالظهور العام"}</button>
    </div>)}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
  </section>;
}

const AUTH_TEXT = {
 ar:{login:"تسجيل الدخول",signup:"إنشاء حساب لاعب",reset:"استعادة كلمة المرور",resend:"إعادة إرسال تأكيد البريد",name:"الاسم الكامل",email:"البريد الإلكتروني",password:"كلمة المرور",newPassword:"كلمة المرور الجديدة",nameHint:"اسم اللاعب",passwordHint:"8 أحرف على الأقل",enter:"دخول",create:"إنشاء حساب اللاعب",sendReset:"إرسال رابط الاستعادة",sendConfirm:"إرسال رسالة التأكيد",working:"جارٍ التنفيذ...",saving:"جارٍ الحفظ...",save:"حفظ كلمة المرور",back:"العودة لتسجيل الدخول",newAccount:"إنشاء حساب لاعب جديد",forgot:"نسيت كلمة المرور؟",resendLink:"إعادة إرسال رسالة تأكيد البريد",demo:"استعراض النسخة التجريبية بدون حساب",foot:"التسجيل الذاتي هنا لحساب اللاعب فقط. لا يمنح الحساب صلاحيات إدارية، ولا يتطلب الانضمام موافقة النادي أو الأكاديمية.",secure:"ادخل إلى مساحة عملك الرياضية بأمان.",signupInfo:"أنشئ حساب لاعب شخصيًا. اختيار النادي أو الأكاديمية يأتي لاحقًا دون اشتراط موافقتهم.",notReady:"نظام الحسابات جاهز للربط، لكنه لا يتصل بخادم بعد.",notConfigured:"لم يتم ربط Supabase بعد. أضف إعدادات الاتصال ثم أعد تشغيل التطبيق.",shortPassword:"كلمة المرور يجب ألا تقل عن 8 أحرف.",enterEmail:"أدخل البريد الإلكتروني أولًا.",enterName:"اكتب الاسم الكامل للاعب.",resetSent:"إذا كان البريد مسجلًا، ستصلك رسالة لاستعادة كلمة المرور.",confirmSent:"إذا كان البريد لديه طلب تأكيد صالح، ستصلك رسالة تأكيد جديدة.",accountCreated:"تم إنشاء الحساب. أكمل بيانات تسجيل اللاعب.",checkEmail:"تم إنشاء طلب الحساب. افتح رسالة LIORVEN لتأكيد بريدك، ثم سجل الدخول لاستكمال بيانات اللاعب.",loggedIn:"تم تسجيل الدخول.",passwordSaved:"تم تحديث كلمة المرور بنجاح.",passwordPage:"تحديث كلمة المرور",choosePassword:"اختر كلمة مرور جديدة",noServer:"لا يمكن إنشاء حساب قبل إعداد Supabase. لم يتم تخزين أي كلمة مرور.",loading:"جارٍ التحقق من جلسة الدخول..."},
 en:{login:"Sign in",signup:"Create player account",reset:"Reset password",resend:"Resend email confirmation",name:"Full name",email:"Email address",password:"Password",newPassword:"New password",nameHint:"Player name",passwordHint:"At least 8 characters",enter:"Sign in",create:"Create player account",sendReset:"Send reset link",sendConfirm:"Send confirmation email",working:"Working...",saving:"Saving...",save:"Save password",back:"Back to sign in",newAccount:"Create a player account",forgot:"Forgot password?",resendLink:"Resend confirmation email",demo:"Explore demo without an account",foot:"Self-registration is for player accounts only. It grants no administrative permissions and does not require club or academy approval.",secure:"Access your sports workspace securely.",signupInfo:"Create your own player account. Club or academy selection comes later and does not require their approval.",notReady:"Account services are configured in the app but are not connected to a server.",notConfigured:"Supabase is not connected. Add connection settings and restart the app.",shortPassword:"Password must contain at least 8 characters.",enterEmail:"Enter your email address first.",enterName:"Enter the player's full name.",resetSent:"If this email is registered, a password reset message will be sent.",confirmSent:"If this email has a valid confirmation request, a new confirmation message will be sent.",accountCreated:"Account created. Continue with player registration details.",checkEmail:"Account request created. Open the LIORVEN email to confirm your address, then sign in to complete player details.",loggedIn:"Signed in successfully.",passwordSaved:"Password updated successfully.",passwordPage:"Update password",choosePassword:"Choose a new password",noServer:"An account cannot be created before Supabase is configured. No password was stored.",loading:"Checking your sign-in session..."},
 fr:{login:"Connexion",signup:"Créer un compte joueur",reset:"Réinitialiser le mot de passe",resend:"Renvoyer la confirmation",name:"Nom complet",email:"Adresse e-mail",password:"Mot de passe",newPassword:"Nouveau mot de passe",nameHint:"Nom du joueur",passwordHint:"8 caractères minimum",enter:"Se connecter",create:"Créer le compte joueur",sendReset:"Envoyer le lien de réinitialisation",sendConfirm:"Envoyer l’e-mail de confirmation",working:"Traitement...",saving:"Enregistrement...",save:"Enregistrer le mot de passe",back:"Retour à la connexion",newAccount:"Créer un compte joueur",forgot:"Mot de passe oublié ?",resendLink:"Renvoyer l’e-mail de confirmation",demo:"Voir la démo sans compte",foot:"L’inscription autonome concerne uniquement les joueurs. Elle ne donne aucun droit administratif et ne nécessite pas l’accord d’un club ou d’une académie.",secure:"Accédez à votre espace sportif en toute sécurité.",signupInfo:"Créez votre compte joueur. Le choix du club ou de l’académie se fera plus tard, sans approbation préalable.",notReady:"Le système de comptes est prêt à être connecté, mais aucun serveur n’est relié.",notConfigured:"Supabase n’est pas connecté. Ajoutez les paramètres puis redémarrez l’application.",shortPassword:"Le mot de passe doit contenir au moins 8 caractères.",enterEmail:"Saisissez d’abord votre adresse e-mail.",enterName:"Saisissez le nom complet du joueur.",resetSent:"Si cette adresse est enregistrée, un message de réinitialisation sera envoyé.",confirmSent:"Si une demande de confirmation valide existe, un nouvel e-mail sera envoyé.",accountCreated:"Compte créé. Complétez les informations du joueur.",checkEmail:"Demande créée. Ouvrez l’e-mail LIORVEN pour confirmer votre adresse, puis connectez-vous.",loggedIn:"Connexion réussie.",passwordSaved:"Mot de passe mis à jour.",passwordPage:"Mise à jour du mot de passe",choosePassword:"Choisissez un nouveau mot de passe",noServer:"Impossible de créer un compte avant la configuration de Supabase. Aucun mot de passe n’a été enregistré.",loading:"Vérification de la session..."},
 es:{login:"Iniciar sesión",signup:"Crear cuenta de jugador",reset:"Restablecer contraseña",resend:"Reenviar confirmación",name:"Nombre completo",email:"Correo electrónico",password:"Contraseña",newPassword:"Nueva contraseña",nameHint:"Nombre del jugador",passwordHint:"Al menos 8 caracteres",enter:"Entrar",create:"Crear cuenta de jugador",sendReset:"Enviar enlace de restablecimiento",sendConfirm:"Enviar correo de confirmación",working:"Procesando...",saving:"Guardando...",save:"Guardar contraseña",back:"Volver al inicio de sesión",newAccount:"Crear cuenta de jugador",forgot:"¿Olvidaste tu contraseña?",resendLink:"Reenviar correo de confirmación",demo:"Ver demostración sin cuenta",foot:"El registro autónomo es solo para jugadores. No concede permisos administrativos ni requiere aprobación del club o academia.",secure:"Accede de forma segura a tu espacio deportivo.",signupInfo:"Crea tu cuenta de jugador. La selección de club o academia se realiza después y no requiere su aprobación.",notReady:"El sistema de cuentas está listo para conectarse, pero aún no hay servidor conectado.",notConfigured:"Supabase no está conectado. Añade la configuración y reinicia la aplicación.",shortPassword:"La contraseña debe tener al menos 8 caracteres.",enterEmail:"Introduce primero tu correo electrónico.",enterName:"Introduce el nombre completo del jugador.",resetSent:"Si el correo está registrado, recibirás un mensaje para restablecer la contraseña.",confirmSent:"Si existe una solicitud de confirmación válida, recibirás otro correo.",accountCreated:"Cuenta creada. Completa los datos de registro del jugador.",checkEmail:"Solicitud creada. Abre el correo de LIORVEN para confirmar tu dirección y luego inicia sesión.",loggedIn:"Sesión iniciada.",passwordSaved:"Contraseña actualizada.",passwordPage:"Actualizar contraseña",choosePassword:"Elige una contraseña nueva",noServer:"No se puede crear una cuenta antes de configurar Supabase. No se guardó ninguna contraseña.",loading:"Comprobando la sesión..."},
 de:{login:"Anmelden",signup:"Spielerkonto erstellen",reset:"Passwort zurücksetzen",resend:"Bestätigung erneut senden",name:"Vollständiger Name",email:"E-Mail-Adresse",password:"Passwort",newPassword:"Neues Passwort",nameHint:"Spielername",passwordHint:"Mindestens 8 Zeichen",enter:"Anmelden",create:"Spielerkonto erstellen",sendReset:"Link zum Zurücksetzen senden",sendConfirm:"Bestätigungs-E-Mail senden",working:"Wird verarbeitet...",saving:"Wird gespeichert...",save:"Passwort speichern",back:"Zurück zur Anmeldung",newAccount:"Spielerkonto erstellen",forgot:"Passwort vergessen?",resendLink:"Bestätigungs-E-Mail erneut senden",demo:"Demo ohne Konto ansehen",foot:"Die Selbstregistrierung ist nur für Spielerkonten. Sie gewährt keine Verwaltungsrechte und erfordert keine Genehmigung eines Vereins oder einer Akademie.",secure:"Greife sicher auf deinen Sportbereich zu.",signupInfo:"Erstelle dein Spielerkonto. Verein oder Akademie kannst du später auswählen, ohne deren Zustimmung.",notReady:"Das Kontosystem ist bereit, aber noch nicht mit einem Server verbunden.",notConfigured:"Supabase ist nicht verbunden. Einstellungen hinzufügen und App neu starten.",shortPassword:"Das Passwort muss mindestens 8 Zeichen lang sein.",enterEmail:"Gib zuerst deine E-Mail-Adresse ein.",enterName:"Gib den vollständigen Namen des Spielers ein.",resetSent:"Falls die E-Mail registriert ist, erhältst du eine Nachricht zum Zurücksetzen.",confirmSent:"Falls eine gültige Bestätigungsanfrage besteht, erhältst du eine neue E-Mail.",accountCreated:"Konto erstellt. Ergänze die Spielerdaten.",checkEmail:"Anfrage erstellt. Öffne die LIORVEN-E-Mail zur Bestätigung und melde dich danach an.",loggedIn:"Erfolgreich angemeldet.",passwordSaved:"Passwort erfolgreich aktualisiert.",passwordPage:"Passwort aktualisieren",choosePassword:"Wähle ein neues Passwort",noServer:"Vor der Supabase-Konfiguration kann kein Konto erstellt werden. Es wurde kein Passwort gespeichert.",loading:"Anmeldesitzung wird geprüft..."},
 it:{login:"Accedi",signup:"Crea account giocatore",reset:"Reimposta password",resend:"Invia di nuovo la conferma",name:"Nome completo",email:"Indirizzo e-mail",password:"Password",newPassword:"Nuova password",nameHint:"Nome del giocatore",passwordHint:"Almeno 8 caratteri",enter:"Accedi",create:"Crea account giocatore",sendReset:"Invia link di ripristino",sendConfirm:"Invia e-mail di conferma",working:"Elaborazione...",saving:"Salvataggio...",save:"Salva password",back:"Torna all’accesso",newAccount:"Crea un account giocatore",forgot:"Password dimenticata?",resendLink:"Invia di nuovo l’e-mail di conferma",demo:"Visualizza demo senza account",foot:"La registrazione autonoma è solo per i giocatori. Non concede permessi amministrativi e non richiede l’approvazione di club o accademie.",secure:"Accedi in sicurezza al tuo spazio sportivo.",signupInfo:"Crea il tuo account giocatore. Club o accademia si scelgono in seguito senza approvazione preventiva.",notReady:"Il sistema account è pronto per il collegamento, ma non è connesso a un server.",notConfigured:"Supabase non è collegato. Aggiungi le impostazioni e riavvia l’app.",shortPassword:"La password deve contenere almeno 8 caratteri.",enterEmail:"Inserisci prima l’indirizzo e-mail.",enterName:"Inserisci il nome completo del giocatore.",resetSent:"Se l’e-mail è registrata, riceverai un messaggio per reimpostare la password.",confirmSent:"Se esiste una richiesta di conferma valida, riceverai una nuova e-mail.",accountCreated:"Account creato. Completa i dati del giocatore.",checkEmail:"Richiesta creata. Apri l’e-mail LIORVEN per confermare l’indirizzo, poi accedi.",loggedIn:"Accesso effettuato.",passwordSaved:"Password aggiornata.",passwordPage:"Aggiorna password",choosePassword:"Scegli una nuova password",noServer:"Non è possibile creare un account prima di configurare Supabase. Nessuna password è stata salvata.",loading:"Verifica della sessione..."},
 pt:{login:"Entrar",signup:"Criar conta de jogador",reset:"Redefinir senha",resend:"Reenviar confirmação",name:"Nome completo",email:"E-mail",password:"Senha",newPassword:"Nova senha",nameHint:"Nome do jogador",passwordHint:"Pelo menos 8 caracteres",enter:"Entrar",create:"Criar conta de jogador",sendReset:"Enviar link de redefinição",sendConfirm:"Enviar e-mail de confirmação",working:"Processando...",saving:"Salvando...",save:"Salvar senha",back:"Voltar ao login",newAccount:"Criar conta de jogador",forgot:"Esqueceu a senha?",resendLink:"Reenviar e-mail de confirmação",demo:"Ver demonstração sem conta",foot:"O cadastro próprio é apenas para jogadores. Não concede permissões administrativas nem exige aprovação de clube ou academia.",secure:"Acesse seu espaço esportivo com segurança.",signupInfo:"Crie sua conta de jogador. A escolha de clube ou academia acontece depois, sem exigir aprovação.",notReady:"O sistema de contas está pronto para conexão, mas ainda não está ligado a um servidor.",notConfigured:"Supabase não está conectado. Adicione as configurações e reinicie o aplicativo.",shortPassword:"A senha deve ter pelo menos 8 caracteres.",enterEmail:"Digite primeiro seu e-mail.",enterName:"Digite o nome completo do jogador.",resetSent:"Se o e-mail estiver cadastrado, você receberá uma mensagem para redefinir a senha.",confirmSent:"Se houver uma solicitação de confirmação válida, um novo e-mail será enviado.",accountCreated:"Conta criada. Complete os dados do jogador.",checkEmail:"Solicitação criada. Abra o e-mail da LIORVEN para confirmar seu endereço e depois entre.",loggedIn:"Login realizado.",passwordSaved:"Senha atualizada.",passwordPage:"Atualizar senha",choosePassword:"Escolha uma nova senha",noServer:"Não é possível criar uma conta antes de configurar o Supabase. Nenhuma senha foi armazenada.",loading:"Verificando a sessão..."},
 tr:{login:"Giriş yap",signup:"Oyuncu hesabı oluştur",reset:"Şifreyi sıfırla",resend:"Onayı yeniden gönder",name:"Ad soyad",email:"E-posta adresi",password:"Şifre",newPassword:"Yeni şifre",nameHint:"Oyuncunun adı",passwordHint:"En az 8 karakter",enter:"Giriş",create:"Oyuncu hesabı oluştur",sendReset:"Sıfırlama bağlantısı gönder",sendConfirm:"Onay e-postası gönder",working:"İşleniyor...",saving:"Kaydediliyor...",save:"Şifreyi kaydet",back:"Girişe dön",newAccount:"Yeni oyuncu hesabı oluştur",forgot:"Şifrenizi mi unuttunuz?",resendLink:"Onay e-postasını yeniden gönder",demo:"Hesapsız demoyu görüntüle",foot:"Kendi kendine kayıt yalnızca oyuncu hesapları içindir. Yönetim yetkisi vermez ve kulüp veya akademi onayı gerektirmez.",secure:"Spor çalışma alanınıza güvenle erişin.",signupInfo:"Kendi oyuncu hesabınızı oluşturun. Kulüp veya akademi seçimi daha sonra yapılır ve onay gerektirmez.",notReady:"Hesap sistemi bağlantıya hazır ancak henüz sunucuya bağlı değil.",notConfigured:"Supabase bağlı değil. Ayarları ekleyip uygulamayı yeniden başlatın.",shortPassword:"Şifre en az 8 karakter olmalıdır.",enterEmail:"Önce e-posta adresinizi girin.",enterName:"Oyuncunun tam adını girin.",resetSent:"E-posta kayıtlıysa şifre sıfırlama mesajı gönderilir.",confirmSent:"Geçerli bir onay isteği varsa yeni bir e-posta gönderilir.",accountCreated:"Hesap oluşturuldu. Oyuncu kayıt bilgilerini tamamlayın.",checkEmail:"İstek oluşturuldu. Adresinizi doğrulamak için LIORVEN e-postasını açın, ardından giriş yapın.",loggedIn:"Giriş başarılı.",passwordSaved:"Şifre güncellendi.",passwordPage:"Şifreyi güncelle",choosePassword:"Yeni bir şifre seçin",noServer:"Supabase yapılandırılmadan hesap oluşturulamaz. Hiçbir şifre kaydedilmedi.",loading:"Oturum kontrol ediliyor..."},
 ru:{login:"Войти",signup:"Создать аккаунт игрока",reset:"Сбросить пароль",resend:"Отправить подтверждение повторно",name:"Полное имя",email:"Электронная почта",password:"Пароль",newPassword:"Новый пароль",nameHint:"Имя игрока",passwordHint:"Не менее 8 символов",enter:"Войти",create:"Создать аккаунт игрока",sendReset:"Отправить ссылку для сброса",sendConfirm:"Отправить письмо подтверждения",working:"Выполняется...",saving:"Сохранение...",save:"Сохранить пароль",back:"Вернуться ко входу",newAccount:"Создать аккаунт игрока",forgot:"Забыли пароль?",resendLink:"Отправить письмо подтверждения повторно",demo:"Открыть демо без аккаунта",foot:"Самостоятельная регистрация предназначена только для игроков. Она не дает административных прав и не требует одобрения клуба или академии.",secure:"Безопасный доступ к спортивному пространству.",signupInfo:"Создайте аккаунт игрока. Клуб или академию можно выбрать позже без их предварительного одобрения.",notReady:"Система аккаунтов готова к подключению, но сервер еще не подключен.",notConfigured:"Supabase не подключен. Добавьте настройки и перезапустите приложение.",shortPassword:"Пароль должен содержать не менее 8 символов.",enterEmail:"Сначала введите адрес электронной почты.",enterName:"Введите полное имя игрока.",resetSent:"Если адрес зарегистрирован, будет отправлено письмо для сброса пароля.",confirmSent:"Если есть действующий запрос подтверждения, будет отправлено новое письмо.",accountCreated:"Аккаунт создан. Заполните данные игрока.",checkEmail:"Запрос создан. Откройте письмо LIORVEN для подтверждения адреса, затем войдите.",loggedIn:"Вход выполнен.",passwordSaved:"Пароль обновлен.",passwordPage:"Обновить пароль",choosePassword:"Выберите новый пароль",noServer:"Нельзя создать аккаунт до настройки Supabase. Пароль не сохранялся.",loading:"Проверка сеанса..."},
 zh:{login:"登录",signup:"创建球员账户",reset:"重置密码",resend:"重新发送确认邮件",name:"姓名",email:"电子邮箱",password:"密码",newPassword:"新密码",nameHint:"球员姓名",passwordHint:"至少 8 个字符",enter:"登录",create:"创建球员账户",sendReset:"发送重置链接",sendConfirm:"发送确认邮件",working:"处理中...",saving:"正在保存...",save:"保存密码",back:"返回登录",newAccount:"创建球员账户",forgot:"忘记密码？",resendLink:"重新发送确认邮件",demo:"无需账户体验演示",foot:"自助注册仅适用于球员账户，不授予管理权限，也不需要俱乐部或学院批准。",secure:"安全访问您的体育工作空间。",signupInfo:"创建个人球员账户。俱乐部或学院可稍后选择，无需事先批准。",notReady:"账户系统已准备连接，但尚未连接服务器。",notConfigured:"尚未连接 Supabase。请添加连接设置并重启应用。",shortPassword:"密码至少需要 8 个字符。",enterEmail:"请先输入电子邮箱。",enterName:"请输入球员全名。",resetSent:"如果该邮箱已注册，将收到密码重置邮件。",confirmSent:"如果存在有效的确认请求，将收到新的确认邮件。",accountCreated:"账户已创建。请继续填写球员注册资料。",checkEmail:"请求已创建。请打开 LIORVEN 邮件确认邮箱，然后登录完善球员资料。",loggedIn:"登录成功。",passwordSaved:"密码已更新。",passwordPage:"更新密码",choosePassword:"设置新密码",noServer:"配置 Supabase 前无法创建账户。未保存任何密码。",loading:"正在检查登录状态..."}
};
function getSavedAuthLanguage(){try{return localStorage.getItem("liorven-language")||"ar";}catch{return "ar";}}
function PasswordUpdateScreen({ onComplete, language="ar" }) {
 const lang=AUTH_TEXT[language]||AUTH_TEXT.ar, direction=language==="ar"?"rtl":"ltr";
 const [password,setPassword]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const submit=async event=>{event.preventDefault();setNotice("");if(password.length<8){setNotice(lang.shortPassword);return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)setNotice(error.message);else{setNotice(lang.passwordSaved);onComplete();}};
 return <div className="auth-screen" dir={direction}><div className="auth-card"><div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>{lang.passwordPage}</small></div></div><h1>{lang.choosePassword}</h1><form onSubmit={submit} className="auth-form"><label>{lang.newPassword}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required autoComplete="new-password"/></label><button className="btn primary auth-submit" disabled={busy}>{busy?lang.saving:lang.save}</button></form>{notice&&<p className="auth-notice" role="status">{notice}</p>}</div></div>;
}
function AuthScreen({ configured, onDemo, language="ar", onLanguageChange }) {
 const lang=AUTH_TEXT[language]||AUTH_TEXT.ar, direction=language==="ar"?"rtl":"ltr";
 const [mode,setMode]=useState("login"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[displayName,setDisplayName]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const submit=async event=>{event.preventDefault();setNotice("");if(!configured){setNotice(lang.notConfigured);return;}if((mode==="login"||mode==="signup")&&password.length<8){setNotice(lang.shortPassword);return;}if(!email.trim()){setNotice(lang.enterEmail);return;}if(mode==="signup"&&displayName.trim().length<3){setNotice(lang.enterName);return;}setBusy(true);try{let result;if(mode==="login")result=await supabase.auth.signInWithPassword({email:email.trim(),password});else if(mode==="signup")result=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:AUTH_REDIRECT_URL,data:{display_name:displayName.trim(),account_type:"player"}}});else if(mode==="reset")result=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:AUTH_REDIRECT_URL});else result=await supabase.auth.resend({type:"signup",email:email.trim(),options:{emailRedirectTo:AUTH_REDIRECT_URL}});if(result.error)throw result.error;setNotice(mode==="reset"?lang.resetSent:mode==="resend"?lang.confirmSent:mode==="signup"?(result.data?.session?lang.accountCreated:lang.checkEmail):lang.loggedIn);}catch(error){setNotice(error.message||lang.notConfigured);}finally{setBusy(false);}};
 const heading=mode==="login"?lang.login:mode==="signup"?lang.signup:mode==="reset"?lang.reset:lang.resend;
 const submitLabel=mode==="login"?lang.enter:mode==="signup"?lang.create:mode==="reset"?lang.sendReset:lang.sendConfirm;
 return <div className="auth-screen" dir={direction}><div className="auth-card"><div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>SPORTS MANAGEMENT</small></div></div><div className="auth-language"><label>{language==="ar"?"اللغة":language==="en"?"Language":language==="fr"?"Langue":language==="es"?"Idioma":language==="de"?"Sprache":language==="it"?"Lingua":language==="pt"?"Idioma":language==="tr"?"Dil":language==="ru"?"Язык":"语言"}<select value={language} onChange={e=>onLanguageChange?.(e.target.value)}><option value="ar">العربية</option><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option><option value="tr">Türkçe</option><option value="ru">Русский</option><option value="zh">中文</option></select></label></div><h1>{heading}</h1><p className="auth-sub">{configured?(mode==="signup"?lang.signupInfo:lang.secure):lang.notReady}</p>{!configured&&<div className="auth-alert">{lang.noServer}</div>}<form onSubmit={submit} className="auth-form">{mode==="signup"&&<label>{lang.name}<input type="text" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder={lang.nameHint} required minLength={3} autoComplete="name"/></label>}<label>{lang.email}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required autoComplete="email"/></label>{(mode==="login"||mode==="signup")&&<label>{lang.password}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder={lang.passwordHint} required minLength={8} autoComplete={mode==="signup"?"new-password":"current-password"}/></label>}<button className="btn primary auth-submit" disabled={busy}>{busy?lang.working:submitLabel}</button></form>{notice&&<p className="auth-notice" role="status">{notice}</p>}{!configured&&<button type="button" className="btn secondary auth-submit" onClick={onDemo}>{lang.demo}</button>}<div className="auth-links">{mode!=="login"&&<button onClick={()=>{setMode("login");setNotice("");}}>{lang.back}</button>}{mode==="login"&&<><button onClick={()=>{setMode("signup");setNotice("");}}>{lang.newAccount}</button><button onClick={()=>{setMode("reset");setNotice("");}}>{lang.forgot}</button><button onClick={()=>{setMode("resend");setNotice("");}}>{lang.resendLink}</button></>}</div><p className="auth-foot">{lang.foot}</p></div></div>;
}

const PLAYER_COUNTRIES = [["EG","مصر","+20"],["SA","السعودية","+966"],["AE","الإمارات","+971"],["KW","الكويت","+965"],["QA","قطر","+974"],["BH","البحرين","+973"],["OM","عُمان","+968"],["JO","الأردن","+962"],["PS","فلسطين","+970"],["IQ","العراق","+964"],["LB","لبنان","+961"],["SY","سوريا","+963"],["YE","اليمن","+967"],["SD","السودان","+249"],["LY","ليبيا","+218"],["TN","تونس","+216"],["DZ","الجزائر","+213"],["MA","المغرب","+212"],["US","الولايات المتحدة","+1"],["CA","كندا","+1"],["GB","المملكة المتحدة","+44"],["FR","فرنسا","+33"],["DE","ألمانيا","+49"],["ES","إسبانيا","+34"],["IT","إيطاليا","+39"],["PT","البرتغال","+351"],["TR","تركيا","+90"],["RU","روسيا","+7"],["CN","الصين","+86"],["BR","البرازيل","+55"]];
function splitInternationalPhone(value, preferredCode = "") {
  const raw = String(value || "").trim();
  if (!raw.startsWith("+")) return { code: preferredCode || "+20", number: raw.replace(/\D/g, "") };
  const codes = [...new Set([preferredCode, ...PLAYER_COUNTRIES.map(x=>x[2])].filter(Boolean))].sort((a,b)=>b.length-a.length);
  const match = codes.find(code => raw.startsWith(code));
  return match ? { code: match, number: raw.slice(match.length).replace(/\D/g, "") } : { code: preferredCode || "+20", number: raw.replace(/\D/g, "") };
}

const PLAYER_REG_TEXT={ar:{loading:"جارٍ تحميل ملف اللاعب...",file:"ملف اللاعب",welcome:"مرحبًا بك في LIORVEN",independent:"حساب اللاعب مستقل عن حسابات الأندية والأكاديميات.",nationality:"الجنسية",birthDate:"تاريخ الميلاد",position:"مركز اللعب",create:"إنشاء ملف اللاعب",status:"حالة ملفك",approved:"معتمد",rejected:"يحتاج إلى استكمال أو تعديل",review:"قيد المراجعة",incomplete:"غير مكتمل",nationalityPhone:"الجنسية وبيانات الهاتف",phoneCode:"كود دولة الهاتف",saveNationality:"حفظ بيانات الجنسية",clubTitle:"النادي الذي تلعب له",clubName:"اسم النادي",saveClub:"حفظ اسم النادي",waitingLink:"بانتظار ربط النادي",verify:"استكمال التحقق من اللاعب",email:"البريد الإلكتروني",phone:"الهاتف",confirmed:"مؤكد",unconfirmed:"غير مؤكد",docType:"نوع مستند الإثبات",identity:"إثبات هوية",birthCert:"شهادة ميلاد",guardian:"موافقة ولي الأمر",otherDoc:"مستند آخر مطلوب",documents:"المستندات المسجلة",upload:"رفع المستند بشكل خاص",chooseEntity:"اختيار النادي أو الأكاديمية",entityType:"نوع الجهة",academy:"أكاديمية",club:"نادي",entity:"الجهة",selectEntity:"اختر الجهة",branch:"فرع الأكاديمية",loadingBranches:"جارٍ تحميل الفروع...",selectBranch:"اختر الفرع",join:"انضمام مباشر دون موافقة الجهة",affiliations:"انتماءاتك المسجلة",logout:"تسجيل الخروج",emailRequired:"تأكيد بريدك الإلكتروني أولًا.",phoneRequired:"أكد رقم هاتفك أولًا.",docRequired:"ارفع مستند إثبات واحدًا على الأقل."},en:{loading:"Loading player profile...",file:"Player profile",welcome:"Welcome to LIORVEN",independent:"Your player account is separate from club and academy accounts.",nationality:"Nationality",birthDate:"Date of birth",position:"Playing position",create:"Create player profile",status:"Profile status",approved:"Approved",rejected:"Needs completion or changes",review:"Under review",incomplete:"Incomplete",nationalityPhone:"Nationality and phone details",phoneCode:"Phone country code",saveNationality:"Save nationality details",clubTitle:"Your playing club",clubName:"Club name",saveClub:"Save club name",waitingLink:"Waiting for club linkage",verify:"Complete player verification",email:"Email",phone:"Phone",confirmed:"Confirmed",unconfirmed:"Not confirmed",docType:"Proof document type",identity:"Identity document",birthCert:"Birth certificate",guardian:"Guardian authorization",otherDoc:"Other required document",documents:"Submitted documents",upload:"Upload document privately",chooseEntity:"Choose a club or academy",entityType:"Organization type",academy:"Academy",club:"Club",entity:"Organization",selectEntity:"Select organization",branch:"Academy branch",loadingBranches:"Loading branches...",selectBranch:"Select branch",join:"Join directly without organization approval",affiliations:"Your affiliations",logout:"Sign out",emailRequired:"Confirm your email first.",phoneRequired:"Verify your phone first.",docRequired:"Upload at least one proof document."},fr:{loading:"Chargement du profil...",file:"Profil du joueur",welcome:"Bienvenue sur LIORVEN",independent:"Votre compte joueur est distinct des comptes des clubs et académies.",nationality:"Nationalité",birthDate:"Date de naissance",position:"Poste de jeu",create:"Créer le profil du joueur",status:"État du profil",approved:"Approuvé",rejected:"À compléter ou modifier",review:"En cours d’examen",incomplete:"Incomplet",nationalityPhone:"Nationalité et téléphone",phoneCode:"Indicatif téléphonique",saveNationality:"Enregistrer la nationalité",clubTitle:"Votre club",clubName:"Nom du club",saveClub:"Enregistrer le club",waitingLink:"En attente du lien avec le club",verify:"Terminer la vérification",email:"E-mail",phone:"Téléphone",confirmed:"Confirmé",unconfirmed:"Non confirmé",docType:"Type de justificatif",identity:"Pièce d’identité",birthCert:"Acte de naissance",guardian:"Autorisation du tuteur",otherDoc:"Autre document requis",documents:"Documents enregistrés",upload:"Téléverser en privé",chooseEntity:"Choisir un club ou une académie",entityType:"Type d’organisme",academy:"Académie",club:"Club",entity:"Organisme",selectEntity:"Choisir l’organisme",branch:"Antenne de l’académie",loadingBranches:"Chargement des antennes...",selectBranch:"Choisir l’antenne",join:"Rejoindre sans approbation",affiliations:"Vos affiliations",logout:"Se déconnecter",emailRequired:"Confirmez d’abord votre e-mail.",phoneRequired:"Vérifiez d’abord votre téléphone.",docRequired:"Téléversez au moins un justificatif."},es:{loading:"Cargando perfil...",file:"Perfil del jugador",welcome:"Te damos la bienvenida a LIORVEN",independent:"Tu cuenta de jugador es independiente de las cuentas de clubes y academias.",nationality:"Nacionalidad",birthDate:"Fecha de nacimiento",position:"Posición de juego",create:"Crear perfil de jugador",status:"Estado del perfil",approved:"Aprobado",rejected:"Necesita completar o corregir datos",review:"En revisión",incomplete:"Incompleto",nationalityPhone:"Nacionalidad y teléfono",phoneCode:"Código telefónico del país",saveNationality:"Guardar nacionalidad",clubTitle:"Tu club",clubName:"Nombre del club",saveClub:"Guardar club",waitingLink:"Pendiente de vinculación del club",verify:"Completar verificación",email:"Correo electrónico",phone:"Teléfono",confirmed:"Confirmado",unconfirmed:"Sin confirmar",docType:"Tipo de documento",identity:"Documento de identidad",birthCert:"Certificado de nacimiento",guardian:"Autorización del tutor",otherDoc:"Otro documento requerido",documents:"Documentos registrados",upload:"Subir documento en privado",chooseEntity:"Elegir club o academia",entityType:"Tipo de entidad",academy:"Academia",club:"Club",entity:"Entidad",selectEntity:"Seleccionar entidad",branch:"Sede de la academia",loadingBranches:"Cargando sedes...",selectBranch:"Elegir sede",join:"Unirse sin aprobación",affiliations:"Tus afiliaciones",logout:"Cerrar sesión",emailRequired:"Confirma primero tu correo.",phoneRequired:"Verifica primero tu teléfono.",docRequired:"Sube al menos un documento."},de:{loading:"Profil wird geladen...",file:"Spielerprofil",welcome:"Willkommen bei LIORVEN",independent:"Dein Spielerkonto ist unabhängig von Vereins- und Akademiekonten.",nationality:"Nationalität",birthDate:"Geburtsdatum",position:"Spielposition",create:"Spielerprofil erstellen",status:"Profilstatus",approved:"Genehmigt",rejected:"Ergänzung erforderlich",review:"In Prüfung",incomplete:"Unvollständig",nationalityPhone:"Nationalität und Telefondaten",phoneCode:"Ländervorwahl",saveNationality:"Nationalität speichern",clubTitle:"Dein Verein",clubName:"Vereinsname",saveClub:"Vereinsnamen speichern",waitingLink:"Vereinsverknüpfung ausstehend",verify:"Spielerverifizierung abschließen",email:"E-Mail",phone:"Telefon",confirmed:"Bestätigt",unconfirmed:"Nicht bestätigt",docType:"Nachweisart",identity:"Identitätsnachweis",birthCert:"Geburtsurkunde",guardian:"Einverständnis des Erziehungsberechtigten",otherDoc:"Weiterer Nachweis",documents:"Eingereichte Dokumente",upload:"Dokument privat hochladen",chooseEntity:"Verein oder Akademie auswählen",entityType:"Organisationstyp",academy:"Akademie",club:"Verein",entity:"Organisation",selectEntity:"Organisation auswählen",branch:"Akademiestandort",loadingBranches:"Standorte werden geladen...",selectBranch:"Standort auswählen",join:"Direkt ohne Genehmigung beitreten",affiliations:"Zugehörigkeiten",logout:"Abmelden",emailRequired:"Bestätige zuerst deine E-Mail.",phoneRequired:"Bestätige zuerst dein Telefon.",docRequired:"Lade mindestens einen Nachweis hoch."},it:{loading:"Caricamento profilo...",file:"Profilo giocatore",welcome:"Benvenuto su LIORVEN",independent:"Il tuo account giocatore è indipendente dagli account di club e accademie.",nationality:"Nazionalità",birthDate:"Data di nascita",position:"Ruolo",create:"Crea profilo giocatore",status:"Stato del profilo",approved:"Approvato",rejected:"Da completare o correggere",review:"In revisione",incomplete:"Incompleto",nationalityPhone:"Nazionalità e telefono",phoneCode:"Prefisso telefonico",saveNationality:"Salva nazionalità",clubTitle:"Il tuo club",clubName:"Nome del club",saveClub:"Salva nome del club",waitingLink:"In attesa del collegamento",verify:"Completa la verifica",email:"E-mail",phone:"Telefono",confirmed:"Confermato",unconfirmed:"Non confermato",docType:"Tipo di documento",identity:"Documento d’identità",birthCert:"Certificato di nascita",guardian:"Autorizzazione del tutore",otherDoc:"Altro documento richiesto",documents:"Documenti registrati",upload:"Carica documento in privato",chooseEntity:"Scegli club o accademia",entityType:"Tipo di organizzazione",academy:"Accademia",club:"Club",entity:"Organizzazione",selectEntity:"Seleziona organizzazione",branch:"Sede dell’accademia",loadingBranches:"Caricamento sedi...",selectBranch:"Scegli la sede",join:"Iscriviti senza approvazione",affiliations:"Le tue affiliazioni",logout:"Esci",emailRequired:"Conferma prima la tua e-mail.",phoneRequired:"Verifica prima il telefono.",docRequired:"Carica almeno un documento."},pt:{loading:"Carregando perfil...",file:"Perfil do jogador",welcome:"Bem-vindo à LIORVEN",independent:"Sua conta de jogador é independente das contas de clubes e academias.",nationality:"Nacionalidade",birthDate:"Data de nascimento",position:"Posição",create:"Criar perfil do jogador",status:"Status do perfil",approved:"Aprovado",rejected:"Precisa de complementação",review:"Em análise",incomplete:"Incompleto",nationalityPhone:"Nacionalidade e telefone",phoneCode:"Código telefônico do país",saveNationality:"Salvar nacionalidade",clubTitle:"Seu clube",clubName:"Nome do clube",saveClub:"Salvar nome do clube",waitingLink:"Aguardando vínculo do clube",verify:"Concluir verificação",email:"E-mail",phone:"Telefone",confirmed:"Confirmado",unconfirmed:"Não confirmado",docType:"Tipo de documento",identity:"Documento de identidade",birthCert:"Certidão de nascimento",guardian:"Autorização do responsável",otherDoc:"Outro documento necessário",documents:"Documentos registrados",upload:"Enviar documento em privado",chooseEntity:"Escolher clube ou academia",entityType:"Tipo de entidade",academy:"Academia",club:"Clube",entity:"Entidade",selectEntity:"Selecionar entidade",branch:"Unidade da academia",loadingBranches:"Carregando unidades...",selectBranch:"Escolher unidade",join:"Entrar sem aprovação",affiliations:"Suas afiliações",logout:"Sair",emailRequired:"Confirme seu e-mail primeiro.",phoneRequired:"Verifique seu telefone primeiro.",docRequired:"Envie pelo menos um documento."},tr:{loading:"Oyuncu profili yükleniyor...",file:"Oyuncu profili",welcome:"LIORVEN'e hoş geldiniz",independent:"Oyuncu hesabınız kulüp ve akademi hesaplarından bağımsızdır.",nationality:"Uyruk",birthDate:"Doğum tarihi",position:"Oyun pozisyonu",create:"Oyuncu profili oluştur",status:"Profil durumu",approved:"Onaylandı",rejected:"Tamamlanması gerekiyor",review:"İncelemede",incomplete:"Eksik",nationalityPhone:"Uyruk ve telefon bilgileri",phoneCode:"Telefon ülke kodu",saveNationality:"Uyruk bilgilerini kaydet",clubTitle:"Oynadığınız kulüp",clubName:"Kulüp adı",saveClub:"Kulüp adını kaydet",waitingLink:"Kulüp bağlantısı bekleniyor",verify:"Oyuncu doğrulamasını tamamla",email:"E-posta",phone:"Telefon",confirmed:"Doğrulandı",unconfirmed:"Doğrulanmadı",docType:"Kanıt belgesi türü",identity:"Kimlik belgesi",birthCert:"Doğum belgesi",guardian:"Veli izni",otherDoc:"Diğer gerekli belge",documents:"Kayıtlı belgeler",upload:"Belgeyi özel olarak yükle",chooseEntity:"Kulüp veya akademi seç",entityType:"Kuruluş türü",academy:"Akademi",club:"Kulüp",entity:"Kuruluş",selectEntity:"Kuruluş seç",branch:"Akademi şubesi",loadingBranches:"Şubeler yükleniyor...",selectBranch:"Şube seç",join:"Onay olmadan doğrudan katıl",affiliations:"Kayıtlı bağlantılar",logout:"Çıkış yap",emailRequired:"Önce e-postanızı doğrulayın.",phoneRequired:"Önce telefonunuzu doğrulayın.",docRequired:"En az bir kanıt belgesi yükleyin."},ru:{loading:"Загрузка профиля...",file:"Профиль игрока",welcome:"Добро пожаловать в LIORVEN",independent:"Аккаунт игрока не зависит от аккаунтов клубов и академий.",nationality:"Гражданство",birthDate:"Дата рождения",position:"Игровая позиция",create:"Создать профиль игрока",status:"Статус профиля",approved:"Одобрено",rejected:"Требуется дополнение",review:"На проверке",incomplete:"Не завершено",nationalityPhone:"Гражданство и телефон",phoneCode:"Телефонный код страны",saveNationality:"Сохранить гражданство",clubTitle:"Ваш клуб",clubName:"Название клуба",saveClub:"Сохранить название клуба",waitingLink:"Ожидается связь с клубом",verify:"Завершить проверку игрока",email:"Электронная почта",phone:"Телефон",confirmed:"Подтверждено",unconfirmed:"Не подтверждено",docType:"Тип документа",identity:"Документ личности",birthCert:"Свидетельство о рождении",guardian:"Разрешение опекуна",otherDoc:"Другой документ",documents:"Зарегистрированные документы",upload:"Загрузить конфиденциально",chooseEntity:"Выбрать клуб или академию",entityType:"Тип организации",academy:"Академия",club:"Клуб",entity:"Организация",selectEntity:"Выбрать организацию",branch:"Филиал академии",loadingBranches:"Загрузка филиалов...",selectBranch:"Выбрать филиал",join:"Присоединиться без одобрения",affiliations:"Ваши связи",logout:"Выйти",emailRequired:"Сначала подтвердите электронную почту.",phoneRequired:"Сначала подтвердите телефон.",docRequired:"Загрузите хотя бы один документ."},zh:{loading:"正在加载球员资料...",file:"球员资料",welcome:"欢迎使用 LIORVEN",independent:"球员账户独立于俱乐部和学院账户。",nationality:"国籍",birthDate:"出生日期",position:"场上位置",create:"创建球员资料",status:"资料状态",approved:"已批准",rejected:"需要补充或修改",review:"审核中",incomplete:"未完成",nationalityPhone:"国籍和电话信息",phoneCode:"电话国家代码",saveNationality:"保存国籍信息",clubTitle:"所属俱乐部",clubName:"俱乐部名称",saveClub:"保存俱乐部名称",waitingLink:"等待关联俱乐部",verify:"完成球员身份验证",email:"电子邮箱",phone:"电话",confirmed:"已确认",unconfirmed:"未确认",docType:"证明文件类型",identity:"身份证明",birthCert:"出生证明",guardian:"监护人授权",otherDoc:"其他所需文件",documents:"已提交的文件",upload:"私密上传文件",chooseEntity:"选择俱乐部或学院",entityType:"机构类型",academy:"学院",club:"俱乐部",entity:"机构",selectEntity:"选择机构",branch:"学院分部",loadingBranches:"正在加载分部...",selectBranch:"选择分部",join:"无需批准即可加入",affiliations:"已登记的关联",logout:"退出登录",emailRequired:"请先确认电子邮箱。",phoneRequired:"请先验证电话号码。",docRequired:"请至少上传一份证明文件。"}};
const PLAYER_POSITION_TEXT={ar:{positionGoalkeeper:"حارس مرمى",positionRightBack:"ظهير أيمن",positionLeftBack:"ظهير أيسر",positionCenterBack:"قلب دفاع",positionDefensiveMidfielder:"وسط دفاعي",positionCentralMidfielder:"وسط ملعب",positionAttackingMidfielder:"وسط هجومي",positionRightWinger:"جناح أيمن",positionLeftWinger:"جناح أيسر",positionForward:"مهاجم"},en:{positionGoalkeeper:"Goalkeeper",positionRightBack:"Right back",positionLeftBack:"Left back",positionCenterBack:"Centre back",positionDefensiveMidfielder:"Defensive midfielder",positionCentralMidfielder:"Central midfielder",positionAttackingMidfielder:"Attacking midfielder",positionRightWinger:"Right winger",positionLeftWinger:"Left winger",positionForward:"Forward"},fr:{positionGoalkeeper:"Gardien",positionRightBack:"Arrière droit",positionLeftBack:"Arrière gauche",positionCenterBack:"Défenseur central",positionDefensiveMidfielder:"Milieu défensif",positionCentralMidfielder:"Milieu central",positionAttackingMidfielder:"Milieu offensif",positionRightWinger:"Ailier droit",positionLeftWinger:"Ailier gauche",positionForward:"Avant-centre"},es:{positionGoalkeeper:"Portero",positionRightBack:"Lateral derecho",positionLeftBack:"Lateral izquierdo",positionCenterBack:"Defensa central",positionDefensiveMidfielder:"Mediocentro defensivo",positionCentralMidfielder:"Centrocampista",positionAttackingMidfielder:"Mediapunta",positionRightWinger:"Extremo derecho",positionLeftWinger:"Extremo izquierdo",positionForward:"Delantero"},de:{positionGoalkeeper:"Torwart",positionRightBack:"Rechter Verteidiger",positionLeftBack:"Linker Verteidiger",positionCenterBack:"Innenverteidiger",positionDefensiveMidfielder:"Defensives Mittelfeld",positionCentralMidfielder:"Zentrales Mittelfeld",positionAttackingMidfielder:"Offensives Mittelfeld",positionRightWinger:"Rechter Flügel",positionLeftWinger:"Linker Flügel",positionForward:"Stürmer"},it:{positionGoalkeeper:"Portiere",positionRightBack:"Terzino destro",positionLeftBack:"Terzino sinistro",positionCenterBack:"Difensore centrale",positionDefensiveMidfielder:"Centrocampista difensivo",positionCentralMidfielder:"Centrocampista centrale",positionAttackingMidfielder:"Trequartista",positionRightWinger:"Ala destra",positionLeftWinger:"Ala sinistra",positionForward:"Attaccante"},pt:{positionGoalkeeper:"Goleiro",positionRightBack:"Lateral-direito",positionLeftBack:"Lateral-esquerdo",positionCenterBack:"Zagueiro",positionDefensiveMidfielder:"Volante",positionCentralMidfielder:"Meio-campista central",positionAttackingMidfielder:"Meia-atacante",positionRightWinger:"Ponta-direita",positionLeftWinger:"Ponta-esquerda",positionForward:"Atacante"},tr:{positionGoalkeeper:"Kaleci",positionRightBack:"Sağ bek",positionLeftBack:"Sol bek",positionCenterBack:"Stoper",positionDefensiveMidfielder:"Ön libero",positionCentralMidfielder:"Merkez orta saha",positionAttackingMidfielder:"Ofansif orta saha",positionRightWinger:"Sağ kanat",positionLeftWinger:"Sol kanat",positionForward:"Forvet"},ru:{positionGoalkeeper:"Вратарь",positionRightBack:"Правый защитник",positionLeftBack:"Левый защитник",positionCenterBack:"Центральный защитник",positionDefensiveMidfielder:"Опорный полузащитник",positionCentralMidfielder:"Центральный полузащитник",positionAttackingMidfielder:"Атакующий полузащитник",positionRightWinger:"Правый вингер",positionLeftWinger:"Левый вингер",positionForward:"Нападающий"},zh:{positionGoalkeeper:"守门员",positionRightBack:"右后卫",positionLeftBack:"左后卫",positionCenterBack:"中后卫",positionDefensiveMidfielder:"防守型中场",positionCentralMidfielder:"中前卫",positionAttackingMidfielder:"攻击型中场",positionRightWinger:"右边锋",positionLeftWinger:"左边锋",positionForward:"前锋"}};
const PLAYER_REG_EXTRA={"ar":{"clubHint":"اكتب اسم ناديك حتى لو لم يشترك بعد في LIORVEN. يظل الانتماء بانتظار الربط ولا يعني اعتماد النادي للاعب.","clubPlaceholder":"اسم ناديك الحالي","phoneCodeHint":"كود الهاتف يتبع الجنسية ويمكن تغييره إذا كان رقمك من دولة أخرى.","phonePlaceholder":"رقم الهاتف بدون كود الدولة","phoneHint":"يُضبط كود الهاتف حسب الجنسية ويمكن تغييره عند الحاجة.","smsDeferred":"تأكيد SMS مؤجل لحين إعداد خدمة الرسائل؛ لن يظهر الرقم كموثق قبل التحقق الفعلي.","document":"المستند (PDF أو JPG أو PNG)","sendReview":"إرسال ملف اللاعب لمراجعة LIORVEN","verifyInfo":"تتحقق LIORVEN من الهوية لحماية الحسابات. لا يشترط اعتماد النادي أو الأكاديمية لاختيارك أو انضمامك.","linked":"تم ربط اسم النادي من إدارة LIORVEN","needsConfirm":"يحتاج إلى تأكيد من رسالة البريد","savePhone":"حفظ الجنسية ورقم الهاتف","dateError":"أدخل تاريخ ميلاد صحيحًا.","phoneFormat":"راجع كود الدولة ورقم الهاتف بصيغة دولية صحيحة.","docSize":"الحد الأقصى لحجم المستند 10 ميجابايت.","docFormat":"الصيغ المسموحة PDF أو JPG أو PNG.","docChoose":"اختر مستند إثبات أولًا.","uploadError":"تعذر رفع المستند: ","docSaveError":"تعذر تسجيل المستند: ","docSaved":"تم رفع المستند وحفظه بشكل خاص للمراجعة.","reviewError":"تعذر إرسال التسجيل للمراجعة: ","reviewSent":"تم إرسال ملف اللاعب لمراجعة LIORVEN. لا توجد موافقة مطلوبة من النادي أو الأكاديمية.","entityRequired":"اختر النادي أو الأكاديمية أولًا.","branchRequired":"اختر فرع الأكاديمية قبل الانضمام.","joinError":"تعذر تسجيل الانضمام: ","joined":"تم تسجيل انضمامك دون انتظار موافقة النادي أو الأكاديمية.","saveMetaError":"تعذر حفظ الجنسية وكود الدولة: ","recordError":"تعذر حفظ بيانات اللاعب: ","created":"تم إنشاء ملف اللاعب. أكمل تأكيد الهاتف ومستندات إثبات الهوية لمراجعة LIORVEN.","savedMetaError":"تعذر حفظ إعدادات الجنسية وكود الدولة: ","savedMeta":"تم حفظ الجنسية وكود الدولة.","phoneError":"تعذر حفظ رقم الهاتف: ","phoneSaved":"تم حفظ الرقم بصيغته الدولية، لكنه غير مؤكد بعد.","clubNameError":"اكتب اسم النادي بطول من حرفين إلى 160 حرفًا.","clubError":"تعذر حفظ اسم النادي: ","clubSaved":"تم حفظ اسم النادي كبيان انتماء غير موثّق؛ لا يعني ذلك موافقة النادي.","smsCodeError":"أدخل رمز التحقق المكون من 6 أرقام.","smsError":"تعذر تأكيد الهاتف: ","smsDone":"تم تأكيد رقم الهاتف."},"en":{"clubHint":"Enter your club even if it has not joined LIORVEN yet. The affiliation remains pending linkage and does not imply club approval.","clubPlaceholder":"Your current club","phoneCodeHint":"The phone code follows your nationality by default and can be changed.","phonePlaceholder":"Phone number without country code","phoneHint":"The phone code follows your nationality and can be changed if needed.","smsDeferred":"SMS confirmation is deferred until messaging is configured; the number will not be marked verified before actual verification.","document":"Document (PDF, JPG or PNG)","sendReview":"Submit player profile for LIORVEN review","verifyInfo":"LIORVEN verifies identity to protect accounts. Club or academy approval is not required.","linked":"Club linked by LIORVEN administration","needsConfirm":"Email confirmation required","savePhone":"Save nationality and phone","dateError":"Enter a valid date of birth.","phoneFormat":"Check the country code and phone number in international format.","docSize":"Maximum document size is 10 MB.","docFormat":"Allowed formats: PDF, JPG or PNG.","docChoose":"Choose a proof document first.","uploadError":"Could not upload document: ","docSaveError":"Could not register document: ","docSaved":"Document uploaded and stored privately for review.","reviewError":"Could not submit registration: ","reviewSent":"Player profile submitted to LIORVEN for review. Club or academy approval is not required.","entityRequired":"Choose a club or academy first.","branchRequired":"Select an academy branch before joining.","joinError":"Could not register affiliation: ","joined":"Your affiliation was registered without waiting for club or academy approval.","saveMetaError":"Could not save nationality and country code: ","recordError":"Could not save player details: ","created":"Player profile created. Complete phone confirmation and identity documents for LIORVEN review.","savedMetaError":"Could not save nationality and country code settings: ","savedMeta":"Nationality and country code saved.","phoneError":"Could not save phone number: ","phoneSaved":"Phone saved in international format, but it is not verified yet.","clubNameError":"Enter a club name between 2 and 160 characters.","clubError":"Could not save club name: ","clubSaved":"Club name saved as an unverified affiliation; this does not mean club approval.","smsCodeError":"Enter the 6-digit verification code.","smsError":"Could not verify phone: ","smsDone":"Phone number verified."}};
function playerRegText(language){return {...(PLAYER_REG_TEXT[language]||PLAYER_REG_TEXT.ar),...(PLAYER_REG_EXTRA[language]||PLAYER_REG_EXTRA.en)};}
function PlayerSelfRegistrationStart({user}) {
  const language = getSavedAuthLanguage();
  const tx = playerRegText(language);
  const pkeys=["positionGoalkeeper","positionRightBack","positionLeftBack","positionCenterBack","positionDefensiveMidfielder","positionCentralMidfielder","positionAttackingMidfielder","positionRightWinger","positionLeftWinger","positionForward"];
  const direction = language === "ar" ? "rtl" : "ltr";
  const regionNames = useMemo(() => { try { return new Intl.DisplayNames([language], {type:"region"}); } catch { return null; } }, [language]);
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
  const savedMeta = user.user_metadata || {};
  const initialPhone = splitInternationalPhone(user.phone || "", savedMeta.phone_country_code || "");
  const [nationality,setNationality] = useState(savedMeta.nationality || "EG");
  const [phoneCountryCode,setPhoneCountryCode] = useState(savedMeta.phone_country_code || initialPhone.code);
  const [phone,setPhone] = useState(initialPhone.number);
  const [clubName,setClubName] = useState("");
  const [clubClaim,setClubClaim] = useState(null);
  const [smsCode,setSmsCode] = useState("");
  const [phoneCodeSent,setPhoneCodeSent] = useState(false);
  const [documentFile,setDocumentFile] = useState(null);
  const [documentType,setDocumentType] = useState("identity");
  const [busy,setBusy] = useState(true);
  const [notice,setNotice] = useState("");
  const positions = ["goalkeeper","right_back","left_back","center_back","defensive_midfielder","central_midfielder","attacking_midfielder","right_winger","left_winger","forward"].map((v,i)=>[v,(PLAYER_POSITION_TEXT[language]||PLAYER_POSITION_TEXT.ar)[pkeys[i]]]);
  async function refresh() {
    setBusy(true);
    const [r,e,a,d,c] = await Promise.all([
      supabase.from("player_records").select("user_id,date_of_birth,playing_position,registration_status,verified_at,rejection_reason,submitted_at,contact_phone").eq("user_id",user.id).maybeSingle(),
      supabase.rpc("get_joinable_entities"),
      supabase.from("player_affiliations").select("id,entity_type,organization_id,academy_id,status,joined_at").eq("player_user_id",user.id).order("joined_at",{ascending:false}),
      supabase.from("player_documents").select("id,document_type,review_status,rejection_reason,submitted_at").eq("player_user_id",user.id).order("submitted_at",{ascending:false}),
      supabase.rpc("get_my_player_club_claim")
    ]);
    if (r.error) setNotice(tx.uploadError+"Could not load player profile: "+r.error.message);
    else {
      setRecord(r.data || null);
      if (r.data?.contact_phone) {
        const parsed = splitInternationalPhone(r.data.contact_phone, phoneCountryCode);
        setPhoneCountryCode(parsed.code);
        setPhone(parsed.number);
      }
    }
    setEntities(!e.error && Array.isArray(e.data) ? e.data : []);
    setAffiliations(!a.error && Array.isArray(a.data) ? a.data : []);
    setDocuments(!d.error && Array.isArray(d.data) ? d.data : []);
    if(!c.error){const claim=Array.isArray(c.data)?c.data[0]||null:c.data||null;setClubClaim(claim);setClubName(claim?.club_name||"");}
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
    if(error)setNotice("Could not load academy branches: "+error.message);
    else setBranchOptions(data||[]);
  }
  async function createPlayerRecord(event) {
    event.preventDefault(); setNotice("");
    if (!birthDate || birthDate > new Date().toISOString().slice(0,10)) { setNotice(tx.dateError); return; }
    setBusy(true);
    const metaResult=await supabase.auth.updateUser({data:{...(user.user_metadata||{}),nationality,phone_country_code:phoneCountryCode}});
    if(metaResult.error){setBusy(false);setNotice(tx.saveMetaError+metaResult.error.message);return;}
    const {error} = await supabase.from("player_records").insert({
      user_id:user.id,date_of_birth:birthDate,playing_position:position,registration_status:"incomplete"
    });
    if (error) setNotice(tx.recordError+error.message);
    else setNotice(tx.created);
    await refresh();
  }
  async function saveCountryPreferences() {
    setBusy(true);setNotice("");
    const {error}=await supabase.auth.updateUser({data:{...(user.user_metadata||{}),nationality,phone_country_code:phoneCountryCode}});
    setBusy(false);
    setNotice(error ? tx.savedMetaError+error.message : tx.savedMeta);
  }
  async function saveContactPhone() {
    const localNumber=phone.replace(/\D/g,"");
    const value=phoneCountryCode+localNumber;
    if (!/^\+[1-9]\d{7,14}$/.test(value)) {setNotice(tx.phoneFormat);return;}
    setBusy(true);setNotice("");
    const metaResult=await supabase.auth.updateUser({data:{...(user.user_metadata||{}),nationality,phone_country_code:phoneCountryCode}});
    if(metaResult.error){setBusy(false);setNotice(tx.saveMetaError+metaResult.error.message);return;}
    const {error}=await supabase.from("player_records").update({contact_phone:value}).eq("user_id",user.id);
    setBusy(false);
    if(error) setNotice(tx.phoneError+error.message);
    else setNotice(tx.phoneSaved);
  }
  async function saveClubName(event) {
    event.preventDefault();
    const value=clubName.trim();
    if(value.length<2||value.length>160){setNotice(tx.clubNameError);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("save_my_player_club_claim",{p_club_name:value});
    setBusy(false);
    if(error){setNotice(tx.clubError+error.message);return;}
    setNotice(tx.clubSaved);
    await refresh();
  }
  async function verifyPhoneCode() {
    if (!/^\d{6}$/.test(smsCode.trim())) {setNotice(tx.smsCodeError);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.auth.verifyOtp({phone:phone.trim(),token:smsCode.trim(),type:"phone_change"});
    setBusy(false);
    if(error) setNotice(tx.smsError+error.message);
    else {setPhoneCodeSent(false);setNotice(tx.smsDone);}
  }
  async function uploadVerificationDocument() {
    if(!documentFile) {setNotice(tx.docChoose);return;}
    if(documentFile.size>10*1024*1024) {setNotice(tx.docSize);return;}
    if(!["application/pdf","image/jpeg","image/png"].includes(documentFile.type)) {setNotice(tx.docFormat);return;}
    const suffix=documentFile.name.split(".").pop()?.toLowerCase()||"file";
    const path=user.id+"/"+crypto.randomUUID()+"."+suffix;
    setBusy(true);setNotice("");
    const uploaded=await supabase.storage.from("liorven-player-verification").upload(path,documentFile,{upsert:false,contentType:documentFile.type});
    if(uploaded.error){setBusy(false);setNotice(tx.uploadError+uploaded.error.message);return;}
    const {error}=await supabase.from("player_documents").insert({player_user_id:user.id,document_type:documentType,storage_path:path,mime_type:documentFile.type,review_status:"pending"});
    if(error){await supabase.storage.from("liorven-player-verification").remove([path]);setNotice(tx.docSaveError+error.message);}
    else {setDocumentFile(null);setNotice(tx.docSaved);}
    await refresh();
  }
  async function submitPlayerReview() {
    if(!user.email_confirmed_at) {setNotice(tx.emailRequired);return;}
    if(!user.phone_confirmed_at) {setNotice(tx.phoneRequired);return;}
    if(!documents.some(d=>["pending","approved"].includes(d.review_status))) {setNotice(tx.docRequired);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.from("player_records").update({registration_status:"submitted"}).eq("user_id",user.id).eq("registration_status","incomplete");
    setBusy(false);
    if(error) setNotice(tx.reviewError+error.message);
    else setNotice(tx.reviewSent);
    await refresh();
  }
  async function joinEntity(event) {
    event.preventDefault();
    const entity=filteredEntities.find(x=>x.entity_id===entityId);
    if (!entity) {setNotice(tx.entityRequired);return;}
    if(entity.entity_type==="academy"&&branchOptions.length>0&&!branchId){setNotice(tx.branchRequired);return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("register_my_player_affiliation",{
      p_entity_type:entity.entity_type,p_entity_id:entity.entity_id,p_branch_id:branchId||null,p_team_id:null
    });
    setBusy(false);
    if(error) setNotice(tx.joinError+error.message);
    else {setNotice(tx.joined);await refresh();}
  }
  if (busy && !record) return <div className="auth-screen" dir={direction}><div className="auth-card"><h1>LIORVEN</h1><p>{tx.loading}</p></div></div>;
  return <div className="auth-screen" dir={direction}><div className="auth-card workspace-card">
    <div className="auth-brand"><div className="brand-mark">L</div><div><b>LIORVEN</b><small>{tx.file}</small></div></div>
    <h1>{tx.welcome}</h1>
    <p className="auth-sub">{tx.independent}</p>
    {!record ? <form className="auth-form" onSubmit={createPlayerRecord}>
      <label>{tx.nationality}
        <select value={nationality} onChange={e=>{const next=e.target.value;setNationality(next);const country=PLAYER_COUNTRIES.find(x=>x[0]===next);if(country)setPhoneCountryCode(country[2]);}}>
          {PLAYER_COUNTRIES.map(([code,name])=><option key={code} value={code}>{regionNames?.of(code)||name}</option>)}
        </select>
      </label>
      <label>{tx.birthDate}<input type="date" value={birthDate} onChange={e=>setBirthDate(e.target.value)} required max={new Date().toISOString().slice(0,10)}/></label>
      <label>{tx.position}<select value={position} onChange={e=>setPosition(e.target.value)}>{positions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <button className="btn primary auth-submit" disabled={busy}>{tx.create}</button>
    </form> : <>
      <div className="auth-alert">{tx.status}: <b>{record.registration_status==="approved"?tx.approved:record.registration_status==="rejected"?tx.rejected:record.registration_status==="submitted"||record.registration_status==="under_review"?tx.review:tx.incomplete}</b>{record.rejection_reason ? " — "+record.rejection_reason : ""}</div>
      <section className="auth-form">
        <h3>{tx.nationalityPhone}</h3>
        <label>{tx.nationality}
          <select value={nationality} onChange={e=>{const next=e.target.value;setNationality(next);const country=PLAYER_COUNTRIES.find(x=>x[0]===next);if(country)setPhoneCountryCode(country[2]);}}>
            {PLAYER_COUNTRIES.map(([code,name])=><option key={code} value={code}>{regionNames?.of(code)||name}</option>)}
          </select>
        </label>
        <label>{tx.phoneCode}
          <select value={phoneCountryCode} onChange={e=>setPhoneCountryCode(e.target.value)}>
            {[...new Map(PLAYER_COUNTRIES.map(x=>[x[2],x])).values()].map(([code,name,dial])=><option key={dial} value={dial}>{regionNames?.of(code)||name} ({dial})</option>)}
          </select>
        </label>
        <p className="auth-foot">{tx.phoneCodeHint}</p>
        <button type="button" className="btn secondary auth-submit" onClick={saveCountryPreferences} disabled={busy}>{tx.saveNationality}</button>
      </section>
      <section className="auth-form">
        <h3>{tx.clubTitle}</h3>
        <p className="auth-foot">{tx.clubHint}</p>
        <label>{tx.clubName}<input maxLength="160" value={clubName} onChange={e=>setClubName(e.target.value)} placeholder={tx.clubPlaceholder}/></label>
        <button type="button" className="btn secondary auth-submit" onClick={saveClubName} disabled={busy||clubName.trim().length<2}>{tx.saveClub}</button>
        {clubClaim&&<p className="auth-foot">{tx.status}: {clubClaim.status==="linked"?tx.linked:tx.waitingLink}{clubClaim.linked_club_name?" · "+clubClaim.linked_club_name:""}</p>}
      </section>
      {!eligible ? <>
        <h3>{tx.verify}</h3>
        <div className="auth-alert">{tx.email}: {user.email_confirmed_at?tx.confirmed:((tx.needsConfirm||tx.unconfirmed)||tx.unconfirmed)} · {tx.phone}: {user.phone_confirmed_at?tx.confirmed:tx.unconfirmed}</div>
        {!user.phone_confirmed_at && <div className="auth-form">
          <label>{tx.phone}<input type="tel" inputMode="numeric" value={phone} onChange={e=>setPhone(e.target.value.replace(/[^\d\s()-]/g,""))} placeholder={tx.phonePlaceholder} autoComplete="tel-national"/></label>
          <p className="auth-foot">{tx.phoneHint}</p>
          <button type="button" className="btn secondary auth-submit" onClick={saveContactPhone} disabled={busy}>{tx.savePhone}</button>
          <p className="auth-foot">{tx.smsDeferred}</p>
        </div>}
        <div className="auth-form">
          <label>{tx.docType}<select value={documentType} onChange={e=>setDocumentType(e.target.value)}><option value="identity">{tx.identity}</option><option value="birth_certificate">{tx.birthCert}</option><option value="guardian_authorization">{tx.guardian}</option><option value="other_required">{tx.otherDoc}</option></select></label>
          <label>{tx.document}<input type="file" accept=".pdf,image/jpeg,image/png" onChange={e=>setDocumentFile(e.target.files?.[0]||null)}/></label>
          <button type="button" className="btn secondary auth-submit" onClick={uploadVerificationDocument} disabled={busy||!documentFile}>{tx.upload}</button>
        </div>
        {documents.length>0&&<div className="auth-alert"><b>{tx.documents}</b>{documents.map(d=><p key={d.id}>{d.document_type==="identity"?tx.identity:d.document_type==="birth_certificate"?tx.birthCert:d.document_type==="guardian_authorization"?tx.guardian:tx.otherDoc} · {d.review_status==="approved"?tx.approved:d.review_status==="rejected"?tx.rejected:tx.review}{d.rejection_reason?" — "+d.rejection_reason:""}</p>)}</div>}
        <button type="button" className="btn primary auth-submit" onClick={submitPlayerReview} disabled={busy||record.registration_status==="submitted"||record.registration_status==="under_review"}>{tx.sendReview}</button>
        <p className="auth-foot">{tx.verifyInfo}</p>
      </> : <>
        <h3>{tx.chooseEntity}</h3>
        <form className="auth-form" onSubmit={joinEntity}>
          <label>{tx.entityType}<select value={entityType} onChange={e=>{setEntityType(e.target.value);setEntityId("");setBranchId("");setBranchOptions([]);}}><option value="academy">{tx.academy}</option><option value="club">{tx.club}</option></select></label>
          <label>{tx.entity}<select value={entityId} onChange={e=>chooseEntity(e.target.value)} required><option value="">{tx.selectEntity}</option>{filteredEntities.map(x=><option key={x.entity_id} value={x.entity_id}>{x.name}{x.location?" — "+x.location:""}</option>)}</select></label>
          {entityType==="academy"&&entityId&&branchOptions.length>0&&<label>{tx.branch}<select value={branchId} onChange={e=>setBranchId(e.target.value)} required disabled={branchLoading}><option value="">{branchLoading?tx.loadingBranches:tx.selectBranch}</option>{branchOptions.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>}
          <button className="btn primary auth-submit" disabled={busy}>{tx.join}</button>
        </form>
        {affiliations.length>0&&<div className="auth-alert"><b>{tx.affiliations}</b>{affiliations.map(x=><p key={x.id}>{x.entity_type==="academy"?tx.academy:tx.club} · {new Date(x.joined_at).toLocaleDateString(language==="ar"?"ar-EG":language)}</p>)}</div>}
      </>}
    </>}
    {notice&&<p className="auth-notice" role="status">{notice}</p>}
    <button className="btn secondary auth-submit" onClick={()=>supabase.auth.signOut()}>{tx.logout}</button>
  </div></div>;
}

function ClubAffiliationLinkCenter() {
  const [claims,setClaims]=useState([]);
  const [clubs,setClubs]=useState([]);
  const [selected,setSelected]=useState({});
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  async function refresh(){
    if(!supabase){setNotice("اتصال قاعدة البيانات غير متاح.");setLoading(false);return;}
    setLoading(true);
    const [a,b]=await Promise.all([
      supabase.rpc("get_pending_player_club_claims"),
      supabase.rpc("get_active_clubs_for_owner")
    ]);
    if(a.error||b.error){setNotice("تعذر تحميل طلبات ربط الأندية: "+(a.error?.message||b.error?.message));setClaims([]);setClubs([]);}
    else {setClaims(a.data||[]);setClubs(b.data||[]);setNotice("");}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[]);
  async function linkClaim(claim){
    const orgId=selected[claim.id];
    if(!orgId){setNotice("اختر النادي المشترك أولًا.");return;}
    setBusy(true);setNotice("");
    const {error}=await supabase.rpc("link_player_club_claim",{p_claim_id:claim.id,p_organization_id:orgId});
    setBusy(false);
    if(error){setNotice("تعذر ربط اللاعب بالنادي: "+error.message);return;}
    setNotice("تم ربط اسم النادي بسجل اللاعب. هذا الربط لا يمثل اعتماد النادي للاعب.");
    await refresh();
  }
  return <div className="platform-admin-page">
    <div className="page-heading"><div><div className="eyebrow">LIORVEN · CLUB AFFILIATIONS</div><h1>ربط انتماءات اللاعبين بالأندية</h1><p>يربط مالك المنصة اسم النادي الذي سجله اللاعب بالنادي المشترك، دون إنشاء حساب جديد أو ادعاء اعتماد النادي.</p></div><button className="btn secondary" onClick={refresh} disabled={loading||busy}><RefreshCw size={16}/> تحديث</button></div>
    <div className="notice"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>تنبيه الصلاحيات</b><p>اختيار النادي هنا يثبت جهة الانتماء المسجلة على LIORVEN فقط. اعتماد اللاعب رسميًا من النادي خطوة منفصلة.</p></div></div>
    {notice&&<div className="notice" role="status"><p>{notice}</p></div>}
    {loading?<section className="panel"><p>جارٍ تحميل طلبات الربط...</p></section>:<section className="panel">
      <div className="panel-head"><div><h2>انتماءات بانتظار الربط ({claims.length})</h2><p>اللاعبون الذين سجلوا اسم نادي غير مربوط بمؤسسة مشتركة بعد.</p></div></div>
      {!claims.length?<div className="empty-state">لا توجد انتماءات تنتظر الربط حاليًا.</div>:<div className="platform-org-list">{claims.map(claim=><article className="platform-org" key={claim.id}>
        <div className="platform-org-main"><b>{claim.player_name||"لاعب LIORVEN"}</b><small>النادي الذي كتبه اللاعب: {claim.club_name}</small><small>تاريخ التسجيل: {new Date(claim.created_at).toLocaleDateString("ar-EG")}</small></div>
        <div className="platform-org-actions"><select value={selected[claim.id]||""} onChange={e=>setSelected(prev=>({...prev,[claim.id]:e.target.value}))}><option value="">اختر النادي المشترك</option>{clubs.map(club=><option key={club.id} value={club.id}>{club.name}</option>)}</select><button className="btn primary" disabled={busy||!selected[claim.id]} onClick={()=>linkClaim(claim)}>ربط اللاعب بالنادي</button></div>
      </article>)}</div>}
    </section>}
  </div>;
}

function App() {
  const publicPlayerMatch = window.location.pathname.match(/^\/player\/([0-9a-f-]{36})\/?$/i);
  if (publicPlayerMatch) return <PublicPlayerPassport supabaseClient={supabase} playerId={publicPlayerMatch[1]}/>;
  return <AuthGate/>;
}

createRoot(document.getElementById("root")).render(<App/>);