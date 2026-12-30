/* REBIRTH: Second Silence - histoire. Chaque texte = [francais, english, arabe].
   Carte : # mur, . sol, r route, c voiture, b caisse, t arbre, s meuble, d lit, l lampadaire,
   1-4 portes, Z apparition des creatures, P depart, autres majuscules = lieux nommes. */
(function () {
'use strict';

var NAMES = {
  A: ['Ayoub', 'Ayoub', 'أيوب'], I: ['Imane', 'Imane', 'إيمان'], N: ['', '', ''],
  Elena: ['Elena', 'Elena', 'إلينا'], Ryan: ['Ryan', 'Ryan', 'رايان'], Mia: ['Mia', 'Mia', 'ميا'],
  Adam: ['Adam', 'Adam', 'آدم'], Nora: ['Nora', 'Nora', 'نورا']
};

var CH = [];

/* ---------- CHAPITRE 1 ---------- */
CH.push({
  id: 1, theme: 'street', title: ['Le premier silence', 'The First Silence', 'الصمت الأول'], dayTime: 420,
  map: [
    '################################',
    '#P....######.......#####......Z#',
    '#.....######..B....#####.......#',
    '#..c......................c....#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#rrrrrrrcrrrrrrrrrrrcrrrrrrrrrr#',
    '#.....l......rr......l....rr...#',
    '######..#####rr#########..rr####',
    '######..#####rr#########..rr####',
    '#Z....t.#####rr####..D....rr.t.#',
    '#.......#####rc####.......rr...#',
    '#..A....b....rr..........crr...#',
    '#.......b....rr....b......rr..C#',
    '####..#######rr####b####..rr####',
    '####..#######rr#########..rr####',
    '#.........l..rr.....l.....rr...#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#rrrrcrrrrrrrrrrrrrrrcrrrrrrrrr#',
    '#..E....t....rr....F.......t...#',
    '#.......######1##########......#',
    '#Z......###.......G..s###.....Z#',
    '###########s....s....s##########',
    '################################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "Au début, on parlait d'une fièvre. Puis les malades ont cessé de parler. Ils se sont mis à écouter.", 'At first they called it a fever. Then the sick stopped speaking. They started to listen.', 'في البداية قالوا إنها حمّى. ثم توقف المرضى عن الكلام، وصاروا يصغون.'],
      ['N', "Le jour, ils se cachent. La nuit, ils mangent tout ce qui fait du bruit.", 'By day they hide. By night they eat whatever makes a sound.', 'في النهار يختبئون. وفي الليل يلتهمون كل ما يصدر صوتاً.'],
      ['I', "Mon téléphone est mort. Le dernier message de ma mère, c'est juste sa respiration.", "My phone is dead. My mother's last message was only her breathing.", 'هاتفي انطفأ. آخر رسالة من أمي كانت صوت أنفاسها فقط.'],
      ['A', "J'ai vu mon oncle dans la rue hier soir. Il avait encore ses clés dans la main.", 'I saw my uncle in the street last night. He was still holding his keys.', 'رأيت عمي في الشارع ليلة أمس. كانت مفاتيحه ما تزال في يده.'],
      ['I', "On reste ensemble. On cherche à manger avant la nuit, et on ne se lâche pas.", 'We stay together. We find food before dark, and we do not split up.', 'نبقى معاً. نبحث عن الطعام قبل الليل، ولا نفترق.']] },
    { t: 'collect', z: 0, tut: 1, items: [['A', 'food'], ['B', 'water'], ['C', 'bandage']],
      o: ['Trouvez à manger, à boire et de quoi vous soigner', 'Find food, water and medical supplies', 'ابحثا عن الطعام والماء والإسعافات'],
      v: { A: ["Une cour, à l'ouest. Du pain. Je n'y suis jamais allé, et pourtant je m'en souviens.", 'A courtyard, to the west. Bread. I have never been there, yet I remember it.', 'فناء في الغرب، فيه طعام. لم أذهب إليه قط، ومع ذلك أتذكره.'],
           I: ["Tout au nord... de l'eau. Quelqu'un l'a cachée pour nous.", 'Up north... water. Someone hid it for us.', 'في الشمال... ماء. أحدهم خبأه لنا.'] } },
    { t: 'collect', z: 0, items: [['D', 'photo']],
      o: ["Quelque chose vous attire dans l'impasse du centre", 'Something is drawing you to the central dead end', 'شيء ما يجذبكما إلى الزقاق في الوسط'] },
    { t: 'scene', mem: 1, lines: [
      ['N', "Une photo brûlée. Deux personnes en blouse blanche devant une porte rouge. Au dos : PROJECT REBIRTH.", 'A burnt photograph. Two people in white coats before a red door. On the back: PROJECT REBIRTH.', 'صورة محترقة. شخصان بمعطفين أبيضين أمام باب أحمر. وعلى ظهرها: PROJECT REBIRTH.'],
      ['I', "Ils ne nous ressemblent pas. Alors pourquoi je sais que c'est nous ?", 'They look nothing like us. So why do I know it is us?', 'لا يشبهاننا أبداً. فلماذا أعرف أنهما نحن؟'],
      ['A', "La date, regarde. C'était il y a trente ans.", 'Look at the date. Thirty years ago.', 'انظري إلى التاريخ. قبل ثلاثين عاماً.']] },
    { t: 'talk', npc: 'Mia', at: 'E', z: 0, o: ['Une enfant est assise, seule, au sud-ouest', 'A child is sitting alone, south-west', 'طفلة تجلس وحدها في الجنوب الغربي'], lines: [
      ['Mia', "Vous êtes en retard. La dernière fois, vous êtes arrivés avant la pluie.", 'You are late. Last time you came before the rain.', 'لقد تأخرتما. في المرة الماضية وصلتما قبل المطر.'],
      ['A', "La dernière fois ? On ne t'a jamais vue.", 'Last time? We have never seen you.', 'المرة الماضية؟ لم نرك من قبل.'],
      ['Mia', "Tu dis toujours ça. Et elle, elle me prend la main.", 'You always say that. And she always takes my hand.', 'أنت تقول هذا دائماً. أما هي فتمسك بيدي.']] },
    { t: 'choice', id: 'mia', q: ['Que faites-vous de Mia ?', 'What do you do about Mia?', 'ماذا تفعلان مع ميا؟'], opts: [
      { trust: 1, x: ['Lui prendre la main et la croire', 'Take her hand and believe her', 'تمسكان بيدها وتصدقانها'], r: ['Mia', "Alors écoutez bien. La porte de la pharmacie a deux moitiés de code. Une dans chaque tête.", 'Then listen. The pharmacy code has two halves. One in each head.', 'إذن اسمعا جيداً. رمز الصيدلية نصفان، نصف في كل رأس.'] },
      { trust: 0, x: ['Garder vos distances', 'Keep your distance', 'تبقيان على مسافة منها'], r: ['Mia', "D'accord. Je viendrai quand même. Je viens à chaque fois.", 'All right. I will come anyway. I come every time.', 'حسناً. سآتي على أي حال. آتي في كل مرة.'] }] },
    { t: 'code', at: 'F', door: '1', night: 1, z: 5, o: ['La nuit tombe. Ouvrez la pharmacie, au sud', 'Night is falling. Open the pharmacy, to the south', 'حل الليل. افتحا الصيدلية في الجنوب'] },
    { t: 'both', at: 'G', night: 1, z: 6, o: ['Entrez tous les deux dans la pharmacie', 'Both of you, get inside the pharmacy', 'ادخلا معاً إلى الصيدلية'] },
    { t: 'survive', at: 'G', secs: 75, night: 1, z: 8, o: ["Ils vous ont entendus. Tenez jusqu'à ce qu'ils repartent", 'They heard you. Hold out until they leave', 'لقد سمعوكما. اصمدا حتى يرحلوا'] },
    { t: 'scene', lines: [
      ['N', "Le silence revient. Sur le comptoir, une ordonnance fraîche, signée Dr Elena. Hôpital Saint-Rémi.", 'Silence returns. On the counter, a fresh prescription signed Dr Elena. Saint-Remi Hospital.', 'يعود الصمت. على المنضدة وصفة حديثة بتوقيع الدكتورة إلينا، مستشفى سان ريمي.'],
      ['Mia', "Elle ment très bien, Elena. Mais elle pleure quand elle ment.", 'Elena lies very well. But she cries when she lies.', 'إلينا تجيد الكذب. لكنها تبكي حين تكذب.']] }
  ]
});

/* ---------- CHAPITRE 2 ---------- */
CH.push({
  id: 2, theme: 'hospital', title: ['La femme en blanc', 'The Woman in White', 'المرأة ذات الرداء الأبيض'], dayTime: 420,
  map: [
    '##############################',
    '#P...#d..d.#...Z#.s..s#...A..#',
    '#....#.....#....#.....#......#',
    '#....#d..d.#....#..B..#.s..s.#',
    '#....###.####..####.#####..###',
    '#............................#',
    '#............................#',
    '###.#######..########.####.###',
    '#d..d#s..........s#....s#....#',
    '#....#....E.......#.C...#..Z.#',
    '#d..d#s..........s#s....#....#',
    '#..Z.#######.############.####',
    '###.########.############.####',
    '#............................#',
    '#b.......................b...#',
    '###.####.#####.###############',
    '#H...#d...d#s....#.K...#....X#',
    '#....#.....#..D..2.....#.....#',
    '#s..s#d.Z.d#s...s#s....3.....#',
    '##############################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "Hôpital Saint-Rémi. Les couloirs sentent le chlore et la viande.", 'Saint-Remi Hospital. The corridors smell of chlorine and meat.', 'مستشفى سان ريمي. الممرات تفوح برائحة الكلور واللحم.'],
      ['A', "Les traces de sang vont vers l'intérieur. Personne n'est ressorti.", 'The blood trails lead inside. Nobody came back out.', 'آثار الدم تتجه إلى الداخل. لم يخرج أحد.']] },
    { t: 'collect', z: 2, items: [['A', 'vial'], ['B', 'vial'], ['C', 'bandage']],
      o: ['Ramassez les échantillons et des bandages', 'Collect the samples and bandages', 'اجمعا العينات والضمادات'],
      v: { A: ["Chambre du fond, au nord-est. J'ai signé ces flacons. Moi.", 'Last room, north-east. I signed those vials. Me.', 'الغرفة الأخيرة في الشمال الشرقي. أنا من وقّع تلك القوارير.'],
           I: ["Quelqu'un dort dans le noir. Ne cours pas. Surtout, ne cours pas.", 'Someone is sleeping in the dark. Do not run. Whatever you do, do not run.', 'أحدهم نائم في الظلام. لا تركضي. إياك أن تركضي.'] } },
    { t: 'lever', a: 'H', b: 'D', z: 3, o: ['Rétablissez le courant : un à chaque disjoncteur, en même temps', 'Restore power: one at each breaker, at the same time', 'أعيدا الكهرباء: كل واحد عند قاطع، في اللحظة نفسها'] },
    { t: 'talk', npc: 'Elena', at: 'E', z: 0, o: ['Une femme vous appelle depuis le bloc central', 'A woman is calling from the central ward', 'امرأة تناديكما من القاعة الوسطى'], lines: [
      ['Elena', "Baissez vos armes. Je suis médecin. Je suis la dernière, je crois.", 'Lower your weapons. I am a doctor. The last one, I think.', 'أنزلا السلاح. أنا طبيبة. أظنني الأخيرة.'],
      ['I', "Ces gens entendent mieux qu'ils ne voient. Vous savez pourquoi ?", 'These people hear better than they see. Do you know why?', 'هؤلاء يسمعون أفضل مما يرون. أتعرفين السبب؟'],
      ['Elena', "Leur cerveau rejoue un souvenir en boucle. Un cri. Toujours le même.", 'Their brains replay one memory in a loop. A scream. Always the same one.', 'أدمغتهم تعيد ذكرى واحدة بلا توقف. صرخة. الصرخة نفسها دائماً.'],
      ['A', "Et PROJECT REBIRTH ?", 'And PROJECT REBIRTH?', 'وماذا عن PROJECT REBIRTH؟'],
      ['Elena', "Je n'ai jamais entendu ce nom.", 'I have never heard that name.', 'لم أسمع بهذا الاسم قط.']] },
    { t: 'choice', id: 'elena', q: ['Une larme coule sur sa joue. Que faites-vous ?', 'A tear runs down her cheek. What do you do?', 'دمعة تسيل على خدها. ماذا تفعلان؟'], opts: [
      { trust: 1, x: ['Lui montrer la photo', 'Show her the photograph', 'تريانها الصورة'], r: ['Elena', "C'est mon père qui l'a prise. Le coffre est dans mon bureau. Prenez tout, je n'en peux plus.", 'My father took that picture. The safe is in my office. Take it all, I am so tired.', 'أبي من التقطها. الخزنة في مكتبي. خذا كل شيء، لقد تعبت.'] },
      { trust: 0, x: ['Faire semblant de la croire', 'Pretend to believe her', 'تتظاهران بتصديقها'], r: ['Elena', "Partez avant la nuit. Et n'entrez pas dans mon bureau.", 'Leave before dark. And stay out of my office.', 'ارحلا قبل الليل. ولا تدخلا مكتبي.'] }] },
    { t: 'code', at: 'D', door: '2', z: 4, o: ['Ouvrez le bureau verrouillé, au sud', 'Open the locked office, to the south', 'افتحا المكتب المقفل في الجنوب'] },
    { t: 'collect', night: 1, z: 6, items: [['K', 'badge']], o: ["Prenez le badge dans le bureau. Il fait déjà nuit", 'Take the badge from the office. It is already dark', 'خذا الشارة من المكتب. لقد حل الليل'] },
    { t: 'scene', mem: 1, lines: [
      ['N', "Le badge est vieux de trente ans. La photo est effacée, mais les noms sont lisibles : Dr Idris. Dr Selma.", 'The badge is thirty years old. The picture has faded, but the names remain: Dr Idris. Dr Selma.', 'الشارة عمرها ثلاثون عاماً. اختفت الصورة وبقي الاسمان: د. إدريس، د. سلمى.'],
      ['I', "Selma. Quand je le lis, j'entends quelqu'un m'appeler.", 'Selma. When I read it, I hear someone calling me.', 'سلمى. حين أقرؤه أسمع من يناديني.'],
      ['A', "C'est ma voix que tu entends. Je m'en souviens aussi.", 'It is my voice you hear. I remember it too.', 'هذا صوتي أنا. أنا أيضاً أتذكره.']] },
    { t: 'survive', at: 'K', secs: 80, night: 1, z: 9, open: '3', o: ["La porte de secours se déverrouille. Tenez dans le bureau", 'The emergency exit is unlocking. Hold the office', 'مخرج الطوارئ يُفتح ببطء. اصمدا داخل المكتب'] },
    { t: 'both', at: 'X', night: 1, z: 8, o: ["Sortez par l'issue de secours", 'Leave through the emergency exit', 'اخرجا من مخرج الطوارئ'] },
    { t: 'scene', lines: [
      ['N', "Au dos du badge, une adresse griffonnée : barrage militaire, route du nord. Demander Ryan.", 'On the back of the badge, a scribbled note: army checkpoint, north road. Ask for Ryan.', 'خلف الشارة عنوان بخط اليد: الحاجز العسكري، طريق الشمال. اسألا عن رايان.']] }
  ]
});

/* ---------- CHAPITRE 3 ---------- */
CH.push({
  id: 3, theme: 'camp', title: ['Sous le soleil', 'Under the Sun', 'تحت ضوء الشمس'], dayTime: 420,
  map: [
    '################################',
    '#P....t.......b.....t.......t.Z#',
    '#.............b................#',
    '#..c..........b...###....b.....#',
    '#rrrrrrrrrrrrrrrrr###rrrrrrrrrr#',
    '#rrrrrrrrrcrrrrrrr.A.rrrrrcrrrr#',
    '#.....b.......b................#',
    '#.t...b..######......######..t.#',
    '#.....b..#s..s#......#d..d#....#',
    '#..B..b..#....#..E...#..C.#....#',
    '#........#..H........#....#..b.#',
    '#..t.....#s..s#..l...#d..d#..b.#',
    '#........######......##.###....#',
    '#...b.....................b....#',
    '#Z..b...c.......bbbb......b....#',
    '#...............b..b...........#',
    '#..######..t....b..b..t..####..#',
    '#..#s...#................#s.#..#',
    '#..#..G.....c......D........#..#',
    '#..#s...#................#s.#..#',
    '#..######..l.........l...####..#',
    '#Z............rr..............Z#',
    '###########bb.rr.bb#############',
    '##############1#################',
    '##############X.################',
    '################################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "Le barrage nord. Des sacs de sable, des douilles, et aucune trace des soldats.", 'The north checkpoint. Sandbags, spent shells, and no sign of the soldiers.', 'الحاجز الشمالي. أكياس رمل وطلقات فارغة، ولا أثر للجنود.'],
      ['I', "Écoute. Les oiseaux se sont tus d'un coup.", 'Listen. The birds all stopped at once.', 'اسمع. سكتت الطيور فجأة.']] },
    { t: 'collect', z: 1, items: [['A', 'radio'], ['B', 'battery'], ['C', 'gun']],
      o: ["Trouvez la radio, une batterie et une arme", 'Find the radio, a battery and a weapon', 'ابحثا عن جهاز اللاسلكي وبطارية وسلاح'],
      v: { A: ["La radio est au milieu de la route. L'homme qui la portait m'a dit pardon.", 'The radio is in the middle of the road. The man who carried it told me sorry.', 'اللاسلكي وسط الطريق. الرجل الذي كان يحمله اعتذر لي.'],
           I: ["Ils ont tiré sur la foule ici. Trois fois. Je compte encore.", 'They fired on the crowd here. Three times. I am still counting.', 'أطلقوا النار على الناس هنا. ثلاث مرات. ما زلت أعدّ.'] } },
    { t: 'talk', npc: 'Ryan', at: 'E', z: 0, o: ['Un soldat vous vise depuis la place', 'A soldier has you in his sights', 'جندي يصوّب نحوكما من الساحة'], lines: [
      ['Ryan', "Pas un bruit. Pas un geste. Montrez vos yeux.", 'Not a sound. Not a move. Show me your eyes.', 'لا صوت ولا حركة. أرياني أعينكما.'],
      ['Ryan', "J'ai fermé la ville le premier jour. L'ordre était arrivé la veille. La veille, vous comprenez ?", 'I sealed the city on day one. The order came the day before. The day before, you understand?', 'أغلقت المدينة في اليوم الأول. لكن الأمر وصل قبل ذلك بيوم. أتفهمان؟'],
      ['A', "Quelqu'un savait.", 'Someone knew.', 'كان أحدهم يعلم.'],
      ['Ryan', "Mon frère est resté de l'autre côté de la barrière. J'entends encore ses doigts sur la grille.", 'My brother was on the other side of the fence. I still hear his fingers on the wire.', 'بقي أخي خلف الحاجز. ما زلت أسمع أصابعه على السياج.']] },
    { t: 'choice', id: 'ryan', q: ["Ryan veut l'arme que vous avez trouvée. Que faites-vous ?", 'Ryan wants the gun you found. What do you do?', 'رايان يريد السلاح الذي وجدتماه. ماذا تفعلان؟'], opts: [
      { trust: 1, gun: -1, x: ["Lui donner l'arme", 'Give him the gun', 'تعطيانه السلاح'], r: ['Ryan', "Personne ne m'avait fait confiance depuis ce jour-là. Je vous couvre.", 'Nobody has trusted me since that day. I have your backs.', 'لم يثق بي أحد منذ ذلك اليوم. سأحمي ظهريكما.'] },
      { trust: 0, gun: 6, x: ["Garder l'arme", 'Keep the gun', 'تحتفظان بالسلاح'], r: ['Ryan', "Six balles. Gardez-en deux. Vous voyez pourquoi.", 'Six rounds. Save two. You know why.', 'ست طلقات. احتفظا باثنتين. تعرفان لماذا.'] }] },
    { t: 'lever', a: 'H', b: 'G', z: 2, o: ["Allumez l'antenne : un à chaque générateur, en même temps", 'Power the antenna: one at each generator, together', 'شغّلا الهوائي: كل واحد عند مولّد، معاً'] },
    { t: 'scene', lines: [
      ['N', "La radio crache. Une voix d'enfant lit une liste de noms. Les vôtres sont dedans.", "The radio spits. A child's voice reads a list of names. Yours are on it.", 'يخشخش اللاسلكي. صوت طفل يقرأ قائمة أسماء، واسماكما فيها.'],
      ['I', "Ayoub. Derrière toi. En plein soleil.", 'Ayoub. Behind you. In broad daylight.', 'أيوب. خلفك. تحت الشمس.']] },
    { t: 'scare', at: 'D', z: 4, secs: 40, o: ["Ils sortent le jour. Survivez", 'They walk in daylight. Survive', 'صاروا يخرجون نهاراً. ابقيا على قيد الحياة'],
      v: { A: ["Ce n'est pas une mutation. C'est ma faute.", 'It is not a mutation. It is my fault.', 'هذا ليس تحوراً. هذا ذنبي.'], I: ["Ils ont appris. Comme nous, ils se souviennent.", 'They have learned. Like us, they remember.', 'لقد تعلموا. مثلنا، صاروا يتذكرون.'] } },
    { t: 'code', at: 'D', door: '1', night: 1, z: 6, o: ['Entrez le code de la barrière au poste de contrôle', 'Enter the gate code at the control post', 'أدخلا رمز البوابة عند نقطة التحكم'] },
    { t: 'both', at: 'X', night: 1, z: 9, o: ['Courez vers la barrière, au sud', 'Run for the gate, to the south', 'اركضا نحو البوابة في الجنوب'] },
    { t: 'scene', lines: [
      ['Ryan', "Allez au village. Demandez Nora. Elle garde les papiers que l'armée a voulu brûler.", 'Go to the village. Ask for Nora. She has the papers the army tried to burn.', 'اذهبا إلى القرية واسألا عن نورا. لديها الأوراق التي أراد الجيش حرقها.'],
      ['N', "Le soleil se lève. Pour la première fois, il ne rassure personne.", 'The sun rises. For the first time, it comforts no one.', 'تشرق الشمس. ولأول مرة لا تطمئن أحداً.']] }
  ]
});

/* ---------- CHAPITRE 4 ---------- */
CH.push({
  id: 4, theme: 'village', title: ['Ceux qui reviennent', 'Those Who Return', 'العائدون'], dayTime: 480,
  map: [
    '################################',
    '#P..t....t..........t....t....Z#',
    '#......######.........#####....#',
    '#..t...#s..s#...t.....#s.s#..t.#',
    '#......#..A.#.........#.B.#....#',
    '#......###.##....t....##.##....#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrr...#',
    '#...t...rr......b..........r.t.#',
    '#.......rr..t...b..t...c...r...#',
    '#####...rr.................r...#',
    '#s.s#...rr..#######........r####',
    '#..C....rr..#s...s#....t...r#Z.#',
    '#...#...rr..#..E..#........r...#',
    '#####...rr..#.....#..t.....r#..#',
    '#...t...rr..#s....#........r####',
    '#.......rr..###.###.......rr...#',
    '#.t.....rrrrrrrrrrrrrrrrrrrr.t.#',
    '#..........t.......t....F......#',
    '#Z..######......######1######..#',
    '#...#s..s#..t...#s....G...s.#..#',
    '#...#..D.#......#...........#..#',
    '#...##.###......#s....s...s.#..#',
    '#......t.....t..#######2#####..#',
    '#...............t.#####X#...t.Z#',
    '################################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "Le village est intact. Les tables sont mises. Des bougies brûlent encore.", 'The village is untouched. Tables are set. Candles still burn.', 'القرية سليمة. الموائد معدّة، والشموع ما زالت مشتعلة.'],
      ['Mia', "Ici, vous vous êtes disputés. La première fois.", 'This is where you argued. The first time.', 'هنا تشاجرتما. في المرة الأولى.']] },
    { t: 'collect', z: 4, items: [['A', 'doc'], ['B', 'doc'], ['C', 'doc'], ['D', 'doc']],
      o: ['Retrouvez les 4 dossiers de Nora dans les maisons', "Find Nora's 4 files in the houses", 'اعثرا على ملفات نورا الأربعة في البيوت'],
      v: { A: ["Je lui ai menti dans cette maison. À elle. Je lui ai dit que tout était sous contrôle.", 'I lied to her in this house. I told her everything was under control.', 'كذبت عليها في هذا البيت. قلت لها إن كل شيء تحت السيطرة.'],
           I: ["Ne lui dis pas encore. Il a fait quelque chose. Quelque chose de terrible.", 'Do not tell him yet. He did something. Something terrible.', 'لا تخبريه الآن. لقد فعل شيئاً. شيئاً فظيعاً.'] } },
    { t: 'talk', npc: 'Nora', at: 'E', z: 2, o: ['Apportez les dossiers à la maison du centre', 'Bring the files to the house in the middle', 'أحضرا الملفات إلى البيت الأوسط'], lines: [
      ['Nora', "Asseyez-vous. Idris prenait toujours cette chaise.", 'Sit down. Idris always took that chair.', 'اجلسا. كان إدريس يختار ذلك الكرسي دائماً.'],
      ['A', "Vous nous connaissiez.", 'You knew us.', 'كنتِ تعرفيننا.'],
      ['Nora', "J'étais votre assistante. J'avais vingt-six ans. Vous vouliez garder les morts parmi nous, et vous avez réussi.", 'I was your assistant. I was twenty-six. You wanted to keep the dead among us, and you succeeded.', 'كنت مساعدتكما. كان عمري ستة وعشرين عاماً. أردتما إبقاء الموتى بيننا، ونجحتما.'],
      ['Nora', "Les créatures ne sont pas vides. Elles sont trop pleines. Quelqu'un crie dans chacune.", 'The creatures are not empty. They are too full. Someone is screaming inside each one.', 'هذه المخلوقات ليست فارغة. إنها ممتلئة أكثر مما تحتمل. في كل منها من يصرخ.'],
      ['Nora', "Mon fils est dans la cave. Il me répond encore, parfois.", 'My son is in the cellar. He still answers me, sometimes.', 'ابني في القبو. ما زال يجيبني أحياناً.']] },
    { t: 'choice', id: 'nora', q: ['Nora vous tend la clé de la cave. Que faites-vous ?', 'Nora hands you the cellar key. What do you do?', 'تعطيكما نورا مفتاح القبو. ماذا تفعلان؟'], opts: [
      { trust: 1, x: ["Épargner son fils et l'écouter", 'Spare her son and listen to him', 'تعفوان عن ابنها وتصغيان إليه'], r: ['Nora', "Il a dit votre nom. Il a dit : la porte rouge se ferme de l'intérieur.", 'He said your name. He said: the red door locks from the inside.', 'نطق باسميكما. قال: الباب الأحمر يُغلق من الداخل.'] },
      { trust: 0, x: ['Mettre fin à sa souffrance', 'End his suffering', 'تنهيان معاناته'], r: ['Nora', "C'était peut-être mieux. Prenez les papiers. Ne revenez pas.", 'Perhaps it was for the best. Take the papers. Do not come back.', 'ربما كان هذا أفضل. خذا الأوراق ولا تعودا.'] }] },
    { t: 'code', at: 'F', door: '1', z: 5, o: ["Ouvrez la grande grange, au sud-est", 'Open the great barn, to the south-east', 'افتحا الحظيرة الكبيرة في الجنوب الشرقي'] },
    { t: 'survive', at: 'G', secs: 90, night: 1, z: 11, open: '2', o: ['La nuit les ramène tous. Défendez la grange', 'Night brings them all back. Defend the barn', 'الليل يعيدهم جميعاً. دافعا عن الحظيرة'] },
    { t: 'both', at: 'X', night: 1, z: 9, o: ['Fuyez par la trappe, au sud de la grange', 'Escape through the hatch, south of the barn', 'اهربا من المخرج جنوب الحظيرة'] },
    { t: 'scene', mem: 1, lines: [
      ['N', "Dossier 4. Compte rendu du dernier soir. « Le Dr Idris a lancé l'essai sans autorisation. Sujet : une enfant. »", 'File 4. Report of the last evening. "Dr Idris started the trial without approval. Subject: a child."', 'الملف الرابع. تقرير الليلة الأخيرة: «بدأ د. إدريس التجربة دون إذن. الحالة: طفلة».'],
      ['I', "Ayoub... c'était toi.", 'Ayoub... it was you.', 'أيوب... كنت أنت.'],
      ['A', "Je sais. Et tu ne m'as pas arrêté. Regarde la signature en bas.", 'I know. And you did not stop me. Look at the signature below.', 'أعرف. وأنتِ لم توقفيني. انظري إلى التوقيع في الأسفل.']] }
  ]
});

/* ---------- CHAPITRE 5 ---------- */
CH.push({
  id: 5, theme: 'metro', title: ["L'homme sans passé", 'The Man Without a Past', 'رجل بلا ماضٍ'], dayTime: 0,
  map: [
    '################################',
    '#P...b....#####......A...####Z.#',
    '#.........#####..........####..#',
    '#....s....#####..b...b...####..#',
    '#.............................##',
    '#...b.........................##',
    '#####..########..#####..########',
    '#Z.....#.....#....#.....#.....Z#',
    '#......#..B..#....#..C..#......#',
    '#..b...#.....#....#.....#...b..#',
    '#......###.###....###.###......#',
    '#..............................#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#..............................#',
    '#s.....s....b....E...b...s.....#',
    '###.#########################.##',
    '###.#########################.##',
    '#....#####..............####...#',
    '#.H..#####..b...G....b..####.K.#',
    '#....1.....................1...#',
    '#s..s#####..b........b..####s..#',
    '#################2##############',
    '################.X.#############',
    '################################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "Le métro. Ici, il n'y a plus ni jour ni nuit. Seulement l'écho.", 'The metro. There is no day or night here. Only the echo.', 'المترو. لا نهار هنا ولا ليل. الصدى فقط.'],
      ['A', "Chaque pas porte à cent mètres. On marche accroupis.", 'Every step carries a hundred metres. We crouch.', 'كل خطوة تُسمع من مئة متر. سنمشي منحنيين.']] },
    { t: 'collect', night: 1, z: 6, items: [['A', 'tape'], ['B', 'tape'], ['C', 'tape']],
      o: ['Trouvez les trois cassettes du projet', 'Find the three project tapes', 'اعثرا على أشرطة المشروع الثلاثة'],
      v: { A: ["Il y a un homme en bas. Il porte ma montre.", 'There is a man down there. He is wearing my watch.', 'هناك رجل في الأسفل. إنه يضع ساعتي.'],
           I: ["Les aveugles entendent battre ton cœur. Reste loin d'eux.", 'The blind ones can hear your heartbeat. Stay away from them.', 'العميان يسمعون نبض قلبك. ابتعدي عنهم.'] } },
    { t: 'talk', npc: 'Adam', at: 'E', night: 1, z: 0, o: ['Un homme chantonne sur le quai sud', 'A man is humming on the south platform', 'رجل يدندن على الرصيف الجنوبي'], lines: [
      ['Adam', "Je connais cette chanson, mais je ne connais pas mon nom. C'est Adam, je crois. C'est écrit sur mon bras.", 'I know this song, but I do not know my name. Adam, I think. It is written on my arm.', 'أعرف هذا اللحن ولا أعرف اسمي. آدم على ما أظن. مكتوب على ذراعي.'],
      ['I', "Vous avez une montre gravée. « À Idris, de Selma ».", 'Your watch is engraved. "To Idris, from Selma".', 'ساعتك منقوشة: «إلى إدريس، من سلمى».'],
      ['Adam', "On m'a dit de la rendre à l'homme qui aurait peur en la voyant. Vous avez peur.", 'I was told to return it to the man who would be afraid to see it. You are afraid.', 'قيل لي أن أعيدها إلى الرجل الذي سيخاف حين يراها. أنت خائف.'],
      ['Adam', "J'étais le directeur. J'ai vendu votre travail. Chaque matin je l'oublie, et chaque soir je m'en souviens.", 'I was the director. I sold your work. Every morning I forget, and every night I remember.', 'كنت المدير. بعت عملكما. كل صباح أنسى، وكل مساء أتذكر.']] },
    { t: 'choice', id: 'adam', q: ['Adam veut venir avec vous au laboratoire.', 'Adam wants to come with you to the lab.', 'آدم يريد مرافقتكما إلى المختبر.'], opts: [
      { trust: 1, x: ["L'emmener et lui pardonner", 'Take him along and forgive him', 'تأخذانه معكما وتسامحانه'], r: ['Adam', "Alors, ce soir, je me souviendrai de quelque chose de bien.", 'Then tonight I will remember something good.', 'إذن سأتذكر هذه الليلة شيئاً جميلاً.'] },
      { trust: 0, x: ['Prendre sa carte et le laisser', 'Take his pass and leave him', 'تأخذان بطاقته وتتركانه'], r: ['Adam', "C'est juste. C'est exactement ce que je vous ai fait.", 'That is fair. It is exactly what I did to you.', 'هذا عدل. هذا بالضبط ما فعلته بكما.'] }] },
    { t: 'code', at: 'H', door: '1', night: 1, z: 7, o: ['Déverrouillez la voie de service, au sud-ouest', 'Unlock the service passage, south-west', 'افتحا ممر الخدمة في الجنوب الغربي'] },
    { t: 'lever', a: 'H', b: 'K', night: 1, z: 7, o: ['Lancez la rame : un à chaque poste, en même temps', 'Start the train: one at each post, together', 'شغّلا القطار: كل واحد عند لوحة، معاً'] },
    { t: 'survive', at: 'G', secs: 95, night: 1, z: 12, open: '2', o: ["Le moteur les attire. Tenez jusqu'à l'ouverture", 'The engine draws them in. Hold until the doors open', 'المحرك يجذبهم. اصمدا حتى تُفتح الأبواب'] },
    { t: 'both', at: 'X', night: 1, z: 10, o: ['Montez dans la rame', 'Get on the train', 'اصعدا إلى القطار'] },
    { t: 'scene', mem: 1, lines: [
      ['N', "Cassette 3. Une voix de femme, calme. « S'il ne sort pas dans une minute, je ferme la porte rouge. »", 'Tape 3. A woman, calm. "If he is not out in one minute, I close the red door."', 'الشريط الثالث. صوت امرأة هادئ: «إن لم يخرج خلال دقيقة، سأغلق الباب الأحمر».'],
      ['I', "Je t'ai enfermé dedans.", 'I locked you in.', 'أنا من حبستك في الداخل.'],
      ['A', "Et tu es restée devant la porte jusqu'à la fin. Je t'entendais.", 'And you stayed at the door until the end. I could hear you.', 'وبقيتِ أمام الباب حتى النهاية. كنت أسمعك.']] }
  ]
});

/* ---------- CHAPITRE 6 ---------- */
CH.push({
  id: 6, theme: 'lab', title: ['La porte rouge', 'The Red Door', 'الباب الأحمر'], dayTime: 0,
  map: [
    '################################',
    '#P...#..s..s..#...Z..#..s.s...##',
    '#....#...A....#......#....B...##',
    '#....#..s..s..#..b...#..s.s...##',
    '#....#####.#####..#######.######',
    '#..............................#',
    '#....b....................b....#',
    '###.#######..######..#######.###',
    '#Z..#d...d#..#s..s#..#s...s#..Z#',
    '#...#..C..#..#....#..#..H..#...#',
    '#...#d...d#..#.E..#..#s...s#...#',
    '#...###.###..##..##..###.###...#',
    '#..............................#',
    '#..b.......b........b.......b..#',
    '#######.######.#########.#######',
    '#s...K..######1#######......s..#',
    '#.......#s..........s#..F......#',
    '#s......#............#......s..#',
    '#########.....G......###########',
    '#########s..........s###########',
    '##############2#################',
    '############.....###############',
    '############..X..###############',
    '############.....###############',
    '################################'
  ],
  steps: [
    { t: 'scene', lines: [
      ['N', "PROJECT REBIRTH, niveau moins six. Les lumières s'allument devant vous, comme si on vous attendait.", 'PROJECT REBIRTH, level minus six. The lights come on ahead of you, as if you were expected.', 'PROJECT REBIRTH، الطابق السادس تحت الأرض. تضاء الأنوار أمامكما كأن أحداً ينتظركما.'],
      ['Mia', "C'est ma chambre, là-bas. J'avais un poisson.", 'That was my room, over there. I had a fish.', 'تلك غرفتي هناك. كان عندي سمكة.']] },
    { t: 'collect', night: 1, z: 6, items: [['A', 'log'], ['B', 'log'], ['C', 'log']],
      o: ['Récupérez les trois journaux du dernier soir', 'Recover the three logs from the last night', 'استعيدا سجلات الليلة الأخيرة الثلاثة'],
      v: { A: ["Je n'ai pas voulu la gloire. Je voulais qu'elle vive.", 'I did not want glory. I wanted her to live.', 'لم أرد المجد. أردتها أن تعيش.'],
           I: ["Mia était notre fille.", 'Mia was our daughter.', 'ميا كانت ابنتنا.'] } },
    { t: 'scene', mem: 1, lines: [
      ['N', "Journal final. Mia, sept ans, malade, condamnée. Ses parents : Dr Idris et Dr Selma.", 'Final log. Mia, seven, sick, out of time. Parents: Dr Idris and Dr Selma.', 'السجل الأخير. ميا، سبع سنوات، مرض لا شفاء منه. الوالدان: د. إدريس ود. سلمى.'],
      ['A', "J'ai gardé sa conscience. Mais le cri de cette nuit-là est resté dans le signal.", 'I saved her mind. But the scream from that night stayed in the signal.', 'أنقذت وعيها. لكن صرخة تلك الليلة بقيت في الإشارة.'],
      ['I', "Le cri qu'ils entendent tous. C'était le mien.", 'The scream they all hear. It was mine.', 'الصرخة التي يسمعونها جميعاً كانت صرختي.'],
      ['Mia', "Vous êtes revenus sept fois. À chaque fois, vous vous retrouvez.", 'You have come back seven times. Every time, you find each other.', 'عدتما سبع مرات. وفي كل مرة تجدان بعضكما.']] },
    { t: 'lever', a: 'H', b: 'K', night: 1, z: 7, o: ['Réactivez le noyau : un à chaque console, en même temps', 'Reactivate the core: one at each console, together', 'أعيدا تشغيل النواة: كل واحد عند لوحة، معاً'] },
    { t: 'talk', npc: 'Elena', at: 'E', night: 1, z: 0, o: ['Elena vous a suivis. Rejoignez-la au centre', 'Elena followed you. Meet her in the middle', 'إلينا تبعتكما. التقيا بها في الوسط'], lines: [
      ['Elena', "Mon père était Adam. J'ai repris l'expérience pour le guérir. La deuxième vague, c'est moi.", 'Adam is my father. I restarted the experiment to heal him. The second wave was me.', 'آدم هو أبي. أعدت التجربة لأعالجه. الموجة الثانية كانت بسببي.'],
      ['Elena', "Le noyau peut être coupé. Mais il tient tout : le signal, les morts, Mia, et vos souvenirs.", 'The core can be shut down. But it holds everything: the signal, the dead, Mia, and your memories.', 'يمكن إيقاف النواة. لكنها تحفظ كل شيء: الإشارة، والموتى، وميا، وذكرياتكما.'],
      ['Mia', "Moi, je suis fatiguée. Mais je veux que ce soit vous qui choisissiez.", 'I am tired. But I want it to be you who chooses.', 'أنا متعبة. لكنني أريد أن تختارا أنتما.']] },
    { t: 'code', at: 'F', door: '1', night: 1, z: 8, o: ['Entrez le code de la porte rouge dans la salle est', 'Enter the red door code in the east room', 'أدخلا رمز الباب الأحمر في الغرفة الشرقية'] },
    { t: 'survive', at: 'G', secs: 110, night: 1, z: 13, open: '2', o: ['Le noyau se réveille. Défendez la salle', 'The core is waking. Defend the chamber', 'النواة تستيقظ. دافعا عن القاعة'] },
    { t: 'both', at: 'X', night: 1, z: 6, o: ['Approchez du noyau, ensemble', 'Approach the core, together', 'اقتربا من النواة معاً'] },
    { t: 'choice', id: 'final', q: ["Cette fois, vous êtes du même côté de la porte. Que faites-vous ?", 'This time you are on the same side of the door. What do you do?', 'هذه المرة أنتما في الجهة نفسها من الباب. ماذا تفعلان؟'], opts: [
      { x: ['Éteindre le noyau et laisser partir Mia', 'Shut down the core and let Mia go', 'تطفئان النواة وتتركان ميا ترحل'], end: 'cure' },
      { x: ['Tout recommencer depuis le premier jour', 'Start again from the first day', 'تعيدان كل شيء من اليوم الأول'], end: 'loop' },
      { x: ['Brûler le laboratoire et fuir', 'Burn the lab and run', 'تحرقان المختبر وتهربان'], end: 'burn' }] },
    { t: 'end' }
  ]
});

var ENDINGS = {
  together: { title: ['Le deuxième silence', 'The Second Silence', 'الصمت الثاني'], lines: [
    ['N', "Elena, Ryan, Nora et Adam tiennent la porte, tous les quatre. Vous coupez le noyau à deux mains.", 'Elena, Ryan, Nora and Adam hold the door, all four of them. You shut down the core together.', 'إلينا ورايان ونورا وآدم يسندون الباب معاً. تطفئان النواة بيد واحدة.'],
    ['Mia', "Cette fois, j'ai entendu la pluie avant vous.", 'This time I heard the rain before you did.', 'هذه المرة سمعت المطر قبلكما.'],
    ['N', "Dehors, des milliers de gens s'assoient par terre et se taisent. Pas de faim. De soulagement.", 'Outside, thousands of people sit on the ground in silence. Not from hunger. From relief.', 'في الخارج يجلس الآلاف على الأرض صامتين. ليس جوعاً، بل ارتياحاً.'],
    ['I', "Je me souviens de tout, Ayoub. Et je reste.", 'I remember everything, Ayoub. And I am staying.', 'أتذكر كل شيء يا أيوب. وسأبقى.'],
    ['A', "Alors on commence. Pour de vrai.", 'Then we begin. For real.', 'إذن نبدأ. هذه المرة حقاً.']] },
  forget: { title: ['Deux inconnus', 'Two Strangers', 'غريبان'], lines: [
    ['N', "Personne n'était là pour tenir le signal. Vous éteignez le noyau, et il emporte vos souvenirs avec lui.", 'No one was there to hold the signal. You shut the core down, and it takes your memories with it.', 'لم يكن هناك من يثبت الإشارة. تطفئان النواة فتأخذ ذكرياتكما معها.'],
    ['N', "Le monde guérit. Au printemps, deux inconnus s'assoient sur le même banc.", 'The world heals. In spring, two strangers sit on the same bench.', 'يشفى العالم. وفي الربيع يجلس غريبان على المقعد نفسه.'],
    ['I', "Pardon... on se connaît ?", 'Sorry... do we know each other?', 'عفواً... هل نعرف بعضنا؟'],
    ['A', "Non. Mais j'ai l'impression d'être en retard.", 'No. But I feel as if I am late.', 'لا. لكنني أشعر أنني تأخرت.']] },
  loop: { title: ['La huitième fois', 'The Eighth Time', 'المرة الثامنة'], lines: [
    ['Mia', "Vous aviez promis de ne plus le faire.", 'You promised you would not do it again.', 'وعدتماني ألا تكررا ذلك.'],
    ['N', "La lumière devient blanche. Une rue, un matin. Un téléphone sans batterie.", 'The light turns white. A street, a morning. A phone with no battery.', 'يبيضّ الضوء. شارع، وصباح. وهاتف بلا بطارية.'],
    ['I', "On reste ensemble. On cherche à manger avant la nuit.", 'We stay together. We find food before dark.', 'نبقى معاً. نبحث عن الطعام قبل الليل.'],
    ['A', "J'ai déjà vécu ça.", 'I have lived this before.', 'لقد عشت هذا من قبل.']] },
  burn: { title: ['Cendres', 'Ashes', 'رماد'], lines: [
    ['N', "Le feu prend vite. Vous courez sans vous retourner. Derrière la porte, une petite voix compte jusqu'à soixante.", 'The fire spreads fast. You run without looking back. Behind the door, a small voice counts to sixty.', 'تنتشر النار بسرعة. تركضان دون التفات. وخلف الباب صوت صغير يعدّ حتى الستين.'],
    ['N', "Le signal ne s'éteint pas. Il n'a plus de source. Il est partout.", 'The signal does not stop. It has no source now. It is everywhere.', 'الإشارة لا تتوقف. لم يعد لها مصدر. صارت في كل مكان.'],
    ['I', "On est vivants.", 'We are alive.', 'نحن أحياء.'],
    ['A', "Oui. Ne parle pas trop fort.", 'Yes. Do not speak too loudly.', 'نعم. لا ترفعي صوتك.']] },
  betray: { title: ['Porte fermée', 'Closed Door', 'الباب المغلق'], lines: [
    ['N', "Au moment où vous touchez le noyau, la porte rouge se ferme. De l'extérieur.", 'As you touch the core, the red door closes. From the outside.', 'لحظة لمسكما النواة يُغلق الباب الأحمر. من الخارج.'],
    ['Elena', "Vous n'avez fait confiance à personne. Moi non plus.", 'You trusted no one. Neither did I.', 'لم تثقا بأحد. وأنا أيضاً لم أثق.'],
    ['A', "Cette fois, tu es du bon côté avec moi.", 'This time, you are on this side with me.', 'هذه المرة أنتِ معي في الجهة نفسها.'],
    ['I', "C'est tout ce que je voulais changer.", 'It is the only thing I wanted to change.', 'هذا كل ما أردت تغييره.']] }
};

function ending(choice, trust) {
  if (trust <= 1 && choice === 'cure') return 'betray';
  if (choice === 'cure') return trust >= 4 ? 'together' : 'forget';
  return choice;
}

window.STORY = { NAMES: NAMES, CH: CH, ENDINGS: ENDINGS, ending: ending };
})();
