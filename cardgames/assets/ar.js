/* Arabic text for the card games (loaded only on /ar/cardgames/ pages, before core.js).
   core.js passes every message, button, badge, side note, score table and summary through
   CG.tr(), which looks a text piece up here: first as a whole, then against the patterns.
   Anything not found stays in English, so a missing line never breaks a game. */
(function () {
  const N = {
    You: 'أنت', Omar: 'عمر', Lina: 'لينا', Sami: 'سامي', Wei: 'وي', Mei: 'مي', Ivan: 'إيفان', Rafael: 'رافائيل',
    Budi: 'بودي', Sari: 'ساري', Dewi: 'ديوي', Tunde: 'توندي', Ngozi: 'نغوزي', Emeka: 'إيميكا', Rafi: 'رافي', Mitu: 'ميتو', Jamal: 'جمال',
  };
  const TITLES = {
    Tarneeb: 'الطرنيب', Trix: 'التركس', Mendikot: 'منديكوت', 'Dou Dizhu': 'دو ديزو', Spades: 'السبيدز', Hearts: 'الهارتس',
    Cangkulan: 'تشانغكولان', 'Court Piece': 'كورت بيس', Whot: 'الووت', Truco: 'التروكو', 'Call Break': 'كول بريك', Durak: 'الدوراك',
  };
  const name = (s) => s.split(' & ').map((x) => N[x] || x).join(' و');
  const you = (s) => s === 'You';
  const W = {
    // game intros
    'Four players, each for themselves. Spades are always trump and you must beat the trick whenever you can. Call your tricks, then make them, over five rounds.': 'أربعة لاعبين، كلٌّ لنفسه. البستوني هو الحكم دائمًا، ويجب أن تعلو على اللمّة متى استطعت. توقّع لمّاتك ثم حقّقها، على مدى خمس جولات.',
    'Seven cards each and a deck in the middle. Follow the suit that was led or keep drawing until you can. Get rid of every card before the others do.': 'سبع أوراق لكل لاعب وكومة في الوسط. اتبع النقشة التي بدأ بها اللعب، أو واصل السحب حتى تستطيع. تخلّص من كل أوراقك قبل الآخرين.',
    'You and Lina (opposite) against Omar and Sami. The caller picks trump after seeing only five cards. First team to seven tricks wins the hand; seven in a row is a Kot.': 'أنت ولينا (مقابلك) ضد عمر وسامي. يختار المُعلِن الحكم بعد رؤية خمس أوراق فقط. أول فريق يصل إلى سبع لمّات يربح اليد، وسبع متتالية تُسمّى «كوت».',
    'Fight the Landlord: bid to become the landlord and play alone against two farmers, or team up as a farmer to stop them. Shed singles, pairs, straights, airplanes and bombs.': 'حارب الإقطاعي: زايد لتصبح الإقطاعي وتلعب وحدك ضد فلاحَين، أو تعاون كفلاح لإيقافه. تخلّص من المفردات والأزواج والمتتاليات والطائرات والقنابل.',
    'A one-on-one duel with Ivan. Attack with any card, defend with a higher card of the same suit or a trump, and get rid of all your cards before the deck runs out on you.': 'مبارزة واحد ضد واحد مع إيفان. هاجم بأي ورقة، ودافع بورقة أعلى من النقشة نفسها أو بورقة حكم، وتخلّص من كل أوراقك قبل أن تنفد الكومة.',
    'Every heart costs a point and the Queen of Spades costs 13. Take them all and you shoot the moon. Lowest score when someone hits 100 wins.': 'كل ورقة كبة بنقطة، وبنت البستوني بـ13. خذها كلها و«تطلق النار على القمر». وعندما يصل أحدهم إلى 100، يفوز صاحب أقل نتيجة.',
    'You and Lina (opposite) against Omar and Sami. Win the hand by capturing three or four of the tens. The first player who cannot follow suit sets the trump.': 'أنت ولينا (مقابلك) ضد عمر وسامي. اربح اليد بأسر ثلاث من العشرات أو أربع. وأول لاعب لا يستطيع اتباع النقشة يحدد الحكم.',
    'You and Lina (opposite) against Omar and Sami. Spades are always trump. Bid your tricks, make your contract, and watch your bags.': 'أنت ولينا (مقابلك) ضد عمر وسامي. البستوني هو الحكم دائمًا. زايد على لمّاتك، وحقّق عقدك، وانتبه لأكياسك.',
    'You and Lina (opposite) against Omar and Sami. Bid how many tricks your team will take, pick the trump suit, and race to 41.': 'أنت ولينا (مقابلك) ضد عمر وسامي. زايد على عدد اللمّات التي سيأخذها فريقك، واختر نقشة الطرنيب، وتسابق إلى 41.',
    'Every player owns a kingdom of five contracts: King of Hearts, Queens, Diamonds, Collections and the Trix layout. Avoid penalty cards, then race to empty your hand.': 'لكل لاعب مملكة من خمسة عقود: شايب الكبة، والبنات، والديناري، واللطوش، وترتيب التركس. تجنّب أوراق العقوبة، ثم تسابق لإفراغ يدك.',
    'Truco Paulista against Rafael. Three cards each, best of three tricks. The vira decides the manilhas. Shout Truco to raise the stakes, or bluff and hope he runs. First to 12.': 'تروكو باوليستا ضد رافائيل. ثلاث أوراق لكلٍّ منكما، والأفضل من ثلاث لمّات. الفيرا تحدد المانيلْيا. اصرخ «تروكو» لرفع الرهان، أو اخدع وتمنَّ أن ينسحب. الأول إلى 12.',
    'Match the shape or the number on the pile. Hit the next player with Pick Two, freeze them with Suspension, or play Whot and call any shape. First to empty their hand wins.': 'طابق الشكل أو الرقم على الكومة. اضرب اللاعب التالي بـ«اسحب اثنتين»، أو جمّده بـ«الإيقاف»، أو العب «ووت» واطلب أي شكل. أول من يفرغ يده يفوز.',
    Trix: 'التركس',
    // shared table
    'Your turn: follow suit if you can.': 'دورك: اتبع النقشة إن استطعت.', 'Your lead: play any card.': 'دورك في البدء: العب أي ورقة.',
    'Your turn': 'دورك', 'Select cards': 'اختر الأوراق', Play: 'العب', Pass: 'تمرير', Hint: 'تلميح', 'Hint: pass this turn.': 'تلميح: مرّر هذا الدور.',
    Choose: 'اختر', Continue: 'متابعة', 'Game over': 'انتهت اللعبة', 'Play again': 'العب مجددًا',
    'Something went wrong. Press New game to restart.': 'حدث خطأ. اضغط «لعبة جديدة» للبدء من جديد.', 'That move is not allowed.': 'هذه الحركة غير مسموحة.',
    'New game': 'لعبة جديدة', Fast: 'سريع', Sound: 'الصوت', Music: 'الموسيقى', '⛶ Full screen': '⛶ ملء الشاشة', '✕ Exit full screen': '✕ الخروج من ملء الشاشة',
    'Big Joker': 'الجوكر الكبير', 'Small Joker': 'الجوكر الصغير', 'Your lead.': 'دورك في البدء.', 'Follow suit.': 'اتبع النقشة.',
    'Follow suit if you can.': 'اتبع النقشة إن استطعت.', Bidding: 'المزايدة', Team: 'الفريق', Score: 'النتيجة', Player: 'اللاعب', Final: 'النهائي',
    Total: 'المجموع', Round: 'الجولة', Points: 'النقاط', Tricks: 'اللمّات', 'This hand': 'هذه اليد', 'This deal': 'هذه التوزيعة', 'Your team': 'فريقك',
    'You + Lina': 'أنت + لينا', 'Omar + Sami': 'عمر + سامي', 'Omar and Sami': 'عمر وسامي', 'You win!': 'فزت!', 'You and Lina win!': 'فزت أنت ولينا!',
    'Omar and Sami win this time.': 'فاز عمر وسامي هذه المرة.', 'Your team wins the hand': 'فريقك يربح اليد', 'Omar and Sami win the hand': 'عمر وسامي يربحان اليد',
    'Hand complete': 'انتهت اليد', Kingdom: 'المملكة',
    // Call Break
    'Spades are trump': 'البستوني هو الحكم', 'Your call: how many tricks will you win?': 'توقّعك: كم لمّة ستربح؟',
    'Follow suit and beat the highest card if you can; if you have none, trump with a spade.': 'اتبع النقشة واعلُ على أعلى ورقة إن استطعت؛ وإن لم يكن معك منها، فاقطع بالبستوني.',
    Call: 'التوقّع', Won: 'ربح',
    // Cangkulan
    'Cannot follow': 'لا يستطيع الاتباع', 'The deck is empty and you cannot follow: throw away any card.': 'الكومة فارغة ولا تستطيع الاتباع: ارمِ أي ورقة.',
    'You went out first. You win!': 'خرجت أولًا. فزت!', 'You were left holding cards. Better luck next time.': 'بقيت الأوراق معك. حظًا أوفر في المرة القادمة.',
    'First out wins · last holding cards loses': 'أول من يخرج يفوز · وآخر من تبقى معه أوراق يخسر', Place: 'الترتيب',
    // Court Piece
    Hands: 'الأيادي', Caller: 'المُعلِن', 'You are the caller. Look at your 5 cards and choose trump:': 'أنت المُعلِن. انظر إلى أوراقك الخمس واختر الحكم:',
    'Kot!': 'كوت!', 'Seven tricks in a row: worth 2.': 'سبع لمّات متتالية: بنقطتين.', 'Hands won': 'الأيادي المربوحة',
    // Dou Dizhu
    Single: 'مفردة', Pair: 'زوج', Triple: 'ثلاثية', 'Triple + 1': 'ثلاثية + 1', 'Triple + pair': 'ثلاثية + زوج', Straight: 'متتالية',
    'Pair sequence': 'سلسلة أزواج', Airplane: 'طائرة', 'Airplane + wings': 'طائرة + أجنحة', 'Four + two': 'أربعة + اثنتان', 'Four + two pairs': 'أربعة + زوجان',
    Bomb: 'قنبلة', Rocket: 'صاروخ', 'Bidding for landlord': 'المزايدة على الإقطاعي', 'Bid to be the landlord (you play alone for these stakes):': 'زايد لتكون الإقطاعي (تلعب وحدك على هذا الرهان):',
    'Nobody bid. Redealing.': 'لم يزايد أحد. إعادة التوزيع.', Landlord: 'الإقطاعي', 'Your lead: play any combination.': 'دورك في البدء: العب أي تشكيلة.',
    'That is not a valid combination.': 'هذه ليست تشكيلة صحيحة.', 'That does not beat the cards on the table.': 'هذه لا تغلب الأوراق التي على الطاولة.',
    'Not allowed.': 'غير مسموح.', 'The farmers win': 'الفلاحان يفوزان', 'You are on the winning side.': 'أنت في الطرف الفائز.', 'You are on the losing side.': 'أنت في الطرف الخاسر.',
    'You win the match!': 'فزت بالمباراة!',
    // Durak
    Attacking: 'يهاجم', Defending: 'يدافع', 'Add a card of a rank already on the table, or stop the attack.': 'أضف ورقة من رتبة موجودة على الطاولة، أو أوقف الهجوم.',
    'Attack: play any card.': 'هجوم: العب أي ورقة.', 'Done (bito)': 'انتهى (بيتو)', 'Take cards': 'خذ الأوراق', 'Bito: the cards are discarded.': 'بيتو: استُبعدت الأوراق.',
    'Both of you went out together: a draw.': 'خرجتما معًا: تعادل.', 'You are the durak this time. Ivan went out first.': 'أنت الدوراك هذه المرة. خرج إيفان أولًا.',
    'You got rid of all your cards. Ivan is the durak!': 'تخلّصت من كل أوراقك. إيفان هو الدوراك!',
    // Hearts
    'Lowest wins at 100': 'الأقل يفوز عند 100', 'Pass these 3': 'مرّر هذه الثلاث', 'Pick exactly 3 cards.': 'اختر 3 أوراق بالضبط.', 'Lead the 2♣.': 'ابدأ بـ 2♣.',
    'Your lead (hearts are not broken yet).': 'دورك في البدء (لم تُكسر الكبة بعد).', left: 'اليسار', right: 'اليمين', across: 'المقابل',
    // Mendikot
    'not set yet': 'لم يُحدَّد بعد', 'Follow suit if you can. If you cannot, the card you play sets the trump.': 'اتبع النقشة إن استطعت. وإن لم تستطع، فالورقة التي تلعبها تحدد الحكم.',
    'Whitewash: all 13 tricks!': 'تبييض: اللمّات الـ13 كلها!', 'Mendikot: all four tens!': 'منديكوت: العشرات الأربع كلها!', Tens: 'العشرات',
    // Spades
    Bags: 'الأكياس', 'Spades are trump<br>Bidding': 'البستوني هو الحكم<br>المزايدة',
    'Your bid: how many tricks will you take? (Nil = none at all, worth 100)': 'مزايدتك: كم لمّة ستأخذ؟ (نيل = لا شيء إطلاقًا، بـ100)', Nil: 'نيل',
    'Follow suit if you can. If you cannot, a spade will trump.': 'اتبع النقشة إن استطعت. وإن لم تستطع، فالبستوني يقطع.',
    'Your lead (spades are not broken yet).': 'دورك في البدء (لم يُكسر البستوني بعد).', Bid: 'المزايدة', Took: 'أخذ',
    // Tarneeb
    'Everyone passed. New deal.': 'مرّر الجميع. توزيعة جديدة.', 'You won the bid. Choose the trump suit (tarneeb):': 'ربحت المزايدة. اختر نقشة الطرنيب:',
    // Trix
    'King of Hearts': 'شايب الكبة', King: 'الشايب', Queens: 'البنات', Diamonds: 'الديناري', Collections: 'اللطوش', 'How long a game?': 'ما طول الدور؟',
    'Short: 1 kingdom (5 deals)': 'قصير: مملكة واحدة (5 توزيعات)', 'Full: 4 kingdoms (20 deals)': 'كامل: 4 ممالك (20 توزيعة)',
    'Your kingdom: choose the next contract': 'مملكتك: اختر العقد التالي', 'No card fits. You pass.': 'لا ورقة تناسب. تمرّر.',
    'Play a Jack, or a card next to a row (one lower or one higher).': 'العب ولدًا، أو ورقة بجانب صف (أدنى بواحدة أو أعلى بواحدة).', none: 'لا شيء',
    // Truco
    Tentos: 'النقاط', 'First to 12': 'الأول إلى 12', 'Mão de onze: you are on 11. Play this hand for 3 points, or run (Rafael gets 1)?': 'ماو دي أونزي: معك 11. تلعب هذه اليد مقابل 3 نقاط، أو تنسحب (ويحصل رافائيل على نقطة)؟',
    'Play for 3': 'العب مقابل 3', Run: 'انسحب', Accept: 'اقبل', 'Beat their card if you can.': 'اغلب ورقته إن استطعت.', 'TRUCO!': 'تروكو!', 'Tie (cangou)!': 'تعادل (كانغو)!',
    'Você ganhou! You reached 12 first.': 'Você ganhou! وصلت إلى 12 أولًا.', 'Rafael reached 12 first. Play again for revenge.': 'وصل رافائيل إلى 12 أولًا. العب مجددًا لتنتقم.',
    // Whot
    'Match the shape or number, or go to market.': 'طابق الشكل أو الرقم، أو اذهب إلى السوق.', 'Nothing matches. Go to market.': 'لا شيء يطابق. اذهب إلى السوق.',
    'Go to market': 'اذهب إلى السوق', 'Went to market': 'ذهب إلى السوق', 'Last card!': 'آخر ورقة!', 'Whot! Call the shape the next player must play:': 'ووت! اطلب الشكل الذي يجب على اللاعب التالي أن يلعبه:',
    Suspended: 'موقوف', 'Card total': 'مجموع الأوراق', 'Cards left': 'الأوراق الباقية', 'Check up! You win!': 'Check up! فزت!',
    Circle: 'دائرة', Triangle: 'مثلث', Cross: 'صليب', Square: 'مربع', Star: 'نجمة', Whot: 'ووت',
  };
  const NM = '(You|[A-Z][a-z]+(?: & [A-Z][a-z]+)*)';
  const P = [
    [/^Play (.+)$/, (m) => `العب ${TITLES[m[1]] || m[1]}`],
    [/^Round (\d+) of (\d+)$/, (m) => `الجولة ${m[1]} من ${m[2]}`],
    [/^Round (\d+) complete$/, (m) => `انتهت الجولة ${m[1]}`],
    [/^Call (\d+)$/, (m) => `توقّع ${m[1]}`],
    [/^Call (\d+) · (\d+)$/, (m) => `توقّع ${m[1]} · ${m[2]}`],
    [/^Bid (\d+)$/, (m) => `زايد ${m[1]}`],
    [/^Bid (\d+) · took (\d+)$/, (m) => `زايد ${m[1]} · أخذ ${m[2]}`],
    [/^Nil · took (\d+)$/, (m) => `نيل · أخذ ${m[1]}`],
    [/^Bid (\d+) · took (\d+) tricks$/, (m) => `المزايدة ${m[1]} · أخذ ${m[2]} لمّات`],
    [/^First to (\d+)$/, (m) => `الأول إلى ${m[1]}`],
    [/^Team tricks: (\d+)$/, (m) => `لمّات الفريق: ${m[1]}`],
    [/^Bid how many of 13 tricks your team will win(?: \(highest so far: (\d+)\))?$/, (m) => `كم لمّة من 13 سيربح فريقك؟${m[1] ? ` (أعلى مزايدة حتى الآن: ${m[1]})` : ''}`],
    [new RegExp(`^(Your team|Omar and Sami) (made the bid|fell short)$`), (m) => `${m[1] === 'Your team' ? 'فريقك' : 'عمر وسامي'} ${m[2] === 'made the bid' ? (m[1] === 'Your team' ? 'حقّق المزايدة' : 'حقّقا المزايدة') : (m[1] === 'Your team' ? 'قصّر عن المزايدة' : 'قصّرا عن المزايدة')}`],
    [new RegExp(`^${NM} wins\\.$`), (m) => `فاز ${name(m[1])}.`],
    [new RegExp(`^${NM} wins the match\\.$`), (m) => `فاز ${name(m[1])} بالمباراة.`],
    [new RegExp(`^${NM} went out first\\.$`), (m) => `خرج ${name(m[1])} أولًا.`],
    [/^Drew (\d+)$/, (m) => `سحب ${m[1]}`],
    [/^Deck: (\d+) cards?$/, (m) => `الكومة: ${m[1]}`],
    [/^Out · (1st|2nd|3rd|4th)$/, (m) => `خرج · ${{ '1st': 'الأول', '2nd': 'الثاني', '3rd': 'الثالث', '4th': 'الرابع' }[m[1]]}`],
    [/^Out · \+(\d+)$/, (m) => `خرج · +${m[1]}`],
    [new RegExp(`^${NM} is calling trump$`), (m) => `${name(m[1])} يختار الحكم`],
    [new RegExp(`^Called by ${NM}$`), (m) => `اختاره ${name(m[1])}`],
    [/^Trump$/, () => 'الحكم'], [/^Trump: ?$/, () => 'الحكم: '],
    [/^(\d+) tricks?$/, (m) => `${m[1]} لمّات`],
    [/^Seven tricks to (\d+)\.$/, (m) => `سبع لمّات مقابل ${m[1]}.`],
    [/^(\d+) points?$/, (m) => `${m[1]} نقاط`],
    [/^Landlord: (.+) · stake (\d+)$/, (m) => `الإقطاعي: ${name(m[1])} · الرهان ${m[2]}`],
    [/^Beat the (\w[\w +]*) with the same kind of combination, higher, or pass\.$/, (m) => `اغلب «${(W[m[1][0].toUpperCase() + m[1].slice(1)] || m[1])}» بتشكيلة من النوع نفسه أعلى منها، أو مرّر.`],
    [/^(.+)! Stakes double\.$/, (m) => `${W[m[1]] || m[1]}! يتضاعف الرهان.`],
    [/^The landlord \((.+)\) wins$/, (m) => `الإقطاعي (${name(m[1])}) يفوز`],
    [/^Stake (\d+) × (\d+)( \(spring!\))?$/, (m) => `الرهان ${m[1]} × ${m[2]}${m[3] ? ' (ربيع!)' : ''}`],
    [new RegExp(`^${NM} attacks? first \\(lowest trump\\)$`), (m) => `${name(m[1])} ${you(m[1]) ? 'تهاجم' : 'يهاجم'} أولًا (أدنى حكم)`],
    [/^Beat the (.+) with a higher (.) or a trump, or take the cards\.$/, (m) => `اغلب ${m[1]} بورقة ${m[2]} أعلى أو بورقة حكم، أو خذ الأوراق.`],
    [new RegExp(`^${NM} takes? the cards\\.$`), (m) => (you(m[1]) ? 'تأخذ الأوراق.' : `${name(m[1])} يأخذ الأوراق.`)],
    [/^You take the cards\.$/, () => 'تأخذ الأوراق.'],
    [/^Hand (\d+)$/, (m) => `اليد ${m[1]}`], [/^Pass (left|right|across)$/, (m) => `التمرير إلى ${W[m[1]]}`],
    [/^Choose 3 cards to pass (left|right|across)\.$/, (m) => `اختر 3 أوراق لتمريرها إلى ${W[m[1]]}.`],
    [/^You received: (.+)$/, (m) => `وصلك: ${m[1]}`],
    [/^(\d+) pts$/, (m) => `${m[1]} نقطة`],
    [new RegExp(`^${NM} shot the moon! Everyone else takes 26\\.$`), (m) => `${name(m[1])} أطلق النار على القمر! كل الآخرين يأخذون 26.`],
    [/^Tens: you (\d+) · them (\d+)$/, (m) => `العشرات: أنتم ${m[1]} · هم ${m[2]}`],
    [new RegExp(`^${NM} could not follow: (.) is trump\\.$`), (m) => `${name(m[1])} لم يستطع الاتباع: ${m[2]} هو الحكم.`],
    [/^(\d) tens$/, (m) => `${m[1]} عشرات`],
    [/^2 tens each, decided on tricks \((\d+)\)$/, (m) => `عشرتان لكل فريق، والحسم باللمّات (${m[1]})`],
    [new RegExp(`^${NM} (made|missed) Nil \\(([+-])100\\)$`), (m) => `${name(m[1])} ${m[2] === 'made' ? 'حقّق' : 'أخفق في'} نيل (${m[3]}100)`],
    [/^(You \+ Lina|Omar \+ Sami) hit 10 bags \(-100\)$/, (m) => `${W[m[1]]} وصلوا إلى 10 أكياس (-100)`],
    [new RegExp(`^${NM}'s kingdom$`), (m) => `مملكة ${name(m[1])}`], [/^Choosing a contract…$/, () => 'يختار عقدًا…'],
    [/^Left: (.*)$/, (m) => `المتبقي: ${m[1].split(', ').map((x) => W[x] || x).join('، ')}`],
    [/^Your lead \(you may not lead (hearts|diamonds) unless you have nothing else\)\.$/, (m) => `دورك في البدء (لا يجوز أن تبدأ بـ${m[1] === 'hearts' ? 'الكبة' : 'الديناري'} إلا إن لم يكن معك غيرها).`],
    [new RegExp(`^${NM} took the King of Hearts\\.$`), (m) => (you(m[1]) ? 'أخذت شايب الكبة.' : `أخذ ${name(m[1])} شايب الكبة.`)],
    [/^(\d+) tricks?( · [-+]?\d+)?$/, (m) => `${m[1]} لمّات${m[2] || ''}`],
    [/^Vira $/, () => 'الفيرا '], [/^Manilhas: (.+)s$/, (m) => `المانيلْيا: ${m[1]}`],
    [/^Hand worth (\d+)\.?$/, (m) => `قيمة اليد ${m[1]}`],
    [/^Raise to (\d+)!?$/, (m) => `ارفع إلى ${m[1]}`],
    [new RegExp(`^${NM} calls (Truco|\\d+)! Accept, run, or raise\\?$`), (m) => `${name(m[1])} يصيح ${m[2] === 'Truco' ? 'تروكو' : m[2]}! اقبل، أو انسحب، أو ارفع؟`],
    [new RegExp(`^${NM} accepts?\\. Hand worth (\\d+)\\.$`), (m) => `${you(m[1]) ? 'قبلت' : `قبل ${name(m[1])}`}. قيمة اليد ${m[2]}.`],
    [new RegExp(`^${NM} wins? the trick\\.$`), (m) => (you(m[1]) ? 'ربحت اللمّة.' : `ربح ${name(m[1])} اللمّة.`)],
    [/^Tricks: (\d+)$/, (m) => `اللمّات: ${m[1]}`],
    [/^You win the hand \(\+(\d+)\)$/, (m) => `ربحت اليد (+${m[1]})`], [/^Rafael wins the hand \(\+(\d+)\)$/, (m) => `ربح رافائيل اليد (+${m[1]})`],
    [new RegExp(`^Hold on: ${NM} plays? again\\.$`), (m) => `انتظر: ${you(m[1]) ? 'تلعب' : `${name(m[1])} يلعب`} مرة أخرى.`],
    [/^Picked (\d+)$/, (m) => `سحب ${m[1]}`],
    [new RegExp(`^${NM} picks? (\\d+) and misse?s? a turn\\.$`), (m) => (you(m[1]) ? `تسحب ${m[2]} وتفقد دورك.` : `${name(m[1])} يسحب ${m[2]} ويفقد دوره.`)],
    [new RegExp(`^Suspension: ${NM} misse?s? a turn\\.$`), (m) => `الإيقاف: ${you(m[1]) ? 'تفقد دورك' : `${name(m[1])} يفقد دوره`}.`],
    [new RegExp(`^General market: everyone else picks one\\. ${NM} plays? again\\.$`), (m) => `السوق العام: يسحب كل الآخرين ورقة. ${you(m[1]) ? 'تلعب' : `${name(m[1])} يلعب`} مرة أخرى.`],
    [/^The market ran dry\. Lowest card total wins: (.+)\.$/, (m) => `نفد السوق. يفوز صاحب أقل مجموع: ${m[1] === 'you!' ? 'أنت!' : name(m[1])}.`],
    [new RegExp(`^${NM} says check up and wins\\.$`), (m) => `${name(m[1])} يقول check up ويفوز.`],
    [/^(.) (Circle|Triangle|Cross|Square|Star|Whot)$/, (m) => `${m[1]} ${W[m[2]]}`],
  ];
  function one(s) {
    const lead = s.match(/^\s*/)[0];
    const tail = s.match(/\s*$/)[0];
    const core = s.trim();
    if (!core || !/[A-Za-z]/.test(core)) return s;
    if (W[core]) return lead + W[core] + tail;
    if (N[core]) return lead + N[core] + tail;
    if (TITLES[core]) return lead + TITLES[core] + tail;
    for (const [re, fn] of P) {
      const m = core.match(re);
      if (m) { const out = fn(m); if (out) return lead + out + tail; }
    }
    // "Omar bid 9", "Omar 3": a name followed by a short rest
    const nm = core.match(/^([A-Z][a-z]+) (bid (\d+))$/);
    if (nm && N[nm[1]]) return `${lead}${N[nm[1]]} زايد ${nm[3]}${tail}`;
    return s;
  }
  window.CG_AR = {
    names: N,
    title: (t) => TITLES[t] || t,
    // Translate the text between tags; tags and card symbols stay.
    tr(html) {
      if (html == null || typeof html !== 'string') return html;
      return html.split(/(<[^>]+>)/).map((part) => (part.startsWith('<') ? part : one(part))).join('');
    },
  };
})();
