export const SUPPORTED_LOCALES = [
  { code: "ar", label: "العربية", direction: "rtl" },
  { code: "en", label: "English", direction: "ltr" },
  { code: "fr", label: "Français", direction: "ltr" },
  { code: "es", label: "Español", direction: "ltr" },
  { code: "de", label: "Deutsch", direction: "ltr" },
  { code: "it", label: "Italiano", direction: "ltr" },
  { code: "pt", label: "Português", direction: "ltr" },
  { code: "tr", label: "Türkçe", direction: "ltr" },
  { code: "ru", label: "Русский", direction: "ltr" },
  { code: "zh", label: "中文", direction: "ltr" }
];

const dictionaries = {
  ar: { workspace:"مساحة العمل", mainMenu:"القائمة الرئيسية", beta:"نسخة أولية للتجربة", notifications:"مركز الإشعارات", logout:"خروج", verified:"حساب موثق", language:"لغة الواجهة", translationScope:"تتم إضافة الترجمات تدريجيًا إلى أقسام المنصة.", nav:{dashboard:"لوحة التحكم",e_academy:"الأكاديمية الإلكترونية",academies:"الأكاديميات",teams:"الفرق",players:"اللاعبون",coaches:"المدربون",social:"التواصل والرسائل",notifications:"الإشعارات",settings:"الإعدادات",platform_admin:"إدارة المنصة",access_control:"إدارة الصلاحيات",branch_reports:"تقارير الفروع",branch_scopes:"نطاقات الفروع",academy_members:"أعضاء الأكاديمية",media:"الوسائط",news:"الأخبار",support:"الدعم"}} ,
  en: { workspace:"Workspace", mainMenu:"Main menu", beta:"Preview version", notifications:"Notifications", logout:"Sign out", verified:"Verified account", language:"Interface language", translationScope:"Translations are being added section by section.", nav:{dashboard:"Dashboard",e_academy:"Digital Academy",academies:"Academies",teams:"Teams",players:"Players",coaches:"Coaches",social:"Messages & Contact",notifications:"Notifications",settings:"Settings",platform_admin:"Platform Administration",access_control:"Access Control",branch_reports:"Branch Reports",branch_scopes:"Branch Scopes",academy_members:"Academy Members",media:"Media",news:"News",support:"Support"}} ,
  fr: { workspace:"Espace de travail", mainMenu:"Menu principal", beta:"Version de prévisualisation", notifications:"Notifications", logout:"Déconnexion", verified:"Compte vérifié", language:"Langue de l’interface", translationScope:"Les traductions sont ajoutées progressivement, section par section.", nav:{dashboard:"Tableau de bord",e_academy:"Académie numérique",academies:"Académies",teams:"Équipes",players:"Joueurs",coaches:"Entraîneurs",social:"Messages et contact",notifications:"Notifications",settings:"Paramètres",platform_admin:"Administration",access_control:"Gestion des accès",branch_reports:"Rapports des antennes",branch_scopes:"Périmètres des antennes",academy_members:"Membres de l’académie",media:"Médias",news:"Actualités",support:"Assistance"}} ,
  es: { workspace:"Espacio de trabajo", mainMenu:"Menú principal", beta:"Versión preliminar", notifications:"Notificaciones", logout:"Cerrar sesión", verified:"Cuenta verificada", language:"Idioma de la interfaz", translationScope:"Las traducciones se incorporan sección por sección.", nav:{dashboard:"Panel",e_academy:"Academia digital",academies:"Academias",teams:"Equipos",players:"Jugadores",coaches:"Entrenadores",social:"Mensajes y contacto",notifications:"Notificaciones",settings:"Configuración",platform_admin:"Administración",access_control:"Control de acceso",branch_reports:"Informes de sedes",branch_scopes:"Ámbitos de sedes",academy_members:"Miembros de la academia",media:"Medios",news:"Noticias",support:"Ayuda"}} ,
  de: { workspace:"Arbeitsbereich", mainMenu:"Hauptmenü", beta:"Vorschauversion", notifications:"Benachrichtigungen", logout:"Abmelden", verified:"Verifiziertes Konto", language:"Oberflächensprache", translationScope:"Übersetzungen werden schrittweise für einzelne Bereiche ergänzt.", nav:{dashboard:"Übersicht",e_academy:"Digitale Akademie",academies:"Akademien",teams:"Teams",players:"Spieler",coaches:"Trainer",social:"Nachrichten und Kontakt",notifications:"Benachrichtigungen",settings:"Einstellungen",platform_admin:"Plattformverwaltung",access_control:"Zugriffsverwaltung",branch_reports:"Standortberichte",branch_scopes:"Standortbereiche",academy_members:"Akademiemitglieder",media:"Medien",news:"Nachrichten",support:"Support"}} ,
  it: { workspace:"Area di lavoro", mainMenu:"Menu principale", beta:"Versione di anteprima", notifications:"Notifiche", logout:"Esci", verified:"Account verificato", language:"Lingua dell’interfaccia", translationScope:"Le traduzioni vengono aggiunte gradualmente alle varie sezioni.", nav:{dashboard:"Pannello",e_academy:"Accademia digitale",academies:"Accademie",teams:"Squadre",players:"Giocatori",coaches:"Allenatori",social:"Messaggi e contatti",notifications:"Notifiche",settings:"Impostazioni",platform_admin:"Amministrazione",access_control:"Controllo accessi",branch_reports:"Rapporti sedi",branch_scopes:"Ambiti sedi",academy_members:"Membri dell’accademia",media:"Media",news:"Notizie",support:"Assistenza"}} ,
  pt: { workspace:"Espaço de trabalho", mainMenu:"Menu principal", beta:"Versão de pré-visualização", notifications:"Notificações", logout:"Sair", verified:"Conta verificada", language:"Idioma da interface", translationScope:"As traduções estão sendo adicionadas seção por seção.", nav:{dashboard:"Painel",e_academy:"Academia digital",academies:"Academias",teams:"Equipes",players:"Jogadores",coaches:"Treinadores",social:"Mensagens e contato",notifications:"Notificações",settings:"Configurações",platform_admin:"Administração",access_control:"Controle de acesso",branch_reports:"Relatórios das unidades",branch_scopes:"Escopos das unidades",academy_members:"Membros da academia",media:"Mídia",news:"Notícias",support:"Suporte"}} ,
  tr: { workspace:"Çalışma alanı", mainMenu:"Ana menü", beta:"Önizleme sürümü", notifications:"Bildirimler", logout:"Çıkış", verified:"Doğrulanmış hesap", language:"Arayüz dili", translationScope:"Çeviriler bölümlere aşamalı olarak eklenmektedir.", nav:{dashboard:"Kontrol paneli",e_academy:"Dijital Akademi",academies:"Akademiler",teams:"Takımlar",players:"Oyuncular",coaches:"Antrenörler",social:"Mesajlar ve iletişim",notifications:"Bildirimler",settings:"Ayarlar",platform_admin:"Platform yönetimi",access_control:"Erişim kontrolü",branch_reports:"Şube raporları",branch_scopes:"Şube kapsamları",academy_members:"Akademi üyeleri",media:"Medya",news:"Haberler",support:"Destek"}} ,
  ru: { workspace:"Рабочее пространство", mainMenu:"Главное меню", beta:"Предварительная версия", notifications:"Уведомления", logout:"Выйти", verified:"Подтверждённый аккаунт", language:"Язык интерфейса", translationScope:"Переводы добавляются постепенно, раздел за разделом.", nav:{dashboard:"Панель управления",e_academy:"Цифровая академия",academies:"Академии",teams:"Команды",players:"Игроки",coaches:"Тренеры",social:"Сообщения и контакты",notifications:"Уведомления",settings:"Настройки",platform_admin:"Управление платформой",access_control:"Контроль доступа",branch_reports:"Отчёты филиалов",branch_scopes:"Области филиалов",academy_members:"Участники академии",media:"Медиа",news:"Новости",support:"Поддержка"}} ,
  zh: { workspace:"工作区", mainMenu:"主菜单", beta:"预览版本", notifications:"通知", logout:"退出登录", verified:"已验证账户", language:"界面语言", translationScope:"翻译正在逐个版块逐步添加。", nav:{dashboard:"控制面板",e_academy:"数字学院",academies:"学院",teams:"球队",players:"球员",coaches:"教练",social:"消息与联系",notifications:"通知",settings:"设置",platform_admin:"平台管理",access_control:"访问控制",branch_reports:"分支报告",branch_scopes:"分支范围",academy_members:"学院成员",media:"媒体",news:"新闻",support:"支持"}}
};

export function normalizeLocale(value) {
  return SUPPORTED_LOCALES.some(locale => locale.code === value) ? value : "ar";
}

export function getLocaleDirection(locale) {
  return SUPPORTED_LOCALES.find(item => item.code === normalizeLocale(locale))?.direction || "rtl";
}

export function translate(key, locale = "ar") {
  const dictionary = dictionaries[normalizeLocale(locale)] || dictionaries.ar;
  const value = key.split(".").reduce((current, part) => current?.[part], dictionary);
  if (typeof value === "string") return value;
  const fallback = key.split(".").reduce((current, part) => current?.[part], dictionaries.ar);
  return typeof fallback === "string" ? fallback : key;
}
