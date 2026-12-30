/* Textes de l'interface : [francais, english, arabe] */
(function () {
'use strict';
var X = {
  tag: ['Survivre à deux. Se souvenir ensemble.', 'Survive together. Remember together.', 'ابقيا معاً. تذكرا معاً.'],
  cont: ['Continuer', 'Continue', 'متابعة'], create: ['Créer une partie à deux', 'Create a two-player game', 'إنشاء لعبة لشخصين'],
  join: ['Rejoindre', 'Join', 'انضمام'], solo: ['Jouer avec un robot', 'Play with a robot', 'اللعب مع روبوت'],
  settings: ['Réglages', 'Settings', 'الإعدادات'], how: ['Comment jouer', 'How to play', 'طريقة اللعب'],
  nick: ['Ton pseudo', 'Your nickname', 'اسمك المستعار'], code: ['Code', 'Code', 'الرمز'], back: ['Retour', 'Back', 'رجوع'], close: ['Fermer', 'Close', 'إغلاق'],
  share: ['Partager', 'Share', 'مشاركة'], copied: ['Copié', 'Copied', 'تم النسخ'],
  waiting: ["En attente de l'autre joueur", 'Waiting for the other player', 'في انتظار اللاعب الآخر'],
  connecting: ['Connexion en cours', 'Connecting', 'جارٍ الاتصال'],
  noHost: ["Partie introuvable pour l'instant. Vérifie le code et la connexion, la recherche continue.", 'Game not found yet. Check the code and your connection, still searching.', 'لم نجد اللعبة بعد. تحقق من الرمز والاتصال، البحث مستمر.'],
  full: ['Cette partie est déjà complète.', 'This game is already full.', 'هذه اللعبة مكتملة.'],
  hostPicks: ["L'hôte choisit le chapitre et lance la partie", 'The host picks the chapter and starts', 'المضيف يختار الفصل ويبدأ اللعبة'],
  play: ['Lancer la partie', 'Start game', 'ابدأ اللعبة'], you: ['toi', 'you', 'أنت'], robot: ['robot', 'robot', 'روبوت'],
  hero: ['Ton personnage', 'Your character', 'شخصيتك'], chapter: ['Chapitre', 'Chapter', 'الفصل'], locked: ['verrouillé', 'locked', 'مقفل'],
  level: ['Difficulté', 'Difficulty', 'الصعوبة'], l0: ['Calme', 'Calm', 'هادئ'], l1: ['Normale', 'Normal', 'عادي'], l2: ['Cauchemar', 'Nightmare', 'كابوس'],
  noise: ['Bruit', 'Noise', 'الضجيج'], heard: ['Ils écoutent', 'They are listening', 'إنهم يصغون'], hunted: ['Ils arrivent', 'They are coming', 'إنهم قادمون'],
  hit: ['Frapper', 'Hit', 'اضرب'], crouch: ['Se baisser', 'Crouch', 'انحنِ'], lamp: ['Lampe', 'Torch', 'المصباح'], bottle: ['Bouteille', 'Bottle', 'قنينة'], shoot: ['Tirer', 'Shoot', 'أطلق'], heal: ['Se soigner', 'Heal', 'ضمادة'],
  take: ['Prendre', 'Take', 'خذ'], talk: ['Parler', 'Talk', 'تحدث'], use: ['Entrer le code', 'Enter code', 'أدخل الرمز'], hold: ['Maintenir', 'Hold', 'اضغط مطولاً'], revive: ['Relever', 'Revive', 'أنعش'],
  day: ['Jour, nuit dans', 'Day, night in', 'نهار، الليل بعد'], night: ['Nuit', 'Night', 'ليل'], under: ['Sous terre', 'Underground', 'تحت الأرض'], left: ['Encore', 'Remaining', 'المتبقي'],
  clue: ['Trouvés', 'Found', 'تم العثور على'], next: ['Suite', 'Next', 'التالي'],
  agree: ["Vous n'êtes pas d'accord. Parlez-vous !", 'You disagree. Talk to each other!', 'لستما متفقين. تحدثا!'], voteBoth: ['Choisissez tous les deux la même réponse', 'Both of you must pick the same answer', 'اختارا معاً الإجابة نفسها'],
  half: ['Ta moitié du code', 'Your half of the code', 'نصف الرمز لديك'], halfTip: ["L'autre moitié est dans la tête de ton partenaire. Demande-lui.", "The other half is in your partner's head. Ask.", 'النصف الآخر في رأس شريكك. اسأله.'],
  wrong: ['Mauvais code. Le bruit les attire !', 'Wrong code. The noise draws them in!', 'الرمز خاطئ. الضجيج يجذبهم!'],
  chat: ['Chat avec', 'Chat with', 'محادثة مع'], write: ['Écrire...', 'Write...', 'اكتب...'], send: ['Envoyer', 'Send', 'إرسال'],
  q0: ['Viens', 'Come', 'تعال'], q1: ['Attention', 'Watch out', 'انتبه'], q2: ['Silence', 'Quiet', 'اسكت'], q3: ['Bien joué', 'Well done', 'أحسنت'], q4: ['Aide-moi', 'Help me', 'ساعدني'], q5: ["J'arrive", 'On my way', 'أنا قادم'],
  micOn: ["Micro ouvert. Ils t'entendent aussi.", 'Mic open. They can hear you too.', 'الميكروفون مفتوح. هم أيضاً يسمعونك.'], micOff: ['Micro coupé', 'Mic off', 'الميكروفون مغلق'], micNo: ["Micro refusé ou indisponible. Autorise-le dans les réglages du téléphone.", 'Mic denied or unavailable. Allow it in your phone settings.', 'الميكروفون مرفوض أو غير متاح. اسمح به من إعدادات الهاتف.'],
  downYou: ['Tu es à terre', 'You are down', 'لقد سقطت'], downHelp: ['Ton partenaire peut te relever', 'Your partner can revive you', 'يمكن لشريكك أن ينعشك'], downP: ['est à terre. Va le relever !', 'is down. Go and help!', 'سقط. أسرع لإنعاشه!'],
  dead: ['Le silence vous a pris', 'The silence took you', 'ابتلعكما الصمت'], deadSub: ['Reprise au dernier point de sauvegarde', 'Restarting from the last checkpoint', 'العودة إلى آخر نقطة حفظ'],
  lost: ["L'autre joueur est coupé. Un robot prend sa place.", 'The other player dropped out. A robot takes over.', 'انقطع اتصال اللاعب الآخر. روبوت يحل محله.'], backOn: ['Ton partenaire est revenu', 'Your partner is back', 'عاد شريكك'], lostHost: ["Connexion perdue, on essaie de revenir", 'Connection lost, trying to return', 'انقطع الاتصال، نحاول العودة'], takeover: ["L'hôte est parti. Tu continues, il peut revenir avec le même code.", 'The host left. You carry on, they can return with the same code.', 'غادر المضيف. أنت تكمل، ويمكنه العودة بالرمز نفسه.'],
  direct: ['Direct', 'Direct', 'مباشر'], relay: ['Relais', 'Relay', 'وسيط'], off: ['Hors ligne', 'Offline', 'غير متصل'],
  pause: ['Pause', 'Pause', 'توقف'], resume: ['Reprendre', 'Resume', 'استئناف'], quit: ['Quitter vers le menu', 'Quit to menu', 'العودة إلى القائمة'], pauseNet: ['En ligne, le jeu continue pendant ce menu.', 'Online, the game keeps running behind this menu.', 'في اللعب عبر الإنترنت لا يتوقف الوقت أثناء هذه القائمة.'],
  lang: ['Langue', 'Language', 'اللغة'], vol: ['Volume', 'Volume', 'الصوت'], sens: ['Vitesse du regard', 'Look speed', 'سرعة النظر'], gfx: ['Graphismes', 'Graphics', 'الرسوميات'], g0: ['Légers', 'Light', 'خفيفة'], g1: ['Équilibrés', 'Balanced', 'متوازنة'], g2: ['Beaux', 'High', 'عالية'],
  voiceN: ['Les créatures entendent ta vraie voix', 'Creatures hear your real voice', 'المخلوقات تسمع صوتك الحقيقي'], yes: ['Oui', 'Yes', 'نعم'], no: ['Non', 'No', 'لا'],
  rotate: ['Tourne ton téléphone', 'Rotate your phone', 'أدر هاتفك'], nightFall: ['La nuit est tombée', 'Night has fallen', 'حل الليل'],
  end: ['Fin', 'Ending', 'النهاية'], endCount: ['Fins découvertes', 'Endings found', 'النهايات المكتشفة'], trust: ['Confiance gagnée', 'Trust earned', 'الثقة المكتسبة'], menu: ['Retour au menu', 'Back to menu', 'العودة إلى القائمة'],
  panic: ['Trop tard. La panique a choisi pour vous.', 'Too late. Panic chose for you.', 'فات الأوان. اختار الذعر بدلاً عنكما.'],
  warnA: ["Derrière lui. Dis-le-lui.", 'Behind him. Tell him.', 'خلفه. أخبريه.'], warnI: ["Derrière elle. Dis-le-lui.", 'Behind her. Tell her.', 'خلفها. أخبرها.'],
  botCode: ["J'entends des chiffres :", 'I hear numbers:', 'أسمع أرقاماً:'], botLever: ["Je prends l'autre, vas-y", "I'll take the other one, go", 'سأتولى الآخر، هيا'],
  tut: ["Pouce gauche pour marcher, glisse à droite pour regarder", 'Left thumb to walk, drag on the right to look', 'الإبهام الأيسر للمشي، واسحب يميناً للنظر'],
  tut2: ["Pousse le joystick à fond pour courir. Courir fait du bruit.", 'Push the stick all the way to run. Running is noisy.', 'ادفع العصا إلى آخرها للركض. الركض يصدر ضجيجاً.'],
  tut3: ['Approche-toi des lueurs orange pour ramasser. Chacun voit des objets différents sur sa carte : parlez-vous.', 'Walk up to orange lights to pick things up. You each see different items on your map: talk.', 'اقترب من الأضواء البرتقالية لالتقاط الأشياء. كل منكما يرى أشياء مختلفة على خريطته: تحدثا.'],
  tutPC: ['ZQSD ou WASD pour marcher, souris pour regarder, E pour agir', 'WASD to walk, mouse to look, E to interact', 'WASD للمشي، الفأرة للنظر، E للتفاعل'],
  h1: ['Les créatures entendent mieux qu\'elles ne voient. Accroupi, tu es presque silencieux. Courir, frapper et surtout tirer les attire.', 'Creatures hear better than they see. Crouched, you are almost silent. Running, hitting and above all shooting draws them in.', 'المخلوقات تسمع أفضل مما ترى. وأنت منحنٍ تكاد لا تُسمع. الركض والضرب وخصوصاً إطلاق النار يجذبها.'],
  h2: ['Quand ton micro est ouvert, elles entendent aussi ta vraie voix. Chuchote, ou écris.', 'When your mic is open, they hear your real voice too. Whisper, or type.', 'حين يكون الميكروفون مفتوحاً تسمع صوتك الحقيقي أيضاً. اهمس أو اكتب.'],
  h3: ['Chaque joueur entend des voix que l\'autre n\'entend pas : une moitié de code, un lieu, un danger. Partagez-les.', 'Each player hears voices the other cannot: half a code, a place, a danger. Share them.', 'كل لاعب يسمع أصواتاً لا يسمعها الآخر: نصف رمز، مكان، خطر. تشاركاها.'],
  h4: ['Lance une bouteille pour éloigner les créatures. Accroupi dans le dos d\'une créature, un seul coup suffit.', 'Throw a bottle to lure creatures away. Crouched behind one, a single blow is enough.', 'ارمِ قنينة لإبعاد المخلوقات. ومن خلفها وأنت منحنٍ تكفي ضربة واحدة.'],
  h5: ['Clavier : ZQSD/WASD marcher, Maj courir, C se baisser, F lampe, clic frapper, G bouteille, R tirer, H soigner, E agir, V micro, Entrée chat.', 'Keyboard: WASD walk, Shift run, C crouch, F torch, click hit, G bottle, R shoot, H heal, E interact, V mic, Enter chat.', 'لوحة المفاتيح: WASD للمشي، Shift للركض، C للانحناء، F للمصباح، النقر للضرب، G للقنينة، R لإطلاق النار، H للعلاج، E للتفاعل، V للميكروفون، Enter للمحادثة.'],
  h6: ['En relais, les messages passent par un serveur public. N\'y écris rien de privé.', 'In relay mode, messages go through a public server. Do not share anything private.', 'في وضع الوسيط تمر الرسائل عبر خادم عام. لا تكتبا شيئاً خاصاً.'],
  warn: ['Jeu violent : sang, sursauts, images sombres. Mets un casque.', 'Violent game: blood, jump scares, dark images. Wear headphones.', 'لعبة عنيفة: دماء ومفاجآت مخيفة ومشاهد مظلمة. استعمل سماعات.'],
  noGL: ["Ce téléphone ne peut pas afficher la 3D (WebGL).", 'This phone cannot display 3D (WebGL).', 'هذا الهاتف لا يدعم العرض ثلاثي الأبعاد.'],
  inviteMsg: ['Rejoins-moi dans REBIRTH: Second Silence. Code :', 'Join me in REBIRTH: Second Silence. Code:', 'انضم إليّ في REBIRTH: Second Silence. الرمز:']
};
window.I18N = { l: 0, codes: ['fr', 'en', 'ar'], X: X };
window.L = function (k) { var v = X[k]; return v ? v[window.I18N.l] : k; };
window.P = function (a) { return a ? a[window.I18N.l] : ''; };
window.setLang = function (i) {
  window.I18N.l = i; document.documentElement.lang = window.I18N.codes[i]; document.documentElement.dir = i === 2 ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = window.L(e.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(function (e) { e.placeholder = window.L(e.dataset.tp); });
  document.querySelectorAll('[data-ta]').forEach(function (e) { e.setAttribute('aria-label', window.L(e.dataset.ta)); });
};
})();
