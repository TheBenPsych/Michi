/** The course chapters as short steps, plus the generic "learn a row of kana" lesson used by the trainer. */
import { Card } from './engine';
import { hearNumber, grammarNote, buildLine, meaningOf, dialogue, pickPic, hear, meetKana, writeKana, recallSound, recallLetter, meetWord, spell, typeSound, sayIt, whenPhrase, whichPhrase, choose, shuffle, pick, practise, rl } from './cards';
import { sayLine } from './audio';
import { h } from './ui';
import { S } from './store';
import { phrase, L } from './data/content';

/** Teach a row: meet, trace and write each letter (practice, not graded), with an ungraded recall after three. Only then the graded mix. Known letters skip the teaching. */
export function kanaLesson(row: string[], review: string[] = [], known: string[] = S.kana): Card[] {
  const cards: Card[] = [], fresh = row.filter((k) => !known.includes(k));
  fresh.forEach((k, i) => {
    cards.push(meetKana(k), writeKana(k, 'trace'), practise(writeKana(k, 'free')));
    if (i === 2 && fresh.length > 3) cards.push(...shuffle(fresh.slice(0, 3)).map((x) => practise(recallSound(x))));
  });
  const mix = shuffle(row).map((k, i) => (i % 2 ? recallLetter(k) : recallSound(k)));
  const old = pick(review, 3).map((k, i) => (i % 2 ? recallSound(k) : recallLetter(k)));
  return [...cards, ...shuffle([...mix, ...old])];
}

/** Study new words before any test: meet each one (picture, voice, say it), two at a time, then practise by ear and by reading. Nothing here is graded. */
export function wordSet(ids: string[], old: string[] = []): Card[] {
  const pool = [...ids, ...old], cards: Card[] = [];
  for (let i = 0; i < ids.length; i += 2) {
    const pair = ids.slice(i, i + 2);
    cards.push(...pair.map((id, j) => meetWord(id, [i + j + 1, ids.length])), ...shuffle(pair).map((id) => pickPic(id, pool, 'hear')));
  }
  return [...cards, ...shuffle(ids).map((id) => pickPic(id, pool, 'read'))];
}

const GREET = ['ohayo', 'konnichiwa', 'konbanwa'], ALLP = [...GREET, 'arigato', 'sumimasen'];
export function stepCards(n: number, base: string[] = S.kana): Card[] {
  if (n >= 112) return chapter24(n - 112, base);
  if (n >= 107) return chapter23(n - 107, base);
  if (n >= 102) return chapter22(n - 102, base);
  if (n >= 97) return chapter21(n - 97, base);
  if (n >= 92) return chapter20(n - 92, base);
  if (n >= 88) return chapter19(n - 88, base);
  if (n >= 85) return chapter18(n - 85, base);
  if (n >= 82) return chapter17(n - 82, base);
  if (n >= 77) return chapter16(n - 77, base);
  if (n >= 72) return chapter15(n - 72, base);
  if (n >= 67) return chapter14(n - 67, base);
  if (n >= 63) return chapter13(n - 63, base);
  if (n >= 57) return chapter12(n - 57, base);
  if (n >= 51) return chapter11(n - 51, base);
  if (n >= 45) return chapter10(n - 45, base);
  if (n >= 39) return chapter9(n - 39, base);
  if (n >= 34) return chapter8(n - 34, base);
  if (n >= 30) return chapter7(n - 30, base);
  if (n >= 25) return chapter6(n - 25, base);
  if (n >= 20) return chapter5(n - 20, base);
  if (n >= 15) return chapter4(n - 15, base);
  if (n >= 10) return chapter3(n - 10, base);
  if (n >= 5) return chapter2(n - 5, base);
  // Every new item: study it, practise it without grading, and only then test it.
  if (n === 0) return [...GREET.map(hear), ...shuffle(GREET).map((id) => practise(whenPhrase(id, GREET))), ...shuffle(GREET).map((id) => whichPhrase(id, GREET))];
  if (n === 1) return [...kanaLesson([...'あいうえお'], [], base), ...wordSet(['ie', 'ao']), spell('ie', 'pic'), spell('ao', 'pic')];
  if (n === 2) return [
    ...GREET.map((id) => sayIt({ id, cue: phrase(id).cue, scene: phrase(id).scene, item: `p:${id}` })),
    hear('arigato'), hear('sumimasen'),
    choose({ note: { title: 'Polite or casual', text: 'With friends, people say just Ohayō and Arigatō. Adding gozaimasu makes it polite, and polite is the safe choice.' },
      prompt: 'A stranger holds the door for you. Which do you say?', cols: 1,
      opts: [{ label: 'Arigatō gozaimasu', ok: true }, { label: 'Arigatō' }], ok: 'Correct. With a stranger, use the polite form.', no: 'With a stranger the polite form is safer: Arigatō gozaimasu.' }),
    practise(whenPhrase('arigato', ALLP)), practise(whenPhrase('sumimasen', ALLP)),
    whichPhrase('sumimasen', ALLP), whichPhrase('arigato', ALLP), whenPhrase('sumimasen', ALLP),
  ];
  if (n === 3) return [...kanaLesson([...'かきくけこ'], [...'あいうえお'], base), ...wordSet(['eki', 'kao', 'aka', 'ike'], ['ie', 'ao']),
    typeSound('いこ'), ...shuffle([spell('eki', 'pic'), spell('kao', 'pic'), spell('aka', 'audio'), spell('ike', 'audio')])];
  // Step 5: short exchanges aloud, then the chapter check.
  const ks = shuffle(S.kana.length ? S.kana.slice(0, 10) : [...'あいうえおかきくけこ']);
  return [
    sayIt({ id: 'konnichiwa', cue: 'It is the afternoon. Your neighbour greets you. Answer aloud.', partner: { id: 'konnichiwa', who: 'Neighbour' }, item: 'p:konnichiwa' }),
    sayIt({ id: 'arigato', cue: 'Someone hands you a present. Thank them.', scene: 'gift', item: 'p:arigato' }),
    sayIt({ id: 'sumimasen', cue: 'You want the shop assistant’s attention. Call out politely.', scene: 'excuse', item: 'p:sumimasen' }),
    ...shuffle<Card>([
      recallLetter(ks[0]), recallLetter(ks[1]), recallSound(ks[2]),
      spell(pick(['ie', 'ao', 'kao'], 1)[0], 'pic'), spell(pick(['eki', 'aka', 'ike'], 1)[0], 'audio'),
      whichPhrase('konbanwa', ALLP), whenPhrase('ohayo', ALLP),
      writeKana(ks[3], 'free'), typeSound(ks[4] + ks[5], { item: `k:${ks[4]}` }),
    ]),
    sayIt({ id: 'ohayo', cue: 'It is morning. Greet someone.', scene: 'morning', item: 'p:ohayo' }),
  ];
}

/* ---------- Chapter 2: Nice to meet you ---------- */
const MEET = ['hajimemashite', 'yoroshiku'], CH1W = ['ie', 'ao', 'eki', 'kao', 'aka', 'ike'], SW = ['sushi', 'kasa', 'isu', 'asa'], TW = ['tako', 'kuchi', 'te', 'tsukue'];
const DESU = ['s_sushi', 's_kasa', 's_isu', 's_kato', 's_mika'], WA = ['s_wgaku', 's_wsensei', 's_wmika', 's_katosensei'];
function chapter2(n: number, base: string[]): Card[] {
  if (n === 0) return [...kanaLesson([...'さしすせそ'], [...'あいうえおかきくけこ'], base), ...wordSet(SW, CH1W),
    typeSound('すし'), ...shuffle([spell('sushi', 'pic'), spell('kasa', 'pic'), spell('isu', 'audio'), spell('asa', 'audio')])];
  if (n === 1) {
    const pool = [...ALLP, ...MEET];
    return [
      dialogue('The first night of class. The teacher greets Mika at the door.', [['Mr Katō', 'm', 'intro_kato'], ['Mika', 'f', 'intro']]),
      hear('hajimemashite'), hear('yoroshiku'),
      practise(whenPhrase('hajimemashite', pool)), practise(whenPhrase('yoroshiku', pool)),
      grammarNote('desu', ['s_kato', 's_mika', 's_sushi']),
      practise(meaningOf('s_kasa', DESU, 'g:desu')), practise(buildLine('s_sushi', DESU, 'g:desu')), practise(buildLine('s_mika', DESU, 'g:desu')),
      whichPhrase('hajimemashite', pool), whichPhrase('yoroshiku', pool),
      buildLine('s_kasa', DESU, 'g:desu'), meaningOf('s_isu', DESU, 'g:desu'), buildLine('s_kato', DESU, 'g:desu'),
      sayIt({ id: 'hajimemashite', cue: 'You meet a classmate for the first time. Say it first.', scene: 'meet', item: 'p:hajimemashite' }),
    ];
  }
  if (n === 2) return [...kanaLesson([...'たちつてと'], [...'さしすせそ'], base), ...wordSet(TW, SW),
    typeSound('たこ'), ...shuffle([spell('tako', 'pic'), spell('kuchi', 'pic'), spell('te', 'audio'), spell('tsukue', 'audio')])];
  if (n === 3) return [
    ...wordSet(['watashi', 'gakusei', 'sensei'], ['tako', 'tsukue', 'isu']),
    grammarNote('wa', ['s_wgaku', 's_wsensei', 's_katosensei']),
    practise(meaningOf('s_wsensei', WA, 'g:wa')), practise(buildLine('s_wgaku', WA, 'g:wa')), practise(buildLine('s_katosensei', WA, 'g:wa')),
    pickPic('gakusei', ['watashi', 'sensei', 'gakusei'], 'hear', true), pickPic('sensei', ['watashi', 'gakusei', 'sensei'], 'read', true),
    buildLine('s_wsensei', WA, 'g:wa'), meaningOf('s_katosensei', WA, 'g:wa'), buildLine('s_wmika', WA, 'g:wa'), pickPic('watashi', ['gakusei', 'sensei', 'watashi'], 'hear', true),
    sayIt({ id: 's_wgaku', cue: 'Say that you are a student.', scene: 'student', text: true, item: 'g:wa' }),
  ];
  // Step 5: the whole introduction aloud, then the chapter check.
  return [
    dialogue('Listen to the introduction once more.', [['Mr Katō', 'm', 'intro_kato'], ['Mika', 'f', 'intro']]),
    sayIt({ id: 'intro', cue: 'Introduce yourself as Mika: nice to meet you, I am Mika, please be kind to me.', partner: { id: 'intro_kato', who: 'Mr Katō' }, text: true, item: 'p:yoroshiku' }),
    ...shuffle<Card>([
      recallLetter(pick([...'さしすせそ'], 1)[0]), recallSound(pick([...'たちつてと'], 1)[0]), recallLetter(pick([...'たちつてと'], 1)[0]),
      writeKana(pick([...'さすせそたつてと'], 1)[0], 'free'), typeSound('かさ', { item: 'k:さ' }),
      spell(pick(SW, 1)[0], 'pic'), spell(pick(TW, 1)[0], 'audio'),
      buildLine(pick(['s_tako', 's_tsukue', 's_isu'], 1)[0], DESU, 'g:desu'), meaningOf('s_wgaku', WA, 'g:wa'),
      whichPhrase('yoroshiku', [...ALLP, ...MEET]), whenPhrase('hajimemashite', [...ALLP, ...MEET]),
    ]),
    sayIt({ id: 's_wsensei', cue: 'Mr Katō tells the class what he is. Say it the way he would.', scene: 'teacher', text: true, item: 'g:wa' }),
  ];
}

/* ---------- Chapter 3: Questions ---------- */
const NW = ['neko', 'inu', 'niku', 'kani'], HW = ['hana', 'hito', 'fune', 'hoshi'], MW = ['mimi', 'momo', 'mushi', 'namae'];
const KA = ['s_neko_ka', 's_inu_ka', 's_gaku_ka', 's_hai_gaku', 's_iie_sensei', 's_hai_neko', 's_iie_inu'], NAN = ['s_nan', 's_onamae', 's_momo_desu', 's_mushi_desu', 's_namae_mika'];
function chapter3(n: number, base: string[]): Card[] {
  if (n === 0) return [...kanaLesson([...'なにぬねの'], [...'たちつてと'], base), ...wordSet(NW, TW),
    typeSound('ねこ'), ...shuffle([spell('neko', 'pic'), spell('inu', 'pic'), spell('niku', 'audio'), spell('kani', 'audio')])];
  if (n === 1) return [...kanaLesson([...'はひふへほ'], [...'なにぬねの'], base), ...wordSet(HW, NW),
    typeSound('ほし'), ...shuffle([spell('hana', 'pic'), spell('hito', 'pic'), spell('fune', 'audio'), spell('hoshi', 'audio')])];
  if (n === 2) return [
    ...wordSet(['hai', 'iie'], ['neko', 'inu']),
    grammarNote('ka', ['s_neko_ka', 's_hai_neko', 's_iie_inu']),
    practise(meaningOf('s_inu_ka', KA, 'g:ka')), practise(buildLine('s_neko_ka', KA, 'g:ka')), practise(buildLine('s_hai_gaku', KA, 'g:ka')),
    spell('hai', 'audio'), spell('iie', 'pic'),
    meaningOf('s_gaku_ka', KA, 'g:ka'), buildLine('s_iie_inu', KA, 'g:ka'), buildLine('s_inu_ka', KA, 'g:ka'), meaningOf('s_iie_sensei', KA, 'g:ka'),
    sayIt({ id: 's_hai_gaku', cue: 'Mr Katō asks if you are a student. Answer: yes, I am a student.', partner: { id: 's_gaku_ka', who: 'Mr Katō' }, text: true, item: 'g:ka' }),
  ];
  if (n === 3) return [...kanaLesson([...'まみむめも'], [...'はひふへほ'], base), ...wordSet(MW, HW),
    grammarNote('nan', ['s_nan', 's_momo_desu', 's_onamae']),
    practise(meaningOf('s_onamae', NAN, 'g:nan')), practise(buildLine('s_nan', NAN, 'g:nan')), practise(buildLine('s_namae_mika', NAN, 'g:nan')),
    ...shuffle([spell('mimi', 'pic'), spell('momo', 'audio'), spell('mushi', 'pic'), spell('namae', 'audio')]),
    buildLine('s_onamae', NAN, 'g:nan'), meaningOf('s_nan', NAN, 'g:nan'), buildLine('s_mushi_desu', NAN, 'g:nan'),
  ];
  // Step 5: a short conversation aloud, then the chapter check.
  return [
    dialogue('After class, a new student talks to Mika.', [['New student', 'm', 's_onamae'], ['Mika', 'f', 's_namae_mika'], ['New student', 'm', 's_gaku_ka'], ['Mika', 'f', 's_hai_gaku']]),
    sayIt({ id: 's_namae_mika', cue: 'He asks your name. Answer as Mika.', partner: { id: 's_onamae', who: 'New student' }, text: true, item: 'g:nan' }),
    sayIt({ id: 's_onamae', cue: 'Now ask him his name.', scene: 'person', item: 'g:nan' }),
    ...shuffle<Card>([
      recallLetter(pick([...'なにぬねの'], 1)[0]), recallSound(pick([...'はひふへほ'], 1)[0]), recallLetter(pick([...'まみむめも'], 1)[0]), recallSound(pick([...'ぬねめ'], 1)[0]),
      writeKana(pick([...'なねはほまも'], 1)[0], 'free'), typeSound('はな', { item: 'k:は' }),
      spell(pick(NW, 1)[0], 'pic'), spell(pick(HW, 1)[0], 'audio'), spell(pick(MW, 1)[0], 'pic'),
      buildLine(pick(['s_hai_neko', 's_iie_inu', 's_neko_ka'], 1)[0], KA, 'g:ka'), meaningOf('s_onamae', NAN, 'g:nan'), buildLine('s_wgaku', WA, 'g:wa'),
    ]),
    sayIt({ id: 's_gaku_ka', cue: 'Ask him if he is a student.', scene: 'student', text: true, item: 'g:ka' }),
  ];
}

/* ---------- Chapter 4: Numbers ---------- */
const YW = ['yama', 'yuki', 'yoru', 'sakura'], N15 = ['num1', 'num2', 'num3', 'num4', 'num5'], N610 = ['num6', 'num7', 'num8', 'num9', 'num10'];
const NUM = ['n_11', 'n_20', 'n_35', 'n_47', 'n_99'], SAI = ['s_nansai', 's_25sai', 's_19sai', 's_32sai', 's_mika_sai'];
function chapter4(n: number, base: string[]): Card[] {
  if (n === 0) return [...kanaLesson([...'やゆよらりるれろ'], [...'まみむめも'], base), ...wordSet(YW, MW),
    typeSound('よる'), ...shuffle([spell('yama', 'pic'), spell('yuki', 'audio'), spell('yoru', 'pic'), spell('sakura', 'audio')])];
  if (n === 1) return [...kanaLesson([...'わをん'], [...'やゆよらりるれろ'], base), ...wordSet(N15, ['yama', 'yuki']),
    typeSound('わん'), ...shuffle([spell('num1', 'audio'), spell('num2', 'pic'), spell('num3', 'audio'), spell('num4', 'pic'), pickPic('num5', N15, 'hear', true)])];
  if (n === 2) return [...wordSet(N610, N15),
    ...shuffle([spell('num6', 'audio'), spell('num7', 'pic'), spell('num8', 'audio'), pickPic('num9', [...N15, ...N610], 'hear', true), pickPic('num10', [...N15, ...N610], 'read', true)])];
  if (n === 3) return [
    grammarNote('num', ['n_11', 'n_20', 'n_35']),
    practise(hearNumber('n_47', 'g:num')), practise(buildLine('n_99', NUM, 'g:num')), practise(hearNumber('n_11', 'g:num')),
    hearNumber('n_20', 'g:num'), hearNumber('n_35', 'g:num'), buildLine('n_47', NUM, 'g:num'),
    grammarNote('sai', ['s_nansai', 's_25sai', 's_19sai']),
    practise(meaningOf('s_32sai', SAI, 'g:sai')), practise(buildLine('s_25sai', SAI, 'g:sai')),
    meaningOf('s_19sai', SAI, 'g:sai'), buildLine('s_nansai', SAI, 'g:sai'), meaningOf('s_mika_sai', SAI, 'g:sai'),
    sayIt({ id: 's_25sai', cue: 'Mr Katō asks your age. Answer that you are 25.', partner: { id: 's_nansai', who: 'Mr Katō' }, text: true, item: 'g:sai' }),
  ];
  // Step 5: numbers by ear, then the chapter check.
  return [
    dialogue('Buying tickets: Mr Katō checks ages.', [['Mr Katō', 'm', 's_nansai'], ['Mika', 'f', 's_25sai'], ['Mr Katō', 'm', 's_32sai']]),
    ...shuffle<Card>([
      hearNumber(pick(NUM, 1)[0], 'g:num'), hearNumber(pick(['n_11', 'n_99'], 1)[0], 'g:num'),
      recallLetter(pick([...'やゆよ'], 1)[0]), recallSound(pick([...'らりるれろ'], 1)[0]), recallLetter(pick([...'わをん'], 1)[0]), recallSound(pick([...'ぬめねれわ'], 1)[0]),
      writeKana(pick([...'やゆよらるろわん'], 1)[0], 'free'), typeSound('さくら', { item: 'k:ら' }),
      spell(pick(YW, 1)[0], 'pic'), spell(pick(['num1', 'num3', 'num6', 'num8'], 1)[0], 'audio'),
      meaningOf(pick(['s_19sai', 's_32sai'], 1)[0], SAI, 'g:sai'), meaningOf('s_onamae', NAN, 'g:nan'),
    ]),
    sayIt({ id: 's_nansai', cue: 'Ask the person next to you how old they are.', scene: 'person', text: true, item: 'g:sai' }),
  ];
}

/* ---------- Chapter 5: What time is it? ---------- */
const GW = ['kagi', 'mizu', 'chizu', 'kaze'], DW = ['denwa', 'tomodachi', 'kaban', 'soba'], PW = ['enpitsu', 'sanpo', 'tenpura'];
const JI = ['s_nanji', 's_3ji', 's_4ji', 's_9jihan', 's_gogo2ji', 's_gozen10', 's_gogo7han'];
function chapter5(n: number, base: string[]): Card[] {
  if (n === 0) return [...kanaLesson([...'がぎぐげご'], [...'かきくけこ'], base), ...kanaLesson([...'ざじずぜぞ'], [...'さしすせそ'], base), ...wordSet(GW, YW),
    typeSound('ごご'), ...shuffle([spell('kagi', 'pic'), spell('mizu', 'audio'), spell('chizu', 'pic'), spell('kaze', 'audio')])];
  if (n === 1) return [...kanaLesson([...'だぢづでど'], [...'たちつてと'], base), ...kanaLesson([...'ばびぶべぼ'], [...'はひふへほ'], base), ...wordSet(DW, GW),
    typeSound('だれ'), ...shuffle([spell('denwa', 'pic'), spell('tomodachi', 'audio'), spell('kaban', 'pic'), spell('soba', 'audio')])];
  if (n === 2) return [...kanaLesson([...'ぱぴぷぺぽ'], [...'ばびぶべぼ'], base), ...wordSet(PW, DW),
    typeSound('ぱん'), ...shuffle([spell('enpitsu', 'audio'), spell('sanpo', 'pic'), spell('tenpura', 'audio')])];
  if (n === 3) return [
    ...wordSet(['gozen', 'gogo'], ['soba', 'sanpo']),
    grammarNote('ji', ['s_3ji', 's_9jihan', 's_gogo2ji']),
    practise(meaningOf('s_4ji', JI, 'g:ji')), practise(buildLine('s_nanji', JI, 'g:ji')), practise(meaningOf('s_gozen10', JI, 'g:ji')),
    spell('gozen', 'audio'), spell('gogo', 'pic'),
    meaningOf('s_9jihan', JI, 'g:ji'), buildLine('s_3ji', JI, 'g:ji'), meaningOf('s_gogo7han', JI, 'g:ji'), buildLine('s_gogo2ji', JI, 'g:ji'),
    sayIt({ id: 's_3ji', cue: 'Aya asks the time. It is three o’clock.', partner: { id: 's_nanji', who: 'Aya' }, text: true, item: 'g:ji' }),
  ];
  return [
    dialogue('Before class, Aya checks the time.', [['Aya', 'f', 's_nanji'], ['Mika', 'f', 's_9jihan']]),
    ...shuffle<Card>([
      meaningOf(pick(['s_4ji', 's_gogo7han', 's_gozen10'], 1)[0], JI, 'g:ji'), buildLine(pick(['s_3ji', 's_9jihan'], 1)[0], JI, 'g:ji'),
      recallLetter(pick([...'がぎぐげござじずぜぞ'], 1)[0]), recallSound(pick([...'だでどばびぶべぼ'], 1)[0]), recallLetter(pick([...'ぱぴぷぺぽ'], 1)[0]), recallSound(pick([...'ばぱびぴ'], 1)[0]),
      writeKana(pick([...'がざだばぱ'], 1)[0], 'free'), typeSound('ぶどう', { item: 'k:ぶ' }),
      spell(pick(GW, 1)[0], 'pic'), spell(pick(DW, 1)[0], 'audio'), spell(pick(PW, 1)[0], 'pic'),
      hearNumber(pick(['n_35', 'n_47'], 1)[0], 'g:num'),
    ]),
    sayIt({ id: 's_nanji', cue: 'Ask someone what time it is.', scene: 'clock', text: true, item: 'g:ji' }),
  ];
}

/* ---------- Chapter 6: My family ---------- */
const YOON = ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ'];
const SW6 = ['isha', 'densha', 'shashin', 'kyou'], TSU = ['kitte', 'zasshi', 'gakkou'], FAM = ['okaasan', 'otousan', 'oniisan', 'oneesan'];
const NO = ['s_watashino', 's_nihongono', 's_dareno', 's_mikano', 's_tomodachino', 's_gakkouno'];
/** Letters joined with a small ゃ ゅ ょ: meet each (they are read, not written as new shapes), practise in threes, then the graded mix. */
function comboLesson(combos: string[]): Card[] {
  const cards: Card[] = [];
  for (let i = 0; i < combos.length; i += 3) {
    const three = combos.slice(i, i + 3);
    cards.push(...three.map((k) => meetKana(k, 'Next')), ...shuffle(three).map((k) => practise(recallSound(k))));
  }
  return [...cards, ...shuffle(combos).map((k, i) => (i % 2 ? recallLetter(k) : recallSound(k)))];
}
function chapter6(n: number, base: string[]): Card[] {
  if (n === 0) return [meetKana('ゃ', 'Next'), meetKana('ゅ', 'Next'), meetKana('ょ', 'Next'), ...comboLesson(YOON), ...wordSet(SW6, PW),
    typeSound('しゃしん'), ...shuffle([spell('isha', 'pic'), spell('densha', 'audio'), spell('shashin', 'pic'), spell('kyou', 'audio')])];
  if (n === 1) return [meetKana('っ'), writeKana('っ', 'trace'), ...wordSet(TSU, SW6),
    practise(typeSound('きって', { item: 'k:っ' })), typeSound('ざっし', { item: 'k:っ' }), ...shuffle([spell('kitte', 'pic'), spell('zasshi', 'audio'), spell('gakkou', 'pic')])];
  if (n === 2) return [grammarNote('long', ['okaasan', 'otousan', 'gakkou']), ...wordSet(FAM, ['isha', 'gakkou']),
    ...shuffle([spell('okaasan', 'audio'), spell('otousan', 'pic'), spell('oniisan', 'audio'), spell('oneesan', 'pic')])];
  if (n === 3) return [
    grammarNote('no', ['s_watashino', 's_nihongono', 's_dareno']),
    practise(meaningOf('s_mikano', NO, 'g:no')), practise(buildLine('s_watashino', NO, 'g:no')), practise(buildLine('s_tomodachino', NO, 'g:no')),
    meaningOf('s_gakkouno', NO, 'g:no'), buildLine('s_dareno', NO, 'g:no'), meaningOf('s_tomodachino', NO, 'g:no'), buildLine('s_nihongono', NO, 'g:no'),
    sayIt({ id: 's_watashino', cue: 'Aya holds up a bag and asks whose it is. Say it is yours.', scene: 'bag', text: true, item: 'g:no' }),
  ];
  return [
    dialogue('Aya looks at Mika’s photos.', [['Aya', 'f', 's_dareno'], ['Mika', 'f', 's_mikano'], ['Aya', 'f', 's_tomodachino']]),
    ...shuffle<Card>([
      recallSound(pick(YOON, 1)[0]), recallLetter(pick(YOON, 1)[0]), typeSound(pick(['きって', 'がっこう', 'でんしゃ'], 1)[0], { item: 'k:っ' }),
      spell(pick(SW6, 1)[0], 'pic'), spell(pick(TSU, 1)[0], 'audio'), spell(pick(FAM, 1)[0], 'pic'), spell(pick(FAM, 1)[0], 'audio'),
      buildLine(pick(['s_mikano', 's_gakkouno'], 1)[0], NO, 'g:no'), meaningOf('s_dareno', NO, 'g:no'), meaningOf(pick(['s_9jihan', 's_gogo2ji'], 1)[0], JI, 'g:ji'),
    ]),
    sayIt({ id: 's_dareno', cue: 'You find an umbrella by the door. Ask whose it is.', scene: 'umbrella', text: true, item: 'g:no' }),
  ];
}

/** A question about a short text: shown to read, or played to hear. Only material from earlier chapters, so it may be graded. */
const INTRO: Record<string, 'f' | 'm'> = { r_aya: 'f', r_kato: 'm', r_sato: 'm', r_mika: 'f', r_menu: 'f', r_store: 'm', r_cups: 'f', r_diary: 'f', r_kenji: 'm', r_invite: 'f', r_room: 'f', r_weekend: 'm', r_note: 'f' };
function about(id: string, by: 'read' | 'hear', q: string, right: string, wrong: string[]): Card {
  return choose({ tag: by === 'read' ? 'read' : 'listen', cols: 1, prompt: by === 'read' ? `Read it. ${q}` : `Listen. ${q}`,
    pre: by === 'read' ? () => rl(id) : undefined, audio: by === 'hear' ? () => sayLine(id, INTRO[id]) : undefined,
    opts: [{ label: right, ok: true }, ...wrong.map((label) => ({ label }))], ok: `Correct. ${right}.`, no: `It was: ${right}. ${L[id].en}` });
}
const ROLE = { aya: ['A student', 'A teacher', 'A doctor'], kato: ['A Japanese teacher', 'A student', 'A doctor'], sato: ['A doctor', 'A teacher', 'A student'], mika: ['A Japanese student', 'A Japanese teacher', 'A doctor'] };
const AGE = { aya: ['25', '35', '52'], kato: ['47', '74', '40'], sato: ['52', '25', '42'], mika: ['26', '36', '16'] };
const job = (who: keyof typeof ROLE, by: 'read' | 'hear') => about(`r_${who}`, by, 'What do they do?', ROLE[who][0], ROLE[who].slice(1));
const age = (who: keyof typeof AGE, by: 'read' | 'hear') => about(`r_${who}`, by, 'How old are they?', AGE[who][0], AGE[who].slice(1));
const ALLW = [...SW6, ...TSU, ...FAM, ...GW, ...DW, ...PW, ...YW, ...NW, ...HW, ...MW];

function chapter7(n: number, base: string[]): Card[] {
  if (n === 0) return [
    practise(job('aya', 'read')), age('aya', 'read'),
    practise(job('kato', 'read')), age('kato', 'read'),
    practise(age('sato', 'read')), job('sato', 'read'),
    choose({ tag: 'read', cols: 1, prompt: 'Read all three. Who is the oldest?', pre: () => h('div', null, rl('r_aya'), rl('r_kato'), rl('r_sato')),
      opts: [{ label: 'Mr Sato', ok: true }, { label: 'Mr Katō' }, { label: 'Aya' }], ok: 'Correct. Mr Sato is 52.', no: 'Mr Sato is the oldest: ごじゅうに, 52.' }),
    meaningOf('r_sato', ['r_aya', 'r_kato', 'r_sato']),
  ];
  if (n === 1) return [
    dialogue('Mika reads her introduction to the class.', [['Mika', 'f', 'r_mika']]),
    practise(age('mika', 'hear')), job('mika', 'hear'),
    practise(job('kato', 'hear')), age('kato', 'hear'), age('sato', 'hear'), job('aya', 'hear'),
    ...pick(NUM, 2).map((id) => hearNumber(id)), meaningOf(pick(SAI, 1)[0], SAI, 'g:sai'),
  ];
  if (n === 2) return [
    dialogue('Mika’s card for the class wall.', [['Mika', 'f', 'r_mika']]),
    practise(buildLine('r_mika', ['r_aya', 'r_mika'])), buildLine('r_aya', ['r_aya', 'r_mika']),
    sayIt({ id: 'hajimemashite', cue: 'You stand up in front of the class. Start your introduction.', scene: 'meet', item: 'p:hajimemashite' }),
    sayIt({ id: 'r_mika', cue: 'Read Mika’s card aloud, at an easy pace.', scene: 'nametag', text: true }),
    sayIt({ id: 'yoroshiku', cue: 'Finish your introduction politely.', scene: 'meet', item: 'p:yoroshiku' }),
    ...pick([...'みかがくせい'], 2).map((k) => writeKana(k, 'free')),
  ];
  const plain = base.filter((k) => k.length === 1 && !'ゃゅょっ'.includes(k)), ks = pick(plain.length > 10 ? plain : [...'あいうえおかきくけこ'], 5);
  return [
    ...shuffle<Card>([
      whichPhrase('konbanwa', ALLP), whenPhrase('sumimasen', ALLP),
      recallLetter(ks[0]), recallSound(ks[1]), recallSound(pick(YOON, 1)[0]), writeKana(ks[2], 'free'), writeKana(ks[3], 'free'),
      ...pick(ALLW, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')), typeSound(pick(['がっこう', 'きって', 'ざっし'], 1)[0], { item: 'k:っ' }),
      buildLine(pick(WA, 1)[0], WA, 'g:wa'), meaningOf(pick(KA, 1)[0], KA, 'g:ka'), meaningOf(pick(NAN, 1)[0], NAN, 'g:nan'),
      hearNumber(pick(NUM, 1)[0], 'g:num'), meaningOf(pick(JI, 1)[0], JI, 'g:ji'), buildLine(pick(NO, 1)[0], NO, 'g:no'), age('sato', 'hear'),
    ]),
    sayIt({ id: 'r_mika', cue: 'Last one: read the introduction aloud.', scene: 'nametag', text: true }),
  ];
}

const KA1 = [...'アイウエオ'], KA2 = [...'カキクケコ'], KA3 = [...'サシスセソ'];
const CAFE = ['keeki', 'kokoa', 'kiwi'], CAFE2 = ['aisu', 'sukii', 'soosu', 'oishii'];
const KORE = ['s_kore_keeki', 's_sore_kokoa', 's_are_eki', 's_kore_nan', 's_kore_kaban', 's_are_dare'];
function chapter8(n: number, base: string[]): Card[] {
  if (n === 0) return [grammarNote('kata'), ...kanaLesson(KA1, [], base)];
  if (n === 1) return [...kanaLesson(KA2, KA1, base), meetKana('ー', 'Next'), writeKana('ー', 'trace'), ...wordSet(CAFE),
    practise(typeSound('ケーキ', { item: 'k:ー' })), typeSound('ココア'), typeSound('カー', { item: 'k:ー' }),
    ...shuffle([spell('keeki', 'pic'), spell('kokoa', 'audio'), spell('kiwi', 'pic')])];
  if (n === 2) return [
    grammarNote('kore', ['s_kore_keeki', 's_sore_kokoa', 's_are_eki']),
    practise(meaningOf('s_kore_nan', KORE, 'g:kore')), practise(buildLine('s_kore_keeki', KORE, 'g:kore')), practise(buildLine('s_are_eki', KORE, 'g:kore')),
    meaningOf('s_sore_kokoa', KORE, 'g:kore'), buildLine('s_kore_kaban', KORE, 'g:kore'), meaningOf('s_are_dare', KORE, 'g:kore'), buildLine('s_kore_nan', KORE, 'g:kore'),
    sayIt({ id: 's_kore_nan', cue: 'You pick up something odd from the café counter. Ask what it is.', scene: 'pointing', text: true, item: 'g:kore' }),
  ];
  if (n === 3) return [...kanaLesson(KA3, [...KA1, ...KA2], base), ...wordSet(CAFE2, CAFE),
    typeSound('スキー', { item: 'k:ー' }), ...shuffle([spell('aisu', 'pic'), spell('sukii', 'audio'), spell('soosu', 'pic'), spell('oishii', 'audio')])];
  return [
    dialogue('Mika and Aya at the café counter.', [['Mika', 'f', 's_kore_nan'], ['Aya', 'f', 's_sore_aisu'], ['Mika', 'f', 's_oishii']]),
    ...shuffle<Card>([
      recallSound(pick([...KA1, ...KA2, ...KA3], 1)[0]), recallLetter(pick(KA2, 1)[0]), recallLetter(pick(KA3, 1)[0]), writeKana(pick(KA1, 1)[0], 'free'), writeKana(pick(KA3, 1)[0], 'free'),
      spell(pick(CAFE, 1)[0], 'pic'), spell(pick(CAFE2, 1)[0], 'audio'), typeSound(pick(['ケーキ', 'スキー', 'ソース'], 1)[0], { item: 'k:ー' }),
      buildLine(pick(['s_kore_keeki', 's_sore_aisu'], 1)[0], [...KORE, 's_sore_aisu'], 'g:kore'), meaningOf('s_are_eki', KORE, 'g:kore'), meaningOf(pick(['s_dareno', 's_watashino'], 1)[0], NO, 'g:no'),
    ]),
    sayIt({ id: 's_oishii', cue: 'You taste the ice cream. Tell Aya it is delicious.', scene: 'yum', item: 'w:oishii' }),
  ];
}

const KA4 = [...'タチツテト'], KA5 = [...'ナニヌネノ'], KA6 = [...'ハヒフヘホ'], KA7 = [...'マミムメモ'];
const TW9 = ['tesuto', 'takushii', 'seetaa'], NW9 = ['nooto', 'nekutai', 'tenisu'], HW9 = ['koohii', 'haato', 'hiitaa'], MW9 = ['memo', 'hamu', 'hoomu'];
const KONO = ['s_kono_keeki', 's_sono_nooto', 's_ano_hito', 's_dono_seetaa', 's_kono_kasa', 's_ano_takushii'];
const rowStep = (row: string[], old: string[], ws: string[], oldW: string[], base: string[]) => [...kanaLesson(row, old, base), ...wordSet(ws, oldW),
  ...shuffle(ws.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
function chapter9(n: number, base: string[]): Card[] {
  const old = [...KA1, ...KA2, ...KA3];
  if (n === 0) return rowStep(KA4, old, TW9, CAFE, base);
  if (n === 1) return rowStep(KA5, [...old, ...KA4], NW9, TW9, base);
  if (n === 2) return [
    grammarNote('kono', ['s_kono_keeki', 's_ano_hito', 's_kono_kasa']),
    practise(meaningOf('s_dono_seetaa', KONO, 'g:kono')), practise(buildLine('s_kono_keeki', KONO, 'g:kono')), practise(buildLine('s_ano_hito', KONO, 'g:kono')),
    meaningOf('s_sono_nooto', KONO, 'g:kono'), buildLine('s_kono_kasa', KONO, 'g:kono'), meaningOf('s_ano_takushii', KONO, 'g:kono'), buildLine('s_dono_seetaa', KONO, 'g:kono'),
    choose({ tag: 'read', item: 'g:kono', cols: 1, prompt: 'Which one goes before a thing, as in “___ ノート”?', opts: [{ jp: 'その', ok: true }, { jp: 'それ' }], ok: 'Correct. その ノート: that notebook. それ stands alone.', no: 'It is その. これ, それ and あれ stand alone; この, その and あの go before a thing.' }),
    sayIt({ id: 's_sono_nooto2', cue: 'Aya asks which notebook you want. It is the one near her. Answer.', partner: { id: 's_dono_nooto', who: 'Aya' }, item: 'g:kono' }),
  ];
  if (n === 3) return rowStep(KA6, [...old, ...KA4, ...KA5], HW9, NW9, base);
  if (n === 4) return rowStep(KA7, [...KA4, ...KA5, ...KA6], MW9, HW9, base);
  const ks = [...KA4, ...KA5, ...KA6, ...KA7];
  return [
    dialogue('Mika and Aya in the stationery shop.', [['Aya', 'f', 's_dono_nooto'], ['Mika', 'f', 's_sono_nooto2']]),
    ...shuffle<Card>([
      recallSound(pick(ks, 1)[0]), recallSound(pick(ks, 1)[0]), recallLetter(pick(ks, 1)[0]), recallLetter(pick(['シ', 'ツ', 'ソ'], 1)[0]), writeKana(pick(ks, 1)[0], 'free'), writeKana(pick(ks, 1)[0], 'free'),
      spell(pick(TW9, 1)[0], 'pic'), spell(pick(NW9, 1)[0], 'audio'), spell(pick(HW9, 1)[0], 'pic'), spell(pick(MW9, 1)[0], 'audio'), typeSound(pick(['テスト', 'ノート', 'メモ', 'ハム'], 1)[0]),
      buildLine(pick(['s_kono_keeki', 's_ano_hito'], 1)[0], KONO, 'g:kono'), meaningOf('s_koohii_oishii', [...KONO, 's_koohii_oishii'], 'g:kono'), meaningOf(pick(['s_kore_nan', 's_are_eki'], 1)[0], KORE, 'g:kore'),
    ]),
    sayIt({ id: 's_dono_seetaa', cue: 'The shop has three sweaters. Ask which one Aya means.', scene: 'sweater', text: true, item: 'g:kono' }),
  ];
}

const KA8 = [...'ヤユヨラリルレロ'], KA9 = [...'ワヲン'];
const RW10 = ['kamera', 'hoteru', 'taoru'], WW10 = ['wain', 'raamen', 'resutoran', 'meron'];
const HYAKU = ['n_100', 'n_300', 'n_600', 'n_800', 'n_450'], SEN = ['n_1000', 'n_3000', 'n_8000', 'n_10000', 'n_1500'];
const IKURA = ['s_ikura', 's_500en', 's_kamera_ikura', 's_3000en', 's_raamen_800', 's_wain_ikura', 's_1500en'];
function chapter10(n: number, base: string[]): Card[] {
  if (n === 0) return rowStep(KA8, [...KA5, ...KA6, ...KA7], RW10, MW9, base);
  if (n === 1) return [...kanaLesson(KA9.filter((k) => k !== 'ヲ'), KA8, base), meetKana('ヲ', 'Next'), practise(recallSound('ヲ')), ...wordSet(WW10, RW10),
    ...shuffle(WW10.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
  if (n === 2) return [grammarNote('hyaku', ['n_100', 'n_300', 'n_800']), ...HYAKU.slice(0, 3).map((id) => practise(hearNumber(id, 'g:hyaku'))), ...shuffle(HYAKU).map((id) => hearNumber(id, 'g:hyaku'))];
  if (n === 3) return [grammarNote('sen', ['n_1000', 'n_3000', 'n_10000']), ...SEN.slice(0, 3).map((id) => practise(hearNumber(id, 'g:sen'))), ...shuffle(SEN).map((id) => hearNumber(id, 'g:sen')), hearNumber(pick(HYAKU, 1)[0], 'g:hyaku')];
  if (n === 4) return [
    grammarNote('ikura', ['s_ikura', 's_500en', 's_kamera_ikura']), ...wordSet(['takai']),
    practise(meaningOf('s_3000en', IKURA, 'g:ikura')), practise(buildLine('s_ikura', IKURA, 'g:ikura')), practise(hearNumber('s_raamen_800', 'g:ikura')),
    meaningOf('s_wain_ikura', IKURA, 'g:ikura'), buildLine('s_kamera_ikura', IKURA, 'g:ikura'), hearNumber('s_1500en', 'g:ikura'), hearNumber('s_500en', 'g:ikura'),
    sayIt({ id: 's_kamera_ikura', cue: 'You like the look of a camera. Ask the shop assistant how much it is.', scene: 'camera', text: true, item: 'g:ikura' }),
    sayIt({ id: 's_takai', cue: 'The price is far too high. Say so.', scene: 'pricey', item: 'w:takai' }),
  ];
  return [
    dialogue('Mika at the camera shop till.', [['Mika', 'f', 's_kamera_ikura'], ['Shop assistant', 'm', 's_3000en'], ['Mika', 'f', 's_takai']]),
    ...shuffle<Card>([
      recallSound(pick(KA8, 1)[0]), recallLetter(pick([...KA8, 'ン'], 1)[0]), recallLetter(pick(['ソ', 'ン'], 1)[0]), writeKana(pick(KA8, 1)[0], 'free'), writeKana('ン', 'free'),
      spell(pick(RW10, 1)[0], 'pic'), spell(pick(WW10, 1)[0], 'audio'), typeSound(pick(['ラーメン', 'メロン', 'ワイン'], 1)[0]),
      hearNumber(pick(HYAKU, 1)[0], 'g:hyaku'), hearNumber(pick(SEN, 1)[0], 'g:sen'), hearNumber(pick(['s_500en', 's_3000en', 's_raamen_800', 's_1500en'], 1)[0], 'g:ikura'),
      buildLine('s_wain_ikura', IKURA, 'g:ikura'), meaningOf(pick(['s_kono_keeki', 's_ano_hito'], 1)[0], KONO, 'g:kono'),
    ]),
    sayIt({ id: 's_ikura', cue: 'Last one: hold up a towel at the till and ask how much it is.', scene: 'towel', text: true, item: 'g:ikura' }),
  ];
}

const GW11 = ['geemu', 'gamu', 'chiizu'], DW11 = ['dezaato', 'terebi', 'basu', 'doa'], PW11 = ['pen', 'pan', 'depaato', 'piano'];
const KOKO = ['s_toire_doko', 's_asoko', 's_koko_depaato', 's_basu_soko', 's_pan_doko', 's_koko'], KUDA = ['s_kore_kudasai', 's_koohii_kudasai', 's_pen_onegai', 's_jaa_kudasai'];
const SHOP = ['irasshaimase', 's_douzo', 'sumimasen', 'arigato'];
function chapter11(n: number, base: string[]): Card[] {
  if (n === 0) return [...kanaLesson([...'ガギグゲゴ'], KA2, base), ...kanaLesson([...'ザジズゼゾ'], KA3, base), ...wordSet(GW11, WW10),
    ...shuffle(GW11.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
  if (n === 1) return [...kanaLesson([...'ダヂヅデド'], KA4, base), ...kanaLesson([...'バビブベボ'], KA6, base), ...wordSet(DW11, GW11),
    ...shuffle(DW11.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
  if (n === 2) return rowStep([...'パピプペポ'], [...'バビブベボ'], PW11, DW11, base);
  if (n === 3) return [
    ...wordSet(['toire'], ['depaato', 'basu']),
    grammarNote('koko', ['s_toire_doko', 's_asoko', 's_koko_depaato']),
    practise(meaningOf('s_basu_soko', KOKO, 'g:koko')), practise(buildLine('s_toire_doko', KOKO, 'g:koko')), practise(meaningOf('s_koko', KOKO, 'g:koko')),
    meaningOf('s_pan_doko', KOKO, 'g:koko'), buildLine('s_koko_depaato', KOKO, 'g:koko'), meaningOf('s_asoko', KOKO, 'g:koko'), buildLine('s_pan_doko', KOKO, 'g:koko'),
    spell('toire', 'pic'),
    sayIt({ id: 's_toire_doko', cue: 'You are in a department store and need the restroom. Ask a member of staff.', scene: 'toilet', text: true, item: 'g:koko' }),
  ];
  if (n === 4) return [
    hear('irasshaimase'), hear('s_douzo'),
    grammarNote('kudasai', ['s_kore_kudasai', 's_koohii_kudasai', 's_pen_onegai']),
    practise(whenPhrase('irasshaimase', SHOP)), practise(whenPhrase('s_douzo', SHOP)), practise(buildLine('s_kore_kudasai', KUDA, 'g:kudasai')), practise(meaningOf('s_jaa_kudasai', KUDA, 'g:kudasai')),
    whichPhrase('irasshaimase', SHOP), whichPhrase('s_douzo', SHOP), buildLine('s_koohii_kudasai', KUDA, 'g:kudasai'), meaningOf('s_pen_onegai', KUDA, 'g:kudasai'), buildLine('s_jaa_kudasai', KUDA, 'g:kudasai'),
    sayIt({ id: 's_koohii_kudasai', cue: 'You are at a café counter. Order a coffee.', partner: { id: 'irasshaimase', who: 'Café staff' }, item: 'g:kudasai' }),
  ];
  const ks = [...'ガギグゲゴザジズゼゾダデドバビブベボパピプペポ'];
  return [
    dialogue('Mika at the bakery in the department store.', [['Shop assistant', 'm', 'irasshaimase'], ['Mika', 'f', 's_jaa_kudasai'], ['Shop assistant', 'm', 's_douzo']]),
    ...shuffle<Card>([
      recallSound(pick(ks, 1)[0]), recallSound(pick(ks, 1)[0]), recallLetter(pick(ks, 1)[0]), writeKana(pick(ks, 1)[0], 'free'), writeKana(pick([...'パピプペポ'], 1)[0], 'free'),
      spell(pick(GW11, 1)[0], 'pic'), spell(pick(DW11, 1)[0], 'audio'), spell(pick(PW11, 1)[0], 'pic'), typeSound(pick(['デパート', 'テレビ', 'ピアノ'], 1)[0]),
      buildLine(pick(['s_toire_doko', 's_pan_doko'], 1)[0], KOKO, 'g:koko'), meaningOf('s_asoko', KOKO, 'g:koko'), buildLine(pick(['s_kore_kudasai', 's_koohii_kudasai'], 1)[0], KUDA, 'g:kudasai'),
      whichPhrase('irasshaimase', SHOP), hearNumber(pick(['s_500en', 's_raamen_800', 's_1500en'], 1)[0], 'g:ikura'),
    ]),
    sayIt({ id: 's_jaa_kudasai', cue: 'You have decided on the bread. Tell the shop assistant you will take it.', scene: 'bread', text: true, item: 'g:kudasai' }),
  ];
}

const KYOON = ['シャ', 'シュ', 'ショ', 'チャ', 'チュ', 'チョ', 'ジャ', 'ジュ', 'ニュ'];
const SW12 = ['shatsu', 'juusu', 'menyuu', 'chokoreeto'], TW12 = ['beddo', 'kappu', 'kukkii', 'sakkaa'];
const MO = ['s_watashi_mo', 's_kore_mo', 's_juusu_mo', 's_aya_mo'], JANAI = ['s_janai', 's_gaku_janai', 's_koohii_janai'], NE = ['s_oishii_ne', 's_takai_yo', 's_sou_desu_ne', 's_menyuu_yo'];
function chapter12(n: number, base: string[]): Card[] {
  if (n === 0) return [meetKana('ャ', 'Next'), meetKana('ュ', 'Next'), meetKana('ョ', 'Next'), ...comboLesson(KYOON), ...wordSet(SW12, PW11),
    typeSound('シャツ'), ...shuffle(SW12.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
  if (n === 1) return [meetKana('ッ'), writeKana('ッ', 'trace'), ...wordSet(TW12, SW12),
    practise(typeSound('ベッド', { item: 'k:ッ' })), typeSound('カップ', { item: 'k:ッ' }), typeSound('サッカー', { item: 'k:ッ' }), ...shuffle(TW12.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')))];
  if (n === 2) return [
    grammarNote('mo', ['s_watashi_mo', 's_kore_mo', 's_juusu_mo']),
    practise(meaningOf('s_aya_mo', MO, 'g:mo')), practise(buildLine('s_watashi_mo', MO, 'g:mo')), practise(buildLine('s_kore_mo', MO, 'g:mo')),
    meaningOf('s_juusu_mo', MO, 'g:mo'), buildLine('s_juusu_mo', MO, 'g:mo'), meaningOf('s_watashi_mo', MO, 'g:mo'), buildLine('s_aya_mo', MO, 'g:mo'),
    sayIt({ id: 's_watashi_mo', cue: 'A football player says she is a student. You are one too. Say so.', partner: { id: 's_gaku_ka', who: 'Football player' }, item: 'g:mo' }),
  ];
  if (n === 3) return [
    grammarNote('janai', ['s_janai', 's_gaku_janai', 's_koohii_janai']),
    practise(meaningOf('s_gaku_janai', JANAI, 'g:janai')), practise(buildLine('s_janai', JANAI, 'g:janai')), practise(meaningOf('s_koohii_janai', JANAI, 'g:janai')),
    buildLine('s_koohii_janai', JANAI, 'g:janai'), meaningOf('s_janai', JANAI, 'g:janai'), buildLine('s_gaku_janai', JANAI, 'g:janai'),
    choose({ tag: 'read', item: 'g:janai', cols: 1, prompt: 'Someone asks: せんせいですか? You are not a teacher. Which answer?', opts: [{ jp: 'いいえ、せんせいじゃないです', ok: true }, { jp: 'はい、せんせいです' }, { jp: 'いいえ、せんせいです' }], ok: 'Correct. いいえ, then the negative.', no: 'いいえ、せんせいじゃないです: no, then じゃないです in place of です.' }),
    sayIt({ id: 's_janai', cue: 'Someone hands you a cup that is not yours. Say so politely.', scene: 'notmine', text: true, item: 'g:janai' }),
  ];
  if (n === 4) return [
    grammarNote('ne', ['s_oishii_ne', 's_takai_yo', 's_sou_desu_ne']),
    practise(meaningOf('s_menyuu_yo', NE, 'g:ne')), practise(buildLine('s_oishii_ne', NE, 'g:ne')), practise(buildLine('s_takai_yo', NE, 'g:ne')),
    meaningOf('s_sou_desu_ne', NE, 'g:ne'), buildLine('s_menyuu_yo', NE, 'g:ne'), meaningOf('s_oishii_ne', NE, 'g:ne'),
    choose({ tag: 'read', item: 'g:ne', cols: 1, prompt: 'You and a friend both taste the cake. You want them to agree it is good. Which do you say?', opts: [{ jp: 'おいしいですね', ok: true }, { jp: 'おいしいですよ' }], ok: 'Correct. ね asks the other person to agree.', no: 'おいしいですね: ね asks for agreement. よ tells someone something new.' }),
    sayIt({ id: 's_sou_desu_ne', cue: 'Your friend says the ramen is good. Agree with her.', partner: { id: 's_oishii_ne', who: 'Aya' }, item: 'g:ne' }),
  ];
  return [
    dialogue('At the picnic.', [['Aya', 'f', 's_oishii_ne'], ['Mika', 'f', 's_sou_desu_ne'], ['Student', 'm', 's_aya_mo']]),
    ...shuffle<Card>([
      recallSound(pick(KYOON, 1)[0]), recallLetter(pick(KYOON, 1)[0]), typeSound(pick(['ベッド', 'カップ', 'クッキー'], 1)[0], { item: 'k:ッ' }), writeKana('ッ', 'free'),
      spell(pick(SW12, 1)[0], 'pic'), spell(pick(TW12, 1)[0], 'audio'), spell(pick(TW12, 1)[0], 'pic'),
      buildLine(pick(['s_watashi_mo', 's_kore_mo'], 1)[0], MO, 'g:mo'), meaningOf(pick(JANAI, 1)[0], JANAI, 'g:janai'), buildLine('s_janai', JANAI, 'g:janai'),
      meaningOf(pick(['s_takai_yo', 's_menyuu_yo'], 1)[0], NE, 'g:ne'), buildLine(pick(['s_toire_doko', 's_pan_doko'], 1)[0], KOKO, 'g:koko'),
    ]),
    sayIt({ id: 's_gaku_janai', cue: 'Someone asks if you are a student. You are not. Answer.', partner: { id: 's_gaku_ka', who: 'Student' }, item: 'g:janai' }),
  ];
}

function chapter13(n: number, base: string[]): Card[] {
  const q = (id: string, by: 'read' | 'hear', question: string, right: string, wrong: string[]) => about(id, by, question, right, wrong);
  if (n === 0) return [
    practise(q('r_menu', 'read', 'How much is the cake?', '500 yen', ['300 yen', '250 yen'])), q('r_menu', 'read', 'What costs 300 yen?', 'Coffee', ['Cake', 'Juice']),
    q('r_menu', 'read', 'How much is the juice?', '250 yen', ['500 yen', '350 yen']),
    practise(q('r_store', 'read', 'Where is the bread?', 'Over there', ['Here', 'Near you'])), q('r_store', 'read', 'Where is the restroom?', 'Here', ['Over there', 'Near you']),
    q('r_store', 'read', 'What is in the same place as the bread?', 'The cheese', ['The restroom', 'The coffee']),
    practise(q('r_cups', 'read', 'Whose cup is this one?', 'Aya’s', ['Mika’s', 'Mr Katō’s'])), q('r_cups', 'read', 'Which cup is Mika’s?', 'The one near you', ['This one', 'The one over there']),
  ];
  if (n === 1) return [
    practise(q('r_menu', 'hear', 'How much is the coffee?', '300 yen', ['500 yen', '250 yen'])), q('r_menu', 'hear', 'How much is the cake?', '500 yen', ['300 yen', '800 yen']),
    practise(q('r_store', 'hear', 'Where is the cheese?', 'Over there', ['Here', 'Near you'])), q('r_store', 'hear', 'What is here?', 'The restroom', ['The bread', 'The cheese']),
    q('r_cups', 'hear', 'Is this Mika’s cup?', 'No, it is Aya’s', ['Yes', 'No, it is Mr Katō’s']),
    ...pick([...HYAKU, ...SEN], 3).map((id) => hearNumber(id)), hearNumber(pick(['s_500en', 's_3000en', 's_1500en', 's_raamen_800'], 1)[0], 'g:ikura'),
  ];
  if (n === 2) return [
    dialogue('Mika orders at the café.', [['Staff', 'm', 'irasshaimase'], ['Mika', 'f', 's_koohii_kudasai'], ['Mika', 'f', 's_ikura'], ['Staff', 'm', 's_500en'], ['Staff', 'm', 's_douzo']]),
    practise(buildLine('s_koohii_kudasai', KUDA, 'g:kudasai')), buildLine('s_kore_mo', MO, 'g:mo'), buildLine('s_ikura', IKURA, 'g:ikura'),
    sayIt({ id: 's_koohii_kudasai', cue: 'The staff greet you. Order a coffee.', partner: { id: 'irasshaimase', who: 'Staff' }, item: 'g:kudasai' }),
    sayIt({ id: 's_kore_mo', cue: 'You see a cake you like. Ask for it too.', scene: 'cake', text: true, item: 'g:mo' }),
    sayIt({ id: 's_ikura', cue: 'Ask how much it all is.', scene: 'till', text: true, item: 'g:ikura' }),
    sayIt({ id: 'arigato', cue: 'They hand you your change. Thank them.', scene: 'handover', item: 'p:arigato' }),
  ];
  const ks = [...KA1, ...KA2, ...KA3, ...KA4, ...KA5, ...KA6, ...KA7, ...KA8, ...KA9.filter((k) => k !== 'ヲ')];
  return [
    ...shuffle<Card>([
      recallSound(pick(ks, 1)[0]), recallSound(pick(ks, 1)[0]), recallLetter(pick(ks, 1)[0]), recallLetter(pick(['シ', 'ツ', 'ソ', 'ン'], 1)[0]), recallSound(pick(KYOON, 1)[0]),
      writeKana(pick(ks, 1)[0], 'free'), writeKana(pick(ks, 1)[0], 'free'),
      ...pick([...CAFE, ...CAFE2.filter((x) => x !== 'oishii'), ...TW9, ...NW9, ...HW9, ...MW9, ...RW10, ...WW10, ...GW11, ...DW11, ...PW11, ...SW12, ...TW12], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KORE, 1)[0], KORE, 'g:kore'), meaningOf(pick(KONO, 1)[0], KONO, 'g:kono'), hearNumber(pick(IKURA.filter((x) => x !== 's_ikura' && x !== 's_kamera_ikura' && x !== 's_wain_ikura'), 1)[0], 'g:ikura'),
      buildLine(pick(KOKO, 1)[0], KOKO, 'g:koko'), meaningOf(pick(KUDA, 1)[0], KUDA, 'g:kudasai'), buildLine(pick(MO, 1)[0], MO, 'g:mo'), meaningOf(pick(JANAI, 1)[0], JANAI, 'g:janai'), meaningOf(pick(NE, 1)[0], NE, 'g:ne'),
    ]),
    sayIt({ id: 's_toire_doko', cue: 'Last one: ask where the restroom is.', scene: 'toiletsign', text: true, item: 'g:koko' }),
  ];
}

const V1 = ['tabemasu', 'nomimasu', 'mimasu', 'yomimasu'], V2 = ['kikimasu', 'hanashimasu', 'benkyou', 'shimasu'];
const WO = ['s_sushi_tabe', 's_ocha_nomi', 's_terebi_mi', 's_hon_yomi', 's_koohii_nomi', 's_pan_tabe'], WO2 = ['s_ongaku_kiki', 's_nihongo_hanashi', 's_nihongo_benkyou', 's_tenisu_shi', 's_nani_shi'];
const J1 = [...'一二三四五'];
function chapter14(n: number, base: string[]): Card[] {
  if (n === 0) return [grammarNote('masu'), ...wordSet(V1), ...wordSet(['hon', 'ocha'], V1), ...shuffle([spell('hon', 'pic'), spell('ocha', 'audio'), spell('tabemasu', 'pic'), spell('nomimasu', 'audio')])];
  if (n === 1) return [
    grammarNote('o', ['s_sushi_tabe', 's_ocha_nomi', 's_hon_yomi']),
    practise(meaningOf('s_terebi_mi', WO, 'g:o')), practise(buildLine('s_sushi_tabe', WO, 'g:o')), practise(buildLine('s_hon_yomi', WO, 'g:o')),
    meaningOf('s_koohii_nomi', WO, 'g:o'), buildLine('s_ocha_nomi', WO, 'g:o'), meaningOf('s_pan_tabe', WO, 'g:o'), buildLine('s_terebi_mi', WO, 'g:o'),
    spell('mimasu', 'audio'), spell('yomimasu', 'pic'),
    sayIt({ id: 's_pan_tabe', cue: 'Tell Mr Katō what you eat for breakfast: bread.', scene: 'bread', text: true, item: 'g:o' }),
  ];
  if (n === 2) return [...kanaLesson(J1, [], base), ...J1.slice(0, 3).map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet([...V2, 'ongaku'], V1),
    practise(meaningOf('s_ongaku_kiki', WO2, 'g:o')), practise(buildLine('s_nihongo_benkyou', WO2, 'g:o')),
    meaningOf('s_nihongo_hanashi', WO2, 'g:o'), buildLine('s_tenisu_shi', WO2, 'g:o'), meaningOf('s_nani_shi', WO2, 'g:o'), buildLine('s_ongaku_kiki', WO2, 'g:o'),
    ...shuffle([spell('kikimasu', 'audio'), spell('ongaku', 'pic'), spell('shimasu', 'audio')]),
    sayIt({ id: 's_nihongo_benkyou', cue: 'Someone asks what you do in the evenings. Say you study Japanese.', partner: { id: 's_nani_shi', who: 'Aya' }, item: 'g:o' }),
  ];
  return [
    dialogue('Mika reads her diary to Aya.', [['Aya', 'm', 's_nani_shi'], ['Mika', 'f', 's_pan_tabe'], ['Mika', 'f', 's_ocha_nomi'], ['Mika', 'f', 's_ongaku_kiki']]),
    ...shuffle<Card>([
      recallSound(pick(J1, 1)[0]), recallLetter(pick(J1, 1)[0]), writeKana(pick(J1, 1)[0], 'free'), writeKana(pick(['四', '五'], 1)[0], 'free'),
      spell(pick(V1, 1)[0], 'pic'), spell(pick(V2.filter((v) => v !== 'benkyou'), 1)[0], 'audio'), spell(pick(['hon', 'ocha', 'ongaku'], 1)[0], 'pic'),
      buildLine(pick(WO, 1)[0], WO, 'g:o'), meaningOf(pick(WO, 1)[0], WO, 'g:o'), buildLine(pick(WO2, 1)[0], WO2, 'g:o'), meaningOf(pick(WO2, 1)[0], WO2, 'g:o'),
      meaningOf(pick(MO, 1)[0], MO, 'g:mo'),
    ]),
    sayIt({ id: 's_tenisu_shi', cue: 'Last one: say you play tennis.', scene: 'tennis', text: true, item: 'g:o' }),
  ];
}

const GO = ['ikimasu', 'kaerimasu', 'kimasu'], PLACE = ['uchi', 'toshokan', 'nihon'], WHEN = ['mainichi', 'ashita', 'konban', 'shuumatsu'];
const NI = ['s_gakkou_iki', 's_uchi_kaeri', 's_toshokan_iki', 's_nihon_ki', 's_depaato_iki', 's_doko_iki'], TOKI = ['s_ashita_gakkou', 's_mainichi_koohii', 's_konban_terebi', 's_shuumatsu_toshokan'];
const J2 = [...'六七八九十'];
function chapter15(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(GO, V1), ...wordSet(PLACE, GO), ...shuffle([spell('uchi', 'pic'), spell('toshokan', 'audio'), spell('nihon', 'pic'), spell('ikimasu', 'audio'), spell('kimasu', 'pic')])];
  if (n === 1) return [
    grammarNote('ni', ['s_gakkou_iki', 's_uchi_kaeri', 's_doko_iki']),
    practise(meaningOf('s_toshokan_iki', NI, 'g:ni')), practise(buildLine('s_gakkou_iki', NI, 'g:ni')), practise(buildLine('s_uchi_kaeri', NI, 'g:ni')),
    meaningOf('s_nihon_ki', NI, 'g:ni'), buildLine('s_depaato_iki', NI, 'g:ni'), meaningOf('s_doko_iki', NI, 'g:ni'), buildLine('s_toshokan_iki', NI, 'g:ni'),
    choose({ tag: 'read', item: 'g:ni', cols: 1, prompt: 'Which one means “I go to the library”?', opts: [{ jp: 'としょかんに いきます', ok: true }, { jp: 'としょかんを いきます' }, { jp: 'としょかんは いきます' }], ok: 'Correct. に marks where you go.', no: 'としょかんに いきます: に marks the place you go to. を is for the thing you eat, read or watch.' }),
    sayIt({ id: 's_toshokan_iki', cue: 'Aya asks where you are going. Say: to the library.', partner: { id: 's_doko_iki', who: 'Aya' }, item: 'g:ni' }),
  ];
  if (n === 2) return [...kanaLesson(J2, J1, base), ...J2.slice(0, 3).map((k) => practise(recallLetter(k)))];
  if (n === 3) return [
    grammarNote('toki', ['s_ashita_gakkou', 's_mainichi_koohii']), ...wordSet(WHEN, PLACE),
    practise(meaningOf('s_konban_terebi', TOKI, 'g:toki')), practise(buildLine('s_ashita_gakkou', TOKI, 'g:toki')),
    meaningOf('s_shuumatsu_toshokan', TOKI, 'g:toki'), buildLine('s_mainichi_koohii', TOKI, 'g:toki'), meaningOf('s_ashita_gakkou', TOKI, 'g:toki'), buildLine('s_konban_terebi', TOKI, 'g:toki'),
    ...shuffle([spell('ashita', 'audio'), spell('konban', 'pic'), spell('mainichi', 'audio')]),
    sayIt({ id: 's_ashita_gakkou', cue: 'Say you are going to school tomorrow.', scene: 'school', text: true, item: 'g:toki' }),
  ];
  return [
    dialogue('Aya asks about Mika’s week.', [['Aya', 'm', 's_doko_iki'], ['Mika', 'f', 's_shuumatsu_toshokan'], ['Mika', 'f', 's_konban_terebi']]),
    ...shuffle<Card>([
      recallSound(pick(J2, 1)[0]), recallLetter(pick([...J1, ...J2], 1)[0]), writeKana(pick(J2, 1)[0], 'free'), writeKana(pick(J2, 1)[0], 'free'),
      spell(pick(GO, 1)[0], 'audio'), spell(pick(PLACE, 1)[0], 'pic'), spell(pick(WHEN, 1)[0], 'audio'),
      buildLine(pick(NI, 1)[0], NI, 'g:ni'), meaningOf(pick(NI, 1)[0], NI, 'g:ni'), buildLine(pick(TOKI, 1)[0], TOKI, 'g:toki'), meaningOf(pick(TOKI, 1)[0], TOKI, 'g:toki'),
      buildLine(pick(WO, 1)[0], WO, 'g:o'),
    ]),
    sayIt({ id: 's_uchi_kaeri', cue: 'Last one: it is late. Say you are going home.', scene: 'home', text: true, item: 'g:ni' }),
  ];
}

const DE = ['s_toshokan_de', 's_uchi_de', 's_gakkou_de', 's_resutoran_de', 's_doko_de'], NIT = ['s_7ji_oki', 's_12ji_ne', 's_nanji_oki', 's_9ji_iki'];
const DAY = ['s_asagohan', 's_bangohan_uchi', 's_day_full'], J3 = [...'百千万円時'];
function chapter16(n: number, base: string[]): Card[] {
  if (n === 0) return [
    grammarNote('de', ['s_toshokan_de', 's_uchi_de', 's_doko_de']),
    practise(meaningOf('s_gakkou_de', DE, 'g:de')), practise(buildLine('s_toshokan_de', DE, 'g:de')), practise(buildLine('s_uchi_de', DE, 'g:de')),
    meaningOf('s_resutoran_de', DE, 'g:de'), buildLine('s_gakkou_de', DE, 'g:de'), meaningOf('s_doko_de', DE, 'g:de'), buildLine('s_resutoran_de', DE, 'g:de'),
    choose({ tag: 'read', item: 'g:de', cols: 1, prompt: 'Which one means “I read at the library”?', opts: [{ jp: 'としょかんで よみます', ok: true }, { jp: 'としょかんに よみます' }], ok: 'Correct. で marks where something happens.', no: 'としょかんで よみます. に is for where you go to; で is where something happens.' }),
    sayIt({ id: 's_uchi_de', cue: 'Your mother asks where you watch TV. Say: at home.', scene: 'watch', text: true, item: 'g:de' }),
  ];
  if (n === 1) return [...wordSet(['okimasu', 'nemasu'], GO), grammarNote('nitime', ['s_7ji_oki', 's_12ji_ne', 's_nanji_oki']),
    practise(meaningOf('s_9ji_iki', NIT, 'g:nitime')), practise(buildLine('s_7ji_oki', NIT, 'g:nitime')), practise(hearNumber('s_12ji_ne', 'g:nitime')),
    buildLine('s_12ji_ne', NIT, 'g:nitime'), meaningOf('s_nanji_oki', NIT, 'g:nitime'), hearNumber('s_7ji_oki', 'g:nitime'), buildLine('s_9ji_iki', NIT, 'g:nitime'),
    spell('okimasu', 'pic'), spell('nemasu', 'audio'),
    sayIt({ id: 's_7ji_oki', cue: 'Your mother asks what time you get up. Say: at seven.', partner: { id: 's_nanji_oki', who: 'Mother' }, item: 'g:nitime' }),
  ];
  if (n === 2) return [...kanaLesson(J3, [...J1, ...J2], base), ...J3.slice(0, 3).map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['asagohan', 'bangohan'], ['okimasu', 'nemasu']),
    practise(meaningOf('s_asagohan', [...DAY, ...DE], 'g:o')), practise(buildLine('s_bangohan_uchi', [...DAY, ...DE], 'g:de')),
    buildLine('s_day_full', [...DAY, ...NIT], 'g:nitime'), meaningOf('s_bangohan_uchi', [...DAY, ...DE], 'g:de'), buildLine('s_asagohan', [...DAY, ...WO], 'g:o'),
    spell('asagohan', 'pic'), spell('bangohan', 'audio'),
    sayIt({ id: 's_day_full', cue: 'Tell your mother your daily routine: you get up at seven every day.', scene: 'getup', text: true, item: 'g:nitime' }),
  ];
  return [
    dialogue('Mika on the phone to her mother.', [['Mother', 'm', 's_nanji_oki'], ['Mika', 'f', 's_day_full'], ['Mother', 'm', 's_doko_de'], ['Mika', 'f', 's_asagohan']]),
    ...shuffle<Card>([
      recallSound(pick(J3, 1)[0]), recallLetter(pick([...J2, ...J3], 1)[0]), writeKana(pick(J3, 1)[0], 'free'), writeKana(pick(['円', '千', '百'], 1)[0], 'free'),
      spell(pick(['okimasu', 'nemasu', 'asagohan', 'bangohan'], 1)[0], 'pic'), spell(pick([...GO, ...PLACE], 1)[0], 'audio'),
      buildLine(pick(DE, 1)[0], DE, 'g:de'), meaningOf(pick(DE, 1)[0], DE, 'g:de'), buildLine(pick(NIT, 1)[0], NIT, 'g:nitime'), hearNumber(pick(['s_7ji_oki', 's_12ji_ne'], 1)[0], 'g:nitime'),
      meaningOf(pick(NI, 1)[0], NI, 'g:ni'), buildLine(pick(TOKI, 1)[0], TOKI, 'g:toki'),
    ]),
    sayIt({ id: 's_bangohan_uchi', cue: 'Last one: say you eat dinner at home.', scene: 'dinner', text: true, item: 'g:de' }),
  ];
}

const NEG = ['s_niku_tabemasen', 's_koohii_nomimasen', 's_terebi_mimasen', 's_ashita_ikimasen', 's_koohii_nomimasu_ka', 's_hai_nomimasu', 's_iie_nomimasen'];
const OFTEN = ['yoku', 'tokidoki', 'amari', 'zenzen'], HOW = ['s_yoku_tenisu', 's_tokidoki_ocha', 's_amari_terebi', 's_zenzen_sake'];
function chapter17(n: number, base: string[]): Card[] {
  if (n === 0) return [
    grammarNote('masen', ['s_niku_tabemasen', 's_koohii_nomimasu_ka', 's_iie_nomimasen']),
    practise(meaningOf('s_terebi_mimasen', NEG, 'g:masen')), practise(buildLine('s_niku_tabemasen', NEG, 'g:masen')), practise(buildLine('s_koohii_nomimasen', NEG, 'g:masen')),
    meaningOf('s_ashita_ikimasen', NEG, 'g:masen'), buildLine('s_terebi_mimasen', NEG, 'g:masen'), meaningOf('s_koohii_nomimasen', NEG, 'g:masen'), buildLine('s_ashita_ikimasen', NEG, 'g:masen'),
    choose({ tag: 'read', item: 'g:masen', cols: 1, prompt: 'Aya asks: おちゃを のみますか? You do. Which answer?', opts: [{ jp: 'はい、のみます', ok: true }, { jp: 'はい、のみません' }, { jp: 'いいえ、のみます' }], ok: 'Correct. はい, then the verb.', no: 'はい、のみます: yes, then repeat the verb. いいえ goes with ません.' }),
    sayIt({ id: 's_iie_nomimasen', cue: 'Aya asks if you drink coffee. You don’t. Answer.', partner: { id: 's_koohii_nomimasu_ka', who: 'Aya' }, item: 'g:masen' }),
  ];
  if (n === 1) return [grammarNote('yoku', ['s_yoku_tenisu', 's_tokidoki_ocha', 's_amari_terebi']), ...wordSet(OFTEN, ['mainichi', 'ashita']),
    practise(meaningOf('s_zenzen_sake', HOW, 'g:yoku')), practise(buildLine('s_yoku_tenisu', HOW, 'g:yoku')),
    meaningOf('s_tokidoki_ocha', HOW, 'g:yoku'), buildLine('s_amari_terebi', HOW, 'g:yoku'), meaningOf('s_yoku_tenisu', HOW, 'g:yoku'), buildLine('s_zenzen_sake', HOW, 'g:yoku'),
    choose({ tag: 'read', item: 'g:yoku', cols: 1, prompt: 'Which one is right?', opts: [{ jp: 'あまり みません', ok: true }, { jp: 'あまり みます' }], ok: 'Correct. あまり goes with ません.', no: 'あまり and ぜんぜん go only with ません: あまり みません.' }),
    ...shuffle([spell('yoku', 'audio'), spell('tokidoki', 'pic'), spell('zenzen', 'audio')]),
    sayIt({ id: 's_amari_terebi', cue: 'Aya asks if you watch TV. Say: not much.', scene: 'notmuch', text: true, item: 'g:yoku' }),
  ];
  return [
    dialogue('Aya’s survey.', [['Aya', 'm', 's_koohii_nomimasu_ka'], ['Mika', 'f', 's_iie_nomimasen'], ['Mika', 'f', 's_tokidoki_ocha']]),
    ...shuffle<Card>([
      buildLine(pick(NEG.slice(0, 4), 1)[0], NEG, 'g:masen'), meaningOf(pick(NEG, 1)[0], NEG, 'g:masen'), buildLine(pick(HOW, 1)[0], HOW, 'g:yoku'), meaningOf(pick(HOW, 1)[0], HOW, 'g:yoku'),
      spell(pick(OFTEN, 1)[0], 'pic'), spell(pick(OFTEN, 1)[0], 'audio'), meaningOf(pick(DE, 1)[0], DE, 'g:de'), buildLine(pick(NIT, 1)[0], NIT, 'g:nitime'),
      recallSound(pick([...J1, ...J2, ...J3], 1)[0]), recallLetter(pick([...J1, ...J2, ...J3], 1)[0]),
    ]),
    sayIt({ id: 's_yoku_tenisu', cue: 'Last one: say you often play tennis.', scene: 'tennis', text: true, item: 'g:yoku' }),
  ];
}
const INV = ['s_tenisu_shimasenka', 's_eiga_mimasenka', 's_iidesune', 's_chotto'], LETS = ['s_ikimashou', 's_tabemashou', 's_soushimashou', 's_nanji_ikimashou'];
function chapter18(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['isshoni', 'eiga'], OFTEN), grammarNote('masenka', ['s_eiga_mimasenka', 's_iidesune', 's_chotto']),
    practise(meaningOf('s_tenisu_shimasenka', INV, 'g:masenka')), practise(buildLine('s_eiga_mimasenka', INV, 'g:masenka')),
    meaningOf('s_chotto', INV, 'g:masenka'), buildLine('s_tenisu_shimasenka', INV, 'g:masenka'), meaningOf('s_iidesune', INV, 'g:masenka'),
    spell('eiga', 'pic'),
    choose({ tag: 'listen', item: 'g:masenka', cols: 1, prompt: 'A friend invites you, but you can’t go. What do you say?', opts: [{ jp: 'ちょっと…', ok: true }, { jp: 'いいですね' }, { jp: 'いいえ、みません' }], ok: 'Correct. ちょっと… is the polite way to say no.', no: 'ちょっと…, trailing off, is the polite no. いいえ、みません sounds blunt.' }),
    sayIt({ id: 's_iidesune', cue: 'Aya invites you to a film tonight. Accept.', partner: { id: 's_eiga_mimasenka', who: 'Aya' }, item: 'g:masenka' }),
  ];
  if (n === 1) return [grammarNote('mashou', ['s_ikimashou', 's_tabemashou', 's_nanji_ikimashou']),
    practise(meaningOf('s_soushimashou', LETS, 'g:mashou')), practise(buildLine('s_tabemashou', LETS, 'g:mashou')),
    meaningOf('s_nanji_ikimashou', LETS, 'g:mashou'), buildLine('s_nanji_ikimashou', LETS, 'g:mashou'), meaningOf('s_ikimashou', LETS, 'g:mashou'), buildLine('s_soushimashou', LETS, 'g:mashou'),
    sayIt({ id: 's_soushimashou', cue: 'Aya suggests going at seven. Agree.', scene: 'letsgo', text: true, item: 'g:mashou' }),
  ];
  return [
    dialogue('Aya and Mika plan the weekend.', [['Aya', 'f', 's_eiga_mimasenka'], ['Mika', 'f', 's_iidesune'], ['Aya', 'm', 's_nanji_ikimashou'], ['Mika', 'f', 's_soushimashou']]),
    ...shuffle<Card>([
      buildLine(pick(INV.slice(0, 2), 1)[0], INV, 'g:masenka'), meaningOf(pick(INV, 1)[0], INV, 'g:masenka'), buildLine(pick(LETS, 1)[0], LETS, 'g:mashou'), meaningOf(pick(LETS, 1)[0], LETS, 'g:mashou'),
      spell(pick(['eiga', 'isshoni'], 1)[0], 'audio'), meaningOf(pick(NEG, 1)[0], NEG, 'g:masen'), buildLine(pick(HOW, 1)[0], HOW, 'g:yoku'),
      writeKana(pick([...J1, ...J2, ...J3], 1)[0], 'free'),
    ]),
    sayIt({ id: 's_tenisu_shimasenka', cue: 'Last one: invite Kenji to play tennis together.', scene: 'tennis', text: true, item: 'g:masenka' }),
  ];
}

function chapter19(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_diary', 'read', 'What time does she get up?', 'At seven', ['At nine', 'At twelve'])), q('r_diary', 'read', 'Where does she read books?', 'At the library', ['At home', 'At school']),
    q('r_diary', 'read', 'What time does she go to school?', 'At nine', ['At seven', 'At ten']),
    practise(q('r_kenji', 'read', 'How often does Kenji play tennis?', 'Often', ['Sometimes', 'Never'])), q('r_kenji', 'read', 'Does Kenji watch much TV?', 'Not much', ['Every day', 'Often']),
    q('r_kenji', 'read', 'What does he do at weekends?', 'Watches films at home', ['Plays tennis at school', 'Reads at the library']),
    practise(q('r_invite', 'read', 'What is the invitation for?', 'Ramen together', ['A film', 'Tennis'])), q('r_invite', 'read', 'When?', 'Tomorrow at twelve', ['Tonight at seven', 'Tomorrow at two']),
  ];
  if (n === 1) return [
    practise(q('r_diary', 'hear', 'What does she eat?', 'Breakfast', ['Dinner', 'Ramen'])), q('r_diary', 'hear', 'Where does she go at nine?', 'To school', ['To the library', 'Home']),
    practise(q('r_kenji', 'hear', 'What does Kenji often do?', 'Plays tennis', ['Watches TV', 'Reads books'])), q('r_kenji', 'hear', 'Where does he watch films?', 'At home', ['At the cinema', 'At school']),
    q('r_invite', 'hear', 'What time shall they go?', 'At twelve', ['At two', 'At seven']),
    hearNumber(pick(['s_7ji_oki', 's_12ji_ne'], 1)[0], 'g:nitime'), meaningOf(pick(NEG, 1)[0], NEG, 'g:masen'), meaningOf(pick(INV, 1)[0], INV, 'g:masenka'),
  ];
  if (n === 2) return [
    dialogue('Mika tells the class about her week.', [['Mika', 'f', 's_day_full'], ['Mika', 'f', 's_toshokan_de'], ['Mika', 'f', 's_tokidoki_ocha']]),
    practise(buildLine('s_day_full', [...DAY, ...NIT], 'g:nitime')), buildLine('s_toshokan_de', DE, 'g:de'), buildLine('s_eiga_mimasenka', INV, 'g:masenka'),
    sayIt({ id: 's_day_full', cue: 'Say what time you get up every day.', scene: 'getup', text: true, item: 'g:nitime' }),
    sayIt({ id: 's_toshokan_de', cue: 'Say where you read books.', scene: 'library', text: true, item: 'g:de' }),
    sayIt({ id: 's_eiga_mimasenka', cue: 'Invite a classmate to a film tonight.', scene: 'cinema', text: true, item: 'g:masenka' }),
    sayIt({ id: 's_soushimashou', cue: 'They suggest a time. Agree.', partner: { id: 's_nanji_ikimashou', who: 'Kenji' }, item: 'g:mashou' }),
  ];
  const J = [...J1, ...J2, ...J3];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...V1, ...GO, 'okimasu', 'nemasu', 'hon', 'ocha', 'uchi', 'toshokan', 'ashita', 'konban', 'eiga', 'yoku', 'zenzen'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WO, 1)[0], WO, 'g:o'), meaningOf(pick(NI, 1)[0], NI, 'g:ni'), buildLine(pick(DE, 1)[0], DE, 'g:de'), hearNumber(pick(['s_7ji_oki', 's_12ji_ne'], 1)[0], 'g:nitime'),
      meaningOf(pick(NEG, 1)[0], NEG, 'g:masen'), buildLine(pick(HOW, 1)[0], HOW, 'g:yoku'), meaningOf(pick(INV, 1)[0], INV, 'g:masenka'), buildLine(pick(LETS, 1)[0], LETS, 'g:mashou'),
    ]),
    sayIt({ id: 's_ikimashou', cue: 'Last one: the test is over. Suggest going.', scene: 'letsgo', item: 'g:mashou' }),
  ];
}

const ARU = ['s_tesuto_aru', 's_jikan_aru', 's_jikan_nai', 's_kurasu_aru', 's_arubaito_aru'], IRU = ['s_neko_iru', 's_kodomo_iru', 's_tori_iru', 's_dare_iru', 's_inu_iru_ka', 's_iie_imasen'];
const DOKO = ['s_kouen_doko', 's_ginkou_asoko', 's_kouen_kodomo', 's_mika_doko', 's_toshokan_imasu', 's_eki_ginkou'], J4 = [...'日本人'];
function chapter20(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['jikan', 'arubaito', 'kurasu'], ['tesuto', 'hon', 'eiga']), grammarNote('aru', ['s_tesuto_aru', 's_jikan_aru', 's_jikan_nai']),
    practise(meaningOf('s_kurasu_aru', ARU, 'g:aru')), practise(buildLine('s_tesuto_aru', ARU, 'g:aru')), practise(buildLine('s_jikan_nai', ARU, 'g:aru')),
    meaningOf('s_arubaito_aru', ARU, 'g:aru'), buildLine('s_kurasu_aru', ARU, 'g:aru'), meaningOf('s_jikan_aru', ARU, 'g:aru'), buildLine('s_arubaito_aru', ARU, 'g:aru'),
    ...shuffle([spell('jikan', 'audio'), spell('kurasu', 'pic'), spell('arubaito', 'audio')]),
    sayIt({ id: 's_jikan_nai', cue: 'Aya asks if you have time. You don’t.', partner: { id: 's_jikan_aru', who: 'Aya' }, item: 'g:aru' }),
  ];
  if (n === 1) return [...wordSet(['kodomo', 'tori'], ['neko', 'inu', 'hito']), grammarNote('iru', ['s_neko_iru', 's_kodomo_iru', 's_dare_iru']),
    practise(meaningOf('s_tori_iru', IRU, 'g:iru')), practise(buildLine('s_kodomo_iru', IRU, 'g:iru')), practise(buildLine('s_inu_iru_ka', IRU, 'g:iru')),
    meaningOf('s_dare_iru', IRU, 'g:iru'), buildLine('s_tori_iru', IRU, 'g:iru'), meaningOf('s_iie_imasen', IRU, 'g:iru'), buildLine('s_neko_iru', IRU, 'g:iru'),
    choose({ tag: 'read', item: 'g:iru', cols: 1, prompt: 'Which one means “there is a cat”?', opts: [{ jp: 'ねこが います', ok: true }, { jp: 'ねこが あります' }], ok: 'Correct. A cat is alive, so います.', no: 'ねこが います: people and animals take います. あります is for things.' }),
    choose({ tag: 'read', item: 'g:aru', cols: 1, prompt: 'Which one means “there is a test”?', opts: [{ jp: 'テストが あります', ok: true }, { jp: 'テストが います' }], ok: 'Correct. A test is a thing, so あります.', no: 'テストが あります: things and events take あります.' }),
    spell('kodomo', 'pic'), spell('tori', 'audio'),
    sayIt({ id: 's_iie_imasen', cue: 'Kenji asks if you have a dog. You don’t.', partner: { id: 's_inu_iru_ka', who: 'Kenji' }, item: 'g:iru' }),
  ];
  if (n === 2) return [...kanaLesson(J4, [...J1, ...J2, ...J3], base), ...J4.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kouen', 'ginkou'], ['toshokan', 'eki', 'gakkou']), grammarNote('doko', ['s_kouen_doko', 's_ginkou_asoko', 's_kouen_kodomo']),
    practise(meaningOf('s_mika_doko', DOKO, 'g:doko')), practise(buildLine('s_ginkou_asoko', DOKO, 'g:doko')), practise(buildLine('s_kouen_kodomo', DOKO, 'g:doko')),
    meaningOf('s_toshokan_imasu', DOKO, 'g:doko'), buildLine('s_kouen_doko', DOKO, 'g:doko'), meaningOf('s_eki_ginkou', DOKO, 'g:doko'), buildLine('s_mika_doko', DOKO, 'g:doko'),
    spell('kouen', 'pic'), spell('ginkou', 'audio'),
    sayIt({ id: 's_ginkou_asoko', cue: 'A tourist asks where the bank is. Point and answer: over there.', partner: { id: 's_kouen_doko', who: 'Tourist' }, scene: 'bank', item: 'g:doko' }),
  ];
  return [
    dialogue('A customer asks Mika the way.', [['Customer', 'm', 's_kouen_doko'], ['Mika', 'f', 's_ginkou_asoko'], ['Customer', 'm', 's_eki_ginkou']]),
    ...shuffle<Card>([
      recallSound(pick(J4, 1)[0]), recallLetter(pick(J4, 1)[0]), writeKana(pick(J4, 1)[0], 'free'), writeKana(pick([...J3, ...J4], 1)[0], 'free'),
      spell(pick(['jikan', 'kurasu', 'arubaito'], 1)[0], 'pic'), spell(pick(['kodomo', 'tori'], 1)[0], 'audio'), spell(pick(['kouen', 'ginkou'], 1)[0], 'pic'),
      buildLine(pick(ARU, 1)[0], ARU, 'g:aru'), meaningOf(pick(ARU, 1)[0], ARU, 'g:aru'), buildLine(pick(IRU, 1)[0], IRU, 'g:iru'), meaningOf(pick(IRU, 1)[0], IRU, 'g:iru'),
      buildLine(pick(DOKO, 1)[0], DOKO, 'g:doko'), meaningOf(pick(DOKO, 1)[0], DOKO, 'g:doko'),
    ]),
    sayIt({ id: 's_kouen_kodomo', cue: 'Last one: say there are children in the park.', scene: 'park', text: true, item: 'g:doko' }),
  ];
}

const POS1 = ['ue', 'shita', 'naka'], POS2 = ['mae', 'ushiro', 'tonari', 'chikaku'], J5 = [...'上下中'];
const ICHI = ['s_hon_ue', 's_neko_shita', 's_kagi_naka', 's_kasa_doko', 's_tsukue_shita'], ICHI2 = ['s_ginkou_mae', 's_kouen_ushiro', 's_toshokan_tonari', 's_uchi_chikaku'];
function chapter21(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(POS1), ...shuffle([spell('ue', 'pic'), spell('shita', 'audio'), spell('naka', 'pic')])];
  if (n === 1) return [grammarNote('ichi', ['s_hon_ue', 's_neko_shita', 's_kagi_naka']),
    practise(meaningOf('s_kasa_doko', ICHI, 'g:ichi')), practise(buildLine('s_hon_ue', ICHI, 'g:ichi')), practise(buildLine('s_kagi_naka', ICHI, 'g:ichi')),
    meaningOf('s_neko_shita', ICHI, 'g:ichi'), buildLine('s_neko_shita', ICHI, 'g:ichi'), meaningOf('s_tsukue_shita', ICHI, 'g:ichi'), meaningOf('s_kagi_naka', ICHI, 'g:ichi'), buildLine('s_tsukue_shita', ICHI, 'g:ichi'),
    choose({ tag: 'read', item: 'g:ichi', cols: 1, prompt: 'Which one means “on the desk”?', opts: [{ jp: 'つくえの うえ', ok: true }, { jp: 'うえの つくえ' }], ok: 'Correct. The place first, then の, then the position.', no: 'つくえの うえ: the place, の, then the position. うえの つくえ would be “the desk upstairs”.' }),
    sayIt({ id: 's_tsukue_shita', cue: 'Aya asks where the umbrella is. It is under the desk.', partner: { id: 's_kasa_doko', who: 'Aya' }, item: 'g:ichi' }),
  ];
  if (n === 2) return [...wordSet(POS2, POS1),
    practise(meaningOf('s_ginkou_mae', ICHI2, 'g:ichi')), practise(buildLine('s_toshokan_tonari', ICHI2, 'g:ichi')),
    meaningOf('s_kouen_ushiro', ICHI2, 'g:ichi'), buildLine('s_ginkou_mae', ICHI2, 'g:ichi'), meaningOf('s_uchi_chikaku', ICHI2, 'g:ichi'), buildLine('s_kouen_ushiro', ICHI2, 'g:ichi'), meaningOf('s_toshokan_tonari', ICHI2, 'g:ichi'),
    ...shuffle([spell('mae', 'audio'), spell('ushiro', 'pic'), spell('tonari', 'audio'), spell('chikaku', 'pic')]),
    sayIt({ id: 's_uchi_chikaku', cue: 'A new friend asks where you live. Say: near the station.', scene: 'pos_chikaku', text: true, item: 'g:ichi' }),
  ];
  if (n === 3) return [...kanaLesson(J5, [...J1, ...J2, ...J3, ...J4], base), ...J5.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('Mika and Aya search the flat.', [['Mika', 'f', 's_kasa_doko'], ['Aya', 'f', 's_tsukue_shita'], ['Aya', 'f', 's_kagi_naka']]),
    ...shuffle<Card>([
      recallSound(pick(J5, 1)[0]), recallLetter(pick([...J4, ...J5], 1)[0]), writeKana(pick(J5, 1)[0], 'free'), writeKana(pick(J4, 1)[0], 'free'),
      spell(pick(POS1, 1)[0], 'pic'), spell(pick(POS2, 1)[0], 'audio'), spell(pick(POS2, 1)[0], 'pic'),
      buildLine(pick(ICHI, 1)[0], ICHI, 'g:ichi'), meaningOf(pick(ICHI, 1)[0], ICHI, 'g:ichi'), buildLine(pick(ICHI2, 1)[0], ICHI2, 'g:ichi'), meaningOf(pick(ICHI2, 1)[0], ICHI2, 'g:ichi'),
      meaningOf(pick(IRU, 1)[0], IRU, 'g:iru'), buildLine(pick(DOKO, 1)[0], DOKO, 'g:doko'),
    ]),
    sayIt({ id: 's_ginkou_mae', cue: 'Last one: tell a tourist the bank is in front of the station.', scene: 'streetmap', text: true, item: 'g:ichi' }),
  ];
}

const DESHITA = ['s_kinou_yasumi', 's_yasumi_janakatta', 's_ikura_deshita', 's_500en_deshita', 's_senshuu_yasumi'];
const MASHITA = ['s_sushi_tabemashita', 's_eiga_mimashita', 's_toshokan_ikimashita', 's_nani_shimashita', 's_tenisu_shimashita'];
const MSD = ['s_benkyou_masendeshita', 's_gakkou_ikimasendeshita', 's_asagohan_masendeshita', 's_ikimashita_ka', 's_hai_ikimashita', 's_iie_ikimasendeshita'], J6 = [...'月火水'];
function chapter22(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['kinou', 'senshuu', 'yasumi'], ['ashita', 'kyou', 'shuumatsu']), grammarNote('deshita', ['s_kinou_yasumi', 's_yasumi_janakatta', 's_ikura_deshita']),
    practise(meaningOf('s_senshuu_yasumi', DESHITA, 'g:deshita')), practise(buildLine('s_kinou_yasumi', DESHITA, 'g:deshita')), practise(hearNumber('s_500en_deshita', 'g:deshita')),
    meaningOf('s_yasumi_janakatta', DESHITA, 'g:deshita'), buildLine('s_senshuu_yasumi', DESHITA, 'g:deshita'), meaningOf('s_ikura_deshita', DESHITA, 'g:deshita'), buildLine('s_yasumi_janakatta', DESHITA, 'g:deshita'),
    ...shuffle([spell('kinou', 'audio'), spell('yasumi', 'pic'), spell('senshuu', 'audio')]),
    sayIt({ id: 's_kinou_yasumi', cue: 'Mr Katō asks about yesterday. Say it was your day off.', scene: 'dayoff', text: true, item: 'g:deshita' }),
  ];
  if (n === 1) return [grammarNote('mashita', ['s_sushi_tabemashita', 's_eiga_mimashita', 's_nani_shimashita']),
    practise(meaningOf('s_toshokan_ikimashita', MASHITA, 'g:mashita')), practise(buildLine('s_sushi_tabemashita', MASHITA, 'g:mashita')), practise(buildLine('s_tenisu_shimashita', MASHITA, 'g:mashita')),
    meaningOf('s_eiga_mimashita', MASHITA, 'g:mashita'), buildLine('s_toshokan_ikimashita', MASHITA, 'g:mashita'), meaningOf('s_nani_shimashita', MASHITA, 'g:mashita'), buildLine('s_eiga_mimashita', MASHITA, 'g:mashita'),
    choose({ tag: 'read', item: 'g:mashita', cols: 1, prompt: 'Which one means “I ate”?', opts: [{ jp: 'たべました', ok: true }, { jp: 'たべます' }, { jp: 'たべません' }], ok: 'Correct. ました is the past.', no: 'たべました: ます becomes ました for the past.' }),
    sayIt({ id: 's_tenisu_shimashita', cue: 'Aya asks what you did yesterday. You played tennis.', partner: { id: 's_nani_shimashita', who: 'Aya' }, item: 'g:mashita' }),
  ];
  if (n === 2) return [grammarNote('masendeshita', ['s_benkyou_masendeshita', 's_ikimashita_ka', 's_iie_ikimasendeshita']),
    practise(meaningOf('s_asagohan_masendeshita', MSD, 'g:masendeshita')), practise(buildLine('s_benkyou_masendeshita', MSD, 'g:masendeshita')), practise(buildLine('s_hai_ikimashita', MSD, 'g:masendeshita')),
    meaningOf('s_gakkou_ikimasendeshita', MSD, 'g:masendeshita'), buildLine('s_asagohan_masendeshita', MSD, 'g:masendeshita'), meaningOf('s_ikimashita_ka', MSD, 'g:masendeshita'), buildLine('s_gakkou_ikimasendeshita', MSD, 'g:masendeshita'),
    choose({ tag: 'read', item: 'g:masendeshita', cols: 1, prompt: 'Kenji asks: きのう がっこうに いきましたか? You didn’t go. Which answer?', opts: [{ jp: 'いいえ、いきませんでした', ok: true }, { jp: 'いいえ、いきません' }, { jp: 'はい、いきました' }], ok: 'Correct. A past question takes a past answer.', no: 'いいえ、いきませんでした. いきません would mean you don’t go, or won’t.' }),
    sayIt({ id: 's_iie_ikimasendeshita', cue: 'Kenji asks if you went to school yesterday. You didn’t.', partner: { id: 's_ikimashita_ka', who: 'Kenji' }, item: 'g:masendeshita' }),
  ];
  if (n === 3) return [...kanaLesson(J6, [...J4, ...J5], base), ...J6.map((k) => practise(recallLetter(k)))];
  const PAST = [...DESHITA, ...MASHITA, ...MSD];
  return [
    dialogue('Mr Katō asks Kenji about his weekend.', [['Mr Katō', 'm', 's_nani_shimashita'], ['Kenji', 'm', 's_eiga_mimashita'], ['Mr Katō', 'm', 's_ikimashita_ka'], ['Kenji', 'm', 's_iie_ikimasendeshita']]),
    ...shuffle<Card>([
      recallSound(pick(J6, 1)[0]), recallLetter(pick([...J5, ...J6], 1)[0]), writeKana(pick(J6, 1)[0], 'free'), writeKana(pick(J5, 1)[0], 'free'),
      spell(pick(['kinou', 'senshuu', 'yasumi'], 1)[0], 'pic'), spell(pick([...POS1, ...POS2], 1)[0], 'audio'),
      buildLine(pick(DESHITA, 1)[0], PAST, 'g:deshita'), meaningOf(pick(DESHITA, 1)[0], PAST, 'g:deshita'), buildLine(pick(MASHITA, 1)[0], PAST, 'g:mashita'), meaningOf(pick(MASHITA, 1)[0], PAST, 'g:mashita'),
      buildLine(pick(MSD, 1)[0], PAST, 'g:masendeshita'), meaningOf(pick(MSD, 1)[0], PAST, 'g:masendeshita'), meaningOf(pick(ICHI, 1)[0], ICHI, 'g:ichi'),
    ]),
    sayIt({ id: 's_benkyou_masendeshita', cue: 'Last one: be honest. Say you didn’t study yesterday.', scene: 'lastweek', text: true, item: 'g:masendeshita' }),
  ];
}

const DAYS1 = ['getsuyoubi', 'kayoubi', 'suiyoubi'], DAYS2 = ['mokuyoubi', 'kinyoubi', 'doyoubi', 'nichiyoubi'], J7 = [...'木金土'];
const YOUBI = ['s_nanyoubi', 's_kyou_getsu', 's_kayoubi_tesuto', 's_suiyoubi_arubaito'], YOUBI2 = ['s_doyoubi_kouen', 's_nichiyoubi_yasumi', 's_kinyoubi_eiga', 's_mokuyoubi_ginkou'];
const TO = ['s_tomodachi_to', 's_pan_to_chiizu', 's_dare_to', 's_aya_to', 's_takusan_yomi'];
function chapter23(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(DAYS1, ['kyou', 'ashita', 'kinou']), grammarNote('youbi', ['s_nanyoubi', 's_kyou_getsu', 's_kayoubi_tesuto']),
    practise(meaningOf('s_suiyoubi_arubaito', YOUBI, 'g:youbi')), practise(buildLine('s_kyou_getsu', YOUBI, 'g:youbi')),
    meaningOf('s_kayoubi_tesuto', YOUBI, 'g:youbi'), buildLine('s_nanyoubi', YOUBI, 'g:youbi'), meaningOf('s_nanyoubi', YOUBI, 'g:youbi'), buildLine('s_suiyoubi_arubaito', YOUBI, 'g:youbi'),
    ...shuffle([spell('getsuyoubi', 'audio'), spell('kayoubi', 'pic'), spell('suiyoubi', 'audio')]),
    sayIt({ id: 's_kyou_getsu', cue: 'Kenji asks what day it is. It is Monday.', partner: { id: 's_nanyoubi', who: 'Kenji' }, item: 'g:youbi' }),
  ];
  if (n === 1) return [...wordSet(DAYS2, DAYS1),
    practise(meaningOf('s_doyoubi_kouen', YOUBI2, 'g:youbi')), practise(buildLine('s_nichiyoubi_yasumi', YOUBI2, 'g:youbi')),
    meaningOf('s_kinyoubi_eiga', YOUBI2, 'g:youbi'), buildLine('s_mokuyoubi_ginkou', YOUBI2, 'g:youbi'), meaningOf('s_nichiyoubi_yasumi', YOUBI2, 'g:youbi'), buildLine('s_doyoubi_kouen', YOUBI2, 'g:youbi'), meaningOf('s_mokuyoubi_ginkou', YOUBI2, 'g:youbi'),
    ...shuffle([spell('mokuyoubi', 'pic'), spell('kinyoubi', 'audio'), spell('doyoubi', 'pic'), spell('nichiyoubi', 'audio')]),
    sayIt({ id: 's_doyoubi_kouen', cue: 'Aya asks about the weekend. Say you are going to the park on Saturday.', scene: 'sat', text: true, item: 'g:youbi' }),
  ];
  if (n === 2) return [...kanaLesson(J7, [...J4, ...J5, ...J6], base), ...J7.map((k) => practise(recallLetter(k))),
    choose({ tag: 'read', cols: 1, prompt: 'A shop sign says 土 and 日: closed. Which days is it closed?', opts: [{ label: 'Saturday and Sunday', ok: true }, { label: 'Thursday and Friday' }, { label: 'Monday and Tuesday' }], ok: 'Correct. 土 is どようび and 日 is にちようび.', no: '土 (earth) is どようび, Saturday, and 日 (sun) is にちようび, Sunday.' }),
  ];
  if (n === 3) return [...wordSet(['takusan'], ['yoku', 'tokidoki']), grammarNote('to', ['s_tomodachi_to', 's_pan_to_chiizu', 's_takusan_yomi']),
    practise(meaningOf('s_dare_to', TO, 'g:to')), practise(buildLine('s_tomodachi_to', TO, 'g:to')), practise(buildLine('s_aya_to', TO, 'g:to')),
    meaningOf('s_pan_to_chiizu', TO, 'g:to'), buildLine('s_takusan_yomi', TO, 'g:to'), meaningOf('s_aya_to', TO, 'g:to'), buildLine('s_dare_to', TO, 'g:to'), meaningOf('s_takusan_yomi', TO, 'g:to'),
    spell('takusan', 'audio'),
    sayIt({ id: 's_aya_to', cue: 'Mr Katō asks who you went with. Say: with Aya.', partner: { id: 's_dare_to', who: 'Mr Katō' }, item: 'g:to' }),
  ];
  const DAYS = [...DAYS1, ...DAYS2];
  return [
    dialogue('Mika, Aya and Kenji find a free day.', [['Aya', 'f', 's_nanyoubi'], ['Kenji', 'm', 's_mokuyoubi_ginkou'], ['Mika', 'f', 's_suiyoubi_arubaito'], ['Aya', 'f', 's_doyoubi_kouen']]),
    ...shuffle<Card>([
      recallSound(pick(J7, 1)[0]), recallLetter(pick([...J6, ...J7], 1)[0]), writeKana(pick(J7, 1)[0], 'free'), writeKana(pick(J6, 1)[0], 'free'),
      spell(pick(DAYS, 1)[0], 'pic'), spell(pick(DAYS, 1)[0], 'audio'), spell('takusan', 'pic'),
      buildLine(pick(YOUBI, 1)[0], [...YOUBI, ...YOUBI2], 'g:youbi'), meaningOf(pick(YOUBI2, 1)[0], [...YOUBI, ...YOUBI2], 'g:youbi'), buildLine(pick(TO, 1)[0], TO, 'g:to'), meaningOf(pick(TO, 1)[0], TO, 'g:to'),
      meaningOf(pick(MASHITA, 1)[0], MASHITA, 'g:mashita'), buildLine(pick(MSD, 1)[0], MSD, 'g:masendeshita'),
    ]),
    sayIt({ id: 's_tomodachi_to', cue: 'Last one: say you watched a film with a friend.', scene: 'film', text: true, item: 'g:to' }),
  ];
}

function chapter24(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_room', 'read', 'Where is the book?', 'On the desk', ['Under the chair', 'In the bag'])), q('r_room', 'read', 'What is under the chair?', 'A cat', ['A key', 'A book']),
    q('r_room', 'read', 'Where is the key?', 'In the bag', ['On the desk', 'Under the chair']),
    practise(q('r_weekend', 'read', 'Where did he go on Saturday?', 'To the park', ['To school', 'To the library'])), q('r_weekend', 'read', 'Who did he play tennis with?', 'A friend', ['Aya', 'Mr Katō']),
    q('r_weekend', 'read', 'What didn’t he do?', 'Study', ['Read books', 'Play tennis']),
    practise(q('r_note', 'read', 'Where is the bank?', 'In front of the station', ['Behind the school', 'Next to the park'])), q('r_note', 'read', 'When is the library closed?', 'Wednesday', ['Sunday', 'Monday']),
  ];
  if (n === 1) return [
    practise(q('r_room', 'hear', 'What is on the desk?', 'A book', ['A cat', 'A key'])), q('r_room', 'hear', 'Where is the cat?', 'Under the chair', ['On the desk', 'In the bag']),
    practise(q('r_weekend', 'hear', 'What did he do on Sunday?', 'Read lots of books', ['Played tennis', 'Went to the park'])), q('r_weekend', 'hear', 'Where did he read?', 'At home', ['At the library', 'In the park']),
    q('r_note', 'hear', 'What is next to the bank?', 'The library', ['The park', 'The station']),
    hearNumber('s_500en_deshita', 'g:deshita'), meaningOf(pick(MSD, 1)[0], MSD, 'g:masendeshita'), meaningOf(pick(YOUBI2, 1)[0], YOUBI2, 'g:youbi'),
  ];
  if (n === 2) return [
    dialogue('Mika tells the class about her weekend.', [['Mika', 'f', 's_doyoubi_kouen'], ['Mika', 'f', 's_aya_to'], ['Mika', 'f', 's_tenisu_shimashita']]),
    practise(buildLine('s_kagi_naka', ICHI, 'g:ichi')), buildLine('s_toshokan_ikimashita', MASHITA, 'g:mashita'), buildLine('s_nichiyoubi_yasumi', YOUBI2, 'g:youbi'),
    sayIt({ id: 's_hon_ue', cue: 'Describe your room: the book is on the desk.', scene: 'pos_ue', text: true, item: 'g:ichi' }),
    sayIt({ id: 's_eiga_mimashita', cue: 'Say you watched a film at the weekend.', scene: 'film', text: true, item: 'g:mashita' }),
    sayIt({ id: 's_tenisu_shimashita', cue: 'Aya asks what you did. Answer: you played tennis.', partner: { id: 's_nani_shimashita', who: 'Aya' }, item: 'g:mashita' }),
    sayIt({ id: 's_ginkou_asoko', cue: 'A tourist asks for the bank. Answer: over there.', partner: { id: 's_kouen_doko', who: 'Tourist' }, item: 'g:doko' }),
  ];
  const J = [...J4, ...J5, ...J6, ...J7];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(['jikan', 'kurasu', 'kodomo', 'tori', 'kouen', 'ginkou', ...POS1, ...POS2, 'kinou', 'yasumi', ...DAYS1, ...DAYS2, 'takusan'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(ARU, 1)[0], ARU, 'g:aru'), meaningOf(pick(IRU, 1)[0], IRU, 'g:iru'), buildLine(pick(ICHI2, 1)[0], ICHI2, 'g:ichi'), meaningOf(pick(DESHITA, 1)[0], DESHITA, 'g:deshita'),
      buildLine(pick(MASHITA, 1)[0], MASHITA, 'g:mashita'), meaningOf(pick(MSD, 1)[0], MSD, 'g:masendeshita'), buildLine(pick(YOUBI2, 1)[0], YOUBI2, 'g:youbi'), meaningOf(pick(TO, 1)[0], TO, 'g:to'),
    ]),
    sayIt({ id: 's_doyoubi_kouen', cue: 'Last one: invite yourself out. Say you are going to the park on Saturday.', scene: 'park', item: 'g:youbi' }),
  ];
}
