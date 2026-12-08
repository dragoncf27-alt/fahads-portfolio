// Language picker. English is the text written in index.html; the other languages are below.
(function () {
  var ORDER = ["ms", "ur", "fr", "es", "zh"];
  var LOCALES = { en: "en", ms: "ms-MY", ur: "ur-PK", fr: "fr-FR", es: "es-ES", zh: "zh-CN" };

  // Each row: Malay, Urdu, French, Spanish, Mandarin
  var TEXT = {
    title: ["Fahad Masood | Portfolio", "فہد مسعود | پورٹ فولیو", "Fahad Masood | Portfolio", "Fahad Masood | Portafolio", "Fahad Masood | 个人主页"],
    skip: ["Langkau ke kandungan", "مواد پر جائیں", "Aller au contenu", "Saltar al contenido", "跳到正文"],
    name: ["Fahad Masood", "فہد مسعود", "Fahad Masood", "Fahad Masood", "Fahad Masood"],
    heading: ["Fahad<br>Masood", "فہد<br>مسعود", "Fahad<br>Masood", "Fahad<br>Masood", "Fahad<br>Masood"],
    navEducation: ["Pendidikan", "تعلیم", "Études", "Educación", "教育"],
    navHobbies: ["Hobi", "مشاغل", "Loisirs", "Aficiones", "爱好"],
    navGallery: ["Galeri", "گیلری", "Galerie", "Galería", "相册"],
    navAbout: ["Tentang", "تعارف", "À propos", "Sobre mí", "关于"],
    tagline: [
      "Pelajar dari Muzaffarabad, tekun belajar dan berkembang setiap hari.",
      "مظفرآباد کا ایک طالب علم، جو ہر روز سیکھنے اور آگے بڑھنے پر توجہ دیتا ہے۔",
      "Étudiant de Muzaffarabad, déterminé à apprendre et à progresser chaque jour.",
      "Estudiante de Muzaffarabad, centrado en aprender y crecer cada día.",
      "来自穆扎法拉巴德的学生，专注于每天学习和成长。"
    ],
    seeResults: ["Lihat keputusan saya", "میرے نتائج دیکھیں", "Voir mes résultats", "Ver mis notas", "查看我的成绩"],
    aboutMe: ["Tentang saya", "میرے بارے میں", "Qui suis-je", "Conóceme", "关于我"],
    clock: ["Waktu Pakistan (PKT)", "پاکستان کا وقت (PKT)", "Heure du Pakistan (PKT)", "Hora de Pakistán (PKT)", "巴基斯坦时间 (PKT)"],
    mapCaption: [
      'Muzaffarabad, tempat sungai <b class="neelum">Neelum</b> bertemu <b class="jhelum">Jhelum</b>',
      'مظفرآباد، جہاں <b class="neelum">نیلم</b> اور <b class="jhelum">جہلم</b> ملتے ہیں',
      'Muzaffarabad, où la <b class="neelum">Neelum</b> rejoint la <b class="jhelum">Jhelum</b>',
      'Muzaffarabad, donde el <b class="neelum">Neelum</b> se une al <b class="jhelum">Jhelum</b>',
      '穆扎法拉巴德，<b class="neelum">尼拉姆河</b>与<b class="jhelum">杰赫勒姆河</b>交汇处'
    ],
    education: ["Pendidikan", "تعلیم", "Études", "Educación", "教育经历"],
    resultsNote: [
      "Keputusan peperiksaan lembaga, markah daripada 1100.",
      "بورڈ کے نتائج، کل نمبر 1100۔",
      "Résultats aux examens officiels, notes sur 1100.",
      "Notas de los exámenes oficiales, sobre 1100.",
      "统考成绩，满分1100分。"
    ],
    fsc: ["FSc", "ایف ایس سی", "FSc", "FSc", "FSc"],
    matric: ["Matrik", "میٹرک", "Matric", "Matric", "Matric"],
    fscSchool: [
      "Pertengahan<br>APS Muzaffarabad", "انٹرمیڈیٹ<br>اے پی ایس مظفرآباد", "Cycle intermédiaire<br>APS Muzaffarabad",
      "Bachillerato<br>APS Muzaffarabad", "高中<br>APS Muzaffarabad"
    ],
    matricSchool: [
      "Menengah<br>APS Muzaffarabad", "سیکنڈری<br>اے پی ایس مظفرآباد", "Cycle secondaire<br>APS Muzaffarabad",
      "Secundaria<br>APS Muzaffarabad", "中学<br>APS Muzaffarabad"
    ],
    hobbies: ["Hobi", "مشاغل", "Loisirs", "Aficiones", "兴趣爱好"],
    hobbiesNote: [
      "Perkara yang saya gemari pada masa lapang.", "فارغ وقت میں مجھے کیا پسند ہے۔",
      "Ce que j’aime faire pendant mon temps libre.", "Lo que me gusta hacer en mi tiempo libre.", "我在空闲时间喜欢做的事。"
    ],
    gaming: ["Permainan video", "گیمنگ", "Jeux vidéo", "Videojuegos", "电子游戏"],
    favGame: [
      'Permainan kegemaran: <span class="nowrap">Assassin’s Creed</span>',
      'پسندیدہ گیم: <bdi class="nowrap">Assassin’s Creed</bdi>',
      'Jeu préféré : <span class="nowrap">Assassin’s Creed</span>',
      'Juego favorito: <span class="nowrap">Assassin’s Creed</span>',
      '最喜欢的游戏：<span class="nowrap">《刺客信条》</span>'
    ],
    swimming: ["Berenang", "تیراکی", "Natation", "Natación", "游泳"],
    reading: ["Membaca buku", "کتابیں پڑھنا", "Lecture", "Leer libros", "读书"],
    music: ["Mendengar muzik", "موسیقی سننا", "Écouter de la musique", "Escuchar música", "听音乐"],
    favArtist: [
      'Artis kegemaran: <span class="nowrap">Ali Zafar</span>',
      'پسندیدہ فنکار: <span class="nowrap">علی ظفر</span>',
      'Artiste préféré : <span class="nowrap">Ali Zafar</span>',
      'Artista favorito: <span class="nowrap">Ali Zafar</span>',
      '最喜欢的歌手：<span class="nowrap">Ali Zafar</span>'
    ],
    gallery: ["Galeri", "گیلری", "Galerie", "Galería", "相册"],
    galleryNote: [
      "Pilih foto untuk melihatnya dengan lebih besar.", "بڑا دیکھنے کے لیے تصویر منتخب کریں۔",
      "Sélectionnez une photo pour l’agrandir.", "Selecciona una foto para verla más grande.", "点击照片可放大查看。"
    ],
    close: ["Tutup", "بند کریں", "Fermer", "Cerrar", "关闭"],
    about: ["Tentang", "تعارف", "À propos", "Sobre mí", "关于我"],
    bio: [
      "Saya seorang pelajar berusia 21 tahun dan pembangun web AI dari Muzaffarabad. Saya telah menamatkan Matrik dan FSc di APS Muzaffarabad, dan saya tekun belajar serta berkembang setiap hari.",
      "میں مظفرآباد سے تعلق رکھنے والا 21 سالہ طالب علم اور اے آئی ویب ڈیولپر ہوں۔ میں نے اپنا میٹرک اور ایف ایس سی اے پی ایس مظفرآباد سے مکمل کیا ہے، اور میں ہر روز سیکھنے اور آگے بڑھنے پر توجہ دیتا ہوں۔",
      "J’ai 21 ans, je suis étudiant et développeur web IA à Muzaffarabad. J’ai terminé mon Matric et mon FSc à l’APS Muzaffarabad, et je m’attache à apprendre et à progresser chaque jour.",
      "Tengo 21 años, soy estudiante y desarrollador web con IA de Muzaffarabad. Terminé el Matric y el FSc en APS Muzaffarabad, y me centro en aprender y crecer cada día.",
      "我今年21岁，是来自穆扎法拉巴德的学生和AI网页开发者。我在APS Muzaffarabad完成了Matric和FSc学业，并专注于每天学习和成长。"
    ],
    gamesBuilt: ["Permainan dibina", "بنائی گئی گیمز", "Jeux créés", "Juegos creados", "开发的游戏"],
    sitesBuilt: ["Laman web dibina", "بنائی گئی ویب سائٹس", "Sites web créés", "Sitios web creados", "开发的网站"],
    height: ["Tinggi", "قد", "Taille", "Estatura", "身高"],
    weight: ["Berat", "وزن", "Poids", "Peso", "体重"],
    language: ["Bahasa", "زبان", "Langue", "Idioma", "语言"],
    english: [
      "Inggeris <small>sangat fasih</small>", "انگریزی <small>بہت روانی سے</small>", "Anglais <small>très courant</small>",
      "Inglés <small>muy fluido</small>", "英语 <small>非常流利</small>"
    ],
    backToTop: ["Kembali ke atas", "اوپر واپس جائیں", "Retour en haut", "Volver arriba", "回到顶部"]
  };

  // What the talking photo shows and says
  var TALKER = {
    en: { hint: "Click any line and I’ll read it.", on: "Voice on. Click any line.", off: "Voice off.", noVoice: "This device has no voice for this language." },
    ms: { hint: "Klik mana-mana baris dan saya akan membacanya.", on: "Suara dihidupkan.", off: "Suara dimatikan.", noVoice: "Peranti ini tiada suara Bahasa Melayu. (No Malay voice on this device.)", outOf: "$1 daripada $2" },
    ur: { hint: "کسی بھی سطر پر کلک کریں، میں پڑھ کر سناؤں گا۔", on: "آواز چالو ہے۔", off: "آواز بند ہے۔", noVoice: "اس ڈیوائس میں اردو آواز موجود نہیں۔ (No Urdu voice on this device.)", outOf: "$2 میں سے $1" },
    fr: { hint: "Cliquez sur une ligne et je la lirai.", on: "Voix activée.", off: "Voix désactivée.", noVoice: "Aucune voix française sur cet appareil. (No French voice on this device.)", outOf: "$1 sur $2" },
    es: { hint: "Haz clic en una línea y la leeré.", on: "Voz activada.", off: "Voz desactivada.", noVoice: "Este dispositivo no tiene voz en español. (No Spanish voice on this device.)", outOf: "$1 de $2" },
    zh: { hint: "点击任意一行，我来朗读。", on: "语音已开启。", off: "语音已关闭。", noVoice: "此设备没有普通话语音。(No Mandarin voice on this device.)", outOf: "满分$2分，得$1分" }
  };

  var root = document.documentElement;
  var picker = document.querySelector(".lang");
  var parts = document.querySelectorAll("[data-i18n]");
  var english = [];
  parts.forEach(function (part) { english.push(part.innerHTML); });
  var englishTitle = document.title;

  function apply(code) {
    var column = ORDER.indexOf(code); // -1 means English
    if (column < 0) code = "en";
    parts.forEach(function (part, i) {
      var row = TEXT[part.getAttribute("data-i18n")];
      part.innerHTML = column < 0 || !row ? english[i] : row[column];
    });
    document.title = column < 0 ? englishTitle : TEXT.title[column];
    root.lang = LOCALES[code];
    root.dir = code === "ur" ? "rtl" : "ltr";
    picker.value = code;

    if (code === "ur" && !document.getElementById("urdu-font")) {
      var font = document.createElement("link");
      font.id = "urdu-font";
      font.rel = "stylesheet";
      font.href = "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400..700&display=swap";
      font.onload = function () { document.fonts.load('600 16px "Noto Nastaliq Urdu"', "نیلم").then(announce); };
      document.head.appendChild(font);
    }

    window.siteLanguage = {
      code: code,
      talker: TALKER[code],
      map: code === "ur" ? ["نیلم", "جہلم", "دومیل"] : code === "zh" ? ["尼拉姆河", "杰赫勒姆河", "Domel"] : ["Neelum", "Jhelum", "Domel"]
    };
    announce();
  }

  // The clock, the map and the talking photo listen for this
  function announce() { document.dispatchEvent(new Event("site-language")); }

  picker.addEventListener("change", function () {
    try { localStorage.setItem("lang", picker.value); } catch (e) {}
    apply(picker.value);
  });

  var saved;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  if (ORDER.indexOf(saved) >= 0) apply(saved);
})();
