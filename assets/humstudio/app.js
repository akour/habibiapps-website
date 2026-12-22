// Hum Studio: the screens. Sound comes from engine.js. Nothing leaves the device.
import * as E from './engine.js';

const AR = document.documentElement.lang === 'ar';
const T = {
  en: {
    startTitle: 'How do you want to start?',
    startHum: 'Hum a tune', startHumSub: 'Hum or sing a few seconds of anything. I turn it into music you can see and change.',
    startSteps: 'Build it step by step', startStepsSub: 'Start with a beat, then add the rest one easy step at a time.',
    startResume: 'Continue my last song',
    privacy: 'Your voice stays on this device. Nothing is uploaded.',
    stepOf: 'Step {n} of {t}',
    s_beat: 'Beat', s_bass: 'Bass', s_chords: 'Chords', s_tune: 'Tune', s_voice: 'Voice', s_autotune: 'Auto-tune', s_finish: 'Finish',
    d_beat: 'Every song starts with a beat. Pick a vibe, then tap the squares to add or remove drum sounds.',
    d_bass: 'The bass is the deep sound that makes people nod their head. It follows your song by itself, so just pick a feel.',
    d_chords: 'Chords are the background music that sets the mood. Every choice here fits your song, so pick the one you like.',
    d_tune: 'The tune is the part you would hum along to. Tap the grid to add notes. Every square fits the song, so there are no wrong notes.',
    d_voice: 'Sing, rap or hum along with your music. You get four clicks to count you in, then the music plays while you record.',
    d_autotune: 'Auto-tune gently moves your voice onto the right notes. Pick how strong you want it.',
    d_finish: 'Set how loud each part is, pick how long the song is, then play it or save it.',
    next: 'Next', back: 'Back', play: 'Play', stop: 'Stop', undo: 'Undo', redo: 'Redo',
    tryAnother: 'Try another', speed: 'Speed', slower: 'Slower', faster: 'Faster',
    pickVibe: 'Pick a vibe', editYourself: 'Change it yourself',
    v_happy: 'Happy pop', v_chill: 'Chill', v_dance: 'Dance', v_hiphop: 'Hip-hop', v_desert: 'Desert groove',
    vd_happy: 'Bright and bouncy', vd_chill: 'Slow and dreamy', vd_dance: 'Fast, for moving', vd_hiphop: 'Heavy and laid back', vd_desert: 'Arabic drums and scale',
    r_boom: 'Boom', r_clap: 'Clap', r_tick: 'Tick', r_shake: 'Shake', r_doum: 'Doum', r_tak: 'Tak', r_jingle: 'Jingle', r_ka: 'Ka',
    rd_boom: 'kick drum', rd_clap: 'snare', rd_tick: 'hi-hat', rd_shake: 'shaker', rd_doum: 'low drum', rd_tak: 'high drum', rd_jingle: 'tambourine', rd_ka: 'small drum',
    gridHelp: 'Each row is one drum. Each square is a moment in time, left to right. Filled squares play.',
    b_off: 'No bass', b_long: 'Long notes', b_steady: 'Steady', b_bouncy: 'Bouncy', b_groove: 'Groovy',
    bd_off: 'Leave it out', bd_long: 'One long note per chord', bd_steady: 'A note on every beat', bd_bouncy: 'Jumps up and down', bd_groove: 'Funky rhythm',
    sound: 'Sound', bs_deep: 'Deep', bs_buzzy: 'Buzzy',
    p_feelgood: 'Feel-good', p_hopeful: 'Hopeful', p_emotional: 'Emotional', p_classic: 'Classic', p_dramatic: 'Dramatic',
    cs_keys: 'Piano', cs_pad: 'Soft pad', cs_pluck: 'Guitar', cs_bells: 'Bells',
    style: 'How it plays', st_hold: 'Hold', st_pulse: 'Pulse', st_arp: 'Ripple',
    std_hold: 'long, smooth chords', std_pulse: 'short rhythmic hits', std_arp: 'one note at a time',
    changeOne: 'Change one chord', changeOneHelp: 'Tap a box to swap that bar to another chord that fits.',
    chordsCustom: 'Your own chords',
    makeTune: 'Make me a tune', humTune: 'Hum it instead', clear: 'Clear',
    ls_synth: 'Synth', ls_whistle: 'Whistle', ls_bells: 'Bells', ls_pluck: 'Guitar',
    noteLen: 'New notes', short: 'Short', long: 'Long',
    tuneHelp: 'Tap an empty square to add a note, tap a note to remove it. Higher rows are higher notes.',
    high: 'high', low: 'low',
    record: 'Record my voice', recordAgain: 'Record again', deleteVoice: 'Delete my voice', playVoice: 'Play my voice alone',
    useVoice: 'Use my voice in the song', headphones: 'Tip: headphones stop the music from leaking into your recording.',
    timing: 'Line up my voice', earlier: 'Earlier', later: 'Later',
    timingHelp: 'If your voice sounds a little late or early against the beat, slide this.',
    voiceKept: 'Your recording is kept on this page until you close it.',
    noVoiceYet: 'No voice yet. That is fine: the song works without it.',
    hasVoice: 'Your voice is in the song.', humAsVoice: 'Your humming is saved as your voice. Turn it on below, or record new singing.',
    speedChanged: 'You changed the speed after recording, so your voice may not line up any more. Record again to fix it.',
    countIn: 'Get ready', recording: 'Recording', listening: 'Listening to your tune…', working: 'Working on your voice…',
    stopEarly: 'Stop',
    t_off: 'Off', t_natural: 'Natural', t_strong: 'Strong', t_robot: 'Robot',
    td_off: 'your voice exactly as you sang it', td_natural: 'fixes notes but keeps it human', td_strong: 'clearly on pitch', td_robot: 'the famous robotic effect',
    echo: 'Echo', on: 'On', off: 'Off', needVoice: 'Record your voice first, then come back here.', goVoice: 'Go to Voice',
    pitchHelp: 'Grey line: how you sang. Coloured line: where auto-tune moves it. Faint lines are the notes of your song.',
    m_drums: 'Drums', m_bass: 'Bass', m_chords: 'Chords', m_melody: 'Tune', m_vocal: 'Voice',
    volumes: 'How loud each part is', length: 'Song length', l_short: 'Short', l_medium: 'Medium', l_long: 'Long', seconds: 'about {s} seconds',
    playSong: 'Play the whole song', stopSong: 'Stop', download: 'Save my song (WAV file)', songName: 'Song name', defaultName: 'My song',
    newSong: 'Start a new song', confirmNew: 'Tap again to start over',
    saved: 'Saved', made: 'Making your song…',
    humTitle: 'Hum a tune', humIntro: 'Pick a speed. After four clicks, hum or sing for about {s} seconds. A soft click keeps time for you.',
    humGo: 'Start humming', humAgain: 'Hum again', humSeeSong: 'See my song', humQuiet: 'I could not hear a clear tune. Try humming a bit louder and closer, with a clear “mmm” or “la”.',
    humFound: 'I heard {n} notes. Your tune sounds {mood}, so I built a beat, bass and chords around it.',
    moodMajor: 'bright', moodMinor: 'moody',
    humParts: 'Every part is on the screen so you can change it: the tune, the chords, the bass and the beat.',
    sp_slow: 'Slow', sp_medium: 'Medium', sp_fast: 'Fast',
    micBlocked: 'I need your microphone for this. Allow it in your browser, then try again.',
    micMissing: 'This browser cannot record sound. Try Chrome, Safari or Firefox on a phone or computer.',
    songMap: 'Your song', mapHelp: 'Tap a row to edit that part.',
    cancel: 'Cancel', home: 'Back to the start',
  },
  ar: {
    startTitle: 'كيف تحب أن تبدأ؟',
    startHum: 'دندن لحنًا', startHumSub: 'دندن أو غنِّ بضع ثوانٍ من أي شيء، وأنا أحوّله إلى موسيقى تراها وتغيّرها.',
    startSteps: 'ابنِها خطوة بخطوة', startStepsSub: 'ابدأ بإيقاع، ثم أضف الباقي خطوة سهلة بعد خطوة.',
    startResume: 'أكمل أغنيتي الأخيرة',
    privacy: 'صوتك يبقى على جهازك. لا يُرفع أي شيء.',
    stepOf: 'الخطوة {n} من {t}',
    s_beat: 'الإيقاع', s_bass: 'الباص', s_chords: 'الكوردات', s_tune: 'اللحن', s_voice: 'الصوت', s_autotune: 'ضبط الصوت', s_finish: 'النهاية',
    d_beat: 'كل أغنية تبدأ بإيقاع. اختر جوًّا، ثم المس المربعات لتضيف أصوات الطبول أو تحذفها.',
    d_bass: 'الباص هو الصوت العميق الذي يجعل الناس يهزّون رؤوسهم. يتبع أغنيتك وحده، فاختر الإحساس فقط.',
    d_chords: 'الكوردات هي الموسيقى الخلفية التي تصنع المزاج. كل خيار هنا يناسب أغنيتك، فاختر ما يعجبك.',
    d_tune: 'اللحن هو الجزء الذي تدندنه مع الأغنية. المس الشبكة لتضيف نغمات. كل مربع يناسب الأغنية، فلا توجد نغمة خاطئة.',
    d_voice: 'غنِّ أو اعمل راب أو دندن مع موسيقاك. تسمع أربع نقرات للعدّ، ثم تعزف الموسيقى وأنت تسجّل.',
    d_autotune: 'ضبط الصوت (أوتوتيون) ينقل صوتك بلطف إلى النغمات الصحيحة. اختر القوة التي تريدها.',
    d_finish: 'حدّد مستوى صوت كل جزء، واختر طول الأغنية، ثم شغّلها أو احفظها.',
    next: 'التالي', back: 'السابق', play: 'تشغيل', stop: 'إيقاف', undo: 'تراجع', redo: 'إعادة',
    tryAnother: 'جرّب غيره', speed: 'السرعة', slower: 'أبطأ', faster: 'أسرع',
    pickVibe: 'اختر جوًّا', editYourself: 'غيّره بنفسك',
    v_happy: 'بوب مبهج', v_chill: 'هادئ', v_dance: 'رقص', v_hiphop: 'هيب هوب', v_desert: 'إيقاع صحراوي',
    vd_happy: 'مشرق وحيوي', vd_chill: 'بطيء وحالم', vd_dance: 'سريع للحركة', vd_hiphop: 'ثقيل ومسترخٍ', vd_desert: 'طبول ومقام عربي',
    r_boom: 'بوم', r_clap: 'تصفيق', r_tick: 'تك', r_shake: 'هزّاز', r_doum: 'دم', r_tak: 'تك', r_jingle: 'رق', r_ka: 'كا',
    rd_boom: 'طبلة كبيرة', rd_clap: 'سنير', rd_tick: 'صنج صغير', rd_shake: 'شيكر', rd_doum: 'طبلة منخفضة', rd_tak: 'طبلة عالية', rd_jingle: 'دف بصنوج', rd_ka: 'طبلة صغيرة',
    gridHelp: 'كل صف طبلة واحدة. كل مربع لحظة في الزمن من اليسار إلى اليمين. المربعات الممتلئة تعزف.',
    b_off: 'بلا باص', b_long: 'نغمات طويلة', b_steady: 'ثابت', b_bouncy: 'قافز', b_groove: 'متمايل',
    bd_off: 'اتركه', bd_long: 'نغمة طويلة لكل كورد', bd_steady: 'نغمة على كل نبضة', bd_bouncy: 'يقفز صعودًا ونزولًا', bd_groove: 'إيقاع فانكي',
    sound: 'الصوت', bs_deep: 'عميق', bs_buzzy: 'طنّان',
    p_feelgood: 'مريح', p_hopeful: 'متفائل', p_emotional: 'عاطفي', p_classic: 'كلاسيكي', p_dramatic: 'درامي',
    cs_keys: 'بيانو', cs_pad: 'خلفية ناعمة', cs_pluck: 'غيتار', cs_bells: 'أجراس',
    style: 'طريقة العزف', st_hold: 'ممتد', st_pulse: 'نابض', st_arp: 'متموّج',
    std_hold: 'كوردات طويلة وناعمة', std_pulse: 'ضربات قصيرة إيقاعية', std_arp: 'نغمة بعد نغمة',
    changeOne: 'غيّر كوردًا واحدًا', changeOneHelp: 'المس مربعًا لتبدّل كورد ذلك المقطع بكورد آخر يناسب.',
    chordsCustom: 'كورداتك الخاصة',
    makeTune: 'اصنع لي لحنًا', humTune: 'دندنه بدلًا من ذلك', clear: 'مسح',
    ls_synth: 'سينث', ls_whistle: 'صفير', ls_bells: 'أجراس', ls_pluck: 'غيتار',
    noteLen: 'النغمات الجديدة', short: 'قصيرة', long: 'طويلة',
    tuneHelp: 'المس مربعًا فارغًا لتضيف نغمة، والمس نغمة لتحذفها. الصفوف الأعلى نغمات أعلى.',
    high: 'عالٍ', low: 'منخفض',
    record: 'سجّل صوتي', recordAgain: 'سجّل من جديد', deleteVoice: 'احذف صوتي', playVoice: 'شغّل صوتي وحده',
    useVoice: 'استخدم صوتي في الأغنية', headphones: 'نصيحة: السماعات تمنع الموسيقى من الدخول إلى تسجيلك.',
    timing: 'اضبط توقيت صوتي', earlier: 'أبكر', later: 'أبطأ',
    timingHelp: 'إن بدا صوتك متأخرًا أو مبكرًا قليلًا عن الإيقاع، حرّك هذا.',
    voiceKept: 'يبقى تسجيلك في هذه الصفحة حتى تغلقها.',
    noVoiceYet: 'لا يوجد صوت بعد. لا بأس، الأغنية تعمل بدونه.',
    hasVoice: 'صوتك داخل الأغنية.', humAsVoice: 'دندنتك محفوظة كصوتك. شغّلها بالأسفل، أو سجّل غناءً جديدًا.',
    speedChanged: 'غيّرت السرعة بعد التسجيل، لذا قد لا يتطابق صوتك مع الإيقاع. سجّل من جديد لتصلحه.',
    countIn: 'استعد', recording: 'جارٍ التسجيل', listening: 'أستمع إلى لحنك…', working: 'أعمل على صوتك…',
    stopEarly: 'إيقاف',
    t_off: 'متوقف', t_natural: 'طبيعي', t_strong: 'قوي', t_robot: 'روبوت',
    td_off: 'صوتك كما غنّيته تمامًا', td_natural: 'يصلح النغمات ويبقيه بشريًّا', td_strong: 'على النغمة بوضوح', td_robot: 'التأثير الآلي الشهير',
    echo: 'صدى', on: 'تشغيل', off: 'إيقاف', needVoice: 'سجّل صوتك أولًا، ثم عد إلى هنا.', goVoice: 'اذهب إلى الصوت',
    pitchHelp: 'الخط الرمادي: كيف غنّيت. الخط الملوّن: أين ينقله ضبط الصوت. الخطوط الباهتة نغمات أغنيتك.',
    m_drums: 'الطبول', m_bass: 'الباص', m_chords: 'الكوردات', m_melody: 'اللحن', m_vocal: 'الصوت',
    volumes: 'مستوى صوت كل جزء', length: 'طول الأغنية', l_short: 'قصيرة', l_medium: 'متوسطة', l_long: 'طويلة', seconds: 'حوالي {s} ثانية',
    playSong: 'شغّل الأغنية كاملة', stopSong: 'إيقاف', download: 'احفظ أغنيتي (ملف WAV)', songName: 'اسم الأغنية', defaultName: 'أغنيتي',
    newSong: 'ابدأ أغنية جديدة', confirmNew: 'المس مرة أخرى لتبدأ من جديد',
    saved: 'تم الحفظ', made: 'أصنع أغنيتك…',
    humTitle: 'دندن لحنًا', humIntro: 'اختر سرعة. بعد أربع نقرات، دندن أو غنِّ نحو {s} ثانية. نقرة خفيفة تضبط لك الوقت.',
    humGo: 'ابدأ الدندنة', humAgain: 'دندن من جديد', humSeeSong: 'اعرض أغنيتي', humQuiet: 'لم أسمع لحنًا واضحًا. جرّب أن تدندن بصوت أعلى وأقرب، بـ«مممم» أو «لا» واضحة.',
    humFound: 'سمعت {n} نغمة. لحنك يبدو {mood}، فبنيت حوله إيقاعًا وباصًا وكوردات.',
    moodMajor: 'مشرقًا', moodMinor: 'حزينًا قليلًا',
    humParts: 'كل جزء أمامك على الشاشة لتغيّره: اللحن والكوردات والباص والإيقاع.',
    sp_slow: 'بطيء', sp_medium: 'متوسط', sp_fast: 'سريع',
    micBlocked: 'أحتاج الميكروفون لهذا. اسمح به في المتصفح، ثم حاول مرة أخرى.',
    micMissing: 'هذا المتصفح لا يستطيع تسجيل الصوت. جرّب Chrome أو Safari أو Firefox على هاتف أو حاسوب.',
    songMap: 'أغنيتك', mapHelp: 'المس صفًّا لتعدّل ذلك الجزء.',
    cancel: 'إلغاء', home: 'العودة إلى البداية',
  },
};
const L = AR ? T.ar : T.en;
const t = (k, vars) => { let s = L[k] ?? T.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace('{' + a + '}', b); return s; };
const fmtNum = (n) => (AR ? Number(n).toLocaleString('ar-EG') : String(n));

const STEP_IDS = ['beat', 'bass', 'chords', 'tune', 'voice', 'autotune', 'finish'];
const ROW_KEYS = { std: ['boom', 'clap', 'tick', 'shake'], desert: ['doum', 'tak', 'jingle', 'ka'] };
const SAVE_KEY = 'hs-song-v1';
const NARROW = window.matchMedia ? window.matchMedia('(max-width: 560px)') : { matches: false };

// ---------- state ----------
const S = {
  screen: 'start', step: 0, song: null, undo: [], redo: [],
  raw: null, take: null, track: null, takeId: 0, takeBpm: 0, takeIsHum: false,
  noteLen: 2, playing: false, songPlaying: false, busy: '', msg: '', humResult: null, humBpm: 95, humMode: 'song',
  confirmNew: false, name: '',
};
let ctx = null, renderer = null, loopSrc = null, loopStartAt = 0, loopDur = 1, loopTimer = 0, songSrc = null, songStartAt = 0, songDur = 0, recStop = null;

function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c));
  return n;
}
const root = document.getElementById('hs-app');

// ---------- saving and undo ----------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S.song)); } catch (e) { /* private mode */ } }
function loadSaved() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.v === 1 && s.drums && s.melody ? s : null; } catch (e) { return null; } }
function commit(fn, opts = {}) {
  S.undo.push(JSON.stringify(S.song)); if (S.undo.length > 80) S.undo.shift();
  S.redo = [];
  fn(S.song);
  afterChange(opts);
}
function afterChange(opts = {}) {
  save();
  if (opts.retune) retune();
  draw();
  scheduleLoopUpdate();
}
function undo() { if (!S.undo.length) return; S.redo.push(JSON.stringify(S.song)); S.song = JSON.parse(S.undo.pop()); afterChange({ retune: true }); }
function redo() { if (!S.redo.length) return; S.undo.push(JSON.stringify(S.song)); S.song = JSON.parse(S.redo.pop()); afterChange({ retune: true }); }

// ---------- audio ----------
async function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('noaudio');
    ctx = new AC({ latencyHint: 'interactive' });
    renderer = new E.Renderer(ctx.sampleRate);
  }
  if (ctx.state !== 'running') await ctx.resume();
  return ctx;
}
function toBuffer(x) { const b = ctx.createBuffer(1, x.length, ctx.sampleRate); b.getChannelData(0).set(x); return b; }
function playOnce(x, when = 0) {
  if (!ctx) return null;
  const s = ctx.createBufferSource(); s.buffer = toBuffer(x); s.connect(ctx.destination); s.start(when || ctx.currentTime); return s;
}
async function preview(x) { try { await ensureCtx(); playOnce(typeof x === 'function' ? x(ctx.sampleRate) : x); } catch (e) { /* no audio */ } }
let tuneKey = '';
function retune() {
  if (!S.raw || !ctx) { S.take = null; return; }
  const key = [S.song.root, S.song.scale, S.song.vocal.tune, S.takeId].join('|');
  if (key === tuneKey && S.take) return;
  S.take = S.song.vocal.tune === 'off' ? S.raw : E.autotune(S.raw, ctx.sampleRate, S.song, S.song.vocal.tune, S.track);
  tuneKey = key;
  S.takeVersion = (S.takeVersion || 0) + 1;
}
function currentParts(mute) { return renderer.parts(S.song, S.take, S.takeId * 1000 + (S.takeVersion || 0)); }
function loopBuffer(mute) { return E.mixLoop(currentParts(), S.song, ctx.sampleRate, mute); }
async function startLoop() {
  await ensureCtx(); stopSong();
  const x = loopBuffer();
  if (loopSrc) try { loopSrc.stop(); } catch (e) { /* already stopped */ }
  loopSrc = ctx.createBufferSource(); loopSrc.buffer = toBuffer(x); loopSrc.loop = true; loopSrc.connect(ctx.destination);
  loopDur = x.length / ctx.sampleRate; loopStartAt = ctx.currentTime + 0.05; loopSrc.start(loopStartAt);
  S.playing = true; drawTransport(); tick();
}
function stopLoop() { if (loopSrc) { try { loopSrc.stop(); } catch (e) { /* */ } loopSrc = null; } S.playing = false; drawTransport(); }
function scheduleLoopUpdate() {
  if (!S.playing) return;
  clearTimeout(loopTimer);
  loopTimer = setTimeout(() => {
    if (!S.playing || !ctx) return;
    const x = loopBuffer();
    const now = ctx.currentTime + 0.03;
    const newDur = x.length / ctx.sampleRate;
    const pos = ((now - loopStartAt) % loopDur + loopDur) % loopDur;
    const off = Math.min(pos * (newDur / loopDur), newDur - 0.001);
    const s = ctx.createBufferSource(); s.buffer = toBuffer(x); s.loop = true; s.connect(ctx.destination);
    s.start(now, off);
    if (loopSrc) try { loopSrc.stop(now); } catch (e) { /* */ }
    loopSrc = s; loopDur = newDur; loopStartAt = now - off;
  }, 120);
}
function playheadStep() {
  if (!ctx) return -1;
  if (S.playing) return Math.floor((((ctx.currentTime - loopStartAt) % loopDur + loopDur) % loopDur) / loopDur * E.LOOP);
  return -1;
}
async function playSong() {
  await ensureCtx(); stopLoop(); stopSong();
  S.busy = t('made'); draw();
  await new Promise((r) => setTimeout(r, 30));
  const x = E.mixSong(currentParts(), S.song, ctx.sampleRate);
  S.busy = '';
  songSrc = playOnce(x); songStartAt = ctx.currentTime; songDur = x.length / ctx.sampleRate;
  S.songPlaying = true;
  songSrc.onended = () => { S.songPlaying = false; songSrc = null; draw(); };
  draw(); tick();
}
function stopSong() { if (songSrc) { try { songSrc.stop(); } catch (e) { /* */ } songSrc = null; } S.songPlaying = false; }
async function downloadSong() {
  await ensureCtx();
  S.busy = t('made'); draw();
  await new Promise((r) => setTimeout(r, 30));
  const x = E.mixSong(currentParts(), S.song, ctx.sampleRate);
  const blob = new Blob([E.wavBytes(x, ctx.sampleRate)], { type: 'audio/wav' });
  const a = el('a', { href: URL.createObjectURL(blob), download: ((S.name || t('defaultName')).replace(/[\\/:*?"<>|]+/g, '').trim() || 'song') + '.wav' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  S.busy = ''; draw();
}
function clickSound(sr, accent) {
  const x = new Float32Array(Math.ceil(sr * 0.06));
  for (let i = 0; i < x.length; i++) x[i] = Math.sin(2 * Math.PI * (accent ? 1500 : 1000) * i / sr) * Math.exp(-i / sr * 60) * 0.5;
  return x;
}

// Records one loop (four bars) after a count-in. withMusic plays the song (without the old voice) while recording.
async function recordLoop(withMusic) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nomic');
  await ensureCtx(); stopLoop(); stopSong();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }); }
  catch (e) { throw new Error('blocked'); }
  const sr = ctx.sampleRate, BS = 4096;
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(BS, 1, 1);
  const sink = ctx.createGain(); sink.gain.value = 0;
  const chunks = []; let first = null;
  proc.onaudioprocess = (e) => { if (first === null) first = e.playbackTime; chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
  src.connect(proc); proc.connect(sink); sink.connect(ctx.destination);
  const beat = 60 / S.song.bpm, dur = E.loopSec(S.song.bpm);
  const t0 = ctx.currentTime + 0.4, start = t0 + 4 * beat, end = start + dur;
  const srcs = [];
  for (let i = 0; i < 4; i++) srcs.push(playOnce(clickSound(sr, i === 0), t0 + i * beat));
  if (withMusic) {
    const parts = currentParts();
    srcs.push(playOnce(E.mixLoop(parts, S.song, sr, { vocal: true }), start));
  } else for (let i = 0; i < 16; i++) srcs.push(playOnce(clickSound(sr, i % 4 === 0).map((v) => v * 0.35), start + i * beat));
  let stopped = false;
  await new Promise((resolve) => {
    recStop = () => { stopped = true; resolve(); };
    const loop = () => {
      if (stopped) return;
      const now = ctx.currentTime;
      S.rec = now < start ? { phase: 'count', n: Math.max(1, 4 - Math.floor((now - t0) / beat)) } : { phase: 'rec', p: Math.min(1, (now - start) / dur) };
      drawRec();
      if (now >= end + 0.25) { resolve(); return; }
      requestAnimationFrame(loop);
    };
    loop();
    setTimeout(() => { if (!stopped) { stopped = true; resolve(); } }, (end + 0.4 - ctx.currentTime) * 1000);
  });
  recStop = null;
  srcs.forEach((s) => { try { s && s.stop(); } catch (e) { /* */ } });
  proc.disconnect(); src.disconnect(); sink.disconnect();
  stream.getTracks().forEach((tr) => tr.stop());
  S.rec = null;
  if (stopped && ctx.currentTime < start + 1) return null;
  const all = new Float32Array(chunks.reduce((a, c) => a + c.length, 0));
  let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
  const inputStart = (first ?? t0) - BS / sr;
  const lat = withMusic ? (ctx.outputLatency || 0) + (ctx.baseLatency || 0) + 0.02 : 0.02;
  const a = Math.round((start + lat - inputStart) * sr), n = Math.round(dur * sr);
  const seg = new Float32Array(n);
  for (let i = 0; i < n; i++) { const j = a + i; if (j >= 0 && j < all.length) seg[i] = all[j]; }
  return seg;
}
function micError(e) { return e && e.message === 'nomic' ? t('micMissing') : t('micBlocked'); }

// ---------- actions ----------
function startSteps() { S.song = E.newSong('happy', Date.now()); S.undo = []; S.redo = []; S.screen = 'studio'; S.step = 0; clearTake(); save(); draw(); startLoop().catch(() => {}); }
function resume(s) { S.song = s; S.undo = []; S.redo = []; S.screen = 'studio'; S.step = 0; clearTake(); draw(); }
function clearTake() { S.raw = null; S.take = null; S.track = null; S.takeIsHum = false; tuneKey = ''; }
function goStep(i) { S.step = Math.max(0, Math.min(STEP_IDS.length - 1, i)); S.confirmNew = false; draw(); const top = root.getBoundingClientRect().top + window.scrollY - 70; if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' }); }
function setTake(raw, isHum) {
  S.raw = E.cleanTake(raw, ctx.sampleRate);
  S.track = E.pitchTrack(S.raw, ctx.sampleRate);
  S.takeId++; S.takeBpm = S.song.bpm; S.takeIsHum = isHum; tuneKey = '';
  retune();
}

async function doHum() {
  if (!S.song) S.song = E.newSong('happy', Date.now());
  const mode = S.humMode;
  if (mode === 'song') S.song.bpm = S.humBpm;
  S.msg = ''; S.screen = 'humrec'; draw();
  let seg;
  try { seg = await recordLoop(false); } catch (e) { S.msg = micError(e); S.screen = 'hum'; draw(); return; }
  if (!seg) { S.screen = 'hum'; draw(); return; }
  S.busy = t('listening'); draw();
  await new Promise((r) => setTimeout(r, 30));
  const res = E.humToSong(seg, ctx.sampleRate, S.song.bpm, mode === 'tune' ? { key: { root: S.song.root, scale: S.song.scale } } : {});
  S.busy = '';
  if (!res.ok || res.notes.length < 2) { S.msg = t('humQuiet'); S.screen = 'hum'; draw(); return; }
  if (mode === 'song') {
    S.undo = []; S.redo = [];
    const vibe = res.scale === 'major' ? 'happy' : 'chill';
    const s = E.newSong(vibe, Date.now());
    s.root = res.root; s.scale = res.scale; s.bpm = S.humBpm; s.fromHum = true;
    s.melody.notes = res.notes; s.chords.custom = res.prog; s.vocal.on = false; s.vocal.tune = 'strong';
    S.song = s;
  } else {
    commit((s) => { s.melody.notes = res.notes; });
  }
  setTake(seg, true);
  S.humResult = { n: res.notes.length, mood: res.scale === 'major' ? t('moodMajor') : t('moodMinor') };
  save();
  if (mode === 'song') { S.screen = 'humdone'; draw(); startLoop().catch(() => {}); }
  else { S.screen = 'studio'; S.step = 3; draw(); startLoop().catch(() => {}); }
}
async function doVoice() {
  S.msg = ''; S.screen = 'voicerec'; draw();
  let seg;
  try { seg = await recordLoop(true); } catch (e) { S.msg = micError(e); S.screen = 'studio'; draw(); return; }
  if (!seg) { S.screen = 'studio'; draw(); return; }
  S.busy = t('working'); S.screen = 'studio'; draw();
  await new Promise((r) => setTimeout(r, 30));
  setTake(seg, false);
  S.song.vocal.on = true; S.song.vocal.shift = 0; S.busy = '';
  save(); draw(); startLoop().catch(() => {});
}

// ---------- drawing ----------
function choice(label, sub, pressed, onclick, extra = {}) {
  return el('button', { type: 'button', class: 'hs-card' + (pressed ? ' on' : ''), 'aria-pressed': pressed ? 'true' : 'false', onclick, ...extra },
    el('span', { class: 'hs-card-t' }, label), sub ? el('span', { class: 'hs-card-s' }, sub) : null);
}
function chips(items, current, onpick) {
  return el('div', { class: 'hs-chips', role: 'group' }, items.map(([id, label]) =>
    el('button', { type: 'button', class: 'hs-chip' + (id === current ? ' on' : ''), 'aria-pressed': id === current ? 'true' : 'false', onclick: () => onpick(id) }, label)));
}
function btn(label, onclick, cls = '', extra = {}) { return el('button', { type: 'button', class: 'hs-btn ' + cls, onclick, ...extra }, label); }
function field(label, ...kids) { return el('div', { class: 'hs-field' }, el('p', { class: 'hs-label' }, label), ...kids); }

function draw() {
  const sx = root.querySelector('.hs-scroll'); const keepScroll = sx ? sx.scrollLeft : null;
  root.textContent = '';
  root.classList.toggle('hs-busy', !!S.busy);
  if (S.screen === 'start') drawStart();
  else if (S.screen === 'hum' || S.screen === 'humrec') drawHum();
  else if (S.screen === 'humdone') drawHumDone();
  else drawStudio();
  if (S.busy) root.append(el('div', { class: 'hs-overlay', role: 'status' }, el('span', { class: 'hs-spin', 'aria-hidden': 'true' }), S.busy));
  const nx = root.querySelector('.hs-scroll'); if (nx && keepScroll != null) nx.scrollLeft = keepScroll;
}
function drawStart() {
  const saved = loadSaved();
  root.append(el('div', { class: 'hs-start' },
    el('h2', { class: 'hs-h' }, t('startTitle')),
    el('div', { class: 'hs-start-grid' },
      el('button', { type: 'button', class: 'hs-big', onclick: () => { S.humMode = 'song'; S.msg = ''; S.screen = 'hum'; draw(); } },
        el('span', { class: 'hs-big-ico', 'aria-hidden': 'true' }, micIcon()), el('span', { class: 'hs-big-t' }, t('startHum')), el('span', { class: 'hs-big-s' }, t('startHumSub'))),
      el('button', { type: 'button', class: 'hs-big', onclick: startSteps },
        el('span', { class: 'hs-big-ico', 'aria-hidden': 'true' }, stepsIcon()), el('span', { class: 'hs-big-t' }, t('startSteps')), el('span', { class: 'hs-big-s' }, t('startStepsSub')))),
    saved ? btn(t('startResume'), () => resume(saved), 'ghost') : null,
    el('p', { class: 'hs-privacy' }, lockIcon(), t('privacy'))));
}
function svgIcon(path) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = path; return s; }
const micIcon = () => svgIcon('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>');
const stepsIcon = () => svgIcon('<rect x="3" y="14" width="4" height="7" rx="1" fill="currentColor"/><rect x="10" y="9" width="4" height="12" rx="1" fill="currentColor"/><rect x="17" y="4" width="4" height="17" rx="1" fill="currentColor"/>');
const lockIcon = () => svgIcon('<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" fill="none"/>');

function recBox() {
  const r = S.rec;
  const box = el('div', { class: 'hs-rec', role: 'status', 'aria-live': 'polite' });
  if (!r) return box;
  if (r.phase === 'count') box.append(el('p', { class: 'hs-rec-l' }, t('countIn')), el('p', { class: 'hs-rec-n' }, fmtNum(r.n)));
  else box.append(el('p', { class: 'hs-rec-l' }, el('span', { class: 'hs-dot' }), t('recording')), el('div', { class: 'hs-bar' }, el('i', { style: `width:${(r.p * 100).toFixed(1)}%` })));
  box.append(btn(t('stopEarly'), () => recStop && recStop(), 'ghost'));
  return box;
}
function drawRec() { const old = root.querySelector('.hs-rec'); if (old) old.replaceWith(recBox()); }

function drawHum() {
  const secs = Math.round(E.loopSec(S.humMode === 'song' ? S.humBpm : S.song.bpm));
  const box = el('div', { class: 'hs-panel hs-hum' },
    el('h2', { class: 'hs-h' }, S.humMode === 'song' ? t('humTitle') : t('humTune')),
    el('p', { class: 'hs-desc' }, t('humIntro', { s: fmtNum(secs) })));
  if (S.screen === 'humrec') box.append(recBox());
  else {
    if (S.humMode === 'song') box.append(field(t('speed'), chips([[80, t('sp_slow')], [95, t('sp_medium')], [112, t('sp_fast')]], S.humBpm, (v) => { S.humBpm = v; draw(); })));
    if (S.msg) box.append(el('p', { class: 'hs-msg', role: 'alert' }, S.msg));
    box.append(el('div', { class: 'hs-row' }, btn(t('humGo'), doHum, 'primary big'),
      btn(S.humMode === 'song' ? t('home') : t('cancel'), () => { S.msg = ''; S.screen = S.humMode === 'song' ? 'start' : 'studio'; draw(); }, 'ghost')));
    box.append(el('p', { class: 'hs-privacy' }, lockIcon(), t('privacy')), el('p', { class: 'hs-tip' }, t('headphones')));
  }
  root.append(box);
}
function drawHumDone() {
  root.append(el('div', { class: 'hs-panel hs-hum' },
    el('h2', { class: 'hs-h' }, t('humTitle')),
    el('p', { class: 'hs-desc' }, t('humFound', { n: fmtNum(S.humResult.n), mood: S.humResult.mood })),
    el('p', { class: 'hs-desc' }, t('humParts')),
    mapBlock(),
    el('div', { class: 'hs-row' },
      btn(t('humSeeSong'), () => { S.screen = 'studio'; S.step = 3; draw(); }, 'primary big'),
      btn(S.playing ? t('stop') : t('play'), () => (S.playing ? stopLoop() : startLoop()), 'ghost', { 'data-transport': '1' }),
      btn(t('humAgain'), () => { stopLoop(); S.humMode = 'song'; S.screen = 'hum'; draw(); }, 'ghost'))));
  tick();
}

function drawStudio() {
  const id = STEP_IDS[S.step];
  const nav = el('nav', { class: 'hs-steps', 'aria-label': t('songMap') }, STEP_IDS.map((sid, i) =>
    el('button', { type: 'button', class: 'hs-step' + (i === S.step ? ' on' : ''), 'aria-current': i === S.step ? 'step' : null, onclick: () => goStep(i) },
      el('b', null, fmtNum(i + 1)), t('s_' + sid))));
  const panel = el('section', { class: 'hs-panel', 'aria-labelledby': 'hs-step-title' },
    el('p', { class: 'hs-eyebrow' }, t('stepOf', { n: fmtNum(S.step + 1), t: fmtNum(STEP_IDS.length) })),
    el('h2', { class: 'hs-h', id: 'hs-step-title' }, t('s_' + id)),
    el('p', { class: 'hs-desc' }, t('d_' + id)));
  ({ beat: panelBeat, bass: panelBass, chords: panelChords, tune: panelTune, voice: panelVoice, autotune: panelTune2, finish: panelFinish })[id](panel);
  const foot = el('div', { class: 'hs-foot' },
    S.step > 0 ? btn((AR ? '→ ' : '← ') + t('back'), () => goStep(S.step - 1), 'ghost') : btn(t('home'), () => { stopLoop(); S.screen = 'start'; draw(); }, 'ghost'),
    S.step < STEP_IDS.length - 1 ? btn(t('next') + (AR ? ' ←' : ' →'), () => goStep(S.step + 1), 'primary') : null);
  root.append(nav, mapBlock(), panel, foot, transport());
}
function transport() {
  return el('div', { class: 'hs-transport' },
    btn(S.playing ? '■ ' + t('stop') : '▶ ' + t('play'), () => (S.playing ? stopLoop() : startLoop()), 'primary', { 'data-transport': '1' }),
    btn('↶ ' + t('undo'), undo, 'ghost', { disabled: !S.undo.length }),
    btn('↷ ' + t('redo'), redo, 'ghost', { disabled: !S.redo.length }),
    el('span', { class: 'hs-tempo' }, t('speed') + ' ' + fmtNum(S.song.bpm)));
}
function drawTransport() {
  root.querySelectorAll('[data-transport]').forEach((b) => { b.textContent = S.playing ? '■ ' + t('stop') : '▶ ' + t('play'); });
}

// The song map: every part as a lane you can see at a glance.
const LANES = ['drums', 'bass', 'chords', 'melody', 'vocal'];
const LANE_STEP = { drums: 0, bass: 1, chords: 2, melody: 3, vocal: 4 };
function mapBlock() {
  const c = el('canvas', { class: 'hs-map', width: 960, height: 200, role: 'img', 'aria-label': t('songMap') + ': ' + LANES.map((l) => t('m_' + l)).join(', ') });
  c.addEventListener('click', (e) => {
    if (S.screen !== 'studio' && S.screen !== 'humdone') return;
    const r = c.getBoundingClientRect(); const lane = Math.floor((e.clientY - r.top) / r.height * LANES.length);
    S.screen = 'studio'; goStep(LANE_STEP[LANES[Math.max(0, Math.min(4, lane))]]);
  });
  const wrap = el('div', { class: 'hs-mapwrap', dir: 'ltr' }, c);
  const lab = el('div', { class: 'hs-maplabels' }, LANES.map((l) => el('span', null, t('m_' + l))));
  requestAnimationFrame(() => paintMap(c));
  return el('div', { class: 'hs-mapbox' }, el('p', { class: 'hs-label' }, t('songMap'), el('span', { class: 'hs-hint' }, ' · ' + t('mapHelp'))), el('div', { class: 'hs-mapgrid' }, lab, wrap));
}
function cssVar(n, f) { return getComputedStyle(root).getPropertyValue(n).trim() || f; }
function paintMap(c, head = -1) {
  if (!c.isConnected || !S.song) return;
  const g = c.getContext('2d'); if (!g) return;
  const W = c.width, H = c.height, lh = H / 5, sw = W / E.LOOP;
  const ink = cssVar('--ink', '#202c35'), line = cssVar('--line', '#d8dad0'), coral = cssVar('--coral', '#c44c34'), muted = cssVar('--muted', '#626964');
  g.clearRect(0, 0, W, H);
  for (let b = 0; b <= E.BARS; b++) { g.fillStyle = line; g.fillRect(b * W / E.BARS - (b === E.BARS ? 2 : 0), 0, 2, H); }
  for (let l = 1; l < 5; l++) { g.fillStyle = line; g.fillRect(0, l * lh, W, 1); }
  const s = S.song;
  const col = ['#e0a13a', '#3d8bd4', '#18a57a', coral, '#9b6ad6'];
  // drums
  g.fillStyle = col[0];
  for (let bar = 0; bar < 4; bar++) for (let st = 0; st < 16; st++) for (let r = 0; r < 4; r++) if (s.drums.grid[r][st]) { g.globalAlpha = s.drums.grid[r][st] === 2 ? 1 : 0.5; g.fillRect((bar * 16 + st) * sw + 2, (3 - r) * lh / 4 + 3, sw - 4, lh / 4 - 4); }
  g.globalAlpha = 1;
  // bass
  if (s.bass.style !== 'off') { g.fillStyle = col[1]; const ns = E.bassNotes(s); const ms = ns.map((n) => n.m); const lo = Math.min(...ms), hi = Math.max(...ms) + 1; for (const n of ns) g.fillRect(n.s * sw + 1, lh + lh * 0.75 - (n.m - lo) / (hi - lo) * lh * 0.55, n.l * sw - 2, lh * 0.18); }
  // chords
  const prog = E.progOf(s);
  g.font = `bold ${Math.round(lh * 0.42)}px sans-serif`; g.textBaseline = 'middle';
  prog.forEach((d, b) => { g.fillStyle = col[2]; g.globalAlpha = 0.18; g.fillRect(b * W / 4 + 4, 2 * lh + 5, W / 4 - 8, lh - 10); g.globalAlpha = 1; g.fillStyle = ink; g.fillText(E.chordName(s, d), b * W / 4 + 14, 2.5 * lh); });
  // tune
  g.fillStyle = col[3];
  for (const n of s.melody.notes) g.fillRect(n.s * sw + 1, 3 * lh + lh - 4 - (n.r / (E.ROWS - 1)) * (lh - 10) - 3, n.l * sw - 2, 5);
  // voice
  const v = S.take || S.raw;
  if (v && s.vocal.on) {
    g.fillStyle = col[4]; const N = 240, step = v.length / N;
    for (let i = 0; i < N; i++) { let m = 0; for (let k = Math.floor(i * step); k < Math.floor((i + 1) * step); k += 8) m = Math.max(m, Math.abs(v[k])); const h = m * (lh - 8); g.fillRect(i * W / N, 4.5 * lh - h / 2, W / N - 1, Math.max(1, h)); }
  } else { g.fillStyle = muted; g.globalAlpha = 0.5; g.fillRect(0, 4.5 * lh, W, 1); g.globalAlpha = 1; }
  if (head >= 0) { g.fillStyle = ink; g.fillRect(head * sw, 0, 3, H); }
}
let raf = 0;
function tick() {
  cancelAnimationFrame(raf);
  const loop = () => {
    const step = playheadStep();
    const c = root.querySelector('.hs-map'); if (c) paintMap(c, step);
    root.querySelectorAll('.hs-grid').forEach((gr) => {
      const per = +gr.dataset.steps;
      const local = step < 0 ? -1 : per === 16 ? step % 16 : step;
      const prev = gr.querySelectorAll('.now'); prev.forEach((n) => n.classList.remove('now'));
      if (local >= 0) gr.querySelectorAll(`[data-col="${local}"]`).forEach((n) => n.classList.add('now'));
    });
    if (S.songPlaying && ctx) { const bar = root.querySelector('.hs-songbar i'); if (bar) bar.style.width = Math.min(100, (ctx.currentTime - songStartAt) / songDur * 100) + '%'; }
    if (S.playing || S.songPlaying) raf = requestAnimationFrame(loop);
    else { if (c) paintMap(c, -1); root.querySelectorAll('.hs-grid .now').forEach((n) => n.classList.remove('now')); }
  };
  raf = requestAnimationFrame(loop);
}

// ---------- step panels ----------
function panelBeat(p) {
  const s = S.song;
  p.append(field(t('pickVibe'), el('div', { class: 'hs-cards' }, E.VIBE_IDS.map((v) => choice(t('v_' + v), t('vd_' + v), s.vibe === v, () => {
    commit((x) => {
      const keep = (x.fromHum || S.raw) ? { root: x.root, scale: x.scale } : null;
      E.applyVibe(x, v);
      if (keep) { x.root = keep.root; x.scale = v === 'desert' ? 'hijaz' : keep.scale === 'hijaz' ? 'minor' : keep.scale; if (x.chords.custom) x.chords.custom = null; }
      if (S.takeBpm && S.raw) x.bpm = S.takeBpm;
    }, { retune: true });
  })))));
  p.append(el('div', { class: 'hs-row' },
    btn('🎲 ' + t('tryAnother'), () => commit((x) => { x.drums.beat = (x.drums.beat + 1) % E.KITS[x.drums.kit].beats.length; x.drums.grid = E.patternGrid(x.drums.kit, x.drums.beat); })),
    el('span', { class: 'hs-speed' }, t('speed') + ': ',
      btn('−', () => commit((x) => { x.bpm = Math.max(70, x.bpm - 5); }), 'ghost sq', { 'aria-label': t('slower') }),
      el('b', null, fmtNum(s.bpm)),
      btn('+', () => commit((x) => { x.bpm = Math.min(140, x.bpm + 5); }), 'ghost sq', { 'aria-label': t('faster') }))));
  const keys = ROW_KEYS[s.drums.kit === 'desert' ? 'desert' : 'std'];
  // On narrow screens the 16 steps show as two blocks of 8, so each square is big enough to tap.
  const halves = NARROW.matches ? [[0, 8], [8, 16]] : [[0, 16]];
  const grids = halves.map(([a, b]) => {
    const grid = el('div', { class: 'hs-grid hs-drums' + (halves.length > 1 ? ' half' : ''), 'data-steps': 16, dir: 'ltr' });
    for (let r = 3; r >= 0; r--) {
      grid.append(el('button', { type: 'button', class: 'hs-rowlab', onclick: () => preview((sr) => E.previewDrum(S.song, sr, r)) }, el('b', null, t('r_' + keys[r])), el('small', null, t('rd_' + keys[r]))));
      for (let st = a; st < b; st++) {
        const v = s.drums.grid[r][st];
        grid.append(el('button', { type: 'button', class: 'hs-cell' + (v ? ' on' : '') + (v === 1 ? ' soft' : '') + (st % 4 === 0 ? ' beat' : '') + (st % 4 === 0 && st !== a ? ' gap' : ''), 'data-col': st,
          'aria-label': `${t('r_' + keys[r])} ${fmtNum(st + 1)}`, 'aria-pressed': v ? 'true' : 'false',
          onclick: () => { commit((x) => { x.drums.grid[r][st] = x.drums.grid[r][st] ? 0 : 2; }); if (S.song.drums.grid[r][st]) preview((sr) => E.previewDrum(S.song, sr, r)); } }));
      }
    }
    return grid;
  });
  const grid = el('div', { class: 'hs-drumwrap' }, grids);
  p.append(field(t('editYourself'), el('p', { class: 'hs-hint' }, t('gridHelp')), grid));
}
function panelBass(p) {
  const s = S.song;
  p.append(el('div', { class: 'hs-cards' }, E.BASS_IDS.map((b) => choice(t('b_' + b), t('bd_' + b), s.bass.style === b, () => commit((x) => { x.bass.style = b; })))));
  p.append(field(t('sound'), chips(E.BASS_SOUNDS.map((k) => [k, t('bs_' + k)]), s.bass.sound, (k) => { commit((x) => { x.bass.sound = k; }); preview((sr) => E.previewTone(sr, 40 + s.root % 12, k, 0.5)); })));
}
function panelChords(p) {
  const s = S.song;
  const cards = E.PROG_IDS.map((pid) => {
    const prog = (E.PROGS[pid][s.scale] || E.PROGS[pid].major);
    return choice(t('p_' + pid), prog.map((d) => E.chordName(s, d)).join(' · '), !s.chords.custom && s.chords.prog === pid, () => commit((x) => { x.chords.prog = pid; x.chords.custom = null; }));
  });
  if (s.chords.custom) cards.unshift(choice(t('chordsCustom'), s.chords.custom.map((d) => E.chordName(s, d)).join(' · '), true, () => {}));
  p.append(el('div', { class: 'hs-cards' }, cards));
  p.append(field(t('sound'), chips(E.CHORD_SOUNDS.map((k) => [k, t('cs_' + k)]), s.chords.sound, (k) => { commit((x) => { x.chords.sound = k; }); preview((sr) => E.previewChord(S.song, sr, E.progOf(S.song)[0])); })));
  p.append(field(t('style'), chips(E.CHORD_STYLES.map((k) => [k, t('st_' + k) + ' (' + t('std_' + k) + ')']), s.chords.style, (k) => commit((x) => { x.chords.style = k; }))));
  const pool = s.scale === 'hijaz' ? [0, 1, 3, 6] : s.scale === 'minor' ? [0, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5];
  const prog = E.progOf(s);
  p.append(field(t('changeOne'), el('p', { class: 'hs-hint' }, t('changeOneHelp')), el('div', { class: 'hs-bars4', dir: 'ltr' }, prog.map((d, b) =>
    el('button', { type: 'button', class: 'hs-chordbox', onclick: () => {
      commit((x) => { const cur = E.progOf(x).slice(); cur[b] = pool[(pool.indexOf(cur[b]) + 1) % pool.length]; x.chords.custom = cur; });
      preview((sr) => E.previewChord(S.song, sr, E.progOf(S.song)[b]));
    } }, el('small', null, fmtNum(b + 1)), E.chordName(s, d))))));
}
function panelTune(p) {
  const s = S.song;
  p.append(el('div', { class: 'hs-row' },
    btn('🎲 ' + t('makeTune'), () => commit((x) => { x.seed = (x.seed * 1103515245 + 12345) >>> 0; x.melody.notes = E.makeMelody(x, x.seed); }), 'primary'),
    btn('🎤 ' + t('humTune'), () => { stopLoop(); S.humMode = 'tune'; S.msg = ''; S.screen = 'hum'; draw(); }),
    btn(t('clear'), () => commit((x) => { x.melody.notes = []; }), 'ghost')));
  p.append(field(t('sound'), chips(E.LEAD_SOUNDS.map((k) => [k, t('ls_' + k)]), s.melody.sound, (k) => { commit((x) => { x.melody.sound = k; }); preview((sr) => E.previewTone(sr, E.rowMidi(s, 7), k)); })));
  p.append(field(t('noteLen'), chips([[2, t('short')], [4, t('long')]], S.noteLen, (v) => { S.noteLen = v; draw(); })));
  const grid = el('div', { class: 'hs-grid hs-tune', 'data-steps': 64 });
  const occupied = new Map();
  s.melody.notes.forEach((n, i) => { for (let k = 0; k < n.l; k++) occupied.set(n.r + ':' + (n.s + k), i); });
  for (let r = E.ROWS - 1; r >= 0; r--) {
    for (let st = 0; st < E.LOOP; st++) {
      const idx = occupied.get(r + ':' + st);
      const isStart = idx != null && s.melody.notes[idx].s === st;
      grid.append(el('button', { type: 'button', tabindex: st % 4 === 0 ? '0' : '-1', class: 'hs-cell' + (idx != null ? ' on' : '') + (isStart ? ' head' : '') + (st % 16 === 0 ? ' bar' : st % 4 === 0 ? ' beat' : '') + (r % 7 === 0 ? ' home' : ''),
        'data-col': st, style: `grid-row:${E.ROWS - r};grid-column:${st + 1}`,
        'aria-label': `${fmtNum(r + 1)} · ${fmtNum(st + 1)}`, 'aria-pressed': idx != null ? 'true' : 'false',
        onclick: () => {
          if (idx != null) { commit((x) => { x.melody.notes.splice(idx, 1); }); return; }
          commit((x) => {
            const l = Math.min(S.noteLen, E.LOOP - st);
            x.melody.notes = x.melody.notes.filter((n) => n.s + n.l <= st || n.s >= st + l).map((n) => (n.s < st && n.s + n.l > st ? { ...n, l: st - n.s } : n));
            x.melody.notes.push({ s: st, r, l }); x.melody.notes.sort((a, b) => a.s - b.s);
          });
          preview((sr) => E.previewTone(sr, E.rowMidi(s, r), s.melody.sound, 0.3));
        } }));
    }
  }
  p.append(field(t('editYourself'), el('p', { class: 'hs-hint' }, t('tuneHelp')),
    el('div', { class: 'hs-tunewrap', dir: 'ltr' }, el('div', { class: 'hs-pitchlab' }, el('span', null, t('high')), el('span', null, t('low'))), el('div', { class: 'hs-scroll' }, grid))));
}
function panelVoice(p) {
  const s = S.song;
  if (S.screen === 'voicerec') { p.append(recBox()); return; }
  if (S.msg) p.append(el('p', { class: 'hs-msg', role: 'alert' }, S.msg));
  if (!S.raw) {
    p.append(el('p', { class: 'hs-note' }, t('noVoiceYet')), el('div', { class: 'hs-row' }, btn('● ' + t('record'), doVoice, 'primary big rec')));
  } else {
    p.append(el('p', { class: 'hs-note' }, S.takeIsHum ? t('humAsVoice') : t('hasVoice')));
    if (S.takeBpm && S.takeBpm !== s.bpm) p.append(el('p', { class: 'hs-msg' }, t('speedChanged')));
    p.append(el('label', { class: 'hs-check' }, el('input', { type: 'checkbox', checked: s.vocal.on, onchange: (e) => commit((x) => { x.vocal.on = e.target.checked; }) }), t('useVoice')));
    p.append(el('div', { class: 'hs-row' },
      btn('▶ ' + t('playVoice'), async () => { await ensureCtx(); stopLoop(); playOnce(S.take || S.raw); }),
      btn('● ' + t('recordAgain'), doVoice, 'rec'),
      btn(t('deleteVoice'), () => { clearTake(); commit((x) => { x.vocal.on = true; }); }, 'ghost')));
    p.append(field(t('timing'), el('p', { class: 'hs-hint' }, t('timingHelp')),
      el('div', { class: 'hs-slider', dir: 'ltr' }, el('span', null, t('earlier')),
        el('input', { type: 'range', min: -150, max: 150, step: 10, value: s.vocal.shift, 'aria-label': t('timing'), onchange: (e) => commit((x) => { x.vocal.shift = +e.target.value; }) }),
        el('span', null, t('later')))));
  }
  p.append(el('p', { class: 'hs-privacy' }, lockIcon(), t('privacy') + ' ' + t('voiceKept')), el('p', { class: 'hs-tip' }, t('headphones')));
}
function panelTune2(p) {
  const s = S.song;
  p.append(el('div', { class: 'hs-cards' }, Object.keys(E.TUNE_MODES).map((m) => choice(t('t_' + m), t('td_' + m), s.vocal.tune === m, () => {
    S.busy = S.raw ? t('working') : ''; draw();
    setTimeout(() => { commit((x) => { x.vocal.tune = m; }, { retune: true }); S.busy = ''; draw(); if (S.raw && ctx) { stopLoop(); playOnce(S.take); } }, 30);
  }))));
  p.append(field(t('echo'), chips([[true, t('on')], [false, t('off')]], !!s.vocal.echo, (v) => commit((x) => { x.vocal.echo = v; }))));
  if (!S.raw) { p.append(el('p', { class: 'hs-note' }, t('needVoice')), btn(t('goVoice'), () => goStep(4))); return; }
  const c = el('canvas', { class: 'hs-pitch', width: 960, height: 260, role: 'img', 'aria-label': t('pitchHelp') });
  p.append(field(t('s_autotune'), el('p', { class: 'hs-hint' }, t('pitchHelp')), el('div', { dir: 'ltr' }, c)));
  requestAnimationFrame(() => paintPitch(c));
}
function paintPitch(c) {
  const g = c.getContext('2d'); if (!g || !S.track) return;
  const tr = S.track, s = S.song, W = c.width, H = c.height;
  const ms = Array.from(tr.f0).filter(Boolean).map((f) => 69 + 12 * Math.log2(f / 440));
  if (!ms.length) return;
  const lo = Math.floor(Math.min(...ms)) - 2, hi = Math.ceil(Math.max(...ms)) + 2;
  const y = (m) => H - (m - lo) / (hi - lo) * H;
  const sc = E.SCALES[s.scale] || E.SCALES.major;
  g.clearRect(0, 0, W, H);
  for (let m = lo; m <= hi; m++) if (sc.includes(((m - s.root) % 12 + 12) % 12)) { g.fillStyle = cssVar('--line', '#ddd'); g.fillRect(0, y(m), W, 1); }
  const curve = E.tuneCurve(tr, s, s.vocal.tune);
  const n = tr.f0.length;
  const plot = (fn, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); let pen = false; for (let i = 0; i < n; i++) { const v = fn(i); if (!v) { pen = false; continue; } const X = i / n * W; if (!pen) { g.moveTo(X, y(v)); pen = true; } else g.lineTo(X, y(v)); } g.stroke(); };
  plot((i) => (tr.f0[i] ? 69 + 12 * Math.log2(tr.f0[i] / 440) : 0), '#9aa0a6', 2);
  if (s.vocal.tune !== 'off') plot((i) => (tr.f0[i] ? 69 + 12 * Math.log2(tr.f0[i] / 440) + 12 * Math.log2(curve.ratio[i]) : 0), cssVar('--coral', '#c44c34'), 3);
}
function panelFinish(p) {
  const s = S.song;
  const sliders = el('div', { class: 'hs-mix' }, ['drums', 'bass', 'chords', 'melody', 'vocal'].map((k) => el('label', { class: 'hs-mixrow' },
    el('span', null, t('m_' + k)),
    el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round((s.mix[k] ?? 0.8) * 100), dir: 'ltr', onchange: (e) => commit((x) => { x.mix[k] = +e.target.value / 100; }) }))));
  p.append(field(t('volumes'), sliders));
  const lenSec = (k) => Math.round(E.loopSec(s.bpm) * (E.LENGTHS[k] + 1) + 3);
  p.append(field(t('length'), chips(['short', 'medium', 'long'].map((k) => [k, t('l_' + k) + ' · ' + t('seconds', { s: fmtNum(lenSec(k)) })]), s.arrange.length, (k) => commit((x) => { x.arrange.length = k; }))));
  p.append(field(t('songName'), el('input', { type: 'text', class: 'hs-input', value: S.name, placeholder: t('defaultName'), maxlength: 60, oninput: (e) => { S.name = e.target.value; } })));
  p.append(el('div', { class: 'hs-row' },
    btn(S.songPlaying ? '■ ' + t('stopSong') : '▶ ' + t('playSong'), () => (S.songPlaying ? (stopSong(), draw()) : playSong()), 'primary big'),
    btn('⬇ ' + t('download'), downloadSong, 'big')));
  if (S.songPlaying) p.append(el('div', { class: 'hs-bar hs-songbar' }, el('i')));
  p.append(el('p', { class: 'hs-privacy' }, lockIcon(), t('privacy')));
  p.append(btn(S.confirmNew ? t('confirmNew') : t('newSong'), () => {
    if (!S.confirmNew) { S.confirmNew = true; draw(); return; }
    stopLoop(); stopSong(); S.confirmNew = false; S.screen = 'start'; clearTake(); S.song = null; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ } draw();
  }, 'ghost danger'));
}

// keyboard: space plays or stops when focus is not in a field
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || S.screen !== 'studio') return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (['input', 'textarea', 'button', 'select'].includes(tag)) return;
  e.preventDefault(); S.playing ? stopLoop() : startLoop();
});
if (NARROW.addEventListener) NARROW.addEventListener('change', () => { if (S.screen === 'studio') draw(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (recStop) recStop(); stopLoop(); stopSong(); } });

draw();
window.__hs = { S, E, draw, commit, startSteps };
