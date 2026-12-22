import type { LangCode } from '../types';

export interface LanguageOption {
  code: LangCode;
  label: string;
  native: string;
  bcp47: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia', bcp47: 'id-ID' },
  { code: 'en', label: 'English', native: 'English', bcp47: 'en-GB' },
  { code: 'ms', label: 'Malay', native: 'Bahasa Melayu', bcp47: 'ms-MY' },
  { code: 'ja', label: 'Japanese', native: '日本語', bcp47: 'ja-JP' },
  { code: 'zh', label: 'Chinese', native: '简体中文', bcp47: 'zh-CN' },
  { code: 'ar', label: 'Arabic', native: 'العربية', bcp47: 'ar-SA', rtl: true },
  { code: 'es', label: 'Spanish', native: 'Español', bcp47: 'es-ES' },
  { code: 'fr', label: 'French', native: 'Français', bcp47: 'fr-FR' },
  { code: 'de', label: 'German', native: 'Deutsch', bcp47: 'de-DE' },
  { code: 'ko', label: 'Korean', native: '한국어', bcp47: 'ko-KR' },
];

export interface Dictionary {
  appName: string;
  tagline: string;
  states: {
    idle: string;
    listening: string;
    thinking: string;
    speaking: string;
    offline: string;
    error: string;
  };
  inputPlaceholder: string;
  send: string;
  stop: string;
  listen: string;
  listeningNow: string;
  welcomeTitle: string;
  welcomeBody: string;
  onlineLabel: string;
  offlineLabel: string;
  hybridLabel: string;
  personaJarvis: string;
  personaFriday: string;
  voiceOn: string;
  voiceOff: string;
  modules: {
    maps: string;
    naval: string;
    smarthome: string;
    measure: string;
    docs: string;
    media: string;
    tools: string;
    memory: string;
    settings: string;
  };
  quickChips: string[];
  settingsTabs: {
    general: string;
    voice: string;
    brain: string;
    hardware: string;
    data: string;
    install: string;
  };
  settingsSearch: string;
  installNow: string;
  installedBadge: string;
  close: string;
  save: string;
  reset: string;
  delete: string;
  exportBackup: string;
  importBackup: string;
  clearData: string;
  confirmClear: string;
  themeDark: string;
  themeLight: string;
  langLabel: string;
  layoutLabel: string;
  computeLabel: string;
  netModeLabel: string;
  voiceEngineLabel: string;
  speechRateLabel: string;
  speechPitchLabel: string;
  autoSpeakLabel: string;
  batterySaverLabel: string;
  fovLabel: string;
  testVoice: string;
  speakSampleJarvis: string;
  speakSampleFriday: string;
  noMessagesHint: string;
  clearChat: string;
  tele: {
    mode: string;
    device: string;
    cpu: string;
    ram: string;
    net: string;
    voice: string;
  };
}

const DICT_BASE: Record<LangCode, Dictionary> = {
  id: {
    appName: 'ID NAVY',
    tagline: 'Pusat Komando AI Multi-Perangkat',
    states: {
      idle: 'SIAGA',
      listening: 'MENDENGARKAN',
      thinking: 'MEMPROSES',
      speaking: 'BERBICARA',
      offline: 'MODE LURING',
      error: 'PERLU CEK',
    },
    inputPlaceholder: 'Ketik atau ucapkan perintah apa saja...',
    send: 'Kirim',
    stop: 'Hentikan',
    listen: 'Bicara',
    listeningNow: 'Bicara sekarang...',
    welcomeTitle: 'Siap Menerima Perintah',
    welcomeBody: 'Semua perintah mudah hingga kompleks diproses otomatis secara luring maupun daring. Bicara atau ketik untuk memulai.',
    onlineLabel: 'Daring',
    offlineLabel: 'Luring',
    hybridLabel: 'Hibrida',
    personaJarvis: 'JARVIS',
    personaFriday: 'FRIDAY',
    voiceOn: 'Suara Aktif',
    voiceOff: 'Suara Senyap',
    modules: {
      maps: 'Peta & Rute',
      naval: 'Taktis AL',
      smarthome: 'Rumah Pintar',
      measure: 'Ukur & LiDAR',
      docs: 'Dokumen',
      media: 'Media & VN',
      tools: 'Perangkat',
      memory: 'Memori',
      settings: 'Pengaturan',
    },
    quickChips: [
      'Buka peta & cek macet',
      'Hitung jarak laut 20 knot',
      'Nyalakan lampu ruang tamu',
      'Set timer 5 menit',
      'Ukur dimensi objek',
      'Buat catatan operasi',
    ],
    settingsTabs: {
      general: 'Umum & Bahasa',
      voice: 'Suara & Persona',
      brain: 'Otak AI & Performa',
      hardware: 'Hardware & Sensor',
      data: 'Koneksi & Data',
      install: 'Pasang Aplikasi',
    },
    settingsSearch: 'Cari pengaturan...',
    installNow: 'Pasang ID NAVY',
    installedBadge: 'Terpasang di perangkat',
    close: 'Tutup',
    save: 'Simpan',
    reset: 'Atur Ulang',
    delete: 'Hapus',
    exportBackup: 'Ekspor Cadangan',
    importBackup: 'Impor Cadangan',
    clearData: 'Hapus Data Lokal',
    confirmClear: 'Yakin ingin menghapus semua catatan, memori, timer, dan riwayat percakapan?',
    themeDark: 'Gelap',
    themeLight: 'Terang',
    langLabel: 'Bahasa Menyeluruh',
    layoutLabel: 'Tampilan Perangkat',
    computeLabel: 'Mesin GPU / CPU',
    netModeLabel: 'Mode Jaringan',
    voiceEngineLabel: 'Mesin Suara',
    speechRateLabel: 'Kecepatan Bicara',
    speechPitchLabel: 'Nada Suara',
    autoSpeakLabel: 'Balas otomatis dengan suara',
    batterySaverLabel: 'Hemat daya adaptif',
    fovLabel: 'Sudut Pandang Kamera (FOV)',
    testVoice: 'Uji Suara',
    speakSampleJarvis: 'Selamat datang kembali, Komandan. Seluruh sistem ID NAVY berada dalam kondisi optimal dan siap bertugas.',
    speakSampleFriday: 'Hai Bos, FRIDAY aktif dan semua sensor, peta, serta jaringan siap menerima perintah Anda.',
    noMessagesHint: 'Riwayat perintah muncul di sini.',
    clearChat: 'Bersihkan Chat',
    tele: { mode: 'MODE', device: 'UNIT', cpu: 'CPU', ram: 'RAM', net: 'JARINGAN', voice: 'SUARA' },
  },
  en: {
    appName: 'ID NAVY',
    tagline: 'Multi-Device AI Command Center',
    states: {
      idle: 'STANDBY',
      listening: 'LISTENING',
      thinking: 'PROCESSING',
      speaking: 'SPEAKING',
      offline: 'OFFLINE',
      error: 'CHECK',
    },
    inputPlaceholder: 'Type or speak any command...',
    send: 'Send',
    stop: 'Stop',
    listen: 'Speak',
    listeningNow: 'Listening now...',
    welcomeTitle: 'Ready for Orders',
    welcomeBody: 'Simple to complex commands are routed automatically across offline and online engines. Speak or type to begin.',
    onlineLabel: 'Online',
    offlineLabel: 'Offline',
    hybridLabel: 'Hybrid',
    personaJarvis: 'JARVIS',
    personaFriday: 'FRIDAY',
    voiceOn: 'Voice On',
    voiceOff: 'Muted',
    modules: {
      maps: 'Maps & Route',
      naval: 'Naval Ops',
      smarthome: 'Smart Home',
      measure: 'Measure AR',
      docs: 'Documents',
      media: 'Media & VN',
      tools: 'Field Tools',
      memory: 'Memory',
      settings: 'Settings',
    },
    quickChips: [
      'Open map & traffic',
      'Naval distance at 20 knots',
      'Turn on living room lights',
      'Set timer 5 minutes',
      'Measure object dimensions',
      'Create ops note',
    ],
    settingsTabs: {
      general: 'General & Language',
      voice: 'Voice & Persona',
      brain: 'AI Brain & Compute',
      hardware: 'Hardware & Sensors',
      data: 'Connectivity & Data',
      install: 'Install App',
    },
    settingsSearch: 'Search settings...',
    installNow: 'Install ID NAVY',
    installedBadge: 'Installed on device',
    close: 'Close',
    save: 'Save',
    reset: 'Reset',
    delete: 'Delete',
    exportBackup: 'Export Backup',
    importBackup: 'Import Backup',
    clearData: 'Clear Local Data',
    confirmClear: 'Clear all local notes, memories, timers, and chat history?',
    themeDark: 'Dark',
    themeLight: 'Light',
    langLabel: 'Global Language',
    layoutLabel: 'Device Layout',
    computeLabel: 'GPU / CPU Backend',
    netModeLabel: 'Network Mode',
    voiceEngineLabel: 'Voice Engine',
    speechRateLabel: 'Speech Rate',
    speechPitchLabel: 'Voice Pitch',
    autoSpeakLabel: 'Auto-speak replies',
    batterySaverLabel: 'Adaptive battery saver',
    fovLabel: 'Camera Field of View (FOV)',
    testVoice: 'Test Voice',
    speakSampleJarvis: 'Welcome back, Commander. All ID NAVY systems are nominal and standing by for your orders.',
    speakSampleFriday: 'Boss, FRIDAY is online. Sensors, charts, and smart systems are ready whenever you are.',
    noMessagesHint: 'Command history appears here.',
    clearChat: 'Clear Chat',
    tele: { mode: 'MODE', device: 'UNIT', cpu: 'CPU', ram: 'RAM', net: 'LINK', voice: 'VOICE' },
  },
  ms: {
    appName: 'ID NAVY',
    tagline: 'Pusat Arahan AI Pelbagai Peranti',
    states: { idle: 'SEDIA', listening: 'MENDENGAR', thinking: 'MEMPROSES', speaking: 'BERCAKAP', offline: 'LUAR TALIAN', error: 'SEMAK' },
    inputPlaceholder: 'Taip atau sebut sebarang arahan...',
    send: 'Hantar', stop: 'Henti', listen: 'Cakap', listeningNow: 'Mendengar...',
    welcomeTitle: 'Sedia Menerima Arahan',
    welcomeBody: 'Arahan mudah hingga kompleks diproses automatik secara luar talian atau dalam talian.',
    onlineLabel: 'Dalam Talian', offlineLabel: 'Luar Talian', hybridLabel: 'Hibrid',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: 'Suara Aktif', voiceOff: 'Senyap',
    modules: { maps: 'Peta & Laluan', naval: 'Taktis Laut', smarthome: 'Rumah Pintar', measure: 'Ukur AR', docs: 'Dokumen', media: 'Media & VN', tools: 'Alatan', memory: 'Memori', settings: 'Tetapan' },
    quickChips: ['Buka peta trafik', 'Kira jarak laut', 'Hidupkan lampu ruang tamu', 'Set pemasa 5 minit', 'Ukur dimensi objek', 'Buat nota operasi'],
    settingsTabs: { general: 'Umum & Bahasa', voice: 'Suara & Persona', brain: 'Otak AI & Prestasi', hardware: 'Perkakasan & Sensor', data: 'Data & Sambungan', install: 'Pasang Aplikasi' },
    settingsSearch: 'Cari tetapan...', installNow: 'Pasang ID NAVY', installedBadge: 'Dipasang',
    close: 'Tutup', save: 'Simpan', reset: 'Set Semula', delete: 'Padam',
    exportBackup: 'Eksport Sandaran', importBackup: 'Import Sandaran', clearData: 'Padam Data',
    confirmClear: 'Padam semua nota dan sejarah perbualan?', themeDark: 'Gelap', themeLight: 'Cerah',
    langLabel: 'Bahasa Menyeluruh', layoutLabel: 'Mod Peranti', computeLabel: 'Enjin GPU / CPU',
    netModeLabel: 'Mod Rangkaian', voiceEngineLabel: 'Enjin Suara', speechRateLabel: 'Kadar Suara',
    speechPitchLabel: 'Nada Suara', autoSpeakLabel: 'Balas suara automatik', batterySaverLabel: 'Jimat bateri',
    fovLabel: 'FOV Kamera', testVoice: 'Uji Suara',
    speakSampleJarvis: 'Selamat kembali, Komander. Semua sistem ID NAVY bersedia.',
    speakSampleFriday: 'Hai Bos, FRIDAY aktif dan sedia menerima arahan.',
    noMessagesHint: 'Sejarah arahan muncul di sini.', clearChat: 'Kosongkan',
    tele: { mode: 'MOD', device: 'UNIT', cpu: 'CPU', ram: 'RAM', net: 'RANGKAIAN', voice: 'SUARA' },
  },
  ja: {
    appName: 'ID NAVY',
    tagline: 'マルチデバイス AI 指令センター',
    states: { idle: '待機', listening: '聴取中', thinking: '処理中', speaking: '応答中', offline: 'オフライン', error: '確認' },
    inputPlaceholder: 'コマンドを入力または話してください...',
    send: '送信', stop: '停止', listen: '音声', listeningNow: '聞き取り中...',
    welcomeTitle: '指令待機中',
    welcomeBody: '簡単な指示から複雑な分析まで、オンライン・オフラインを自動切替して処理します。',
    onlineLabel: 'オンライン', offlineLabel: 'オフライン', hybridLabel: 'ハイブリッド',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: '音声オン', voiceOff: '消音',
    modules: { maps: '地図・経路', naval: '海軍戦術', smarthome: 'スマートホーム', measure: '計測・LiDAR', docs: '文書変換', media: 'メディア', tools: 'ツール', memory: 'メモリ', settings: '設定' },
    quickChips: ['地図と渋滞を開く', '20ノットの航続距離', 'リビングの照明をつける', '5分タイマー', '物体寸法を計測', '作戦メモを作成'],
    settingsTabs: { general: '一般・言語', voice: '音声・ペルソナ', brain: 'AI頭脳・性能', hardware: '機器・センサー', data: '通信・データ', install: 'インストール' },
    settingsSearch: '設定を検索...', installNow: 'ID NAVY をインストール', installedBadge: 'インストール済み',
    close: '閉じる', save: '保存', reset: 'リセット', delete: '削除',
    exportBackup: 'バックアップ出力', importBackup: 'バックアップ読込', clearData: 'データ消去',
    confirmClear: 'すべてのメモと履歴を消去しますか？', themeDark: 'ダーク', themeLight: 'ライト',
    langLabel: '全体言語', layoutLabel: '表示レイアウト', computeLabel: 'GPU / CPU エンジン',
    netModeLabel: 'ネットワークモード', voiceEngineLabel: '音声エンジン', speechRateLabel: '話速',
    speechPitchLabel: '音程', autoSpeakLabel: '自動で音声応答', batterySaverLabel: '省電力モード',
    fovLabel: 'カメラ画角 (FOV)', testVoice: '音声テスト',
    speakSampleJarvis: 'お帰りなさい、司令官。ID NAVYの全システムは正常に稼働しています。',
    speakSampleFriday: 'ボス、FRIDAY起動完了です。センサーとマップは準備万端です。',
    noMessagesHint: '履歴はここに表示されます。', clearChat: '履歴消去',
    tele: { mode: 'モード', device: '端末', cpu: 'CPU', ram: 'RAM', net: '通信', voice: '音声' },
  },
  zh: {
    appName: 'ID NAVY',
    tagline: '多设备 AI 指挥中心',
    states: { idle: '待命', listening: '聆听中', thinking: '处理中', speaking: '播报中', offline: '离线', error: '检查' },
    inputPlaceholder: '输入或说出任意指令...',
    send: '发送', stop: '停止', listen: '语音', listeningNow: '正在聆听...',
    welcomeTitle: '随时待命',
    welcomeBody: '从简单操作到复杂分析，自动在离线与在线引擎之间切换执行。',
    onlineLabel: '在线', offlineLabel: '离线', hybridLabel: '混合',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: '语音开启', voiceOff: '静音',
    modules: { maps: '地图与路况', naval: '海军战术', smarthome: '智能家居', measure: '测距与LiDAR', docs: '文档转换', media: '媒体与语音', tools: '外勤工具', memory: '记忆笔记', settings: '设置' },
    quickChips: ['打开地图查看路况', '计算20节航程', '打开客厅灯光', '设置5分钟倒计时', '测量物体尺寸', '创建作战笔记'],
    settingsTabs: { general: '通用与语言', voice: '语音与人格', brain: 'AI大脑与性能', hardware: '硬件与传感器', data: '连接与数据', install: '安装应用' },
    settingsSearch: '搜索设置...', installNow: '安装 ID NAVY', installedBadge: '已安装',
    close: '关闭', save: '保存', reset: '重置', delete: '删除',
    exportBackup: '导出备份', importBackup: '导入备份', clearData: '清空本地数据',
    confirmClear: '确定要清空所有本地笔记与对话记录吗？', themeDark: '深色', themeLight: '浅色',
    langLabel: '全局语言', layoutLabel: '设备布局', computeLabel: 'GPU / CPU 后端',
    netModeLabel: '网络模式', voiceEngineLabel: '语音引擎', speechRateLabel: '语速',
    speechPitchLabel: '音调', autoSpeakLabel: '自动语音回复', batterySaverLabel: '自适应省电',
    fovLabel: '相机视场角 (FOV)', testVoice: '测试语音',
    speakSampleJarvis: '欢迎回来，指挥官。ID NAVY 所有系统运行正常，随时听候调遣。',
    speakSampleFriday: '长官，FRIDAY 已上线。所有传感器、海图与智能设备准备就绪。',
    noMessagesHint: '指令记录将显示在此处。', clearChat: '清空对话',
    tele: { mode: '模式', device: '设备', cpu: 'CPU', ram: '内存', net: '网络', voice: '语音' },
  },
  ar: {
    appName: 'ID NAVY',
    tagline: 'مركز القيادة بالذكاء الاصطناعي',
    states: { idle: 'استعداد', listening: 'استماع', thinking: 'معالجة', speaking: 'تحدث', offline: 'دون اتصال', error: 'تحقق' },
    inputPlaceholder: 'اكتب أو تحدث بأي أمر...',
    send: 'إرسال', stop: 'إيقاف', listen: 'تحدث', listeningNow: 'جاري الاستماع...',
    welcomeTitle: 'جاهز لتلقي الأوامر',
    welcomeBody: 'تتم معالجة الأوامر البسيطة والمعقدة تلقائياً سواء عبر الإنترنت أو دون اتصال.',
    onlineLabel: 'متصل', offlineLabel: 'دون اتصال', hybridLabel: 'هجين',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: 'الصوت مفعل', voiceOff: 'مكتوم',
    modules: { maps: 'الخرائط', naval: 'البحرية', smarthome: 'المنزل الذكي', measure: 'القياس وLiDAR', docs: 'المستندات', media: 'الوسائط', tools: 'الأدوات', memory: 'الذاكرة', settings: 'الإعدادات' },
    quickChips: ['افتح الخريطة والمرور', 'احسب المسافة البحرية', 'شغّل إضاءة الصالة', 'مؤقت 5 دقائق', 'قياس أبعاد جسم', 'ملاحظة عمليات'],
    settingsTabs: { general: 'عام واللغة', voice: 'الصوت والشخصية', brain: 'الأداء والذكاء', hardware: 'الأجهزة والحساسات', data: 'البيانات والاتصال', install: 'تثبيت التطبيق' },
    settingsSearch: 'ابحث في الإعدادات...', installNow: 'تثبيت ID NAVY', installedBadge: 'مثبّت على الجهاز',
    close: 'إغلاق', save: 'حفظ', reset: 'إعادة ضبط', delete: 'حذف',
    exportBackup: 'تصدير نسخة', importBackup: 'استيراد نسخة', clearData: 'مسح البيانات',
    confirmClear: 'هل تريد مسح جميع الملاحظات والسجلات؟', themeDark: 'داكن', themeLight: 'فاتح',
    langLabel: 'اللغة الشاملة', layoutLabel: 'تخطيط الجهاز', computeLabel: 'محرك GPU / CPU',
    netModeLabel: 'وضع الشبكة', voiceEngineLabel: 'محرك الصوت', speechRateLabel: 'سرعة النطق',
    speechPitchLabel: 'نبرة الصوت', autoSpeakLabel: 'رد صوتي تلقائي', batterySaverLabel: 'توفير الطاقة',
    fovLabel: 'زاوية رؤية الكاميرا', testVoice: 'اختبار الصوت',
    speakSampleJarvis: 'مرحباً بعودتك أيها القائد. جميع أنظمة ID NAVY جاهزة للعمل.',
    speakSampleFriday: 'نظام FRIDAY نشط وجاهز لتنفيذ أوامرك فوراً.',
    noMessagesHint: 'يظهر سجل الأوامر هنا.', clearChat: 'مسح المحادثة',
    tele: { mode: 'الوضع', device: 'الجهاز', cpu: 'المعالج', ram: 'الذاكرة', net: 'الشبكة', voice: 'الصوت' },
  },
  es: {
    appName: 'ID NAVY',
    tagline: 'Centro de Mando IA Multi-Dispositivo',
    states: { idle: 'EN ESPERA', listening: 'ESCUCHANDO', thinking: 'PROCESANDO', speaking: 'HABLANDO', offline: 'SIN CONEXIÓN', error: 'REVISAR' },
    inputPlaceholder: 'Escribe o di cualquier orden...',
    send: 'Enviar', stop: 'Parar', listen: 'Hablar', listeningNow: 'Escuchando...',
    welcomeTitle: 'Listo para Órdenes',
    welcomeBody: 'Órdenes simples y complejas procesadas automáticamente en línea o sin conexión.',
    onlineLabel: 'En línea', offlineLabel: 'Sin conexión', hybridLabel: 'Híbrido',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: 'Voz Activa', voiceOff: 'Silencio',
    modules: { maps: 'Mapas y Ruta', naval: 'Ops Naval', smarthome: 'Hogar Intel.', measure: 'Medir AR', docs: 'Documentos', media: 'Media y VN', tools: 'Herramientas', memory: 'Memoria', settings: 'Ajustes' },
    quickChips: ['Abrir mapa y tráfico', 'Distancia naval 20 nudos', 'Encender luz salón', 'Temporizador 5 min', 'Medir dimensiones', 'Nueva nota táctica'],
    settingsTabs: { general: 'General e Idioma', voice: 'Voz y Persona', brain: 'Cerebro IA', hardware: 'Hardware y Sensores', data: 'Datos y Red', install: 'Instalar App' },
    settingsSearch: 'Buscar ajustes...', installNow: 'Instalar ID NAVY', installedBadge: 'Instalado',
    close: 'Cerrar', save: 'Guardar', reset: 'Restablecer', delete: 'Eliminar',
    exportBackup: 'Exportar Copia', importBackup: 'Importar Copia', clearData: 'Borrar Datos',
    confirmClear: '¿Borrar todas las notas e historial?', themeDark: 'Oscuro', themeLight: 'Claro',
    langLabel: 'Idioma Global', layoutLabel: 'Diseño de Dispositivo', computeLabel: 'Motor GPU / CPU',
    netModeLabel: 'Modo de Red', voiceEngineLabel: 'Motor de Voz', speechRateLabel: 'Velocidad',
    speechPitchLabel: 'Tono', autoSpeakLabel: 'Respuesta por voz automática', batterySaverLabel: 'Ahorro de batería',
    fovLabel: 'FOV de Cámara', testVoice: 'Probar Voz',
    speakSampleJarvis: 'Bienvenido, Comandante. Todos los sistemas de ID NAVY están listos.',
    speakSampleFriday: 'Jefe, FRIDAY en línea y listo para operar.',
    noMessagesHint: 'El historial aparece aquí.', clearChat: 'Limpiar',
    tele: { mode: 'MODO', device: 'UNIDAD', cpu: 'CPU', ram: 'RAM', net: 'RED', voice: 'VOZ' },
  },
  fr: {
    appName: 'ID NAVY',
    tagline: 'Centre de Commandement IA Multi-Appareils',
    states: { idle: 'VEILLE', listening: 'ÉCOUTE', thinking: 'TRAITEMENT', speaking: 'PARLE', offline: 'HORS LIGNE', error: 'VÉRIFIER' },
    inputPlaceholder: 'Tapez ou dictez une commande...',
    send: 'Envoyer', stop: 'Stop', listen: 'Parler', listeningNow: 'Écoute...',
    welcomeTitle: 'Prêt pour vos Ordres',
    welcomeBody: 'Commandes simples à complexes gérées automatiquement en ligne ou hors ligne.',
    onlineLabel: 'En ligne', offlineLabel: 'Hors ligne', hybridLabel: 'Hybride',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: 'Voix Active', voiceOff: 'Muet',
    modules: { maps: 'Cartes', naval: 'Ops Navales', smarthome: 'Maison', measure: 'Mesure AR', docs: 'Documents', media: 'Médias', tools: 'Outils', memory: 'Mémoire', settings: 'Réglages' },
    quickChips: ['Ouvrir carte trafic', 'Distance 20 nœuds', 'Allumer salon', 'Minuteur 5 min', 'Mesurer un objet', 'Créer une note'],
    settingsTabs: { general: 'Général & Langue', voice: 'Voix & Persona', brain: 'IA & Performance', hardware: 'Matériel & Capteurs', data: 'Données & Réseau', install: 'Installer' },
    settingsSearch: 'Rechercher...', installNow: 'Installer ID NAVY', installedBadge: 'Installé',
    close: 'Fermer', save: 'Enregistrer', reset: 'Réinitialiser', delete: 'Supprimer',
    exportBackup: 'Exporter', importBackup: 'Importer', clearData: 'Effacer',
    confirmClear: 'Effacer toutes les données locales ?', themeDark: 'Sombre', themeLight: 'Clair',
    langLabel: 'Langue Globale', layoutLabel: 'Mode Appareil', computeLabel: 'Moteur GPU / CPU',
    netModeLabel: 'Mode Réseau', voiceEngineLabel: 'Moteur Vocal', speechRateLabel: 'Vitesse',
    speechPitchLabel: 'Hauteur', autoSpeakLabel: 'Réponse vocale auto', batterySaverLabel: 'Économie énergie',
    fovLabel: 'FOV Caméra', testVoice: 'Tester la Voix',
    speakSampleJarvis: 'Bon retour, Commandant. Tous les systèmes ID NAVY sont opérationnels.',
    speakSampleFriday: 'Chef, FRIDAY est en ligne et prêt à recevoir vos instructions.',
    noMessagesHint: 'L’historique apparaît ici.', clearChat: 'Effacer',
    tele: { mode: 'MODE', device: 'UNITÉ', cpu: 'CPU', ram: 'RAM', net: 'RÉSEAU', voice: 'VOIX' },
  },
  de: {
    appName: 'ID NAVY',
    tagline: 'Multi-Geräte KI-Kommandozentrale',
    states: { idle: 'BEREIT', listening: 'HÖRT ZU', thinking: 'VERARBEITET', speaking: 'SPRICHT', offline: 'OFFLINE', error: 'PRÜFEN' },
    inputPlaceholder: 'Befehl eingeben oder sprechen...',
    send: 'Senden', stop: 'Stopp', listen: 'Sprechen', listeningNow: 'Höre zu...',
    welcomeTitle: 'Bereit für Befehle',
    welcomeBody: 'Einfache bis komplexe Befehle werden automatisch online oder offline verarbeitet.',
    onlineLabel: 'Online', offlineLabel: 'Offline', hybridLabel: 'Hybrid',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: 'Stimme An', voiceOff: 'Stumm',
    modules: { maps: 'Karten', naval: 'Marine Ops', smarthome: 'Smart Home', measure: 'Messen AR', docs: 'Dokumente', media: 'Medien', tools: 'Werkzeuge', memory: 'Speicher', settings: 'Optionen' },
    quickChips: ['Karte & Verkehr', 'Distanz 20 Knoten', 'Wohnzimmer Licht an', 'Timer 5 Minuten', 'Objekt messen', 'Notiz erstellen'],
    settingsTabs: { general: 'Allgemein & Sprache', voice: 'Stimme & Persona', brain: 'KI & Leistung', hardware: 'Hardware & Sensor', data: 'Daten & Netz', install: 'Installieren' },
    settingsSearch: 'Suche...', installNow: 'ID NAVY installieren', installedBadge: 'Installiert',
    close: 'Schließen', save: 'Speichern', reset: 'Zurücksetzen', delete: 'Löschen',
    exportBackup: 'Backup exportieren', importBackup: 'Backup laden', clearData: 'Daten löschen',
    confirmClear: 'Alle lokalen Daten löschen?', themeDark: 'Dunkel', themeLight: 'Hell',
    langLabel: 'Globale Sprache', layoutLabel: 'Gerätelayout', computeLabel: 'GPU / CPU Engine',
    netModeLabel: 'Netzwerkmodus', voiceEngineLabel: 'Sprach-Engine', speechRateLabel: 'Tempo',
    speechPitchLabel: 'Tonhöhe', autoSpeakLabel: 'Automatische Sprachausgabe', batterySaverLabel: 'Energiesparmodus',
    fovLabel: 'Kamera FOV', testVoice: 'Stimme testen',
    speakSampleJarvis: 'Willkommen zurück, Kommandant. Alle ID NAVY Systeme sind einsatzbereit.',
    speakSampleFriday: 'Boss, FRIDAY ist aktiv und bereit für Ihre Anweisungen.',
    noMessagesHint: 'Befehlsverlauf erscheint hier.', clearChat: 'Leeren',
    tele: { mode: 'MODUS', device: 'GERÄT', cpu: 'CPU', ram: 'RAM', net: 'NETZ', voice: 'STIMME' },
  },
  ko: {
    appName: 'ID NAVY',
    tagline: '멀티 디바이스 AI 지휘 센터',
    states: { idle: '대기', listening: '듣는 중', thinking: '처리 중', speaking: '응답 중', offline: '오프라인', error: '확인' },
    inputPlaceholder: '명령을 입력하거나 말하세요...',
    send: '전송', stop: '정지', listen: '음성', listeningNow: '듣고 있습니다...',
    welcomeTitle: '명령 대기 중',
    welcomeBody: '간단한 제어부터 복잡한 분석까지 온라인·오프라인 엔진이 자동 처리합니다.',
    onlineLabel: '온라인', offlineLabel: '오프라인', hybridLabel: '하이브리드',
    personaJarvis: 'JARVIS', personaFriday: 'FRIDAY', voiceOn: '음성 켜짐', voiceOff: '음소거',
    modules: { maps: '지도·경로', naval: '해군 전술', smarthome: '스마트홈', measure: '측정·LiDAR', docs: '문서 변환', media: '미디어', tools: '도구', memory: '메모리', settings: '설정' },
    quickChips: ['지도 및 교통 확인', '20노트 항해 거리', '거실 조명 켜기', '5분 타이머', '물체 치수 측정', '작전 메모 작성'],
    settingsTabs: { general: '일반·언어', voice: '음성·페르소나', brain: 'AI·성능', hardware: '하드웨어·센서', data: '데이터·네트워크', install: '앱 설치' },
    settingsSearch: '설정 검색...', installNow: 'ID NAVY 설치', installedBadge: '설치됨',
    close: '닫기', save: '저장', reset: '초기화', delete: '삭제',
    exportBackup: '백업 내보내기', importBackup: '백업 가져오기', clearData: '데이터 삭제',
    confirmClear: '모든 로컬 메모와 기록을 삭제할까요?', themeDark: '다크', themeLight: '라이트',
    langLabel: '전체 언어', layoutLabel: '기기 레이아웃', computeLabel: 'GPU / CPU 백엔드',
    netModeLabel: '네트워크 모드', voiceEngineLabel: '음성 엔진', speechRateLabel: '말하기 속도',
    speechPitchLabel: '음높이', autoSpeakLabel: '자동 음성 응답', batterySaverLabel: '절전 모드',
    fovLabel: '카메라 화각 (FOV)', testVoice: '음성 테스트',
    speakSampleJarvis: '복귀를 환영합니다, 지휘관님. ID NAVY의 모든 시스템이 정상입니다.',
    speakSampleFriday: '보스, FRIDAY가 활성화되었습니다. 명령을 내려주세요.',
    noMessagesHint: '명령 기록이 여기에 표시됩니다.', clearChat: '대화 지우기',
    tele: { mode: '모드', device: '기기', cpu: 'CPU', ram: 'RAM', net: '네트워크', voice: '음성' },
  },
};

export function getDict(lang: LangCode): Dictionary {
  return DICT_BASE[lang] || DICT_BASE.id;
}

export function getLangMeta(lang: LangCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
}
