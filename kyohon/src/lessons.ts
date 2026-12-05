/** The course chapters as short steps, plus the generic "learn a row of kana" lesson used by the trainer. */
import { convoCards } from './convo';
import { talkLesson } from './talk';
import { meCards } from './aboutme';
import { serialCards } from './serial';
import { withDrills } from './drills';
import { Card } from './engine';
import { hearNumber, grammarNote, buildLine, meaningOf, dialogue, pickPic, hear, meetKana, writeKana, recallSound, recallLetter, meetWord, spell, typeSound, sayIt, whenPhrase, whichPhrase, choose, shuffle, pick, practise, rl, compareSounds, fillGap, gapTier, GapTier } from './cards';
import { soundAlike, KANJI } from './data/kana';
import { sayLine } from './audio';
import { h } from './ui';
import { S } from './store';
import { phrase, L, GRAMMAR, WORDS, where } from './data/content';

/** Teach a row: meet, trace and write each letter (practice, not graded), with an ungraded recall after three. Only then the graded mix. Known letters skip the teaching. */
export function kanaLesson(row: string[], review: string[] = [], known: string[] = S.kana): Card[] {
  const cards: Card[] = [], fresh = row.filter((k) => !known.includes(k));
  fresh.forEach((k, i) => {
    cards.push(meetKana(k), writeKana(k, 'trace'), practise(writeKana(k, 'free')));
    if (i === 2 && fresh.length > 3) cards.push(...shuffle(fresh.slice(0, 3)).map((x) => practise(recallSound(x))));
  });
  // A new letter that sounds like one already known (へ after え): hear them side by side before any test.
  for (const k of fresh) for (const x of soundAlike(k)) if (known.includes(x.other) || (row.includes(x.other) && row.indexOf(x.other) < row.indexOf(k))) cards.push(compareSounds(x.other, k, x.tip));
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
/** A step's cards. The last step of a chapter ends with the chapter's spoken conversation, when it has one. */
export function stepCards(n: number, base: string[] = S.kana): Card[] {
  const cards = withDrills(withGaps(stepCards0(n, base), gapTier(where(n).ch)), n), w = where(n);
  return w.i === w.count - 1 ? [...cards, ...talkLesson(w.ch), ...meCards(w.ch), ...serialCards(w.ch), ...convoCards(w.ch)] : cards;
}
/** Fill-the-gap ladder: an ungraded gap before the step's first sentence build, and a graded one (another line, same grammar) before its first graded build. */
export function withGaps(cards: Card[], tier: GapTier): Card[] {
  const out = [...cards], builds = cards.filter((c) => c.gap && L[c.gap.id]?.chunks.length >= 2);
  if (!builds.length) return out;
  const first = builds[0], g = first.gap!;
  out.splice(out.indexOf(first), 0, practise(fillGap(g.id, g.pool, first.item ?? first.learn, tier)));
  const graded = builds.find((c) => !c.practice && c.item);
  if (graded) {
    const built = new Set(builds.map((c) => c.gap!.id)), pool = graded.gap!.pool;
    const line = pool.find((x) => !built.has(x) && L[x]?.chunks.length >= 2 && L[x].chunks.every((c) => c[1])) ?? graded.gap!.id;
    out.splice(out.indexOf(graded), 0, fillGap(line, pool, graded.item, tier));
  }
  return out;
}
function stepCards0(n: number, base: string[] = S.kana): Card[] {
  if (n >= 1257) return chapter307(n - 1257);
  if (n >= 1253) return chapter306(n - 1253, base);
  if (n >= 1249) return chapter305(n - 1249, base);
  if (n >= 1245) return chapter304(n - 1245, base);
  if (n >= 1241) return chapter303(n - 1241);
  if (n >= 1237) return chapter302(n - 1237, base);
  if (n >= 1233) return chapter301(n - 1233, base);
  if (n >= 1229) return chapter300(n - 1229, base);
  if (n >= 1225) return chapter299(n - 1225);
  if (n >= 1221) return chapter298(n - 1221, base);
  if (n >= 1217) return chapter297(n - 1217, base);
  if (n >= 1213) return chapter296(n - 1213, base);
  if (n >= 1209) return chapter295(n - 1209);
  if (n >= 1205) return chapter294(n - 1205, base);
  if (n >= 1201) return chapter293(n - 1201, base);
  if (n >= 1197) return chapter292(n - 1197, base);
  if (n >= 1193) return chapter291(n - 1193);
  if (n >= 1189) return chapter290(n - 1189, base);
  if (n >= 1185) return chapter289(n - 1185, base);
  if (n >= 1181) return chapter288(n - 1181, base);
  if (n >= 1177) return chapter287(n - 1177);
  if (n >= 1173) return chapter286(n - 1173, base);
  if (n >= 1169) return chapter285(n - 1169, base);
  if (n >= 1165) return chapter284(n - 1165, base);
  if (n >= 1161) return chapter283(n - 1161);
  if (n >= 1157) return chapter282(n - 1157, base);
  if (n >= 1153) return chapter281(n - 1153, base);
  if (n >= 1149) return chapter280(n - 1149, base);
  if (n >= 1145) return chapter279(n - 1145);
  if (n >= 1141) return chapter278(n - 1141, base);
  if (n >= 1137) return chapter277(n - 1137, base);
  if (n >= 1133) return chapter276(n - 1133, base);
  if (n >= 1129) return chapter275(n - 1129);
  if (n >= 1125) return chapter274(n - 1125, base);
  if (n >= 1121) return chapter273(n - 1121, base);
  if (n >= 1117) return chapter272(n - 1117, base);
  if (n >= 1113) return chapter271(n - 1113);
  if (n >= 1109) return chapter270(n - 1109, base);
  if (n >= 1105) return chapter269(n - 1105, base);
  if (n >= 1101) return chapter268(n - 1101, base);
  if (n >= 1097) return chapter267(n - 1097);
  if (n >= 1093) return chapter266(n - 1093, base);
  if (n >= 1089) return chapter265(n - 1089, base);
  if (n >= 1085) return chapter264(n - 1085, base);
  if (n >= 1081) return chapter263(n - 1081);
  if (n >= 1077) return chapter262(n - 1077, base);
  if (n >= 1073) return chapter261(n - 1073, base);
  if (n >= 1069) return chapter260(n - 1069, base);
  if (n >= 1065) return chapter259(n - 1065);
  if (n >= 1061) return chapter258(n - 1061, base);
  if (n >= 1057) return chapter257(n - 1057, base);
  if (n >= 1053) return chapter256(n - 1053, base);
  if (n >= 1049) return chapter255(n - 1049);
  if (n >= 1045) return chapter254(n - 1045, base);
  if (n >= 1041) return chapter253(n - 1041, base);
  if (n >= 1037) return chapter252(n - 1037, base);
  if (n >= 1033) return chapter251(n - 1033);
  if (n >= 1029) return chapter250(n - 1029, base);
  if (n >= 1025) return chapter249(n - 1025, base);
  if (n >= 1021) return chapter248(n - 1021, base);
  if (n >= 1017) return chapter247(n - 1017);
  if (n >= 1013) return chapter246(n - 1013, base);
  if (n >= 1009) return chapter245(n - 1009, base);
  if (n >= 1005) return chapter244(n - 1005, base);
  if (n >= 1001) return chapter243(n - 1001);
  if (n >= 997) return chapter242(n - 997, base);
  if (n >= 993) return chapter241(n - 993, base);
  if (n >= 989) return chapter240(n - 989, base);
  if (n >= 985) return chapter239(n - 985);
  if (n >= 981) return chapter238(n - 981, base);
  if (n >= 977) return chapter237(n - 977, base);
  if (n >= 973) return chapter236(n - 973, base);
  if (n >= 969) return chapter235(n - 969);
  if (n >= 965) return chapter234(n - 965, base);
  if (n >= 961) return chapter233(n - 961, base);
  if (n >= 957) return chapter232(n - 957, base);
  if (n >= 953) return chapter231(n - 953);
  if (n >= 949) return chapter230(n - 949, base);
  if (n >= 945) return chapter229(n - 945, base);
  if (n >= 941) return chapter228(n - 941, base);
  if (n >= 937) return chapter227(n - 937);
  if (n >= 933) return chapter226(n - 933, base);
  if (n >= 929) return chapter225(n - 929, base);
  if (n >= 925) return chapter224(n - 925, base);
  if (n >= 921) return chapter223(n - 921);
  if (n >= 917) return chapter222(n - 917, base);
  if (n >= 913) return chapter221(n - 913, base);
  if (n >= 909) return chapter220(n - 909, base);
  if (n >= 905) return chapter219(n - 905);
  if (n >= 901) return chapter218(n - 901, base);
  if (n >= 897) return chapter217(n - 897, base);
  if (n >= 893) return chapter216(n - 893, base);
  if (n >= 889) return chapter215(n - 889);
  if (n >= 885) return chapter214(n - 885, base);
  if (n >= 881) return chapter213(n - 881, base);
  if (n >= 877) return chapter212(n - 877, base);
  if (n >= 873) return chapter211(n - 873);
  if (n >= 869) return chapter210(n - 869, base);
  if (n >= 865) return chapter209(n - 865, base);
  if (n >= 861) return chapter208(n - 861, base);
  if (n >= 857) return chapter207(n - 857);
  if (n >= 853) return chapter206(n - 853, base);
  if (n >= 849) return chapter205(n - 849, base);
  if (n >= 845) return chapter204(n - 845, base);
  if (n >= 841) return chapter203(n - 841);
  if (n >= 837) return chapter202(n - 837, base);
  if (n >= 833) return chapter201(n - 833, base);
  if (n >= 829) return chapter200(n - 829, base);
  if (n >= 825) return chapter199(n - 825);
  if (n >= 821) return chapter198(n - 821, base);
  if (n >= 817) return chapter197(n - 817, base);
  if (n >= 813) return chapter196(n - 813, base);
  if (n >= 809) return chapter195(n - 809);
  if (n >= 805) return chapter194(n - 805, base);
  if (n >= 801) return chapter193(n - 801, base);
  if (n >= 797) return chapter192(n - 797, base);
  if (n >= 793) return chapter191(n - 793);
  if (n >= 789) return chapter190(n - 789, base);
  if (n >= 785) return chapter189(n - 785, base);
  if (n >= 781) return chapter188(n - 781, base);
  if (n >= 777) return chapter187(n - 777);
  if (n >= 773) return chapter186(n - 773, base);
  if (n >= 769) return chapter185(n - 769, base);
  if (n >= 765) return chapter184(n - 765, base);
  if (n >= 761) return chapter183(n - 761);
  if (n >= 757) return chapter182(n - 757, base);
  if (n >= 753) return chapter181(n - 753, base);
  if (n >= 749) return chapter180(n - 749, base);
  if (n >= 745) return chapter179(n - 745);
  if (n >= 741) return chapter178(n - 741, base);
  if (n >= 737) return chapter177(n - 737, base);
  if (n >= 733) return chapter176(n - 733, base);
  if (n >= 729) return chapter175(n - 729);
  if (n >= 725) return chapter174(n - 725, base);
  if (n >= 721) return chapter173(n - 721, base);
  if (n >= 717) return chapter172(n - 717, base);
  if (n >= 713) return chapter171(n - 713);
  if (n >= 709) return chapter170(n - 709, base);
  if (n >= 705) return chapter169(n - 705, base);
  if (n >= 701) return chapter168(n - 701, base);
  if (n >= 697) return chapter167(n - 697);
  if (n >= 693) return chapter166(n - 693, base);
  if (n >= 689) return chapter165(n - 689, base);
  if (n >= 685) return chapter164(n - 685, base);
  if (n >= 681) return chapter163(n - 681);
  if (n >= 677) return chapter162(n - 677, base);
  if (n >= 673) return chapter161(n - 673, base);
  if (n >= 669) return chapter160(n - 669, base);
  if (n >= 665) return chapter159(n - 665);
  if (n >= 661) return chapter158(n - 661, base);
  if (n >= 657) return chapter157(n - 657, base);
  if (n >= 653) return chapter156(n - 653, base);
  if (n >= 649) return chapter155(n - 649);
  if (n >= 645) return chapter154(n - 645, base);
  if (n >= 641) return chapter153(n - 641, base);
  if (n >= 637) return chapter152(n - 637, base);
  if (n >= 633) return chapter151(n - 633);
  if (n >= 629) return chapter150(n - 629, base);
  if (n >= 625) return chapter149(n - 625, base);
  if (n >= 621) return chapter148(n - 621, base);
  if (n >= 617) return chapter147(n - 617);
  if (n >= 613) return chapter146(n - 613, base);
  if (n >= 609) return chapter145(n - 609, base);
  if (n >= 605) return chapter144(n - 605, base);
  if (n >= 601) return chapter143(n - 601);
  if (n >= 597) return chapter142(n - 597, base);
  if (n >= 593) return chapter141(n - 593, base);
  if (n >= 589) return chapter140(n - 589, base);
  if (n >= 585) return chapter139(n - 585);
  if (n >= 581) return chapter138(n - 581, base);
  if (n >= 577) return chapter137(n - 577, base);
  if (n >= 573) return chapter136(n - 573, base);
  if (n >= 569) return chapter135(n - 569);
  if (n >= 565) return chapter134(n - 565, base);
  if (n >= 561) return chapter133(n - 561, base);
  if (n >= 557) return chapter132(n - 557, base);
  if (n >= 553) return chapter131(n - 553);
  if (n >= 549) return chapter130(n - 549, base);
  if (n >= 545) return chapter129(n - 545, base);
  if (n >= 541) return chapter128(n - 541, base);
  if (n >= 537) return chapter127(n - 537);
  if (n >= 533) return chapter126(n - 533, base);
  if (n >= 529) return chapter125(n - 529, base);
  if (n >= 525) return chapter124(n - 525, base);
  if (n >= 521) return chapter123(n - 521);
  if (n >= 517) return chapter122(n - 517, base);
  if (n >= 513) return chapter121(n - 513, base);
  if (n >= 509) return chapter120(n - 509, base);
  if (n >= 505) return chapter119(n - 505);
  if (n >= 501) return chapter118(n - 501, base);
  if (n >= 497) return chapter117(n - 497, base);
  if (n >= 493) return chapter116(n - 493, base);
  if (n >= 489) return chapter115(n - 489);
  if (n >= 485) return chapter114(n - 485, base);
  if (n >= 481) return chapter113(n - 481, base);
  if (n >= 477) return chapter112(n - 477, base);
  if (n >= 473) return chapter111(n - 473);
  if (n >= 469) return chapter110(n - 469, base);
  if (n >= 465) return chapter109(n - 465, base);
  if (n >= 461) return chapter108(n - 461, base);
  if (n >= 457) return chapter107(n - 457);
  if (n >= 453) return chapter106(n - 453, base);
  if (n >= 449) return chapter105(n - 449, base);
  if (n >= 445) return chapter104(n - 445, base);
  if (n >= 441) return chapter103(n - 441);
  if (n >= 437) return chapter102(n - 437, base);
  if (n >= 433) return chapter101(n - 433, base);
  if (n >= 429) return chapter100(n - 429, base);
  if (n >= 425) return chapter99(n - 425);
  if (n >= 421) return chapter98(n - 421, base);
  if (n >= 417) return chapter97(n - 417, base);
  if (n >= 413) return chapter96(n - 413, base);
  if (n >= 409) return chapter95(n - 409);
  if (n >= 405) return chapter94(n - 405, base);
  if (n >= 401) return chapter93(n - 401, base);
  if (n >= 397) return chapter92(n - 397, base);
  if (n >= 393) return chapter91(n - 393);
  if (n >= 389) return chapter90(n - 389, base);
  if (n >= 385) return chapter89(n - 385, base);
  if (n >= 381) return chapter88(n - 381, base);
  if (n >= 377) return chapter87(n - 377);
  if (n >= 373) return chapter86(n - 373, base);
  if (n >= 369) return chapter85(n - 369, base);
  if (n >= 365) return chapter84(n - 365, base);
  if (n >= 361) return chapter83(n - 361);
  if (n >= 357) return chapter82(n - 357, base);
  if (n >= 353) return chapter81(n - 353, base);
  if (n >= 349) return chapter80(n - 349, base);
  if (n >= 345) return chapter79(n - 345);
  if (n >= 341) return chapter78(n - 341, base);
  if (n >= 337) return chapter77(n - 337, base);
  if (n >= 333) return chapter76(n - 333, base);
  if (n >= 329) return chapter75(n - 329);
  if (n >= 325) return chapter74(n - 325, base);
  if (n >= 321) return chapter73(n - 321, base);
  if (n >= 317) return chapter72(n - 317, base);
  if (n >= 315) return chapterFonts(n - 315);
  if (n >= 311) return chapter71(n - 311);
  if (n >= 309) return chapter70(n - 309, base);
  if (n >= 305) return chapter69(n - 305, base);
  if (n >= 301) return chapter68(n - 301, base);
  if (n >= 297) return chapter67(n - 297);
  if (n >= 293) return chapter66(n - 293, base);
  if (n >= 289) return chapter65(n - 289, base);
  if (n >= 285) return chapter64(n - 285, base);
  if (n >= 281) return chapter63(n - 281, base);
  if (n >= 277) return chapter62(n - 277, base);
  if (n >= 273) return chapter61(n - 273, base);
  if (n >= 269) return chapter60(n - 269, base);
  if (n >= 264) return chapter59(n - 264);
  if (n >= 260) return chapter58(n - 260, base);
  if (n >= 256) return chapter57(n - 256, base);
  if (n >= 253) return chapter56(n - 253, base);
  if (n >= 248) return chapter55(n - 248, base);
  if (n >= 243) return chapter54(n - 243, base);
  if (n >= 239) return chapter53(n - 239, base);
  if (n >= 236) return chapter52(n - 236, base);
  if (n >= 231) return chapter51(n - 231, base);
  if (n >= 226) return chapter50(n - 226, base);
  if (n >= 222) return chapter49(n - 222, base);
  if (n >= 219) return chapter48(n - 219, base);
  if (n >= 214) return chapter47(n - 214, base);
  if (n >= 209) return chapter46(n - 209, base);
  if (n >= 205) return chapter45(n - 205, base);
  if (n >= 202) return chapter44(n - 202, base);
  if (n >= 198) return chapter43(n - 198, base);
  if (n >= 193) return chapter42(n - 193, base);
  if (n >= 189) return chapter41(n - 189, base);
  if (n >= 186) return chapter40(n - 186, base);
  if (n >= 181) return chapter39(n - 181, base);
  if (n >= 176) return chapter38(n - 176, base);
  if (n >= 172) return chapter37(n - 172, base);
  if (n >= 169) return chapter36(n - 169, base);
  if (n >= 164) return chapter35(n - 164, base);
  if (n >= 159) return chapter34(n - 159, base);
  if (n >= 155) return chapter33(n - 155, base);
  if (n >= 150) return chapter32(n - 150, base);
  if (n >= 145) return chapter31(n - 145, base);
  if (n >= 140) return chapter30(n - 140, base);
  if (n >= 136) return chapter29(n - 136, base);
  if (n >= 131) return chapter28(n - 131, base);
  if (n >= 126) return chapter27(n - 126, base);
  if (n >= 121) return chapter26(n - 121, base);
  if (n >= 116) return chapter25(n - 116, base);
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
const INTRO: Record<string, 'f' | 'm'> = { r_aya: 'f', r_kato: 'm', r_sato: 'm', r_mika: 'f', r_menu: 'f', r_store: 'm', r_cups: 'f', r_diary: 'f', r_kenji: 'm', r_invite: 'f', r_room: 'f', r_weekend: 'm', r_note: 'f', r_postcard: 'f', r_likes: 'm', r_town: 'f', r_sign: 'm', r_morning: 'f', r_way: 'f', r_family: 'f', r_now: 'm', r_aya2: 'f', r_message: 'f', r_chat: 'm', r_party: 'f', r_weekend2: 'f', r_photo: 'm', r_cinema: 'f', r_seasons: 'f', r_plan: 'm', r_nowhere: 'f', r_dream: 'f', r_holiday: 'm', r_never: 'f', r_doctor: 'm', r_forecast: 'f', r_excuse: 'f', r_kafe: 'f', r_n5_mail: 'f', r_n5_diary: 'm', r_n5_notice: 'f', r_baito: 'm', r_shokudou: 'f', r_kuukou: 'm', r_tanjoubi: 'f', r_soudan: 'm', r_kazoku: 'f', r_ryokan: 'f', r_junbi: 'm', r_hashiru: 'm', r_tetsudai: 'f', r_onegai: 'm', r_kodomo: 'f', r_uwasa: 'f', r_hikkoshi: 'f', r_kami: 'm', r_sushiya: 'm', r_heya: 'f', r_jugyou: 'f', r_shachou: 'm', r_orei: 'f', r_hazu: 'f', r_denwa: 'm', r_taihen: 'f', r_hon: 'f', r_dorobou: 'f', r_imouto: 'm', r_taifuu: 'f', r_kosodate: 'f', r_oya: 'm', r_shiken: 'f', r_shiai: 'f', r_kimeta: 'm', r_uso: 'f', r_shuukan: 'f', r_tenkin: 'm', r_yohou: 'f', r_ryuugaku: 'f', r_mensetsu: 'm', r_koukan: 'f', r_furusato: 'm', r_happyou: 'f', r_jikan: 'm', r_wake: 'f', r_mukashi: 'm', r_himitsu: 'f', r_dengon: 'm', r_kaze: 'f', r_tsuideni: 'f', r_kaigi: 'm', r_chigai: 'f', r_kaimono: 'f', r_shiaibi: 'm', r_make: 'f', r_mirai: 'f', r_chousa: 'm', r_kagi: 'f', r_denki: 'f', r_shinsha: 'f', r_senpai: 'f', r_kokyou: 'f', r_kankou: 'm', r_kokusai: 'f', r_kikai: 'f', r_kyouto: 'f', r_hikkoshibi: 'f', r_renshuu: 'm', r_shigoto: 'm', r_semaiheya: 'f', r_tsuukin: 'f', r_kenji_happyou: 'm', r_tenrankai: 'f', r_katazuke: 'f', r_marason: 'm', r_shuuden: 'f', r_shizen: 'f', r_panya: 'm', r_shoubu: 'f', r_meibutsu: 'f', r_kouhai: 'm', r_kouzui: 'f', r_chikoku: 'f', r_konsaato: 'f', r_borantia: 'm', r_mokuhyou: 'f', r_yuurei: 'f', r_shucchou: 'm', r_wagaya: 'f', r_shakkin: 'm', r_saikai: 'f', r_kenka: 'f', r_hitokoto: 'm', r_kansou: 'f', r_kenkyuu: 'f', r_inaka: 'f', r_kouji: 'm', r_bijutsukan: 'f', r_juumin: 'm', r_shikai: 'f', r_hitome: 'f', r_bokujou: 'm', r_kaiten: 'f', r_shimin: 'f', r_arubamu: 'f', r_shinjin: 'm', r_gerende: 'f', r_danbooru: 'f', r_kossetsu: 'm', r_kekkou: 'f', r_dousoukai: 'f', r_kokuhaku: 'f', r_goukaku: 'm', r_sakka: 'f', r_joushi: 'm', r_chounaikai: 'f', r_kensa: 'm', r_yatai: 'f', r_jinkou: 'f', r_houshin: 'm', r_nyuusen: 'f', r_kaigo: 'f', r_mushiba: 'm', r_imechen: 'f', r_reshipi: 'f', r_hatsubai: 'm', r_nizukuri: 'f', r_souon: 'f', r_harigami: 'f', r_tetsuya: 'f', r_hayari: 'm', r_onsengai: 'm', r_oiwai: 'f', r_kesshousen: 'm', r_tounan: 'm', r_neage: 'f', r_tsuyu: 'f', r_butai: 'f', r_ensoukai: 'm', r_tenji: 'f', r_hatake: 'f', r_shima: 'm', r_hiroen: 'f', r_kozutsumi: 'f', r_unkyuu: 'm', r_matsuri: 'f', r_tsuuchou: 'f', r_kenshin: 'm', r_bousai: 'f', r_undoukai: 'f', r_roke: 'm', r_bunbetsu: 'f', r_shinkyo: 'f', r_arashi: 'm', r_furima: 'f', r_nabe: 'f', r_tozan: 'm', r_rasshu: 'f', r_onsenryokou: 'f', r_oosouji: 'm', r_gasshou: 'f', r_shougatsu: 'f', r_sukii: 'm', r_maigoneko: 'f', r_okashi: 'f', r_purezen: 'm', r_tsuri: 'f', r_doubutsuen: 'f', r_kazanmichi: 'm', r_shayousha: 'f', r_youtsuu: 'm', r_gekidan: 'f', r_nagagutsu: 'f', r_kadan: 'f', r_tsukuroi: 'f', r_houmon: 'm', r_hondana: 'm', r_shigenbi: 'f', r_tsuribashi: 'm', r_ichiba: 'f', r_kousui: 'f', r_sutoretchi: 'm', r_futon: 'f', r_otoshimono: 'm', r_beiju: 'f', r_ezu: 'f', r_kage: 'm', r_kunren: 'm' };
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

const ADJ1 = ['ookii', 'chiisai', 'atarashii', 'furui'], ADJ2 = ['yasui', 'ii'], J8 = [...'大小山'];
const ADJ = ['s_ie_ookii', 's_kaban_chiisai', 's_ookii_ie', 's_atarashii_hon', 's_furui_kamera'], ADJB = ['s_kono_pen_yasui', 's_takai_kamera', 's_ii_hon', 's_yasui_resutoran'];
const KUNAI = ['s_ie_ookikunai', 's_takakunai', 's_furukunai', 's_yokunai', 's_takai_desuka'];
function chapter25(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(ADJ1), grammarNote('adj', ['s_ie_ookii', 's_ookii_ie', 's_atarashii_hon']),
    practise(meaningOf('s_kaban_chiisai', ADJ, 'g:adj')), practise(buildLine('s_ie_ookii', ADJ, 'g:adj')), practise(buildLine('s_furui_kamera', ADJ, 'g:adj')),
    meaningOf('s_ookii_ie', ADJ, 'g:adj'), buildLine('s_atarashii_hon', ADJ, 'g:adj'), meaningOf('s_furui_kamera', ADJ, 'g:adj'), buildLine('s_kaban_chiisai', ADJ, 'g:adj'),
    ...shuffle([spell('ookii', 'pic'), spell('chiisai', 'audio'), spell('atarashii', 'pic'), spell('furui', 'audio')]),
  ];
  if (n === 1) return [...wordSet(ADJ2, [...ADJ1, 'takai']),
    practise(meaningOf('s_kono_pen_yasui', ADJB, 'g:adj')), practise(buildLine('s_ii_hon', ADJB, 'g:adj')),
    meaningOf('s_takai_kamera', ADJB, 'g:adj'), buildLine('s_yasui_resutoran', ADJB, 'g:adj'), meaningOf('s_ii_hon', ADJB, 'g:adj'), buildLine('s_takai_kamera', ADJB, 'g:adj'), meaningOf('s_yasui_resutoran', ADJB, 'g:adj'),
    spell('yasui', 'audio'), spell('ii', 'pic'),
    sayIt({ id: 's_kono_pen_yasui', cue: 'Tell a friend this pen is cheap.', scene: 'cheap', text: true, item: 'g:adj' }),
  ];
  if (n === 2) return [...kanaLesson(J8, [...J4, ...J5, ...J6, ...J7], base), ...J8.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [grammarNote('kunai', ['s_ie_ookikunai', 's_takakunai', 's_yokunai']),
    practise(meaningOf('s_furukunai', KUNAI, 'g:kunai')), practise(buildLine('s_ie_ookikunai', KUNAI, 'g:kunai')), practise(buildLine('s_furukunai', KUNAI, 'g:kunai')),
    meaningOf('s_takakunai', KUNAI, 'g:kunai'), buildLine('s_furukunai', KUNAI, 'g:kunai'), meaningOf('s_yokunai', KUNAI, 'g:kunai'), meaningOf('s_ie_ookikunai', KUNAI, 'g:kunai'),
    choose({ tag: 'read', item: 'g:kunai', cols: 1, prompt: 'Which one means “it isn’t good”?', opts: [{ jp: 'よくないです', ok: true }, { jp: 'いくないです' }, { jp: 'いいじゃないです' }], ok: 'Correct. いい becomes よくない.', no: 'よくないです: いい is the one exception, from the old form よい.' }),
    choose({ tag: 'read', item: 'g:kunai', cols: 1, prompt: 'Which one means “it isn’t small”?', opts: [{ jp: 'ちいさくないです', ok: true }, { jp: 'ちいさいじゃないです' }], ok: 'Correct. Drop い, add くないです.', no: 'ちいさくないです: drop the last い and add くないです.' }),
    sayIt({ id: 's_takakunai', cue: 'A friend asks if the camera is expensive. It isn’t.', partner: { id: 's_takai_desuka', who: 'Kenji' }, item: 'g:kunai' }),
  ];
  return [
    dialogue('The estate agent shows Mika a flat.', [['Agent', 'm', 's_kaban_chiisai'], ['Agent', 'm', 's_takai_desuka'], ['Mika', 'f', 's_takakunai']]),
    ...shuffle<Card>([
      recallSound(pick(J8, 1)[0]), recallLetter(pick(J8, 1)[0]), writeKana(pick(J8, 1)[0], 'free'), writeKana(pick(J7, 1)[0], 'free'),
      spell(pick(ADJ1, 1)[0], 'pic'), spell(pick(ADJ1, 1)[0], 'audio'), spell(pick(ADJ2, 1)[0], 'pic'),
      buildLine(pick(ADJ, 1)[0], ADJ, 'g:adj'), meaningOf(pick(ADJB, 1)[0], ADJB, 'g:adj'), buildLine(pick(KUNAI.slice(0, 3), 1)[0], KUNAI, 'g:kunai'), meaningOf(pick(KUNAI, 1)[0], KUNAI, 'g:kunai'),
      meaningOf(pick(TO, 1)[0], TO, 'g:to'),
    ]),
    sayIt({ id: 's_ie_ookikunai', cue: 'Last one: say the house isn’t big.', scene: 'small', text: true, item: 'g:kunai' }),
  ];
}

const WEATHER = ['s_kyou_atsui', 's_ashita_samui', 's_atsui_ocha'], OMO = ['s_nihongo_omoshiroi', 's_tesuto_muzukashii', 's_tesuto_yasashii', 's_omoshiroi_eiga'];
const KATTA = ['s_tesuto_muzukashikatta', 's_eiga_omoshirokatta', 's_samukatta', 's_takakunakatta', 's_yokatta', 's_dou_deshita'], ADJ3 = ['omoshiroi', 'muzukashii', 'yasashii'], J9 = [...'川天口'];
function chapter26(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['atsui', 'samui'], ['ookii', 'chiisai']),
    practise(meaningOf('s_kyou_atsui', [...WEATHER, ...ADJ], 'g:adj')), practise(buildLine('s_ashita_samui', [...WEATHER, ...ADJ], 'g:adj')),
    meaningOf('s_ashita_samui', [...WEATHER, ...ADJ], 'g:adj'), buildLine('s_kyou_atsui', [...WEATHER, ...ADJ], 'g:adj'), meaningOf('s_atsui_ocha', [...WEATHER, ...ADJ], 'g:adj'),
    spell('atsui', 'pic'), spell('samui', 'audio'),
    sayIt({ id: 's_kyou_atsui', cue: 'Your mother asks about the weather. It is hot today.', scene: 'hot', text: true, item: 'g:adj' }),
  ];
  if (n === 1) return [...wordSet(ADJ3, ['atsui', 'samui', 'ii']),
    practise(meaningOf('s_nihongo_omoshiroi', OMO, 'g:adj')), practise(buildLine('s_tesuto_muzukashii', OMO, 'g:adj')),
    meaningOf('s_tesuto_yasashii', OMO, 'g:adj'), buildLine('s_omoshiroi_eiga', OMO, 'g:adj'), meaningOf('s_tesuto_muzukashii', OMO, 'g:adj'), buildLine('s_nihongo_omoshiroi', OMO, 'g:adj'), meaningOf('s_omoshiroi_eiga', OMO, 'g:adj'),
    ...shuffle([spell('omoshiroi', 'audio'), spell('muzukashii', 'pic'), spell('yasashii', 'audio')]),
    sayIt({ id: 's_nihongo_omoshiroi', cue: 'Someone asks what you think of Japanese. Say it is interesting.', scene: 'funny', text: true, item: 'g:adj' }),
  ];
  if (n === 2) return [...kanaLesson(J9, [...J5, ...J6, ...J7, ...J8], base), ...J9.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [grammarNote('katta', ['s_tesuto_muzukashikatta', 's_samukatta', 's_takakunakatta']),
    practise(meaningOf('s_eiga_omoshirokatta', KATTA, 'g:katta')), practise(buildLine('s_samukatta', KATTA, 'g:katta')), practise(buildLine('s_eiga_omoshirokatta', KATTA, 'g:katta')),
    meaningOf('s_tesuto_muzukashikatta', KATTA, 'g:katta'), buildLine('s_tesuto_muzukashikatta', KATTA, 'g:katta'), meaningOf('s_takakunakatta', KATTA, 'g:katta'), meaningOf('s_yokatta', KATTA, 'g:katta'), buildLine('s_takakunakatta', KATTA, 'g:katta'),
    choose({ tag: 'read', item: 'g:katta', cols: 1, prompt: 'Which one means “it was cold”?', opts: [{ jp: 'さむかったです', ok: true }, { jp: 'さむいでした' }, { jp: 'さむくないです' }], ok: 'Correct. Drop い, add かったです.', no: 'さむかったです. でした never follows an い-adjective.' }),
    sayIt({ id: 's_yokatta', cue: 'Your mother asks how the weekend was. Say it was good.', partner: { id: 's_dou_deshita', who: 'Mother' }, item: 'g:katta' }),
  ];
  return [
    dialogue('Mika’s weekly call home.', [['Mother', 'f', 's_dou_deshita'], ['Mika', 'f', 's_tesuto_muzukashikatta'], ['Mika', 'f', 's_samukatta']]),
    ...shuffle<Card>([
      recallSound(pick(J9, 1)[0]), recallLetter(pick([...J8, ...J9], 1)[0]), writeKana(pick(J9, 1)[0], 'free'), writeKana(pick(J8, 1)[0], 'free'),
      spell(pick(['atsui', 'samui'], 1)[0], 'pic'), spell(pick(ADJ3, 1)[0], 'audio'), spell(pick(ADJ1, 1)[0], 'audio'),
      buildLine(pick(OMO, 1)[0], OMO, 'g:adj'), meaningOf(pick(WEATHER, 1)[0], WEATHER, 'g:adj'), buildLine(pick(KATTA.slice(0, 4), 1)[0], KATTA, 'g:katta'), meaningOf(pick(KATTA, 1)[0], KATTA, 'g:katta'),
      meaningOf(pick(KUNAI, 1)[0], KUNAI, 'g:kunai'),
    ]),
    sayIt({ id: 's_eiga_omoshirokatta', cue: 'Last one: say the film was interesting.', scene: 'film', text: true, item: 'g:katta' }),
  ];
}

const NA1 = ['kirei', 'shizuka', 'nigiyaka', 'machi'], NA = ['s_machi_kirei', 's_shizukana_machi', 's_nigiyakana_machi', 's_kireina_hana', 's_toshokan_shizuka'];
const GENKI = ['s_genki_desuka', 's_hai_genki', 's_hima_janai', 's_ashita_hima', 's_shizuka_janai'], NAPAST = ['s_machi_kirei_deshita', 's_hima_janakatta', 's_nigiyaka_deshita', 's_genki_deshita'], J10 = [...'女男子'];
function chapter27(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(NA1, ['ookii', 'chiisai']), grammarNote('na', ['s_machi_kirei', 's_shizukana_machi', 's_kireina_hana']),
    practise(meaningOf('s_nigiyakana_machi', NA, 'g:na')), practise(buildLine('s_machi_kirei', NA, 'g:na')), practise(buildLine('s_kireina_hana', NA, 'g:na')),
    meaningOf('s_toshokan_shizuka', NA, 'g:na'), buildLine('s_shizukana_machi', NA, 'g:na'), meaningOf('s_kireina_hana', NA, 'g:na'), buildLine('s_toshokan_shizuka', NA, 'g:na'),
    choose({ tag: 'read', item: 'g:na', cols: 1, prompt: 'Which one means “a quiet town”?', opts: [{ jp: 'しずかな まち', ok: true }, { jp: 'しずかい まち' }, { jp: 'しずか まち' }], ok: 'Correct. な joins it to the thing.', no: 'しずかな まち: a な-adjective takes な before a thing.' }),
    ...shuffle([spell('kirei', 'pic'), spell('shizuka', 'audio'), spell('machi', 'pic')]),
  ];
  if (n === 1) return [...wordSet(['genki', 'hima'], NA1.slice(0, 3)),
    practise(meaningOf('s_genki_desuka', GENKI, 'g:na')), practise(buildLine('s_hima_janai', GENKI, 'g:na')),
    meaningOf('s_ashita_hima', GENKI, 'g:na'), buildLine('s_shizuka_janai', GENKI, 'g:na'), meaningOf('s_hima_janai', GENKI, 'g:na'), buildLine('s_ashita_hima', GENKI, 'g:na'), meaningOf('s_shizuka_janai', GENKI, 'g:na'),
    spell('genki', 'audio'), spell('hima', 'pic'),
    sayIt({ id: 's_hai_genki', cue: 'Aya asks how you are. Say you are fine.', partner: { id: 's_genki_desuka', who: 'Aya' }, item: 'g:na' }),
  ];
  if (n === 2) return [...kanaLesson(J10, [...J6, ...J7, ...J8, ...J9], base), ...J10.map((k) => practise(recallLetter(k))),
    choose({ tag: 'read', cols: 1, prompt: 'You are a man at a hot spring. Which curtain do you go through?', opts: [{ jp: '男', ok: true }, { jp: '女' }, { jp: '子' }], ok: 'Correct. 男 is man.', no: '男 (otoko) is man; 女 (onna) is woman.' }),
  ];
  if (n === 3) return [grammarNote('napast', ['s_machi_kirei_deshita', 's_hima_janakatta']),
    practise(meaningOf('s_nigiyaka_deshita', NAPAST, 'g:napast')), practise(buildLine('s_machi_kirei_deshita', NAPAST, 'g:napast')),
    meaningOf('s_hima_janakatta', NAPAST, 'g:napast'), buildLine('s_genki_deshita', NAPAST, 'g:napast'), meaningOf('s_genki_deshita', NAPAST, 'g:napast'), buildLine('s_hima_janakatta', NAPAST, 'g:napast'), meaningOf('s_machi_kirei_deshita', NAPAST, 'g:napast'),
    choose({ tag: 'read', item: 'g:napast', cols: 1, prompt: 'Which one means “it was quiet”?', opts: [{ jp: 'しずかでした', ok: true }, { jp: 'しずかかったです' }], ok: 'Correct. な-adjectives take でした.', no: 'しずかでした: な-adjectives change です, not their own ending.' }),
    sayIt({ id: 's_machi_kirei_deshita', cue: 'Tell Aya about your trip: the town was beautiful.', scene: 'pretty', text: true, item: 'g:napast' }),
  ];
  return [
    dialogue('Aya calls Mika after the trip.', [['Aya', 'f', 's_genki_desuka'], ['Mika', 'f', 's_hai_genki'], ['Mika', 'f', 's_machi_kirei_deshita'], ['Mika', 'f', 's_nigiyaka_deshita']]),
    ...shuffle<Card>([
      recallSound(pick(J10, 1)[0]), recallLetter(pick([...J9, ...J10], 1)[0]), writeKana(pick(J10, 1)[0], 'free'), writeKana(pick(J9, 1)[0], 'free'),
      spell(pick(NA1, 1)[0], 'pic'), spell(pick(['genki', 'hima'], 1)[0], 'audio'), spell(pick(ADJ3, 1)[0], 'pic'),
      buildLine(pick(NA, 1)[0], NA, 'g:na'), meaningOf(pick(GENKI, 1)[0], GENKI, 'g:na'), buildLine(pick(NAPAST, 1)[0], NAPAST, 'g:napast'), meaningOf(pick(NAPAST, 1)[0], NAPAST, 'g:napast'),
      meaningOf(pick(KATTA, 1)[0], KATTA, 'g:katta'),
    ]),
    sayIt({ id: 's_ashita_hima', cue: 'Last one: Aya asks if you are free tomorrow. You are.', scene: 'free', text: true, item: 'g:na' }),
  ];
}

const SUKI = ['s_sushi_suki', 's_niku_kirai', 's_ongaku_daisuki', 's_nani_suki', 's_koohii_amari_suki'], DONNA = ['s_donna_eiga', 's_omoshiroi_eiga_suki', 's_donna_machi', 's_donna_hito', 's_yasashii_hito'];
const TOTEMO = ['s_totemo_oishii', 's_totemo_kirei', 's_amari_takakunai', 's_amari_omoshirokunai'], LIKE = ['suki', 'kirai', 'daisuki'], J11 = [...'今私何'];
function chapter28(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(LIKE, ['kirei', 'genki']), grammarNote('suki', ['s_sushi_suki', 's_niku_kirai', 's_nani_suki']),
    practise(meaningOf('s_ongaku_daisuki', SUKI, 'g:suki')), practise(buildLine('s_sushi_suki', SUKI, 'g:suki')), practise(buildLine('s_niku_kirai', SUKI, 'g:suki')),
    meaningOf('s_koohii_amari_suki', SUKI, 'g:suki'), buildLine('s_ongaku_daisuki', SUKI, 'g:suki'), meaningOf('s_nani_suki', SUKI, 'g:suki'), buildLine('s_nani_suki', SUKI, 'g:suki'),
    ...shuffle([spell('suki', 'audio'), spell('kirai', 'pic'), spell('daisuki', 'audio')]),
    sayIt({ id: 's_sushi_suki', cue: 'Kenji asks what you like. Say you like sushi.', partner: { id: 's_nani_suki', who: 'Kenji' }, item: 'g:suki' }),
  ];
  if (n === 1) return [...wordSet(['donna'], LIKE), grammarNote('donna', ['s_donna_eiga', 's_omoshiroi_eiga_suki', 's_donna_machi']),
    practise(meaningOf('s_donna_hito', DONNA, 'g:donna')), practise(buildLine('s_donna_eiga', DONNA, 'g:donna')),
    meaningOf('s_yasashii_hito', DONNA, 'g:donna'), buildLine('s_omoshiroi_eiga_suki', DONNA, 'g:donna'), meaningOf('s_donna_machi', DONNA, 'g:donna'), buildLine('s_donna_hito', DONNA, 'g:donna'), meaningOf('s_omoshiroi_eiga_suki', DONNA, 'g:donna'),
    spell('donna', 'audio'),
    sayIt({ id: 's_omoshiroi_eiga_suki', cue: 'Kenji asks what kind of films you like. Say: funny ones.', partner: { id: 's_donna_eiga', who: 'Kenji' }, item: 'g:donna' }),
  ];
  if (n === 2) return [...kanaLesson(J11, [...J7, ...J8, ...J9, ...J10], base), ...J11.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['totemo'], ['takusan', 'yoku']), grammarNote('totemo', ['s_totemo_oishii', 's_amari_takakunai']),
    practise(meaningOf('s_totemo_kirei', TOTEMO, 'g:totemo')), practise(buildLine('s_amari_takakunai', TOTEMO, 'g:totemo')),
    meaningOf('s_amari_omoshirokunai', TOTEMO, 'g:totemo'), buildLine('s_totemo_oishii', TOTEMO, 'g:totemo'), meaningOf('s_totemo_oishii', TOTEMO, 'g:totemo'), buildLine('s_amari_omoshirokunai', TOTEMO, 'g:totemo'), meaningOf('s_amari_takakunai', TOTEMO, 'g:totemo'),
    choose({ tag: 'read', item: 'g:totemo', cols: 1, prompt: 'Which one is right?', opts: [{ jp: 'あまり たかくないです', ok: true }, { jp: 'あまり たかいです' }], ok: 'Correct. あまり goes with a negative.', no: 'あまり goes only with a negative: あまり たかくないです.' }),
    spell('totemo', 'pic'),
    sayIt({ id: 's_totemo_oishii', cue: 'Kenji made you ramen. Say it is very delicious.', scene: 'ramen', text: true, item: 'g:totemo' }),
  ];
  return [
    dialogue('Kenji’s questions.', [['Kenji', 'm', 's_nani_suki'], ['Mika', 'f', 's_sushi_suki'], ['Kenji', 'm', 's_donna_eiga'], ['Mika', 'f', 's_omoshiroi_eiga_suki']]),
    ...shuffle<Card>([
      recallSound(pick(J11, 1)[0]), recallLetter(pick([...J10, ...J11], 1)[0]), writeKana(pick(J11, 1)[0], 'free'), writeKana(pick(J10, 1)[0], 'free'),
      spell(pick(LIKE, 1)[0], 'pic'), spell(pick(['donna', 'totemo'], 1)[0], 'audio'), spell(pick(NA1, 1)[0], 'audio'),
      buildLine(pick(SUKI, 1)[0], SUKI, 'g:suki'), meaningOf(pick(SUKI, 1)[0], SUKI, 'g:suki'), buildLine(pick(DONNA, 1)[0], DONNA, 'g:donna'), meaningOf(pick(TOTEMO, 1)[0], TOTEMO, 'g:totemo'),
      meaningOf(pick(NAPAST, 1)[0], NAPAST, 'g:napast'),
    ]),
    sayIt({ id: 's_ongaku_daisuki', cue: 'Last one: say you love music.', scene: 'music', text: true, item: 'g:suki' }),
  ];
}

function chapter29(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_postcard', 'read', 'What is the town like?', 'Very beautiful', ['Very lively', 'Not very quiet'])), q('r_postcard', 'read', 'How was the weather yesterday?', 'Cold', ['Hot', 'Good']),
    q('r_postcard', 'read', 'How was the ramen?', 'Delicious', ['Expensive', 'Cheap']),
    practise(q('r_likes', 'read', 'What does Kenji love?', 'Films', ['Music', 'Sushi'])), q('r_likes', 'read', 'What kind of films does he like?', 'Funny ones', ['Old ones', 'Quiet ones']),
    q('r_likes', 'read', 'What does he dislike?', 'Coffee', ['Films', 'Tea']),
    practise(q('r_town', 'read', 'What is her town like?', 'Quiet', ['Lively', 'Big'])), q('r_town', 'read', 'What is there not much of?', 'Restaurants', ['Banks', 'Libraries']),
  ];
  if (n === 1) return [
    practise(q('r_postcard', 'hear', 'What is big?', 'The mountains', ['The town', 'The ramen'])), q('r_postcard', 'hear', 'What was delicious?', 'The ramen', ['The coffee', 'The sushi']),
    practise(q('r_likes', 'hear', 'What does Kenji dislike?', 'Coffee', ['Films', 'Ramen'])), q('r_town', 'hear', 'What is there in her town?', 'A bank and a library', ['A park and a school', 'A station and a bank']),
    meaningOf(pick(KATTA, 1)[0], KATTA, 'g:katta'), meaningOf(pick(NA, 1)[0], NA, 'g:na'), meaningOf(pick(SUKI, 1)[0], SUKI, 'g:suki'), meaningOf(pick(DONNA, 1)[0], DONNA, 'g:donna'),
  ];
  if (n === 2) return [
    dialogue('Mika describes her home town.', [['Kenji', 'm', 's_donna_machi'], ['Mika', 'f', 's_shizukana_machi'], ['Mika', 'f', 's_totemo_kirei']]),
    practise(buildLine('s_shizukana_machi', NA, 'g:na')), buildLine('s_totemo_kirei', TOTEMO, 'g:totemo'), buildLine('s_sushi_suki', SUKI, 'g:suki'),
    sayIt({ id: 's_shizukana_machi', cue: 'Kenji asks what kind of town you come from. Say: a quiet town.', partner: { id: 's_donna_machi', who: 'Kenji' }, item: 'g:na' }),
    sayIt({ id: 's_ie_ookii', cue: 'Say your house is big.', scene: 'big', text: true, item: 'g:adj' }),
    sayIt({ id: 's_samukatta', cue: 'Say it was cold yesterday.', scene: 'cold', text: true, item: 'g:katta' }),
    sayIt({ id: 's_ongaku_daisuki', cue: 'Say you love music.', scene: 'music', text: true, item: 'g:suki' }),
  ];
  const J = [...J8, ...J9, ...J10, ...J11];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...ADJ1, ...ADJ2, 'atsui', 'samui', ...ADJ3, ...NA1, 'genki', 'hima', ...LIKE, 'donna', 'totemo'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(ADJ, 1)[0], ADJ, 'g:adj'), meaningOf(pick(KUNAI, 1)[0], KUNAI, 'g:kunai'), buildLine(pick(KATTA.slice(0, 4), 1)[0], KATTA, 'g:katta'), meaningOf(pick(NA, 1)[0], NA, 'g:na'),
      buildLine(pick(NAPAST, 1)[0], NAPAST, 'g:napast'), meaningOf(pick(SUKI, 1)[0], SUKI, 'g:suki'), buildLine(pick(DONNA, 1)[0], DONNA, 'g:donna'), meaningOf(pick(TOTEMO, 1)[0], TOTEMO, 'g:totemo'),
    ]),
    sayIt({ id: 's_yokatta', cue: 'Last one: the term is over. Say it was good.', scene: 'good', item: 'g:katta' }),
  ];
}

const TE1 = ['s_mado_akete', 's_doa_shimete', 's_mite_kudasai', 's_tabete_kudasai', 's_okite_kudasai'], TE2 = ['s_matte', 's_suwatte', 's_tatte', 's_yonde', 's_kaite', 's_kiite'];
const MICHI = ['s_migi_magatte', 's_hidari_magatte', 's_massugu', 's_kite_kudasai', 's_benkyou_shite'], V3 = ['machimasu', 'suwarimasu', 'tachimasu', 'kakimasu'], DIR = ['migi', 'hidari', 'massugu', 'magarimasu'], J12 = [...'右左外'];
const teQ = (item: string, verb: string, right: string, wrong: string[]) => choose({ tag: 'read', item, cols: 1, prompt: `What is the て form of ${verb}?`, opts: shuffle([{ jp: right, ok: true }, ...wrong.map((jp) => ({ jp }))]), ok: `Correct: ${right}.`, no: `${verb} becomes ${right}.` });
function chapter30(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['akemasu', 'shimemasu', 'mado'], ['doa', 'tabemasu']), grammarNote('te', ['s_mado_akete', 's_doa_shimete', 's_mite_kudasai']),
    practise(meaningOf('s_tabete_kudasai', TE1, 'g:te')), practise(buildLine('s_mado_akete', TE1, 'g:te')), practise(teQ('g:te', 'たべます', 'たべて', ['たべまして', 'たべって'])),
    meaningOf('s_okite_kudasai', TE1, 'g:te'), buildLine('s_doa_shimete', TE1, 'g:te'), meaningOf('s_mite_kudasai', TE1, 'g:te'), buildLine('s_okite_kudasai', TE1, 'g:te'),
    teQ('g:te', 'あけます', 'あけて', ['あけって', 'あいて']), ...shuffle([spell('akemasu', 'audio'), spell('shimemasu', 'pic'), spell('mado', 'pic')]),
    sayIt({ id: 's_mado_akete', cue: 'The room is hot. Ask a student to open the window.', scene: 'openwin', text: true, item: 'g:te' }),
  ];
  if (n === 1) return [...wordSet(V3, ['akemasu', 'shimemasu']), grammarNote('teu', ['s_matte', 's_yonde', 's_kaite']),
    practise(meaningOf('s_suwatte', TE2, 'g:teu')), practise(buildLine('s_matte', TE2, 'g:teu')), practise(teQ('g:teu', 'まちます', 'まって', ['まちて', 'まんで'])), practise(teQ('g:teu', 'よみます', 'よんで', ['よみて', 'よって'])),
    meaningOf('s_kiite', TE2, 'g:teu'), buildLine('s_kaite', TE2, 'g:teu'), meaningOf('s_tatte', TE2, 'g:teu'), buildLine('s_yonde', TE2, 'g:teu'), meaningOf('s_yonde', TE2, 'g:teu'),
    teQ('g:teu', 'かきます', 'かいて', ['かって', 'かきて']), teQ('g:teu', 'すわります', 'すわって', ['すわりて', 'すわんで']),
    ...shuffle([spell('machimasu', 'audio'), spell('kakimasu', 'pic'), spell('suwarimasu', 'audio')]),
    sayIt({ id: 's_suwatte', cue: 'A guest arrives. Ask them to sit down.', scene: 'sitdown', text: true, item: 'g:teu' }),
  ];
  if (n === 2) return [...kanaLesson(J12, [...J8, ...J9, ...J10, ...J11], base), ...J12.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(DIR, V3), grammarNote('teirr', ['s_migi_magatte', 's_massugu', 's_benkyou_shite']),
    practise(meaningOf('s_hidari_magatte', MICHI, 'g:teirr')), practise(buildLine('s_migi_magatte', MICHI, 'g:teirr')), practise(teQ('g:teirr', 'いきます', 'いって', ['いきて', 'いいて'])),
    meaningOf('s_massugu', MICHI, 'g:teirr'), buildLine('s_kite_kudasai', MICHI, 'g:teirr'), meaningOf('s_benkyou_shite', MICHI, 'g:teirr'), buildLine('s_hidari_magatte', MICHI, 'g:teirr'), meaningOf('s_kite_kudasai', MICHI, 'g:teirr'),
    teQ('g:teirr', 'します', 'して', ['しって', 'すて']), ...shuffle([spell('migi', 'pic'), spell('hidari', 'audio'), spell('massugu', 'pic')]),
    sayIt({ id: 's_migi_magatte', cue: 'You are in a taxi. Ask the driver to turn right.', scene: 'right', text: true, item: 'g:teirr' }),
  ];
  return [
    dialogue('Mika helps with the children’s class.', [['Mr Katō', 'm', 's_suwatte'], ['Mika', 'f', 's_kiite'], ['Mika', 'f', 's_mado_akete']]),
    ...shuffle<Card>([
      recallSound(pick(J12, 1)[0]), recallLetter(pick(J12, 1)[0]), writeKana(pick(J12, 1)[0], 'free'), writeKana(pick(J11, 1)[0], 'free'),
      spell(pick(V3, 1)[0], 'pic'), spell(pick(DIR, 1)[0], 'audio'), spell(pick(['akemasu', 'shimemasu', 'mado'], 1)[0], 'pic'),
      buildLine(pick(TE1, 1)[0], TE1, 'g:te'), meaningOf(pick(TE2, 1)[0], TE2, 'g:teu'), buildLine(pick(TE2, 1)[0], TE2, 'g:teu'), meaningOf(pick(MICHI, 1)[0], MICHI, 'g:teirr'),
      pick([teQ('g:teu', 'ききます', 'きいて', ['きって', 'ききて']), teQ('g:teu', 'たちます', 'たって', ['たちて', 'たんで'])], 1)[0],
    ]),
    sayIt({ id: 's_matte', cue: 'Last one: a friend is leaving too fast. Ask them to wait a moment.', scene: 'waiting', text: true, item: 'g:teu' }),
  ];
}

const TEMO = ['s_shashin_totte', 's_haitte_ii', 's_pen_tsukatte', 's_ee_douzo', 's_hai_iidesuyo', 's_terebi_mitemo'], TEWA = ['s_totte_wa', 's_haitte_wa', 's_tabete_wa', 's_tsukatte_wa'];
const KARA = ['s_tesuto_kara', 's_samui_kara', 's_hima_kara', 's_doushite', 's_arubaito_kara'], V4 = ['torimasu', 'hairimasu', 'tsukaimasu'], J13 = [...'東西南'];
function chapter31(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(V4, ['akemasu', 'kakimasu']), grammarNote('temo', ['s_shashin_totte', 's_ee_douzo', 's_hai_iidesuyo']),
    practise(meaningOf('s_haitte_ii', TEMO, 'g:temo')), practise(buildLine('s_shashin_totte', TEMO, 'g:temo')), practise(buildLine('s_pen_tsukatte', TEMO, 'g:temo')),
    meaningOf('s_terebi_mitemo', TEMO, 'g:temo'), buildLine('s_haitte_ii', TEMO, 'g:temo'), meaningOf('s_pen_tsukatte', TEMO, 'g:temo'), buildLine('s_terebi_mitemo', TEMO, 'g:temo'),
    teQ('g:temo', 'つかいます', 'つかって', ['つかいて', 'つかんで']), ...shuffle([spell('torimasu', 'pic'), spell('hairimasu', 'audio'), spell('tsukaimasu', 'pic')]),
    sayIt({ id: 's_ee_douzo', cue: 'A visitor asks if they may take a photo. Say yes, go ahead.', partner: { id: 's_shashin_totte', who: 'Visitor' }, item: 'g:temo' }),
  ];
  if (n === 1) return [grammarNote('tewa', ['s_totte_wa', 's_tabete_wa']),
    practise(meaningOf('s_haitte_wa', TEWA, 'g:tewa')), practise(buildLine('s_totte_wa', TEWA, 'g:tewa')),
    meaningOf('s_tabete_wa', TEWA, 'g:tewa'), buildLine('s_tsukatte_wa', TEWA, 'g:tewa'), meaningOf('s_totte_wa', TEWA, 'g:tewa'), buildLine('s_tabete_wa', TEWA, 'g:tewa'), meaningOf('s_tsukatte_wa', TEWA, 'g:tewa'),
    choose({ tag: 'read', item: 'g:tewa', cols: 1, prompt: 'Which one says it is allowed?', opts: [{ jp: 'はいっても いいです', ok: true }, { jp: 'はいっては いけません' }], ok: 'Correct. ても いい is permission; ては いけません forbids it.', no: 'はいっても いいです allows it. ては いけません means you must not.' }),
    sayIt({ id: 's_tabete_wa', cue: 'You work in a museum. Tell a visitor they must not eat here.', scene: 'nophoto', text: true, item: 'g:tewa' }),
  ];
  if (n === 2) return [...kanaLesson(J13, [...J9, ...J10, ...J11, ...J12], base), ...J13.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [grammarNote('kara', ['s_samui_kara', 's_doushite', 's_arubaito_kara']),
    practise(meaningOf('s_tesuto_kara', KARA, 'g:kara')), practise(buildLine('s_hima_kara', KARA, 'g:kara')), practise(buildLine('s_arubaito_kara', KARA, 'g:kara')),
    meaningOf('s_samui_kara', KARA, 'g:kara'), buildLine('s_tesuto_kara', KARA, 'g:kara'), meaningOf('s_hima_kara', KARA, 'g:kara'), buildLine('s_samui_kara', KARA, 'g:kara'),
    sayIt({ id: 's_arubaito_kara', cue: 'Aya asks why you can’t come. Because you have work.', partner: { id: 's_doushite', who: 'Aya' }, item: 'g:kara' }),
  ];
  return [
    dialogue('At the temple.', [['Mika', 'f', 's_shashin_totte'], ['Monk', 'm', 's_totte_wa'], ['Mika', 'f', 's_doushite'], ['Aya', 'f', 's_tabete_wa']]),
    ...shuffle<Card>([
      recallSound(pick(J13, 1)[0]), recallLetter(pick([...J12, ...J13], 1)[0]), writeKana(pick(J13, 1)[0], 'free'), writeKana(pick(J12, 1)[0], 'free'),
      spell(pick(V4, 1)[0], 'pic'), spell(pick(V3, 1)[0], 'audio'), spell(pick(DIR, 1)[0], 'pic'),
      buildLine(pick(TEMO.slice(0, 3), 1)[0], TEMO, 'g:temo'), meaningOf(pick(TEMO, 1)[0], TEMO, 'g:temo'), buildLine(pick(TEWA, 1)[0], TEWA, 'g:tewa'), meaningOf(pick(TEWA, 1)[0], TEWA, 'g:tewa'),
      buildLine(pick(KARA.slice(0, 3), 1)[0], KARA, 'g:kara'), meaningOf(pick(MICHI, 1)[0], MICHI, 'g:teirr'),
    ]),
    sayIt({ id: 's_haitte_ii', cue: 'Last one: you are at a door. Ask if you may come in.', scene: 'enter', text: true, item: 'g:temo' }),
  ];
}

const SEQ = ['s_okite_tabete', 's_shawaa_abite', 's_toshokan_itte', 's_uchi_kaette', 's_kouen_itte'], OFFER = ['s_mochimashouka', 's_tetsudaimashouka', 's_onegaishimasu', 's_mado_akemashouka', 's_daijoubu'];
const KASU = ['s_nooto_kashite', 's_pen_karitemo', 's_hon_karimashita', 's_kasa_kashimashouka'], J14 = [...'北学国'];
function chapter32(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['shawaa', 'abimasu'], ['okimasu', 'nemasu']), grammarNote('tesq', ['s_okite_tabete', 's_shawaa_abite', 's_uchi_kaette']),
    practise(meaningOf('s_toshokan_itte', SEQ, 'g:tesq')), practise(buildLine('s_okite_tabete', SEQ, 'g:tesq')), practise(buildLine('s_shawaa_abite', SEQ, 'g:tesq')),
    meaningOf('s_kouen_itte', SEQ, 'g:tesq'), buildLine('s_toshokan_itte', SEQ, 'g:tesq'), meaningOf('s_uchi_kaette', SEQ, 'g:tesq'), buildLine('s_kouen_itte', SEQ, 'g:tesq'), meaningOf('s_shawaa_abite', SEQ, 'g:tesq'),
    spell('shawaa', 'pic'), spell('abimasu', 'audio'),
    sayIt({ id: 's_okite_tabete', cue: 'Tell a friend your morning: you get up and eat breakfast.', scene: 'breakfast', text: true, item: 'g:tesq' }),
  ];
  if (n === 1) return [...wordSet(['tetsudaimasu', 'mochimasu'], ['shawaa', 'abimasu']), grammarNote('mashouka', ['s_mochimashouka', 's_onegaishimasu', 's_daijoubu']),
    practise(meaningOf('s_tetsudaimashouka', OFFER, 'g:mashouka')), practise(buildLine('s_mado_akemashouka', OFFER, 'g:mashouka')),
    meaningOf('s_mochimashouka', OFFER, 'g:mashouka'), meaningOf('s_daijoubu', OFFER, 'g:mashouka'), buildLine('s_tetsudaimashouka', OFFER, 'g:mashouka'), meaningOf('s_mado_akemashouka', OFFER, 'g:mashouka'),
    spell('mochimasu', 'pic'), spell('tetsudaimasu', 'audio'),
    sayIt({ id: 's_onegaishimasu', cue: 'Kenji offers to carry your bag. Accept.', partner: { id: 's_mochimashouka', who: 'Kenji' }, item: 'g:mashouka' }),
  ];
  if (n === 2) return [...kanaLesson(J14, [...J10, ...J11, ...J12, ...J13], base), ...J14.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kashimasu', 'karimasu'], ['mochimasu', 'tsukaimasu']),
    practise(meaningOf('s_nooto_kashite', KASU, 'g:temo')), practise(buildLine('s_pen_karitemo', KASU, 'g:temo')),
    meaningOf('s_hon_karimashita', KASU, 'g:mashita'), buildLine('s_nooto_kashite', KASU, 'g:te'), meaningOf('s_kasa_kashimashouka', KASU, 'g:mashouka'), buildLine('s_hon_karimashita', KASU, 'g:mashita'), meaningOf('s_pen_karitemo', KASU, 'g:temo'),
    choose({ tag: 'read', cols: 1, prompt: 'You want to use a classmate’s pen. Which do you say?', opts: [{ jp: 'ペンを かりても いいですか', ok: true }, { jp: 'ペンを かしても いいですか' }], ok: 'Correct. You borrow: かります.', no: 'You are borrowing, so かります: ペンを かりても いいですか. かします is to lend.' }),
    spell('kashimasu', 'audio'), spell('karimasu', 'pic'),
    sayIt({ id: 's_nooto_kashite', cue: 'You missed a class. Ask a friend to lend you their notebook.', scene: 'lending', text: true, item: 'g:te' }),
  ];
  return [
    dialogue('Moving day.', [['Kenji', 'm', 's_mochimashouka'], ['Aya', 'f', 's_onegaishimasu'], ['Kenji', 'm', 's_nooto_kashite'], ['Mika', 'f', 's_hai_iidesuyo']]),
    ...shuffle<Card>([
      recallSound(pick(J14, 1)[0]), recallLetter(pick([...J13, ...J14], 1)[0]), writeKana(pick(J14, 1)[0], 'free'), writeKana(pick(J13, 1)[0], 'free'),
      spell(pick(['shawaa', 'abimasu', 'tetsudaimasu', 'mochimasu'], 1)[0], 'pic'), spell(pick(['kashimasu', 'karimasu'], 1)[0], 'audio'), spell(pick(V4, 1)[0], 'pic'),
      buildLine(pick(SEQ, 1)[0], SEQ, 'g:tesq'), meaningOf(pick(SEQ, 1)[0], SEQ, 'g:tesq'), buildLine(pick(['s_mochimashouka', 's_tetsudaimashouka', 's_mado_akemashouka'], 1)[0], OFFER, 'g:mashouka'), meaningOf(pick(OFFER, 1)[0], OFFER, 'g:mashouka'),
      meaningOf(pick(KASU, 1)[0], KASU, 'g:temo'), meaningOf(pick(KARA, 1)[0], KARA, 'g:kara'),
    ]),
    sayIt({ id: 's_tetsudaimashouka', cue: 'Last one: your neighbour has heavy shopping. Offer to help.', scene: 'helping', text: true, item: 'g:mashouka' }),
  ];
}

function chapter33(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_sign', 'read', 'What must you not do here?', 'Take photos', ['Go in', 'Sit down'])), q('r_sign', 'read', 'What else is not allowed?', 'Eating', ['Talking', 'Writing']),
    q('r_sign', 'read', 'May you go in?', 'Yes', ['No', 'Only on Sunday']),
    practise(q('r_morning', 'read', 'What does she do after getting up?', 'Takes a shower', ['Eats breakfast', 'Goes to school'])), q('r_morning', 'read', 'What time does she get up?', 'At seven', ['At six', 'At nine']),
    q('r_morning', 'read', 'Where does she go after breakfast?', 'To school', ['To the library', 'To the park']),
    practise(q('r_way', 'read', 'Where do you turn right?', 'In front of the bank', ['At the station', 'Next to the park'])), q('r_way', 'read', 'Which side is the library on?', 'The left', ['The right', 'Straight ahead']),
  ];
  if (n === 1) return [
    practise(q('r_sign', 'hear', 'What may you do?', 'Go in', ['Take photos', 'Eat'])), q('r_morning', 'hear', 'What does she do before school?', 'Eats breakfast', ['Reads books', 'Plays tennis']),
    practise(q('r_way', 'hear', 'Which way do you turn?', 'Right', ['Left', 'You don’t turn'])), q('r_way', 'hear', 'What is on the left?', 'The library', ['The bank', 'The station']),
    meaningOf(pick(TE2, 1)[0], TE2, 'g:teu'), meaningOf(pick(TEMO, 1)[0], TEMO, 'g:temo'), meaningOf(pick(SEQ, 1)[0], SEQ, 'g:tesq'), meaningOf(pick(KARA, 1)[0], KARA, 'g:kara'),
  ];
  if (n === 2) return [
    dialogue('A tourist asks Mika the way.', [['Tourist', 'm', 's_kouen_doko'], ['Mika', 'f', 's_massugu'], ['Mika', 'f', 's_migi_magatte']]),
    practise(buildLine('s_massugu', MICHI, 'g:teirr')), buildLine('s_shashin_totte', TEMO, 'g:temo'), buildLine('s_tetsudaimashouka', OFFER, 'g:mashouka'),
    sayIt({ id: 's_hidari_magatte', cue: 'Tell the tourist to turn left.', scene: 'left', text: true, item: 'g:teirr' }),
    sayIt({ id: 's_shashin_totte', cue: 'Ask if you may take a photo.', scene: 'takephoto', text: true, item: 'g:temo' }),
    sayIt({ id: 's_mochimashouka', cue: 'Offer to carry an old man’s bag.', scene: 'carrying', text: true, item: 'g:mashouka' }),
    sayIt({ id: 's_arubaito_kara', cue: 'Aya asks why you can’t come. Give the reason: work.', partner: { id: 's_doushite', who: 'Aya' }, item: 'g:kara' }),
  ];
  const J = [...J12, ...J13, ...J14];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(['akemasu', 'shimemasu', 'mado', ...V3, ...DIR, ...V4, 'shawaa', 'tetsudaimasu', 'mochimasu', 'kashimasu', 'karimasu'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TE1, 1)[0], TE1, 'g:te'), meaningOf(pick(TE2, 1)[0], TE2, 'g:teu'), buildLine(pick(MICHI, 1)[0], MICHI, 'g:teirr'), meaningOf(pick(TEMO, 1)[0], TEMO, 'g:temo'),
      buildLine(pick(TEWA, 1)[0], TEWA, 'g:tewa'), meaningOf(pick(KARA, 1)[0], KARA, 'g:kara'), buildLine(pick(SEQ, 1)[0], SEQ, 'g:tesq'), meaningOf(pick(OFFER, 1)[0], OFFER, 'g:mashouka'),
    ]),
    sayIt({ id: 's_kiite', cue: 'Last one: you are the teacher now. Ask the class to listen carefully.', scene: 'classroom', item: 'g:teu' }),
  ];
}

const TEIRU = ['s_ima_terebi', 's_nani_shiteimasu', 's_hon_yondeimasu', 's_ame_futteimasu', 's_aya_matteimasu'], FAMS = ['s_kazoku_shashin', 's_chichi_terebi', 's_haha_hon', 's_ani_tenisu', 's_okaasan_genki'];
const STATE = ['s_tokyo_sundeimasu', 's_ginkou_hataraite', 's_ane_kekkon', 's_doko_sundeimasu'], FAMW = ['chichi', 'haha', 'ani', 'ane', 'kazoku'], LIVEW = ['sumimasu', 'hatarakimasu', 'kekkon'], J15 = [...'父母友'];
function chapter34(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['ame'], ['mado', 'shawaa']), grammarNote('teiru', ['s_ima_terebi', 's_hon_yondeimasu', 's_ame_futteimasu']),
    practise(meaningOf('s_nani_shiteimasu', TEIRU, 'g:teiru')), practise(buildLine('s_ima_terebi', TEIRU, 'g:teiru')), practise(buildLine('s_ame_futteimasu', TEIRU, 'g:teiru')),
    meaningOf('s_aya_matteimasu', TEIRU, 'g:teiru'), buildLine('s_hon_yondeimasu', TEIRU, 'g:teiru'), meaningOf('s_ame_futteimasu', TEIRU, 'g:teiru'), buildLine('s_aya_matteimasu', TEIRU, 'g:teiru'), meaningOf('s_hon_yondeimasu', TEIRU, 'g:teiru'),
    spell('ame', 'pic'),
    sayIt({ id: 's_hon_yondeimasu', cue: 'Aya asks what you are doing now. You are reading a book.', partner: { id: 's_nani_shiteimasu', who: 'Aya' }, item: 'g:teiru' }),
  ];
  if (n === 1) return [...wordSet(FAMW, ['ame', 'shawaa']), grammarNote('kazoku', ['s_kazoku_shashin', 's_chichi_terebi', 's_okaasan_genki']),
    practise(meaningOf('s_haha_hon', FAMS, 'g:kazoku')), practise(buildLine('s_chichi_terebi', FAMS, 'g:kazoku')),
    practise(choose({ tag: 'read', item: 'g:kazoku', cols: 1, prompt: 'You tell a colleague about your own mother. Which word?', opts: [{ jp: 'はは', ok: true }, { jp: 'おかあさん' }], ok: 'Correct. はは for your own mother when talking to others.', no: 'For your own mother, use the plain はは. おかあさん is for someone else’s.' })),
    meaningOf('s_ani_tenisu', FAMS, 'g:kazoku'), buildLine('s_haha_hon', FAMS, 'g:kazoku'), meaningOf('s_okaasan_genki', FAMS, 'g:kazoku'), buildLine('s_kazoku_shashin', FAMS, 'g:kazoku'),
    choose({ tag: 'read', item: 'g:kazoku', cols: 1, prompt: 'You ask Kenji about his father. Which word?', opts: [{ jp: 'おとうさん', ok: true }, { jp: 'ちち' }], ok: 'Correct. Someone else’s father is おとうさん.', no: 'ちち is only your own father. Kenji’s father is おとうさん.' }),
    ...shuffle([spell('chichi', 'pic'), spell('haha', 'audio'), spell('ani', 'pic'), spell('ane', 'audio'), spell('kazoku', 'pic')]),
    sayIt({ id: 's_chichi_terebi', cue: 'On the call, tell Aya what your father is doing: watching TV.', scene: 'father', text: true, item: 'g:kazoku' }),
  ];
  if (n === 2) return [...kanaLesson(J15, [...J11, ...J12, ...J13, ...J14], base), ...J15.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(LIVEW, FAMW.slice(0, 2)), grammarNote('teiru2', ['s_tokyo_sundeimasu', 's_ginkou_hataraite', 's_ane_kekkon']),
    practise(meaningOf('s_doko_sundeimasu', STATE, 'g:teiru2')), practise(buildLine('s_tokyo_sundeimasu', STATE, 'g:teiru2')), practise(buildLine('s_ginkou_hataraite', STATE, 'g:teiru2')),
    meaningOf('s_ane_kekkon', STATE, 'g:teiru2'), buildLine('s_doko_sundeimasu', STATE, 'g:teiru2'), meaningOf('s_ginkou_hataraite', STATE, 'g:teiru2'), buildLine('s_ane_kekkon', STATE, 'g:teiru2'),
    choose({ tag: 'read', item: 'g:teiru2', cols: 1, prompt: 'Which particle? ぎんこう＿ はたらいています', opts: [{ jp: 'で', ok: true }, { jp: 'に' }], ok: 'Correct. You work で a place, but live に it.', no: 'Work takes で: ぎんこうで はたらいています. すんでいます takes に.' }),
    ...shuffle([spell('sumimasu', 'audio'), spell('hatarakimasu', 'pic'), spell('kekkon', 'pic')]),
    sayIt({ id: 's_tokyo_sundeimasu', cue: 'Kenji asks where you live. You live in Tokyo.', partner: { id: 's_doko_sundeimasu', who: 'Kenji' }, item: 'g:teiru2' }),
  ];
  return [
    dialogue('The rainy weekend call.', [['Aya', 'f', 's_nani_shiteimasu'], ['Mika', 'f', 's_hon_yondeimasu'], ['Mika', 'f', 's_ame_futteimasu'], ['Kenji', 'm', 's_okaasan_genki']]),
    ...shuffle<Card>([
      recallSound(pick(J15, 1)[0]), recallLetter(pick([...J14, ...J15], 1)[0]), writeKana(pick(J15, 1)[0], 'free'), writeKana(pick(J14, 1)[0], 'free'),
      spell(pick(FAMW, 1)[0], 'pic'), spell(pick(LIVEW, 1)[0], 'audio'), spell('ame', 'pic'),
      buildLine(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'), meaningOf(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'), buildLine(pick(FAMS, 1)[0], FAMS, 'g:kazoku'), meaningOf(pick(FAMS, 1)[0], FAMS, 'g:kazoku'),
      buildLine(pick(STATE, 1)[0], STATE, 'g:teiru2'), meaningOf(pick(STATE, 1)[0], STATE, 'g:teiru2'),
    ]),
    sayIt({ id: 's_ima_terebi', cue: 'Last one: your friend calls. Say you are watching TV right now.', scene: 'family', text: true, item: 'g:teiru' }),
  ];
}

const LOOK = ['s_kami_nagai', 's_se_takai', 's_me_ookii', 's_kami_mijikai'], KUTE = ['s_yasashikute', 's_wakakute', 's_kirei_de', 's_kawaikute', 's_yasukute'];
const NINI = ['s_eiga_mini', 's_kaimono_ni', 's_hon_kari_ni', 's_tabe_ni'], BODY = ['kami', 'me', 'se', 'nagai', 'mijikai'], J16 = [...'高安長'];
function chapter35(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(BODY, FAMW.slice(2, 4)), grammarNote('gaga', ['s_kami_nagai', 's_se_takai', 's_me_ookii']),
    practise(meaningOf('s_kami_mijikai', LOOK, 'g:gaga')), practise(buildLine('s_kami_nagai', LOOK, 'g:gaga')), practise(buildLine('s_se_takai', LOOK, 'g:gaga')),
    meaningOf('s_me_ookii', LOOK, 'g:gaga'), buildLine('s_kami_mijikai', LOOK, 'g:gaga'), meaningOf('s_se_takai', LOOK, 'g:gaga'), buildLine('s_me_ookii', LOOK, 'g:gaga'),
    ...shuffle([spell('kami', 'pic'), spell('me', 'audio'), spell('se', 'pic'), spell('nagai', 'audio'), spell('mijikai', 'pic')]),
    sayIt({ id: 's_kami_nagai', cue: 'Describe Aya to a friend: she has long hair.', scene: 'hair', text: true, item: 'g:gaga' }),
  ];
  if (n === 1) return [...wordSet(['wakai', 'kawaii'], ['nagai', 'mijikai']), grammarNote('kute', ['s_yasashikute', 's_kirei_de', 's_yasukute']),
    practise(meaningOf('s_wakakute', KUTE, 'g:kute')), practise(buildLine('s_yasashikute', KUTE, 'g:kute')), practise(buildLine('s_kirei_de', KUTE, 'g:kute')),
    meaningOf('s_kawaikute', KUTE, 'g:kute'), buildLine('s_yasukute', KUTE, 'g:kute'), meaningOf('s_kirei_de', KUTE, 'g:kute'), buildLine('s_wakakute', KUTE, 'g:kute'), meaningOf('s_yasukute', KUTE, 'g:kute'),
    practise(choose({ tag: 'read', item: 'g:kute', cols: 1, prompt: 'Join them: たかい + おいしい', opts: [{ jp: 'たかくて おいしい', ok: true }, { jp: 'たかいで おいしい' }, { jp: 'たかで おいしい' }], ok: 'Correct. い-adjectives drop い and add くて.', no: 'たかい is an い-adjective: drop い, add くて → たかくて.' })),
    choose({ tag: 'read', item: 'g:kute', cols: 1, prompt: 'Join them: しずか + きれい', opts: [{ jp: 'しずかで きれい', ok: true }, { jp: 'しずかくて きれい' }], ok: 'Correct. な-adjectives add で.', no: 'しずか is a な-adjective, so it takes で: しずかで.' }),
    spell('wakai', 'audio'), spell('kawaii', 'pic'),
    sayIt({ id: 's_yasashikute', cue: 'Aya asks what her boyfriend is like. Say he is kind and funny.', scene: 'portrait', text: true, item: 'g:kute' }),
  ];
  if (n === 2) return [...kanaLesson(J16, [...J12, ...J13, ...J14, ...J15], base), ...J16.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kaimono'], ['wakai', 'kawaii']), grammarNote('nini', ['s_eiga_mini', 's_kaimono_ni', 's_hon_kari_ni']),
    practise(meaningOf('s_tabe_ni', NINI, 'g:nini')), practise(buildLine('s_eiga_mini', NINI, 'g:nini')), practise(buildLine('s_kaimono_ni', NINI, 'g:nini')),
    meaningOf('s_hon_kari_ni', NINI, 'g:nini'), buildLine('s_tabe_ni', NINI, 'g:nini'), meaningOf('s_eiga_mini', NINI, 'g:nini'), buildLine('s_hon_kari_ni', NINI, 'g:nini'),
    choose({ tag: 'read', item: 'g:nini', cols: 1, prompt: 'I am going to eat: たべ＿ いきます', opts: [{ jp: 'に', ok: true }, { jp: 'を' }, { jp: 'で' }], ok: 'Correct. Stem + に + いきます.', no: 'Purpose takes に: たべに いきます.' }),
    spell('kaimono', 'pic'),
    sayIt({ id: 's_eiga_mini', cue: 'Kenji asks about your weekend. Say you are going to see a film.', scene: 'shopping', text: true, item: 'g:nini' }),
  ];
  return [
    dialogue('Gossip about the new boyfriend.', [['Mika', 'f', 's_se_takai'], ['Aya', 'f', 's_kami_mijikai'], ['Aya', 'f', 's_yasashikute'], ['Aya', 'f', 's_eiga_mini']]),
    ...shuffle<Card>([
      recallSound(pick(J16, 1)[0]), recallLetter(pick([...J15, ...J16], 1)[0]), writeKana(pick(J16, 1)[0], 'free'), writeKana(pick(J15, 1)[0], 'free'),
      spell(pick(BODY, 1)[0], 'pic'), spell(pick(['wakai', 'kawaii', 'kaimono'], 1)[0], 'audio'), spell(pick(FAMW, 1)[0], 'pic'),
      buildLine(pick(LOOK, 1)[0], LOOK, 'g:gaga'), meaningOf(pick(LOOK, 1)[0], LOOK, 'g:gaga'), buildLine(pick(KUTE, 1)[0], KUTE, 'g:kute'), meaningOf(pick(KUTE, 1)[0], KUTE, 'g:kute'),
      buildLine(pick(NINI, 1)[0], NINI, 'g:nini'), meaningOf(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'),
    ]),
    sayIt({ id: 's_kaimono_ni', cue: 'Last one: tell Aya you are going shopping.', scene: 'shopping', text: true, item: 'g:nini' }),
  ];
}

const NIN = ['s_kazoku_yonin', 's_kyoudai_futari', 's_nannin', 's_hitori_desu', 's_gonin_kazoku'], J17 = [...'新書毎'];
function chapter36(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['hitori', 'futari', 'kyoudai'], ['kazoku', 'ani']), grammarNote('nin', ['s_kazoku_yonin', 's_kyoudai_futari', 's_nannin']),
    practise(meaningOf('s_hitori_desu', NIN, 'g:nin')), practise(buildLine('s_kazoku_yonin', NIN, 'g:nin')), practise(buildLine('s_kyoudai_futari', NIN, 'g:nin')),
    meaningOf('s_gonin_kazoku', NIN, 'g:nin'), buildLine('s_nannin', NIN, 'g:nin'), meaningOf('s_kyoudai_futari', NIN, 'g:nin'), buildLine('s_gonin_kazoku', NIN, 'g:nin'),
    practise(choose({ tag: 'read', item: 'g:nin', cols: 1, prompt: 'Two people?', opts: [{ jp: 'ふたり', ok: true }, { jp: 'ににん' }, { jp: 'にひと' }], ok: 'Correct. One and two are special: ひとり, ふたり.', no: 'Two people is ふたり. Only from three on: さんにん, よにん …' })),
    choose({ tag: 'read', item: 'g:nin', cols: 1, prompt: 'Four people?', opts: [{ jp: 'よにん', ok: true }, { jp: 'しにん' }, { jp: 'よんにん' }], ok: 'Correct. Four people is よにん.', no: 'Four people is よにん.' }),
    ...shuffle([spell('hitori', 'audio'), spell('futari', 'pic'), spell('kyoudai', 'pic')]),
    sayIt({ id: 's_kazoku_yonin', cue: 'Mr Katō asks how many people are in your family. Four.', partner: { id: 's_nannin', who: 'Mr Katō' }, item: 'g:nin' }),
  ];
  if (n === 1) return [...kanaLesson(J17, [...J13, ...J14, ...J15, ...J16], base), ...J17.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('The family photo board.', [['Mr Katō', 'm', 's_nannin'], ['Mika', 'f', 's_kazoku_yonin'], ['Kenji', 'm', 's_gonin_kazoku'], ['Kenji', 'm', 's_kyoudai_futari']]),
    ...shuffle<Card>([
      recallSound(pick(J17, 1)[0]), recallLetter(pick([...J16, ...J17], 1)[0]), writeKana(pick(J17, 1)[0], 'free'), writeKana(pick(J16, 1)[0], 'free'),
      spell(pick(['hitori', 'futari', 'kyoudai'], 1)[0], 'pic'), spell(pick(FAMW, 1)[0], 'audio'), spell(pick(BODY, 1)[0], 'pic'),
      buildLine(pick(NIN, 1)[0], NIN, 'g:nin'), meaningOf(pick(NIN, 1)[0], NIN, 'g:nin'), meaningOf(pick(FAMS, 1)[0], FAMS, 'g:kazoku'), buildLine(pick(KUTE, 1)[0], KUTE, 'g:kute'),
      meaningOf(pick(STATE, 1)[0], STATE, 'g:teiru2'), meaningOf(pick(NINI, 1)[0], NINI, 'g:nini'),
    ]),
    sayIt({ id: 's_kyoudai_futari', cue: 'Last one: say you have two brothers and sisters.', scene: 'siblings', text: true, item: 'g:nin' }),
  ];
}

function chapter37(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_family', 'read', 'How many people are in the family?', 'Four', ['Three', 'Five'])), q('r_family', 'read', 'Where does the father work?', 'At a bank', ['At a school', 'At a hospital']),
    q('r_family', 'read', 'What is the mother like?', 'Kind and funny', ['Tall and quiet', 'Young and pretty']), q('r_family', 'read', 'Who is married?', 'The older sister', ['The older brother', 'Nobody']),
    practise(q('r_now', 'read', 'Where is the writer?', 'In the park', ['At home', 'At the station'])), q('r_now', 'read', 'Why is the writer going home?', 'It is raining', ['It is cold', 'The children are noisy']),
    practise(q('r_aya2', 'read', 'What does Aya look like?', 'Long hair, tall', ['Short hair, tall', 'Long hair, short'])), q('r_aya2', 'read', 'What will she do tomorrow?', 'Go shopping', ['See a film', 'Go to the bank']),
  ];
  if (n === 1) return [
    practise(q('r_family', 'hear', 'Where does the father work?', 'At a bank', ['At a shop', 'At a station'])), q('r_now', 'hear', 'What are the children doing?', 'Playing tennis', ['Reading', 'Watching TV']),
    practise(q('r_aya2', 'hear', 'Where is Aya going tomorrow?', 'A department store', ['A bank', 'A park'])), q('r_now', 'hear', 'What is the weather?', 'Rain', ['Sun', 'Snow']),
    meaningOf(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'), meaningOf(pick(LOOK, 1)[0], LOOK, 'g:gaga'), meaningOf(pick(KUTE, 1)[0], KUTE, 'g:kute'), meaningOf(pick(NIN, 1)[0], NIN, 'g:nin'),
  ];
  if (n === 2) return [
    dialogue('Mr Katō asks about Mika’s family.', [['Mr Katō', 'm', 's_nannin'], ['Mika', 'f', 's_kazoku_yonin'], ['Mr Katō', 'm', 's_doko_sundeimasu'], ['Mika', 'f', 's_tokyo_sundeimasu']]),
    practise(buildLine('s_kazoku_yonin', NIN, 'g:nin')), buildLine('s_ane_kekkon', STATE, 'g:teiru2'), buildLine('s_yasashikute', KUTE, 'g:kute'),
    sayIt({ id: 's_kazoku_yonin', cue: 'Say how many people are in your family: four.', scene: 'family', text: true, item: 'g:nin' }),
    sayIt({ id: 's_ginkou_hataraite', cue: 'Say your father works at a bank (use はたらいています).', scene: 'office', text: true, item: 'g:teiru2' }),
    sayIt({ id: 's_kami_nagai', cue: 'Describe your sister: long hair.', scene: 'hair', text: true, item: 'g:gaga' }),
    sayIt({ id: 's_tokyo_sundeimasu', cue: 'Kenji asks where you live. Tokyo.', partner: { id: 's_doko_sundeimasu', who: 'Kenji' }, item: 'g:teiru2' }),
  ];
  const J = [...J15, ...J16, ...J17];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(['ame', ...FAMW, ...LIVEW, ...BODY, 'wakai', 'kawaii', 'kaimono', 'hitori', 'futari', 'kyoudai'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'), meaningOf(pick(FAMS, 1)[0], FAMS, 'g:kazoku'), buildLine(pick(STATE, 1)[0], STATE, 'g:teiru2'), meaningOf(pick(LOOK, 1)[0], LOOK, 'g:gaga'),
      buildLine(pick(KUTE, 1)[0], KUTE, 'g:kute'), meaningOf(pick(NINI, 1)[0], NINI, 'g:nini'), buildLine(pick(NIN, 1)[0], NIN, 'g:nin'), meaningOf(pick(TEIRU, 1)[0], TEIRU, 'g:teiru'),
    ]),
    sayIt({ id: 's_ane_kekkon', cue: 'Last one: tell a friend your older sister is married.', scene: 'wedding', text: true, item: 'g:teiru2' }),
  ];
}

const formQ = (item: string, kind: string, verb: string, right: string, wrong: string[]) => choose({ tag: 'read', item, cols: 1, prompt: `What is the ${kind} of ${verb}?`, opts: shuffle([{ jp: right, ok: true }, ...wrong.map((jp) => ({ jp }))]), ok: `Correct: ${right}.`, no: `${verb} becomes ${right}.` });
const PLAIN = ['s_ashita_iku', 's_un_iku', 's_eiga_miru', 's_ocha_nomu', 's_kyou_benkyou', 's_kouen_asobu', 's_umi_oyogu'], NAI = ['s_kyou_ikanai', 's_niku_tabenai', 's_kenji_konai', 's_tenisu_shinai', 's_shigoto_nai', 's_isogashii'];
const OMOU = ['s_ame_omoimasu', 's_konai_omoimasu', 's_hare_omoimasu', 's_omoshiroi_omoimasu', 's_isogashii_omoimasu', 's_tenki_dou'], PLW = ['un', 'asobimasu', 'oyogimasu', 'umi'], J18 = [...'行来見'];
function chapter38(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(PLW, ['tabemasu', 'nomimasu']), grammarNote('plain', ['s_ashita_iku', 's_un_iku', 's_ocha_nomu']),
    practise(meaningOf('s_eiga_miru', PLAIN, 'g:plain')), practise(buildLine('s_ashita_iku', PLAIN, 'g:plain')), practise(formQ('g:plain', 'short form', 'たべます', 'たべる', ['たべう', 'たべむ'])),
    practise(formQ('g:plain', 'short form', 'のみます', 'のむ', ['のみる', 'のます'])),
    meaningOf('s_kouen_asobu', PLAIN, 'g:plain'), buildLine('s_umi_oyogu', PLAIN, 'g:plain'), meaningOf('s_kyou_benkyou', PLAIN, 'g:plain'), buildLine('s_ocha_nomu', PLAIN, 'g:plain'), meaningOf('s_umi_oyogu', PLAIN, 'g:plain'),
    formQ('g:plain', 'short form', 'します', 'する', ['しる', 'す']), formQ('g:plain', 'short form', 'きます (come)', 'くる', ['きる', 'こる']), formQ('g:plain', 'short form', 'およぎます', 'およぐ', ['およぎる', 'およく']),
    ...shuffle([spell('asobimasu', 'pic'), spell('oyogimasu', 'audio'), spell('umi', 'pic')]),
    sayIt({ id: 's_un_iku', cue: 'Aya asks if you are going tomorrow. Say yeah, casually.', partner: { id: 's_ashita_iku', who: 'Aya' }, item: 'g:plain' }),
  ];
  if (n === 1) return [...wordSet(['shigoto', 'isogashii'], ['un', 'umi']), grammarNote('nai', ['s_kyou_ikanai', 's_niku_tabenai', 's_tenisu_shinai']),
    practise(meaningOf('s_kenji_konai', NAI, 'g:nai')), practise(buildLine('s_kyou_ikanai', NAI, 'g:nai')), practise(formQ('g:nai', 'ない form', 'いきます', 'いかない', ['いきない', 'いくない'])),
    meaningOf('s_shigoto_nai', NAI, 'g:nai'), buildLine('s_niku_tabenai', NAI, 'g:nai'), meaningOf('s_tenisu_shinai', NAI, 'g:nai'), buildLine('s_kenji_konai', NAI, 'g:nai'), meaningOf('s_isogashii', NAI, 'g:nai'),
    formQ('g:nai', 'ない form', 'たべます', 'たべない', ['たべかない', 'たばない']), formQ('g:nai', 'ない form', 'します', 'しない', ['すない', 'さない']), formQ('g:nai', 'ない form', 'きます (come)', 'こない', ['きない', 'くない']),
    spell('shigoto', 'pic'), spell('isogashii', 'audio'),
    sayIt({ id: 's_kyou_ikanai', cue: 'Kenji asks if you are coming. Say you are not going today, casually.', partner: { id: 's_ashita_iku', who: 'Kenji' }, item: 'g:nai' }),
  ];
  if (n === 2) return [...kanaLesson(J18, [...J14, ...J15, ...J16, ...J17], base), ...J18.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['omoimasu', 'tenki', 'hare'], ['shigoto', 'isogashii']), grammarNote('omou', ['s_ame_omoimasu', 's_hare_omoimasu', 's_konai_omoimasu']),
    practise(meaningOf('s_omoshiroi_omoimasu', OMOU, 'g:omou')), practise(buildLine('s_ame_omoimasu', OMOU, 'g:omou')), practise(buildLine('s_hare_omoimasu', OMOU, 'g:omou')),
    meaningOf('s_konai_omoimasu', OMOU, 'g:omou'), buildLine('s_isogashii_omoimasu', OMOU, 'g:omou'), meaningOf('s_tenki_dou', OMOU, 'g:omou'), buildLine('s_konai_omoimasu', OMOU, 'g:omou'), meaningOf('s_isogashii_omoimasu', OMOU, 'g:omou'),
    choose({ tag: 'read', item: 'g:omou', cols: 1, prompt: 'I think it will be sunny: はれ＿ おもいます', opts: [{ jp: 'だと', ok: true }, { jp: 'と' }, { jp: 'です と' }], ok: 'Correct. Nouns add だ before と おもいます.', no: 'A noun needs だ: はれだと おもいます.' }),
    ...shuffle([spell('omoimasu', 'audio'), spell('tenki', 'pic'), spell('hare', 'pic')]),
    sayIt({ id: 's_ame_omoimasu', cue: 'Your friend asks about tomorrow’s weather. Say you think it will rain.', partner: { id: 's_tenki_dou', who: 'Friend' }, item: 'g:omou' }),
  ];
  return [
    dialogue('The group chat.', [['Aya', 'f', 's_ashita_iku'], ['Kenji', 'm', 's_kyou_ikanai'], ['Mika', 'f', 's_un_iku'], ['Aya', 'f', 's_ame_omoimasu']]),
    ...shuffle<Card>([
      recallSound(pick(J18, 1)[0]), recallLetter(pick([...J17, ...J18], 1)[0]), writeKana(pick(J18, 1)[0], 'free'), writeKana(pick(J17, 1)[0], 'free'),
      spell(pick(PLW.slice(1), 1)[0], 'pic'), spell(pick(['shigoto', 'isogashii'], 1)[0], 'audio'), spell(pick(['omoimasu', 'tenki', 'hare'], 1)[0], 'pic'),
      buildLine(pick(PLAIN, 1)[0], PLAIN, 'g:plain'), meaningOf(pick(PLAIN, 1)[0], PLAIN, 'g:plain'), buildLine(pick(NAI.slice(0, 5), 1)[0], NAI, 'g:nai'), meaningOf(pick(NAI, 1)[0], NAI, 'g:nai'),
      buildLine(pick(OMOU.slice(0, 5), 1)[0], OMOU, 'g:omou'), meaningOf(pick(OMOU, 1)[0], OMOU, 'g:omou'),
      pick([formQ('g:nai', 'ない form', 'のみます', 'のまない', ['のみない', 'のむない']), formQ('g:plain', 'short form', 'みます', 'みる', ['むる', 'みう'])], 1)[0],
    ]),
    sayIt({ id: 's_tenisu_shinai', cue: 'Last one: a friend invites you to tennis. Say casually that you don’t play.', scene: 'tennis', text: true, item: 'g:nai' }),
  ];
}

const ITTE = ['s_aya_konai_itte', 's_sensei_tesuto_itte', 's_kenji_isogashii_itte', 's_nanto_itte', 's_tanoshii_itte'], NAIDE = ['s_wasurenaide', 's_shinpai_naide', 's_mado_akenaide', 's_toranaide', 's_tabenaide'];
const LIKE8 = ['s_oyogu_suki', 's_ryouri_jouzu', 's_tenisu_heta', 's_tsukuru_suki', 's_hon_yomu_suki'], GA = ['s_dare_ga', 's_kenji_ga', 's_dare_ga_iku'], SKW = ['jouzu', 'heta', 'ryouri', 'tsukurimasu'], J19 = [...'食飲読'];
function chapter39(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['iimasu', 'tanoshii'], ['omoimasu', 'tenki']), grammarNote('itte', ['s_aya_konai_itte', 's_sensei_tesuto_itte', 's_nanto_itte']),
    practise(meaningOf('s_kenji_isogashii_itte', ITTE, 'g:itte')), practise(buildLine('s_aya_konai_itte', ITTE, 'g:itte')), practise(buildLine('s_nanto_itte', ITTE, 'g:itte')),
    meaningOf('s_tanoshii_itte', ITTE, 'g:itte'), buildLine('s_kenji_isogashii_itte', ITTE, 'g:itte'), meaningOf('s_sensei_tesuto_itte', ITTE, 'g:itte'), buildLine('s_tanoshii_itte', ITTE, 'g:itte'), meaningOf('s_aya_konai_itte', ITTE, 'g:itte'),
    spell('iimasu', 'audio'), spell('tanoshii', 'pic'),
    sayIt({ id: 's_aya_konai_itte', cue: 'Kenji asks what Aya said. Tell him she said she isn’t coming today.', partner: { id: 's_nanto_itte', who: 'Kenji' }, item: 'g:itte' }),
  ];
  if (n === 1) return [...wordSet(['wasuremasu', 'shinpai'], ['iimasu', 'mado']), grammarNote('naide', ['s_wasurenaide', 's_shinpai_naide', 's_toranaide']),
    practise(meaningOf('s_mado_akenaide', NAIDE, 'g:naide')), practise(buildLine('s_wasurenaide', NAIDE, 'g:naide')), practise(buildLine('s_tabenaide', NAIDE, 'g:naide')),
    meaningOf('s_toranaide', NAIDE, 'g:naide'), buildLine('s_shinpai_naide', NAIDE, 'g:naide'), meaningOf('s_tabenaide', NAIDE, 'g:naide'), buildLine('s_mado_akenaide', NAIDE, 'g:naide'), meaningOf('s_shinpai_naide', NAIDE, 'g:naide'),
    choose({ tag: 'read', item: 'g:naide', cols: 1, prompt: 'Which one asks someone NOT to open it?', opts: [{ jp: 'あけないで ください', ok: true }, { jp: 'あけて ください' }], ok: 'Correct. ないで ください is “please don’t”.', no: 'あけて ください asks them to open it. ないで ください is “please don’t”.' }),
    spell('wasuremasu', 'pic'), spell('shinpai', 'audio'),
    sayIt({ id: 's_shinpai_naide', cue: 'Your friend is nervous about a test. Tell them not to worry.', scene: 'worry', text: true, item: 'g:naide' }),
  ];
  if (n === 2) return [...kanaLesson(J19, [...J15, ...J16, ...J17, ...J18], base), ...J19.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(SKW, ['tanoshii', 'shinpai']), grammarNote('jouzu', ['s_oyogu_suki', 's_ryouri_jouzu', 's_tenisu_heta']),
    practise(meaningOf('s_tsukuru_suki', LIKE8, 'g:jouzu')), practise(buildLine('s_oyogu_suki', LIKE8, 'g:jouzu')), practise(buildLine('s_ryouri_jouzu', LIKE8, 'g:jouzu')),
    meaningOf('s_hon_yomu_suki', LIKE8, 'g:jouzu'), buildLine('s_tenisu_heta', LIKE8, 'g:jouzu'), meaningOf('s_ryouri_jouzu', LIKE8, 'g:jouzu'), buildLine('s_hon_yomu_suki', LIKE8, 'g:jouzu'),
    grammarNote('ga', ['s_dare_ga', 's_kenji_ga']),
    practise(meaningOf('s_dare_ga_iku', GA, 'g:ga')), practise(buildLine('s_kenji_ga', GA, 'g:ga')), meaningOf('s_dare_ga', GA, 'g:ga'), buildLine('s_dare_ga', GA, 'g:ga'),
    choose({ tag: 'read', item: 'g:ga', cols: 1, prompt: 'Who made it? だれ＿ つくりましたか', opts: [{ jp: 'が', ok: true }, { jp: 'は' }, { jp: 'を' }], ok: 'Correct. A question word doing the action takes が.', no: 'だれ is doing the making, so it takes が: だれが.' }),
    ...shuffle([spell('jouzu', 'pic'), spell('heta', 'audio'), spell('ryouri', 'pic'), spell('tsukurimasu', 'audio')]),
    sayIt({ id: 's_kenji_ga', cue: 'Aya asks who made the food. Kenji did.', partner: { id: 's_dare_ga', who: 'Aya' }, item: 'g:ga' }),
  ];
  return [
    dialogue('Planning the party.', [['Kenji', 'm', 's_nanto_itte'], ['Mika', 'f', 's_aya_konai_itte'], ['Kenji', 'm', 's_dare_ga'], ['Mika', 'f', 's_wasurenaide']]),
    ...shuffle<Card>([
      recallSound(pick(J19, 1)[0]), recallLetter(pick([...J18, ...J19], 1)[0]), writeKana(pick(J19, 1)[0], 'free'), writeKana(pick(J18, 1)[0], 'free'),
      spell(pick(SKW, 1)[0], 'pic'), spell(pick(['iimasu', 'tanoshii', 'wasuremasu', 'shinpai'], 1)[0], 'audio'), spell(pick(PLW.slice(1), 1)[0], 'pic'),
      buildLine(pick(ITTE, 1)[0], ITTE, 'g:itte'), meaningOf(pick(ITTE, 1)[0], ITTE, 'g:itte'), buildLine(pick(NAIDE, 1)[0], NAIDE, 'g:naide'), meaningOf(pick(NAIDE, 1)[0], NAIDE, 'g:naide'),
      buildLine(pick(LIKE8, 1)[0], LIKE8, 'g:jouzu'), meaningOf(pick(GA, 1)[0], GA, 'g:ga'), meaningOf(pick(OMOU, 1)[0], OMOU, 'g:omou'),
    ]),
    sayIt({ id: 's_oyogu_suki', cue: 'Last one: Aya asks what you like doing. Say you like swimming.', scene: 'swim', text: true, item: 'g:jouzu' }),
  ];
}

const NANI = ['s_nanika_tabe', 's_nanimo', 's_nanika_nomi', 's_karaoke_iki', 's_paatii_tanoshikatta'], PTW = ['paatii', 'karaoke', 'nanika', 'nomimono'], J20 = [...'聞話生'];
function chapter40(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(PTW, ['ryouri', 'tanoshii']), grammarNote('nanika', ['s_nanika_tabe', 's_nanimo', 's_nanika_nomi']),
    practise(meaningOf('s_karaoke_iki', NANI, 'g:nanika')), practise(buildLine('s_nanika_nomi', NANI, 'g:nanika')), practise(buildLine('s_nanimo', NANI, 'g:nanika')),
    meaningOf('s_paatii_tanoshikatta', NANI, 'g:nanika'), buildLine('s_nanika_tabe', NANI, 'g:nanika'), meaningOf('s_nanimo', NANI, 'g:nanika'), buildLine('s_karaoke_iki', NANI, 'g:nanika'), meaningOf('s_nanika_tabe', NANI, 'g:nanika'),
    choose({ tag: 'read', item: 'g:nanika', cols: 1, prompt: 'I didn’t eat anything: ＿ たべませんでした', opts: [{ jp: 'なにも', ok: true }, { jp: 'なにか' }, { jp: 'なにを' }], ok: 'Correct. なにも with a negative is “nothing”.', no: 'With a negative verb, use なにも: なにも たべませんでした.' }),
    ...shuffle([spell('karaoke', 'audio'), spell('nanika', 'pic'), spell('nomimono', 'audio')]),
    sayIt({ id: 's_nanika_nomi', cue: 'Mr Sato arrives at the party. Offer him something to drink.', scene: 'drink', text: true, item: 'g:nanika' }),
  ];
  if (n === 1) return [...kanaLesson(J20, [...J16, ...J17, ...J18, ...J19], base), ...J20.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('At Kenji’s party.', [['Kenji', 'm', 's_nanika_nomi'], ['Aya', 'f', 's_nanika_tabe'], ['Mika', 'f', 's_nanimo'], ['Kenji', 'm', 's_karaoke_iki']]),
    ...shuffle<Card>([
      recallSound(pick(J20, 1)[0]), recallLetter(pick([...J19, ...J20], 1)[0]), writeKana(pick(J20, 1)[0], 'free'), writeKana(pick(J19, 1)[0], 'free'),
      spell(pick(PTW.slice(1), 1)[0], 'pic'), spell(pick(SKW, 1)[0], 'audio'), spell(pick(['shigoto', 'isogashii', 'tenki', 'hare'], 1)[0], 'pic'),
      buildLine(pick(NANI, 1)[0], NANI, 'g:nanika'), meaningOf(pick(NANI, 1)[0], NANI, 'g:nanika'), meaningOf(pick(ITTE, 1)[0], ITTE, 'g:itte'), buildLine(pick(NAIDE, 1)[0], NAIDE, 'g:naide'),
      meaningOf(pick(LIKE8, 1)[0], LIKE8, 'g:jouzu'), buildLine(pick(PLAIN, 1)[0], PLAIN, 'g:plain'),
    ]),
    sayIt({ id: 's_paatii_tanoshikatta', cue: 'Last one: Mr Katō asks about the weekend. Say the party was fun.', scene: 'party', text: true, item: 'g:nanika' }),
  ];
}

function chapter41(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_message', 'read', 'What time does the party start?', 'Seven', ['Six', 'Eight'])), q('r_message', 'read', 'What did Kenji say?', 'He has work', ['He is sick', 'He is coming late']),
    q('r_message', 'read', 'What must you not forget?', 'The drinks', ['The food', 'The cake']),
    practise(q('r_chat', 'read', 'Is the friend free tomorrow?', 'Yes', ['No', 'Only in the evening'])), q('r_chat', 'read', 'Why watch the film at home?', 'They think it will rain', ['The cinema is closed', 'It is cheaper']),
    practise(q('r_party', 'read', 'Who made the food?', 'Kenji', ['Aya', 'The writer'])), q('r_party', 'read', 'What did the writer make?', 'Nothing', ['A cake', 'Drinks']),
    q('r_party', 'read', 'What is Kenji good at?', 'Cooking', ['Singing', 'Tennis']),
  ];
  if (n === 1) return [
    practise(q('r_message', 'hear', 'Who has work?', 'Kenji', ['Aya', 'Mika'])), q('r_chat', 'hear', 'What do they want to do?', 'Watch a film', ['Go swimming', 'Play tennis']),
    practise(q('r_party', 'hear', 'When was the party?', 'Yesterday', ['Today', 'Last week'])), q('r_chat', 'hear', 'What is the weather going to be?', 'Rain', ['Sun', 'Snow']),
    meaningOf(pick(PLAIN, 1)[0], PLAIN, 'g:plain'), meaningOf(pick(NAI, 1)[0], NAI, 'g:nai'), meaningOf(pick(ITTE, 1)[0], ITTE, 'g:itte'), meaningOf(pick(NAIDE, 1)[0], NAIDE, 'g:naide'),
  ];
  if (n === 2) return [
    dialogue('Monday morning with Mr Katō.', [['Mr Katō', 'm', 's_nanika_tabe'], ['Mika', 'f', 's_nanimo'], ['Mr Katō', 'm', 's_nanto_itte'], ['Mika', 'f', 's_aya_konai_itte']]),
    practise(buildLine('s_ame_omoimasu', OMOU, 'g:omou')), buildLine('s_ryouri_jouzu', LIKE8, 'g:jouzu'), buildLine('s_kyou_ikanai', NAI, 'g:nai'),
    sayIt({ id: 's_un_iku', cue: 'A friend asks if you are going tomorrow. Say yeah, casually.', partner: { id: 's_ashita_iku', who: 'Friend' }, item: 'g:plain' }),
    sayIt({ id: 's_hare_omoimasu', cue: 'Say you think tomorrow will be sunny.', scene: 'sunny', text: true, item: 'g:omou' }),
    sayIt({ id: 's_kenji_isogashii_itte', cue: 'Pass on Kenji’s message: he said he is busy.', scene: 'busy', text: true, item: 'g:itte' }),
    sayIt({ id: 's_wasurenaide', cue: 'Remind a friend: please don’t forget.', scene: 'forget', text: true, item: 'g:naide' }),
  ];
  const J = [...J18, ...J19, ...J20];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...PLW.slice(1), 'shigoto', 'isogashii', 'omoimasu', 'tenki', 'hare', 'iimasu', 'tanoshii', 'wasuremasu', 'shinpai', ...SKW, ...PTW.slice(1)], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(PLAIN, 1)[0], PLAIN, 'g:plain'), meaningOf(pick(NAI, 1)[0], NAI, 'g:nai'), buildLine(pick(OMOU.slice(0, 5), 1)[0], OMOU, 'g:omou'), meaningOf(pick(ITTE, 1)[0], ITTE, 'g:itte'),
      buildLine(pick(NAIDE, 1)[0], NAIDE, 'g:naide'), meaningOf(pick(LIKE8, 1)[0], LIKE8, 'g:jouzu'), buildLine(pick(GA, 1)[0], GA, 'g:ga'), meaningOf(pick(NANI, 1)[0], NANI, 'g:nanika'),
      formQ('g:nai', 'ない form', 'よみます', 'よまない', ['よみない', 'よむない']),
    ]),
    sayIt({ id: 's_dare_ga_iku', cue: 'Last one: ask the group who is going.', scene: 'chat', text: true, item: 'g:ga' }),
  ];
}

const TA = ['s_kinou_nani_shita', 's_eiga_mita', 's_karaoke_utatta', 's_hon_yonda', 's_umi_itta', 's_odotta'], NAKATTA = ['s_nanimo_shinakatta', 's_ikanakatta', 's_tabenakatta', 's_tsukareta', 's_tanoshikatta_q', 's_un_tanoshikatta'];
const OMOU2 = ['s_hajimatta_omoimasu', 's_tsukareta_itte', 's_oboenakatta_itte', 's_tanoshikatta_omoimasu', 's_piano_hiita_itte'], ACT9 = ['odorimasu', 'utaimasu', 'hikimasu'], J21 = [...'先名語'];
function chapter42(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(ACT9, ['asobimasu', 'oyogimasu']), grammarNote('ta', ['s_kinou_nani_shita', 's_eiga_mita', 's_hon_yonda']),
    practise(meaningOf('s_umi_itta', TA, 'g:ta')), practise(buildLine('s_eiga_mita', TA, 'g:ta')), practise(formQ('g:ta', 'casual past', 'みます', 'みた', ['みった', 'みだ'])), practise(formQ('g:ta', 'casual past', 'いきます', 'いった', ['いきた', 'いいた'])),
    meaningOf('s_karaoke_utatta', TA, 'g:ta'), buildLine('s_hon_yonda', TA, 'g:ta'), meaningOf('s_odotta', TA, 'g:ta'), buildLine('s_umi_itta', TA, 'g:ta'), meaningOf('s_kinou_nani_shita', TA, 'g:ta'),
    formQ('g:ta', 'casual past', 'よみます', 'よんだ', ['よみた', 'よった']), formQ('g:ta', 'casual past', 'します', 'した', ['すた', 'しった']), formQ('g:ta', 'casual past', 'うたいます', 'うたった', ['うたいた', 'うたんだ']),
    ...shuffle([spell('odorimasu', 'pic'), spell('utaimasu', 'audio'), spell('hikimasu', 'pic')]),
    sayIt({ id: 's_eiga_mita', cue: 'Aya asks what you did yesterday. You watched a film.', partner: { id: 's_kinou_nani_shita', who: 'Aya' }, item: 'g:ta' }),
  ];
  if (n === 1) return [...wordSet(['tsukaremasu'], ['odorimasu', 'utaimasu']), grammarNote('nakatta', ['s_nanimo_shinakatta', 's_ikanakatta', 's_tsukareta']),
    practise(meaningOf('s_tabenakatta', NAKATTA, 'g:nakatta')), practise(buildLine('s_ikanakatta', NAKATTA, 'g:nakatta')), practise(formQ('g:nakatta', 'casual past negative', 'いきます', 'いかなかった', ['いきなかった', 'いかないた'])),
    meaningOf('s_tanoshikatta_q', NAKATTA, 'g:nakatta'), buildLine('s_nanimo_shinakatta', NAKATTA, 'g:nakatta'), meaningOf('s_tsukareta', NAKATTA, 'g:nakatta'), buildLine('s_tabenakatta', NAKATTA, 'g:nakatta'), meaningOf('s_un_tanoshikatta', NAKATTA, 'g:nakatta'),
    formQ('g:nakatta', 'casual past negative', 'たべます', 'たべなかった', ['たべかった', 'たばなかった']), formQ('g:nakatta', 'casual past negative', 'します', 'しなかった', ['すなかった', 'さなかった']),
    spell('tsukaremasu', 'audio'),
    sayIt({ id: 's_un_tanoshikatta', cue: 'Kenji asks if the party was fun. Say yeah, it was, casually.', partner: { id: 's_tanoshikatta_q', who: 'Kenji' }, item: 'g:nakatta' }),
  ];
  if (n === 2) return [...kanaLesson(J21, [...J17, ...J18, ...J19, ...J20], base), ...J21.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['oboemasu', 'hajimarimasu'], ['tsukaremasu', 'utaimasu']), grammarNote('omou2', ['s_tanoshikatta_omoimasu', 's_tsukareta_itte', 's_hajimatta_omoimasu']),
    practise(meaningOf('s_oboenakatta_itte', OMOU2, 'g:omou2')), practise(buildLine('s_tsukareta_itte', OMOU2, 'g:omou2')), practise(buildLine('s_tanoshikatta_omoimasu', OMOU2, 'g:omou2')),
    meaningOf('s_piano_hiita_itte', OMOU2, 'g:omou2'), buildLine('s_hajimatta_omoimasu', OMOU2, 'g:omou2'), meaningOf('s_tanoshikatta_omoimasu', OMOU2, 'g:omou2'), buildLine('s_piano_hiita_itte', OMOU2, 'g:omou2'), meaningOf('s_hajimatta_omoimasu', OMOU2, 'g:omou2'),
    spell('oboemasu', 'pic'), spell('hajimarimasu', 'audio'),
    sayIt({ id: 's_tsukareta_itte', cue: 'Aya asks what Kenji said. Tell her he said he was tired.', partner: { id: 's_nanto_itte', who: 'Aya' }, item: 'g:omou2' }),
  ];
  return [
    dialogue('Monday lunch.', [['Aya', 'f', 's_kinou_nani_shita'], ['Mika', 'f', 's_karaoke_utatta'], ['Aya', 'f', 's_tanoshikatta_q'], ['Kenji', 'm', 's_tsukareta']]),
    ...shuffle<Card>([
      recallSound(pick(J21, 1)[0]), recallLetter(pick([...J20, ...J21], 1)[0]), writeKana(pick(J21, 1)[0], 'free'), writeKana(pick(J20, 1)[0], 'free'),
      spell(pick(ACT9, 1)[0], 'pic'), spell(pick(['tsukaremasu', 'oboemasu', 'hajimarimasu'], 1)[0], 'audio'), spell(pick(PTW.slice(1), 1)[0], 'pic'),
      buildLine(pick(TA, 1)[0], TA, 'g:ta'), meaningOf(pick(TA, 1)[0], TA, 'g:ta'), buildLine(pick(NAKATTA, 1)[0], NAKATTA, 'g:nakatta'), meaningOf(pick(NAKATTA, 1)[0], NAKATTA, 'g:nakatta'),
      buildLine(pick(OMOU2, 1)[0], OMOU2, 'g:omou2'), meaningOf(pick(OMOU2, 1)[0], OMOU2, 'g:omou2'),
      pick([formQ('g:ta', 'casual past', 'のみます', 'のんだ', ['のみた', 'のった']), formQ('g:ta', 'casual past', 'おどります', 'おどった', ['おどりた', 'おどんだ'])], 1)[0],
    ]),
    sayIt({ id: 's_nanimo_shinakatta', cue: 'Last one: a friend asks about your weekend. Say casually that you did nothing.', scene: 'tired', text: true, item: 'g:nakatta' }),
  ];
}

const REL = ['s_megane_hito', 's_boushi_hito', 's_utatteiru_hito', 's_piano_hito', 's_kinou_mita_eiga'], MADA = ['s_mou_tabemashita', 's_mada_tabeteimasen', 's_shukudai_mada', 's_mou_owarimashita', 's_mou_hajimarimashita'];
const WEAR = ['megane', 'kakemasu', 'boushi', 'kaburimasu'], MDW = ['mou', 'mada', 'shukudai', 'owarimasu'], J22 = [...'午前後'];
function chapter43(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(WEAR, ACT9.slice(0, 2)), grammarNote('rel', ['s_megane_hito', 's_boushi_hito', 's_kinou_mita_eiga']),
    practise(meaningOf('s_utatteiru_hito', REL, 'g:rel')), practise(buildLine('s_megane_hito', REL, 'g:rel')), practise(buildLine('s_boushi_hito', REL, 'g:rel')),
    meaningOf('s_piano_hito', REL, 'g:rel'), buildLine('s_utatteiru_hito', REL, 'g:rel'), meaningOf('s_kinou_mita_eiga', REL, 'g:rel'), buildLine('s_piano_hito', REL, 'g:rel'), meaningOf('s_boushi_hito', REL, 'g:rel'),
    choose({ tag: 'read', item: 'g:rel', cols: 1, prompt: 'Which verb goes with ぼうし (a hat)?', opts: [{ jp: 'かぶっている', ok: true }, { jp: 'かけている' }], ok: 'Correct. Hats are かぶります; glasses are かけます.', no: 'Hats take かぶります: ぼうしを かぶっている.' }),
    ...shuffle([spell('megane', 'pic'), spell('kakemasu', 'audio'), spell('boushi', 'pic'), spell('kaburimasu', 'audio')]),
    sayIt({ id: 's_megane_hito', cue: 'At a party, ask who the person wearing glasses is.', scene: 'glasses', text: true, item: 'g:rel' }),
  ];
  if (n === 1) return [...kanaLesson(J22, [...J18, ...J19, ...J20, ...J21], base), ...J22.map((k) => practise(recallLetter(k)))];
  if (n === 2) return [...wordSet(MDW, ['megane', 'boushi']), grammarNote('mada', ['s_mou_tabemashita', 's_mada_tabeteimasen', 's_mou_owarimashita']),
    practise(meaningOf('s_shukudai_mada', MADA, 'g:mada')), practise(buildLine('s_mou_tabemashita', MADA, 'g:mada')), practise(buildLine('s_mada_tabeteimasen', MADA, 'g:mada')),
    meaningOf('s_mou_hajimarimashita', MADA, 'g:mada'), buildLine('s_shukudai_mada', MADA, 'g:mada'), meaningOf('s_mou_owarimashita', MADA, 'g:mada'), buildLine('s_mou_hajimarimashita', MADA, 'g:mada'), meaningOf('s_mada_tabeteimasen', MADA, 'g:mada'),
    choose({ tag: 'read', item: 'g:mada', cols: 1, prompt: 'Have you eaten yet? Not yet:', opts: [{ jp: 'まだ たべていません', ok: true }, { jp: 'まだ たべませんでした' }, { jp: 'もう たべません' }], ok: 'Correct. Not yet uses ていません.', no: '“Not yet” is まだ + ていません: まだ たべていません.' }),
    ...shuffle([spell('mou', 'audio'), spell('mada', 'pic'), spell('shukudai', 'pic'), spell('owarimasu', 'audio')]),
    sayIt({ id: 's_mada_tabeteimasen', cue: 'Your mother asks if you have eaten yet. Not yet.', partner: { id: 's_mou_tabemashita', who: 'Mother' }, item: 'g:mada' }),
  ];
  return [
    dialogue('The photo album.', [['Mr Sato', 'm', 's_megane_hito'], ['Mika', 'f', 's_boushi_hito'], ['Mr Sato', 'm', 's_mou_tabemashita'], ['Mika', 'f', 's_mada_tabeteimasen']]),
    ...shuffle<Card>([
      recallSound(pick(J22, 1)[0]), recallLetter(pick([...J21, ...J22], 1)[0]), writeKana(pick(J22, 1)[0], 'free'), writeKana(pick(J21, 1)[0], 'free'),
      spell(pick(WEAR, 1)[0], 'pic'), spell(pick(MDW, 1)[0], 'audio'), spell(pick(ACT9, 1)[0], 'pic'),
      buildLine(pick(REL, 1)[0], REL, 'g:rel'), meaningOf(pick(REL, 1)[0], REL, 'g:rel'), buildLine(pick(MADA, 1)[0], MADA, 'g:mada'), meaningOf(pick(MADA, 1)[0], MADA, 'g:mada'),
      meaningOf(pick(TA, 1)[0], TA, 'g:ta'), buildLine(pick(OMOU2, 1)[0], OMOU2, 'g:omou2'),
    ]),
    sayIt({ id: 's_shukudai_mada', cue: 'Last one: Mr Katō asks about your homework. It isn’t finished yet.', scene: 'homework', text: true, item: 'g:mada' }),
  ];
}

const IRO = ['s_akai_seetaa', 's_kuroi_boushi', 's_nani_iro', 's_ao_suki', 's_shiroi_neko', 's_aoi_megane'], COL = ['iro', 'akai', 'aoi', 'shiroi', 'kuroi'], J23 = [...'半分休'];
function chapter44(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(COL, ['megane', 'boushi']), grammarNote('iro', ['s_akai_seetaa', 's_ao_suki', 's_nani_iro']),
    practise(meaningOf('s_shiroi_neko', IRO, 'g:iro')), practise(buildLine('s_akai_seetaa', IRO, 'g:iro')), practise(buildLine('s_nani_iro', IRO, 'g:iro')),
    meaningOf('s_kuroi_boushi', IRO, 'g:iro'), buildLine('s_ao_suki', IRO, 'g:iro'), meaningOf('s_aoi_megane', IRO, 'g:iro'), buildLine('s_shiroi_neko', IRO, 'g:iro'), meaningOf('s_akai_seetaa', IRO, 'g:iro'),
    choose({ tag: 'read', item: 'g:iro', cols: 1, prompt: 'A red sweater:', opts: [{ jp: 'あかい セーター', ok: true }, { jp: 'あか セーター' }], ok: 'Correct. Before a noun, use the い form: あかい.', no: 'To describe a thing, use the い-adjective: あかい セーター.' }),
    ...shuffle([spell('iro', 'audio'), spell('akai', 'pic'), spell('aoi', 'pic'), spell('shiroi', 'audio'), spell('kuroi', 'pic')]),
    sayIt({ id: 's_ao_suki', cue: 'Aya asks what colour you like. Blue.', partner: { id: 's_nani_iro', who: 'Aya' }, item: 'g:iro' }),
  ];
  if (n === 1) return [...kanaLesson(J23, [...J19, ...J20, ...J21, ...J22], base), ...J23.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('The sweater hunt.', [['Mika', 'f', 's_nani_iro'], ['Aya', 'f', 's_ao_suki'], ['Shop assistant', 'm', 's_kuroi_boushi'], ['Aya', 'f', 's_akai_seetaa']]),
    ...shuffle<Card>([
      recallSound(pick(J23, 1)[0]), recallLetter(pick([...J22, ...J23], 1)[0]), writeKana(pick(J23, 1)[0], 'free'), writeKana(pick(J22, 1)[0], 'free'),
      spell(pick(COL, 1)[0], 'pic'), spell(pick(WEAR, 1)[0], 'audio'), spell(pick(MDW, 1)[0], 'pic'),
      buildLine(pick(IRO, 1)[0], IRO, 'g:iro'), meaningOf(pick(IRO, 1)[0], IRO, 'g:iro'), meaningOf(pick(REL, 1)[0], REL, 'g:rel'), buildLine(pick(MADA, 1)[0], MADA, 'g:mada'),
      meaningOf(pick(NAKATTA, 1)[0], NAKATTA, 'g:nakatta'), buildLine(pick(TA, 1)[0], TA, 'g:ta'),
    ]),
    sayIt({ id: 's_shiroi_neko', cue: 'Last one: point out the white cat outside the shop.', scene: 'white', text: true, item: 'g:iro' }),
  ];
}

function chapter45(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_weekend2', 'read', 'Where did the writer go?', 'Karaoke', ['The sea', 'A party'])), q('r_weekend2', 'read', 'What did Kenji do?', 'Played the piano', ['Sang a lot', 'Danced']),
    q('r_weekend2', 'read', 'How does the writer feel now?', 'Tired', ['Hungry', 'Bored']),
    practise(q('r_photo', 'read', 'Who is wearing glasses?', 'The writer’s brother', ['Kenji', 'The writer'])), q('r_photo', 'read', 'What is Kenji wearing?', 'A hat', ['Glasses', 'A red sweater']),
    practise(q('r_cinema', 'read', 'Has the film started?', 'Yes, already', ['Not yet', 'It was cancelled'])), q('r_cinema', 'read', 'Who hasn’t come yet?', 'Aya', ['Kenji', 'Mika']),
    q('r_cinema', 'read', 'What is Kenji doing?', 'Sleeping', ['Eating', 'Singing']),
  ];
  if (n === 1) return [
    practise(q('r_weekend2', 'hear', 'Who did the writer go with?', 'Friends', ['Family', 'Nobody'])), q('r_photo', 'hear', 'Who is the man in the hat?', 'A friend, Kenji', ['The brother', 'The teacher']),
    practise(q('r_cinema', 'hear', 'Is Aya there?', 'Not yet', ['Yes', 'She went home'])), q('r_weekend2', 'hear', 'Was it fun?', 'Yes, very', ['Not really', 'It was boring']),
    meaningOf(pick(TA, 1)[0], TA, 'g:ta'), meaningOf(pick(REL, 1)[0], REL, 'g:rel'), meaningOf(pick(MADA, 1)[0], MADA, 'g:mada'), meaningOf(pick(IRO, 1)[0], IRO, 'g:iro'),
  ];
  if (n === 2) return [
    dialogue('Mr Katō asks about the weekend.', [['Mr Katō', 'm', 's_kinou_nani_shita'], ['Mika', 'f', 's_umi_itta'], ['Mr Katō', 'm', 's_tanoshikatta_q'], ['Mika', 'f', 's_un_tanoshikatta']]),
    practise(buildLine('s_eiga_mita', TA, 'g:ta')), buildLine('s_boushi_hito', REL, 'g:rel'), buildLine('s_mou_owarimashita', MADA, 'g:mada'),
    sayIt({ id: 's_eiga_mita', cue: 'Say casually that you watched a film.', scene: 'cinema', text: true, item: 'g:ta' }),
    sayIt({ id: 's_ikanakatta', cue: 'Say casually that you didn’t go to the party.', scene: 'party', text: true, item: 'g:nakatta' }),
    sayIt({ id: 's_megane_hito', cue: 'Ask who the person wearing glasses is.', scene: 'glasses', text: true, item: 'g:rel' }),
    sayIt({ id: 's_mada_tabeteimasen', cue: 'A friend asks if you have eaten. Not yet.', partner: { id: 's_mou_tabemashita', who: 'Friend' }, item: 'g:mada' }),
  ];
  const J = [...J21, ...J22, ...J23];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...ACT9, 'tsukaremasu', 'oboemasu', 'hajimarimasu', ...WEAR, ...MDW, ...COL], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TA, 1)[0], TA, 'g:ta'), meaningOf(pick(NAKATTA, 1)[0], NAKATTA, 'g:nakatta'), buildLine(pick(OMOU2, 1)[0], OMOU2, 'g:omou2'), meaningOf(pick(REL, 1)[0], REL, 'g:rel'),
      buildLine(pick(MADA, 1)[0], MADA, 'g:mada'), meaningOf(pick(IRO, 1)[0], IRO, 'g:iro'), buildLine(pick(IRO, 1)[0], IRO, 'g:iro'), meaningOf(pick(OMOU2, 1)[0], OMOU2, 'g:omou2'),
      formQ('g:ta', 'casual past', 'ききます', 'きいた', ['きった', 'ききた']),
    ]),
    sayIt({ id: 's_mou_hajimarimashita', cue: 'Last one: your friend arrives late at the cinema. Tell them the film has already started.', scene: 'cinema', text: true, item: 'g:mada' }),
  ];
}

const YORI = ['s_shinkansen_hayai', 's_dochira_hayai', 's_densha_hayai', 's_kenji_yori', 's_basu_osoi'], ICHI10 = ['s_kisetsu_ichiban', 's_aki_ichiban', 's_fuyu_samui', 's_natsu_atsui', 's_haru_atatakai', 's_kurasu_ichiban'];
const ONE10 = ['s_akai_no', 's_ookii_no', 's_yasui_no', 's_shiroi_no'], SEAS = ['haru', 'natsu', 'aki', 'fuyu', 'kisetsu', 'itsu'], CMP = ['hayai', 'osoi', 'dochira'], J24 = [...'年週曜'];
function chapter46(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(CMP, ['akai', 'aoi']), grammarNote('yori', ['s_shinkansen_hayai', 's_dochira_hayai', 's_densha_hayai']),
    practise(meaningOf('s_basu_osoi', YORI, 'g:yori')), practise(buildLine('s_shinkansen_hayai', YORI, 'g:yori')), practise(buildLine('s_densha_hayai', YORI, 'g:yori')),
    meaningOf('s_kenji_yori', YORI, 'g:yori'), buildLine('s_dochira_hayai', YORI, 'g:yori'), meaningOf('s_dochira_hayai', YORI, 'g:yori'), buildLine('s_basu_osoi', YORI, 'g:yori'), meaningOf('s_shinkansen_hayai', YORI, 'g:yori'),
    choose({ tag: 'read', item: 'g:yori', cols: 1, prompt: 'The train is faster than the bus:', opts: [{ jp: 'でんしゃの ほうが バスより はやいです', ok: true }, { jp: 'バスの ほうが でんしゃより はやいです' }], ok: 'Correct. ほうが marks the winner; より marks the one it beats.', no: 'The winner takes の ほうが, the loser より: でんしゃの ほうが バスより.' }),
    ...shuffle([spell('hayai', 'pic'), spell('osoi', 'audio'), spell('dochira', 'audio')]),
    sayIt({ id: 's_densha_hayai', cue: 'Kenji asks which is faster, the train or the bus. The train.', partner: { id: 's_dochira_hayai', who: 'Kenji' }, item: 'g:yori' }),
  ];
  if (n === 1) return [...wordSet(SEAS, ['hayai', 'osoi']), grammarNote('ichiban', ['s_kisetsu_ichiban', 's_aki_ichiban', 's_fuyu_samui']),
    practise(meaningOf('s_haru_atatakai', ICHI10, 'g:ichiban')), practise(buildLine('s_aki_ichiban', ICHI10, 'g:ichiban')), practise(buildLine('s_fuyu_samui', ICHI10, 'g:ichiban')),
    meaningOf('s_natsu_atsui', ICHI10, 'g:ichiban'), buildLine('s_kisetsu_ichiban', ICHI10, 'g:ichiban'), meaningOf('s_kurasu_ichiban', ICHI10, 'g:ichiban'), buildLine('s_haru_atatakai', ICHI10, 'g:ichiban'), meaningOf('s_fuyu_samui', ICHI10, 'g:ichiban'),
    choose({ tag: 'read', item: 'g:ichiban', cols: 1, prompt: 'Which season? きせつの なかで ＿が いちばん すきですか', opts: [{ jp: 'いつ', ok: true }, { jp: 'だれ' }, { jp: 'どこ' }], ok: 'Correct. Seasons are times, so いつ.', no: 'Seasons are times: いつが いちばん すきですか.' }),
    ...shuffle([spell('haru', 'pic'), spell('natsu', 'audio'), spell('aki', 'pic'), spell('fuyu', 'audio'), spell('kisetsu', 'pic'), spell('itsu', 'audio')]),
    sayIt({ id: 's_aki_ichiban', cue: 'Aya asks which season you like best. Autumn.', partner: { id: 's_kisetsu_ichiban', who: 'Aya' }, item: 'g:ichiban' }),
  ];
  if (n === 2) return [...kanaLesson(J24, [...J20, ...J21, ...J22, ...J23], base), ...J24.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kotoshi'], ['akai', 'shiroi']), grammarNote('no', ['s_akai_no', 's_ookii_no', 's_shiroi_no']),
    practise(meaningOf('s_yasui_no', ONE10, 'g:no')), practise(buildLine('s_akai_no', ONE10, 'g:no')), practise(buildLine('s_ookii_no', ONE10, 'g:no')),
    meaningOf('s_shiroi_no', ONE10, 'g:no'), buildLine('s_yasui_no', ONE10, 'g:no'), meaningOf('s_akai_no', ONE10, 'g:no'), buildLine('s_shiroi_no', ONE10, 'g:no'), meaningOf('s_ookii_no', ONE10, 'g:no'),
    spell('kotoshi', 'audio'),
    sayIt({ id: 's_akai_no', cue: 'At the shop, ask for the red one.', scene: 'red', text: true, item: 'g:no' }),
  ];
  return [
    dialogue('The great debate.', [['Kenji', 'm', 's_dochira_hayai'], ['Aya', 'f', 's_densha_hayai'], ['Mika', 'f', 's_kisetsu_ichiban'], ['Kenji', 'm', 's_fuyu_samui']]),
    ...shuffle<Card>([
      recallSound(pick(J24, 1)[0]), recallLetter(pick([...J23, ...J24], 1)[0]), writeKana(pick(J24, 1)[0], 'free'), writeKana(pick(J23, 1)[0], 'free'),
      spell(pick(CMP, 1)[0], 'pic'), spell(pick(SEAS, 1)[0], 'audio'), spell(pick(COL, 1)[0], 'pic'),
      buildLine(pick(YORI, 1)[0], YORI, 'g:yori'), meaningOf(pick(YORI, 1)[0], YORI, 'g:yori'), buildLine(pick(ICHI10, 1)[0], ICHI10, 'g:ichiban'), meaningOf(pick(ICHI10, 1)[0], ICHI10, 'g:ichiban'),
      buildLine(pick(ONE10, 1)[0], ONE10, 'g:no'), meaningOf(pick(ONE10, 1)[0], ONE10, 'g:no'),
    ]),
    sayIt({ id: 's_shinkansen_hayai', cue: 'Last one: say the bullet train is faster than the bus.', scene: 'bullettrain', text: true, item: 'g:yori' }),
  ];
}

const TSUMORI = ['s_fuyuyasumi_nani', 's_kyoto_tsumori', 's_ryokou_tsumori', 's_kaeranai_tsumori', 's_benkyou_tsumori'], NARU = ['s_samuku_natta', 's_atatakaku_natta', 's_genki_ni_natta', 's_sensei_ni_natta', 's_jouzu_ni_natta'];
const KAKARU = ['s_shinkansen_de', 's_dono_gurai', 's_nijikan', 's_hikouki_de', 's_nan_de'], TRV = ['shinkansen', 'hikouki', 'kakarimasu', 'kuruma'], J25 = [...'電車駅'];
function chapter47(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['ryokou', 'fuyuyasumi'], ['fuyu', 'kotoshi']), grammarNote('tsumori', ['s_fuyuyasumi_nani', 's_kyoto_tsumori', 's_kaeranai_tsumori']),
    practise(meaningOf('s_ryokou_tsumori', TSUMORI, 'g:tsumori')), practise(buildLine('s_kyoto_tsumori', TSUMORI, 'g:tsumori')), practise(buildLine('s_benkyou_tsumori', TSUMORI, 'g:tsumori')),
    meaningOf('s_kaeranai_tsumori', TSUMORI, 'g:tsumori'), buildLine('s_ryokou_tsumori', TSUMORI, 'g:tsumori'), meaningOf('s_benkyou_tsumori', TSUMORI, 'g:tsumori'), buildLine('s_fuyuyasumi_nani', TSUMORI, 'g:tsumori'), meaningOf('s_fuyuyasumi_nani', TSUMORI, 'g:tsumori'),
    choose({ tag: 'read', item: 'g:tsumori', cols: 1, prompt: 'I plan to go: ＿ つもりです', opts: [{ jp: 'いく', ok: true }, { jp: 'いきます' }, { jp: 'いって' }], ok: 'Correct. つもり follows the dictionary form.', no: 'つもり follows the short form: いく つもりです.' }),
    spell('ryokou', 'pic'), spell('fuyuyasumi', 'audio'),
    sayIt({ id: 's_kyoto_tsumori', cue: 'Mr Katō asks about your winter plans. You plan to go to Kyoto.', partner: { id: 's_fuyuyasumi_nani', who: 'Mr Katō' }, item: 'g:tsumori' }),
  ];
  if (n === 1) return [...wordSet(['narimasu', 'atatakai'], ['ryokou', 'samui']), grammarNote('naru', ['s_samuku_natta', 's_genki_ni_natta', 's_sensei_ni_natta']),
    practise(meaningOf('s_atatakaku_natta', NARU, 'g:naru')), practise(buildLine('s_samuku_natta', NARU, 'g:naru')), practise(buildLine('s_genki_ni_natta', NARU, 'g:naru')),
    meaningOf('s_jouzu_ni_natta', NARU, 'g:naru'), buildLine('s_sensei_ni_natta', NARU, 'g:naru'), meaningOf('s_sensei_ni_natta', NARU, 'g:naru'), buildLine('s_jouzu_ni_natta', NARU, 'g:naru'), meaningOf('s_samuku_natta', NARU, 'g:naru'),
    choose({ tag: 'read', item: 'g:naru', cols: 1, prompt: 'It’s got warm:', opts: [{ jp: 'あたたかく なりました', ok: true }, { jp: 'あたたかいに なりました' }, { jp: 'あたたかに なりました' }], ok: 'Correct. い-adjectives swap い for く.', no: 'い-adjectives take く: あたたかく なりました.' }),
    choose({ tag: 'read', item: 'g:naru', cols: 1, prompt: 'I’ve got better (げんき):', opts: [{ jp: 'げんきに なりました', ok: true }, { jp: 'げんきく なりました' }], ok: 'Correct. な-adjectives add に.', no: 'げんき is a な-adjective, so it takes に.' }),
    spell('narimasu', 'audio'), spell('atatakai', 'pic'),
    sayIt({ id: 's_samuku_natta', cue: 'Greet Mr Sato on a chilly morning: it’s got cold.', scene: 'snow', text: true, item: 'g:naru' }),
  ];
  if (n === 2) return [...kanaLesson(J25, [...J21, ...J22, ...J23, ...J24], base), ...J25.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(TRV, ['ryokou', 'narimasu']), grammarNote('kakaru', ['s_shinkansen_de', 's_dono_gurai', 's_nijikan']),
    practise(meaningOf('s_hikouki_de', KAKARU, 'g:kakaru')), practise(buildLine('s_shinkansen_de', KAKARU, 'g:kakaru')), practise(buildLine('s_dono_gurai', KAKARU, 'g:kakaru')),
    meaningOf('s_nan_de', KAKARU, 'g:kakaru'), buildLine('s_nijikan', KAKARU, 'g:kakaru'), meaningOf('s_nijikan', KAKARU, 'g:kakaru'), buildLine('s_hikouki_de', KAKARU, 'g:kakaru'), meaningOf('s_dono_gurai', KAKARU, 'g:kakaru'),
    ...shuffle([spell('shinkansen', 'pic'), spell('hikouki', 'audio'), spell('kakarimasu', 'audio'), spell('kuruma', 'pic')]),
    sayIt({ id: 's_nijikan', cue: 'Aya asks how long it takes to Kyoto. Two hours.', partner: { id: 's_dono_gurai', who: 'Aya' }, item: 'g:kakaru' }),
  ];
  return [
    dialogue('Planning the trip.', [['Kenji', 'm', 's_fuyuyasumi_nani'], ['Mika', 'f', 's_kyoto_tsumori'], ['Kenji', 'm', 's_nan_de'], ['Mika', 'f', 's_shinkansen_de']]),
    ...shuffle<Card>([
      recallSound(pick(J25, 1)[0]), recallLetter(pick([...J24, ...J25], 1)[0]), writeKana(pick(J25, 1)[0], 'free'), writeKana(pick(J24, 1)[0], 'free'),
      spell(pick(TRV, 1)[0], 'pic'), spell(pick(['ryokou', 'fuyuyasumi', 'narimasu', 'atatakai'], 1)[0], 'audio'), spell(pick(SEAS, 1)[0], 'pic'),
      buildLine(pick(TSUMORI, 1)[0], TSUMORI, 'g:tsumori'), meaningOf(pick(TSUMORI, 1)[0], TSUMORI, 'g:tsumori'), buildLine(pick(NARU, 1)[0], NARU, 'g:naru'), meaningOf(pick(NARU, 1)[0], NARU, 'g:naru'),
      buildLine(pick(KAKARU, 1)[0], KAKARU, 'g:kakaru'), meaningOf(pick(KAKARU, 1)[0], KAKARU, 'g:kakaru'),
    ]),
    sayIt({ id: 's_jouzu_ni_natta', cue: 'Last one: compliment a friend on how good their Japanese has got.', scene: 'talk', text: true, item: 'g:naru' }),
  ];
}

const DOKO10 = ['s_dokoka_itta', 's_dokonimo', 's_daremo', 's_nanimo_kawanakatta', 's_dareka'], J26 = [...'道店気'];
function chapter48(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['michi', 'mise'], ['kuruma', 'shinkansen']), grammarNote('dokoka', ['s_dokoka_itta', 's_dokonimo', 's_daremo']),
    practise(meaningOf('s_dareka', DOKO10, 'g:dokoka')), practise(buildLine('s_dokoka_itta', DOKO10, 'g:dokoka')), practise(buildLine('s_dokonimo', DOKO10, 'g:dokoka')),
    meaningOf('s_nanimo_kawanakatta', DOKO10, 'g:dokoka'), buildLine('s_daremo', DOKO10, 'g:dokoka'), meaningOf('s_daremo', DOKO10, 'g:dokoka'), buildLine('s_dareka', DOKO10, 'g:dokoka'), meaningOf('s_dokonimo', DOKO10, 'g:dokoka'),
    choose({ tag: 'read', item: 'g:dokoka', cols: 1, prompt: 'I went nowhere:', opts: [{ jp: 'どこにも いきませんでした', ok: true }, { jp: 'どこかに いきませんでした' }, { jp: 'どこにも いきました' }], ok: 'Correct. も + a negative verb means “no-”.', no: '“Nowhere” is どこにも with a negative verb.' }),
    choose({ tag: 'read', item: 'g:dokoka', cols: 1, prompt: 'Someone came:', opts: [{ jp: 'だれかが きました', ok: true }, { jp: 'だれもが きました' }], ok: 'Correct. か makes “some-”.', no: 'だれか is “someone”: だれかが きました.' }),
    spell('michi', 'pic'), spell('mise', 'audio'),
    sayIt({ id: 's_dokonimo', cue: 'Aya asks if you went anywhere over the break. No, nowhere.', partner: { id: 's_dokoka_itta', who: 'Aya' }, item: 'g:dokoka' }),
  ];
  if (n === 1) return [...kanaLesson(J26, [...J22, ...J23, ...J24, ...J25], base), ...J26.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('Kenji’s winter.', [['Aya', 'f', 's_dokoka_itta'], ['Kenji', 'm', 's_dokonimo'], ['Aya', 'f', 's_nanimo_kawanakatta'], ['Kenji', 'm', 's_dareka']]),
    ...shuffle<Card>([
      recallSound(pick(J26, 1)[0]), recallLetter(pick([...J25, ...J26], 1)[0]), writeKana(pick(J26, 1)[0], 'free'), writeKana(pick(J25, 1)[0], 'free'),
      spell(pick(['michi', 'mise'], 1)[0], 'pic'), spell(pick(TRV, 1)[0], 'audio'), spell(pick(CMP, 1)[0], 'pic'),
      buildLine(pick(DOKO10, 1)[0], DOKO10, 'g:dokoka'), meaningOf(pick(DOKO10, 1)[0], DOKO10, 'g:dokoka'), meaningOf(pick(TSUMORI, 1)[0], TSUMORI, 'g:tsumori'), buildLine(pick(NARU, 1)[0], NARU, 'g:naru'),
      meaningOf(pick(YORI, 1)[0], YORI, 'g:yori'), buildLine(pick(KAKARU, 1)[0], KAKARU, 'g:kakaru'),
    ]),
    sayIt({ id: 's_daremo', cue: 'Last one: you arrive at the party early. Nobody was there.', scene: 'nobody', text: true, item: 'g:dokoka' }),
  ];
}

function chapter49(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_seasons', 'read', 'Which season does the writer like best?', 'Autumn', ['Summer', 'Spring'])), q('r_seasons', 'read', 'What is winter like?', 'Cold', ['Hot', 'Warm']),
    q('r_seasons', 'read', 'What is autumn like?', 'Beautiful', ['Cold', 'Short']),
    practise(q('r_plan', 'read', 'Where is the writer going?', 'Kyoto', ['Tokyo', 'The sea'])), q('r_plan', 'read', 'How long does it take?', 'Two hours', ['One hour', 'Five hours']),
    q('r_plan', 'read', 'How is the writer travelling?', 'By bullet train', ['By bus', 'By plane']),
    practise(q('r_nowhere', 'read', 'Where did the writer go?', 'Nowhere', ['Kyoto', 'The park'])), q('r_nowhere', 'read', 'What did the writer do at home?', 'Studied', ['Slept', 'Watched TV']),
  ];
  if (n === 1) return [
    practise(q('r_plan', 'hear', 'Which is faster?', 'The bullet train', ['The bus', 'They are the same'])), q('r_seasons', 'hear', 'What is summer like?', 'Hot', ['Cold', 'Beautiful']),
    practise(q('r_nowhere', 'hear', 'Why did the writer stay home?', 'It got cold', ['They were sick', 'They had work'])), q('r_nowhere', 'hear', 'What got better?', 'Their Japanese', ['The weather', 'Their cooking']),
    meaningOf(pick(YORI, 1)[0], YORI, 'g:yori'), meaningOf(pick(TSUMORI, 1)[0], TSUMORI, 'g:tsumori'), meaningOf(pick(NARU, 1)[0], NARU, 'g:naru'), meaningOf(pick(DOKO10, 1)[0], DOKO10, 'g:dokoka'),
  ];
  if (n === 2) return [
    dialogue('Mr Katō asks about plans.', [['Mr Katō', 'm', 's_fuyuyasumi_nani'], ['Mika', 'f', 's_kyoto_tsumori'], ['Mr Katō', 'm', 's_dono_gurai'], ['Mika', 'f', 's_nijikan']]),
    practise(buildLine('s_aki_ichiban', ICHI10, 'g:ichiban')), buildLine('s_densha_hayai', YORI, 'g:yori'), buildLine('s_samuku_natta', NARU, 'g:naru'),
    sayIt({ id: 's_aki_ichiban', cue: 'Say autumn is your favourite season.', scene: 'autumn', text: true, item: 'g:ichiban' }),
    sayIt({ id: 's_kyoto_tsumori', cue: 'Say you plan to go to Kyoto.', scene: 'kyoto', text: true, item: 'g:tsumori' }),
    sayIt({ id: 's_shinkansen_de', cue: 'Say you will go by bullet train.', scene: 'bullettrain', text: true, item: 'g:kakaru' }),
    sayIt({ id: 's_dokonimo', cue: 'A friend asks if you went anywhere. No, nowhere.', partner: { id: 's_dokoka_itta', who: 'Friend' }, item: 'g:dokoka' }),
  ];
  const J = [...J24, ...J25, ...J26];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...CMP, ...SEAS, 'kotoshi', 'ryokou', 'fuyuyasumi', 'narimasu', 'atatakai', ...TRV, 'michi', 'mise'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(YORI, 1)[0], YORI, 'g:yori'), meaningOf(pick(ICHI10, 1)[0], ICHI10, 'g:ichiban'), buildLine(pick(ONE10, 1)[0], ONE10, 'g:no'), meaningOf(pick(TSUMORI, 1)[0], TSUMORI, 'g:tsumori'),
      buildLine(pick(NARU, 1)[0], NARU, 'g:naru'), meaningOf(pick(KAKARU, 1)[0], KAKARU, 'g:kakaru'), buildLine(pick(DOKO10, 1)[0], DOKO10, 'g:dokoka'), meaningOf(pick(ONE10, 1)[0], ONE10, 'g:no'),
    ]),
    sayIt({ id: 's_dono_gurai', cue: 'Last one: ask how long it takes.', scene: 'clock', text: true, item: 'g:kakaru' }),
  ];
}

const TAI = ['s_onsen_ikitai', 's_nani_shitai', 's_nihon_sumitai', 's_tabetakunai', 's_sushi_tabetai', 's_ikitakatta'], TARI = ['s_yasumi_nani', 's_souji_tari', 's_eiga_tari', 's_sanpo_tari', 's_utattari'];
const KOTO = ['s_fuji_koto', 's_ichido_arimasu', 's_sushi_koto', 's_onsen_koto', 's_nobotta_koto_nai'], WISH = ['yume', 'shourai', 'onsen'], J27 = [...'雨入出'];
function chapter50(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(WISH, ['ryokou', 'fuyuyasumi']), grammarNote('tai', ['s_onsen_ikitai', 's_tabetakunai', 's_ikitakatta']),
    practise(meaningOf('s_nihon_sumitai', TAI, 'g:tai')), practise(buildLine('s_onsen_ikitai', TAI, 'g:tai')), practise(formQ('g:tai', 'たい form', 'たべます', 'たべたい', ['たべるたい', 'たべりたい'])),
    meaningOf('s_sushi_tabetai', TAI, 'g:tai'), buildLine('s_nihon_sumitai', TAI, 'g:tai'), meaningOf('s_tabetakunai', TAI, 'g:tai'), buildLine('s_sushi_tabetai', TAI, 'g:tai'), meaningOf('s_ikitakatta', TAI, 'g:tai'),
    formQ('g:tai', 'たい form', 'いきます', 'いきたい', ['いくたい', 'いったい']), formQ('g:tai', 'negative たい form', 'たべます', 'たべたくない', ['たべたいない', 'たべないたい']),
    ...shuffle([spell('yume', 'pic'), spell('shourai', 'audio'), spell('onsen', 'pic')]),
    sayIt({ id: 's_onsen_ikitai', cue: 'Aya asks what you want to do over spring break. Go to a hot spring.', partner: { id: 's_nani_shitai', who: 'Aya' }, item: 'g:tai' }),
  ];
  if (n === 1) return [...wordSet(['souji', 'sentaku'], ['onsen', 'yume']), grammarNote('tari', ['s_souji_tari', 's_eiga_tari', 's_utattari']),
    practise(meaningOf('s_sanpo_tari', TARI, 'g:tari')), practise(buildLine('s_souji_tari', TARI, 'g:tari')), practise(buildLine('s_eiga_tari', TARI, 'g:tari')),
    meaningOf('s_utattari', TARI, 'g:tari'), buildLine('s_sanpo_tari', TARI, 'g:tari'), meaningOf('s_yasumi_nani', TARI, 'g:tari'), buildLine('s_utattari', TARI, 'g:tari'), meaningOf('s_souji_tari', TARI, 'g:tari'),
    choose({ tag: 'read', item: 'g:tari', cols: 1, prompt: 'I watch films, read books and so on:', opts: [{ jp: 'えいがを みたり ほんを よんだり します', ok: true }, { jp: 'えいがを みて ほんを よんだり します' }, { jp: 'えいがを みたり ほんを よみます' }], ok: 'Correct. Each verb takes たり, then します.', no: 'Both verbs take たり, then します: みたり よんだり します.' }),
    spell('souji', 'audio'), spell('sentaku', 'pic'),
    sayIt({ id: 's_eiga_tari', cue: 'Kenji asks what you do on your days off. Films, books, that sort of thing.', partner: { id: 's_yasumi_nani', who: 'Kenji' }, item: 'g:tari' }),
  ];
  if (n === 2) return [...kanaLesson(J27, [...J23, ...J24, ...J25, ...J26], base), ...J27.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['noborimasu', 'ichido'], ['souji', 'sentaku']), grammarNote('koto', ['s_fuji_koto', 's_ichido_arimasu', 's_sushi_koto']),
    practise(meaningOf('s_onsen_koto', KOTO, 'g:koto')), practise(buildLine('s_fuji_koto', KOTO, 'g:koto')), practise(buildLine('s_sushi_koto', KOTO, 'g:koto')),
    meaningOf('s_nobotta_koto_nai', KOTO, 'g:koto'), buildLine('s_onsen_koto', KOTO, 'g:koto'), meaningOf('s_ichido_arimasu', KOTO, 'g:koto'), buildLine('s_nobotta_koto_nai', KOTO, 'g:koto'), meaningOf('s_fuji_koto', KOTO, 'g:koto'),
    choose({ tag: 'read', item: 'g:koto', cols: 1, prompt: 'I have eaten sushi (before):', opts: [{ jp: 'すしを たべた ことが あります', ok: true }, { jp: 'すしを たべる ことが あります' }, { jp: 'すしを たべて ことが あります' }], ok: 'Correct. Experience uses the casual past: たべた.', no: 'Use the past: たべた ことが あります.' }),
    spell('noborimasu', 'pic'), spell('ichido', 'audio'),
    sayIt({ id: 's_ichido_arimasu', cue: 'Mr Sato asks if you have ever climbed Mt Fuji. Yes, once.', partner: { id: 's_fuji_koto', who: 'Mr Sato' }, item: 'g:koto' }),
  ];
  return [
    dialogue('Mika’s list.', [['Aya', 'f', 's_nani_shitai'], ['Mika', 'f', 's_onsen_ikitai'], ['Kenji', 'm', 's_fuji_koto'], ['Mika', 'f', 's_nobotta_koto_nai']]),
    ...shuffle<Card>([
      recallSound(pick(J27, 1)[0]), recallLetter(pick([...J26, ...J27], 1)[0]), writeKana(pick(J27, 1)[0], 'free'), writeKana(pick(J26, 1)[0], 'free'),
      spell(pick(WISH, 1)[0], 'pic'), spell(pick(['souji', 'sentaku', 'noborimasu', 'ichido'], 1)[0], 'audio'), spell(pick(TRV, 1)[0], 'pic'),
      buildLine(pick(TAI, 1)[0], TAI, 'g:tai'), meaningOf(pick(TAI, 1)[0], TAI, 'g:tai'), buildLine(pick(TARI.slice(1), 1)[0], TARI, 'g:tari'), meaningOf(pick(TARI, 1)[0], TARI, 'g:tari'),
      buildLine(pick(KOTO, 1)[0], KOTO, 'g:koto'), meaningOf(pick(KOTO, 1)[0], KOTO, 'g:koto'),
    ]),
    sayIt({ id: 's_sushi_tabetai', cue: 'Last one: tell a friend you want to eat sushi.', scene: 'sushi', text: true, item: 'g:tai' }),
  ];
}

const YA = ['s_shumi_nan', 's_tsuri_ya', 's_piano_ya', 's_sushi_ya', 's_kyoto_ya'], MO2 = ['s_hachijikan_mo', 's_juunin_mo', 's_mittsu_mo', 's_sanjikan_mo'];
const NARITAI = ['s_shourai_nani', 's_isha_naritai', 's_kaishain_naritakunai', 's_gaikoku_hatarakitai', 's_sensei_naritai'], J28 = [...'買立言'];
function chapter51(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['shumi', 'tsuri'], ['noborimasu', 'onsen']), grammarNote('ya', ['s_shumi_nan', 's_tsuri_ya', 's_sushi_ya']),
    practise(meaningOf('s_piano_ya', YA, 'g:ya')), practise(buildLine('s_tsuri_ya', YA, 'g:ya')), practise(buildLine('s_sushi_ya', YA, 'g:ya')),
    meaningOf('s_kyoto_ya', YA, 'g:ya'), buildLine('s_piano_ya', YA, 'g:ya'), meaningOf('s_sushi_ya', YA, 'g:ya'), buildLine('s_kyoto_ya', YA, 'g:ya'), meaningOf('s_shumi_nan', YA, 'g:ya'),
    choose({ tag: 'read', item: 'g:ya', cols: 1, prompt: 'Which one hints there were other things too?', opts: [{ jp: 'すしや てんぷら', ok: true }, { jp: 'すしと てんぷら' }], ok: 'Correct. や means “and things like that”.', no: 'と is the full list; や hints there was more.' }),
    spell('shumi', 'audio'), spell('tsuri', 'pic'),
    sayIt({ id: 's_tsuri_ya', cue: 'Mr Katō asks about your hobbies. Fishing, walks and so on.', partner: { id: 's_shumi_nan', who: 'Mr Katō' }, item: 'g:ya' }),
  ];
  if (n === 1) return [grammarNote('mo2', ['s_hachijikan_mo', 's_juunin_mo', 's_mittsu_mo']),
    practise(meaningOf('s_sanjikan_mo', MO2, 'g:mo2')), practise(buildLine('s_hachijikan_mo', MO2, 'g:mo2')), practise(buildLine('s_juunin_mo', MO2, 'g:mo2')),
    meaningOf('s_mittsu_mo', MO2, 'g:mo2'), buildLine('s_sanjikan_mo', MO2, 'g:mo2'), meaningOf('s_hachijikan_mo', MO2, 'g:mo2'), buildLine('s_mittsu_mo', MO2, 'g:mo2'), meaningOf('s_juunin_mo', MO2, 'g:mo2'),
    choose({ tag: 'read', item: 'g:mo2', cols: 1, prompt: 'Which one sounds surprised at how long it took?', opts: [{ jp: 'さんじかんも かかりました', ok: true }, { jp: 'さんじかん かかりました' }], ok: 'Correct. も after a number stresses that it is a lot.', no: 'も after the number adds “a whole…”: さんじかんも.' }),
    sayIt({ id: 's_hachijikan_mo', cue: 'Tell Aya you slept a whole eight hours yesterday.', scene: 'sleep', text: true, item: 'g:mo2' }),
  ];
  if (n === 2) return [...kanaLesson(J28, [...J24, ...J25, ...J26, ...J27], base), ...J28.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kaishain', 'gaikoku'], ['shumi', 'tsuri']), grammarNote('naritai', ['s_shourai_nani', 's_isha_naritai', 's_gaikoku_hatarakitai']),
    practise(meaningOf('s_kaishain_naritakunai', NARITAI, 'g:naritai')), practise(buildLine('s_isha_naritai', NARITAI, 'g:naritai')), practise(buildLine('s_sensei_naritai', NARITAI, 'g:naritai')),
    meaningOf('s_sensei_naritai', NARITAI, 'g:naritai'), buildLine('s_gaikoku_hatarakitai', NARITAI, 'g:naritai'), meaningOf('s_gaikoku_hatarakitai', NARITAI, 'g:naritai'), buildLine('s_shourai_nani', NARITAI, 'g:naritai'), meaningOf('s_isha_naritai', NARITAI, 'g:naritai'),
    spell('kaishain', 'pic'), spell('gaikoku', 'audio'),
    sayIt({ id: 's_isha_naritai', cue: 'Mr Katō asks what you want to be in the future. A doctor.', partner: { id: 's_shourai_nani', who: 'Mr Katō' }, item: 'g:naritai' }),
  ];
  return [
    dialogue('Hobbies and dreams.', [['Mr Katō', 'm', 's_shumi_nan'], ['Aya', 'f', 's_piano_ya'], ['Mr Katō', 'm', 's_shourai_nani'], ['Kenji', 'm', 's_sensei_naritai']]),
    ...shuffle<Card>([
      recallSound(pick(J28, 1)[0]), recallLetter(pick([...J27, ...J28], 1)[0]), writeKana(pick(J28, 1)[0], 'free'), writeKana(pick(J27, 1)[0], 'free'),
      spell(pick(['shumi', 'tsuri', 'kaishain', 'gaikoku'], 1)[0], 'pic'), spell(pick(WISH, 1)[0], 'audio'), spell(pick(['souji', 'sentaku'], 1)[0], 'pic'),
      buildLine(pick(YA, 1)[0], YA, 'g:ya'), meaningOf(pick(YA, 1)[0], YA, 'g:ya'), buildLine(pick(MO2, 1)[0], MO2, 'g:mo2'), meaningOf(pick(MO2, 1)[0], MO2, 'g:mo2'),
      buildLine(pick(NARITAI, 1)[0], NARITAI, 'g:naritai'), meaningOf(pick(TAI, 1)[0], TAI, 'g:tai'),
    ]),
    sayIt({ id: 's_gaikoku_hatarakitai', cue: 'Last one: say you want to work abroad.', scene: 'globe', text: true, item: 'g:naritai' }),
  ];
}

const KOTO2 = ['s_ichido_mo', 's_nihon_deta_koto', 's_mita_koto_aru', 's_iie_mada_mita', 's_kimono_kaitai'], J29 = [...'間校古'];
function chapter52(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['demasu', 'kaimasu'], ['gaikoku', 'ichido']), grammarNote('koto2', ['s_ichido_mo', 's_mita_koto_aru', 's_iie_mada_mita']),
    practise(meaningOf('s_nihon_deta_koto', KOTO2, 'g:koto2')), practise(buildLine('s_ichido_mo', KOTO2, 'g:koto2')), practise(buildLine('s_mita_koto_aru', KOTO2, 'g:koto2')),
    meaningOf('s_kimono_kaitai', KOTO2, 'g:koto2'), buildLine('s_iie_mada_mita', KOTO2, 'g:koto2'), meaningOf('s_ichido_mo', KOTO2, 'g:koto2'), buildLine('s_nihon_deta_koto', KOTO2, 'g:koto2'), meaningOf('s_iie_mada_mita', KOTO2, 'g:koto2'),
    spell('demasu', 'audio'), spell('kaimasu', 'pic'),
    sayIt({ id: 's_iie_mada_mita', cue: 'Kenji asks if you have seen that film. Not yet.', partner: { id: 's_mita_koto_aru', who: 'Kenji' }, item: 'g:koto2' }),
  ];
  if (n === 1) return [...kanaLesson(J29, [...J25, ...J26, ...J27, ...J28], base), ...J29.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('The deal.', [['Mika', 'f', 's_mita_koto_aru'], ['Aya', 'f', 's_ichido_mo'], ['Kenji', 'm', 's_fuji_koto'], ['Aya', 'f', 's_nobotta_koto_nai']]),
    ...shuffle<Card>([
      recallSound(pick(J29, 1)[0]), recallLetter(pick([...J28, ...J29], 1)[0]), writeKana(pick(J29, 1)[0], 'free'), writeKana(pick(J28, 1)[0], 'free'),
      spell(pick(['demasu', 'kaimasu'], 1)[0], 'pic'), spell(pick(WISH, 1)[0], 'audio'), spell(pick(['shumi', 'tsuri'], 1)[0], 'pic'),
      buildLine(pick(KOTO2, 1)[0], KOTO2, 'g:koto2'), meaningOf(pick(KOTO2, 1)[0], KOTO2, 'g:koto2'), meaningOf(pick(KOTO, 1)[0], KOTO, 'g:koto'), buildLine(pick(TAI, 1)[0], TAI, 'g:tai'),
      meaningOf(pick(YA, 1)[0], YA, 'g:ya'), buildLine(pick(TARI.slice(1), 1)[0], TARI, 'g:tari'),
    ]),
    sayIt({ id: 's_ichido_mo', cue: 'Last one: say you have never been abroad.', scene: 'globe', text: true, item: 'g:koto2' }),
  ];
}

function chapter53(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_dream', 'read', 'Where does the writer want to work?', 'Abroad', ['In Tokyo', 'At a school'])), q('r_dream', 'read', 'What does the writer want to be?', 'A doctor', ['A teacher', 'An office worker']),
    q('r_dream', 'read', 'What does the writer do every day now?', 'Studies and reads', ['Works', 'Swims']),
    practise(q('r_holiday', 'read', 'Where did the writer go?', 'Kyoto, Osaka and so on', ['Only Tokyo', 'Abroad'])), q('r_holiday', 'read', 'How long did the train take?', 'A whole three hours', ['One hour', 'Eight hours']),
    practise(q('r_never', 'read', 'What has the writer never done?', 'Climbed Mt Fuji', ['Been abroad', 'Eaten sushi'])), q('r_never', 'read', 'When do they want to do it?', 'This summer', ['Next winter', 'Tomorrow']),
  ];
  if (n === 1) return [
    practise(q('r_holiday', 'hear', 'What did they do there?', 'Walks and hot springs', ['Shopping and karaoke', 'Swimming'])), q('r_dream', 'hear', 'What job does the writer want?', 'Doctor', ['Teacher', 'Chef']),
    practise(q('r_never', 'hear', 'Which mountain?', 'Mt Fuji', ['A mountain in Kyoto', 'None'])), q('r_holiday', 'hear', 'How did they travel?', 'By train', ['By plane', 'By car']),
    meaningOf(pick(TAI, 1)[0], TAI, 'g:tai'), meaningOf(pick(TARI, 1)[0], TARI, 'g:tari'), meaningOf(pick(KOTO, 1)[0], KOTO, 'g:koto'), meaningOf(pick(NARITAI, 1)[0], NARITAI, 'g:naritai'),
  ];
  if (n === 2) return [
    dialogue('Mr Katō asks about the break.', [['Mr Katō', 'm', 's_nani_shitai'], ['Mika', 'f', 's_onsen_ikitai'], ['Mr Katō', 'm', 's_fuji_koto'], ['Mika', 'f', 's_nobotta_koto_nai']]),
    practise(buildLine('s_souji_tari', TARI, 'g:tari')), buildLine('s_tsuri_ya', YA, 'g:ya'), buildLine('s_isha_naritai', NARITAI, 'g:naritai'),
    sayIt({ id: 's_onsen_ikitai', cue: 'Say you want to go to a hot spring.', scene: 'onsen', text: true, item: 'g:tai' }),
    sayIt({ id: 's_eiga_tari', cue: 'Say you watch films, read books and so on.', scene: 'book', text: true, item: 'g:tari' }),
    sayIt({ id: 's_sushi_koto', cue: 'Say you have eaten sushi before.', scene: 'sushi', text: true, item: 'g:koto' }),
    sayIt({ id: 's_ichido_arimasu', cue: 'A friend asks if you have climbed Mt Fuji. Yes, once.', partner: { id: 's_fuji_koto', who: 'Friend' }, item: 'g:koto' }),
  ];
  const J = [...J27, ...J28, ...J29];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...WISH, 'souji', 'sentaku', 'noborimasu', 'ichido', 'shumi', 'tsuri', 'kaishain', 'gaikoku', 'demasu', 'kaimasu'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TAI, 1)[0], TAI, 'g:tai'), meaningOf(pick(TARI, 1)[0], TARI, 'g:tari'), buildLine(pick(KOTO, 1)[0], KOTO, 'g:koto'), meaningOf(pick(YA, 1)[0], YA, 'g:ya'),
      buildLine(pick(MO2, 1)[0], MO2, 'g:mo2'), meaningOf(pick(NARITAI, 1)[0], NARITAI, 'g:naritai'), buildLine(pick(KOTO2, 1)[0], KOTO2, 'g:koto2'), meaningOf(pick(KOTO2, 1)[0], KOTO2, 'g:koto2'),
      formQ('g:tai', 'たい form', 'のみます', 'のみたい', ['のむたい', 'のんだい']),
    ]),
    sayIt({ id: 's_sensei_naritai', cue: 'Last one: say you want to become a Japanese teacher.', scene: 'teacher', text: true, item: 'g:naritai' }),
  ];
}

const NDESU = ['s_doushita', 's_atama_itai', 's_onaka_itai', 's_nodo_itai', 's_genki_nai'], SUGI = ['s_tabesugi', 's_nomisugi', 's_takasugi', 's_samusugi', 's_netsu_aru', 's_kaze_hiita'];
const HOU = ['s_kusuri_hou', 's_yasunda_hou', 's_ikanai_hou', 's_neta_hou'], BODYW = ['atama', 'onaka', 'nodo', 'itai'], J30 = [...'白社会'];
function chapter54(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(BODYW, ['kami', 'me']), grammarNote('ndesu', ['s_doushita', 's_atama_itai', 's_nodo_itai']),
    practise(meaningOf('s_onaka_itai', NDESU, 'g:ndesu')), practise(buildLine('s_atama_itai', NDESU, 'g:ndesu')), practise(buildLine('s_doushita', NDESU, 'g:ndesu')),
    meaningOf('s_genki_nai', NDESU, 'g:ndesu'), buildLine('s_nodo_itai', NDESU, 'g:ndesu'), meaningOf('s_nodo_itai', NDESU, 'g:ndesu'), buildLine('s_onaka_itai', NDESU, 'g:ndesu'), meaningOf('s_doushita', NDESU, 'g:ndesu'),
    ...shuffle([spell('atama', 'pic'), spell('onaka', 'audio'), spell('nodo', 'pic'), spell('itai', 'audio')]),
    sayIt({ id: 's_atama_itai', cue: 'Aya asks what the matter is. You have a headache.', partner: { id: 's_doushita', who: 'Aya' }, item: 'g:ndesu' }),
  ];
  if (n === 1) return [...wordSet(['kaze_cold', 'netsu'], ['atama', 'itai']), grammarNote('sugiru', ['s_tabesugi', 's_takasugi', 's_kaze_hiita']),
    practise(meaningOf('s_nomisugi', SUGI, 'g:sugiru')), practise(buildLine('s_tabesugi', SUGI, 'g:sugiru')), practise(formQ('g:sugiru', 'too much form', 'たべます', 'たべすぎます', ['たべるすぎます', 'たべてすぎます'])),
    meaningOf('s_samusugi', SUGI, 'g:sugiru'), buildLine('s_takasugi', SUGI, 'g:sugiru'), meaningOf('s_netsu_aru', SUGI, 'g:sugiru'), buildLine('s_kaze_hiita', SUGI, 'g:sugiru'), meaningOf('s_takasugi', SUGI, 'g:sugiru'),
    formQ('g:sugiru', 'too much form', 'たかい', 'たかすぎます', ['たかいすぎます', 'たかくすぎます']),
    spell('kaze_cold', 'audio'), spell('netsu', 'pic'),
    sayIt({ id: 's_kaze_hiita', cue: 'Call your teacher: you’ve caught a cold.', scene: 'sickbed', text: true, item: 'g:sugiru' }),
  ];
  if (n === 2) return [...kanaLesson(J30, [...J26, ...J27, ...J28, ...J29], base), ...J30.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kusuri', 'yasumimasu'], ['kaze_cold', 'netsu']), grammarNote('hougaii', ['s_kusuri_hou', 's_yasunda_hou', 's_ikanai_hou']),
    practise(meaningOf('s_neta_hou', HOU, 'g:hougaii')), practise(buildLine('s_kusuri_hou', HOU, 'g:hougaii')), practise(buildLine('s_yasunda_hou', HOU, 'g:hougaii')),
    meaningOf('s_ikanai_hou', HOU, 'g:hougaii'), buildLine('s_neta_hou', HOU, 'g:hougaii'), meaningOf('s_kusuri_hou', HOU, 'g:hougaii'), buildLine('s_ikanai_hou', HOU, 'g:hougaii'), meaningOf('s_yasunda_hou', HOU, 'g:hougaii'),
    choose({ tag: 'read', item: 'g:hougaii', cols: 1, prompt: 'You should take medicine:', opts: [{ jp: 'くすりを のんだ ほうが いいですよ', ok: true }, { jp: 'くすりを のむ ほうが いいですよ' }, { jp: 'くすりを のんで ほうが いいですよ' }], ok: 'Correct. Advice uses the casual past: のんだ.', no: 'Advice uses the past: のんだ ほうが いいですよ.' }),
    spell('kusuri', 'pic'), spell('yasumimasu', 'audio'),
    sayIt({ id: 's_yasunda_hou', cue: 'Kenji has a fever. Tell him he should rest at home.', scene: 'bed', text: true, item: 'g:hougaii' }),
  ];
  return [
    dialogue('Dr Aya.', [['Aya', 'f', 's_doushita'], ['Kenji', 'm', 's_atama_itai'], ['Kenji', 'm', 's_tabesugi'], ['Aya', 'f', 's_kusuri_hou']]),
    ...shuffle<Card>([
      recallSound(pick(J30, 1)[0]), recallLetter(pick([...J29, ...J30], 1)[0]), writeKana(pick(J30, 1)[0], 'free'), writeKana(pick(J29, 1)[0], 'free'),
      spell(pick(BODYW, 1)[0], 'pic'), spell(pick(['kaze_cold', 'netsu', 'kusuri', 'yasumimasu'], 1)[0], 'audio'), spell(pick(WISH, 1)[0], 'pic'),
      buildLine(pick(NDESU, 1)[0], NDESU, 'g:ndesu'), meaningOf(pick(NDESU, 1)[0], NDESU, 'g:ndesu'), buildLine(pick(SUGI, 1)[0], SUGI, 'g:sugiru'), meaningOf(pick(SUGI, 1)[0], SUGI, 'g:sugiru'),
      buildLine(pick(HOU, 1)[0], HOU, 'g:hougaii'), meaningOf(pick(HOU, 1)[0], HOU, 'g:hougaii'),
    ]),
    sayIt({ id: 's_onaka_itai', cue: 'Last one: tell the nurse your stomach hurts.', scene: 'stomach', text: true, item: 'g:ndesu' }),
  ];
}

const NODE = ['s_shiken_node', 's_kaze_node', 's_isogashii_node', 's_ame_node'], NAKE = ['s_benkyou_nakereba', 's_kusuri_nakereba', 's_okinakereba', 's_kaeranakereba', 's_hatarakanakereba'];
const DESHOU = ['s_ame_deshou', 's_kumori_deshou', 's_samui_deshou', 's_kenji_kuru_deshou', 's_tsukareta_deshou'], J31 = [...'体病院'];
function chapter55(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['shiken'], ['kusuri', 'netsu']), grammarNote('node', ['s_shiken_node', 's_kaze_node', 's_ame_node']),
    practise(meaningOf('s_isogashii_node', NODE, 'g:node')), practise(buildLine('s_shiken_node', NODE, 'g:node')), practise(buildLine('s_kaze_node', NODE, 'g:node')),
    meaningOf('s_ame_node', NODE, 'g:node'), buildLine('s_isogashii_node', NODE, 'g:node'), meaningOf('s_shiken_node', NODE, 'g:node'), buildLine('s_ame_node', NODE, 'g:node'), meaningOf('s_kaze_node', NODE, 'g:node'),
    choose({ tag: 'read', item: 'g:node', cols: 1, prompt: 'Because it’s raining: あめ＿ので', opts: [{ jp: 'な', ok: true }, { jp: 'だ' }, { jp: 'の' }], ok: 'Correct. Nouns add な before ので.', no: 'Nouns take な: あめなので.' }),
    spell('shiken', 'pic'),
    sayIt({ id: 's_shiken_node', cue: 'Aya invites you to karaoke. You have an exam tomorrow, so you’ll study.', scene: 'exam', text: true, item: 'g:node' }),
  ];
  if (n === 1) return [...wordSet(['karada'], ['shiken', 'atama']), grammarNote('nakereba', ['s_benkyou_nakereba', 's_okinakereba', 's_kaeranakereba']),
    practise(meaningOf('s_kusuri_nakereba', NAKE, 'g:nakereba')), practise(buildLine('s_benkyou_nakereba', NAKE, 'g:nakereba')), practise(formQ('g:nakereba', 'must form', 'いきます', 'いかなければ', ['いきなければ', 'いくなければ'])),
    meaningOf('s_hatarakanakereba', NAKE, 'g:nakereba'), buildLine('s_okinakereba', NAKE, 'g:nakereba'), meaningOf('s_okinakereba', NAKE, 'g:nakereba'), buildLine('s_kaeranakereba', NAKE, 'g:nakereba'), meaningOf('s_kaeranakereba', NAKE, 'g:nakereba'),
    formQ('g:nakereba', 'must form', 'たべます', 'たべなければ', ['たべかなければ', 'たばなければ']), formQ('g:nakereba', 'must form', 'します', 'しなければ', ['すなければ', 'さなければ']),
    spell('karada', 'audio'),
    sayIt({ id: 's_kaeranakereba', cue: 'It’s late at the party. Say you have to go home now.', scene: 'gohome', text: true, item: 'g:nakereba' }),
  ];
  if (n === 2) return [...kanaLesson(J31, [...J27, ...J28, ...J29, ...J30], base), ...J31.map((k) => practise(recallLetter(k)))];
  if (n === 3) return [...wordSet(['kumori', 'byouin'], ['hare', 'tenki']), grammarNote('deshou', ['s_ame_deshou', 's_kumori_deshou', 's_tsukareta_deshou']),
    practise(meaningOf('s_samui_deshou', DESHOU, 'g:deshou')), practise(buildLine('s_ame_deshou', DESHOU, 'g:deshou')), practise(buildLine('s_kumori_deshou', DESHOU, 'g:deshou')),
    meaningOf('s_kenji_kuru_deshou', DESHOU, 'g:deshou'), buildLine('s_samui_deshou', DESHOU, 'g:deshou'), meaningOf('s_tsukareta_deshou', DESHOU, 'g:deshou'), buildLine('s_kenji_kuru_deshou', DESHOU, 'g:deshou'), meaningOf('s_ame_deshou', DESHOU, 'g:deshou'),
    spell('kumori', 'pic'), spell('byouin', 'audio'),
    sayIt({ id: 's_ame_deshou', cue: 'You are reading the weather. Say it will probably rain tomorrow.', scene: 'forecast', text: true, item: 'g:deshou' }),
  ];
  return [
    dialogue('Exam week.', [['Aya', 'f', 's_karaoke_iki'], ['Mika', 'f', 's_shiken_node'], ['Kenji', 'm', 's_benkyou_nakereba'], ['Aya', 'f', 's_tsukareta_deshou']]),
    ...shuffle<Card>([
      recallSound(pick(J31, 1)[0]), recallLetter(pick([...J30, ...J31], 1)[0]), writeKana(pick(J31, 1)[0], 'free'), writeKana(pick(J30, 1)[0], 'free'),
      spell(pick(['shiken', 'karada', 'kumori', 'byouin'], 1)[0], 'pic'), spell(pick(BODYW, 1)[0], 'audio'), spell(pick(['kusuri', 'netsu'], 1)[0], 'pic'),
      buildLine(pick(NODE, 1)[0], NODE, 'g:node'), meaningOf(pick(NODE, 1)[0], NODE, 'g:node'), buildLine(pick(NAKE, 1)[0], NAKE, 'g:nakereba'), meaningOf(pick(NAKE, 1)[0], NAKE, 'g:nakereba'),
      buildLine(pick(DESHOU, 1)[0], DESHOU, 'g:deshou'), meaningOf(pick(DESHOU, 1)[0], DESHOU, 'g:deshou'),
    ]),
    sayIt({ id: 's_benkyou_nakereba', cue: 'Last one: say you have to study.', scene: 'study', text: true, item: 'g:nakereba' }),
  ];
}

const NDESU2 = ['s_doushite_yasunda', 's_kaze_hiitandesu', 's_kaisha_ikanakatta', 's_ani_atta', 's_tomodachi_au'], J32 = [...'医心元'];
function chapter56(n: number, base: string[]): Card[] {
  if (n === 0) return [...wordSet(['kaisha', 'aimasu'], ['byouin', 'shiken']), grammarNote('ndesu2', ['s_doushite_yasunda', 's_kaze_hiitandesu', 's_ani_atta']),
    practise(meaningOf('s_kaisha_ikanakatta', NDESU2, 'g:ndesu2')), practise(buildLine('s_kaze_hiitandesu', NDESU2, 'g:ndesu2')), practise(buildLine('s_tomodachi_au', NDESU2, 'g:ndesu2')),
    meaningOf('s_ani_atta', NDESU2, 'g:ndesu2'), buildLine('s_doushite_yasunda', NDESU2, 'g:ndesu2'), meaningOf('s_tomodachi_au', NDESU2, 'g:ndesu2'), buildLine('s_ani_atta', NDESU2, 'g:ndesu2'), meaningOf('s_doushite_yasunda', NDESU2, 'g:ndesu2'),
    choose({ tag: 'read', item: 'g:ndesu2', cols: 1, prompt: 'I met my brother: あに＿ あいました', opts: [{ jp: 'に', ok: true }, { jp: 'を' }, { jp: 'で' }], ok: 'Correct. You meet に a person.', no: 'あいます takes に: あにに あいました.' }),
    spell('kaisha', 'pic'), spell('aimasu', 'audio'),
    sayIt({ id: 's_kaze_hiitandesu', cue: 'Mr Katō asks why you were off yesterday. You’d caught a cold.', partner: { id: 's_doushite_yasunda', who: 'Mr Katō' }, item: 'g:ndesu2' }),
  ];
  if (n === 1) return [...kanaLesson(J32, [...J28, ...J29, ...J30, ...J31], base), ...J32.map((k) => practise(recallLetter(k)))];
  return [
    dialogue('Kenji’s excuses.', [['Mr Katō', 'm', 's_doushite_yasunda'], ['Kenji', 'm', 's_kaze_hiitandesu'], ['Aya', 'f', 's_kaisha_ikanakatta'], ['Kenji', 'm', 's_ani_atta']]),
    ...shuffle<Card>([
      recallSound(pick(J32, 1)[0]), recallLetter(pick([...J31, ...J32], 1)[0]), writeKana(pick(J32, 1)[0], 'free'), writeKana(pick(J31, 1)[0], 'free'),
      spell(pick(['kaisha', 'aimasu'], 1)[0], 'pic'), spell(pick(BODYW, 1)[0], 'audio'), spell(pick(['shiken', 'kumori'], 1)[0], 'pic'),
      buildLine(pick(NDESU2, 1)[0], NDESU2, 'g:ndesu2'), meaningOf(pick(NDESU2, 1)[0], NDESU2, 'g:ndesu2'), meaningOf(pick(HOU, 1)[0], HOU, 'g:hougaii'), buildLine(pick(NODE, 1)[0], NODE, 'g:node'),
      meaningOf(pick(DESHOU, 1)[0], DESHOU, 'g:deshou'), buildLine(pick(SUGI, 1)[0], SUGI, 'g:sugiru'),
    ]),
    sayIt({ id: 's_tomodachi_au', cue: 'Last one: say you are meeting a friend tomorrow.', scene: 'handshake', text: true, item: 'g:ndesu2' }),
  ];
}

function chapter57(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_doctor', 'read', 'What hurts?', 'The throat', ['The head', 'The stomach'])), q('r_doctor', 'read', 'What else is wrong?', 'A fever', ['A cough', 'Nothing']),
    q('r_doctor', 'read', 'What does the doctor say to do?', 'Take medicine and rest', ['Go to work', 'Eat a lot']),
    practise(q('r_forecast', 'read', 'What is the weather in the afternoon?', 'Cloudy', ['Sunny', 'Snow'])), q('r_forecast', 'read', 'Why go home early?', 'It will get cold', ['It will be hot', 'The shops close']),
    practise(q('r_excuse', 'read', 'Why was the writer off school?', 'A cold', ['An exam', 'A trip'])), q('r_excuse', 'read', 'What must the writer do today?', 'Rest at home', ['Go to school', 'See a friend']),
  ];
  if (n === 1) return [
    practise(q('r_doctor', 'hear', 'What is it?', 'A cold', ['Too much food', 'Nothing'])), q('r_forecast', 'hear', 'What about tonight?', 'Rain', ['Sun', 'Clouds']),
    practise(q('r_excuse', 'hear', 'Does the writer still have a fever?', 'Yes', ['No', 'Only in the morning'])), q('r_forecast', 'hear', 'What about the morning?', 'Sunny', ['Rainy', 'Cloudy']),
    meaningOf(pick(NDESU, 1)[0], NDESU, 'g:ndesu'), meaningOf(pick(HOU, 1)[0], HOU, 'g:hougaii'), meaningOf(pick(NAKE, 1)[0], NAKE, 'g:nakereba'), meaningOf(pick(DESHOU, 1)[0], DESHOU, 'g:deshou'),
  ];
  if (n === 2) return [
    dialogue('Mika plays the doctor.', [['Mika', 'f', 's_doushita'], ['Kenji', 'm', 's_nodo_itai'], ['Kenji', 'm', 's_netsu_aru'], ['Mika', 'f', 's_yasunda_hou']]),
    practise(buildLine('s_atama_itai', NDESU, 'g:ndesu')), buildLine('s_kusuri_hou', HOU, 'g:hougaii'), buildLine('s_shiken_node', NODE, 'g:node'),
    sayIt({ id: 's_nodo_itai', cue: 'Tell the doctor your throat hurts.', scene: 'throat', text: true, item: 'g:ndesu' }),
    sayIt({ id: 's_neta_hou', cue: 'Tell a tired friend they should go to bed early.', scene: 'bed', text: true, item: 'g:hougaii' }),
    sayIt({ id: 's_okinakereba', cue: 'Say you have to get up early tomorrow.', scene: 'getup', text: true, item: 'g:nakereba' }),
    sayIt({ id: 's_kaze_hiitandesu', cue: 'Your boss asks why you were off. You’d caught a cold.', partner: { id: 's_doushite_yasunda', who: 'Boss' }, item: 'g:ndesu2' }),
  ];
  const J = [...J30, ...J31, ...J32];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...BODYW, 'kaze_cold', 'netsu', 'kusuri', 'yasumimasu', 'shiken', 'karada', 'kumori', 'byouin', 'kaisha', 'aimasu'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NDESU, 1)[0], NDESU, 'g:ndesu'), meaningOf(pick(SUGI, 1)[0], SUGI, 'g:sugiru'), buildLine(pick(HOU, 1)[0], HOU, 'g:hougaii'), meaningOf(pick(NODE, 1)[0], NODE, 'g:node'),
      buildLine(pick(NAKE, 1)[0], NAKE, 'g:nakereba'), meaningOf(pick(DESHOU, 1)[0], DESHOU, 'g:deshou'), buildLine(pick(NDESU2, 1)[0], NDESU2, 'g:ndesu2'), meaningOf(pick(NDESU2, 1)[0], NDESU2, 'g:ndesu2'),
      formQ('g:sugiru', 'too much form', 'のみます', 'のみすぎます', ['のむすぎます', 'のんですぎます']),
    ]),
    sayIt({ id: 's_doushita', cue: 'Last one: your friend looks unwell. Ask what the matter is.', scene: 'sickbed', text: true, item: 'g:ndesu' }),
  ];
}

const XS1 = ['ティ', 'ディ'], XS2 = ['ファ', 'フィ', 'フェ', 'フォ'], XS3 = ['ウィ', 'ウェ', 'ウォ', 'チェ', 'シェ', 'ジェ'];
const XW1 = ['tisshu', 'aisutii', 'shiidii'], XW2 = ['kafe', 'fooku', 'sofa', 'firumu'], XW3 = ['chekkuin', 'shefu', 'ueitaa', 'harowin', 'jettokoosutaa', 'uookingu'];
const CAFE13 = ['s_aisutii_kudasai', 's_tisshu_arimasu', 's_fooku_kudasai', 's_kafe_aimashou', 's_sofa_suwatte', 's_shefu_ryouri', 's_harowin_paatii', 's_coaster_suki', 's_menyuu_onegai', 's_uookingu_mainichi', 's_chekkuin_nanji'];
function chapter58(n: number, base: string[]): Card[] {
  if (n === 0) return [grammarNote('newsounds', ['s_aisutii_kudasai']), ...[...'ァィゥェォ'].map((k) => meetKana(k, 'Next')), ...comboLesson(XS1), ...wordSet(XW1, ['paatii', 'koohii']),
    practise(typeSound('ティッシュ')), typeSound('アイスティー'), ...shuffle(XW1.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic'))),
    practise(meaningOf('s_aisutii_kudasai', CAFE13.slice(0, 4))), meaningOf('s_tisshu_arimasu', CAFE13.slice(0, 4))];
  if (n === 1) return [...comboLesson(XS2), ...wordSet(XW2, XW1),
    practise(typeSound('カフェ')), typeSound('フォーク'), ...shuffle(XW2.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic'))),
    practise(buildLine('s_fooku_kudasai', CAFE13)), buildLine('s_kafe_aimashou', CAFE13), meaningOf('s_sofa_suwatte', CAFE13),
    sayIt({ id: 's_aisutii_kudasai', cue: 'You are at the café counter. Order an iced tea.', scene: 'icedtea', text: true })];
  if (n === 2) return [...comboLesson(XS3), ...wordSet(XW3, XW2),
    practise(typeSound('シェフ')), typeSound('ウェイター'), ...shuffle(pick(XW3, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic'))),
    practise(meaningOf('s_shefu_ryouri', CAFE13)), buildLine('s_harowin_paatii', CAFE13), meaningOf('s_chekkuin_nanji', CAFE13), buildLine('s_coaster_suki', CAFE13),
    sayIt({ id: 's_menyuu_onegai', cue: 'Catch the waiter’s eye and ask for the menu.', scene: 'waiter', text: true })];
  const q = about, X = [...XS1, ...XS2, ...XS3];
  return [
    practise(q('r_kafe', 'read', 'What was the café like?', 'Quiet, with sofas', ['Noisy and crowded', 'Small, with no seats'])), q('r_kafe', 'read', 'What did the writer drink?', 'Iced tea', ['Coffee', 'Juice']),
    q('r_kafe', 'hear', 'Who made the cake?', 'The chef', ['The writer', 'A friend']),
    dialogue('Mika and Kenji at the new café.', [['Mika', 'f', 's_menyuu_onegai'], ['Kenji', 'm', 's_fooku_kudasai'], ['Mika', 'f', 's_aisutii_kudasai'], ['Kenji', 'm', 's_shefu_ryouri']]),
    ...shuffle<Card>([
      ...pick(X, 4).map((k, i) => (i % 2 ? recallLetter(k) : recallSound(k))), ...pick([...XW1, ...XW2, ...XW3], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      meaningOf(pick(CAFE13, 1)[0], CAFE13), buildLine(pick(CAFE13, 1)[0], CAFE13),
    ]),
    sayIt({ id: 's_kafe_aimashou', cue: 'Last one: suggest meeting a friend at the café.', scene: 'cafe', text: true }),
  ];
}

/** The N5 practice test: nothing new, everything from the first year, studied once more before each graded part. */
const N5G = GRAMMAR.filter((g) => g.examples.length >= 3 && g.examples.every((id) => L[id]));
const N5W = WORDS.filter((w) => !w.mixed && !w.id.startsWith('k_') && w.step <= 260 && [...L[w.id].ja].length <= 6).map((w) => w.id);
const N5K = KANJI.map((k) => k.k);
const gq = (g: typeof N5G[number], i: number) => { const id = pick(g.examples, 1)[0]; return i % 2 ? buildLine(id, g.examples, `g:${g.id}`) : meaningOf(id, g.examples, `g:${g.id}`); };
const N5R: [string, string, string, string[]][] = [
  ['r_n5_mail', 'When is the party?', 'Saturday', ['Sunday', 'Friday']], ['r_n5_mail', 'What time does it start?', 'Six in the evening', ['Nine in the evening', 'Six in the morning']],
  ['r_n5_mail', 'What should Mika bring?', 'Some drinks', ['A cake', 'Nothing']], ['r_n5_mail', 'Who will probably come?', 'Kenji', ['Mr Katō', 'Nobody else']],
  ['r_n5_diary', 'What was the weather?', 'Rain', ['Sun', 'Snow']], ['r_n5_diary', 'What did the writer do at home?', 'Watched a film', ['Read a book', 'Cleaned']],
  ['r_n5_diary', 'What did the writer eat too much of?', 'Cake', ['Sushi', 'Bread']], ['r_n5_diary', 'Who did the writer phone?', 'An older brother', ['A friend', 'A teacher']],
  ['r_n5_notice', 'When does the library close?', 'At five', ['At nine', 'At six']], ['r_n5_notice', 'Which day is it closed?', 'Monday', ['Sunday', 'Saturday']],
  ['r_n5_notice', 'What must you not do there?', 'Eat or drink', ['Read', 'Talk quietly']], ['r_n5_notice', 'Can you take photos?', 'No', ['Yes', 'Only on Mondays']],
];
function chapter59(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(recallSound(pick(N5K, 1)[0])), practise(spell(pick(N5W, 1)[0], 'audio')),
    ...shuffle<Card>([...pick(N5K, 8).map((k, i) => (i % 2 ? recallLetter(k) : recallSound(k))), ...pick(N5W, 6).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic'))]),
  ];
  if (n === 1) { const gs = pick(N5G, 12); return [practise(gq(gs[0], 0)), practise(gq(gs[1], 1)), ...gs.slice(2).map(gq)]; }
  if (n === 2) return ['r_n5_mail', 'r_n5_diary', 'r_n5_notice'].flatMap((id) => { const qs = shuffle(N5R.filter((r) => r[0] === id)); return [practise(q(id, 'read', qs[0][1], qs[0][2], qs[0][3])), ...qs.slice(1, 3).map((r) => q(id, 'read', r[1], r[2], r[3]))]; });
  if (n === 3) return [
    dialogue('Aya reads her message aloud.', [['Aya', 'f', 'r_n5_mail']]),
    ...shuffle(N5R).slice(0, 7).map((r, i) => (i ? q(r[0], 'hear', r[1], r[2], r[3]) : practise(q(r[0], 'hear', r[1], r[2], r[3])))),
    q('r_doctor', 'hear', 'What does the doctor say to do?', 'Take medicine and rest', ['Go to work', 'Eat a lot']), q('r_forecast', 'hear', 'What about tonight?', 'Rain', ['Sun', 'Clouds']),
  ];
  return [
    ...shuffle<Card>([
      ...pick(N5K, 4).map((k, i) => (i % 2 ? recallLetter(k) : recallSound(k))), ...pick(N5W, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      ...pick(N5G, 6).map(gq), ...pick(N5R, 4).map((r, i) => q(r[0], i % 2 ? 'hear' : 'read', r[1], r[2], r[3])),
    ]),
    sayIt({ id: 's_kaze_hiitandesu', cue: 'Last one: your teacher asks why you missed the practice test. You’d caught a cold.', partner: { id: 's_doushite_yasunda', who: 'Mr Katō' } }),
  ];
}

/** A grammar step: new words, the note, practice, then the graded mix, spelling and one line to say. */
const gStep = (ws: string[], old: string[], g: string, pool: string[], extra: Card[], say: Card): Card[] => [
  ...(ws.length ? wordSet(ws, old) : []), grammarNote(g, pool.slice(0, 3)),
  practise(meaningOf(pool[0], pool, `g:${g}`)), practise(buildLine(pool[1], pool, `g:${g}`)), practise(buildLine(pool[2], pool, `g:${g}`)),
  ...shuffle(pool).slice(0, 5).map((id, i) => (i % 2 ? buildLine(id, pool, `g:${g}`) : meaningOf(id, pool, `g:${g}`))),
  ...extra, ...ws.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')), say];
const KANOU = ['s_taberaremasu', 's_hai_taberaremasu', 's_hayaku_okiraremasen', 's_ashita_koraremasu', 's_eiga_miraremasu'];
const KANOU2 = ['s_oyogemasu', 's_nihongo_hanasemasu', 's_kanji_yomemasu', 's_unten_dekimasu', 's_ryouri_tsukuremasu', 's_ikemasen_kara'];
const SHI = ['s_yasui_shi', 's_hima_ja_nai_shi', 's_shigoto_omoshiroi_shi', 's_tsumaranai_shi'], SOU = ['s_oishisou', 's_karasou', 's_takasou', 's_genkisou', 's_amasou', 's_tsumaranasasou'];
const TEMIRU = ['s_tabetemimasu', 's_tsukuttemimasu', 's_ittemitai', 's_hanashitemite', 's_nondemimasu'], NARA = ['s_supootsu_nara', 's_nomimono_nara', 's_tabemono_nara', 's_doyoubi_nara'];
const KAI = ['s_sankai_oyogu', 's_nikai_denwa', 's_nankai_iku', 's_ikkai_kaeru'], J33 = [...'物料理'], J34 = [...'肉鳥飯'], J35 = [...'海空港'];
const W60 = ['mensetsu', 'eigo', 'kyuuryou'], W61 = ['yasai', 'karai', 'tsumaranai'], FREQ = ['ichinichi', 'isshuukan', 'kai_times'];
const kanjiStep = (j: string[], old: string[], ws: string[], oldW: string[], base: string[]) => [...kanaLesson(j, old, base), ...j.map((k) => practise(recallLetter(k))), ...(ws.length ? [...wordSet(ws, oldW), ...ws.map((id, i) => spell(id, i % 2 ? 'audio' : 'pic'))] : [])];
function chapter60(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(W60, ['shigoto', 'arubaito'], 'kanou', KANOU, [
    formQ('g:kanou', 'potential form', 'たべます', 'たべられます', ['たべます', 'たべさせます']), formQ('g:kanou', 'potential form', 'きます (come)', 'こられます', ['きられます', 'くられます'])],
    sayIt({ id: 's_hai_taberaremasu', cue: 'The interviewer asks if you can eat sushi. You can.', partner: { id: 's_taberaremasu', who: 'Interviewer' }, item: 'g:kanou' }));
  if (n === 1) return gStep(['unten', 'dekimasu'], W60, 'kanou2', KANOU2, [
    practise(formQ('g:kanou2', 'potential form', 'およぎます', 'およげます', ['およがれます', 'およぎられます'])), formQ('g:kanou2', 'potential form', 'よみます', 'よめます', ['よまれます', 'よみられます']),
    formQ('g:kanou2', 'potential form', 'します', 'できます', ['しられます', 'せます'])],
    sayIt({ id: 's_unten_dekimasu', cue: 'The interviewer wants to know your skills. Say you can drive.', scene: 'driving', text: true, item: 'g:kanou2' }));
  if (n === 2) return kanjiStep(J33, [...J30, ...J31, ...J32], ['tabemono'], ['nomimono', 'ryouri'], base);
  return [
    practise(about('r_baito', 'read', 'What job is this about?', 'Kenji’s job interview', ['Aya’s new job', 'A school exam'])), about('r_baito', 'read', 'How much English can Kenji speak?', 'A little', ['None', 'Very well']),
    about('r_baito', 'hear', 'What else can Kenji do?', 'Drive', ['Swim', 'Cook']),
    dialogue('Kenji’s interview.', [['Interviewer', 'f', 's_ashita_koraremasu'], ['Kenji', 'm', 's_unten_dekimasu'], ['Interviewer', 'f', 's_taberaremasu'], ['Kenji', 'm', 's_hai_taberaremasu']]),
    ...shuffle<Card>([
      recallSound(pick(J33, 1)[0]), recallLetter(pick(J33, 1)[0]), writeKana(pick(J33, 1)[0], 'free'),
      ...pick([...W60, 'unten', 'dekimasu', 'tabemono'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KANOU, 1)[0], KANOU, 'g:kanou'), meaningOf(pick(KANOU2, 1)[0], KANOU2, 'g:kanou2'), buildLine(pick(KANOU2, 1)[0], KANOU2, 'g:kanou2'),
      formQ('g:kanou2', 'potential form', 'はなします', 'はなせます', ['はなされます', 'はなしられます']),
    ]),
    sayIt({ id: 's_nihongo_hanasemasu', cue: 'Last one: someone asks if you speak Japanese. Say you can, a little.', scene: 'talk', text: true, item: 'g:kanou2' }),
  ];
}
function chapter61(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(W61, ['oishii', 'yasui'], 'shi', SHI, [
    choose({ tag: 'read', item: 'g:shi', cols: 1, prompt: 'It’s quiet, and it’s pretty: しずか＿し、きれいだし', opts: [{ jp: 'だ', ok: true }, { jp: 'な' }, { jp: 'の' }], ok: 'Correct. な-adjectives add だ before し.', no: 'な-adjectives take だ: しずかだし.' })],
    sayIt({ id: 's_yasui_shi', cue: 'A friend asks why you like this restaurant. It’s cheap, it’s tasty.', scene: 'restaurant', text: true, item: 'g:shi' }));
  if (n === 1) return gStep(['amai'], W61, 'sou', SOU, [
    practise(formQ('g:sou', 'looks-like form', 'おいしい', 'おいしそう', ['おいしいそう', 'おいしくそう'])), formQ('g:sou', 'looks-like form', 'いい', 'よさそう', ['いいそう', 'いそう']),
    formQ('g:sou', 'looks-like form', 'げんき', 'げんきそう', ['げんきなそう', 'げんきいそう'])],
    sayIt({ id: 's_oishisou', cue: 'Your friend sets down a beautiful plate of food. React.', scene: 'yum', text: true, item: 'g:sou' }));
  if (n === 2) return kanjiStep(J34, [...J31, ...J32, ...J33], ['gohan', 'sakana'], ['niku', 'tori'], base);
  return [
    practise(about('r_shokudou', 'read', 'Where is the restaurant?', 'Near the station', ['Near the school', 'By the sea'])), about('r_shokudou', 'read', 'Why is it busy?', 'It’s cheap and tasty', ['It’s new', 'It’s open late']),
    about('r_shokudou', 'hear', 'How often does the writer go?', 'Twice a week', ['Once a week', 'Every day']),
    dialogue('Mika and Aya at the window.', [['Aya', 'f', 's_yasui_shi'], ['Mika', 'f', 's_oishisou'], ['Kenji', 'm', 's_karasou'], ['Aya', 'f', 's_amasou']]),
    ...shuffle<Card>([
      recallSound(pick(J34, 1)[0]), recallLetter(pick([...J33, ...J34], 1)[0]), writeKana(pick(J34, 1)[0], 'free'),
      ...pick([...W61, 'amai', 'gohan', 'sakana'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SHI, 1)[0], SHI, 'g:shi'), meaningOf(pick(SOU, 1)[0], SOU, 'g:sou'), buildLine(pick(SOU, 1)[0], SOU, 'g:sou'),
    ]),
    sayIt({ id: 's_genkisou', cue: 'Last one: you see Kenji after his holiday. Tell Aya he looks well.', scene: 'energetic', text: true, item: 'g:sou' }),
  ];
}
function chapter62(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'temiru', TEMIRU, [
    practise(formQ('g:temiru', 'try-it form', 'たべます', 'たべてみます', ['たべみます', 'たべるみます'])), formQ('g:temiru', 'try-it form', 'いきます', 'いってみます', ['いきてみます', 'いくみます'])],
    sayIt({ id: 's_ittemitai', cue: 'Aya asks where you want to travel. Say you’d like to go to Kyoto some time.', scene: 'kyoto', text: true, item: 'g:temiru' }));
  if (n === 1) return [...gStep(FREQ, ['mainichi', 'jikan'], 'nara', NARA, [], sayIt({ id: 's_doyoubi_nara', cue: 'A friend asks when you’re free. Saturday works.', scene: 'sat', text: true, item: 'g:nara' })),
    grammarNote('kai', KAI.slice(0, 3)), practise(meaningOf('s_sankai_oyogu', KAI, 'g:kai')), practise(buildLine('s_nikai_denwa', KAI, 'g:kai')),
    meaningOf('s_ikkai_kaeru', KAI, 'g:kai'), buildLine('s_nankai_iku', KAI, 'g:kai'), buildLine('s_sankai_oyogu', KAI, 'g:kai'),
    choose({ tag: 'read', item: 'g:kai', cols: 1, prompt: 'Once a year: いちねんに＿', opts: [{ jp: 'いっかい', ok: true }, { jp: 'いちかい' }, { jp: 'ひとかい' }], ok: 'Correct. One time is いっかい.', no: 'Once is いっかい, with a small っ.' }),
    sayIt({ id: 's_sankai_oyogu', cue: 'The doctor asks how often you swim. Three times a week.', scene: 'swim', text: true, item: 'g:kai' })];
  if (n === 2) return [...kanjiStep(J35, [...J32, ...J33, ...J34], ['sora', 'kuukou'], ['umi', 'hikouki'], base), meaningOf('s_kuukou_made', ['s_kuukou_made', 's_sora_kirei', 's_sankai_oyogu']), buildLine('s_sora_kirei', ['s_kuukou_made', 's_sora_kirei', 's_nikai_denwa'])];
  return [
    practise(about('r_kuukou', 'read', 'How is the writer travelling?', 'By plane', ['By car', 'By bus'])), about('r_kuukou', 'read', 'How long to the airport?', 'An hour by train', ['Two hours by bus', 'Ten minutes on foot']),
    about('r_kuukou', 'hear', 'What would the writer like to try?', 'Swimming in the sea', ['Climbing a mountain', 'Cooking fish']),
    dialogue('Planning the weekend.', [['Aya', 'f', 's_doyoubi_nara'], ['Mika', 'f', 's_ittemitai'], ['Kenji', 'm', 's_kuukou_made'], ['Aya', 'f', 's_sora_kirei']]),
    ...shuffle<Card>([
      recallSound(pick(J35, 1)[0]), recallLetter(pick([...J34, ...J35], 1)[0]), writeKana(pick(J35, 1)[0], 'free'),
      ...pick([...FREQ, 'sora', 'kuukou'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TEMIRU, 1)[0], TEMIRU, 'g:temiru'), meaningOf(pick(NARA, 1)[0], NARA, 'g:nara'), buildLine(pick(KAI, 1)[0], KAI, 'g:kai'),
    ]),
    sayIt({ id: 's_tabetemimasu', cue: 'Last one: you’ve never had sushi. Say you’ll try it.', scene: 'sushi', text: true, item: 'g:temiru' }),
  ];
}
function chapter63(n: number, base: string[]): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_baito', 'read', 'Can Kenji come in early?', 'Yes', ['No', 'Only on Mondays'])), q('r_baito', 'read', 'What can Kenji speak a little of?', 'English', ['Chinese', 'French']),
    practise(q('r_shokudou', 'read', 'What looks delicious?', 'The fish and the vegetables', ['The cakes', 'The meat'])), q('r_shokudou', 'read', 'Are there many people?', 'Yes, always', ['No, never', 'Only at night']),
    practise(q('r_kuukou', 'read', 'What food is good there?', 'Fish', ['Meat', 'Cake'])), q('r_kuukou', 'read', 'When is the trip?', 'Tomorrow', ['Next year', 'Today']),
  ];
  if (n === 1) return [
    practise(q('r_baito', 'hear', 'What can Kenji do?', 'Drive', ['Cook', 'Swim'])), q('r_shokudou', 'hear', 'Where is the restaurant?', 'Near the station', ['By the sea', 'At the airport']),
    practise(q('r_kuukou', 'hear', 'How does the writer get to the airport?', 'By train', ['By car', 'On foot'])), q('r_shokudou', 'hear', 'What is it like?', 'Cheap and tasty', ['Expensive', 'Quiet']),
    meaningOf(pick(KANOU2, 1)[0], KANOU2, 'g:kanou2'), meaningOf(pick(SOU, 1)[0], SOU, 'g:sou'), meaningOf(pick(TEMIRU, 1)[0], TEMIRU, 'g:temiru'), meaningOf(pick(KAI, 1)[0], KAI, 'g:kai'),
  ];
  if (n === 2) return [
    dialogue('Mika practises for an interview.', [['Kenji', 'm', 's_ashita_koraremasu'], ['Mika', 'f', 's_nihongo_hanasemasu'], ['Kenji', 'm', 's_oyogemasu'], ['Mika', 'f', 's_ryouri_tsukuremasu']]),
    practise(buildLine('s_unten_dekimasu', KANOU2, 'g:kanou2')), buildLine('s_yasui_shi', SHI, 'g:shi'), buildLine('s_nomimono_nara', NARA, 'g:nara'),
    sayIt({ id: 's_ryouri_tsukuremasu', cue: 'Tell the interviewer you can make Japanese food.', scene: 'cooking', text: true, item: 'g:kanou2' }),
    sayIt({ id: 's_karasou', cue: 'Warn a friend: the ramen looks spicy.', scene: 'spicy', text: true, item: 'g:sou' }),
    sayIt({ id: 's_nikai_denwa', cue: 'Say you phone home twice a day.', scene: 'phone', text: true, item: 'g:kai' }),
    sayIt({ id: 's_hai_taberaremasu', cue: 'Someone asks if you can eat sushi. You can.', partner: { id: 's_taberaremasu', who: 'Aya' }, item: 'g:kanou' }),
  ];
  const J = [...J33, ...J34, ...J35];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...W60, ...W61, ...FREQ, 'unten', 'dekimasu', 'amai', 'gohan', 'sakana', 'sora', 'kuukou'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KANOU, 1)[0], KANOU, 'g:kanou'), meaningOf(pick(KANOU2, 1)[0], KANOU2, 'g:kanou2'), buildLine(pick(SHI, 1)[0], SHI, 'g:shi'), meaningOf(pick(SOU, 1)[0], SOU, 'g:sou'),
      buildLine(pick(TEMIRU, 1)[0], TEMIRU, 'g:temiru'), meaningOf(pick(NARA, 1)[0], NARA, 'g:nara'), buildLine(pick(KAI, 1)[0], KAI, 'g:kai'),
      formQ('g:kanou2', 'potential form', 'つくります', 'つくれます', ['つくられます', 'つくりられます']),
    ]),
    sayIt({ id: 's_oyogemasu', cue: 'Last one: you’re planning a beach trip. Ask your friend if they can swim.', scene: 'swim', text: true, item: 'g:kanou2' }),
  ];
}

const HOSHII = ['s_nani_hoshii', 's_kuruma_hoshii', 's_kamera_hoshii', 's_nanimo_hoshikunai', 's_tanjoubi_nani'], AGERU = ['s_hana_agemashita', 's_purezento_agemasu', 's_tegami_moraimashita', 's_nani_moratta', 's_hon_moraimashita'];
const KURERU = ['s_mafuraa_kuremashita', 's_choko_kuremashita', 's_dare_kuremashita', 's_haha_seetaa', 's_ureshikatta'], KAMO = ['s_ame_kamo', 's_konai_kamo', 's_kaze_kamo', 's_takai_kamo', 's_suki_kamo'];
const TARA = ['s_yasundara', 's_sensei_kiitara', 's_tegami_kaitara', 's_soudan_shitara'], SHIKA = ['s_senen_shika', 's_hitori_shika', 's_okane_shika', 's_ichido_shika'];
const J36 = [...'親切英'], J37 = [...'音楽歌'], J38 = [...'家族犬'], W64 = ['purezento', 'hoshii', 'tanjoubi'], W64b = ['agemasu', 'moraimasu', 'tegami'], W65 = ['kuremasu', 'mafuraa', 'ureshii'];
function chapter64(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(W64, ['kamera', 'kuruma'], 'hoshii', HOSHII, [
    choose({ tag: 'read', item: 'g:hoshii', cols: 1, prompt: 'I want a camera: カメラ＿ ほしいです', opts: [{ jp: 'が', ok: true }, { jp: 'を' }, { jp: 'に' }], ok: 'Correct. The thing you want takes が.', no: 'ほしい takes が: カメラが ほしいです.' }),
    formQ('g:hoshii', 'negative', 'ほしいです', 'ほしくないです', ['ほしいじゃないです', 'ほしいません'])],
    sayIt({ id: 's_kamera_hoshii', cue: 'Your friend asks what you want for your birthday. A camera.', partner: { id: 's_tanjoubi_nani', who: 'Aya' }, item: 'g:hoshii' }));
  if (n === 1) return gStep(W64b, W64, 'ageru', AGERU, [
    choose({ tag: 'read', item: 'g:ageru', cols: 1, prompt: 'I got a book from my sister: あね＿ ほんを もらいました', opts: [{ jp: 'に', ok: true }, { jp: 'を' }, { jp: 'が' }], ok: 'Correct. With もらう, に marks the giver.', no: 'With もらう, に means from: あねに もらいました.' })],
    sayIt({ id: 's_hana_agemashita', cue: 'A friend asks what you did for Mother’s Day. You gave your mother flowers.', scene: 'flower', text: true, item: 'g:ageru' }));
  if (n === 2) return kanjiStep(J36, [...J33, ...J34, ...J35], ['shinsetsu'], ['eigo', 'yasashii'], base);
  return [
    practise(about('r_tanjoubi', 'read', 'Whose birthday was it?', 'The writer’s', ['Aya’s', 'Kenji’s'])), about('r_tanjoubi', 'read', 'What did Aya give?', 'A camera', ['A scarf', 'A book']),
    about('r_tanjoubi', 'hear', 'What did the writer get from Kenji?', 'A scarf', ['A camera', 'Flowers']),
    dialogue('Mika and Kenji choose presents.', [['Mika', 'f', 's_tanjoubi_nani'], ['Kenji', 'm', 's_kamera_hoshii'], ['Mika', 'f', 's_purezento_agemasu'], ['Kenji', 'm', 's_nani_moratta']]),
    ...shuffle<Card>([
      recallSound(pick(J36, 1)[0]), recallLetter(pick(J36, 1)[0]), writeKana(pick(J36, 1)[0], 'free'),
      ...pick([...W64, ...W64b, 'shinsetsu'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(HOSHII, 1)[0], HOSHII, 'g:hoshii'), meaningOf(pick(AGERU, 1)[0], AGERU, 'g:ageru'), buildLine(pick(AGERU, 1)[0], AGERU, 'g:ageru'),
    ]),
    sayIt({ id: 's_tegami_moraimashita', cue: 'Last one: tell Aya you got a letter from a friend.', scene: 'letter', text: true, item: 'g:ageru' }),
  ];
}
function chapter65(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(W65, W64b, 'kureru', KURERU, [
    choose({ tag: 'read', item: 'g:kureru', cols: 1, prompt: 'Aya gave ME a scarf. Which verb?', opts: [{ jp: 'くれました', ok: true }, { jp: 'あげました' }, { jp: 'もらいました' }], ok: 'Correct. Giving to me is くれる.', no: 'Someone giving to you is くれました: アヤさんが くれました.' }),
    choose({ tag: 'read', item: 'g:kureru', cols: 1, prompt: 'I gave Aya a scarf. Which verb?', opts: [{ jp: 'あげました', ok: true }, { jp: 'くれました' }, { jp: 'もらいました' }], ok: 'Correct. Giving away is あげる.', no: 'You giving to someone else is あげました.' })],
    sayIt({ id: 's_mafuraa_kuremashita', cue: 'Your friend admires your scarf. Say Aya gave it to you.', scene: 'scarf', text: true, item: 'g:kureru' }));
  if (n === 1) return gStep([], [], 'kamo', KAMO, [
    practise(formQ('g:kamo', 'might form', 'こない', 'こないかもしれません', ['こないかもしれます', 'こなくかもしれません'])), formQ('g:kamo', 'might form', 'あめ', 'あめかもしれません', ['あめだかもしれません', 'あめのかもしれません'])],
    sayIt({ id: 's_ame_kamo', cue: 'Your friend is planning a picnic tomorrow. Warn them it might rain.', scene: 'cloudy', text: true, item: 'g:kamo' }));
  if (n === 2) return kanjiStep(J37, [...J34, ...J35, ...J36], ['uta'], ['ongaku', 'utaimasu'], base);
  return [
    practise(about('r_tanjoubi', 'hear', 'Why was the writer so happy?', 'They had wanted a camera', ['They got money', 'Everyone sang'])),
    dialogue('Aya sorts her presents.', [['Mika', 'f', 's_dare_kuremashita'], ['Aya', 'f', 's_mafuraa_kuremashita'], ['Kenji', 'm', 's_choko_kuremashita'], ['Aya', 'f', 's_ureshikatta']]),
    ...shuffle<Card>([
      recallSound(pick(J37, 1)[0]), recallLetter(pick([...J36, ...J37], 1)[0]), writeKana(pick(J37, 1)[0], 'free'),
      ...pick([...W65, 'uta'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KURERU, 1)[0], KURERU, 'g:kureru'), meaningOf(pick(KAMO, 1)[0], KAMO, 'g:kamo'), buildLine(pick(KAMO, 1)[0], KAMO, 'g:kamo'), meaningOf(pick(KURERU, 1)[0], KURERU, 'g:kureru'),
    ]),
    sayIt({ id: 's_suki_kamo', cue: 'Last one: you are choosing a song for Aya. Say she might like this one.', scene: 'sing', text: true, item: 'g:kamo' }),
  ];
}
function chapter66(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['soudan'], ['tegami'], 'tara', TARA, [
    practise(formQ('g:tara', 'why-don’t-you form', 'ききます', 'きいたら どうですか', ['きくたら どうですか', 'ききたら どうですか'])), formQ('g:tara', 'why-don’t-you form', 'やすみます', 'やすんだら どうですか', ['やすみたら どうですか', 'やすむたら どうですか'])],
    sayIt({ id: 's_sensei_kiitara', cue: 'A classmate doesn’t understand the homework. Suggest asking the teacher.', scene: 'teacher', text: true, item: 'g:tara' }));
  if (n === 1) return gStep(['okane'], ['soudan'], 'shika', SHIKA, [
    choose({ tag: 'read', item: 'g:shika', cols: 1, prompt: 'I only have a thousand yen: せんえんしか ＿', opts: [{ jp: 'ありません', ok: true }, { jp: 'あります' }, { jp: 'ありました' }], ok: 'Correct. しか always takes a negative.', no: 'しか needs a negative verb: しか ありません.' })],
    sayIt({ id: 's_senen_shika', cue: 'Your friend wants to go somewhere expensive. You only have a thousand yen.', scene: 'coins', text: true, item: 'g:shika' }));
  if (n === 2) return kanjiStep(J38, [...J35, ...J36, ...J37], [], [], base);
  return [
    practise(about('r_soudan', 'read', 'What is the problem?', 'Very little money', ['No time', 'No friends'])), about('r_soudan', 'read', 'What is the advice?', 'Write a letter', ['Buy a camera', 'Ask a teacher']),
    about('r_kazoku', 'hear', 'What does the brother love?', 'Music', ['Dogs', 'Sport']),
    dialogue('Mika’s brother asks for advice.', [['Kenji', 'm', 's_okane_shika'], ['Mika', 'f', 's_tegami_kaitara'], ['Kenji', 'm', 's_soudan_shitara'], ['Mika', 'f', 's_yasundara']]),
    ...shuffle<Card>([
      recallSound(pick(J38, 1)[0]), recallLetter(pick([...J37, ...J38], 1)[0]), writeKana(pick(J38, 1)[0], 'free'),
      spell('soudan', 'pic'), spell('okane', 'audio'),
      buildLine(pick(TARA, 1)[0], TARA, 'g:tara'), meaningOf(pick(SHIKA, 1)[0], SHIKA, 'g:shika'), buildLine(pick(SHIKA, 1)[0], SHIKA, 'g:shika'), meaningOf(pick(TARA, 1)[0], TARA, 'g:tara'),
    ]),
    sayIt({ id: 's_tegami_kaitara', cue: 'Last one: your friend can’t afford a present. Suggest writing a letter.', scene: 'letter', text: true, item: 'g:tara' }),
  ];
}
function chapter67(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_tanjoubi', 'read', 'Who gave the scarf?', 'Kenji', ['Aya', 'The writer’s mother'])), q('r_tanjoubi', 'read', 'How did the writer feel?', 'Very happy', ['A bit sad', 'Tired']),
    practise(q('r_soudan', 'read', 'Whose birthday is it?', 'A friend’s', ['The writer’s', 'A teacher’s'])), q('r_soudan', 'read', 'How might the friend feel about a letter?', 'Happy', ['Angry', 'Bored']),
    practise(q('r_kazoku', 'read', 'Who is in the family?', 'Father, mother, an older brother and a dog', ['Mother and two sisters', 'Father and a cat'])), q('r_kazoku', 'read', 'What might the writer give?', 'A CD', ['A camera', 'Flowers']),
  ];
  if (n === 1) return [
    practise(q('r_kazoku', 'hear', 'How often does the brother sing?', 'Every day', ['Once a week', 'Never'])), q('r_tanjoubi', 'hear', 'What did Aya give?', 'A camera', ['A scarf', 'Chocolate']),
    practise(q('r_soudan', 'hear', 'What is the advice?', 'Write a letter', ['Save money', 'Sing a song'])), q('r_kazoku', 'hear', 'Why a present tomorrow?', 'It’s the brother’s birthday', ['It’s Christmas', 'He passed a test']),
    meaningOf(pick(HOSHII, 1)[0], HOSHII, 'g:hoshii'), meaningOf(pick(KURERU, 1)[0], KURERU, 'g:kureru'), meaningOf(pick(KAMO, 1)[0], KAMO, 'g:kamo'), meaningOf(pick(SHIKA, 1)[0], SHIKA, 'g:shika'),
  ];
  if (n === 2) return [
    dialogue('Thank-you practice.', [['Mika', 'f', 's_dare_kuremashita'], ['Kenji', 'm', 's_mafuraa_kuremashita'], ['Mika', 'f', 's_nani_moratta'], ['Kenji', 'm', 's_tegami_moraimashita']]),
    practise(buildLine('s_kuruma_hoshii', HOSHII, 'g:hoshii')), buildLine('s_haha_seetaa', KURERU, 'g:kureru'), buildLine('s_konai_kamo', KAMO, 'g:kamo'),
    sayIt({ id: 's_haha_seetaa', cue: 'Someone admires your sweater. Your mother gave it to you.', scene: 'sweater', text: true, item: 'g:kureru' }),
    sayIt({ id: 's_purezento_agemasu', cue: 'Say you’ll give Kenji a present.', scene: 'present', text: true, item: 'g:ageru' }),
    sayIt({ id: 's_yasundara', cue: 'Your friend looks exhausted. Suggest resting early.', scene: 'tired', text: true, item: 'g:tara' }),
    sayIt({ id: 's_kamera_hoshii', cue: 'Aya asks what you want. A camera.', partner: { id: 's_nani_hoshii', who: 'Aya' }, item: 'g:hoshii' }),
  ];
  const J = [...J36, ...J37, ...J38];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick([...W64, ...W64b, ...W65, 'shinsetsu', 'uta', 'soudan', 'okane'], 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(HOSHII, 1)[0], HOSHII, 'g:hoshii'), meaningOf(pick(AGERU, 1)[0], AGERU, 'g:ageru'), buildLine(pick(KURERU, 1)[0], KURERU, 'g:kureru'), meaningOf(pick(KAMO, 1)[0], KAMO, 'g:kamo'),
      buildLine(pick(TARA, 1)[0], TARA, 'g:tara'), meaningOf(pick(SHIKA, 1)[0], SHIKA, 'g:shika'),
      formQ('g:tara', 'why-don’t-you form', 'かきます', 'かいたら どうですか', ['かきたら どうですか', 'かくたら どうですか']),
    ]),
    sayIt({ id: 's_okane_shika', cue: 'Last one: a friend asks to borrow money. You only have a little.', scene: 'coins', text: true, item: 'g:shika' }),
  ];
}

const IKOU = ['s_issho_ikou', 's_nani_tabeyou', 's_ryokan_shiyou', 's_chotto_yasumou', 's_heya_miyou', 's_tetsudaou'], IKOUTO = ['s_kyoto_ikou_omou', 's_benkyou_shiyou_omou', 's_omiyage_kaou', 's_kekkon_shiyou', 's_onsen_ikou_omou'];
const TEOKU = ['s_yoyaku_shiteoku', 's_kippu_katteoku', 's_shirabeteoku', 's_junbi_shiteoku', 's_tabeteoite'], MEISHI2 = ['s_haha_tsukutta', 's_hashitteiru_hito', 's_kinou_itta_basho', 's_nihon_katta', 's_hashiru_kouen'];
const J39 = [...'夏魚寺'], J40 = [...'足走場'], J41 = [...'地旅館'], W69 = ['yoyaku', 'kippu', 'junbi', 'shirabemasu'], W16 = ['ryokan', 'heya', 'omiyage', 'otera', ...W69, 'hashirimasu', 'basho', 'ashi'];
function chapter68(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ryokan', 'heya'], ['onsen', 'hoteru'], 'ikou', IKOU, [
    practise(formQ('g:ikou', 'let’s form', 'いきます', 'いこう', ['いきよう', 'いくよう'])), formQ('g:ikou', 'let’s form', 'たべます', 'たべよう', ['たべろう', 'たべこう']),
    formQ('g:ikou', 'let’s form', 'します', 'しよう', ['すろう', 'しろう'])],
    sayIt({ id: 's_issho_ikou', cue: 'Your friend is going to the festival. Suggest going together, casually.', scene: 'letsgo', text: true, item: 'g:ikou' }));
  if (n === 1) return gStep(['omiyage'], ['ryokan', 'heya'], 'ikouto', IKOUTO, [
    formQ('g:ikouto', 'let’s form', 'かいます', 'かおう', ['かいよう', 'かよう'])],
    sayIt({ id: 's_kyoto_ikou_omou', cue: 'Aya asks about your summer plans. You’re thinking of going to Kyoto.', scene: 'kyoto', text: true, item: 'g:ikouto' }));
  if (n === 2) return kanjiStep(J39, [...J36, ...J37, ...J38], ['otera'], ['natsu', 'sakana'], base);
  return [
    practise(about('r_ryokan', 'read', 'Where is the writer going?', 'Kyoto', ['Tokyo', 'The sea'])), about('r_ryokan', 'read', 'What is already done?', 'The ryokan is booked', ['The tickets are bought', 'Nothing yet']),
    about('r_ryokan', 'hear', 'What will they eat?', 'Fish', ['Meat', 'Cake']),
    dialogue('Planning the summer.', [['Aya', 'f', 's_kyoto_ikou_omou'], ['Kenji', 'm', 's_issho_ikou'], ['Mika', 'f', 's_ryokan_shiyou'], ['Kenji', 'm', 's_nani_tabeyou']]),
    ...shuffle<Card>([
      recallSound(pick(J39, 1)[0]), recallLetter(pick(J39, 1)[0]), writeKana(pick(J39, 1)[0], 'free'),
      ...pick(['ryokan', 'heya', 'omiyage', 'otera'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(IKOU, 1)[0], IKOU, 'g:ikou'), meaningOf(pick(IKOUTO, 1)[0], IKOUTO, 'g:ikouto'), buildLine(pick(IKOUTO, 1)[0], IKOUTO, 'g:ikouto'),
    ]),
    sayIt({ id: 's_omiyage_kaou', cue: 'Last one: say you’re thinking of buying souvenirs.', scene: 'souvenir', text: true, item: 'g:ikouto' }),
  ];
}
function chapter69(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(W69, ['ryokan', 'omiyage'], 'teoku', TEOKU, [
    practise(formQ('g:teoku', 'in-advance form', 'かいます', 'かって おきます', ['かいて おきます', 'かって おきています'])), formQ('g:teoku', 'in-advance form', 'しらべます', 'しらべて おきます', ['しらべって おきます', 'しらべる おきます'])],
    sayIt({ id: 's_kippu_katteoku', cue: 'Aya worries about the trip. Tell her you’ll buy the tickets ahead of time.', scene: 'ticket', text: true, item: 'g:teoku' }));
  if (n === 1) return gStep(['hashirimasu', 'basho'], W69, 'meishi2', MEISHI2, [
    choose({ tag: 'read', item: 'g:meishi2', cols: 1, prompt: 'The cake my mother made: はは＿ つくった ケーキ', opts: [{ jp: 'が', ok: true }, { jp: 'は' }, { jp: 'を' }], ok: 'Correct. Inside a description, the subject takes が.', no: 'Inside a description, use が: ははが つくった ケーキ.' })],
    sayIt({ id: 's_haha_tsukutta', cue: 'A guest admires the cake. Your mother made it.', scene: 'cake', text: true, item: 'g:meishi2' }));
  if (n === 2) return kanjiStep(J40, [...J37, ...J38, ...J39], ['ashi'], ['hashirimasu', 'basho'], base);
  return [
    practise(about('r_junbi', 'read', 'When does the trip start?', 'Tomorrow', ['Today', 'Next week'])), about('r_junbi', 'read', 'What isn’t ready yet?', 'The bag', ['The tickets', 'The map']),
    about('r_hashiru', 'hear', 'Where does Kenji run?', 'A park near the sea', ['Around the station', 'At school']),
    dialogue('The night before.', [['Mika', 'f', 's_shirabeteoku'], ['Kenji', 'm', 's_kippu_katteoku'], ['Mika', 'f', 's_yoyaku_shiteoku'], ['Kenji', 'm', 's_ashi_itai']]),
    ...shuffle<Card>([
      recallSound(pick(J40, 1)[0]), recallLetter(pick([...J39, ...J40], 1)[0]), writeKana(pick(J40, 1)[0], 'free'),
      ...pick([...W69, 'hashirimasu', 'basho', 'ashi'], 3).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TEOKU, 1)[0], TEOKU, 'g:teoku'), meaningOf(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'), buildLine(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'),
    ]),
    sayIt({ id: 's_yoyaku_shiteoku', cue: 'Last one: say you’ll book the ryokan in advance.', scene: 'booking', text: true, item: 'g:teoku' }),
  ];
}
function chapter70(n: number, base: string[]): Card[] {
  if (n === 0) return kanjiStep(J41, [...J38, ...J39, ...J40], [], [], base);
  return [
    practise(about('r_ryokan', 'read', 'Who is the writer going with?', 'Aya', ['Kenji', 'Mr Katō'])), about('r_hashiru', 'read', 'What is Kenji planning this year?', 'To climb Mount Fuji', ['To run a race', 'To swim in the sea']),
    about('r_junbi', 'hear', 'What will the writer do today?', 'Check the map', ['Buy tickets', 'Pack the bag']),
    dialogue('At the inn.', [['Mika', 'f', 's_heya_miyou'], ['Kenji', 'm', 's_chotto_yasumou'], ['Aya', 'f', 's_otera_mitai'], ['Kenji', 'm', 's_tetsudaou']]),
    ...shuffle<Card>([
      recallSound(pick(J41, 1)[0]), recallSound(pick(J41, 1)[0]), recallLetter(pick([...J40, ...J41], 1)[0]), writeKana(pick(J41, 1)[0], 'free'),
      buildLine(pick(IKOU, 1)[0], IKOU, 'g:ikou'), meaningOf(pick(TEOKU, 1)[0], TEOKU, 'g:teoku'), meaningOf(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'),
    ]),
    sayIt({ id: 's_otera_mitai', cue: 'Last one: the innkeeper asks what you want to do. You want to see old temples.', scene: 'temple', text: true }),
  ];
}
function chapter71(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_ryokan', 'read', 'When is the trip?', 'In the summer', ['In the winter', 'Next week'])), q('r_ryokan', 'read', 'What will they see?', 'Old temples', ['The sea', 'A castle']),
    practise(q('r_junbi', 'read', 'When were the tickets bought?', 'Yesterday', ['Today', 'A month ago'])), q('r_junbi', 'read', 'What will the writer check today?', 'The map', ['The weather', 'The train times']),
    practise(q('r_hashiru', 'read', 'How often does Kenji run?', 'Every morning', ['At weekends', 'Every evening'])), q('r_hashiru', 'read', 'What hurts today?', 'His leg', ['His head', 'His stomach']),
  ];
  if (n === 1) return [
    practise(q('r_ryokan', 'hear', 'What is already booked?', 'A ryokan', ['A hotel', 'A train'])), q('r_hashiru', 'hear', 'What is Kenji planning?', 'To climb Mount Fuji', ['To run in Kyoto', 'To rest']),
    practise(q('r_junbi', 'hear', 'What is still not ready?', 'The bag', ['The tickets', 'The map'])), q('r_ryokan', 'hear', 'Who is going?', 'The writer and Aya', ['The writer alone', 'The whole class']),
    meaningOf(pick(IKOU, 1)[0], IKOU, 'g:ikou'), meaningOf(pick(IKOUTO, 1)[0], IKOUTO, 'g:ikouto'), meaningOf(pick(TEOKU, 1)[0], TEOKU, 'g:teoku'), meaningOf(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'),
  ];
  if (n === 2) return [
    dialogue('Planning the next trip.', [['Kenji', 'm', 's_benkyou_shiyou_omou'], ['Mika', 'f', 's_onsen_ikou_omou'], ['Kenji', 'm', 's_issho_ikou'], ['Mika', 'f', 's_kippu_katteoku']]),
    practise(buildLine('s_heya_miyou', IKOU, 'g:ikou')), buildLine('s_kekkon_shiyou', IKOUTO, 'g:ikouto'), buildLine('s_junbi_shiteoku', TEOKU, 'g:teoku'),
    sayIt({ id: 's_chotto_yasumou', cue: 'You’ve been walking for hours. Suggest a short rest, casually.', scene: 'sitdown', text: true, item: 'g:ikou' }),
    sayIt({ id: 's_benkyou_shiyou_omou', cue: 'Say you’re planning to study Japanese every day.', scene: 'study', text: true, item: 'g:ikouto' }),
    sayIt({ id: 's_shirabeteoku', cue: 'Say you’ll check the map beforehand.', scene: 'lookup', text: true, item: 'g:teoku' }),
    sayIt({ id: 's_nihon_katta', cue: 'You hand a friend a present. Say it’s a souvenir you bought in Japan.', scene: 'souvenir', text: true, item: 'g:meishi2' }),
  ];
  const J = [...J39, ...J40, ...J41];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W16, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(IKOU, 1)[0], IKOU, 'g:ikou'), meaningOf(pick(IKOUTO, 1)[0], IKOUTO, 'g:ikouto'), buildLine(pick(TEOKU, 1)[0], TEOKU, 'g:teoku'), meaningOf(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'),
      buildLine(pick(MEISHI2, 1)[0], MEISHI2, 'g:meishi2'), formQ('g:ikou', 'let’s form', 'のみます', 'のもう', ['のみよう', 'のむよう']),
    ]),
    sayIt({ id: 's_tetsudaou', cue: 'Last one: your friend is carrying a heavy bag. Offer to help, casually.', scene: 'carrying', text: true, item: 'g:ikou' }),
  ];
}

/** Reading other fonts (after N5): the course shows every letter in one textbook font so shapes match the writing pad. Here, once kana is solid, the learner meets the same letters and words in other common looks. Study, then practice, then test. */
const VF: [string, string][] = [['V Gothic', 'Rounded print'], ['V Sans', 'Phone and sign'], ['V Mincho', 'Books and papers'], ['V Pen', 'Pen handwriting'], ['V Brush', 'Brush'], ['V Pop', 'Cute handwriting']];
const VK: [string, string, string[]][] = [
  ['そ', 'Most printed fonts split the top of そ into a short tick and a zigzag. Same letter. Keep writing it in one stroke, as you learned.', ['ろ', 'る']],
  ['さ', 'Print often joins the last two strokes of さ into one curve, with no gap. Write it with the gap.', ['ち', 'き']],
  ['き', 'Like さ, print often joins the bottom of き into one curve.', ['さ', 'ま']],
  ['り', 'Print often joins the two strokes of り into one line. Handwriting keeps them apart.', ['い', 'こ']],
  ['ふ', 'The four strokes of ふ can be joined, spaced out or slanted. Look for the overall shape.', ['か', 'う']],
  ['や', 'Handwriting often joins the strokes of や. The long slanted line is the clue.', ['か', 'ゆ']],
  ['ツ', 'In quick handwriting ツ and シ look very alike. The strokes of ツ point down and fall from the top.', ['シ', 'ソ']],
  ['ン', 'ン and ソ get mixed up in handwriting. ン rises from bottom left; ソ falls from the top.', ['ソ', 'シ']],
];
const vfont = () => pick(VF.slice(1), 1)[0];
const looks = (t: string, word = false) => h('div', { class: `vf ${word ? 'w' : ''}`, lang: 'ja' }, ...VF.map(([f, label]) => h('div', null, h('b', { style: { fontFamily: `'${f}'` } }, t), h('small', { lang: 'en' }, label))));
const fontMeet = (k: string, tip: string): Card => ({ tag: 'read', learn: `f:${k}`,
  build(run, body) {
    body.append(h('p', { class: 'ey c' }, 'Same letter, other looks'), h('div', { class: 'vbase' }, h('div', { class: 'kbig jp', lang: 'ja' }, k), h('small', null, 'How you write it')), looks(k), h('div', { class: 'note' }, h('p', null, tip)));
    run.footer('Got it', run.next);
  } });
const fontPick = (k: string, like: string[], font = vfont()): Card => choose({ tag: 'read', item: `k:${k}`, prompt: `Printed in another look (${font[1].toLowerCase()}). Which letter is it?`,
  pre: () => h('div', { class: 'kbig', lang: 'ja', style: { fontFamily: `'${font[0]}'` } }, k),
  opts: [{ jp: k, ok: true }, ...like.map((x) => ({ jp: x }))], ok: `Correct. That is ${k}, just in another font.`, no: `That was ${k}, drawn a little differently. ${VK.find((v) => v[0] === k)?.[1] ?? ''}` });
const VW = () => N5W.filter((id) => /[\u3040-\u30ff]/.test(L[id].ja));
const fontWord = (id: string, pool: string[], font = vfont()): Card => choose({ tag: 'read', item: `w:${id}`, prompt: `A word in ${font[1].toLowerCase()}. What does it mean?`,
  pre: () => h('div', { class: 'vword', lang: 'ja', style: { fontFamily: `'${font[0]}'` } }, L[id].ja),
  opts: [{ label: L[id].en, ok: true }, ...pick(pool.filter((x) => x !== id && L[x].en !== L[id].en), 2).map((x) => ({ label: L[x].en }))], ok: `Correct. ${L[id].ja}: ${L[id].en.toLowerCase()}.`, no: `That was ${L[id].ja}: ${L[id].en.toLowerCase()}.` });
const wordLooks = (id: string): Card => ({ tag: 'read', learn: `w:${id}`,
  build(run, body) {
    body.append(h('p', { class: 'ey c' }, 'Same word, six looks'), h('div', { class: 'vbase' }, h('div', { class: 'vword jp', lang: 'ja' }, L[id].ja), h('small', null, L[id].en)), looks(L[id].ja, true),
      h('div', { class: 'note' }, h('p', null, 'Signs, menus, books and notes all use different fonts. Read past the style: look for the strokes you know.')));
    sayLine(id); run.footer('Got it', run.next);
  } });
function chapterFonts(n: number): Card[] {
  if (n === 0) {
    const cards: Card[] = [];
    for (let i = 0; i < VK.length; i += 2) {
      const pair = VK.slice(i, i + 2);
      cards.push(...pair.map(([k, tip]) => fontMeet(k, tip)), ...shuffle(pair).map(([k, , like]) => practise(fontPick(k, like))));
    }
    return [...cards, ...shuffle(VK).map(([k, , like]) => fontPick(k, like))];
  }
  const pool = VW(), ws = pick(pool, 10), study = ws.slice(0, 2);
  return [...study.map(wordLooks), ...study.map((id) => practise(fontWord(id, pool))), ...ws.slice(2, 5).map((id) => practise(fontWord(id, pool))), ...ws.map((id) => fontWord(id, pool))];
}

const TEKURERU = ['s_michi_oshiete', 's_shashin_totte_ageta', 's_shukudai_tetsudatte', 's_jitensha_kashite_ageta', 's_ryouri_tsukutte_kureta'], TEMORAU = ['s_naoshite_moratta', 's_oshiete_moratta', 's_shashin_totte_moratta', 's_kasa_kashite_moratta'];
const ITADAKE = ['s_oshiete_itadake', 's_repooto_mite', 's_shashin_itadake', 's_matte_itadake', 's_pen_kashite_kuremasenka'], TOII = ['s_hare_toii', 's_genki_naru_toii', 's_shiken_toii', 's_aeru_toii'];
const TOKI16 = ['s_kodomo_toki', 's_hima_toki', 's_neru_toki', 's_nihon_itta_toki', 's_samui_toki'], TESUMI = ['s_okurete_sumimasen', 's_nebou_sumimasen', 's_wasurete_sumimasen', 's_denwa_shinakute'];
const J42 = [...'起寝使'], J43 = [...'自転借'], J44 = [...'待教洗'], W17 = ['oshiemasu', 'jitensha', 'naoshimasu', 'repooto', 'araimasu', 'okuremasu', 'nebou'];
function chapter72(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['oshiemasu', 'jitensha'], ['michi', 'shashin'], 'tekureru', TEKURERU, [
    choose({ tag: 'read', item: 'g:tekureru', cols: 1, prompt: 'Aya showed ME the way: アヤさんが みちを おしえて ＿', opts: [{ jp: 'くれました', ok: true }, { jp: 'あげました' }, { jp: 'もらいました' }], ok: 'Correct. Done for me: くれる.', no: 'Someone doing something for you is …て くれました.' })],
    sayIt({ id: 's_shukudai_tetsudatte', cue: 'A friend asks how you finished so fast. Your brother helped with your homework.', scene: 'homework', text: true, item: 'g:tekureru' }));
  if (n === 1) return gStep(['naoshimasu'], ['jitensha', 'oshiemasu'], 'temorau', TEMORAU, [
    choose({ tag: 'read', item: 'g:temorau', cols: 1, prompt: 'I got the teacher to teach me: せんせい＿ おしえて もらいました', opts: [{ jp: 'に', ok: true }, { jp: 'が' }, { jp: 'を' }], ok: 'Correct. The helper takes に with もらう.', no: 'With …て もらう, the helper takes に: せんせいに.' })],
    sayIt({ id: 's_naoshite_moratta', cue: 'Your bike works again. Say you had it fixed.', scene: 'repair', text: true, item: 'g:temorau' }));
  if (n === 2) return kanjiStep(J42, [...J39, ...J40, ...J41], [], [], base);
  return [
    practise(about('r_tetsudai', 'read', 'What did Kenji do?', 'Fixed the writer’s bike', ['Cooked dinner', 'Lent an umbrella'])), about('r_tetsudai', 'read', 'What did the writer do for Kenji?', 'Cooked for him', ['Fixed his bike', 'Took his photo']),
    about('r_tetsudai', 'hear', 'What did Kenji say?', 'It was delicious', ['It was too spicy', 'Thank you']),
    dialogue('The flat tyre.', [['Mika', 'f', 's_naoshite_moratta'], ['Kenji', 'm', 's_shashin_totte_ageta'], ['Aya', 'f', 's_michi_oshiete'], ['Kenji', 'm', 's_ryouri_tsukutte_kureta']]),
    ...shuffle<Card>([
      recallSound(pick(J42, 1)[0]), recallLetter(pick(J42, 1)[0]), writeKana(pick(J42, 1)[0], 'free'),
      spell('oshiemasu', 'audio'), spell('jitensha', 'pic'), spell('naoshimasu', 'audio'),
      buildLine(pick(TEKURERU, 1)[0], TEKURERU, 'g:tekureru'), meaningOf(pick(TEMORAU, 1)[0], TEMORAU, 'g:temorau'), buildLine(pick(TEMORAU, 1)[0], TEMORAU, 'g:temorau'),
    ]),
    sayIt({ id: 's_michi_oshiete', cue: 'Last one: tell a friend Aya showed you the way.', scene: 'directions', text: true, item: 'g:tekureru' }),
  ];
}
function chapter73(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['repooto'], ['shukudai', 'tegami'], 'itadake', ITADAKE, [
    choose({ tag: 'read', item: 'g:itadake', cols: 1, prompt: 'You need your teacher to check your report. Which is best?', opts: [{ jp: 'みて いただけませんか', ok: true }, { jp: 'みて' }, { jp: 'みて くれない?' }], ok: 'Correct. The politest request for a teacher.', no: 'To a teacher: …て いただけませんか.' })],
    sayIt({ id: 's_repooto_mite', cue: 'Ask Mr Katō, very politely, to look at your report.', scene: 'report', text: true, item: 'g:itadake' }));
  if (n === 1) return gStep([], [], 'toii', TOII, [
    practise(formQ('g:toii', 'I-hope form', 'はれます', 'はれると いいですね', ['はれたと いいですね', 'はれて いいですね'])), formQ('g:toii', 'I-hope form', 'あえます', 'あえると いいですね', ['あえて いいですね', 'あえたら いいですね'])],
    sayIt({ id: 's_genki_naru_toii', cue: 'Your friend has a cold. Say you hope they feel better soon.', scene: 'sickbed', text: true, item: 'g:toii' }));
  if (n === 2) return kanjiStep(J43, [...J40, ...J41, ...J42], [], [], base);
  return [
    practise(about('r_onegai', 'read', 'Who is the message to?', 'Mr Katō', ['Aya', 'Kenji’s mother'])), about('r_onegai', 'read', 'What does Kenji ask?', 'To have his report checked', ['To borrow a book', 'To miss class']),
    about('r_onegai', 'hear', 'What is Kenji sorry about?', 'Asking when Mr Katō is busy', ['Being late', 'Forgetting homework']),
    dialogue('Asking nicely.', [['Kenji', 'm', 's_repooto_mite'], ['Mr Katō', 'm', 's_matte_itadake'], ['Aya', 'f', 's_shiken_toii'], ['Kenji', 'm', 's_pen_kashite_kuremasenka']]),
    ...shuffle<Card>([
      recallSound(pick(J43, 1)[0]), recallLetter(pick([...J42, ...J43], 1)[0]), writeKana(pick(J43, 1)[0], 'free'),
      spell('repooto', 'pic'), buildLine(pick(ITADAKE, 1)[0], ITADAKE, 'g:itadake'), meaningOf(pick(TOII, 1)[0], TOII, 'g:toii'), buildLine(pick(TOII, 1)[0], TOII, 'g:toii'), meaningOf(pick(ITADAKE, 1)[0], ITADAKE, 'g:itadake'),
    ]),
    sayIt({ id: 's_shashin_itadake', cue: 'Last one: ask a stranger, politely, to take your photo.', scene: 'takephoto', text: true, item: 'g:itadake' }),
  ];
}
function chapter74(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['araimasu'], ['kodomo', 'hima'], 'toki', TOKI16, [
    choose({ tag: 'read', item: 'g:toki', cols: 1, prompt: 'When I’m free: ひま＿ とき', opts: [{ jp: 'な', ok: true }, { jp: 'の' }, { jp: 'だ' }], ok: 'Correct. な-adjectives keep な before とき.', no: 'な-adjectives take な: ひまな とき.' }),
    choose({ tag: 'read', item: 'g:toki', cols: 1, prompt: 'When I was a child: こども＿ とき', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'が' }], ok: 'Correct. Nouns take の before とき.', no: 'Nouns take の: こどもの とき.' })],
    sayIt({ id: 's_hima_toki', cue: 'Ask a new friend what they do when they’re free.', scene: 'freetime', text: true, item: 'g:toki' }));
  if (n === 1) return gStep(['okuremasu', 'nebou'], ['araimasu'], 'tesumimasen', TESUMI, [
    practise(formQ('g:tesumimasen', 'sorry form', 'おくれます', 'おくれて すみませんでした', ['おくれた すみませんでした', 'おくれる すみませんでした'])), formQ('g:tesumimasen', 'sorry form', 'でんわしません', 'でんわしなくて すみませんでした', ['でんわしないで すみませんでした', 'でんわしません すみませんでした'])],
    sayIt({ id: 's_okurete_sumimasen', cue: 'You arrive twenty minutes late for class. Apologise to Mr Katō.', scene: 'late', text: true, item: 'g:tesumimasen' }));
  if (n === 2) return [...kanjiStep(J44, [...J41, ...J42, ...J43], [], [], base), meaningOf('s_te_araimasu', ['s_te_araimasu', 's_neru_toki', 's_samui_toki'])];
  return [
    practise(about('r_kodomo', 'read', 'Where did the writer live as a child?', 'Near the sea', ['In the mountains', 'In a big city'])), about('r_kodomo', 'read', 'Who played with the writer?', 'An older brother', ['A sister', 'A friend']),
    about('r_kodomo', 'hear', 'What does the writer hope?', 'To go to the sea together again', ['To move house', 'To learn to swim']),
    dialogue('Kenji arrives at last.', [['Kenji', 'm', 's_nebou_sumimasen'], ['Aya', 'f', 's_kodomo_toki'], ['Kenji', 'm', 's_okurete_sumimasen'], ['Mika', 'f', 's_samui_toki']]),
    ...shuffle<Card>([
      recallSound(pick(J44, 1)[0]), recallLetter(pick([...J43, ...J44], 1)[0]), writeKana(pick(J44, 1)[0], 'free'),
      spell('okuremasu', 'audio'), spell('nebou', 'pic'), spell('araimasu', 'audio'),
      buildLine(pick(TOKI16, 1)[0], TOKI16, 'g:toki'), meaningOf(pick(TESUMI, 1)[0], TESUMI, 'g:tesumimasen'), buildLine(pick(TESUMI, 1)[0], TESUMI, 'g:tesumimasen'),
    ]),
    sayIt({ id: 's_wasurete_sumimasen', cue: 'Last one: you forgot your homework. Apologise.', scene: 'homework', text: true, item: 'g:tesumimasen' }),
  ];
}
function chapter75(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_tetsudai', 'read', 'When did this happen?', 'Yesterday', ['Today', 'Last year'])), q('r_tetsudai', 'read', 'Who cooked?', 'The writer', ['Kenji', 'Aya']),
    practise(q('r_onegai', 'read', 'What language is the report in?', 'Japanese', ['English', 'Chinese'])), q('r_onegai', 'read', 'Who wrote the message?', 'Kenji', ['Mr Katō', 'Mika']),
    practise(q('r_kodomo', 'read', 'What did the writer do every summer day?', 'Swim', ['Run', 'Study'])), q('r_kodomo', 'read', 'Where does the writer hope to go?', 'The sea', ['Kyoto', 'School']),
  ];
  if (n === 1) return [
    practise(q('r_tetsudai', 'hear', 'What did Kenji fix?', 'A bike', ['A camera', 'A phone'])), q('r_onegai', 'hear', 'What does Kenji want?', 'His report checked', ['A day off', 'A book']),
    practise(q('r_kodomo', 'hear', 'When did the writer live near the sea?', 'As a child', ['Last year', 'Now'])), q('r_tetsudai', 'hear', 'How did Kenji like the food?', 'Delicious', ['Too salty', 'Not much']),
    meaningOf(pick(TEKURERU, 1)[0], TEKURERU, 'g:tekureru'), meaningOf(pick(ITADAKE, 1)[0], ITADAKE, 'g:itadake'), meaningOf(pick(TOKI16, 1)[0], TOKI16, 'g:toki'), meaningOf(pick(TESUMI, 1)[0], TESUMI, 'g:tesumimasen'),
  ];
  if (n === 2) return [
    dialogue('Thanks and sorries.', [['Mika', 'f', 's_shukudai_tetsudatte'], ['Kenji', 'm', 's_denwa_shinakute'], ['Mika', 'f', 's_oshiete_moratta'], ['Kenji', 'm', 's_aeru_toii']]),
    practise(buildLine('s_ryouri_tsukutte_kureta', TEKURERU, 'g:tekureru')), buildLine('s_oshiete_itadake', ITADAKE, 'g:itadake'), buildLine('s_neru_toki', TOKI16, 'g:toki'),
    sayIt({ id: 's_oshiete_itadake', cue: 'Ask a Japanese colleague, very politely, to teach you Japanese.', scene: 'teach', text: true, item: 'g:itadake' }),
    sayIt({ id: 's_hare_toii', cue: 'Your friend has a picnic tomorrow. Say you hope it’s sunny.', scene: 'sunny', text: true, item: 'g:toii' }),
    sayIt({ id: 's_nebou_sumimasen', cue: 'You overslept and missed a meeting. Apologise.', scene: 'oversleep', text: true, item: 'g:tesumimasen' }),
    sayIt({ id: 's_kasa_kashite_moratta', cue: 'Say your sister lent you an umbrella.', scene: 'umbrella', text: true, item: 'g:temorau' }),
  ];
  const J = [...J42, ...J43, ...J44];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W17, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TEKURERU, 1)[0], TEKURERU, 'g:tekureru'), meaningOf(pick(TEMORAU, 1)[0], TEMORAU, 'g:temorau'), buildLine(pick(ITADAKE, 1)[0], ITADAKE, 'g:itadake'), meaningOf(pick(TOII, 1)[0], TOII, 'g:toii'),
      buildLine(pick(TOKI16, 1)[0], TOKI16, 'g:toki'), meaningOf(pick(TESUMI, 1)[0], TESUMI, 'g:tesumimasen'),
    ]),
    sayIt({ id: 's_shashin_totte_ageta', cue: 'Last one: say you took a photo for Mika.', scene: 'takephoto', text: true, item: 'g:tekureru' }),
  ];
}

const SOUDA = ['s_ame_souda', 's_kekkon_souda', 's_oishii_souda', 's_kita_souda', 's_shiken_souda', 's_nyuusu_souda'], TTE = ['s_tte_konai', 's_tte_isogashii', 's_tte_hikkosu', 's_tte_omoshiroi'];
const TARAJ = ['s_ame_futtara', 's_okane_attara', 's_eki_tsuitara', 's_hima_dattara'], NAKUTEMO = ['s_ikanakutemoii', 's_harawanakutemoii', 's_kakanakutemoii', 's_isoganakutemoii'];
const MITAI = ['s_ame_mitai', 's_kaze_mitai', 's_nemui_mitai', 's_dekaketa_mitai'], MAEKARA = ['s_neru_maeni', 's_taberu_maeni', 's_shukudai_shitekara', 's_shawaa_abitekara', 's_kuru_maeni'];
const J45 = [...'写真字'], J46 = [...'習歩集'], J47 = [...'結婚主'], W18 = ['uwasa', 'nyuusu', 'hikkoshimasu', 'ji_letter', 'tsukimasu', 'kirimasu', 'haraimasu', 'isogimasu', 'naraimasu', 'arukimasu', 'atsumemasu', 'nemui', 'migakimasu', 'shujin'];
function chapter76(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['uwasa', 'nyuusu'], ['kekkon', 'ame'], 'souda', SOUDA, [
    choose({ tag: 'read', item: 'g:souda', cols: 1, prompt: 'I hear it will rain: あしたは あめ＿ そうです', opts: [{ jp: 'だ', ok: true }, { jp: 'な' }, { jp: 'の' }], ok: 'Correct. Nouns take だ before hearsay そうです.', no: 'Nouns take だ: あめだ そうです.' }),
    formQ('g:souda', 'I-hear form', 'けっこんします', 'けっこんする そうです', ['けっこんし そうです', 'けっこんします そうです'])],
    sayIt({ id: 's_kekkon_souda', cue: 'Pass on the news to Aya: Kenji is getting married, apparently.', scene: 'wedding', text: true, item: 'g:souda' }));
  if (n === 1) return gStep(['hikkoshimasu'], ['uwasa', 'nyuusu'], 'tte', TTE, [
    choose({ tag: 'read', item: 'g:tte', cols: 1, prompt: 'Which one would you say to your teacher, not a friend?', opts: [{ jp: 'ミカさんは こないと いっていました', ok: true }, { jp: 'ミカさん、こないって' }], ok: 'Correct. って is for friends only.', no: 'って is casual. To a teacher: …と いっていました.' })],
    sayIt({ id: 's_tte_hikkosu', cue: 'Tell a friend, casually, that Aya says she is moving next week.', scene: 'moving', text: true, item: 'g:tte' }));
  if (n === 2) return kanjiStep(J45, [...J42, ...J43, ...J44], ['ji_letter'], ['shashin'], base);
  return [
    practise(about('r_uwasa', 'read', 'What is the news?', 'Kenji is getting married', ['Kenji is moving', 'Kenji is ill'])), about('r_uwasa', 'read', 'When is it, apparently?', 'Next spring', ['Next week', 'This summer']),
    about('r_uwasa', 'hear', 'What is the writer unhappy about?', 'Kenji hasn’t told her anything', ['She wasn’t invited', 'It’s too far away']),
    dialogue('Have you heard?', [['Mika', 'f', 's_kekkon_souda'], ['Kenji', 'm', 's_tte_isogashii'], ['Aya', 'f', 's_tte_konai'], ['Kenji', 'm', 's_shiken_souda']]),
    ...shuffle<Card>([
      recallSound(pick(J45, 1)[0]), recallLetter(pick(J45, 1)[0]), writeKana(pick(J45, 1)[0], 'free'),
      spell('uwasa', 'audio'), spell('nyuusu', 'pic'), spell('hikkoshimasu', 'audio'),
      buildLine(pick(SOUDA, 1)[0], SOUDA, 'g:souda'), meaningOf(pick(TTE, 1)[0], TTE, 'g:tte'), buildLine(pick(TTE, 1)[0], TTE, 'g:tte'),
    ]),
    sayIt({ id: 's_ame_souda', cue: 'Last one: you saw the forecast. Tell your friend it will rain tomorrow, apparently.', scene: 'forecast', text: true, item: 'g:souda' }),
  ];
}
function chapter77(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tsukimasu', 'kirimasu'], ['eki', 'kami'], 'tarajou', TARAJ, [
    practise(formQ('g:tarajou', 'if form', 'ふります', 'ふったら', ['ふりたら', 'ふるたら'])), formQ('g:tarajou', 'if form', 'ひまです', 'ひまだったら', ['ひまたら', 'ひまなら たら'])],
    sayIt({ id: 's_eki_tsuitara', cue: 'Your friend is coming to visit. Ask them to call when they get to the station.', scene: 'arrive', text: true, item: 'g:tarajou' }));
  if (n === 1) return gStep(['haraimasu', 'isogimasu'], ['tsukimasu', 'kirimasu'], 'nakutemoii', NAKUTEMO, [
    practise(formQ('g:nakutemoii', 'needn’t form', 'いきます', 'いかなくても いいです', ['いきなくても いいです', 'いかなくて いいです'])), formQ('g:nakutemoii', 'needn’t form', 'いそぎます', 'いそがなくても いいです', ['いそぎなくても いいです', 'いそがないでも いいです'])],
    sayIt({ id: 's_isoganakutemoii', cue: 'Your friend is rushing to meet you. Tell them there is no need to hurry.', scene: 'hurry', text: true, item: 'g:nakutemoii' }));
  if (n === 2) return kanjiStep(J46, [...J43, ...J44, ...J45], ['naraimasu', 'arukimasu', 'atsumemasu'], ['benkyou', 'sanpo'], base);
  return [
    practise(about('r_hikkoshi', 'read', 'What is Aya doing next week?', 'Moving', ['Travelling', 'Getting married'])), about('r_hikkoshi', 'read', 'What if you’re busy?', 'You don’t have to come', ['Come in the evening', 'Send a message']),
    about('r_hikkoshi', 'hear', 'What will Aya do?', 'Make lunch', ['Pay for a taxi', 'Buy cake']),
    dialogue('Moving day.', [['Aya', 'f', 's_eki_tsuitara'], ['Kenji', 'm', 's_okane_attara'], ['Aya', 'f', 's_isoganakutemoii'], ['Kenji', 'm', 's_harawanakutemoii']]),
    ...shuffle<Card>([
      recallSound(pick(J46, 1)[0]), recallLetter(pick([...J45, ...J46], 1)[0]), writeKana(pick(J46, 1)[0], 'free'),
      spell('tsukimasu', 'audio'), spell('kirimasu', 'pic'), spell('haraimasu', 'audio'),
      buildLine(pick(TARAJ, 1)[0], TARAJ, 'g:tarajou'), meaningOf(pick(NAKUTEMO, 1)[0], NAKUTEMO, 'g:nakutemoii'), buildLine(pick(NAKUTEMO, 1)[0], NAKUTEMO, 'g:nakutemoii'),
    ]),
    sayIt({ id: 's_ame_futtara', cue: 'Last one: say that if it rains, you will stay at home.', scene: 'rain', text: true, item: 'g:tarajou' }),
  ];
}
function chapter78(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nemui'], ['kaze_cold'], 'mitai', MITAI, [
    choose({ tag: 'read', item: 'g:mitai', cols: 1, prompt: 'Kenji seems to have a cold: ケンジさんは かぜ＿', opts: [{ jp: 'みたいです', ok: true }, { jp: 'だ みたいです' }, { jp: 'な みたいです' }], ok: 'Correct. Nouns go straight before みたいです.', no: 'No だ: かぜ みたいです.' })],
    sayIt({ id: 's_nemui_mitai', cue: 'Mika keeps yawning. Say she seems sleepy.', scene: 'sleepy', text: true, item: 'g:mitai' }));
  if (n === 1) return gStep(['migakimasu'], ['nemui'], 'maekara', MAEKARA, [
    practise(formQ('g:maekara', 'before form', 'ねます', 'ねる まえに', ['ねた まえに', 'ねて まえに'])), formQ('g:maekara', 'after form', 'します', 'して から', ['した から', 'する から'])],
    sayIt({ id: 's_neru_maeni', cue: 'Tell the dentist you brush your teeth before bed.', scene: 'brushteeth', text: true, item: 'g:maekara' }));
  if (n === 2) return kanjiStep(J47, [...J44, ...J45, ...J46], ['shujin'], ['kekkon'], base);
  return [
    practise(about('r_kami', 'read', 'Where did the writer go yesterday?', 'To get a haircut', ['To the doctor', 'To a wedding'])), about('r_kami', 'read', 'What did the writer do before the cut?', 'Showed a photo', ['Washed their hair', 'Paid']),
    about('r_kami', 'hear', 'What did the brother say?', 'Nice', ['Too short', 'Too long']),
    dialogue('The big day.', [['Mika', 'f', 's_dekaketa_mitai'], ['Kenji', 'm', 's_kaze_mitai'], ['Aya', 'f', 's_shukudai_shitekara'], ['Kenji', 'm', 's_kuru_maeni']]),
    ...shuffle<Card>([
      recallSound(pick(J47, 1)[0]), recallLetter(pick([...J46, ...J47], 1)[0]), writeKana(pick(J47, 1)[0], 'free'),
      spell('nemui', 'audio'), spell('migakimasu', 'pic'), spell('shujin', 'audio'),
      buildLine(pick(MITAI, 1)[0], MITAI, 'g:mitai'), meaningOf(pick(MAEKARA, 1)[0], MAEKARA, 'g:maekara'), buildLine(pick(MAEKARA, 1)[0], MAEKARA, 'g:maekara'),
    ]),
    sayIt({ id: 's_ame_mitai', cue: 'Last one: dark clouds. Say it looks like rain.', scene: 'rain', text: true, item: 'g:mitai' }),
  ];
}
function chapter79(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_uwasa', 'read', 'Who is getting married?', 'Kenji', ['Mika', 'Aya'])), q('r_uwasa', 'read', 'What does the partner do?', 'A schoolteacher', ['A doctor', 'A student']),
    practise(q('r_hikkoshi', 'read', 'Why does Aya need help?', 'She has a lot of things', ['She is ill', 'She has no car'])), q('r_hikkoshi', 'read', 'Who wrote the message?', 'Aya', ['Kenji', 'Mika']),
    practise(q('r_kami', 'read', 'Who washed the writer’s hair?', 'The stylist', ['The brother', 'The writer'])), q('r_kami', 'read', 'When did the brother speak?', 'When the writer got home', ['Before the haircut', 'At the shop']),
  ];
  if (n === 1) return [
    practise(q('r_uwasa', 'hear', 'When is the wedding, apparently?', 'Next spring', ['Next month', 'Last year'])), q('r_hikkoshi', 'hear', 'When is Aya moving?', 'Next week', ['Tomorrow', 'Next year']),
    practise(q('r_kami', 'hear', 'What did the writer have done?', 'A haircut', ['A photo', 'A check-up'])), q('r_hikkoshi', 'hear', 'What if you have time?', 'Help with the move', ['Bring lunch', 'Call Aya']),
    meaningOf(pick(SOUDA, 1)[0], SOUDA, 'g:souda'), meaningOf(pick(TARAJ, 1)[0], TARAJ, 'g:tarajou'), meaningOf(pick(MITAI, 1)[0], MITAI, 'g:mitai'), meaningOf(pick(MAEKARA, 1)[0], MAEKARA, 'g:maekara'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_nyuusu_souda'], ['Kenji', 'm', 's_tte_omoshiroi'], ['Mika', 'f', 's_hima_dattara'], ['Kenji', 'm', 's_shawaa_abitekara']]),
    practise(buildLine('s_oishii_souda', SOUDA, 'g:souda')), buildLine('s_kakanakutemoii', NAKUTEMO, 'g:nakutemoii'), buildLine('s_taberu_maeni', MAEKARA, 'g:maekara'),
    sayIt({ id: 's_oishii_souda', cue: 'Recommend a ramen shop you have only heard about.', scene: 'ramen', text: true, item: 'g:souda' }),
    sayIt({ id: 's_tte_konai', cue: 'Tell a friend, casually, that Mika says she isn’t coming today.', scene: 'phone', text: true, item: 'g:tte' }),
    sayIt({ id: 's_ikanakutemoii', cue: 'Tomorrow is a holiday. Say you don’t have to go to school.', scene: 'school', text: true, item: 'g:nakutemoii' }),
    sayIt({ id: 's_kaze_mitai', cue: 'Kenji is coughing. Say he seems to have a cold.', scene: 'sickbed', text: true, item: 'g:mitai' }),
  ];
  const J = [...J45, ...J46, ...J47];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W18, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SOUDA, 1)[0], SOUDA, 'g:souda'), meaningOf(pick(TTE, 1)[0], TTE, 'g:tte'), buildLine(pick(TARAJ, 1)[0], TARAJ, 'g:tarajou'), meaningOf(pick(NAKUTEMO, 1)[0], NAKUTEMO, 'g:nakutemoii'),
      buildLine(pick(MITAI, 1)[0], MITAI, 'g:mitai'), meaningOf(pick(MAEKARA, 1)[0], MAEKARA, 'g:maekara'),
    ]),
    sayIt({ id: 's_kuru_maeni', cue: 'Last one: say you learned Japanese before you came to Japan.', scene: 'lesson', text: true, item: 'g:maekara' }),
  ];
}

const JITA = ['s_mado_akemasu', 's_mado_akimashita', 's_doa_shimarimashita', 's_kasa_otoshita', 's_kasa_ochita'], TEIRU2 = ['s_mado_aiteiru', 's_mise_shimatteiru', 's_terebi_kowareteiru', 's_kasa_ochiteiru'];
const SHIMAU = ['s_saifu_nakushite', 's_keeki_tabeteshimatta', 's_densha_okurete', 's_shukudai_shiteshimatta'], TOTO = ['s_haru_naruto', 's_botan_osuto', 's_koohii_nomuto', 's_massugu_ikuto'];
const NAGARA = ['s_ongaku_kikinagara', 's_terebi_minagara', 's_arukinagara', 's_baito_shinagara'], BAYOKA = ['s_motto_benkyou', 's_hayaku_nereba', 's_kasa_motteikeba', 's_ikanakereba'];
const J48 = [...'宿題図'], J49 = [...'試験終'], J50 = [...'洋服貸'], W19 = ['akimasu', 'shimarimasu', 'kowaremasu', 'ochimasu', 'otoshimasu', 'saifu', 'nakushimasu', 'botan', 'oshimasu', 'sakimasu', 'motto', 'youfuku'];
function chapter80(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['akimasu', 'shimarimasu'], ['akemasu', 'shimemasu'], 'jitadou', JITA, [
    choose({ tag: 'read', item: 'g:jitadou', cols: 1, prompt: 'The window opened (by itself): まど＿ あきました', opts: [{ jp: 'が', ok: true }, { jp: 'を' }, { jp: 'に' }], ok: 'Correct. Things that just happen take が.', no: 'あきます just happens, so the window takes が.' }),
    choose({ tag: 'read', item: 'g:jitadou', cols: 1, prompt: 'I opened the window: まどを ＿', opts: [{ jp: 'あけました', ok: true }, { jp: 'あきました' }], ok: 'Correct. With を, someone does it: あけます.', no: 'まどを goes with the doing verb: あけました.' })],
    sayIt({ id: 's_doa_shimarimashita', cue: 'You arrive just too late. Tell your friend the door closed.', scene: 'shutter', text: true, item: 'g:jitadou' }));
  if (n === 1) return gStep(['kowaremasu', 'ochimasu', 'otoshimasu'], ['akimasu', 'mado'], 'teiru2', TEIRU2, [
    practise(formQ('g:teiru2', 'is-now form', 'あきます', 'あいて います', ['あけて います', 'あきて います'])), formQ('g:teiru2', 'is-now form', 'しまります', 'しまって います', ['しめて います', 'しまりて います'])],
    sayIt({ id: 's_mise_shimatteiru', cue: 'You and a friend reach the shop. The shutter is down. Say it’s closed.', scene: 'shutter', text: true, item: 'g:teiru2' }));
  if (n === 2) return kanjiStep(J48, [...J45, ...J46, ...J47], [], [], base);
  return [
    practise(about('r_sushiya', 'read', 'Where does Kenji work?', 'At a sushi restaurant', ['At a clothes shop', 'At a library'])), about('r_sushiya', 'read', 'What happened yesterday?', 'He dropped a plate and it broke', ['He was late', 'He lost his wallet']),
    about('r_sushiya', 'hear', 'What should Kenji have done?', 'Worked more slowly', ['Come earlier', 'Asked for help']),
    dialogue('The first shift.', [['Kenji', 'm', 's_terebi_kowareteiru'], ['Aya', 'f', 's_mado_aiteiru'], ['Kenji', 'm', 's_mado_akimashita'], ['Mika', 'f', 's_kasa_ochita']]),
    ...shuffle<Card>([
      recallSound(pick(J48, 1)[0]), recallLetter(pick(J48, 1)[0]), writeKana(pick(J48, 1)[0], 'free'),
      spell('akimasu', 'audio'), spell('kowaremasu', 'pic'), spell('otoshimasu', 'audio'),
      buildLine(pick(JITA, 1)[0], JITA, 'g:jitadou'), meaningOf(pick(TEIRU2, 1)[0], TEIRU2, 'g:teiru2'), buildLine(pick(TEIRU2, 1)[0], TEIRU2, 'g:teiru2'),
    ]),
    sayIt({ id: 's_terebi_kowareteiru', cue: 'Last one: the TV won’t turn on. Say it’s broken.', scene: 'broken', text: true, item: 'g:teiru2' }),
  ];
}
function chapter81(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['saifu', 'nakushimasu'], ['kasa', 'okuremasu'], 'teshimau', SHIMAU, [
    practise(formQ('g:teshimau', 'oops form', 'なくします', 'なくして しまいました', ['なくした しまいました', 'なくしって しまいました'])), formQ('g:teshimau', 'oops form', 'たべます', 'たべて しまいました', ['たべた しまいました', 'たべって しまいました'])],
    sayIt({ id: 's_saifu_nakushite', cue: 'At the police box: tell the officer you’ve lost your wallet.', scene: 'lostitem', text: true, item: 'g:teshimau' }));
  if (n === 1) return gStep(['botan', 'oshimasu', 'sakimasu'], ['saifu', 'doa'], 'toto', TOTO, [
    choose({ tag: 'read', item: 'g:toto', cols: 1, prompt: 'Press this button and the door opens: ボタンを ＿、ドアが あきます', opts: [{ jp: 'おすと', ok: true }, { jp: 'おしたと' }, { jp: 'おしますと' }], ok: 'Correct. Dictionary form + と.', no: 'と takes the dictionary form: おすと.' })],
    sayIt({ id: 's_massugu_ikuto', cue: 'A tourist asks for the station. Tell them that if they go straight on, they’ll find it.', scene: 'straight', text: true, item: 'g:toto' }));
  if (n === 2) return kanjiStep(J49, [...J46, ...J47, ...J48], [], [], base);
  return [
    practise(about('r_heya', 'read', 'What was open?', 'The window', ['The door', 'The fridge'])), about('r_heya', 'read', 'What else was on?', 'The light', ['The TV', 'The heater']),
    about('r_heya', 'hear', 'Why did the writer forget?', 'She was in a hurry', ['She was ill', 'She was asleep']),
    dialogue('A bad day.', [['Mika', 'f', 's_saifu_nakushite'], ['Kenji', 'm', 's_densha_okurete'], ['Mika', 'f', 's_keeki_tabeteshimatta'], ['Kenji', 'm', 's_koohii_nomuto']]),
    ...shuffle<Card>([
      recallSound(pick(J49, 1)[0]), recallLetter(pick([...J48, ...J49], 1)[0]), writeKana(pick(J49, 1)[0], 'free'),
      spell('saifu', 'audio'), spell('botan', 'pic'), spell('oshimasu', 'audio'),
      buildLine(pick(SHIMAU, 1)[0], SHIMAU, 'g:teshimau'), meaningOf(pick(TOTO, 1)[0], TOTO, 'g:toto'), buildLine(pick(TOTO, 1)[0], TOTO, 'g:toto'),
    ]),
    sayIt({ id: 's_haru_naruto', cue: 'Last one: tell a visitor what happens in spring.', scene: 'sakura', text: true, item: 'g:toto' }),
  ];
}
function chapter82(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'nagara', NAGARA, [
    practise(formQ('g:nagara', 'while form', 'ききます', 'ききながら', ['きくながら', 'きいてながら'])), formQ('g:nagara', 'while form', 'みます', 'みながら', ['みるながら', 'みてながら'])],
    sayIt({ id: 's_ongaku_kikinagara', cue: 'A friend asks how you study. Say you study while listening to music.', scene: 'music', text: true, item: 'g:nagara' }));
  if (n === 1) return gStep(['motto'], ['benkyou'], 'bayokatta', BAYOKA, [
    practise(formQ('g:bayokatta', 'should-have form', 'ねます', 'ねれば よかったです', ['ねたら よかったです', 'ねば よかったです'])), formQ('g:bayokatta', 'should-have form', 'いきます', 'いけば よかったです', ['いきば よかったです', 'いくば よかったです'])],
    sayIt({ id: 's_kasa_motteikeba', cue: 'You’re soaked from the rain. Say you should have taken an umbrella.', scene: 'rain', text: true, item: 'g:bayokatta' }));
  if (n === 2) return kanjiStep(J50, [...J47, ...J48, ...J49], ['youfuku'], ['kashimasu'], base);
  return [
    practise(about('r_jugyou', 'read', 'What does the writer do in class?', 'Takes notes while listening', ['Records the teacher', 'Reads ahead'])), about('r_jugyou', 'read', 'How was yesterday’s exam?', 'Hard', ['Easy', 'Short']),
    about('r_jugyou', 'hear', 'What does the writer regret?', 'Not studying more', ['Going to bed late', 'Missing class']),
    dialogue('Aya’s week.', [['Aya', 'f', 's_baito_shinagara'], ['Kenji', 'm', 's_terebi_minagara'], ['Aya', 'f', 's_motto_benkyou'], ['Kenji', 'm', 's_hayaku_nereba']]),
    ...shuffle<Card>([
      recallSound(pick(J50, 1)[0]), recallLetter(pick([...J49, ...J50], 1)[0]), writeKana(pick(J50, 1)[0], 'free'),
      spell('motto', 'audio'), spell('youfuku', 'pic'),
      buildLine(pick(NAGARA, 1)[0], NAGARA, 'g:nagara'), meaningOf(pick(BAYOKA, 1)[0], BAYOKA, 'g:bayokatta'), buildLine(pick(BAYOKA, 1)[0], BAYOKA, 'g:bayokatta'),
    ]),
    sayIt({ id: 's_arukinagara', cue: 'Last one: ask someone, politely, not to talk on the phone while walking.', scene: 'phone', text: true, item: 'g:nagara' }),
  ];
}
function chapter83(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_sushiya', 'read', 'What does Kenji do first each morning?', 'Opens the windows and cleans', ['Makes sushi', 'Counts the money'])), q('r_sushiya', 'read', 'What did the manager say?', 'It was fine', ['Be careful', 'Pay for it']),
    practise(q('r_heya', 'read', 'When did the writer notice?', 'When she got home', ['In the morning', 'At work'])), q('r_heya', 'read', 'What did she forget to do?', 'Close the window', ['Lock the door', 'Turn on the light']),
    practise(q('r_jugyou', 'read', 'When does the writer read her notes?', 'Before a test', ['After class', 'On the train'])), q('r_jugyou', 'read', 'What happens when she reads them?', 'She understands well', ['She falls asleep', 'She forgets']),
  ];
  if (n === 1) return [
    practise(q('r_sushiya', 'hear', 'Since when has Kenji worked there?', 'Last week', ['Last year', 'Yesterday'])), q('r_heya', 'hear', 'What was on?', 'The light', ['The TV', 'The radio']),
    practise(q('r_jugyou', 'hear', 'How was the exam?', 'Hard', ['Easy', 'Long'])), q('r_sushiya', 'hear', 'What broke?', 'A plate', ['A window', 'A glass']),
    meaningOf(pick(JITA, 1)[0], JITA, 'g:jitadou'), meaningOf(pick(SHIMAU, 1)[0], SHIMAU, 'g:teshimau'), meaningOf(pick(NAGARA, 1)[0], NAGARA, 'g:nagara'), meaningOf(pick(BAYOKA, 1)[0], BAYOKA, 'g:bayokatta'),
  ];
  if (n === 2) return [
    dialogue('After work.', [['Kenji', 'm', 's_mise_shimatteiru'], ['Mika', 'f', 's_kasa_ochiteiru'], ['Kenji', 'm', 's_ikanakereba'], ['Mika', 'f', 's_shukudai_shiteshimatta']]),
    practise(buildLine('s_kasa_otoshita', JITA, 'g:jitadou')), buildLine('s_botan_osuto', TOTO, 'g:toto'), buildLine('s_terebi_minagara', NAGARA, 'g:nagara'),
    sayIt({ id: 's_mado_aiteiru', cue: 'You notice a window open in the cold. Point it out.', scene: 'openwin', text: true, item: 'g:teiru2' }),
    sayIt({ id: 's_densha_okurete', cue: 'Explain to your boss that you missed the train.', scene: 'late', text: true, item: 'g:teshimau' }),
    sayIt({ id: 's_koohii_nomuto', cue: 'A friend offers coffee at night. Explain that whenever you drink coffee, you can’t sleep.', scene: 'coffee', text: true, item: 'g:toto' }),
    sayIt({ id: 's_motto_benkyou', cue: 'You failed a quiz. Say you should have studied more.', scene: 'test', text: true, item: 'g:bayokatta' }),
  ];
  const J = [...J48, ...J49, ...J50];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W19, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(JITA, 1)[0], JITA, 'g:jitadou'), meaningOf(pick(TEIRU2, 1)[0], TEIRU2, 'g:teiru2'), buildLine(pick(SHIMAU, 1)[0], SHIMAU, 'g:teshimau'), meaningOf(pick(TOTO, 1)[0], TOTO, 'g:toto'),
      buildLine(pick(NAGARA, 1)[0], NAGARA, 'g:nagara'), meaningOf(pick(BAYOKA, 1)[0], BAYOKA, 'g:bayokatta'),
    ]),
    sayIt({ id: 's_saifu_nakushite', cue: 'Last one: tell a friend you’ve gone and lost your wallet.', scene: 'wallet', text: true, item: 'g:teshimau' }),
  ];
}

const KEIGO = ['s_shachou_irassharu', 's_meshiagarimasu', 's_osshaimashita', 's_goran_ni_narimashita', 's_nasaimasu', 's_kudasaimashita'], OKUDA = ['s_omachi_kudasai', 's_osuwari_kudasai', 's_ohairi_kudasai', 's_otsukai_kudasai'];
const KURETE = ['s_kite_kurete', 's_tetsudatte_kurete', 's_oshiete_kurete', 's_matte_kurete'], YOKATTA = ['s_aete_yokatta', 's_nihon_kite_yokatta', 's_ame_furanakute', 's_shiken_yasashikute'];
const HAZU = ['s_kuru_hazu', 's_shitteiru_hazu', 's_yasumi_hazu', 's_oishii_hazu', 's_hazu_ga_nai'], HAZUD = ['s_kuru_hazudatta', 's_kaigi_hazudatta', 's_tsuku_hazudatta', 's_hazu_ga_nai'];
const J51 = [...'春秋冬'], J52 = [...'兄姉様'], J53 = [...'質問多'], W20 = ['shachou', 'irasshaimasu', 'meshiagarimasu', 'okyakusama', 'kaigi', 'shitsumon', 'ooi'];
function chapter84(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shachou', 'irasshaimasu', 'meshiagarimasu'], ['kaisha', 'sensei'], 'keigo', KEIGO, [
    practise(formQ('g:keigo', 'respectful form', 'たべます', 'めしあがります', ['いらっしゃいます', 'おっしゃいます'])), formQ('g:keigo', 'respectful form', 'いいます', 'おっしゃいます', ['めしあがります', 'なさいます']),
    choose({ tag: 'read', item: 'g:keigo', cols: 1, prompt: 'Talking about YOURSELF to the president. Which is right?', opts: [{ jp: 'あした おおさかに いきます', ok: true }, { jp: 'あした おおさかに いらっしゃいます' }], ok: 'Correct. Respectful verbs are never for yourself.', no: 'いらっしゃいます raises the other person. For yourself: いきます.' })],
    sayIt({ id: 's_meshiagarimasu', cue: 'The president is your guest at a restaurant. Ask politely what he would like to eat.', scene: 'dining', text: true, item: 'g:keigo' }));
  if (n === 1) return gStep([], [], 'okudasai', OKUDA, [
    practise(formQ('g:okudasai', 'polite request', 'まちます', 'おまち ください', ['おまって ください', 'おまつ ください'])), formQ('g:okudasai', 'polite request', 'すわります', 'おすわり ください', ['おすわって ください', 'おすわる ください'])],
    sayIt({ id: 's_ohairi_kudasai', cue: 'A guest knocks at your office door. Ask them, very politely, to come in.', scene: 'bowing', text: true, item: 'g:okudasai' }));
  if (n === 2) return kanjiStep(J51, [...J48, ...J49, ...J50], [], [], base);
  return [
    practise(about('r_shachou', 'read', 'Where did Kenji go?', 'To the president’s home', ['To Osaka', 'To a restaurant'])), about('r_shachou', 'read', 'Who gave Kenji cake?', 'The president’s wife', ['The president', 'Aya']),
    about('r_shachou', 'hear', 'What did the president do when he was young?', 'Travelled all over Japan', ['Lived abroad', 'Ran a shop']),
    dialogue('At the president’s house.', [['Mr Katō', 'm', 's_shachou_irassharu'], ['Aya', 'f', 's_ohairi_kudasai'], ['Kenji', 'm', 's_osuwari_kudasai'], ['Aya', 'f', 's_meshiagarimasu']]),
    ...shuffle<Card>([
      recallSound(pick(J51, 1)[0]), recallLetter(pick(J51, 1)[0]), writeKana(pick(J51, 1)[0], 'free'),
      spell('shachou', 'audio'), spell('irasshaimasu', 'pic'), spell('meshiagarimasu', 'audio'),
      buildLine(pick(KEIGO, 1)[0], KEIGO, 'g:keigo'), meaningOf(pick(OKUDA, 1)[0], OKUDA, 'g:okudasai'), buildLine(pick(OKUDA, 1)[0], OKUDA, 'g:okudasai'),
    ]),
    sayIt({ id: 's_omachi_kudasai', cue: 'Last one: you work at reception. Ask a visitor to wait a moment.', scene: 'office', text: true, item: 'g:okudasai' }),
  ];
}
function chapter85(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'tekurete', KURETE, [
    practise(formQ('g:tekurete', 'thank-you form', 'きます', 'きて くれて ありがとう', ['きた くれて ありがとう', 'くる くれて ありがとう'])), formQ('g:tekurete', 'thank-you form', 'まちます', 'まって くれて ありがとう', ['まちて くれて ありがとう', 'まった くれて ありがとう'])],
    sayIt({ id: 's_tetsudatte_kurete', cue: 'Your friend helped you move. Thank them for helping.', scene: 'moving', text: true, item: 'g:tekurete' }));
  if (n === 1) return gStep([], [], 'teyokatta', YOKATTA, [
    choose({ tag: 'read', item: 'g:teyokatta', cols: 1, prompt: 'Glad or wish? “I’m glad I came to Japan.”', opts: [{ jp: 'にほんに きて よかったです', ok: true }, { jp: 'にほんに くれば よかったです' }], ok: 'Correct. て よかった is glad; ば よかった is a wish.', no: 'Glad it happened: …て よかったです.' })],
    sayIt({ id: 's_aete_yokatta', cue: 'Saying goodbye to a friend you haven’t seen for years. Say you’re glad you got to see them.', scene: 'friends', text: true, item: 'g:teyokatta' }));
  if (n === 2) return kanjiStep(J52, [...J49, ...J50, ...J51], ['okyakusama'], ['ani', 'ane'], base);
  return [
    practise(about('r_orei', 'read', 'What is Mika thanking Aya for?', 'Inviting her to the party', ['Helping her move', 'Lending an umbrella'])), about('r_orei', 'read', 'What was the food like?', 'Really good', ['Too spicy', 'Not enough']),
    about('r_orei', 'hear', 'What does Mika suggest?', 'Aya comes to her place next time', ['They go to a restaurant', 'They meet at the station']),
    dialogue('After the party.', [['Aya', 'f', 's_kite_kurete'], ['Kenji', 'm', 's_matte_kurete'], ['Mika', 'f', 's_ame_furanakute'], ['Kenji', 'm', 's_nihon_kite_yokatta']]),
    ...shuffle<Card>([
      recallSound(pick(J52, 1)[0]), recallLetter(pick([...J51, ...J52], 1)[0]), writeKana(pick(J52, 1)[0], 'free'),
      spell('okyakusama', 'pic'),
      buildLine(pick(KURETE, 1)[0], KURETE, 'g:tekurete'), meaningOf(pick(YOKATTA, 1)[0], YOKATTA, 'g:teyokatta'), buildLine(pick(YOKATTA, 1)[0], YOKATTA, 'g:teyokatta'),
    ]),
    sayIt({ id: 's_oshiete_kurete', cue: 'Last one: a colleague tells you the meeting has moved. Thank them for telling you.', scene: 'office', text: true, item: 'g:tekurete' }),
  ];
}
function chapter86(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kaigi'], ['shigoto'], 'hazu', HAZU, [
    choose({ tag: 'read', item: 'g:hazu', cols: 1, prompt: 'Tomorrow should be a day off: あしたは やすみ＿ はずです', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'だ' }], ok: 'Correct. Nouns take の before はず.', no: 'Nouns take の: やすみの はずです.' })],
    sayIt({ id: 's_kuru_hazu', cue: 'The meeting is about to start. Say Kenji should be coming today.', scene: 'meeting', text: true, item: 'g:hazu' }));
  if (n === 1) return gStep([], [], 'hazudatta', HAZUD, [
    choose({ tag: 'read', item: 'g:hazudatta', cols: 1, prompt: 'The train was supposed to arrive at ten (but didn’t).', opts: [{ jp: 'じゅうじに つく はずでした', ok: true }, { jp: 'じゅうじに つく はずです' }], ok: 'Correct. はずでした: it was expected, but it didn’t happen.', no: 'For what was supposed to happen: はずでした.' })],
    sayIt({ id: 's_tsuku_hazudatta', cue: 'You’re waiting on the platform. Complain that the train was supposed to arrive at ten.', scene: 'platform', text: true, item: 'g:hazudatta' }));
  if (n === 2) return kanjiStep(J53, [...J50, ...J51, ...J52], ['shitsumon', 'ooi'], ['kaigi'], base);
  return [
    practise(about('r_hazu', 'read', 'When was Kenji supposed to come?', 'At ten', ['At nine', 'At noon'])), about('r_hazu', 'read', 'What does Aya think happened?', 'He overslept', ['He is ill', 'He forgot']),
    about('r_hazu', 'hear', 'What about the phone?', 'He isn’t answering', ['It is broken', 'He called back']),
    dialogue('Where is Kenji?', [['Aya', 'f', 's_kuru_hazu'], ['Mr Katō', 'm', 's_kaigi_hazudatta'], ['Mika', 'f', 's_kuru_hazudatta'], ['Kenji', 'm', 's_hazu_ga_nai']]),
    ...shuffle<Card>([
      recallSound(pick(J53, 1)[0]), recallLetter(pick([...J52, ...J53], 1)[0]), writeKana(pick(J53, 1)[0], 'free'),
      spell('kaigi', 'audio'), spell('shitsumon', 'pic'), spell('ooi', 'audio'),
      buildLine(pick(HAZU, 1)[0], HAZU, 'g:hazu'), meaningOf(pick(HAZUD, 1)[0], HAZUD, 'g:hazudatta'), buildLine(pick(HAZUD, 1)[0], HAZUD, 'g:hazudatta'),
    ]),
    sayIt({ id: 's_shitteiru_hazu', cue: 'Last one: nobody knows the answer. Say Aya ought to know.', scene: 'question', text: true, item: 'g:hazu' }),
  ];
}
function chapter87(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shachou', 'read', 'What did the president say at the door?', 'Please come in', ['Please wait', 'Welcome back'])), q('r_shachou', 'read', 'How did Kenji feel about going?', 'Glad he went', ['Nervous', 'Bored']),
    practise(q('r_orei', 'read', 'Who wrote the note?', 'Mika', ['Aya', 'Kenji'])), q('r_orei', 'read', 'What was lucky?', 'It didn’t rain', ['The food was cheap', 'Kenji came']),
    practise(q('r_hazu', 'read', 'Should Kenji be at work today?', 'No, it’s his day off', ['Yes, all day', 'Only in the morning'])), q('r_hazu', 'read', 'Has Kenji come yet?', 'Not yet', ['Yes, early', 'Yes, at ten']),
  ];
  if (n === 1) return [
    practise(q('r_shachou', 'hear', 'Whose home did Kenji visit?', 'The president’s', ['Mr Katō’s', 'Aya’s'])), q('r_orei', 'hear', 'Where does Mika invite Aya?', 'To her place', ['To a café', 'To Kyoto']),
    practise(q('r_hazu', 'hear', 'What time was Kenji supposed to come?', 'Ten', ['Eight', 'Eleven'])), q('r_shachou', 'hear', 'What did Kenji eat?', 'Cake', ['Sushi', 'Curry']),
    meaningOf(pick(KEIGO, 1)[0], KEIGO, 'g:keigo'), meaningOf(pick(KURETE, 1)[0], KURETE, 'g:tekurete'), meaningOf(pick(YOKATTA, 1)[0], YOKATTA, 'g:teyokatta'), meaningOf(pick(HAZU, 1)[0], HAZU, 'g:hazu'),
  ];
  if (n === 2) return [
    dialogue('A polite evening.', [['Kenji', 'm', 's_nasaimasu'], ['Aya', 'f', 's_goran_ni_narimashita'], ['Kenji', 'm', 's_kudasaimashita'], ['Mika', 'f', 's_oishii_hazu']]),
    practise(buildLine('s_osshaimashita', KEIGO, 'g:keigo')), buildLine('s_otsukai_kudasai', OKUDA, 'g:okudasai'), buildLine('s_yasumi_hazu', HAZU, 'g:hazu'),
    sayIt({ id: 's_shachou_irassharu', cue: 'A caller asks for the president. Say he is in Osaka at the moment.', scene: 'phone', text: true, item: 'g:keigo' }),
    sayIt({ id: 's_kite_kurete', cue: 'Your friends arrive at your party. Thank them for coming.', scene: 'party', text: true, item: 'g:tekurete' }),
    sayIt({ id: 's_shiken_yasashikute', cue: 'You leave the exam smiling. Say you’re glad it was easy.', scene: 'test', text: true, item: 'g:teyokatta' }),
    sayIt({ id: 's_kuru_hazudatta', cue: 'Mika didn’t show up. Say she was supposed to come too.', scene: 'waiting', text: true, item: 'g:hazudatta' }),
  ];
  const J = [...J51, ...J52, ...J53];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W20, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KEIGO, 1)[0], KEIGO, 'g:keigo'), meaningOf(pick(OKUDA, 1)[0], OKUDA, 'g:okudasai'), buildLine(pick(KURETE, 1)[0], KURETE, 'g:tekurete'), meaningOf(pick(YOKATTA, 1)[0], YOKATTA, 'g:teyokatta'),
      buildLine(pick(HAZU, 1)[0], HAZU, 'g:hazu'), meaningOf(pick(HAZUD, 1)[0], HAZUD, 'g:hazudatta'),
    ]),
    sayIt({ id: 's_osuwari_kudasai', cue: 'Last one: a guest arrives at your office. Ask them, very politely, to sit down.', scene: 'guest', text: true, item: 'g:okudasai' }),
  ];
}

const KENJOU = ['s_moushimasu', 's_mairimasu', 's_orimasu', 's_itashimasu', 's_itadakimashita', 's_ukagaimasu'], OHUM = ['s_omochi_shimasu', 's_otetsudai_shimasu', 's_omise_shimasu', 's_okaeshi_shimasu'];
const NAIDE2 = ['s_tabenaide_itta', 's_jisho_tsukawanaide', 's_nenaide', 's_kasa_motanaide'], KADOUKA = ['s_kuru_kadouka', 's_nanji_hajimaru_ka', 's_doko_nakushita_ka', 's_oishii_kadouka'];
const TOIU = ['s_toiu_mise', 's_douiu_imi', 's_toiu_hito', 's_toiu_eiga'], YASUI = ['s_yomiyasui', 's_tsukaiyasui', 's_wakarinikui', 's_arukinikui'];
const J54 = [...'茶皿枚'], J55 = [...'払笑痛'], J56 = [...'最続声'], W21 = ['mairimasu', 'itashimasu', 'nimotsu', 'sara', 'ichimai', 'jisho', 'waraimasu', 'imi', 'kutsu', 'saisho', 'tsuzukimasu', 'koe'];
function chapter88(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mairimasu', 'itashimasu'], ['shachou', 'irasshaimasu'], 'kenjou', KENJOU, [
    practise(formQ('g:kenjou', 'humble form', 'いいます', 'もうします', ['おっしゃいます', 'いたします'])), formQ('g:kenjou', 'humble form', 'きます', 'まいります', ['いらっしゃいます', 'うかがいます']),
    choose({ tag: 'read', item: 'g:kenjou', cols: 1, prompt: 'Raise them or lower yourself? “I will go tomorrow” (to a client).', opts: [{ jp: 'あした まいります', ok: true }, { jp: 'あした いらっしゃいます' }], ok: 'Correct. For yourself, humble: まいります.', no: 'いらっしゃいます is for them. For yourself: まいります.' })],
    sayIt({ id: 's_moushimasu', cue: 'You phone a company for the first time. Give your name humbly: you are Kenji.', scene: 'phone', text: true, item: 'g:kenjou' }));
  if (n === 1) return gStep(['nimotsu'], ['mairimasu'], 'ohumble', OHUM, [
    practise(formQ('g:ohumble', 'let-me form', 'もちます', 'おもちします', ['おもって します', 'おもつ します'])), formQ('g:ohumble', 'let-me form', 'みせます', 'おみせします', ['おみせて します', 'みせします'])],
    sayIt({ id: 's_omochi_shimasu', cue: 'A visitor arrives with heavy bags. Offer, politely, to carry them.', scene: 'luggage', text: true, item: 'g:ohumble' }));
  if (n === 2) return kanjiStep(J54, [...J51, ...J52, ...J53], ['sara', 'ichimai'], ['ocha'], base);
  return [
    practise(about('r_denwa', 'read', 'When will Kenji visit?', 'Tomorrow at two', ['Today at two', 'Tomorrow at ten'])), about('r_denwa', 'read', 'What will he bring?', 'Photos', ['Cake', 'A report']),
    about('r_denwa', 'hear', 'What will he do if anything comes up?', 'Call again', ['Send a letter', 'Come early']),
    dialogue('The client visit.', [['Kenji', 'm', 's_mairimasu'], ['Aya', 'f', 's_otetsudai_shimasu'], ['Kenji', 'm', 's_omise_shimasu'], ['Aya', 'f', 's_itadakimashita']]),
    ...shuffle<Card>([
      recallSound(pick(J54, 1)[0]), recallLetter(pick(J54, 1)[0]), writeKana(pick(J54, 1)[0], 'free'),
      spell('mairimasu', 'audio'), spell('nimotsu', 'pic'), spell('sara', 'audio'),
      buildLine(pick(KENJOU, 1)[0], KENJOU, 'g:kenjou'), meaningOf(pick(OHUM, 1)[0], OHUM, 'g:ohumble'), buildLine(pick(OHUM, 1)[0], OHUM, 'g:ohumble'),
    ]),
    sayIt({ id: 's_ukagaimasu', cue: 'Last one: tell your teacher, humbly, that you will visit their home next week.', scene: 'visiting', text: true, item: 'g:kenjou' }),
  ];
}
function chapter89(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['jisho'], ['kasa'], 'naide2', NAIDE2, [
    practise(formQ('g:naide2', 'without form', 'たべます', 'たべないで', ['たべなくて', 'たべないて'])), formQ('g:naide2', 'without form', 'もちます', 'もたないで', ['もちないで', 'もたなくて'])],
    sayIt({ id: 's_jisho_tsukawanaide', cue: 'Your teacher asks how you read the story. Say you read it without a dictionary.', scene: 'dictionary', text: true, item: 'g:naide2' }));
  if (n === 1) return gStep([], [], 'kadouka', KADOUKA, [
    choose({ tag: 'read', item: 'g:kadouka', cols: 1, prompt: 'I don’t know WHETHER Kenji is coming: ケンジさんが くる ＿ わかりません', opts: [{ jp: 'か どうか', ok: true }, { jp: 'と' }, { jp: 'から' }], ok: 'Correct. Yes-no questions inside a sentence take か どうか.', no: 'For whether: …か どうか.' })],
    sayIt({ id: 's_nanji_hajimaru_ka', cue: 'Ask a friend if they know what time the film starts.', scene: 'cinema', text: true, item: 'g:kadouka' }));
  if (n === 2) return kanjiStep(J55, [...J52, ...J53, ...J54], ['waraimasu'], ['haraimasu', 'itai'], base);
  return [
    practise(about('r_taihen', 'read', 'What did Mika skip?', 'Breakfast', ['Her shower', 'Her train'])), about('r_taihen', 'read', 'What did she leave without?', 'An umbrella', ['Her phone', 'Her keys']),
    about('r_taihen', 'hear', 'What couldn’t she work out at the station?', 'Where she lost her wallet', ['Which train to take', 'What time it was']),
    dialogue('A bad morning.', [['Mika', 'f', 's_tabenaide_itta'], ['Kenji', 'm', 's_kasa_motanaide'], ['Mika', 'f', 's_doko_nakushita_ka'], ['Kenji', 'm', 's_oishii_kadouka']]),
    ...shuffle<Card>([
      recallSound(pick(J55, 1)[0]), recallLetter(pick([...J54, ...J55], 1)[0]), writeKana(pick(J55, 1)[0], 'free'),
      spell('jisho', 'pic'), spell('waraimasu', 'audio'),
      buildLine(pick(NAIDE2, 1)[0], NAIDE2, 'g:naide2'), meaningOf(pick(KADOUKA, 1)[0], KADOUKA, 'g:kadouka'), buildLine(pick(KADOUKA, 1)[0], KADOUKA, 'g:kadouka'),
    ]),
    sayIt({ id: 's_kuru_kadouka', cue: 'Last one: Aya asks if Kenji is coming. Say you don’t know whether he is.', scene: 'waiting', text: true, item: 'g:kadouka' }),
  ];
}
function chapter90(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['imi'], ['jisho'], 'toiu', TOIU, [
    choose({ tag: 'read', item: 'g:toiu', cols: 1, prompt: 'A shop called Sakura: 「さくら」＿ みせ', opts: [{ jp: 'という', ok: true }, { jp: 'の' }, { jp: 'で' }], ok: 'Correct. という names it.', no: 'To name something: 「さくら」という みせ.' })],
    sayIt({ id: 's_douiu_imi', cue: 'You see a word you don’t know. Ask what it means.', scene: 'meaning', text: true, item: 'g:toiu' }));
  if (n === 1) return gStep(['kutsu'], ['imi'], 'yasuinikui', YASUI, [
    practise(formQ('g:yasuinikui', 'easy-to form', 'よみます', 'よみやすい', ['よむやすい', 'よんでやすい'])), formQ('g:yasuinikui', 'hard-to form', 'あるきます', 'あるきにくい', ['あるくにくい', 'あるいてにくい'])],
    sayIt({ id: 's_arukinikui', cue: 'Your new shoes pinch. Say they are hard to walk in.', scene: 'shoes', text: true, item: 'g:yasuinikui' }));
  if (n === 2) return kanjiStep(J56, [...J53, ...J54, ...J55], ['saisho', 'tsuzukimasu', 'koe'], ['imi'], base);
  return [
    practise(about('r_hon', 'read', 'What is the book called?', 'The Moon', ['Spring', 'Sakura'])), about('r_hon', 'read', 'Which part was hard to follow?', 'The beginning', ['The ending', 'The middle']),
    about('r_hon', 'hear', 'What does Aya want to do?', 'Read the next part', ['Write a book', 'Give the book away']),
    dialogue('Book club.', [['Aya', 'f', 's_toiu_eiga'], ['Kenji', 'm', 's_tsukaiyasui'], ['Mika', 'f', 's_yomiyasui'], ['Kenji', 'm', 's_douiu_imi']]),
    ...shuffle<Card>([
      recallSound(pick(J56, 1)[0]), recallLetter(pick([...J55, ...J56], 1)[0]), writeKana(pick(J56, 1)[0], 'free'),
      spell('imi', 'audio'), spell('kutsu', 'pic'), spell('koe', 'audio'),
      buildLine(pick(TOIU, 1)[0], TOIU, 'g:toiu'), meaningOf(pick(YASUI, 1)[0], YASUI, 'g:yasuinikui'), buildLine(pick(YASUI, 1)[0], YASUI, 'g:yasuinikui'),
    ]),
    sayIt({ id: 's_toiu_mise', cue: 'Last one: ask a friend if they know a shop called Sakura.', scene: 'shopping', text: true, item: 'g:toiu' }),
  ];
}
function chapter91(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_denwa', 'read', 'Who is calling?', 'Kenji', ['The president', 'Aya'])), q('r_denwa', 'read', 'Where will Kenji go?', 'To the listener’s office', ['To the station', 'Home']),
    practise(q('r_taihen', 'read', 'Why did Mika rush?', 'She overslept', ['She was ill', 'The train was early'])), q('r_taihen', 'read', 'How was her day?', 'Terrible', ['Fun', 'Quiet']),
    practise(q('r_hon', 'read', 'What were the words like?', 'Simple', ['Old-fashioned', 'Hard'])), q('r_hon', 'read', 'Is the book easy to read?', 'Yes', ['No', 'Only the start']),
  ];
  if (n === 1) return [
    practise(q('r_denwa', 'hear', 'What time is the visit?', 'Two in the afternoon', ['Ten in the morning', 'Six in the evening'])), q('r_taihen', 'hear', 'Where was Mika when she noticed?', 'At the station', ['At school', 'At home']),
    practise(q('r_hon', 'hear', 'What did Aya read?', 'A book', ['A magazine', 'A letter'])), q('r_denwa', 'hear', 'What is Kenji bringing?', 'Photos', ['Tea', 'Shoes']),
    meaningOf(pick(KENJOU, 1)[0], KENJOU, 'g:kenjou'), meaningOf(pick(NAIDE2, 1)[0], NAIDE2, 'g:naide2'), meaningOf(pick(TOIU, 1)[0], TOIU, 'g:toiu'), meaningOf(pick(YASUI, 1)[0], YASUI, 'g:yasuinikui'),
  ];
  if (n === 2) return [
    dialogue('Polite to the end.', [['Kenji', 'm', 's_itashimasu'], ['Aya', 'f', 's_orimasu'], ['Kenji', 'm', 's_toiu_hito'], ['Mika', 'f', 's_wakarinikui']]),
    practise(buildLine('s_okaeshi_shimasu', OHUM, 'g:ohumble')), buildLine('s_nenaide', NAIDE2, 'g:naide2'), buildLine('s_doko_nakushita_ka', KADOUKA, 'g:kadouka'),
    sayIt({ id: 's_mairimasu', cue: 'Tell a client, humbly, that you will come to their office tomorrow.', scene: 'office', text: true, item: 'g:kenjou' }),
    sayIt({ id: 's_otetsudai_shimasu', cue: 'Your teacher is carrying a lot of books. Offer to help.', scene: 'carrying', text: true, item: 'g:ohumble' }),
    sayIt({ id: 's_tabenaide_itta', cue: 'Explain that you went to school without eating breakfast.', scene: 'school', text: true, item: 'g:naide2' }),
    sayIt({ id: 's_yomiyasui', cue: 'Recommend a book: say it is easy to read.', scene: 'book', text: true, item: 'g:yasuinikui' }),
  ];
  const J = [...J54, ...J55, ...J56];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W21, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KENJOU, 1)[0], KENJOU, 'g:kenjou'), meaningOf(pick(OHUM, 1)[0], OHUM, 'g:ohumble'), buildLine(pick(NAIDE2, 1)[0], NAIDE2, 'g:naide2'), meaningOf(pick(KADOUKA, 1)[0], KADOUKA, 'g:kadouka'),
      buildLine(pick(TOIU, 1)[0], TOIU, 'g:toiu'), meaningOf(pick(YASUI, 1)[0], YASUI, 'g:yasuinikui'),
    ]),
    sayIt({ id: 's_omise_shimasu', cue: 'Last one: offer, humbly, to show your guest the photos.', scene: 'photo', text: true, item: 'g:ohumble' }),
  ];
}

const UKEMI = ['s_saifu_nusumareta', 's_dorobou_hairareta', 's_ame_furareta', 's_shikarareta', 's_warawareta'], TEAARU = ['s_mado_aketearu', 's_hana_kazattearu', 's_namae_kaitearu', 's_biiru_kattearu'];
const AIDA = ['s_rusu_aidani', 's_neteiru_aidani', 's_nihon_iru_aidani', 's_matteiru_aidani'], ADJS = ['s_heya_kirei_ni', 's_oto_chiisaku', 's_kami_mijikaku', 's_shizuka_ni_shite'];
const TEHOSHII = ['s_kite_hoshii', 's_shinpai_shinaide_hoshii', 's_yakusoku_mamotte', 's_genki_natte_hoshii'], UKEMI2 = ['s_yomarete_iru', 's_tsukurareta', 's_hanasarete_iru', 's_shoutai_sareta'];
const J57 = [...'弟妹若'], J58 = [...'送重遅'], J59 = [...'初台風'], W22 = ['dorobou', 'nusumimasu', 'kazarimasu', 'otouto', 'imouto', 'rusu', 'oto', 'okurimasu', 'omoi', 'yakusoku', 'sekai', 'hajimete', 'taifuu'];
function chapter92(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['dorobou', 'nusumimasu'], ['saifu', 'waraimasu'], 'ukemi', UKEMI, [
    practise(formQ('g:ukemi', 'passive form', 'ぬすみます', 'ぬすまれます', ['ぬすめます', 'ぬすみられます'])), formQ('g:ukemi', 'passive form', 'わらいます', 'わらわれます', ['わらいれます', 'わらえます']),
    choose({ tag: 'read', item: 'g:ukemi', cols: 1, prompt: 'I got caught in the rain: あめ＿ ふられました', opts: [{ jp: 'に', ok: true }, { jp: 'を' }, { jp: 'で' }], ok: 'Correct. The doer of a passive takes に.', no: 'The doer takes に: あめに ふられました.' })],
    sayIt({ id: 's_saifu_nusumareta', cue: 'At the police box. Say your wallet was stolen.', scene: 'stealing', text: true, item: 'g:ukemi' }));
  if (n === 1) return gStep(['kazarimasu'], ['dorobou'], 'teaaru', TEAARU, [
    practise(choose({ tag: 'read', item: 'g:teaaru', cols: 1, prompt: 'Someone opened the window on purpose: まどが あけて ＿', opts: [{ jp: 'あります', ok: true }, { jp: 'います' }, { jp: 'しまいます' }], ok: 'Correct. てあります: done on purpose, now ready.', no: 'Done on purpose and left that way: あけて あります.' })),
    choose({ tag: 'read', item: 'g:teaaru', cols: 1, prompt: 'Flowers have been put out: はな＿ かざって あります', opts: [{ jp: 'が', ok: true }, { jp: 'を' }, { jp: 'に' }], ok: 'Correct. With てある the thing takes が.', no: 'With てある the thing takes が: はなが かざって あります.' })],
    sayIt({ id: 's_biiru_kattearu', cue: 'Guests are coming. Tell your friend the beer has already been bought.', scene: 'party', text: true, item: 'g:teaaru' }));
  if (n === 2) return kanjiStep(J57, [...J54, ...J55, ...J56], ['otouto', 'imouto'], ['wakai'], base);
  return [
    practise(about('r_dorobou', 'read', 'When did it happen?', 'While Kenji was out', ['While he was asleep', 'While he was at work late at night'])), about('r_dorobou', 'read', 'What was stolen?', 'A watch and money', ['A bag and a phone', 'A camera']),
    about('r_dorobou', 'hear', 'What did the police officer say?', 'Lock your door', ['Close the window', 'Call again tomorrow']),
    dialogue('After the burglary.', [['Kenji', 'm', 's_dorobou_hairareta'], ['Aya', 'f', 's_rusu_aidani'], ['Kenji', 'm', 's_saifu_nusumareta'], ['Aya', 'f', 's_namae_kaitearu']]),
    ...shuffle<Card>([
      recallSound(pick(J57, 1)[0]), recallLetter(pick(J57, 1)[0]), writeKana(pick(J57, 1)[0], 'free'),
      spell('dorobou', 'pic'), spell('nusumimasu', 'audio'), spell('imouto', 'audio'),
      buildLine(pick(UKEMI, 1)[0], UKEMI, 'g:ukemi'), meaningOf(pick(TEAARU, 1)[0], TEAARU, 'g:teaaru'), buildLine(pick(TEAARU, 1)[0], TEAARU, 'g:teaaru'),
    ]),
    sayIt({ id: 's_ame_furareta', cue: 'Last one: you arrive soaking wet. Say you got caught in the rain.', scene: 'rain', text: true, item: 'g:ukemi' }),
  ];
}
function chapter93(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['rusu'], ['dorobou'], 'aidani', AIDA, [
    practise(choose({ tag: 'read', item: 'g:aidani', cols: 1, prompt: 'While I was out: るす＿ あいだに', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'に' }], ok: 'Correct. A noun takes の before あいだに.', no: 'A noun takes の: るすの あいだに.' })),
    choose({ tag: 'read', item: 'g:aidani', cols: 1, prompt: 'It snowed while I was asleep: ねて いる ＿ ゆきが ふりました', opts: [{ jp: 'あいだに', ok: true }, { jp: 'まえに' }, { jp: 'あとで' }], ok: 'Correct. あいだに: during that time.', no: 'During that time: あいだに.' })],
    sayIt({ id: 's_matteiru_aidani', cue: 'Your friend apologises for being late. Say you read a book while you waited.', scene: 'waiting', text: true, item: 'g:aidani' }));
  if (n === 1) return gStep(['oto'], ['rusu'], 'adjsuru', ADJS, [
    practise(formQ('g:adjsuru', 'make-it form', 'ちいさい', 'ちいさく します', ['ちいさいに します', 'ちいさに します'])), formQ('g:adjsuru', 'make-it form', 'しずか', 'しずかに します', ['しずかく します', 'しずかな します'])],
    sayIt({ id: 's_oto_chiisaku', cue: 'The neighbour’s music is too loud. Ask them to turn it down.', scene: 'sound', text: true, item: 'g:adjsuru' }));
  if (n === 2) return kanjiStep(J58, [...J55, ...J56, ...J57], ['okurimasu', 'omoi'], ['osoi'], base);
  return [
    practise(about('r_imouto', 'read', 'Who is the letter to?', 'His little sister', ['His mother', 'His little brother'])), about('r_imouto', 'read', 'What is the parcel like?', 'A bit heavy', ['Very small', 'Broken']),
    about('r_imouto', 'hear', 'When will he come home?', 'During the summer holidays', ['Next week', 'At New Year']),
    dialogue('Back home.', [['Mika', 'f', 's_neteiru_aidani'], ['Kenji', 'm', 's_heya_kirei_ni'], ['Mika', 'f', 's_kami_mijikaku'], ['Kenji', 'm', 's_shizuka_ni_shite']]),
    ...shuffle<Card>([
      recallSound(pick(J58, 1)[0]), recallLetter(pick([...J57, ...J58], 1)[0]), writeKana(pick(J58, 1)[0], 'free'),
      spell('rusu', 'audio'), spell('oto', 'pic'), spell('omoi', 'audio'),
      buildLine(pick(AIDA, 1)[0], AIDA, 'g:aidani'), meaningOf(pick(ADJS, 1)[0], ADJS, 'g:adjsuru'), buildLine(pick(ADJS, 1)[0], ADJS, 'g:adjsuru'),
    ]),
    sayIt({ id: 's_nihon_iru_aidani', cue: 'Last one: say you want to climb Mt Fuji while you are in Japan.', scene: 'fuji', text: true, item: 'g:aidani' }),
  ];
}
function chapter94(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['yakusoku'], ['okurimasu'], 'tehoshii', TEHOSHII, [
    practise(formQ('g:tehoshii', 'want-you-to form', 'きます', 'きて ほしい', ['きたい', 'くる ほしい'])), formQ('g:tehoshii', 'want-you-not-to form', 'しんぱいします', 'しんぱいしないで ほしい', ['しんぱいしたくない', 'しんぱいしなくて ほしい']),
    choose({ tag: 'read', item: 'g:tehoshii', cols: 1, prompt: 'Which says “I want YOU to come”?', opts: [{ jp: 'きて ほしいです', ok: true }, { jp: 'きたいです' }], ok: 'Correct. たい is your own wish; てほしい is what you want from others.', no: 'きたい is “I want to come”. For someone else: きて ほしい.' })],
    sayIt({ id: 's_yakusoku_mamotte', cue: 'Your friend broke a promise again. Say you want them to keep their promises.', scene: 'handshake', text: true, item: 'g:tehoshii' }));
  if (n === 1) return gStep(['sekai'], ['yakusoku'], 'ukemi2', UKEMI2, [
    practise(formQ('g:ukemi2', 'passive form', 'はなします', 'はなされます', ['はなせます', 'はなしられます'])), formQ('g:ukemi2', 'passive form', 'つくります', 'つくられます', ['つくれます', 'つくりられます'])],
    sayIt({ id: 's_hanasarete_iru', cue: 'A friend asks where English is used. Say it is spoken in many countries.', scene: 'globe', text: true, item: 'g:ukemi2' }));
  if (n === 2) return kanjiStep(J59, [...J56, ...J57, ...J58], ['hajimete', 'taifuu'], ['kaze'], base);
  return [
    practise(about('r_taifuu', 'read', 'What did Aya see for the first time?', 'A typhoon', ['Snow', 'Mt Fuji'])), about('r_taifuu', 'read', 'Why couldn’t she go out?', 'The wind was too strong', ['It was too hot', 'The door was broken']),
    about('r_taifuu', 'hear', 'Why was she fine?', 'She had bought food in advance', ['Her brother came', 'The storm passed quickly']),
    dialogue('Storm warning.', [['Aya', 'f', 's_kite_hoshii'], ['Kenji', 'm', 's_shinpai_shinaide_hoshii'], ['Aya', 'f', 's_genki_natte_hoshii'], ['Kenji', 'm', 's_tsukurareta']]),
    ...shuffle<Card>([
      recallSound(pick(J59, 1)[0]), recallLetter(pick([...J58, ...J59], 1)[0]), writeKana(pick(J59, 1)[0], 'free'),
      spell('yakusoku', 'audio'), spell('sekai', 'pic'), spell('taifuu', 'audio'),
      buildLine(pick(TEHOSHII, 1)[0], TEHOSHII, 'g:tehoshii'), meaningOf(pick(UKEMI2, 1)[0], UKEMI2, 'g:ukemi2'), buildLine(pick(UKEMI2, 1)[0], UKEMI2, 'g:ukemi2'),
    ]),
    sayIt({ id: 's_shoutai_sareta', cue: 'Last one: tell a friend you were invited to a party.', scene: 'party', text: true, item: 'g:ukemi2' }),
  ];
}
function chapter95(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_dorobou', 'read', 'How did the burglar get in?', 'Through the window', ['Through the door', 'Nobody knows'])), q('r_dorobou', 'read', 'How did Kenji feel?', 'Scared', ['Angry', 'Fine']),
    practise(q('r_imouto', 'read', 'Who wrote the letter?', 'Her big brother', ['Her mother', 'Her friend'])), q('r_imouto', 'read', 'What should the sister tell Mum?', 'Not to worry', ['To call him', 'To send money']),
    practise(q('r_taifuu', 'read', 'What did the TV tell people to do?', 'Keep windows shut', ['Go outside', 'Buy water'])), q('r_taifuu', 'read', 'Was it Aya’s first typhoon?', 'Yes', ['No', 'Her second']),
  ];
  if (n === 1) return [
    practise(q('r_dorobou', 'hear', 'What was open?', 'The window', ['The door', 'The safe'])), q('r_imouto', 'hear', 'What has he sent?', 'A parcel', ['A letter only', 'Money']),
    practise(q('r_taifuu', 'hear', 'What was the wind like?', 'Very strong', ['Cold', 'Gentle'])), q('r_dorobou', 'hear', 'Who said “lock your door”?', 'The police officer', ['Kenji’s mother', 'A neighbour']),
    meaningOf(pick(UKEMI, 1)[0], UKEMI, 'g:ukemi'), meaningOf(pick(AIDA, 1)[0], AIDA, 'g:aidani'), meaningOf(pick(TEHOSHII, 1)[0], TEHOSHII, 'g:tehoshii'), meaningOf(pick(UKEMI2, 1)[0], UKEMI2, 'g:ukemi2'),
  ];
  if (n === 2) return [
    dialogue('The whole story.', [['Mika', 'f', 's_warawareta'], ['Kenji', 'm', 's_shikarareta'], ['Aya', 'f', 's_hana_kazattearu'], ['Kenji', 'm', 's_yomarete_iru']]),
    practise(buildLine('s_mado_aketearu', TEAARU, 'g:teaaru')), buildLine('s_oto_chiisaku', ADJS, 'g:adjsuru'), buildLine('s_kite_hoshii', TEHOSHII, 'g:tehoshii'),
    sayIt({ id: 's_dorobou_hairareta', cue: 'Tell a neighbour your flat was burgled.', scene: 'thief', text: true, item: 'g:ukemi' }),
    sayIt({ id: 's_namae_kaitearu', cue: 'Someone asks whose umbrella it is. Say there is a name written on it.', scene: 'umbrella', text: true, item: 'g:teaaru' }),
    sayIt({ id: 's_rusu_aidani', cue: 'Explain that a burglar got in while you were out.', scene: 'away', text: true, item: 'g:aidani' }),
    sayIt({ id: 's_genki_natte_hoshii', cue: 'Your friend is ill. Say you want them to get well soon.', scene: 'sickbed', text: true, item: 'g:tehoshii' }),
  ];
  const J = [...J57, ...J58, ...J59];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W22, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(UKEMI, 1)[0], UKEMI, 'g:ukemi'), meaningOf(pick(TEAARU, 1)[0], TEAARU, 'g:teaaru'), buildLine(pick(AIDA, 1)[0], AIDA, 'g:aidani'), meaningOf(pick(ADJS, 1)[0], ADJS, 'g:adjsuru'),
      buildLine(pick(TEHOSHII, 1)[0], TEHOSHII, 'g:tehoshii'), meaningOf(pick(UKEMI2, 1)[0], UKEMI2, 'g:ukemi2'),
    ]),
    sayIt({ id: 's_heya_kirei_ni', cue: 'Last one: your mother asks what you did today. Say you tidied your room.', scene: 'cleaning', text: true, item: 'g:adjsuru' }),
  ];
}

const SHIEKI = ['s_kodomo_yasai_tabesaseru', 's_musuko_souji_saseta', 's_musume_piano_narawaseru', 's_tomodachi_matasete', 's_otouto_nakaseta'], SASETE = ['s_yasumasete_kudasai', 's_yarasete_kudasai', 's_oya_ryuugaku', 's_sewa_sasete'];
const NASAI = ['s_hayaku_nenasai', 's_benkyou_shinasai', 's_yasai_tabenasai', 's_kotae_kakinasai'], BA = ['s_benkyou_sureba', 's_yasumeba_naoru', 's_hayaku_dereba', 's_takakunakereba'];
const NONI = ['s_benkyou_shita_noni', 's_yakusoku_shita_noni', 's_ame_na_noni', 's_tsukareteiru_noni'], YOUNA = ['s_haha_no_youna', 's_yume_no_you', 's_ninjin_no_youna', 's_nihonjin_no_youni'];
const J60 = [...'怒泣嫌'], J61 = [...'運守拾'], J62 = [...'野菜由'], W23 = ['musuko', 'musume', 'oya', 'sewa', 'okorimasu', 'nakimasu', 'kibishii', 'gaman', 'hakobimasu', 'mamorimasu', 'hiroimasu', 'hidoi', 'ninjin', 'piiman', 'jiyuu'];
function chapter96(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['musuko', 'musume', 'oya'], ['otouto', 'imouto'], 'shieki', SHIEKI, [
    practise(formQ('g:shieki', 'causative form', 'たべます', 'たべさせます', ['たべられます', 'たべさます'])), formQ('g:shieki', 'causative form', 'ならいます', 'ならわせます', ['ならいさせます', 'ならせます']),
    choose({ tag: 'read', item: 'g:shieki', cols: 1, prompt: 'Which means “I made my son clean”?', opts: [{ jp: 'むすこに そうじを させました', ok: true }, { jp: 'むすこに そうじを されました' }], ok: 'Correct. させる: make or let. される is the passive.', no: 'させました is make or let. されました is the passive: done to me.' })],
    sayIt({ id: 's_kodomo_yasai_tabesaseru', cue: 'A friend asks how you get your kids to eat well. Say you make them eat vegetables.', scene: 'son', text: true, item: 'g:shieki' }));
  if (n === 1) return gStep(['sewa'], ['musuko'], 'shieki2', SASETE, [
    practise(formQ('g:shieki2', 'let-me form', 'やすみます', 'やすませて ください', ['やすまれて ください', 'やすんで させて ください'])), formQ('g:shieki2', 'let-me form', 'やります', 'やらせて ください', ['やって させて ください', 'やられて ください'])],
    sayIt({ id: 's_yasumasete_kudasai', cue: 'You feel ill. Ask your boss to let you take today off.', scene: 'office', text: true, item: 'g:shieki2' }));
  if (n === 2) return kanjiStep(J60, [...J57, ...J58, ...J59], ['okorimasu', 'nakimasu'], ['kirai'], base);
  return [
    practise(about('r_kosodate', 'read', 'What does the son hate?', 'Vegetables', ['Fish', 'The piano'])), about('r_kosodate', 'read', 'What does the mother do every day?', 'Makes him eat them', ['Lets him skip them', 'Cooks meat instead']),
    about('r_kosodate', 'hear', 'What does the daughter do?', 'Takes piano lessons', ['Plays football', 'Looks after the dog']),
    dialogue('Family dinner.', [['Aya', 'f', 's_musuko_souji_saseta'], ['Kenji', 'm', 's_sewa_sasete'], ['Aya', 'f', 's_yarasete_kudasai'], ['Kenji', 'm', 's_otouto_nakaseta']]),
    ...shuffle<Card>([
      recallSound(pick(J60, 1)[0]), recallLetter(pick(J60, 1)[0]), writeKana(pick(J60, 1)[0], 'free'),
      spell('musuko', 'pic'), spell('musume', 'audio'), spell('nakimasu', 'audio'),
      buildLine(pick(SHIEKI, 1)[0], SHIEKI, 'g:shieki'), meaningOf(pick(SASETE, 1)[0], SASETE, 'g:shieki2'), buildLine(pick(SASETE, 1)[0], SASETE, 'g:shieki2'),
    ]),
    sayIt({ id: 's_tomodachi_matasete', cue: 'Last one: you arrive late. Say you are sorry you kept your friend waiting.', scene: 'waiting', text: true, item: 'g:shieki' }),
  ];
}
function chapter97(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kibishii'], ['oya'], 'nasai', NASAI, [
    practise(formQ('g:nasai', 'order form', 'ねます', 'ねなさい', ['ねるなさい', 'ねてなさい'])), formQ('g:nasai', 'order form', 'かきます', 'かきなさい', ['かくなさい', 'かいてなさい']),
    choose({ tag: 'read', item: 'g:nasai', cols: 1, prompt: 'Who could say はやく ねなさい to you?', opts: [{ jp: 'Your mother', ok: true }, { jp: 'Your boss’s client' }, { jp: 'A shop assistant' }], ok: 'Correct. なさい comes from parents and teachers.', no: 'なさい is a firm order from above: parents, teachers, test papers.' })],
    sayIt({ id: 's_yasai_tabenasai', cue: 'You are the parent now. Tell your child to eat their vegetables too.', scene: 'dining', text: true, item: 'g:nasai' }));
  if (n === 1) return gStep(['gaman'], ['kibishii'], 'ba', BA, [
    practise(formQ('g:ba', 'if form', 'やすみます', 'やすめば', ['やすみば', 'やすんだら ば'])), formQ('g:ba', 'if form', 'でます', 'でれば', ['でば', 'でるば']),
    formQ('g:ba', 'if-not form', 'たかい', 'たかくなければ', ['たかいなければ', 'たかければ'])],
    sayIt({ id: 's_hayaku_dereba', cue: 'Your friend worries about missing the train. Say if you leave early, you will make it.', scene: 'platform', text: true, item: 'g:ba' }));
  if (n === 2) return kanjiStep(J61, [...J58, ...J59, ...J60], ['hakobimasu', 'mamorimasu', 'hiroimasu'], ['yakusoku'], base);
  return [
    practise(about('r_oya', 'read', 'What were Kenji’s parents like?', 'Strict', ['Easy-going', 'Always busy'])), about('r_oya', 'read', 'What was he told every night?', 'Go to bed now', ['Study properly', 'Eat your vegetables']),
    about('r_oya', 'hear', 'What did his parents let him do?', 'Study abroad', ['Keep a dog', 'Quit school']),
    dialogue('Brotherly advice.', [['Kenji', 'm', 's_benkyou_shinasai'], ['Mika', 'f', 's_benkyou_sureba'], ['Kenji', 'm', 's_yasumeba_naoru'], ['Mika', 'f', 's_kotae_kakinasai']]),
    ...shuffle<Card>([
      recallSound(pick(J61, 1)[0]), recallLetter(pick([...J60, ...J61], 1)[0]), writeKana(pick(J61, 1)[0], 'free'),
      spell('kibishii', 'audio'), spell('gaman', 'pic'), spell('hiroimasu', 'audio'),
      buildLine(pick(NASAI, 1)[0], NASAI, 'g:nasai'), meaningOf(pick(BA, 1)[0], BA, 'g:ba'), buildLine(pick(BA, 1)[0], BA, 'g:ba'),
    ]),
    sayIt({ id: 's_benkyou_sureba', cue: 'Last one: a classmate says grammar is impossible. Tell them if they study, they will understand.', scene: 'study', text: true, item: 'g:ba' }),
  ];
}
function chapter98(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hidoi'], ['gaman'], 'noni', NONI, [
    practise(choose({ tag: 'read', item: 'g:noni', cols: 1, prompt: 'Even though it was raining: あめ＿ のに', opts: [{ jp: 'な', ok: true }, { jp: 'だ' }, { jp: 'の' }], ok: 'Correct. Nouns and な-adjectives take な before のに.', no: 'Nouns take な: あめなのに.' })),
    choose({ tag: 'read', item: 'g:noni', cols: 1, prompt: 'Which sounds disappointed?', opts: [{ jp: 'べんきょうしたのに おちました', ok: true }, { jp: 'べんきょうしたから うかりました' }], ok: 'Correct. のに: it should have worked, but it didn’t.', no: 'のに carries the disappointment: I studied, and still failed.' })],
    sayIt({ id: 's_tsukareteiru_noni', cue: 'It is 3 a.m. Complain that you can’t sleep even though you are tired.', scene: 'bed', text: true, item: 'g:noni' }));
  if (n === 1) return gStep(['ninjin', 'piiman'], ['hidoi'], 'noyouna', YOUNA, [
    practise(choose({ tag: 'read', item: 'g:noyouna', cols: 1, prompt: 'I want to speak LIKE a Japanese person: にほんじんの ＿ はなしたいです', opts: [{ jp: 'ように', ok: true }, { jp: 'ような' }, { jp: 'みたい' }], ok: 'Correct. Before a verb: のように.', no: 'Before a verb it is のように. Before a noun, のような.' })),
    choose({ tag: 'read', item: 'g:noyouna', cols: 1, prompt: 'Someone like my mother: ははの ＿ ひと', opts: [{ jp: 'ような', ok: true }, { jp: 'ように' }, { jp: 'ようで' }], ok: 'Correct. Before a noun: のような.', no: 'Before a noun it is のような.' })],
    sayIt({ id: 's_ninjin_no_youna', cue: 'Your host asks what you can’t eat. Say you hate vegetables like carrots and green peppers.', scene: 'carrot', text: true, item: 'g:noyouna' }));
  if (n === 2) return kanjiStep(J62, [...J59, ...J60, ...J61], ['jiyuu'], ['yasai'], base);
  return [
    practise(about('r_shiken', 'read', 'What happened to Mika?', 'She failed the exam', ['She passed easily', 'She missed the exam'])), about('r_shiken', 'read', 'What did the teacher say?', 'Practise more and you’ll be fine', ['Give up', 'Change schools']),
    about('r_shiken', 'hear', 'What will Mika do now?', 'Grit her teeth and keep going', ['Take a break', 'Study another language']),
    dialogue('At the café.', [['Mika', 'f', 's_benkyou_shita_noni'], ['Aya', 'f', 's_haha_no_youna'], ['Kenji', 'm', 's_yakusoku_shita_noni'], ['Mika', 'f', 's_yume_no_you']]),
    ...shuffle<Card>([
      recallSound(pick(J62, 1)[0]), recallLetter(pick([...J61, ...J62], 1)[0]), writeKana(pick(J62, 1)[0], 'free'),
      spell('hidoi', 'audio'), spell('ninjin', 'pic'), spell('jiyuu', 'audio'),
      buildLine(pick(NONI, 1)[0], NONI, 'g:noni'), meaningOf(pick(YOUNA, 1)[0], YOUNA, 'g:noyouna'), buildLine(pick(YOUNA, 1)[0], YOUNA, 'g:noyouna'),
    ]),
    sayIt({ id: 's_nihonjin_no_youni', cue: 'Last one: say your goal is to speak like a Japanese person.', scene: 'japan', text: true, item: 'g:noyouna' }),
  ];
}
function chapter99(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kosodate', 'read', 'Why does the mother insist?', 'Vegetables are good for him', ['The doctor said so', 'They are cheap'])), q('r_kosodate', 'read', 'Why does the daughter take lessons?', 'She likes the piano', ['Her mother made her', 'Her friend does']),
    practise(q('r_oya', 'read', 'How does Kenji feel now?', 'Grateful', ['Still angry', 'Lonely'])), q('r_oya', 'read', 'When did he study abroad?', 'At university', ['At high school', 'After work']),
    practise(q('r_shiken', 'read', 'Did Mika study hard?', 'Yes, as hard as she could', ['No, not at all', 'Only the night before'])), q('r_shiken', 'read', 'Did she cry?', 'Yes', ['No', 'She laughed']),
  ];
  if (n === 1) return [
    practise(q('r_kosodate', 'hear', 'Which vegetable does the son refuse?', 'Green peppers', ['Carrots only', 'Potatoes'])), q('r_oya', 'hear', 'Who was strict?', 'His parents', ['His teacher', 'His brother']),
    practise(q('r_shiken', 'hear', 'Who gave advice?', 'Her teacher', ['Her mother', 'Kenji'])), q('r_oya', 'hear', 'What does Kenji want to say now?', 'Thank you', ['Sorry', 'Goodbye']),
    meaningOf(pick(SHIEKI, 1)[0], SHIEKI, 'g:shieki'), meaningOf(pick(NASAI, 1)[0], NASAI, 'g:nasai'), meaningOf(pick(NONI, 1)[0], NONI, 'g:noni'), meaningOf(pick(YOUNA, 1)[0], YOUNA, 'g:noyouna'),
  ];
  if (n === 2) return [
    dialogue('Old stories.', [['Kenji', 'm', 's_oya_ryuugaku'], ['Aya', 'f', 's_musume_piano_narawaseru'], ['Kenji', 'm', 's_takakunakereba'], ['Mika', 'f', 's_ame_na_noni']]),
    practise(buildLine('s_yasumasete_kudasai', SASETE, 'g:shieki2')), buildLine('s_hayaku_nenasai', NASAI, 'g:nasai'), buildLine('s_yasumeba_naoru', BA, 'g:ba'),
    sayIt({ id: 's_musuko_souji_saseta', cue: 'Tell a friend you made your son clean his room.', scene: 'cleaning', text: true, item: 'g:shieki' }),
    sayIt({ id: 's_sewa_sasete', cue: 'Your neighbour is going away. Offer: please let me look after the dog.', scene: 'dog', text: true, item: 'g:shieki2' }),
    sayIt({ id: 's_yakusoku_shita_noni', cue: 'Complain that your friend promised, and yet didn’t come.', scene: 'waiting', text: true, item: 'g:noni' }),
    sayIt({ id: 's_yume_no_you', cue: 'You have just arrived in Kyoto. Say it is like a dream.', scene: 'kyoto', text: true, item: 'g:noyouna' }),
  ];
  const J = [...J60, ...J61, ...J62];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W23, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SHIEKI, 1)[0], SHIEKI, 'g:shieki'), meaningOf(pick(SASETE, 1)[0], SASETE, 'g:shieki2'), buildLine(pick(NASAI, 1)[0], NASAI, 'g:nasai'), meaningOf(pick(BA, 1)[0], BA, 'g:ba'),
      buildLine(pick(NONI, 1)[0], NONI, 'g:noni'), meaningOf(pick(YOUNA, 1)[0], YOUNA, 'g:noyouna'),
    ]),
    sayIt({ id: 's_kodomo_yasai_tabesaseru', cue: 'Last one: say you make your children eat vegetables.', scene: 'dining', text: true, item: 'g:shieki' }),
  ];
}

const SASERARE = ['s_hashirasareta', 's_matasareta', 's_nomasareta', 's_souji_saserareta', 's_utawasareta'], TEMO2 = ['s_ame_futtemo', 's_makete_mo', 's_takakutemo', 's_hima_demo'];
const KIMETA = ['s_ryuugaku_kotonishita', 's_tabako_yameru', 's_kaisha_yasumu', 's_kau_kotonishita'], KIMETE = ['s_mainichi_aruku', 's_chokin_shiteiru', 's_yoru_niku_tabenai', 's_jibun_de_tsukuru'];
const MADE = ['s_kuru_made', 's_wakaru_made', 's_saigo_made', 's_shinu_made'], KATA2 = ['s_tsukaikata_oshiete', 's_yomikata_wakaranai', 's_tsukurikata', 's_ikikata'];
const J63 = [...'負勝悲'], J64 = [...'別決方'], J65 = [...'信辞貯'], W24 = ['shiai', 'makemasu', 'kachimasu', 'kanashii', 'kimemasu', 'jibun', 'chokin', 'wakaremasu', 'tsukaikata', 'shinjimasu', 'uso', 'yamemasu', 'tsuzukemasu'];
function chapter100(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shiai', 'makemasu'], ['musuko', 'kibishii'], 'shiekiukemi', SASERARE, [
    practise(formQ('g:shiekiukemi', 'made-to form', 'たべます', 'たべさせられます', ['たべられさせます', 'たべさされます'])), formQ('g:shiekiukemi', 'made-to form (short)', 'まちます', 'またされます', ['まちされます', 'まされます']),
    choose({ tag: 'read', item: 'g:shiekiukemi', cols: 1, prompt: 'Which means “I was MADE to sing”?', opts: [{ jp: 'うたわされました', ok: true }, { jp: 'うたわせました' }, { jp: 'うたわれました' }], ok: 'Correct. させられる / される: made to, against your will.', no: 'うたわせました is I made someone sing; うたわれました is it was sung. Made to: うたわされました.' })],
    sayIt({ id: 's_matasareta', cue: 'Your friend finally arrives. Complain that you were kept waiting for an hour.', scene: 'waiting', text: true, item: 'g:shiekiukemi' }));
  if (n === 1) return gStep(['kachimasu'], ['makemasu'], 'temo2', TEMO2, [
    practise(formQ('g:temo2', 'even-if form', 'ふります', 'ふっても', ['ふりても', 'ふるでも'])), formQ('g:temo2', 'even-if form', 'たかい', 'たかくても', ['たかいても', 'たかでも']),
    choose({ tag: 'read', item: 'g:temo2', cols: 1, prompt: 'Even if I’m free: ひま＿', opts: [{ jp: 'でも', ok: true }, { jp: 'ても' }, { jp: 'くても' }], ok: 'Correct. Nouns and な-adjectives take でも.', no: 'Nouns and な-adjectives take でも: ひまでも.' })],
    sayIt({ id: 's_ame_futtemo', cue: 'Your friend asks if the picnic is off because of the forecast. Say you’ll go even if it rains.', scene: 'picnic', text: true, item: 'g:temo2' }));
  if (n === 2) return kanjiStep(J63, [...J60, ...J61, ...J62], ['kanashii'], ['makemasu', 'kachimasu'], base);
  return [
    practise(about('r_shiai', 'read', 'What happened yesterday?', 'A tennis match', ['A football game', 'An exam'])), about('r_shiai', 'read', 'Did Mika win?', 'Yes', ['No', 'It was a draw']),
    about('r_shiai', 'hear', 'What was she made to do every morning?', 'Run at six', ['Clean the courts', 'Swim']),
    dialogue('After practice.', [['Mika', 'f', 's_hashirasareta'], ['Kenji', 'm', 's_nomasareta'], ['Mika', 'f', 's_makete_mo'], ['Kenji', 'm', 's_hima_demo']]),
    ...shuffle<Card>([
      recallSound(pick(J63, 1)[0]), recallLetter(pick(J63, 1)[0]), writeKana(pick(J63, 1)[0], 'free'),
      spell('shiai', 'pic'), spell('kachimasu', 'audio'), spell('kanashii', 'audio'),
      buildLine(pick(SASERARE, 1)[0], SASERARE, 'g:shiekiukemi'), meaningOf(pick(TEMO2, 1)[0], TEMO2, 'g:temo2'), buildLine(pick(TEMO2, 1)[0], TEMO2, 'g:temo2'),
    ]),
    sayIt({ id: 's_utawasareta', cue: 'Last one: tell a friend you were made to sing at karaoke.', scene: 'karaoke', text: true, item: 'g:shiekiukemi' }),
  ];
}
function chapter101(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kimemasu'], ['kanashii'], 'kotonisuru', KIMETA, [
    practise(choose({ tag: 'read', item: 'g:kotonisuru', cols: 1, prompt: 'I’ve decided to study abroad: りゅうがくする ＿ しました', opts: [{ jp: 'ことに', ok: true }, { jp: 'ように' }, { jp: 'ことが' }], ok: 'Correct. ことに しました: my decision.', no: 'A decision: ことに しました.' })),
    choose({ tag: 'read', item: 'g:kotonisuru', cols: 1, prompt: 'I’ve decided NOT to go: いかない ＿', opts: [{ jp: 'ことに しました', ok: true }, { jp: 'ことに なりました' }], ok: 'Correct. You decided, so しました.', no: 'ことに なりました means it was decided for you. Your own choice: ことに しました.' })],
    sayIt({ id: 's_ryuugaku_kotonishita', cue: 'Tell your teacher your big news: you have decided to study abroad.', scene: 'plane', text: true, item: 'g:kotonisuru' }));
  if (n === 1) return gStep(['jibun', 'chokin'], ['kimemasu'], 'kotonishiteiru', KIMETE, [
    practise(choose({ tag: 'read', item: 'g:kotonishiteiru', cols: 1, prompt: 'Which is a rule you keep for yourself?', opts: [{ jp: 'まいにち あるく ことに して います', ok: true }, { jp: 'まいにち あるく ことに しました' }], ok: 'Correct. ことに して います: a habit you chose.', no: 'ことに しました is one decision. A habit you keep: ことに して います.' })),
    formQ('g:kotonishiteiru', 'make-a-point form', 'あるきます', 'あるく ことに して います', ['あるき ことに して います', 'あるいて ことに して います'])],
    sayIt({ id: 's_jibun_de_tsukuru', cue: 'A colleague admires your lunch. Say you make a point of making it yourself.', scene: 'cooking', text: true, item: 'g:kotonishiteiru' }));
  if (n === 2) return kanjiStep(J64, [...J61, ...J62, ...J63], ['wakaremasu', 'tsukaikata'], ['kimemasu'], base);
  return [
    practise(about('r_kimeta', 'read', 'What has Kenji decided?', 'To study abroad next year', ['To change jobs', 'To get married'])), about('r_kimeta', 'read', 'What does he do every month?', 'Saves money', ['Visits his parents', 'Takes a test']),
    about('r_kimeta', 'hear', 'What is sad for him?', 'Leaving his friends', ['Quitting tennis', 'Spending money']),
    dialogue('Big news.', [['Kenji', 'm', 's_ryuugaku_kotonishita'], ['Mika', 'f', 's_kaisha_yasumu'], ['Kenji', 'm', 's_chokin_shiteiru'], ['Aya', 'f', 's_mainichi_aruku']]),
    ...shuffle<Card>([
      recallSound(pick(J64, 1)[0]), recallLetter(pick([...J63, ...J64], 1)[0]), writeKana(pick(J64, 1)[0], 'free'),
      spell('kimemasu', 'audio'), spell('chokin', 'pic'), spell('wakaremasu', 'audio'),
      buildLine(pick(KIMETA, 1)[0], KIMETA, 'g:kotonisuru'), meaningOf(pick(KIMETE, 1)[0], KIMETE, 'g:kotonishiteiru'), buildLine(pick(KIMETE, 1)[0], KIMETE, 'g:kotonishiteiru'),
    ]),
    sayIt({ id: 's_tabako_yameru', cue: 'Last one: tell your doctor you have decided to quit smoking.', scene: 'doctor', text: true, item: 'g:kotonisuru' }),
  ];
}
function chapter102(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shinjimasu', 'uso'], ['jibun'], 'made', MADE, [
    practise(formQ('g:made', 'until form', 'きます', 'くるまで', ['きてまで', 'きますまで'])), formQ('g:made', 'until form', 'わかります', 'わかるまで', ['わかってまで', 'わかりまで']),
    choose({ tag: 'read', item: 'g:made', cols: 1, prompt: 'I’ll be home BY five: ごじ＿ かえります', opts: [{ jp: 'までに', ok: true }, { jp: 'まで' }], ok: 'Correct. までに is by a deadline; まで is until.', no: 'By a deadline: までに. まで means until.' })],
    sayIt({ id: 's_kuru_made', cue: 'Your friend is late. Say you will wait until he comes.', scene: 'waiting', text: true, item: 'g:made' }));
  if (n === 1) return gStep(['yamemasu'], ['uso'], 'kata2', KATA2, [
    practise(formQ('g:kata2', 'how-to form', 'つかいます', 'つかいかた', ['つかうかた', 'つかってかた'])), formQ('g:kata2', 'how-to form', 'よみます', 'よみかた', ['よむかた', 'よんでかた']),
    choose({ tag: 'read', item: 'g:kata2', cols: 1, prompt: 'How to use this machine: この きかい＿ つかいかた', opts: [{ jp: 'の', ok: true }, { jp: 'を' }, { jp: 'が' }], ok: 'Correct. かた makes a noun, so the object takes の.', no: 'つかいかた is a noun, so the object takes の: きかいの つかいかた.' })],
    sayIt({ id: 's_tsukaikata_oshiete', cue: 'First day at work. Ask a colleague to show you how to use the machine.', scene: 'office', text: true, item: 'g:kata2' }));
  if (n === 2) return kanjiStep(J65, [...J62, ...J63, ...J64], ['tsuzukemasu'], ['shinjimasu', 'yamemasu', 'chokin'], base);
  return [
    practise(about('r_uso', 'read', 'What did Aya’s friend do?', 'Lied to her', ['Lent her money', 'Moved away'])), about('r_uso', 'read', 'How long did Aya believe them?', 'Right to the end', ['Only a day', 'Not at all']),
    about('r_uso', 'hear', 'What will Aya do from now on?', 'Think things through herself', ['Stop making friends', 'Ask Kenji first']),
    dialogue('After work.', [['Aya', 'f', 's_saigo_made'], ['Kenji', 'm', 's_shinu_made'], ['Aya', 'f', 's_tsukurikata'], ['Kenji', 'm', 's_ikikata']]),
    ...shuffle<Card>([
      recallSound(pick(J65, 1)[0]), recallLetter(pick([...J64, ...J65], 1)[0]), writeKana(pick(J65, 1)[0], 'free'),
      spell('uso', 'audio'), spell('yamemasu', 'pic'), spell('tsuzukemasu', 'audio'),
      buildLine(pick(MADE, 1)[0], MADE, 'g:made'), meaningOf(pick(KATA2, 1)[0], KATA2, 'g:kata2'), buildLine(pick(KATA2, 1)[0], KATA2, 'g:kata2'),
    ]),
    sayIt({ id: 's_yomikata_wakaranai', cue: 'Last one: point at a sign and say you don’t know how to read this kanji.', scene: 'kanji1', text: true, item: 'g:kata2' }),
  ];
}
function chapter103(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shiai', 'read', 'What did Mika expect?', 'That losing would be fine', ['An easy win', 'To miss the match'])), q('r_shiai', 'read', 'Was the training worth it?', 'Yes', ['No', 'She isn’t sure']),
    practise(q('r_kimeta', 'read', 'When will Kenji go abroad?', 'Next year', ['Next month', 'This summer'])), q('r_kimeta', 'read', 'Has he made up his mind?', 'Yes', ['No', 'Not yet']),
    practise(q('r_uso', 'read', 'How did Aya feel?', 'Sad', ['Angry', 'Relieved'])), q('r_uso', 'read', 'Who lied?', 'A friend', ['Kenji', 'Her boss']),
  ];
  if (n === 1) return [
    practise(q('r_shiai', 'hear', 'What time did Mika run?', 'Six', ['Seven', 'Five'])), q('r_kimeta', 'hear', 'How often does Kenji save?', 'Every month', ['Every day', 'Every year']),
    practise(q('r_uso', 'hear', 'What was the lie about?', 'We are not told', ['Money', 'A trip'])), q('r_kimeta', 'hear', 'Who will Kenji leave behind?', 'His friends', ['His dog', 'His parents']),
    meaningOf(pick(SASERARE, 1)[0], SASERARE, 'g:shiekiukemi'), meaningOf(pick(KIMETA, 1)[0], KIMETA, 'g:kotonisuru'), meaningOf(pick(MADE, 1)[0], MADE, 'g:made'), meaningOf(pick(KATA2, 1)[0], KATA2, 'g:kata2'),
  ];
  if (n === 2) return [
    dialogue('The farewell party.', [['Aya', 'f', 's_souji_saserareta'], ['Kenji', 'm', 's_kau_kotonishita'], ['Mika', 'f', 's_takakutemo'], ['Kenji', 'm', 's_wakaru_made']]),
    practise(buildLine('s_yoru_niku_tabenai', KIMETE, 'g:kotonishiteiru')), buildLine('s_makete_mo', TEMO2, 'g:temo2'), buildLine('s_saigo_made', MADE, 'g:made'),
    sayIt({ id: 's_hashirasareta', cue: 'Complain to a friend that the coach made you run every morning.', scene: 'running', text: true, item: 'g:shiekiukemi' }),
    sayIt({ id: 's_takakutemo', cue: 'You have found the perfect coat. Say you will buy it even if it is expensive.', scene: 'shopping', text: true, item: 'g:temo2' }),
    sayIt({ id: 's_chokin_shiteiru', cue: 'Explain that you make a point of saving every month.', scene: 'savings', text: true, item: 'g:kotonishiteiru' }),
    sayIt({ id: 's_ikikata', cue: 'Ask a stranger if they know how to get to the station.', scene: 'directions', text: true, item: 'g:kata2' }),
  ];
  const J = [...J63, ...J64, ...J65];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W24, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SASERARE, 1)[0], SASERARE, 'g:shiekiukemi'), meaningOf(pick(TEMO2, 1)[0], TEMO2, 'g:temo2'), buildLine(pick(KIMETA, 1)[0], KIMETA, 'g:kotonisuru'), meaningOf(pick(KIMETE, 1)[0], KIMETE, 'g:kotonishiteiru'),
      buildLine(pick(MADE, 1)[0], MADE, 'g:made'), meaningOf(pick(KATA2, 1)[0], KATA2, 'g:kata2'),
    ]),
    sayIt({ id: 's_shinu_made', cue: 'Last one: your friends threw you a farewell party. Say you won’t forget it as long as you live.', scene: 'party', text: true, item: 'g:made' }),
  ];
}

const YOUNISURU = ['s_hayaku_neru_youni', 's_yasai_taberu_youni', 's_okurenai_youni', 's_nihongo_hanasu_youni'], YOUNINARU = ['s_hanaseru_youni_natta', 's_yomeru_youni', 's_taberareru_youni', 's_hashiru_youni'];
const BAKARI = ['s_tsuita_bakari', 's_katta_bakari', 's_game_bakari', 's_nete_bakari'], TOKORO = ['s_deru_tokoro', 's_tabeteiru_tokoro', 's_kaetta_tokoro', 's_junbi_tokoro'];
const RASHII = ['s_kekkon_rashii', 's_ame_rashii', 's_otokorashii', 's_harurashii'], NIYORUTO = ['s_yohou_niyoruto', 's_nyuusu_niyoruto', 's_tomodachi_niyoruto', 's_sensei_niyoruto'];
const J66 = [...'必要変'], J67 = [...'準備急'], J68 = [...'予報性'], W25 = ['kenkou', 'shuukan', 'doryoku', 'hitsuyou', 'kawarimasu', 'tenkin', 'saikin', 'kyuuni', 'seikaku', 'yohou', 'yotei'];
function chapter104(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kenkou', 'shuukan'], ['jibun', 'tsuzukemasu'], 'younisuru', YOUNISURU, [
    practise(choose({ tag: 'read', item: 'g:younisuru', cols: 1, prompt: 'I try to go to bed early: はやく ねる ＿ して います', opts: [{ jp: 'ように', ok: true }, { jp: 'ことに' }, { jp: 'ために' }], ok: 'Correct. ように して います: an effort you keep making.', no: 'An effort you keep making: ねる ように して います.' })),
    choose({ tag: 'read', item: 'g:younisuru', cols: 1, prompt: 'I’ll try NOT to be late: ちこく＿ ように します', opts: [{ jp: 'しない', ok: true }, { jp: 'しなくて' }, { jp: 'しないで' }], ok: 'Correct. The ない-form goes before ように.', no: 'Plain ない-form + ように: ちこくしない ように.' })],
    sayIt({ id: 's_nihongo_hanasu_youni', cue: 'A friend asks how you practise. Say you try to speak Japanese as much as you can.', scene: 'talk', text: true, item: 'g:younisuru' }));
  if (n === 1) return gStep(['doryoku'], ['shuukan'], 'youninaru', YOUNINARU, [
    practise(formQ('g:youninaru', 'can-now form', 'よみます', 'よめる ように なりました', ['よむ ように なりました', 'よみ ように なりました'])), formQ('g:youninaru', 'can-now form', 'はなします', 'はなせる ように なりました', ['はなす ように なりました', 'はなして ように なりました']),
    choose({ tag: 'read', item: 'g:youninaru', cols: 1, prompt: 'Which shows a change over time?', opts: [{ jp: 'よめる ように なりました', ok: true }, { jp: 'よめます' }], ok: 'Correct. ように なりました: I couldn’t before, I can now.', no: 'よめます just says I can. The change: よめる ように なりました.' })],
    sayIt({ id: 's_yomeru_youni', cue: 'Your teacher asks how your studies are going. Say you can read kanji now.', scene: 'kanji1', text: true, item: 'g:youninaru' }));
  if (n === 2) return kanjiStep(J66, [...J63, ...J64, ...J65], ['hitsuyou', 'kawarimasu'], ['kenkou'], base);
  return [
    practise(about('r_shuukan', 'read', 'Why did Aya start a new habit?', 'She was worried about her health', ['Her doctor told her to', 'She wanted to lose weight'])), about('r_shuukan', 'read', 'What does she try to do?', 'Go to bed early', ['Run every day', 'Eat less']),
    about('r_shuukan', 'hear', 'What can she do now?', 'Get up early', ['Cook well', 'Run fast']),
    dialogue('Healthy living.', [['Aya', 'f', 's_hayaku_neru_youni'], ['Kenji', 'm', 's_yasai_taberu_youni'], ['Aya', 'f', 's_hashiru_youni'], ['Kenji', 'm', 's_taberareru_youni']]),
    ...shuffle<Card>([
      recallSound(pick(J66, 1)[0]), recallLetter(pick(J66, 1)[0]), writeKana(pick(J66, 1)[0], 'free'),
      spell('kenkou', 'pic'), spell('shuukan', 'audio'), spell('doryoku', 'audio'),
      buildLine(pick(YOUNISURU, 1)[0], YOUNISURU, 'g:younisuru'), meaningOf(pick(YOUNINARU, 1)[0], YOUNINARU, 'g:youninaru'), buildLine(pick(YOUNINARU, 1)[0], YOUNINARU, 'g:youninaru'),
    ]),
    sayIt({ id: 's_hanaseru_youni_natta', cue: 'Last one: a visitor compliments your Japanese. Say you have become able to speak it.', scene: 'talk', text: true, item: 'g:youninaru' }),
  ];
}
function chapter105(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tenkin'], ['kawarimasu'], 'bakari', BAKARI, [
    practise(choose({ tag: 'read', item: 'g:bakari', cols: 1, prompt: 'I’ve ONLY JUST arrived: ついた ＿ です', opts: [{ jp: 'ばかり', ok: true }, { jp: 'だけ' }, { jp: 'しか' }], ok: 'Correct. た-form + ばかり: only just.', no: 'Only just: た-form + ばかり.' })),
    choose({ tag: 'read', item: 'g:bakari', cols: 1, prompt: 'Which is a complaint: “he does nothing but play games”?', opts: [{ jp: 'ゲームばかり して います', ok: true }, { jp: 'ゲームを した ばかりです' }], ok: 'Correct. Noun + ばかり: nothing but.', no: 'した ばかり is “just played”. Nothing but: ゲームばかり.' })],
    sayIt({ id: 's_tsuita_bakari', cue: 'Someone asks how long you have been in Japan. Say you have only just arrived.', scene: 'airport', text: true, item: 'g:bakari' }));
  if (n === 1) return gStep(['saikin'], ['tenkin'], 'tokoro', TOKORO, [
    practise(choose({ tag: 'read', item: 'g:tokoro', cols: 1, prompt: 'ABOUT TO leave: でる ＿ です', opts: [{ jp: 'ところ', ok: true }, { jp: 'ばかり' }, { jp: 'まえ' }], ok: 'Correct. Dictionary form + ところ: about to.', no: 'About to: でる ところです.' })),
    choose({ tag: 'read', item: 'g:tokoro', cols: 1, prompt: 'Which means “I’m in the middle of eating”?', opts: [{ jp: 'たべて いる ところです', ok: true }, { jp: 'たべる ところです' }, { jp: 'たべた ところです' }], ok: 'Correct. ている ところ: in the middle of it.', no: 'たべる ところ is about to eat; たべた ところ is just ate. In the middle: たべて いる ところ.' })],
    sayIt({ id: 's_deru_tokoro', cue: 'Your friend calls asking where you are. Say you are just about to leave.', scene: 'phone', text: true, item: 'g:tokoro' }));
  if (n === 2) return kanjiStep(J67, [...J64, ...J65, ...J66], ['kyuuni'], ['junbi'], base);
  return [
    practise(about('r_tenkin', 'read', 'Why is Kenji in Osaka?', 'A job transfer', ['A holiday', 'University'])), about('r_tenkin', 'read', 'What does he do on days off?', 'Nothing but sleep', ['Go sightseeing', 'Study']),
    about('r_tenkin', 'hear', 'What is he about to do?', 'Go for drinks with colleagues', ['Go home', 'Call his mother']),
    dialogue('New in town.', [['Kenji', 'm', 's_kaetta_tokoro'], ['Mika', 'f', 's_katta_bakari'], ['Kenji', 'm', 's_nete_bakari'], ['Mika', 'f', 's_junbi_tokoro']]),
    ...shuffle<Card>([
      recallSound(pick(J67, 1)[0]), recallLetter(pick([...J66, ...J67], 1)[0]), writeKana(pick(J67, 1)[0], 'free'),
      spell('tenkin', 'audio'), spell('saikin', 'pic'), spell('kyuuni', 'audio'),
      buildLine(pick(BAKARI, 1)[0], BAKARI, 'g:bakari'), meaningOf(pick(TOKORO, 1)[0], TOKORO, 'g:tokoro'), buildLine(pick(TOKORO, 1)[0], TOKORO, 'g:tokoro'),
    ]),
    sayIt({ id: 's_tabeteiru_tokoro', cue: 'Last one: your friend calls during dinner. Say you are in the middle of eating.', scene: 'dinner', text: true, item: 'g:tokoro' }),
  ];
}
function chapter106(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['seikaku'], ['saikin'], 'rashii', RASHII, [
    practise(choose({ tag: 'read', item: 'g:rashii', cols: 1, prompt: 'Apparently it will rain tomorrow: あしたは あめ＿ です', opts: [{ jp: 'らしい', ok: true }, { jp: 'ような' }, { jp: 'ばかり' }], ok: 'Correct. Noun + らしい: so I hear.', no: 'Hearsay: あめらしいです.' })),
    choose({ tag: 'read', item: 'g:rashii', cols: 1, prompt: 'はるらしい てんき means…', opts: [{ jp: 'Real spring weather', ok: true }, { jp: 'Apparently it’s spring' }], ok: 'Correct. Noun + らしい + noun: typical of.', no: 'Before another noun, らしい means typical of: real spring weather.' })],
    sayIt({ id: 's_kekkon_rashii', cue: 'Pass on the gossip: apparently Mr Tanaka is getting married.', scene: 'gossip', text: true, item: 'g:rashii' }));
  if (n === 1) return gStep(['yohou'], ['seikaku'], 'niyoruto', NIYORUTO, [
    practise(choose({ tag: 'read', item: 'g:niyoruto', cols: 1, prompt: 'According to the news: ニュース＿ よると', opts: [{ jp: 'に', ok: true }, { jp: 'で' }, { jp: 'を' }], ok: 'Correct. Source + に よると.', no: 'The source takes に: ニュースに よると.' })),
    choose({ tag: 'read', item: 'g:niyoruto', cols: 1, prompt: 'てんきよほうに よると、あしたは ゆき＿', opts: [{ jp: 'だそうです', ok: true }, { jp: 'です' }, { jp: 'でしょうか' }], ok: 'Correct. によると usually ends in そうです or らしいです.', no: 'With によると, end with そうです or らしいです: ゆきだそうです.' })],
    sayIt({ id: 's_yohou_niyoruto', cue: 'Your friend asks about tomorrow. Say the forecast says it will snow.', scene: 'forecast', text: true, item: 'g:niyoruto' }));
  if (n === 2) return kanjiStep(J68, [...J65, ...J66, ...J67], ['yotei'], ['yohou', 'seikaku'], base);
  return [
    practise(about('r_yohou', 'read', 'What will the weather do?', 'Suddenly turn cold', ['Get warmer', 'Stay the same'])), about('r_yohou', 'read', 'What is Mika’s plan?', 'Meet a friend', ['Stay home', 'Go skiing']),
    about('r_yohou', 'hear', 'What will she make sure to do?', 'Wear warm clothes', ['Take an umbrella', 'Leave early']),
    dialogue('Did you hear?', [['Mika', 'f', 's_nyuusu_niyoruto'], ['Kenji', 'm', 's_ame_rashii'], ['Mika', 'f', 's_tomodachi_niyoruto'], ['Kenji', 'm', 's_harurashii']]),
    ...shuffle<Card>([
      recallSound(pick(J68, 1)[0]), recallLetter(pick([...J67, ...J68], 1)[0]), writeKana(pick(J68, 1)[0], 'free'),
      spell('seikaku', 'audio'), spell('yohou', 'pic'), spell('yotei', 'audio'),
      buildLine(pick(RASHII, 1)[0], RASHII, 'g:rashii'), meaningOf(pick(NIYORUTO, 1)[0], NIYORUTO, 'g:niyoruto'), buildLine(pick(NIYORUTO, 1)[0], NIYORUTO, 'g:niyoruto'),
    ]),
    sayIt({ id: 's_sensei_niyoruto', cue: 'Last one: warn a classmate. According to the teacher, the exam is supposed to be hard.', scene: 'school', text: true, item: 'g:niyoruto' }),
  ];
}
function chapter107(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shuukan', 'read', 'What changed for Aya?', 'Her body and her mind', ['Only her job', 'Nothing yet'])), q('r_shuukan', 'read', 'When does she go to bed?', 'Early', ['Late', 'At different times']),
    practise(q('r_tenkin', 'read', 'Does Kenji have friends in Osaka yet?', 'Not yet', ['Yes, many', 'One or two'])), q('r_tenkin', 'read', 'How does he feel about tonight?', 'He’s looking forward to it', ['Nervous', 'Bored']),
    practise(q('r_yohou', 'read', 'What might happen tomorrow?', 'It might snow', ['A typhoon', 'Heavy rain'])), q('r_yohou', 'read', 'Where did Mika hear it?', 'The weather forecast', ['A friend', 'The radio show']),
  ];
  if (n === 1) return [
    practise(q('r_shuukan', 'hear', 'What was Aya worried about?', 'Her health', ['Money', 'Her job'])), q('r_tenkin', 'hear', 'Which city did Kenji move to?', 'Osaka', ['Kyoto', 'Tokyo']),
    practise(q('r_yohou', 'hear', 'Who is Mika meeting?', 'A friend', ['Her boss', 'Her mother'])), q('r_tenkin', 'hear', 'Who is he going drinking with?', 'People from work', ['Old school friends', 'His brother']),
    meaningOf(pick(YOUNISURU, 1)[0], YOUNISURU, 'g:younisuru'), meaningOf(pick(BAKARI, 1)[0], BAKARI, 'g:bakari'), meaningOf(pick(RASHII, 1)[0], RASHII, 'g:rashii'), meaningOf(pick(NIYORUTO, 1)[0], NIYORUTO, 'g:niyoruto'),
  ];
  if (n === 2) return [
    dialogue('Three cities, one call.', [['Aya', 'f', 's_hanaseru_youni_natta'], ['Kenji', 'm', 's_tsuita_bakari'], ['Mika', 'f', 's_game_bakari'], ['Kenji', 'm', 's_otokorashii']]),
    practise(buildLine('s_okurenai_youni', YOUNISURU, 'g:younisuru')), buildLine('s_kaetta_tokoro', TOKORO, 'g:tokoro'), buildLine('s_ame_rashii', RASHII, 'g:rashii'),
    sayIt({ id: 's_hayaku_neru_youni', cue: 'Explain that you try to go to bed early every night.', scene: 'bed', text: true, item: 'g:younisuru' }),
    sayIt({ id: 's_hashiru_youni', cue: 'Tell a friend you have started running every morning.', scene: 'running', text: true, item: 'g:youninaru' }),
    sayIt({ id: 's_kaetta_tokoro', cue: 'Your mother calls. Say you have only this minute got home.', scene: 'home', text: true, item: 'g:tokoro' }),
    sayIt({ id: 's_tomodachi_niyoruto', cue: 'Recommend a restaurant: according to your friend, it is good.', scene: 'restaurant', text: true, item: 'g:niyoruto' }),
  ];
  const J = [...J66, ...J67, ...J68];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W25, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(YOUNISURU, 1)[0], YOUNISURU, 'g:younisuru'), meaningOf(pick(YOUNINARU, 1)[0], YOUNINARU, 'g:youninaru'), buildLine(pick(BAKARI, 1)[0], BAKARI, 'g:bakari'), meaningOf(pick(TOKORO, 1)[0], TOKORO, 'g:tokoro'),
      buildLine(pick(RASHII, 1)[0], RASHII, 'g:rashii'), meaningOf(pick(NIYORUTO, 1)[0], NIYORUTO, 'g:niyoruto'),
    ]),
    sayIt({ id: 's_katta_bakari', cue: 'Last one: tell a friend you lost the umbrella you had just bought.', scene: 'umbrella', text: true, item: 'g:bakari' }),
  ];
}

const TAMENI = ['s_ryuugaku_tameni', 's_kenkou_tameni', 's_kaigai_tameni', 's_kodomo_tameni'], OKAGE = ['s_sensei_okage', 's_ame_sei', 's_zangyou_sei', 's_tomodachi_okage'];
const KNARU = ['s_tenkin_kotoninatta', 's_kekkon_kotoninatta', 's_shuushoku_kotoninatta', 's_kinen_kotoninaru'], YOUTO = ['s_neyou_to_shita', 's_dekakeyou_to', 's_wasureyou_to', 's_akeyou_to'];
const SAE = ['s_hiragana_sae', 's_mizu_sae', 's_keiken_sae', 's_jikan_sae'], KAWARI = ['s_kawarini_iku', 's_pan_kawarini', 's_oshieru_kawarini', 's_densha_kawarini'];
const J69 = [...'原因代'], J70 = [...'失敗成'], J71 = [...'経留職'], W26 = ['kaigai', 'ryuugaku', 'zangyou', 'genin', 'kawari', 'shuushoku', 'jishin', 'shippai', 'seikou', 'keiken'];
function chapter108(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kaigai', 'ryuugaku'], ['chokin', 'kenkou'], 'tameni', TAMENI, [
    practise(choose({ tag: 'read', item: 'g:tameni', cols: 1, prompt: 'For my health: けんこう＿ ために', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'に' }], ok: 'Correct. Noun + の + ために.', no: 'A noun takes の: けんこうの ために.' })),
    choose({ tag: 'read', item: 'g:tameni', cols: 1, prompt: 'I’m saving IN ORDER TO study abroad: りゅうがくする ＿ ちょきんして います', opts: [{ jp: 'ために', ok: true }, { jp: 'ように' }, { jp: 'のに' }], ok: 'Correct. ために: a purpose you control.', no: 'A purpose you act on: ために.' })],
    sayIt({ id: 's_kaigai_tameni', cue: 'A colleague asks why you study English. Say it is so you can work abroad.', scene: 'globe', text: true, item: 'g:tameni' }));
  if (n === 1) return gStep(['zangyou'], ['ryuugaku'], 'okagede', OKAGE, [
    practise(choose({ tag: 'read', item: 'g:okagede', cols: 1, prompt: 'Thanks to my teacher, I passed: せんせいの ＿ ごうかくしました', opts: [{ jp: 'おかげで', ok: true }, { jp: 'せいで' }], ok: 'Correct. A good cause: おかげで.', no: 'Passing is good news, so: おかげで.' })),
    choose({ tag: 'read', item: 'g:okagede', cols: 1, prompt: 'Because of the rain, the match was off: あめの ＿ しあいが ちゅうしに なりました', opts: [{ jp: 'せいで', ok: true }, { jp: 'おかげで' }], ok: 'Correct. A bad cause: せいで.', no: 'A cancelled match is bad news, so: せいで.' })],
    sayIt({ id: 's_zangyou_sei', cue: 'Your friend says you look tired. Blame the overtime.', scene: 'overtime', text: true, item: 'g:okagede' }));
  if (n === 2) return kanjiStep(J69, [...J66, ...J67, ...J68], ['genin', 'kawari'], ['zangyou'], base);
  return [
    practise(about('r_ryuugaku', 'read', 'Why is Mika saving?', 'To study abroad next year', ['To buy a car', 'To move house'])), about('r_ryuugaku', 'read', 'Why is she tired?', 'Because of overtime', ['Because of exams', 'Because she runs']),
    about('r_ryuugaku', 'hear', 'Who helped her English?', 'Her teacher', ['Kenji', 'Her mother']),
    dialogue('The big dream.', [['Mika', 'f', 's_ryuugaku_tameni'], ['Kenji', 'm', 's_kenkou_tameni'], ['Mika', 'f', 's_tomodachi_okage'], ['Kenji', 'm', 's_ame_sei']]),
    ...shuffle<Card>([
      recallSound(pick(J69, 1)[0]), recallLetter(pick(J69, 1)[0]), writeKana(pick(J69, 1)[0], 'free'),
      spell('kaigai', 'pic'), spell('ryuugaku', 'audio'), spell('zangyou', 'audio'),
      buildLine(pick(TAMENI, 1)[0], TAMENI, 'g:tameni'), meaningOf(pick(OKAGE, 1)[0], OKAGE, 'g:okagede'), buildLine(pick(OKAGE, 1)[0], OKAGE, 'g:okagede'),
    ]),
    sayIt({ id: 's_sensei_okage', cue: 'Last one: you passed your exam. Give your teacher the credit.', scene: 'teacher', text: true, item: 'g:okagede' }),
  ];
}
function chapter109(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shuushoku'], ['zangyou'], 'kotoninaru', KNARU, [
    practise(choose({ tag: 'read', item: 'g:kotoninaru', cols: 1, prompt: 'Your company decided you will move: てんきんする ことに ＿', opts: [{ jp: 'なりました', ok: true }, { jp: 'しました' }], ok: 'Correct. Decided for you: ことに なりました.', no: 'Someone else decided, so: ことに なりました.' })),
    choose({ tag: 'read', item: 'g:kotoninaru', cols: 1, prompt: 'Which states a rule?', opts: [{ jp: 'すわない ことに なって います', ok: true }, { jp: 'すわない ことに しました' }], ok: 'Correct. ことに なって います: that’s the rule.', no: 'ことに しました is your own decision. A rule: ことに なって います.' })],
    sayIt({ id: 's_shuushoku_kotoninatta', cue: 'Share your news: you have got a job at a bank.', scene: 'jobstart', text: true, item: 'g:kotoninaru' }));
  if (n === 1) return gStep(['jishin'], ['shuushoku'], 'youtosuru', YOUTO, [
    practise(formQ('g:youtosuru', 'trying form', 'ねます', 'ねようと する', ['ねるようと する', 'ねて ようと する'])), formQ('g:youtosuru', 'trying form', 'でかけます', 'でかけようと する', ['でかけるようと する', 'でかけおうと する']),
    formQ('g:youtosuru', 'trying form', 'はなします', 'はなそうと する', ['はなしようと する', 'はなすようと する'])],
    sayIt({ id: 's_akeyou_to', cue: 'Explain to your landlord: you tried to open the window, but it wouldn’t open.', scene: 'window', text: true, item: 'g:youtosuru' }));
  if (n === 2) return kanjiStep(J70, [...J67, ...J68, ...J69], ['shippai', 'seikou'], ['jishin'], base);
  return [
    practise(about('r_mensetsu', 'read', 'What happened yesterday?', 'Kenji had an interview', ['Kenji had an exam', 'Kenji moved house'])), about('r_mensetsu', 'read', 'What went wrong?', 'The words wouldn’t come', ['He was late', 'He forgot his CV']),
    about('r_mensetsu', 'hear', 'Where will he work?', 'At a bank', ['At a school', 'At a hotel']),
    dialogue('Good news.', [['Kenji', 'm', 's_neyou_to_shita'], ['Aya', 'f', 's_kekkon_kotoninatta'], ['Kenji', 'm', 's_tenkin_kotoninatta'], ['Aya', 'f', 's_wasureyou_to']]),
    ...shuffle<Card>([
      recallSound(pick(J70, 1)[0]), recallLetter(pick([...J69, ...J70], 1)[0]), writeKana(pick(J70, 1)[0], 'free'),
      spell('shuushoku', 'audio'), spell('jishin', 'pic'), spell('seikou', 'audio'),
      buildLine(pick(KNARU, 1)[0], KNARU, 'g:kotoninaru'), meaningOf(pick(YOUTO, 1)[0], YOUTO, 'g:youtosuru'), buildLine(pick(YOUTO, 1)[0], YOUTO, 'g:youtosuru'),
    ]),
    sayIt({ id: 's_dekakeyou_to', cue: 'Last one: explain why you are wet. Just as you were about to go out, it started to rain.', scene: 'rain', text: true, item: 'g:youtosuru' }),
  ];
}
function chapter110(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['keiken'], ['seikou'], 'sae', SAE, [
    practise(choose({ tag: 'read', item: 'g:sae', cols: 1, prompt: 'I can’t EVEN read hiragana: ひらがな＿ よめません', opts: [{ jp: 'さえ', ok: true }, { jp: 'しか' }, { jp: 'だけ' }], ok: 'Correct. さえ: even, the extreme case.', no: 'Even: ひらがなさえ.' })),
    choose({ tag: 'read', item: 'g:sae', cols: 1, prompt: 'じかんさえ あれば、りょこうに いきたいです means…', opts: [{ jp: 'If only I had the time, I’d travel', ok: true }, { jp: 'I even have time to travel' }], ok: 'Correct. さえ … ば: if only.', no: 'さえ with ば means if only.' })],
    sayIt({ id: 's_mizu_sae', cue: 'Complain that you are so busy you don’t even have time to drink water.', scene: 'overtime', text: true, item: 'g:sae' }));
  if (n === 1) return gStep([], [], 'kawarini', KAWARI, [
    practise(choose({ tag: 'read', item: 'g:kawarini', cols: 1, prompt: 'Instead of my father: ちち＿ かわりに', opts: [{ jp: 'の', ok: true }, { jp: 'が' }, { jp: 'に' }], ok: 'Correct. Noun + の + かわりに.', no: 'A noun takes の: ちちの かわりに.' })),
    choose({ tag: 'read', item: 'g:kawarini', cols: 1, prompt: 'えいごを おしえる かわりに、にほんごを おしえて もらいます means…', opts: [{ jp: 'In exchange for teaching English, I get Japanese lessons', ok: true }, { jp: 'Instead of English, I teach Japanese' }], ok: 'Correct. After a verb, かわりに can mean in exchange for.', no: 'After a verb, かわりに can mean in exchange for.' })],
    sayIt({ id: 's_densha_kawarini', cue: 'Say you will go by bike instead of by train.', scene: 'bicycle', text: true, item: 'g:kawarini' }));
  if (n === 2) return kanjiStep(J71, [...J68, ...J69, ...J70], [], ['keiken', 'ryuugaku', 'shuushoku'], base);
  return [
    practise(about('r_koukan', 'read', 'Who does Aya teach?', 'An American friend', ['Her brother', 'A class of children'])), about('r_koukan', 'read', 'What does she get in return?', 'English lessons', ['Money', 'Dinner']),
    about('r_koukan', 'hear', 'What couldn’t her friend read at first?', 'Even hiragana', ['Only kanji', 'Katakana']),
    dialogue('Swap.', [['Aya', 'f', 's_oshieru_kawarini'], ['Kenji', 'm', 's_hiragana_sae'], ['Aya', 'f', 's_jikan_sae'], ['Kenji', 'm', 's_kawarini_iku']]),
    ...shuffle<Card>([
      recallSound(pick(J71, 1)[0]), recallLetter(pick([...J70, ...J71], 1)[0]), writeKana(pick(J71, 1)[0], 'free'),
      spell('keiken', 'audio'), spell('kawari', 'pic'), spell('kaigai', 'audio'),
      buildLine(pick(SAE, 1)[0], SAE, 'g:sae'), meaningOf(pick(KAWARI, 1)[0], KAWARI, 'g:kawarini'), buildLine(pick(KAWARI, 1)[0], KAWARI, 'g:kawarini'),
    ]),
    sayIt({ id: 's_keiken_sae', cue: 'Last one: encourage a new colleague. As long as you have experience, anyone can do it.', scene: 'office', text: true, item: 'g:sae' }),
  ];
}
function chapter111(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_ryuugaku', 'read', 'When does Mika want to go abroad?', 'Next year', ['This year', 'In five years'])), q('r_ryuugaku', 'read', 'How often does she save?', 'Every month', ['Every week', 'Sometimes']),
    practise(q('r_mensetsu', 'read', 'Did Kenji pass?', 'Yes', ['No', 'He doesn’t know yet'])), q('r_mensetsu', 'read', 'Why couldn’t he speak?', 'He was nervous', ['He was ill', 'He forgot the question']),
    practise(q('r_koukan', 'read', 'How often do they meet?', 'Once a week', ['Every day', 'Once a month'])), q('r_koukan', 'read', 'What can her friend read now?', 'A few kanji', ['Nothing', 'Only hiragana']),
  ];
  if (n === 1) return [
    practise(q('r_ryuugaku', 'hear', 'What can Mika do now?', 'Speak a little English', ['Read Korean', 'Drive a car'])), q('r_mensetsu', 'hear', 'When does Kenji start?', 'Next month', ['Tomorrow', 'Next year']),
    practise(q('r_koukan', 'hear', 'What language does Aya teach?', 'Japanese', ['English', 'Chinese'])), q('r_ryuugaku', 'hear', 'Is she giving up?', 'No, she’ll keep at it', ['Yes', 'Maybe']),
    meaningOf(pick(TAMENI, 1)[0], TAMENI, 'g:tameni'), meaningOf(pick(KNARU, 1)[0], KNARU, 'g:kotoninaru'), meaningOf(pick(SAE, 1)[0], SAE, 'g:sae'), meaningOf(pick(KAWARI, 1)[0], KAWARI, 'g:kawarini'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_kodomo_tameni'], ['Kenji', 'm', 's_kinen_kotoninaru'], ['Aya', 'f', 's_pan_kawarini'], ['Kenji', 'm', 's_zangyou_sei']]),
    practise(buildLine('s_kenkou_tameni', TAMENI, 'g:tameni')), buildLine('s_neyou_to_shita', YOUTO, 'g:youtosuru'), buildLine('s_hiragana_sae', SAE, 'g:sae'),
    sayIt({ id: 's_ryuugaku_tameni', cue: 'Explain that you are saving up to study abroad.', scene: 'savings', text: true, item: 'g:tameni' }),
    sayIt({ id: 's_tomodachi_okage', cue: 'Thank your friend: thanks to their help, it was done early.', scene: 'helping', text: true, item: 'g:okagede' }),
    sayIt({ id: 's_tenkin_kotoninatta', cue: 'Tell your neighbour you are being transferred to Tokyo next month.', scene: 'moving', text: true, item: 'g:kotoninaru' }),
    sayIt({ id: 's_kawarini_iku', cue: 'Your father is ill. Tell the host you will go instead of him.', scene: 'father', text: true, item: 'g:kawarini' }),
  ];
  const J = [...J69, ...J70, ...J71];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W26, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TAMENI, 1)[0], TAMENI, 'g:tameni'), meaningOf(pick(OKAGE, 1)[0], OKAGE, 'g:okagede'), buildLine(pick(KNARU, 1)[0], KNARU, 'g:kotoninaru'), meaningOf(pick(YOUTO, 1)[0], YOUTO, 'g:youtosuru'),
      buildLine(pick(SAE, 1)[0], SAE, 'g:sae'), meaningOf(pick(KAWARI, 1)[0], KAWARI, 'g:kawarini'),
    ]),
    sayIt({ id: 's_wasureyou_to', cue: 'Last one: say that even when you try to forget, you can’t.', scene: 'sad', text: true, item: 'g:youtosuru' }),
  ];
}

const UCHINI = ['s_wakai_uchini', 's_atsui_uchini', 's_kurakunaranai_uchini', 's_hanashiteiru_uchini'], TABINI = ['s_au_tabini', 's_kiku_tabini', 's_ryokou_tabini', 's_kuru_tabini'];
const HODO = ['s_yomeba_hodo', 's_renshuu_hodo', 's_hayakereba_hodo', 's_kangaereba_hodo'], TSUITE = ['s_bunka_nitsuite', 's_mondai_nitsuite', 's_iken_nitsuite', 's_kyoto_nitsuite'];
const TOTTE = ['s_watashi_nitotte', 's_gakusei_nitotte', 's_nihonjin_nitotte', 's_kodomo_nitotte'], ZUNI = ['s_tabezuni', 's_tsukawazuni', 's_iwazuni', 's_sezuni'];
const J72 = [...'関係特'], J73 = [...'感覚思'], J74 = [...'増減比'], W27 = ['kyoumi', 'omoide', 'kankei', 'tokubetsu', 'kekka', 'bunka', 'iken', 'mondai', 'kanjimasu', 'fuemasu', 'herimasu', 'kurabemasu'];
function chapter112(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kyoumi'], ['keiken'], 'uchini', UCHINI, [
    practise(choose({ tag: 'read', item: 'g:uchini', cols: 1, prompt: 'Eat it WHILE it’s hot: あつい ＿ たべて ください', opts: [{ jp: 'うちに', ok: true }, { jp: 'あとで' }, { jp: 'まえに' }], ok: 'Correct. うちに: while the state lasts.', no: 'While it lasts: あつい うちに.' })),
    choose({ tag: 'read', item: 'g:uchini', cols: 1, prompt: 'くらく ならない うちに かえりましょう means…', opts: [{ jp: 'Let’s go home before it gets dark', ok: true }, { jp: 'Let’s go home when it isn’t dark' }], ok: 'Correct. ない うちに: before it happens.', no: 'ない うちに means before something happens.' })],
    sayIt({ id: 's_wakai_uchini', cue: 'A friend asks about your plans. Say you want to go to lots of places while you are young.', scene: 'trip', text: true, item: 'g:uchini' }));
  if (n === 1) return gStep(['omoide'], ['kyoumi'], 'tabini', TABINI, [
    practise(choose({ tag: 'read', item: 'g:tabini', cols: 1, prompt: 'Every time I travel: りょこう＿ たびに', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'を' }], ok: 'Correct. Noun + の + たびに.', no: 'A noun takes の: りょこうの たびに.' })),
    formQ('g:tabini', 'every-time form', 'ききます', 'きく たびに', ['きいて たびに', 'きき たびに'])],
    sayIt({ id: 's_kiku_tabini', cue: 'Explain why you love this old song: every time you hear it, you remember being a child.', scene: 'music', text: true, item: 'g:tabini' }));
  if (n === 2) return kanjiStep(J72, [...J69, ...J70, ...J71], ['kankei', 'tokubetsu'], ['omoide'], base);
  return [
    practise(about('r_furusato', 'read', 'What happens every time Kenji goes home?', 'The town has changed', ['It rains', 'He gets lost'])), about('r_furusato', 'read', 'What has gone?', 'A shop from his childhood', ['His school', 'The station']),
    about('r_furusato', 'hear', 'Why does he stay in Tokyo?', 'He wants experiences while he’s young', ['His family lives there', 'He likes the food']),
    dialogue('New Year at home.', [['Kenji', 'm', 's_kuru_tabini'], ['Aya', 'f', 's_atsui_uchini'], ['Kenji', 'm', 's_hanashiteiru_uchini'], ['Aya', 'f', 's_au_tabini']]),
    ...shuffle<Card>([
      recallSound(pick(J72, 1)[0]), recallLetter(pick(J72, 1)[0]), writeKana(pick(J72, 1)[0], 'free'),
      spell('kyoumi', 'audio'), spell('omoide', 'pic'), spell('tokubetsu', 'audio'),
      buildLine(pick(UCHINI, 1)[0], UCHINI, 'g:uchini'), meaningOf(pick(TABINI, 1)[0], TABINI, 'g:tabini'), buildLine(pick(TABINI, 1)[0], TABINI, 'g:tabini'),
    ]),
    sayIt({ id: 's_kurakunaranai_uchini', cue: 'Last one: it is getting late on a hike. Suggest going home before it gets dark.', scene: 'mountain', text: true, item: 'g:uchini' }),
  ];
}
function chapter113(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kekka'], ['kankei'], 'bahodo', HODO, [
    practise(formQ('g:bahodo', 'the-more form', 'よみます', 'よめば よむ ほど', ['よむ ほど よめば', 'よんで よむ ほど'])), formQ('g:bahodo', 'the-more form', 'はやい', 'はやければ はやい ほど', ['はやい ほど はやければ', 'はやくて はやい ほど']),
    choose({ tag: 'read', item: 'g:bahodo', cols: 1, prompt: 'れんしゅうすれば する ほど じょうずに なります means…', opts: [{ jp: 'The more you practise, the better you get', ok: true }, { jp: 'If you practise, you might get better' }], ok: 'Correct. ば … ほど: the more … the more.', no: 'ば … ほど is “the more … the more”.' })],
    sayIt({ id: 's_hayakereba_hodo', cue: 'Your colleague asks when you need the report. Say the sooner the better.', scene: 'report', text: true, item: 'g:bahodo' }));
  if (n === 1) return gStep(['bunka', 'iken', 'mondai'], ['kekka'], 'nitsuite', TSUITE, [
    practise(choose({ tag: 'read', item: 'g:nitsuite', cols: 1, prompt: 'A book ABOUT Kyoto: きょうとに ついて＿ ほん', opts: [{ jp: 'の', ok: true }, { jp: 'な' }, { jp: 'に' }], ok: 'Correct. Before a noun: に ついての.', no: 'Before a noun, add の: に ついての ほん.' })),
    choose({ tag: 'read', item: 'g:nitsuite', cols: 1, prompt: 'What do you think ABOUT this issue? この もんだい＿ ついて どう おもいますか', opts: [{ jp: 'に', ok: true }, { jp: 'を' }, { jp: 'で' }], ok: 'Correct. Topic + に ついて.', no: 'The topic takes に: もんだいに ついて.' })],
    sayIt({ id: 's_bunka_nitsuite', cue: 'Your teacher asks what your project is. Say you are researching Japanese culture.', scene: 'library', text: true, item: 'g:nitsuite' }));
  if (n === 2) return kanjiStep(J73, [...J70, ...J71, ...J72], ['kanjimasu'], ['oboemasu', 'omoide'], base);
  return [
    practise(about('r_happyou', 'read', 'What is Mika’s presentation about?', 'Japanese culture', ['Her home town', 'English grammar'])), about('r_happyou', 'read', 'How did her research go?', 'The more she looked, the more interesting it got', ['It was boring', 'She gave up']),
    about('r_happyou', 'hear', 'What else does she want?', 'To hear everyone’s opinions', ['A better grade', 'More time']),
    dialogue('After class.', [['Mika', 'f', 's_yomeba_hodo'], ['Kenji', 'm', 's_mondai_nitsuite'], ['Mika', 'f', 's_iken_nitsuite'], ['Kenji', 'm', 's_kangaereba_hodo']]),
    ...shuffle<Card>([
      recallSound(pick(J73, 1)[0]), recallLetter(pick([...J72, ...J73], 1)[0]), writeKana(pick(J73, 1)[0], 'free'),
      spell('bunka', 'pic'), spell('iken', 'audio'), spell('kanjimasu', 'audio'),
      buildLine(pick(HODO, 1)[0], HODO, 'g:bahodo'), meaningOf(pick(TSUITE, 1)[0], TSUITE, 'g:nitsuite'), buildLine(pick(TSUITE, 1)[0], TSUITE, 'g:nitsuite'),
    ]),
    sayIt({ id: 's_renshuu_hodo', cue: 'Last one: encourage a nervous friend. The more you practise, the better you get.', scene: 'piano', text: true, item: 'g:bahodo' }),
  ];
}
function chapter114(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'nitotte', TOTTE, [
    practise(choose({ tag: 'read', item: 'g:nitotte', cols: 1, prompt: 'TO ME, family matters most: わたし＿ とって、かぞくが いちばん たいせつです', opts: [{ jp: 'に', ok: true }, { jp: 'の' }, { jp: 'を' }], ok: 'Correct. Person + に とって.', no: 'The person takes に: わたしに とって.' })),
    choose({ tag: 'read', item: 'g:nitotte', cols: 1, prompt: 'I made a cake FOR the children (did it for them):', opts: [{ jp: 'こどもの ために つくりました', ok: true }, { jp: 'こどもに とって つくりました' }], ok: 'Correct. Doing something for someone: の ために. に とって is a point of view.', no: 'に とって gives a point of view for a judgement. Doing it for them: の ために.' })],
    sayIt({ id: 's_watashi_nitotte', cue: 'Someone asks what matters most to you. Say that to you, family matters most.', scene: 'family', text: true, item: 'g:nitotte' }));
  if (n === 1) return gStep([], [], 'zuni', ZUNI, [
    practise(formQ('g:zuni', 'without form', 'たべます', 'たべずに', ['たべなずに', 'たべないずに'])), formQ('g:zuni', 'without form', 'つかいます', 'つかわずに', ['つかいずに', 'つかうずに']),
    formQ('g:zuni', 'without form', 'べんきょうします', 'べんきょうせずに', ['べんきょうしずに', 'べんきょうさずに'])],
    sayIt({ id: 's_tsukawazuni', cue: 'Tell your teacher you read the article without using a dictionary.', scene: 'dictionary', text: true, item: 'g:zuni' }));
  if (n === 2) return kanjiStep(J74, [...J71, ...J72, ...J73], ['fuemasu', 'herimasu', 'kurabemasu'], [], base);
  return [
    practise(about('r_jikan', 'read', 'What matters most to the speaker?', 'Time', ['Money', 'Work'])), about('r_jikan', 'read', 'What has increased lately?', 'Work', ['Sleep', 'Free time']),
    about('r_jikan', 'hear', 'What happened yesterday?', 'He fell asleep without eating dinner', ['He missed work', 'He ate out']),
    dialogue('Work–life balance.', [['Aya', 'f', 's_nihonjin_nitotte'], ['Kenji', 'm', 's_gakusei_nitotte'], ['Aya', 'f', 's_tabezuni'], ['Kenji', 'm', 's_sezuni']]),
    ...shuffle<Card>([
      recallSound(pick(J74, 1)[0]), recallLetter(pick([...J73, ...J74], 1)[0]), writeKana(pick(J74, 1)[0], 'free'),
      spell('fuemasu', 'audio'), spell('herimasu', 'audio'), spell('kurabemasu', 'pic'),
      buildLine(pick(TOTTE, 1)[0], TOTTE, 'g:nitotte'), meaningOf(pick(ZUNI, 1)[0], ZUNI, 'g:zuni'), buildLine(pick(ZUNI, 1)[0], ZUNI, 'g:zuni'),
    ]),
    sayIt({ id: 's_kodomo_nitotte', cue: 'Last one: a parent worries their child plays too much. Say that for children, play is learning.', scene: 'park', text: true, item: 'g:nitotte' }),
  ];
}
function chapter115(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_furusato', 'read', 'Where does Kenji live now?', 'Tokyo', ['His home town', 'Osaka'])), q('r_furusato', 'read', 'How does he feel about the change?', 'He accepts it and keeps going', ['Angry', 'He wants to move back']),
    practise(q('r_happyou', 'read', 'When is the presentation?', 'Tomorrow', ['Today', 'Next week'])), q('r_happyou', 'read', 'Where will she give it?', 'In class', ['At work', 'On TV']),
    practise(q('r_jikan', 'read', 'What has decreased?', 'His sleep', ['His work', 'His pay'])), q('r_jikan', 'read', 'Did he eat dinner yesterday?', 'No', ['Yes', 'Only a little']),
  ];
  if (n === 1) return [
    practise(q('r_furusato', 'hear', 'What does he want while he’s young?', 'Lots of experiences', ['A house', 'A long holiday'])), q('r_happyou', 'hear', 'What does Mika want to hear?', 'Everyone’s opinions', ['Applause', 'The answers']),
    practise(q('r_jikan', 'hear', 'What is most precious to him?', 'Time', ['Family', 'Sleep'])), q('r_furusato', 'hear', 'Which place disappeared?', 'A shop he remembers', ['His school', 'A park']),
    meaningOf(pick(UCHINI, 1)[0], UCHINI, 'g:uchini'), meaningOf(pick(HODO, 1)[0], HODO, 'g:bahodo'), meaningOf(pick(TOTTE, 1)[0], TOTTE, 'g:nitotte'), meaningOf(pick(ZUNI, 1)[0], ZUNI, 'g:zuni'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Kenji', 'm', 's_ryokou_tabini'], ['Mika', 'f', 's_kyoto_nitsuite'], ['Kenji', 'm', 's_iwazuni'], ['Aya', 'f', 's_renshuu_hodo']]),
    practise(buildLine('s_atsui_uchini', UCHINI, 'g:uchini')), buildLine('s_au_tabini', TABINI, 'g:tabini'), buildLine('s_mondai_nitsuite', TSUITE, 'g:nitsuite'),
    sayIt({ id: 's_hanashiteiru_uchini', cue: 'Explain how you met your best friend: as you talked, you became friends.', scene: 'friends', text: true, item: 'g:uchini' }),
    sayIt({ id: 's_kangaereba_hodo', cue: 'A puzzle is driving you mad. Say the more you think, the less you understand.', scene: 'think', text: true, item: 'g:bahodo' }),
    sayIt({ id: 's_iken_nitsuite', cue: 'In a meeting, say you would like to hear more about your colleague’s opinion.', scene: 'meeting', text: true, item: 'g:nitsuite' }),
    sayIt({ id: 's_tabezuni', cue: 'Explain why you are hungry: you went out without eating breakfast.', scene: 'breakfast', text: true, item: 'g:zuni' }),
  ];
  const J = [...J72, ...J73, ...J74];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W27, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(UCHINI, 1)[0], UCHINI, 'g:uchini'), meaningOf(pick(TABINI, 1)[0], TABINI, 'g:tabini'), buildLine(pick(HODO, 1)[0], HODO, 'g:bahodo'), meaningOf(pick(TSUITE, 1)[0], TSUITE, 'g:nitsuite'),
      buildLine(pick(TOTTE, 1)[0], TOTTE, 'g:nitotte'), meaningOf(pick(ZUNI, 1)[0], ZUNI, 'g:zuni'),
    ]),
    sayIt({ id: 's_nihonjin_nitotte', cue: 'Last one: explain to a visitor that for Japanese people, New Year is a special day.', scene: 'temple', text: true, item: 'g:nitotte' }),
  ];
}

const WAKE = ['s_tsukareru_wake', 's_kirai_na_wake', 's_wakaru_wake_ga_nai', 's_sorede_wake'], HAZUNAI = ['s_uso_hazuganai', 's_hontou_hazuganai', 's_kagi_hazunanoni', 's_shiranai_hazuganai'];
const MONO = ['s_asonda_mono', 's_taisetsu_ni_suru_mono', 's_hayai_mono', 's_tsukau_monodewa'], KOTONAI = ['s_shinpai_koto_nai', 's_isogu_koto_nai', 's_ayamaru_koto_nai', 's_setsumei_koto_nai'];
const MAMA = ['s_kutsu_mama', 's_denki_mama', 's_sono_mama', 's_mado_mama'], FURI = ['s_shiranai_furi', 's_neteiru_furi', 's_wakatta_furi', 's_himitsu_furi'];
const J75 = [...'違当確'], J76 = [...'説明解'], J77 = [...'昔秘密'], W28 = ['riyuu', 'hontou', 'chigaimasu', 'tashika', 'mukashi', 'setsumei', 'rikai', 'himitsu'];
function chapter116(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['riyuu'], ['kekka'], 'wake', WAKE, [
    practise(choose({ tag: 'read', item: 'g:wake', cols: 1, prompt: 'You walked all day? NO WONDER you’re tired: つかれる ＿ ですね', opts: [{ jp: 'わけ', ok: true }, { jp: 'はず' }, { jp: 'もの' }], ok: 'Correct. わけです: so that’s why, no wonder.', no: 'No wonder: つかれる わけですね.' })),
    choose({ tag: 'read', item: 'g:wake', cols: 1, prompt: 'やさいが きらいな わけでは ありません means…', opts: [{ jp: 'It’s not that I dislike vegetables', ok: true }, { jp: 'There’s no way I dislike vegetables' }, { jp: 'I dislike vegetables for a reason' }], ok: 'Correct. わけでは ありません softens: it’s not that…', no: 'わけでは ありません means “it’s not that…”.' })],
    sayIt({ id: 's_sorede_wake', cue: 'Your friend finally explains what happened. Say: so that’s why you were angry?', scene: 'angry', text: true, item: 'g:wake' }));
  if (n === 1) return gStep(['hontou'], ['riyuu'], 'hazuganai', HAZUNAI, [
    practise(choose({ tag: 'read', item: 'g:hazuganai', cols: 1, prompt: 'He CAN’T POSSIBLY be lying: うそを つく ＿', opts: [{ jp: 'はずが ありません', ok: true }, { jp: 'はずです' }, { jp: 'かもしれません' }], ok: 'Correct. はずが ありません: by all logic, no.', no: 'Can’t possibly: はずが ありません.' })),
    choose({ tag: 'read', item: 'g:hazuganai', cols: 1, prompt: 'かぎを かけた はずなのに、あいて います means…', opts: [{ jp: 'I’m sure I locked it, but it’s open', ok: true }, { jp: 'I should lock it because it’s open' }], ok: 'Correct. はずなのに: it should be so, but it isn’t.', no: 'はずなのに: it should be so, but it isn’t.' })],
    sayIt({ id: 's_uso_hazuganai', cue: 'Someone says your best friend lied. Say he can’t possibly be lying.', scene: 'truth', text: true, item: 'g:hazuganai' }));
  if (n === 2) return kanjiStep(J75, [...J72, ...J73, ...J74], ['chigaimasu', 'tashika'], ['hontou'], base);
  return [
    practise(about('r_wake', 'read', 'How has Mika been lately?', 'Not herself', ['Very busy', 'Very happy'])), about('r_wake', 'read', 'Why?', 'She failed an exam', ['She lost her job', 'She was ill']),
    about('r_wake', 'hear', 'Will Mika give up?', 'There’s no way', ['Probably', 'She already has']),
    dialogue('Talking it through.', [['Aya', 'f', 's_tsukareru_wake'], ['Mika', 'f', 's_wakaru_wake_ga_nai'], ['Kenji', 'm', 's_hontou_hazuganai'], ['Aya', 'f', 's_kagi_hazunanoni']]),
    ...shuffle<Card>([
      recallSound(pick(J75, 1)[0]), recallLetter(pick(J75, 1)[0]), writeKana(pick(J75, 1)[0], 'free'),
      spell('riyuu', 'audio'), spell('hontou', 'pic'), spell('tashika', 'audio'),
      buildLine(pick(WAKE, 1)[0], WAKE, 'g:wake'), meaningOf(pick(HAZUNAI, 1)[0], HAZUNAI, 'g:hazuganai'), buildLine(pick(HAZUNAI, 1)[0], HAZUNAI, 'g:hazuganai'),
    ]),
    sayIt({ id: 's_kirai_na_wake', cue: 'Last one: your host notices you left the carrots. Say it’s not that you dislike vegetables.', scene: 'dining', text: true, item: 'g:wake' }),
  ];
}
function chapter117(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mukashi'], ['omoide'], 'monoda', MONO, [
    practise(choose({ tag: 'read', item: 'g:monoda', cols: 1, prompt: 'I USED TO play here: よく ここで ＿ ものです', opts: [{ jp: 'あそんだ', ok: true }, { jp: 'あそぶ' }, { jp: 'あそんで' }], ok: 'Correct. た-form + ものです: used to.', no: 'Looking back, use the た-form: あそんだ ものです.' })),
    choose({ tag: 'read', item: 'g:monoda', cols: 1, prompt: 'ひとの ものを かってに つかう ものでは ありません means…', opts: [{ jp: 'You shouldn’t use other people’s things without asking', ok: true }, { jp: 'I used to borrow other people’s things' }], ok: 'Correct. ものでは ありません: you shouldn’t.', no: 'ものでは ありません: that’s not something one does.' })],
    sayIt({ id: 's_hayai_mono', cue: 'At a reunion, sigh about how fast time goes.', scene: 'clock', text: true, item: 'g:monoda' }));
  if (n === 1) return gStep(['setsumei'], ['mukashi'], 'kotowanai', KOTONAI, [
    practise(choose({ tag: 'read', item: 'g:kotowanai', cols: 1, prompt: 'There’s NO NEED to worry: しんぱいする ＿ ありません', opts: [{ jp: 'ことは', ok: true }, { jp: 'わけは' }, { jp: 'はずは' }], ok: 'Correct. ことは ありません: no need.', no: 'No need: しんぱいする ことは ありません.' })),
    formQ('g:kotowanai', 'no-need form', 'いそぎます', 'いそぐ ことは ありません', ['いそいで ことは ありません', 'いそぎ ことは ありません'])],
    sayIt({ id: 's_ayamaru_koto_nai', cue: 'Your friend keeps saying sorry for something that wasn’t their fault. Tell them there’s no need to apologise.', scene: 'friends', text: true, item: 'g:kotowanai' }));
  if (n === 2) return kanjiStep(J76, [...J73, ...J74, ...J75], ['rikai'], ['setsumei'], base);
  return [
    practise(about('r_mukashi', 'read', 'Who did Kenji play with?', 'His grandfather', ['His brother', 'His father'])), about('r_mukashi', 'read', 'Where did they play?', 'By the river', ['In the park', 'At school']),
    about('r_mukashi', 'hear', 'What did his grandfather always say?', 'No need to be afraid of failing', ['Study hard', 'Never give up']),
    dialogue('By the river.', [['Kenji', 'm', 's_asonda_mono'], ['Aya', 'f', 's_taisetsu_ni_suru_mono'], ['Kenji', 'm', 's_isogu_koto_nai'], ['Aya', 'f', 's_shinpai_koto_nai']]),
    ...shuffle<Card>([
      recallSound(pick(J76, 1)[0]), recallLetter(pick([...J75, ...J76], 1)[0]), writeKana(pick(J76, 1)[0], 'free'),
      spell('mukashi', 'pic'), spell('setsumei', 'audio'), spell('rikai', 'audio'),
      buildLine(pick(MONO, 1)[0], MONO, 'g:monoda'), meaningOf(pick(KOTONAI, 1)[0], KOTONAI, 'g:kotowanai'), buildLine(pick(KOTONAI, 1)[0], KOTONAI, 'g:kotowanai'),
    ]),
    sayIt({ id: 's_shinpai_koto_nai', cue: 'Last one: a nervous new colleague asks for help. Reassure them: there’s no need to worry.', scene: 'office', text: true, item: 'g:kotowanai' }),
  ];
}
function chapter118(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'mama', MAMA, [
    practise(choose({ tag: 'read', item: 'g:mama', cols: 1, prompt: 'With your shoes ON: くつ＿ まま', opts: [{ jp: 'の', ok: true }, { jp: 'を' }, { jp: 'な' }], ok: 'Correct. Noun + の + まま.', no: 'A noun takes の: くつの まま.' })),
    formQ('g:mama', 'left-as-is form', 'つけます', 'つけた まま', ['つけて まま', 'つける まま'])],
    sayIt({ id: 's_kutsu_mama', cue: 'A guest is about to walk in with their shoes on. Ask them, politely, not to.', scene: 'shoes', text: true, item: 'g:mama' }));
  if (n === 1) return gStep(['himitsu'], ['setsumei'], 'furi', FURI, [
    practise(choose({ tag: 'read', item: 'g:furi', cols: 1, prompt: 'He PRETENDED not to know: しらない ＿ を しました', opts: [{ jp: 'ふり', ok: true }, { jp: 'まま' }, { jp: 'わけ' }], ok: 'Correct. ふりを する: pretend.', no: 'Pretend: しらない ふりを しました.' })),
    formQ('g:furi', 'pretend form', 'ねて います', 'ねて いる ふり', ['ねて います ふり', 'ねる ふりで'])],
    sayIt({ id: 's_wakatta_furi', cue: 'Your student keeps nodding. Ask them, kindly, not to pretend they’ve understood.', scene: 'classroom', text: true, item: 'g:furi' }));
  if (n === 2) return kanjiStep(J77, [...J74, ...J75, ...J76], [], ['mukashi', 'himitsu'], base);
  return [
    practise(about('r_himitsu', 'read', 'What was secret?', 'Aya’s birthday party', ['Kenji’s new job', 'Mika’s exam'])), about('r_himitsu', 'read', 'What did Mika do when Aya asked?', 'Pretended not to know', ['Told her everything', 'Changed the subject']),
    about('r_himitsu', 'hear', 'How did they wait?', 'With the lights off', ['Outside', 'With music on']),
    dialogue('Planning the surprise.', [['Mika', 'f', 's_himitsu_furi'], ['Kenji', 'm', 's_neteiru_furi'], ['Mika', 'f', 's_sono_mama'], ['Kenji', 'm', 's_mado_mama']]),
    ...shuffle<Card>([
      recallSound(pick(J77, 1)[0]), recallLetter(pick([...J76, ...J77], 1)[0]), writeKana(pick(J77, 1)[0], 'free'),
      spell('himitsu', 'audio'), spell('chigaimasu', 'audio'), spell('mukashi', 'pic'),
      buildLine(pick(MAMA, 1)[0], MAMA, 'g:mama'), meaningOf(pick(FURI, 1)[0], FURI, 'g:furi'), buildLine(pick(FURI, 1)[0], FURI, 'g:furi'),
    ]),
    sayIt({ id: 's_denki_mama', cue: 'Last one: explain the electricity bill. You fell asleep with the light on.', scene: 'sleep', text: true, item: 'g:mama' }),
  ];
}
function chapter119(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_wake', 'read', 'Who explained the reason?', 'Mika', ['Kenji', 'The teacher'])), q('r_wake', 'read', 'How has Mika been?', 'Quiet', ['Loud', 'Angry']),
    practise(q('r_mukashi', 'read', 'What does Kenji understand now?', 'His grandfather’s words', ['How to swim', 'Why he failed'])), q('r_mukashi', 'read', 'Was this a regular thing?', 'Yes, he used to', ['Only once', 'Never']),
    practise(q('r_himitsu', 'read', 'Whose birthday was it?', 'Aya’s', ['Mika’s', 'Kenji’s'])), q('r_himitsu', 'read', 'Who waited?', 'Everyone together', ['Only Mika', 'Only Kenji']),
  ];
  if (n === 1) return [
    practise(q('r_wake', 'hear', 'What did Mika fail?', 'An exam', ['A job interview', 'A driving test'])), q('r_mukashi', 'hear', 'Who was Kenji with by the river?', 'His grandfather', ['His friends', 'His dog']),
    practise(q('r_himitsu', 'hear', 'What was off?', 'The lights', ['The music', 'The heating'])), q('r_wake', 'hear', 'Will Mika give up?', 'No way', ['Maybe', 'Yes']),
    meaningOf(pick(WAKE, 1)[0], WAKE, 'g:wake'), meaningOf(pick(MONO, 1)[0], MONO, 'g:monoda'), meaningOf(pick(MAMA, 1)[0], MAMA, 'g:mama'), meaningOf(pick(FURI, 1)[0], FURI, 'g:furi'),
  ];
  if (n === 2) return [
    dialogue('After the party.', [['Aya', 'f', 's_shiranai_furi'], ['Kenji', 'm', 's_shiranai_hazuganai'], ['Mika', 'f', 's_setsumei_koto_nai'], ['Kenji', 'm', 's_tsukau_monodewa']]),
    practise(buildLine('s_uso_hazuganai', HAZUNAI, 'g:hazuganai')), buildLine('s_isogu_koto_nai', KOTONAI, 'g:kotowanai'), buildLine('s_kutsu_mama', MAMA, 'g:mama'),
    sayIt({ id: 's_tsukareru_wake', cue: 'Your friend walked all day. Say no wonder they are tired.', scene: 'walking', text: true, item: 'g:wake' }),
    sayIt({ id: 's_asonda_mono', cue: 'Show a friend your childhood river. Say you used to play here a lot.', scene: 'river', text: true, item: 'g:monoda' }),
    sayIt({ id: 's_sono_mama', cue: 'Your friend offers to tidy up for the photo. Say it’s fine as it is.', scene: 'takephoto', text: true, item: 'g:mama' }),
    sayIt({ id: 's_neteiru_furi', cue: 'Confess: you pretended to be asleep.', scene: 'bed', text: true, item: 'g:furi' }),
  ];
  const J = [...J75, ...J76, ...J77];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W28, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WAKE, 1)[0], WAKE, 'g:wake'), meaningOf(pick(HAZUNAI, 1)[0], HAZUNAI, 'g:hazuganai'), buildLine(pick(MONO, 1)[0], MONO, 'g:monoda'), meaningOf(pick(KOTONAI, 1)[0], KOTONAI, 'g:kotowanai'),
      buildLine(pick(MAMA, 1)[0], MAMA, 'g:mama'), meaningOf(pick(FURI, 1)[0], FURI, 'g:furi'),
    ]),
    sayIt({ id: 's_taisetsu_ni_suru_mono', cue: 'Last one: remind a young relative that one should take good care of the elderly.', scene: 'family', text: true, item: 'g:monoda' }),
  ];
}

const YOUNI2 = ['s_kikoeru_youni', 's_wasurenai_youni', 's_todoku_youni', 's_kaze_hikanai_youni'], YOUNIIU = ['s_hayaku_kuru_youni', 's_denwa_youni', 's_yameru_youni', 's_tetsudau_youni'];
const PPOI = ['s_kodomoppoi', 's_wasureppoi', 's_netsuppoi', 's_shiroppoi'], GACHI = ['s_byouki_gachi', 's_okure_gachi', 's_wasure_gachi', 's_kumori_gachi'];
const TOORI = ['s_iwareta_toori', 's_setsumeisho_toori', 's_yotei_doori', 's_omotta_toori'], TSUIDE = ['s_kaimono_tsuideni', 's_sanpo_tsuideni', 's_tsuideni_onegai', 's_dekakeru_tsuideni'];
const J78 = [...'頼伝届'], J79 = [...'熱薬治'], J80 = [...'忘注意'], W29 = ['todokimasu', 'tanomimasu', 'tsutaemasu', 'naorimasu', 'chuui', 'riyuu', 'himitsu', 'setsumei'];
function chapter120(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['todokimasu'], ['okurimasu'], 'youni2', YOUNI2, [
    practise(choose({ tag: 'read', item: 'g:youni2', cols: 1, prompt: 'I’ll make a note SO THAT I don’t forget: わすれない ＿ メモします', opts: [{ jp: 'ように', ok: true }, { jp: 'ために' }, { jp: 'ので' }], ok: 'Correct. Not forgetting isn’t a direct action, so ように.', no: 'With ない forms and things you can’t control: ように.' })),
    choose({ tag: 'read', item: 'g:youni2', cols: 1, prompt: 'Speak loudly so everyone CAN hear: みんなに ＿ ように', opts: [{ jp: 'きこえる', ok: true }, { jp: 'きく' }, { jp: 'きいて' }], ok: 'Correct. Hearing just happens: きこえる ように.', no: 'Hearing happens by itself: きこえる ように.' })],
    sayIt({ id: 's_kaze_hikanai_youni', cue: 'Your friend is heading out into the cold. Tell them to take care not to catch a cold.', scene: 'scarf', text: true, item: 'g:youni2' }));
  if (n === 1) return gStep(['tanomimasu'], ['todokimasu'], 'youniiu', YOUNIIU, [
    practise(choose({ tag: 'read', item: 'g:youniiu', cols: 1, prompt: 'I was told TO come early: はやく くる ＿ いわれました', opts: [{ jp: 'ように', ok: true }, { jp: 'と' }, { jp: 'ことに' }], ok: 'Correct. Reporting an instruction: ように いわれました.', no: 'An instruction: くる ように いわれました.' })),
    choose({ tag: 'read', item: 'g:youniiu', cols: 1, prompt: 'ともだちに てつだって くれる ように たのみました means…', opts: [{ jp: 'I asked my friend to help me', ok: true }, { jp: 'My friend asked me to help' }], ok: 'Correct. ように たのむ: ask someone to do something.', no: 'You did the asking: I asked my friend to help.' })],
    sayIt({ id: 's_yameru_youni', cue: 'Explain why you quit smoking: the doctor told you to.', scene: 'doctor', text: true, item: 'g:youniiu' }));
  if (n === 2) return kanjiStep(J78, [...J75, ...J76, ...J77], ['tsutaemasu'], ['tanomimasu', 'todokimasu'], base);
  return [
    practise(about('r_dengon', 'read', 'Who is the note for?', 'Mika', ['Aya', 'Kenji'])), about('r_dengon', 'read', 'Who phoned?', 'Aya', ['Mika’s mother', 'The boss']),
    about('r_dengon', 'hear', 'What should Mika do?', 'Come early to the meeting', ['Call Aya back', 'Bring the report']),
    dialogue('Pass it on.', [['Aya', 'f', 's_denwa_youni'], ['Kenji', 'm', 's_wasurenai_youni'], ['Aya', 'f', 's_todoku_youni'], ['Kenji', 'm', 's_hayaku_kuru_youni']]),
    ...shuffle<Card>([
      recallSound(pick(J78, 1)[0]), recallLetter(pick(J78, 1)[0]), writeKana(pick(J78, 1)[0], 'free'),
      spell('todokimasu', 'audio'), spell('tanomimasu', 'pic'), spell('tsutaemasu', 'audio'),
      buildLine(pick(YOUNI2, 1)[0], YOUNI2, 'g:youni2'), meaningOf(pick(YOUNIIU, 1)[0], YOUNIIU, 'g:youniiu'), buildLine(pick(YOUNIIU, 1)[0], YOUNIIU, 'g:youniiu'),
    ]),
    sayIt({ id: 's_tetsudau_youni', cue: 'Last one: say you asked your friend to help you move.', scene: 'moving', text: true, item: 'g:youniiu' }),
  ];
}
function chapter121(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'ppoi', PPOI, [
    practise(choose({ tag: 'read', item: 'g:ppoi', cols: 1, prompt: 'Which means “forgetful”?', opts: [{ jp: 'わすれっぽい', ok: true }, { jp: 'わすれがち' }, { jp: 'わすれた' }], ok: 'Correct. っぽい describes what someone is like.', no: 'A forgetful person: わすれっぽい.' })),
    choose({ tag: 'read', item: 'g:ppoi', cols: 1, prompt: 'かれは こどもっぽいです. Is that a compliment?', opts: [{ jp: 'Not really: it means childish', ok: true }, { jp: 'Yes: it means young-looking' }], ok: 'Correct. っぽい often sounds a little negative.', no: 'こどもっぽい means childish, not a compliment.' })],
    sayIt({ id: 's_netsuppoi', cue: 'Phone your boss in the morning. Say you feel a bit feverish.', scene: 'phone', text: true, item: 'g:ppoi' }));
  if (n === 1) return gStep([], [], 'gachi', GACHI, [
    practise(choose({ tag: 'read', item: 'g:gachi', cols: 1, prompt: 'The bus TENDS TO be late on snowy days: バスは ゆきの ひは おくれ＿です', opts: [{ jp: 'がち', ok: true }, { jp: 'っぽい' }, { jp: 'ばかり' }], ok: 'Correct. ます-stem + がち: tends to.', no: 'Tends to: おくれがち.' })),
    formQ('g:gachi', 'tends-to form', 'わすれます', 'わすれがち', ['わすれるがち', 'わすれてがち'])],
    sayIt({ id: 's_wasure_gachi', cue: 'Explain to your doctor: when you are busy, you tend to forget to eat.', scene: 'doctor', text: true, item: 'g:gachi' }));
  if (n === 2) return kanjiStep(J79, [...J76, ...J77, ...J78], ['naorimasu'], ['netsu', 'kusuri'], base);
  return [
    practise(about('r_kaze', 'read', 'How does Aya feel?', 'A bit feverish', ['Fine', 'Very tired'])), about('r_kaze', 'read', 'What was she like as a child?', 'Often ill', ['Very strong', 'Always busy']),
    about('r_kaze', 'hear', 'What did the doctor tell her?', 'Take medicine and sleep well', ['Go to hospital', 'Eat more']),
    dialogue('Sick day.', [['Aya', 'f', 's_byouki_gachi'], ['Kenji', 'm', 's_wasureppoi'], ['Aya', 'f', 's_kumori_gachi'], ['Kenji', 'm', 's_kodomoppoi']]),
    ...shuffle<Card>([
      recallSound(pick(J79, 1)[0]), recallLetter(pick([...J78, ...J79], 1)[0]), writeKana(pick(J79, 1)[0], 'free'),
      spell('naorimasu', 'audio'), spell('netsu', 'pic'), spell('kusuri', 'audio'),
      buildLine(pick(PPOI, 1)[0], PPOI, 'g:ppoi'), meaningOf(pick(GACHI, 1)[0], GACHI, 'g:gachi'), buildLine(pick(GACHI, 1)[0], GACHI, 'g:gachi'),
    ]),
    sayIt({ id: 's_byouki_gachi', cue: 'Last one: tell a friend that as a child you were often ill.', scene: 'sickbed', text: true, item: 'g:gachi' }),
  ];
}
function chapter122(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['chuui'], ['naorimasu'], 'toori', TOORI, [
    practise(choose({ tag: 'read', item: 'g:toori', cols: 1, prompt: 'I did AS I WAS TOLD: いわれた ＿に しました', opts: [{ jp: 'とおり', ok: true }, { jp: 'まま' }, { jp: 'ように' }], ok: 'Correct. とおりに: exactly as.', no: 'Exactly as: いわれた とおりに.' })),
    choose({ tag: 'read', item: 'g:toori', cols: 1, prompt: 'It finished ON SCHEDULE: よてい＿に おわりました', opts: [{ jp: 'どおり', ok: true }, { jp: 'の とおり' }, { jp: 'とおり' }], ok: 'Correct. Joined straight to a noun, とおり becomes どおり.', no: 'Joined to a noun, it becomes どおり: よていどおり.' })],
    sayIt({ id: 's_omotta_toori', cue: 'Your friend asks how the test was. Say that, just as you thought, it was hard.', scene: 'exam', text: true, item: 'g:toori' }));
  if (n === 1) return gStep([], [], 'tsuideni', TSUIDE, [
    practise(choose({ tag: 'read', item: 'g:tsuideni', cols: 1, prompt: 'While out shopping: かいもの＿ ついでに', opts: [{ jp: 'の', ok: true }, { jp: 'を' }, { jp: 'に' }], ok: 'Correct. Noun + の + ついでに.', no: 'A noun takes の: かいものの ついでに.' })),
    choose({ tag: 'read', item: 'g:tsuideni', cols: 1, prompt: 'ついでに これも おねがいします means…', opts: [{ jp: 'While you’re at it, this too please', ok: true }, { jp: 'Please do this one next time' }], ok: 'Correct. ついでに: since you’re doing that anyway.', no: 'ついでに: while you’re at it.' })],
    sayIt({ id: 's_dekakeru_tsuideni', cue: 'Your flatmate is going out. Ask them to take the rubbish out on their way.', scene: 'exitdoor', text: true, item: 'g:tsuideni' }));
  if (n === 2) return kanjiStep(J80, [...J77, ...J78, ...J79], [], ['wasuremasu', 'chuui'], base);
  return [
    practise(about('r_tsuideni', 'read', 'Where did Mika drop by?', 'The post office', ['The bank', 'The station'])), about('r_tsuideni', 'read', 'Who did she send a parcel to?', 'Her mother', ['Aya', 'Her brother']),
    about('r_tsuideni', 'hear', 'When will it arrive?', 'By the day after tomorrow', ['Tomorrow', 'Next week']),
    dialogue('Errands.', [['Mika', 'f', 's_kaimono_tsuideni'], ['Kenji', 'm', 's_sanpo_tsuideni'], ['Mika', 'f', 's_setsumeisho_toori'], ['Kenji', 'm', 's_yotei_doori']]),
    ...shuffle<Card>([
      recallSound(pick(J80, 1)[0]), recallLetter(pick([...J79, ...J80], 1)[0]), writeKana(pick(J80, 1)[0], 'free'),
      spell('chuui', 'audio'), spell('wasuremasu', 'pic'), spell('todokimasu', 'audio'),
      buildLine(pick(TOORI, 1)[0], TOORI, 'g:toori'), meaningOf(pick(TSUIDE, 1)[0], TSUIDE, 'g:tsuideni'), buildLine(pick(TSUIDE, 1)[0], TSUIDE, 'g:tsuideni'),
    ]),
    sayIt({ id: 's_iwareta_toori', cue: 'Last one: your boss asks how you did it. Say you did as you were told.', scene: 'office', text: true, item: 'g:toori' }),
  ];
}
function chapter123(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_dengon', 'read', 'Why should Mika come early?', 'So she won’t be late for the meeting', ['To help Aya', 'To meet the boss'])), q('r_dengon', 'read', 'Why did Kenji write a note?', 'So he wouldn’t forget', ['Mika asked him to', 'He was going out']),
    practise(q('r_kaze', 'read', 'Is Aya going to work today?', 'No, she’s resting', ['Yes', 'Only in the afternoon'])), q('r_kaze', 'read', 'How has she been lately?', 'Well', ['Often ill', 'Busy']),
    practise(q('r_tsuideni', 'read', 'How did Mika wrap the parcel?', 'Carefully, as she was told', ['Quickly', 'She didn’t'])), q('r_tsuideni', 'read', 'Why was she out?', 'Shopping', ['Walking', 'Work']),
  ];
  if (n === 1) return [
    practise(q('r_dengon', 'hear', 'Who wrote the note?', 'Kenji', ['Aya', 'Mika'])), q('r_kaze', 'hear', 'Since when has Aya felt feverish?', 'This morning', ['Yesterday', 'Last week']),
    practise(q('r_tsuideni', 'hear', 'What did Mika send?', 'A parcel', ['A letter', 'Flowers'])), q('r_kaze', 'hear', 'Why is she resting?', 'To get better quickly', ['It’s a holiday', 'She’s bored']),
    meaningOf(pick(YOUNI2, 1)[0], YOUNI2, 'g:youni2'), meaningOf(pick(PPOI, 1)[0], PPOI, 'g:ppoi'), meaningOf(pick(TOORI, 1)[0], TOORI, 'g:toori'), meaningOf(pick(TSUIDE, 1)[0], TSUIDE, 'g:tsuideni'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_tsuideni_onegai'], ['Kenji', 'm', 's_okure_gachi'], ['Aya', 'f', 's_shiroppoi'], ['Kenji', 'm', 's_kikoeru_youni']]),
    practise(buildLine('s_wasurenai_youni', YOUNI2, 'g:youni2')), buildLine('s_denwa_youni', YOUNIIU, 'g:youniiu'), buildLine('s_okure_gachi', GACHI, 'g:gachi'),
    sayIt({ id: 's_todoku_youni', cue: 'Tell the post office clerk you’re sending it today so it arrives by tomorrow.', scene: 'postbox', text: true, item: 'g:youni2' }),
    sayIt({ id: 's_hayaku_kuru_youni', cue: 'Explain why you’re up early: you were told to come early tomorrow.', scene: 'clock', text: true, item: 'g:youniiu' }),
    sayIt({ id: 's_wasureppoi', cue: 'Sigh that you have become forgetful lately.', scene: 'forget', text: true, item: 'g:ppoi' }),
    sayIt({ id: 's_sanpo_tsuideni', cue: 'Hand your flatmate a bag. Say you picked up bread while out for a walk.', scene: 'bread', text: true, item: 'g:tsuideni' }),
  ];
  const J = [...J78, ...J79, ...J80];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W29.slice(0, 5), 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(YOUNI2, 1)[0], YOUNI2, 'g:youni2'), meaningOf(pick(YOUNIIU, 1)[0], YOUNIIU, 'g:youniiu'), buildLine(pick(PPOI, 1)[0], PPOI, 'g:ppoi'), meaningOf(pick(GACHI, 1)[0], GACHI, 'g:gachi'),
      buildLine(pick(TOORI, 1)[0], TOORI, 'g:toori'), meaningOf(pick(TSUIDE, 1)[0], TSUIDE, 'g:tsuideni'),
    ]),
    sayIt({ id: 's_kikoeru_youni', cue: 'Last one: in a meeting, ask the speaker to talk loudly so everyone can hear.', scene: 'meeting', text: true, item: 'g:youni2' }),
  ];
}

const SAICHUU = ['s_kaigi_saichuu', 's_shokuji_saichuu', 's_hanashi_saichuu', 's_ima_saichuu'], TOSHITE = ['s_daihyou_toshite', 's_shumi_toshite', 's_ryuugakusei_toshite', 's_tomodachi_toshite'];
const TAISHITE = ['s_sensei_nitaishite', 's_shitsumon_nitaishite', 's_keikaku_nitaishite', 's_ani_nitaishite'], NIYOTTE = ['s_hito_niyotte', 's_kuni_niyotte', 's_tenki_niyotte', 's_sakka_niyotte'];
const WARINI = ['s_yasui_warini', 's_toshi_warini', 's_benkyou_warini', 's_hajimete_warini'], KURAI = ['s_nakitai_kurai', 's_gofun_kurai', 's_kanojo_kurai', 's_kaiwa_kurai'];
const J81 = [...'対反賛'], J82 = [...'例種類'], J83 = [...'割程度'], W30 = ['giron', 'daihyou', 'hantai', 'sansei', 'tatoeba', 'shurui', 'waribiki', 'teido'];
function chapter124(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['giron'], ['kaigi'], 'saichuu', SAICHUU, [
    practise(choose({ tag: 'read', item: 'g:saichuu', cols: 1, prompt: 'RIGHT IN THE MIDDLE of dinner: しょくじ＿ さいちゅうに', opts: [{ jp: 'の', ok: true }, { jp: 'を' }, { jp: 'に' }], ok: 'Correct. Noun + の + さいちゅうに.', no: 'A noun takes の: しょくじの さいちゅうに.' })),
    formQ('g:saichuu', 'in-the-middle form', 'はなします', 'はなして いる さいちゅうに', ['はなす さいちゅうに', 'はなした さいちゅうに'])],
    sayIt({ id: 's_ima_saichuu', cue: 'Your friend wants an answer now. Say you are in the middle of thinking about it.', scene: 'think', text: true, item: 'g:saichuu' }));
  if (n === 1) return gStep(['daihyou'], ['giron'], 'toshite', TOSHITE, [
    practise(choose({ tag: 'read', item: 'g:toshite', cols: 1, prompt: 'I came AS an exchange student: りゅうがくせい＿ して きました', opts: [{ jp: 'と', ok: true }, { jp: 'に' }, { jp: 'で' }], ok: 'Correct. Noun + として: in the role of.', no: 'In the role of: りゅうがくせいと して.' })),
    choose({ tag: 'read', item: 'g:toshite', cols: 1, prompt: 'しゅみと して えを かいて います means…', opts: [{ jp: 'I paint as a hobby', ok: true }, { jp: 'My hobby is to look at paintings' }, { jp: 'I paint with my hobby group' }], ok: 'Correct. として: as, in the role of.', no: 'として gives the role: as a hobby.' })],
    sayIt({ id: 's_tomodachi_toshite', cue: 'You need to say something hard to a friend. Begin: I’m saying this as a friend.', scene: 'friends', text: true, item: 'g:toshite' }));
  if (n === 2) return kanjiStep(J81, [...J78, ...J79, ...J80], ['hantai', 'sansei'], ['daihyou'], base);
  return [
    practise(about('r_kaigi', 'read', 'What did they discuss?', 'A new plan', ['The budget', 'A new boss'])), about('r_kaigi', 'read', 'Did everyone agree?', 'No, some were against it', ['Yes, everyone', 'Nobody agreed']),
    about('r_kaigi', 'hear', 'What happened during his talk?', 'His phone rang', ['The lights went out', 'Someone left']),
    dialogue('After the meeting.', [['Kenji', 'm', 's_kaigi_saichuu'], ['Aya', 'f', 's_keikaku_nitaishite'], ['Kenji', 'm', 's_daihyou_toshite'], ['Aya', 'f', 's_hanashi_saichuu']]),
    ...shuffle<Card>([
      recallSound(pick(J81, 1)[0]), recallLetter(pick(J81, 1)[0]), writeKana(pick(J81, 1)[0], 'free'),
      spell('giron', 'audio'), spell('daihyou', 'pic'), spell('hantai', 'audio'),
      buildLine(pick(SAICHUU, 1)[0], SAICHUU, 'g:saichuu'), meaningOf(pick(TOSHITE, 1)[0], TOSHITE, 'g:toshite'), buildLine(pick(TOSHITE, 1)[0], TOSHITE, 'g:toshite'),
    ]),
    sayIt({ id: 's_shokuji_saichuu', cue: 'Last one: tell a friend there was an earthquake in the middle of dinner.', scene: 'dining', text: true, item: 'g:saichuu' }),
  ];
}
function chapter125(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'nitaishite', TAISHITE, [
    practise(choose({ tag: 'read', item: 'g:nitaishite', cols: 1, prompt: 'Rude TOWARDS the teacher: せんせいに ＿ しつれいです', opts: [{ jp: 'たいして', ok: true }, { jp: 'よって' }, { jp: 'として' }], ok: 'Correct. に たいして: directed towards.', no: 'Directed towards: せんせいに たいして.' })),
    choose({ tag: 'read', item: 'g:nitaishite', cols: 1, prompt: 'あには まじめなのに たいして、おとうとは あそんで ばかりです means…', opts: [{ jp: 'My older brother is serious, whereas my younger brother just plays', ok: true }, { jp: 'My older brother is serious towards my younger brother' }], ok: 'Correct. のに たいして contrasts two things.', no: 'のに たいして means whereas.' })],
    sayIt({ id: 's_shitsumon_nitaishite', cue: 'Your teacher asks what you did. Say you answered the question.', scene: 'question', text: true, item: 'g:nitaishite' }));
  if (n === 1) return gStep(['tatoeba'], ['sansei'], 'niyotte', NIYOTTE, [
    practise(choose({ tag: 'read', item: 'g:niyotte', cols: 1, prompt: 'It DIFFERS from country to country: くにに ＿ ちがいます', opts: [{ jp: 'よって', ok: true }, { jp: 'たいして' }, { jp: 'ついて' }], ok: 'Correct. に よって: depending on.', no: 'Depending on: くにに よって.' })),
    choose({ tag: 'read', item: 'g:niyotte', cols: 1, prompt: 'この ほんは ゆうめいな さっかに よって かかれました means…', opts: [{ jp: 'This book was written by a famous author', ok: true }, { jp: 'This book depends on a famous author' }, { jp: 'A famous author wrote about this book' }], ok: 'Correct. With a passive, に よって names who did it.', no: 'With a passive, に よって means by.' })],
    sayIt({ id: 's_tenki_niyotte', cue: 'Your friend asks about the picnic. Say you’ll change the plan depending on the weather.', scene: 'weather', text: true, item: 'g:niyotte' }));
  if (n === 2) return kanjiStep(J82, [...J79, ...J80, ...J81], ['shurui'], ['tatoeba'], base);
  return [
    practise(about('r_chigai', 'read', 'What is Aya’s brother like?', 'Serious', ['Lazy', 'Funny'])), about('r_chigai', 'read', 'What is Aya like?', 'Laid-back', ['Serious', 'Shy']),
    about('r_chigai', 'hear', 'Why is the world interesting, says Aya?', 'There are all kinds of people', ['There is a lot to see', 'People are kind']),
    dialogue('Brothers and sisters.', [['Aya', 'f', 's_ani_nitaishite'], ['Kenji', 'm', 's_hito_niyotte'], ['Aya', 'f', 's_kuni_niyotte'], ['Kenji', 'm', 's_sensei_nitaishite']]),
    ...shuffle<Card>([
      recallSound(pick(J82, 1)[0]), recallLetter(pick([...J81, ...J82], 1)[0]), writeKana(pick(J82, 1)[0], 'free'),
      spell('tatoeba', 'audio'), spell('shurui', 'pic'), spell('sansei', 'audio'),
      buildLine(pick(TAISHITE, 1)[0], TAISHITE, 'g:nitaishite'), meaningOf(pick(NIYOTTE, 1)[0], NIYOTTE, 'g:niyotte'), buildLine(pick(NIYOTTE, 1)[0], NIYOTTE, 'g:niyotte'),
    ]),
    sayIt({ id: 's_hito_niyotte', cue: 'Last one: two friends argue about the best way to study. Say ways of thinking differ from person to person.', scene: 'opinion', text: true, item: 'g:niyotte' }),
  ];
}
function chapter126(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['waribiki'], ['shurui'], 'warini', WARINI, [
    practise(choose({ tag: 'read', item: 'g:warini', cols: 1, prompt: 'She looks young FOR her age: とし＿ わりに わかく みえます', opts: [{ jp: 'の', ok: true }, { jp: 'に' }, { jp: 'を' }], ok: 'Correct. Noun + の + わりに.', no: 'A noun takes の: としの わりに.' })),
    choose({ tag: 'read', item: 'g:warini', cols: 1, prompt: 'べんきょうした わりに てんすうが ひくかったです means…', opts: [{ jp: 'For all I studied, my score was low', ok: true }, { jp: 'I studied because my score was low' }, { jp: 'I studied a little, so my score was low' }], ok: 'Correct. わりに: not what you’d expect.', no: 'わりに: the result doesn’t match what you’d expect.' })],
    sayIt({ id: 's_hajimete_warini', cue: 'Your friend tries pottery for the first time. Say they’re good for a first-timer.', scene: 'hobby', text: true, item: 'g:warini' }));
  if (n === 1) return gStep(['teido'], ['waribiki'], 'kurai', KURAI, [
    practise(choose({ tag: 'read', item: 'g:kurai', cols: 1, prompt: 'SO tired I could cry: なきたい ＿ つかれました', opts: [{ jp: 'くらい', ok: true }, { jp: 'わりに' }, { jp: 'ように' }], ok: 'Correct. くらい marks degree.', no: 'So much that: なきたい くらい.' })),
    choose({ tag: 'read', item: 'g:kurai', cols: 1, prompt: 'えきまで ごふんくらいです means…', opts: [{ jp: 'It’s about five minutes to the station', ok: true }, { jp: 'It’s at least five minutes to the station' }, { jp: 'The station is five minutes late' }], ok: 'Correct. With a number, くらい means about.', no: 'With a number, くらい means about.' })],
    sayIt({ id: 's_kaiwa_kurai', cue: 'Someone asks how good your Japanese is. Say modestly that you can only manage simple conversation.', scene: 'chat', text: true, item: 'g:kurai' }));
  if (n === 2) return kanjiStep(J83, [...J80, ...J81, ...J82], [], ['waribiki', 'teido'], base);
  return [
    practise(about('r_kaimono', 'read', 'What did Mika buy?', 'Clothes', ['Shoes', 'Food'])), about('r_kaimono', 'read', 'What was the shop like?', 'So crowded you could barely walk', ['Empty', 'Closed']),
    about('r_kaimono', 'hear', 'Why were the clothes cheap?', 'They were discounted', ['They were old', 'They were second-hand']),
    dialogue('At the sale.', [['Mika', 'f', 's_yasui_warini'], ['Kenji', 'm', 's_toshi_warini'], ['Mika', 'f', 's_nakitai_kurai'], ['Kenji', 'm', 's_gofun_kurai']]),
    ...shuffle<Card>([
      recallSound(pick(J83, 1)[0]), recallLetter(pick([...J82, ...J83], 1)[0]), writeKana(pick(J83, 1)[0], 'free'),
      spell('waribiki', 'audio'), spell('teido', 'pic'), spell('shurui', 'audio'),
      buildLine(pick(WARINI, 1)[0], WARINI, 'g:warini'), meaningOf(pick(KURAI, 1)[0], KURAI, 'g:kurai'), buildLine(pick(KURAI, 1)[0], KURAI, 'g:kurai'),
    ]),
    sayIt({ id: 's_kanojo_kurai', cue: 'Last one: your classmate speaks beautifully. Say you want to get as good at Japanese as she is.', scene: 'classroom', text: true, item: 'g:kurai' }),
  ];
}
function chapter127(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kaigi', 'read', 'What was Kenji’s role?', 'The team’s representative', ['The boss', 'A guest'])), q('r_kaigi', 'read', 'How did he feel?', 'Embarrassed', ['Proud', 'Angry']),
    practise(q('r_chigai', 'read', 'Who is serious?', 'Aya’s older brother', ['Aya', 'Kenji'])), q('r_chigai', 'read', 'What differs from person to person?', 'Ways of thinking', ['Tastes in food', 'Jobs']),
    practise(q('r_kaimono', 'read', 'Where did Mika shop?', 'A new shop', ['The station', 'Online'])), q('r_kaimono', 'read', 'Were the clothes good?', 'Yes, for the price', ['No', 'Too expensive']),
  ];
  if (n === 1) return [
    practise(q('r_kaigi', 'hear', 'What rang?', 'His phone', ['The fire alarm', 'A bell'])), q('r_chigai', 'hear', 'What is Aya like?', 'Laid-back', ['Serious', 'Busy']),
    practise(q('r_kaimono', 'hear', 'When did Mika go shopping?', 'Yesterday', ['Today', 'Last week'])), q('r_kaigi', 'hear', 'Were people for or against?', 'Both', ['Only for', 'Only against']),
    meaningOf(pick(SAICHUU, 1)[0], SAICHUU, 'g:saichuu'), meaningOf(pick(TAISHITE, 1)[0], TAISHITE, 'g:nitaishite'), meaningOf(pick(WARINI, 1)[0], WARINI, 'g:warini'), meaningOf(pick(KURAI, 1)[0], KURAI, 'g:kurai'),
  ];
  if (n === 2) return [
    dialogue('Comparing notes.', [['Mika', 'f', 's_hajimete_warini'], ['Kenji', 'm', 's_shumi_toshite'], ['Aya', 'f', 's_kaiwa_kurai'], ['Kenji', 'm', 's_ryuugakusei_toshite']]),
    practise(buildLine('s_kaigi_saichuu', SAICHUU, 'g:saichuu')), buildLine('s_keikaku_nitaishite', TAISHITE, 'g:nitaishite'), buildLine('s_kuni_niyotte', NIYOTTE, 'g:niyotte'),
    sayIt({ id: 's_daihyou_toshite', cue: 'Introduce yourself at the meeting: you are presenting as the class representative.', scene: 'meeting', text: true, item: 'g:toshite' }),
    sayIt({ id: 's_sensei_nitaishite', cue: 'A classmate talks back to the teacher. Say that’s rude towards the teacher.', scene: 'classroom', text: true, item: 'g:nitaishite' }),
    sayIt({ id: 's_benkyou_warini', cue: 'Your test came back. Sigh: for all you studied, your score was low.', scene: 'exam', text: true, item: 'g:warini' }),
    sayIt({ id: 's_gofun_kurai', cue: 'A tourist asks how far the station is. Say it’s about five minutes.', scene: 'station', text: true, item: 'g:kurai' }),
  ];
  const J = [...J81, ...J82, ...J83];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W30, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SAICHUU, 1)[0], SAICHUU, 'g:saichuu'), meaningOf(pick(TOSHITE, 1)[0], TOSHITE, 'g:toshite'), buildLine(pick(TAISHITE, 1)[0], TAISHITE, 'g:nitaishite'), meaningOf(pick(NIYOTTE, 1)[0], NIYOTTE, 'g:niyotte'),
      buildLine(pick(WARINI, 1)[0], WARINI, 'g:warini'), meaningOf(pick(KURAI, 1)[0], KURAI, 'g:kurai'),
    ]),
    sayIt({ id: 's_nakitai_kurai', cue: 'Last one: after a long week, tell your friend you are so tired you could cry.', scene: 'tired', text: true, item: 'g:kurai' }),
  ];
}

const TSURETE = ['s_hi_nitsurete', 's_toshi_nitsurete', 's_jouzu_nitsurete', 's_yoru_nitsurete'], TOTAN = ['s_deta_totanni', 's_suwatta_totanni', 's_kao_totanni', 's_okita_totanni'];
const SEIDE = ['s_ame_no_seide', 's_kaze_no_seide', 's_watashi_no_seide', 's_nesugita_seide'], CHIGAINAI = ['s_tsukarete_chigainai', 's_yatta_chigainai', 's_yorokobu_chigainai', 's_yakusoku_chigainai'];
const WAKENI = ['s_yasumu_wakeni', 's_akirameru_wakeni', 's_hitori_wakeni', 's_iwanai_wakeni'], TAMARANAI = ['s_ureshikute_tamaranai', 's_aitakute_tamaranai', 's_samukute_tamaranai', 's_kekka_tamaranai'];
const J84 = [...'驚喜怖'], J85 = [...'残念疲'], J86 = [...'過去未'], W31 = ['kowai', 'odorokimasu', 'yorokobimasu', 'zannen', 'nigate', 'mirai', 'kako', 'tsukaremasu'];
function chapter128(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kowai'], ['teido'], 'nitsurete', TSURETE, [
    practise(choose({ tag: 'read', item: 'g:nitsurete', cols: 1, prompt: 'AS night came on, it got colder: よるに なる＿ つれて、さむく なりました', opts: [{ jp: 'に', ok: true }, { jp: 'と' }, { jp: 'を' }], ok: 'Correct. Dictionary form + に つれて.', no: 'It is に つれて: なるに つれて.' })),
    choose({ tag: 'read', item: 'g:nitsurete', cols: 1, prompt: 'としを とるに つれて、じかんが はやく かんじます means…', opts: [{ jp: 'As you get older, time feels faster', ok: true }, { jp: 'When you take time, you feel older' }, { jp: 'Old people feel time is fast' }], ok: 'Correct. Two changes moving together.', no: 'に つれて: as one thing changes, so does another.' })],
    sayIt({ id: 's_jouzu_nitsurete', cue: 'A friend asks if life in Japan is fun. Say that as your Japanese improved, life got more fun.', scene: 'chat', text: true, item: 'g:nitsurete' }));
  if (n === 1) return gStep(['odorokimasu'], ['kowai'], 'totanni', TOTAN, [
    practise(choose({ tag: 'read', item: 'g:totanni', cols: 1, prompt: 'The MOMENT I sat down: ＿ とたんに', opts: [{ jp: 'すわった', ok: true }, { jp: 'すわる' }, { jp: 'すわって' }], ok: 'Correct. とたんに takes the た form.', no: 'Use the た form: すわった とたんに.' })),
    formQ('g:totanni', 'the-moment form', 'おきます', 'おきた とたんに', ['おきる とたんに', 'おきて とたんに'])],
    sayIt({ id: 's_kao_totanni', cue: 'Explain why you laughed in the meeting: the moment you saw his face, you burst out laughing.', scene: 'laughing', text: true, item: 'g:totanni' }));
  if (n === 2) return kanjiStep(J84, [...J81, ...J82, ...J83], ['yorokobimasu'], ['kowai', 'odorokimasu'], base);
  return [
    practise(about('r_shiaibi', 'read', 'How did Kenji feel as the day came closer?', 'Nervous', ['Excited', 'Bored'])), about('r_shiaibi', 'read', 'What happened as he left home?', 'It started to rain', ['He fell over', 'His phone rang']),
    about('r_shiaibi', 'hear', 'How did he feel when they won?', 'Surprised, then delighted', ['Tired', 'Nothing special']),
    dialogue('Before the match.', [['Kenji', 'm', 's_hi_nitsurete'], ['Aya', 'f', 's_yorokobu_chigainai'], ['Kenji', 'm', 's_okita_totanni'], ['Aya', 'f', 's_deta_totanni']]),
    ...shuffle<Card>([
      recallSound(pick(J84, 1)[0]), recallLetter(pick(J84, 1)[0]), writeKana(pick(J84, 1)[0], 'free'),
      spell('kowai', 'audio'), spell('odorokimasu', 'pic'), spell('yorokobimasu', 'audio'),
      buildLine(pick(TSURETE, 1)[0], TSURETE, 'g:nitsurete'), meaningOf(pick(TOTAN, 1)[0], TOTAN, 'g:totanni'), buildLine(pick(TOTAN, 1)[0], TOTAN, 'g:totanni'),
    ]),
    sayIt({ id: 's_suwatta_totanni', cue: 'Last one: tell a friend that the moment you sat down, the phone rang.', scene: 'phone', text: true, item: 'g:totanni' }),
  ];
}
function chapter129(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['zannen'], ['yorokobimasu'], 'seide', SEIDE, [
    practise(choose({ tag: 'read', item: 'g:seide', cols: 1, prompt: 'The match was off BECAUSE OF the rain: あめの ＿、しあいが ちゅうしに なりました', opts: [{ jp: 'せいで', ok: true }, { jp: 'おかげで' }, { jp: 'ために' }], ok: 'Correct. A bad result: せいで.', no: 'For something bad, with blame: せいで.' })),
    choose({ tag: 'read', item: 'g:seide', cols: 1, prompt: 'Which is right for a GOOD result?', opts: [{ jp: 'せんせいの おかげで ごうかくしました', ok: true }, { jp: 'せんせいの せいで ごうかくしました' }], ok: 'Correct. Good results take おかげで.', no: 'せいで blames. For good results, use おかげで.' })],
    sayIt({ id: 's_nesugita_seide', cue: 'You slept twelve hours. Groan that you have a headache from sleeping too much.', scene: 'sleep', text: true, item: 'g:seide' }));
  if (n === 1) return gStep(['nigate'], ['zannen'], 'nichigainai', CHIGAINAI, [
    practise(choose({ tag: 'read', item: 'g:nichigainai', cols: 1, prompt: 'She MUST be tired: つかれて いる＿ ちがいありません', opts: [{ jp: 'に', ok: true }, { jp: 'が' }, { jp: 'と' }], ok: 'Correct. Plain form + に ちがいない.', no: 'It is に ちがいない: いるに ちがいありません.' })),
    choose({ tag: 'read', item: 'g:nichigainai', cols: 1, prompt: 'How sure is おかあさんは よろこぶに ちがいありません?', opts: [{ jp: 'Very sure: she’s bound to be delighted', ok: true }, { jp: 'Not sure: she might be delighted' }], ok: 'Correct. に ちがいない is stronger than だろう.', no: 'に ちがいない means you’re very sure.' })],
    sayIt({ id: 's_yakusoku_chigainai', cue: 'Your friend is an hour late. Say he must have forgotten your plans.', scene: 'clock', text: true, item: 'g:nichigainai' }));
  if (n === 2) return kanjiStep(J85, [...J82, ...J83, ...J84], [], ['zannen', 'tsukaremasu'], base);
  return [
    practise(about('r_make', 'read', 'Did Aya’s team win?', 'No, they lost', ['Yes', 'It was a draw'])), about('r_make', 'read', 'Why did Aya want to cry?', 'She thought it was her fault', ['She was hurt', 'She was tired']),
    about('r_make', 'hear', 'What did the coach say?', 'Everyone must have been tired; it’s nobody’s fault', ['Aya should practise more', 'They will win next time']),
    dialogue('After the loss.', [['Aya', 'f', 's_watashi_no_seide'], ['Kenji', 'm', 's_tsukarete_chigainai'], ['Aya', 'f', 's_kaze_no_seide'], ['Kenji', 'm', 's_ame_no_seide']]),
    ...shuffle<Card>([
      recallSound(pick(J85, 1)[0]), recallLetter(pick([...J84, ...J85], 1)[0]), writeKana(pick(J85, 1)[0], 'free'),
      spell('zannen', 'audio'), spell('nigate', 'pic'), spell('tsukaremasu', 'audio'),
      buildLine(pick(SEIDE, 1)[0], SEIDE, 'g:seide'), meaningOf(pick(CHIGAINAI, 1)[0], CHIGAINAI, 'g:nichigainai'), buildLine(pick(CHIGAINAI, 1)[0], CHIGAINAI, 'g:nichigainai'),
    ]),
    sayIt({ id: 's_yatta_chigainai', cue: 'Last one: someone ate your cake. Point and say that person must have done it.', scene: 'cake', text: true, item: 'g:nichigainai' }),
  ];
}
function chapter130(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mirai'], ['nigate'], 'wakeniwaikanai', WAKENI, [
    practise(choose({ tag: 'read', item: 'g:wakeniwaikanai', cols: 1, prompt: 'It’s an important match, so I CAN’T VERY WELL skip it: やすむ わけには ＿', opts: [{ jp: 'いきません', ok: true }, { jp: 'ありません' }, { jp: 'なりません' }], ok: 'Correct. わけには いかない: duty, not ability.', no: 'It is わけには いきません.' })),
    choose({ tag: 'read', item: 'g:wakeniwaikanai', cols: 1, prompt: 'ほんとうの ことを いわない わけには いきません means…', opts: [{ jp: 'I have no choice but to tell the truth', ok: true }, { jp: 'I can’t tell the truth' }, { jp: 'There’s no reason to tell the truth' }], ok: 'Correct. Not saying it isn’t an option.', no: 'ない + わけには いかない: you have no choice but to.' })],
    sayIt({ id: 's_hitori_wakeni', cue: 'A small child wants to walk to the shop alone. Say you can’t let a child go alone.', scene: 'child', text: true, item: 'g:wakeniwaikanai' }));
  if (n === 1) return gStep(['kako'], ['mirai'], 'tetamaranai', TAMARANAI, [
    practise(choose({ tag: 'read', item: 'g:tetamaranai', cols: 1, prompt: 'UNBEARABLY cold: さむ＿ たまりません', opts: [{ jp: 'くて', ok: true }, { jp: 'い' }, { jp: 'く' }], ok: 'Correct. い-adjective くて + たまらない.', no: 'Use the て form: さむくて たまりません.' })),
    formQ('g:tetamaranai', 'dying-to form', 'あいます', 'あいたくて たまりません', ['あいて たまりません', 'あいたい たまりません'])],
    sayIt({ id: 's_kekka_tamaranai', cue: 'Your exam results come out tomorrow. Say you can’t stop thinking about the result.', scene: 'exam', text: true, item: 'g:tetamaranai' }));
  if (n === 2) return kanjiStep(J86, [...J83, ...J84, ...J85], [], ['kako', 'mirai'], base);
  return [
    practise(about('r_mirai', 'read', 'What can’t you change, says Mika?', 'The past', ['The future', 'Other people'])), about('r_mirai', 'read', 'What is Mika dying to do?', 'Play in next year’s match', ['Watch the match', 'Become a coach']),
    about('r_mirai', 'hear', 'Will she give up?', 'No, she can’t now', ['Maybe', 'Yes']),
    dialogue('Next year.', [['Mika', 'f', 's_akirameru_wakeni'], ['Kenji', 'm', 's_yasumu_wakeni'], ['Mika', 'f', 's_ureshikute_tamaranai'], ['Kenji', 'm', 's_aitakute_tamaranai']]),
    ...shuffle<Card>([
      recallSound(pick(J86, 1)[0]), recallLetter(pick([...J85, ...J86], 1)[0]), writeKana(pick(J86, 1)[0], 'free'),
      spell('mirai', 'audio'), spell('kako', 'pic'), spell('kowai', 'audio'),
      buildLine(pick(WAKENI, 1)[0], WAKENI, 'g:wakeniwaikanai'), meaningOf(pick(TAMARANAI, 1)[0], TAMARANAI, 'g:tetamaranai'), buildLine(pick(TAMARANAI, 1)[0], TAMARANAI, 'g:tetamaranai'),
    ]),
    sayIt({ id: 's_samukute_tamaranai', cue: 'Last one: you’re waiting at a bus stop in winter. Say it’s unbearably cold.', scene: 'weather', text: true, item: 'g:tetamaranai' }),
  ];
}
function chapter131(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shiaibi', 'read', 'What did Kenji do even though he was scared?', 'His best', ['Went home', 'Called in sick'])), q('r_shiaibi', 'read', 'Did his team win?', 'Yes', ['No', 'It was called off']),
    practise(q('r_make', 'read', 'Who said it was nobody’s fault?', 'The coach', ['Kenji', 'Aya’s mother'])), q('r_make', 'read', 'How did Aya feel?', 'Like crying', ['Angry', 'Relieved']),
    practise(q('r_mirai', 'read', 'What can you change?', 'The future', ['The past', 'Nothing'])), q('r_mirai', 'read', 'When is the match Mika wants to play?', 'Next year', ['Tomorrow', 'Next week']),
  ];
  if (n === 1) return [
    practise(q('r_shiaibi', 'hear', 'What was the weather on the day?', 'Rain', ['Sunny', 'Snow'])), q('r_make', 'hear', 'What must everyone have been?', 'Tired', ['Nervous', 'Ill']),
    practise(q('r_mirai', 'hear', 'Is Mika giving up?', 'No', ['Yes', 'She isn’t sure'])), q('r_shiaibi', 'hear', 'How did Kenji feel before the match?', 'Nervous', ['Calm', 'Sleepy']),
    meaningOf(pick(TSURETE, 1)[0], TSURETE, 'g:nitsurete'), meaningOf(pick(SEIDE, 1)[0], SEIDE, 'g:seide'), meaningOf(pick(WAKENI, 1)[0], WAKENI, 'g:wakeniwaikanai'), meaningOf(pick(TAMARANAI, 1)[0], TAMARANAI, 'g:tetamaranai'),
  ];
  if (n === 2) return [
    dialogue('The season ends.', [['Kenji', 'm', 's_toshi_nitsurete'], ['Aya', 'f', 's_nesugita_seide'], ['Mika', 'f', 's_iwanai_wakeni'], ['Kenji', 'm', 's_kekka_tamaranai']]),
    practise(buildLine('s_deta_totanni', TOTAN, 'g:totanni')), buildLine('s_tsukarete_chigainai', CHIGAINAI, 'g:nichigainai'), buildLine('s_yoru_nitsurete', TSURETE, 'g:nitsurete'),
    sayIt({ id: 's_hi_nitsurete', cue: 'Your exam is next week. Say that as the day draws near, you’re getting nervous.', scene: 'exam', text: true, item: 'g:nitsurete' }),
    sayIt({ id: 's_ame_no_seide', cue: 'Tell your friend the match was called off because of the rain.', scene: 'rain', text: true, item: 'g:seide' }),
    sayIt({ id: 's_akirameru_wakeni', cue: 'Your friend says to quit. Say you can’t give up now.', scene: 'running', text: true, item: 'g:wakeniwaikanai' }),
    sayIt({ id: 's_ureshikute_tamaranai', cue: 'You passed! Say you’re so happy you can hardly stand it.', scene: 'happy', text: true, item: 'g:tetamaranai' }),
  ];
  const J = [...J84, ...J85, ...J86];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W31, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TSURETE, 1)[0], TSURETE, 'g:nitsurete'), meaningOf(pick(TOTAN, 1)[0], TOTAN, 'g:totanni'), buildLine(pick(SEIDE, 1)[0], SEIDE, 'g:seide'), meaningOf(pick(CHIGAINAI, 1)[0], CHIGAINAI, 'g:nichigainai'),
      buildLine(pick(WAKENI, 1)[0], WAKENI, 'g:wakeniwaikanai'), meaningOf(pick(TAMARANAI, 1)[0], TAMARANAI, 'g:tetamaranai'),
    ]),
    sayIt({ id: 's_aitakute_tamaranai', cue: 'Last one: you’ve been abroad a year. Tell a friend you’re dying to see your family.', scene: 'family', text: true, item: 'g:tetamaranai' }),
  ];
}

const KANSHITE = ['s_kankyou_nikanshite', 's_kono_ken_nikanshite', 's_rekishi_nikanshite', 's_shiken_nikanshite'], KURABETE = ['s_kyonen_nikurabete', 's_toukyou_nikurabete', 's_mae_nikurabete', 's_ani_nikurabete'];
const KKE = ['s_kagi_kaketakke', 's_namae_nandakke', 's_shiken_itsudakke', 's_itta_kke'], KANOYOU = ['s_nanimo_kanoyouni', 's_shitteiru_kanoyouni', 's_haru_kanoyouni', 's_yume_kanoyouni'];
const PPANASHI = ['s_denki_tsukeppanashi', 's_mado_akeppanashi', 's_mizu_dashippanashi', 's_tachippanashi'], YOUGANAI = ['s_renraku_youganai', 's_naoshi_youganai', 's_iiyou_ga_nai', 's_shikata_ga_nai'];
const J87 = [...'調査資'], J88 = [...'戻返汚'], J89 = [...'環境窓'], W32 = ['chousa', 'shiryou', 'kankyou', 'modorimasu', 'kaeshimasu', 'yogoremasu', 'shikata', 'mado'];
function chapter132(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['chousa'], ['kako'], 'nikanshite', KANSHITE, [
    practise(choose({ tag: 'read', item: 'g:nikanshite', cols: 1, prompt: 'A book ON Japanese history: にほんの れきしに ＿ ほん', opts: [{ jp: 'かんする', ok: true }, { jp: 'かんして' }, { jp: 'かんしての' }], ok: 'Correct. Before a noun: に かんする.', no: 'Before a noun it becomes に かんする.' })),
    choose({ tag: 'read', item: 'g:nikanshite', cols: 1, prompt: 'Where are you most likely to see に かんして?', opts: [{ jp: 'In a report or formal email', ok: true }, { jp: 'In a text to a close friend' }], ok: 'Correct. It is a more formal について.', no: 'It is formal: reports, emails, announcements.' })],
    sayIt({ id: 's_kono_ken_nikanshite', cue: 'At the end of a meeting, say politely that you have a question about this matter.', scene: 'meeting', text: true, item: 'g:nikanshite' }));
  if (n === 1) return gStep(['kankyou'], ['chousa'], 'nikurabete', KURABETE, [
    practise(choose({ tag: 'read', item: 'g:nikurabete', cols: 1, prompt: 'COMPARED WITH Tokyo, it’s quiet here: とうきょうに ＿、ここは しずかです', opts: [{ jp: 'くらべて', ok: true }, { jp: 'たいして' }, { jp: 'よって' }], ok: 'Correct. に くらべて: compared with.', no: 'Compared with: に くらべて.' })),
    choose({ tag: 'read', item: 'g:nikurabete', cols: 1, prompt: 'まえに くらべて、にほんごが じょうずに なりました means…', opts: [{ jp: 'My Japanese has improved compared with before', ok: true }, { jp: 'I got good at Japanese before you did' }, { jp: 'Before, my Japanese was better' }], ok: 'Correct. Comparing now with the past.', no: 'まえに くらべて: compared with before.' })],
    sayIt({ id: 's_kyonen_nikurabete', cue: 'Fanning yourself in August, say that compared with last year, this year is hot.', scene: 'hot', text: true, item: 'g:nikurabete' }));
  if (n === 2) return kanjiStep(J87, [...J84, ...J85, ...J86], ['shiryou'], ['chousa'], base);
  return [
    practise(about('r_chousa', 'read', 'What did Kenji research?', 'The town’s environment', ['Japanese history', 'Train times'])), about('r_chousa', 'read', 'What has increased?', 'Cars', ['Rubbish', 'Trees']),
    about('r_chousa', 'hear', 'What will he do next week?', 'Make handouts and present', ['Go on a trip', 'Take an exam']),
    dialogue('Before the presentation.', [['Kenji', 'm', 's_kankyou_nikanshite'], ['Aya', 'f', 's_toukyou_nikurabete'], ['Kenji', 'm', 's_shiken_nikanshite'], ['Aya', 'f', 's_mae_nikurabete']]),
    ...shuffle<Card>([
      recallSound(pick(J87, 1)[0]), recallLetter(pick(J87, 1)[0]), writeKana(pick(J87, 1)[0], 'free'),
      spell('chousa', 'audio'), spell('kankyou', 'pic'), spell('shiryou', 'audio'),
      buildLine(pick(KANSHITE, 1)[0], KANSHITE, 'g:nikanshite'), meaningOf(pick(KURABETE, 1)[0], KURABETE, 'g:nikurabete'), buildLine(pick(KURABETE, 1)[0], KURABETE, 'g:nikurabete'),
    ]),
    sayIt({ id: 's_ani_nikurabete', cue: 'Last one: showing a family photo, say that compared with your older brother, you’re short.', scene: 'siblings', text: true, item: 'g:nikurabete' }),
  ];
}
function chapter133(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['modorimasu'], ['kankyou'], 'kke', KKE, [
    practise(choose({ tag: 'read', item: 'g:kke', cols: 1, prompt: 'WHEN was the exam again? しけんは いつ＿', opts: [{ jp: 'だっけ', ok: true }, { jp: 'ですか' }, { jp: 'かな' }], ok: 'Correct. だっけ: what was it again?', no: 'Trying to remember: いつだっけ.' })),
    choose({ tag: 'read', item: 'g:kke', cols: 1, prompt: 'Who would you say かぎ、かけたっけ to?', opts: [{ jp: 'Yourself or a close friend', ok: true }, { jp: 'Your boss in a meeting' }], ok: 'Correct. っけ is casual.', no: 'っけ is casual: yourself or friends.' })],
    sayIt({ id: 's_namae_nandakke', cue: 'You see someone you’ve met before. Whisper to your friend: what was that person’s name again?', scene: 'friends', text: true, item: 'g:kke' }));
  if (n === 1) return gStep(['kaeshimasu'], ['modorimasu'], 'kanoyouni', KANOYOU, [
    practise(choose({ tag: 'read', item: 'g:kanoyouni', cols: 1, prompt: 'He talks AS IF he knows: しって いる＿ ように はなします', opts: [{ jp: 'かの', ok: true }, { jp: 'の' }, { jp: 'か' }], ok: 'Correct. かの ように: as if.', no: 'As if: いるかの ように.' })),
    choose({ tag: 'read', item: 'g:kanoyouni', cols: 1, prompt: 'きょうは はるが きたかの ように あたたかいです. Has spring come?', opts: [{ jp: 'No, it only feels like it', ok: true }, { jp: 'Yes, it came today' }], ok: 'Correct. かの ように: it isn’t really so.', no: 'かの ように means it only seems so.' })],
    sayIt({ id: 's_yume_kanoyouni', cue: 'Tell a friend about meeting your favourite singer: it was as if you were dreaming.', scene: 'sing', text: true, item: 'g:kanoyouni' }));
  if (n === 2) return kanjiStep(J88, [...J85, ...J86, ...J87], ['yogoremasu'], ['modorimasu', 'kaeshimasu'], base);
  return [
    practise(about('r_kagi', 'read', 'What did Aya wonder?', 'Whether she had locked the door', ['Where her phone was', 'What time it was'])), about('r_kagi', 'read', 'Was the door locked?', 'Yes', ['No', 'She couldn’t tell']),
    about('r_kagi', 'hear', 'Where did she go afterwards?', 'Back to the station', ['To work', 'Home to bed']),
    dialogue('Running late.', [['Aya', 'f', 's_kagi_kaketakke'], ['Kenji', 'm', 's_itta_kke'], ['Aya', 'f', 's_shiken_itsudakke'], ['Kenji', 'm', 's_nanimo_kanoyouni']]),
    ...shuffle<Card>([
      recallSound(pick(J88, 1)[0]), recallLetter(pick([...J87, ...J88], 1)[0]), writeKana(pick(J88, 1)[0], 'free'),
      spell('modorimasu', 'audio'), spell('kaeshimasu', 'pic'), spell('yogoremasu', 'audio'),
      buildLine(pick(KKE, 1)[0], KKE, 'g:kke'), meaningOf(pick(KANOYOU, 1)[0], KANOYOU, 'g:kanoyouni'), buildLine(pick(KANOYOU, 1)[0], KANOYOU, 'g:kanoyouni'),
    ]),
    sayIt({ id: 's_shitteiru_kanoyouni', cue: 'Last one: complain about a colleague who talks as if he knows everything.', scene: 'office', text: true, item: 'g:kanoyouni' }),
  ];
}
function chapter134(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'ppanashi', PPANASHI, [
    practise(choose({ tag: 'read', item: 'g:ppanashi', cols: 1, prompt: 'I’d LEFT the water running: みずを だし＿に して いました', opts: [{ jp: 'っぱなし', ok: true }, { jp: 'たまま' }, { jp: 'ながら' }], ok: 'Correct. ます-stem + っぱなし.', no: 'Left running: だしっぱなし.' })),
    formQ('g:ppanashi', 'left-on form', 'つけます', 'つけっぱなし', ['つけるっぱなし', 'つけてっぱなし'])],
    sayIt({ id: 's_tachippanashi', cue: 'After a long shift at the shop, say you’re tired from standing all day.', scene: 'tired', text: true, item: 'g:ppanashi' }));
  if (n === 1) return gStep(['shikata'], ['kaeshimasu'], 'youganai', YOUGANAI, [
    practise(choose({ tag: 'read', item: 'g:youganai', cols: 1, prompt: 'There’s NO WAY to fix it: なおし＿が ありません', opts: [{ jp: 'よう', ok: true }, { jp: 'こと' }, { jp: 'わけ' }], ok: 'Correct. ます-stem + ようが ない.', no: 'No way to: なおしようが ありません.' })),
    choose({ tag: 'read', item: 'g:youganai', cols: 1, prompt: 'なんとも いいようが ありません means…', opts: [{ jp: 'I don’t know what to say', ok: true }, { jp: 'There’s nothing I want to say' }, { jp: 'You mustn’t say anything' }], ok: 'Correct. No way to put it into words.', no: 'It means there’s no way to say it: I don’t know what to say.' })],
    sayIt({ id: 's_naoshi_youganai', cue: 'A friend shows you a smashed phone. Say that when it’s this broken, there’s no way to fix it.', scene: 'broken', text: true, item: 'g:youganai' }));
  if (n === 2) return kanjiStep(J89, [...J86, ...J87, ...J88], [], ['kankyou', 'mado'], base);
  return [
    practise(about('r_denki', 'read', 'What had been left on?', 'The lights', ['The TV', 'The heater'])), about('r_denki', 'read', 'What else was left open?', 'The window', ['The door', 'The fridge']),
    about('r_denki', 'hear', 'How does Mika feel about it now?', 'It can’t be helped', ['Furious', 'She hasn’t noticed']),
    dialogue('Home again.', [['Mika', 'f', 's_mado_akeppanashi'], ['Kenji', 'm', 's_mizu_dashippanashi'], ['Mika', 'f', 's_shikata_ga_nai'], ['Kenji', 'm', 's_iiyou_ga_nai']]),
    ...shuffle<Card>([
      recallSound(pick(J89, 1)[0]), recallLetter(pick([...J88, ...J89], 1)[0]), writeKana(pick(J89, 1)[0], 'free'),
      spell('shikata', 'audio'), spell('mado', 'pic'), spell('kankyou', 'audio'),
      buildLine(pick(PPANASHI, 1)[0], PPANASHI, 'g:ppanashi'), meaningOf(pick(YOUGANAI, 1)[0], YOUGANAI, 'g:youganai'), buildLine(pick(YOUGANAI, 1)[0], YOUGANAI, 'g:youganai'),
    ]),
    sayIt({ id: 's_denki_tsukeppanashi', cue: 'Last one: leave a note for your flatmate asking them not to leave the lights on.', scene: 'memo', text: true, item: 'g:ppanashi' }),
  ];
}
function chapter135(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_chousa', 'read', 'Where did Kenji do his research?', 'At university', ['At work', 'At home'])), q('r_chousa', 'read', 'What has decreased?', 'Rubbish', ['Cars', 'People']),
    practise(q('r_kagi', 'read', 'When did Aya start to worry?', 'After leaving home', ['At work', 'At night'])), q('r_kagi', 'read', 'How did she act afterwards?', 'As if nothing had happened', ['Very upset', 'Very tired']),
    practise(q('r_denki', 'read', 'Where had Mika been?', 'On a trip', ['At work', 'In hospital'])), q('r_denki', 'read', 'What was the room like?', 'Dirty', ['Tidy', 'Cold']),
  ];
  if (n === 1) return [
    practise(q('r_chousa', 'hear', 'Compared with when?', 'Ten years ago', ['Last year', 'Last month'])), q('r_kagi', 'hear', 'How did Aya go home?', 'In a hurry', ['Slowly', 'By taxi']),
    practise(q('r_denki', 'hear', 'Why does Mika say it can’t be helped?', 'It’s in the past', ['It wasn’t her fault', 'It was cheap'])), q('r_chousa', 'hear', 'What will Kenji make?', 'Handouts', ['A video', 'A poster']),
    meaningOf(pick(KANSHITE, 1)[0], KANSHITE, 'g:nikanshite'), meaningOf(pick(KKE, 1)[0], KKE, 'g:kke'), meaningOf(pick(PPANASHI, 1)[0], PPANASHI, 'g:ppanashi'), meaningOf(pick(YOUGANAI, 1)[0], YOUGANAI, 'g:youganai'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Kenji', 'm', 's_rekishi_nikanshite'], ['Aya', 'f', 's_haru_kanoyouni'], ['Mika', 'f', 's_renraku_youganai'], ['Kenji', 'm', 's_kyonen_nikurabete']]),
    practise(buildLine('s_kankyou_nikanshite', KANSHITE, 'g:nikanshite')), buildLine('s_kagi_kaketakke', KKE, 'g:kke'), buildLine('s_mado_akeppanashi', PPANASHI, 'g:ppanashi'),
    sayIt({ id: 's_toukyou_nikurabete', cue: 'A visitor asks about your town. Say that compared with Tokyo, it’s quiet here.', scene: 'town', text: true, item: 'g:nikurabete' }),
    sayIt({ id: 's_shiken_itsudakke', cue: 'Ask your classmate casually: when was the exam again?', scene: 'calendar', text: true, item: 'g:kke' }),
    sayIt({ id: 's_nanimo_kanoyouni', cue: 'Describe your friend after the argument: he laughed as if nothing had happened.', scene: 'laughing', text: true, item: 'g:kanoyouni' }),
    sayIt({ id: 's_shikata_ga_nai', cue: 'The last train has gone. Shrug: it can’t be helped.', scene: 'platform', text: true, item: 'g:youganai' }),
  ];
  const J = [...J87, ...J88, ...J89];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W32, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KANSHITE, 1)[0], KANSHITE, 'g:nikanshite'), meaningOf(pick(KURABETE, 1)[0], KURABETE, 'g:nikurabete'), buildLine(pick(KKE, 1)[0], KKE, 'g:kke'), meaningOf(pick(KANOYOU, 1)[0], KANOYOU, 'g:kanoyouni'),
      buildLine(pick(PPANASHI, 1)[0], PPANASHI, 'g:ppanashi'), meaningOf(pick(YOUGANAI, 1)[0], YOUGANAI, 'g:youganai'),
    ]),
    sayIt({ id: 's_renraku_youganai', cue: 'Last one: you lost your friend’s number. Say there’s no way to contact them.', scene: 'phone', text: true, item: 'g:youganai' }),
  ];
}

const SHITAGA = ['s_kisoku_nishitagatte', 's_setsumei_nishitagatte', 's_ue_nishitagatte', 's_nareru_nishitagatte'], HAJIME = ['s_shachou_wohajime', 's_toukyou_wohajime', 's_sushi_wohajime', 's_kazoku_wohajime'];
const MOBAMO = ['s_ame_mo_fureba', 's_uta_mo_utaeba', 's_ii_toki_mo', 's_suki_na_hito_mo'], KOTODA = ['s_yasumu_kotoda', 's_mainichi_kotoda', 's_kiku_kotoda', 's_shinpai_shinai_kotoda'];
const NAIKOTO = ['s_taberarenai_koto', 's_dekinai_koto', 's_wakaranai_koto', 's_ikenai_koto'], NARANAI = ['s_kokyou_naranai', 's_haha_shinpai_naranai', 's_sabishikute_naranai', 's_kuyashikute_naranai'];
const J90 = [...'規則従'], J91 = [...'技術慣'], J92 = [...'故郷懐'], W33 = ['kisoku', 'shitagaimasu', 'senpai', 'gijutsu', 'naremasu', 'kokyou', 'natsukashii', 'kankyou'];
function chapter136(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kisoku'], ['shikata'], 'nishitagatte', SHITAGA, [
    practise(choose({ tag: 'read', item: 'g:nishitagatte', cols: 1, prompt: 'FOLLOWING the instructions, I put it together: せつめいに ＿、くみたてました', opts: [{ jp: 'したがって', ok: true }, { jp: 'くらべて' }, { jp: 'たいして' }], ok: 'Correct. Noun + に したがって: following.', no: 'Following: に したがって.' })),
    choose({ tag: 'read', item: 'g:nishitagatte', cols: 1, prompt: 'うえに いくに したがって、さむく なります means…', opts: [{ jp: 'The higher you go, the colder it gets', ok: true }, { jp: 'Follow me up, it’s cold' }, { jp: 'It was cold, so I went up' }], ok: 'Correct. After a verb: as one changes, so does the other.', no: 'After a verb, に したがって means as … so ….' })],
    sayIt({ id: 's_nareru_nishitagatte', cue: 'A friend asks about your new job. Say that as you got used to it, it became fun.', scene: 'office', text: true, item: 'g:nishitagatte' }));
  if (n === 1) return gStep(['senpai'], ['kisoku'], 'wohajime', HAJIME, [
    practise(choose({ tag: 'read', item: 'g:wohajime', cols: 1, prompt: 'Everyone, STARTING WITH the president: しゃちょう＿ はじめ、みんな', opts: [{ jp: 'を', ok: true }, { jp: 'に' }, { jp: 'が' }], ok: 'Correct. Noun + を はじめ.', no: 'It takes を: しゃちょうを はじめ.' })),
    choose({ tag: 'read', item: 'g:wohajime', cols: 1, prompt: 'すしを はじめ、にほんりょうりが だいすきです means…', opts: [{ jp: 'I love Japanese food, sushi above all', ok: true }, { jp: 'I started eating Japanese food with sushi' }, { jp: 'I love sushi more than Japanese food' }], ok: 'Correct. を はじめ names the main example.', no: 'を はじめ: starting with, above all.' })],
    sayIt({ id: 's_kazoku_wohajime', cue: 'At your farewell party, thank everyone: lots of people helped you, your family first of all.', scene: 'party', text: true, item: 'g:wohajime' }));
  if (n === 2) return kanjiStep(J90, [...J87, ...J88, ...J89], ['shitagaimasu'], ['kisoku', 'senpai'], base);
  return [
    practise(about('r_shinsha', 'read', 'Since when has Mika worked there?', 'April', ['January', 'Last year'])), about('r_shinsha', 'read', 'What time does she come in?', 'Eight', ['Nine', 'Seven']),
    about('r_shinsha', 'hear', 'How does she feel about the job now?', 'It’s becoming fun', ['It’s too hard', 'She wants to quit']),
    dialogue('The first week.', [['Mika', 'f', 's_shachou_wohajime'], ['Kenji', 'm', 's_setsumei_nishitagatte'], ['Mika', 'f', 's_kisoku_nishitagatte'], ['Kenji', 'm', 's_sushi_wohajime']]),
    ...shuffle<Card>([
      recallSound(pick(J90, 1)[0]), recallLetter(pick(J90, 1)[0]), writeKana(pick(J90, 1)[0], 'free'),
      spell('kisoku', 'audio'), spell('senpai', 'pic'), spell('shitagaimasu', 'audio'),
      buildLine(pick(SHITAGA, 1)[0], SHITAGA, 'g:nishitagatte'), meaningOf(pick(HAJIME, 1)[0], HAJIME, 'g:wohajime'), buildLine(pick(HAJIME, 1)[0], HAJIME, 'g:wohajime'),
    ]),
    sayIt({ id: 's_ue_nishitagatte', cue: 'Last one: on a mountain walk, warn your friend that the higher you go, the colder it gets.', scene: 'climb', text: true, item: 'g:nishitagatte' }),
  ];
}
function chapter137(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['gijutsu'], ['senpai'], 'kotoda', KOTODA, [
    practise(choose({ tag: 'read', item: 'g:kotoda', cols: 1, prompt: 'If you’re tired, THE THING TO DO is rest: つかれたら、やすむ ＿', opts: [{ jp: 'ことです', ok: true }, { jp: 'ものです' }, { jp: 'わけです' }], ok: 'Correct. ことだ: firm advice.', no: 'Advice: やすむ ことです.' })),
    choose({ tag: 'read', item: 'g:kotoda', cols: 1, prompt: 'Who is most likely to say まいにち れんしゅうする ことです?', opts: [{ jp: 'A teacher or senior, to a junior', ok: true }, { jp: 'A new employee, to the president' }], ok: 'Correct. ことだ sounds like someone senior.', no: 'ことだ sounds senior. Don’t use it upwards.' })],
    sayIt({ id: 's_kiku_kotoda', cue: 'A new colleague is stuck. Advise them: if you don’t understand, ask a senior.', scene: 'senior', text: true, item: 'g:kotoda' }));
  if (n === 1) return gStep(['naremasu'], ['gijutsu'], 'naikotowanai', NAIKOTO, [
    practise(choose({ tag: 'read', item: 'g:naikotowanai', cols: 1, prompt: 'It’s not that I CAN’T eat it: たべられない ＿ ないです', opts: [{ jp: 'ことは', ok: true }, { jp: 'わけが' }, { jp: 'ものは' }], ok: 'Correct. ない ことは ない.', no: 'The pattern is ない ことは ない.' })),
    choose({ tag: 'read', item: 'g:naikotowanai', cols: 1, prompt: 'いけない ことは ないですが、すこし おくれます means…', opts: [{ jp: 'I can make it, but I’ll be a little late', ok: true }, { jp: 'I can’t go, because I’ll be late' }, { jp: 'I must go, even if I’m late' }], ok: 'Correct. A hesitant yes.', no: 'ない ことは ない is a hesitant yes: possible, but….' })],
    sayIt({ id: 's_dekinai_koto', cue: 'Your team doubts the deadline. Say carefully that you don’t think it’s impossible.', scene: 'meeting', text: true, item: 'g:naikotowanai' }));
  if (n === 2) return kanjiStep(J91, [...J88, ...J89, ...J90], [], ['gijutsu', 'naremasu'], base);
  return [
    practise(about('r_senpai', 'read', 'Who did Mika ask?', 'Her senior', ['Her mother', 'The president'])), about('r_senpai', 'read', 'What was the advice?', 'Practise every day', ['Read more', 'Rest more']),
    about('r_senpai', 'hear', 'What does Mika say about learning the skills?', 'It’s hard, but she’ll do her best', ['It’s easy', 'She’ll give up']),
    dialogue('Over lunch.', [['Mika', 'f', 's_wakaranai_koto'], ['Kenji', 'm', 's_mainichi_kotoda'], ['Mika', 'f', 's_taberarenai_koto'], ['Kenji', 'm', 's_shinpai_shinai_kotoda']]),
    ...shuffle<Card>([
      recallSound(pick(J91, 1)[0]), recallLetter(pick([...J90, ...J91], 1)[0]), writeKana(pick(J91, 1)[0], 'free'),
      spell('gijutsu', 'audio'), spell('naremasu', 'pic'), spell('senpai', 'audio'),
      buildLine(pick(KOTODA, 1)[0], KOTODA, 'g:kotoda'), meaningOf(pick(NAIKOTO, 1)[0], NAIKOTO, 'g:naikotowanai'), buildLine(pick(NAIKOTO, 1)[0], NAIKOTO, 'g:naikotowanai'),
    ]),
    sayIt({ id: 's_yasumu_kotoda', cue: 'Last one: your friend has been working all night. Tell them firmly: if you’re tired, rest.', scene: 'sleep', text: true, item: 'g:kotoda' }),
  ];
}
function chapter138(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kokyou'], ['naremasu'], 'mobamo', MOBAMO, [
    practise(choose({ tag: 'read', item: 'g:mobamo', cols: 1, prompt: 'Good times AND bad times: いい ときも ＿、わるい ときも ある', opts: [{ jp: 'あれば', ok: true }, { jp: 'あって' }, { jp: 'あると' }], ok: 'Correct. も + ば form, then も.', no: 'Use the ば form: いい ときも あれば.' })),
    choose({ tag: 'read', item: 'g:mobamo', cols: 1, prompt: 'Some people like it, some don’t: すきな ひとも ＿、きらいな ひとも います', opts: [{ jp: 'いれば', ok: true }, { jp: 'あれば' }, { jp: 'いると' }], ok: 'Correct. People take いる: いれば.', no: 'For people, いる: いれば.' })],
    sayIt({ id: 's_uta_mo_utaeba', cue: 'Describe your talented friend: he sings, and he dances too.', scene: 'dance', text: true, item: 'g:mobamo' }));
  if (n === 1) return gStep(['natsukashii'], ['kokyou'], 'tenaranai', NARANAI, [
    practise(choose({ tag: 'read', item: 'g:tenaranai', cols: 1, prompt: 'I can’t stop WORRYING about my mother: ははの ことが しんぱい＿ なりません', opts: [{ jp: 'で', ok: true }, { jp: 'くて' }, { jp: 'な' }], ok: 'Correct. な-adjectives take で.', no: 'しんぱい is a な-adjective: しんぱいで なりません.' })),
    choose({ tag: 'read', item: 'g:tenaranai', cols: 1, prompt: 'Which sounds natural?', opts: [{ jp: 'こきょうが なつかしくて なりません', ok: true }, { jp: 'おなかが すいて なりません' }], ok: 'Correct. てならない is for feelings, not hunger.', no: 'For hunger or cold, use てたまらない. てならない is for feelings.' })],
    sayIt({ id: 's_sabishikute_naranai', cue: 'Your best friend just moved to another city. Say you feel terribly lonely.', scene: 'moving', text: true, item: 'g:tenaranai' }));
  if (n === 2) return kanjiStep(J92, [...J89, ...J90, ...J91], [], ['kokyou', 'natsukashii'], base);
  return [
    practise(about('r_kokyou', 'read', 'How is life in Tokyo, says Aya?', 'Both fun and hard', ['Only fun', 'Only hard'])), about('r_kokyou', 'read', 'Who is Aya worried about?', 'Her mother', ['Her brother', 'Kenji']),
    about('r_kokyou', 'hear', 'When will she go home?', 'The summer holidays', ['New Year', 'Next week']),
    dialogue('Thinking of home.', [['Aya', 'f', 's_kokyou_naranai'], ['Kenji', 'm', 's_ii_toki_mo'], ['Aya', 'f', 's_haha_shinpai_naranai'], ['Kenji', 'm', 's_kuyashikute_naranai']]),
    ...shuffle<Card>([
      recallSound(pick(J92, 1)[0]), recallLetter(pick([...J91, ...J92], 1)[0]), writeKana(pick(J92, 1)[0], 'free'),
      spell('kokyou', 'audio'), spell('natsukashii', 'pic'), spell('kisoku', 'audio'),
      buildLine(pick(MOBAMO, 1)[0], MOBAMO, 'g:mobamo'), meaningOf(pick(NARANAI, 1)[0], NARANAI, 'g:tenaranai'), buildLine(pick(NARANAI, 1)[0], NARANAI, 'g:tenaranai'),
    ]),
    sayIt({ id: 's_suki_na_hito_mo', cue: 'Last one: someone asks if Japanese people like natto. Say some do, and some don’t.', scene: 'food', text: true, item: 'g:mobamo' }),
  ];
}
function chapter139(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shinsha', 'read', 'What are the people at Mika’s company like?', 'Kind', ['Strict', 'Busy'])), q('r_shinsha', 'read', 'Why does she come at eight?', 'Company rules', ['She likes mornings', 'The train']),
    practise(q('r_senpai', 'read', 'Is it impossible, says the senior?', 'No', ['Yes', 'Maybe'])), q('r_senpai', 'read', 'What does Mika want to learn?', 'The skills for the job', ['English', 'Cooking']),
    practise(q('r_kokyou', 'read', 'What does Aya miss?', 'Her hometown', ['Her old job', 'Her friends in Tokyo'])), q('r_kokyou', 'read', 'Where does Aya live now?', 'Tokyo', ['Osaka', 'Her hometown']),
  ];
  if (n === 1) return [
    practise(q('r_shinsha', 'hear', 'Who is mentioned first?', 'The president', ['Her senior', 'Her mother'])), q('r_senpai', 'hear', 'How often should Mika practise?', 'Every day', ['Once a week', 'When she has time']),
    practise(q('r_kokyou', 'hear', 'How does Aya feel about her mother?', 'Worried', ['Angry', 'Proud'])), q('r_shinsha', 'hear', 'Is the job fun now?', 'It’s getting there', ['No', 'It always was']),
    meaningOf(pick(SHITAGA, 1)[0], SHITAGA, 'g:nishitagatte'), meaningOf(pick(MOBAMO, 1)[0], MOBAMO, 'g:mobamo'), meaningOf(pick(KOTODA, 1)[0], KOTODA, 'g:kotoda'), meaningOf(pick(NARANAI, 1)[0], NARANAI, 'g:tenaranai'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_kazoku_wohajime'], ['Kenji', 'm', 's_ikenai_koto'], ['Aya', 'f', 's_ame_mo_fureba'], ['Kenji', 'm', 's_kiku_kotoda']]),
    practise(buildLine('s_kisoku_nishitagatte', SHITAGA, 'g:nishitagatte')), buildLine('s_toukyou_wohajime', HAJIME, 'g:wohajime'), buildLine('s_wakaranai_koto', NAIKOTO, 'g:naikotowanai'),
    sayIt({ id: 's_shachou_wohajime', cue: 'Report on the launch party: everyone, starting with the president, was delighted.', scene: 'party', text: true, item: 'g:wohajime' }),
    sayIt({ id: 's_ii_toki_mo', cue: 'Comfort a friend: in life there are good times and bad times.', scene: 'friends', text: true, item: 'g:mobamo' }),
    sayIt({ id: 's_mainichi_kotoda', cue: 'A junior asks how to get good at Japanese. Advise them: practise every day.', scene: 'study', text: true, item: 'g:kotoda' }),
    sayIt({ id: 's_kuyashikute_naranai', cue: 'After the final, say you’re so frustrated that you lost.', scene: 'lose', text: true, item: 'g:tenaranai' }),
  ];
  const J = [...J90, ...J91, ...J92];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W33, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SHITAGA, 1)[0], SHITAGA, 'g:nishitagatte'), meaningOf(pick(HAJIME, 1)[0], HAJIME, 'g:wohajime'), buildLine(pick(MOBAMO, 1)[0], MOBAMO, 'g:mobamo'), meaningOf(pick(KOTODA, 1)[0], KOTODA, 'g:kotoda'),
      buildLine(pick(NAIKOTO, 1)[0], NAIKOTO, 'g:naikotowanai'), meaningOf(pick(NARANAI, 1)[0], NARANAI, 'g:tenaranai'),
    ]),
    sayIt({ id: 's_haha_shinpai_naranai', cue: 'Last one: your mother has been ill. Tell a friend you can’t stop worrying about her.', scene: 'mother', text: true, item: 'g:tenaranai' }),
  ];
}

const BAKARIKA = ['s_yasui_bakarika', 's_eigo_bakarika', 's_ame_bakarika', 's_okureta_bakarika'], UENI = ['s_benri_ueni', 's_takai_ueni', 's_michi_ueni', 's_shinsetsu_ueni'];
const KOTOKARA = ['s_katachi_kotokara', 's_denki_kotokara', 's_hito_ooi_kotokara', 's_gaikokujin_kotokara'], DAKEATTE = ['s_puro_dakeatte', 's_ryuugaku_dakeatte', 's_yuumei_dakeatte', 's_takai_dakeatte'];
const KARATO = ['s_nihonjin_karatoitte', 's_takai_karatoitte', 's_isogashii_karatoitte', 's_shippai_karatoitte'], KAGIRANAI = ['s_sensei_kagiranai', 's_kanemochi_kagiranai', 's_yohou_kagiranai', 's_minna_kagiranai'];
const J93 = [...'観歴史'], J94 = [...'政済際'], J95 = [...'限機械'], W34 = ['kankou', 'rekishi', 'kokusai', 'keizai', 'seiji', 'kikai', 'kagirimasu', 'kisoku'];
function chapter140(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kankou'], ['natsukashii'], 'bakarika', BAKARIKA, [
    practise(choose({ tag: 'read', item: 'g:bakarika', cols: 1, prompt: 'NOT ONLY rain, but snow too: あめ＿、ゆきも ふって きました', opts: [{ jp: 'ばかりか', ok: true }, { jp: 'だけで' }, { jp: 'しか' }], ok: 'Correct. ばかりか: not only.', no: 'Not only: ばかりか.' })),
    choose({ tag: 'read', item: 'g:bakarika', cols: 1, prompt: 'かれは おくれた ばかりか、しゅくだいも わすれました means…', opts: [{ jp: 'Not only was he late, he forgot his homework too', ok: true }, { jp: 'He was late because he forgot his homework' }, { jp: 'He had only just forgotten his homework' }], ok: 'Correct. One thing, then something more.', no: 'ばかりか adds something more: not only… but also….' })],
    sayIt({ id: 's_eigo_bakarika', cue: 'Introduce your clever colleague: he speaks not only English but Chinese too.', scene: 'office', text: true, item: 'g:bakarika' }));
  if (n === 1) return gStep(['rekishi'], ['kankou'], 'ueni', UENI, [
    practise(choose({ tag: 'read', item: 'g:ueni', cols: 1, prompt: 'Convenient, and ON TOP OF THAT pretty: べんり＿ うえに、きれいです', opts: [{ jp: 'な', ok: true }, { jp: 'の' }, { jp: 'で' }], ok: 'Correct. な-adjectives keep な before うえに.', no: 'A な-adjective keeps な: べんりな うえに.' })),
    choose({ tag: 'read', item: 'g:ueni', cols: 1, prompt: 'Which one sounds natural?', opts: [{ jp: 'たかい うえに、おいしくなかった', ok: true }, { jp: 'たかい うえに、おいしかった' }], ok: 'Correct. Both halves bad: expensive and not tasty.', no: 'うえに needs both halves to point the same way.' })],
    sayIt({ id: 's_michi_ueni', cue: 'Explain why you’re late and wet: you got lost, and on top of that it started raining.', scene: 'rain', text: true, item: 'g:ueni' }));
  if (n === 2) return kanjiStep(J93, [...J90, ...J91, ...J92], [], ['kankou', 'rekishi'], base);
  return [
    practise(about('r_kankou', 'read', 'Where did Kenji go?', 'Kyoto', ['Osaka', 'Tokyo'])), about('r_kankou', 'read', 'What else is good in Kyoto, besides history?', 'The food', ['The weather', 'The shops']),
    about('r_kankou', 'hear', 'Were there many tourists?', 'Yes, as you’d expect', ['No, it was quiet', 'Only a few']),
    dialogue('Back from Kyoto.', [['Kenji', 'm', 's_yasui_bakarika'], ['Aya', 'f', 's_benri_ueni'], ['Kenji', 'm', 's_takai_ueni'], ['Aya', 'f', 's_ame_bakarika']]),
    ...shuffle<Card>([
      recallSound(pick(J93, 1)[0]), recallLetter(pick(J93, 1)[0]), writeKana(pick(J93, 1)[0], 'free'),
      spell('kankou', 'audio'), spell('rekishi', 'pic'), spell('kankou', 'pic'),
      buildLine(pick(BAKARIKA, 1)[0], BAKARIKA, 'g:bakarika'), meaningOf(pick(UENI, 1)[0], UENI, 'g:ueni'), buildLine(pick(UENI, 1)[0], UENI, 'g:ueni'),
    ]),
    sayIt({ id: 's_shinsetsu_ueni', cue: 'Last one: describe your new teacher. She’s kind, and clever as well.', scene: 'teacher', text: true, item: 'g:ueni' }),
  ];
}
function chapter141(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kokusai'], ['rekishi'], 'kotokara', KOTOKARA, [
    practise(choose({ tag: 'read', item: 'g:kotokara', cols: 1, prompt: 'SINCE the lights were on, I thought someone was in: でんきが ついて いる ＿、だれか いると おもいました', opts: [{ jp: 'ことから', ok: true }, { jp: 'ことに' }, { jp: 'ことで' }], ok: 'Correct. ことから: from the evidence that.', no: 'From the fact that: ことから.' })),
    choose({ tag: 'read', item: 'g:kotokara', cols: 1, prompt: 'かたちが ふじさんに にて いる ことから、この なまえが つきました. What does ことから explain?', opts: [{ jp: 'Where the name came from', ok: true }, { jp: 'Why Mount Fuji is famous' }, { jp: 'When it was named' }], ok: 'Correct. ことから often explains names.', no: 'ことから gives the origin: why it got its name.' })],
    sayIt({ id: 's_hito_ooi_kotokara', cue: 'Outside a café with a long queue, say you can tell it’s popular from the crowds.', scene: 'crowd', text: true, item: 'g:kotokara' }));
  if (n === 1) return gStep(['keizai'], ['kokusai'], 'dakeatte', DAKEATTE, [
    practise(choose({ tag: 'read', item: 'g:dakeatte', cols: 1, prompt: 'AS YOU’D EXPECT of somewhere famous, it’s crowded: ゆうめいな ＿、ひとが おおいです', opts: [{ jp: 'だけ あって', ok: true }, { jp: 'からと いって' }, { jp: 'ばかりか' }], ok: 'Correct. だけ あって: just as expected.', no: 'As you’d expect: だけ あって.' })),
    choose({ tag: 'read', item: 'g:dakeatte', cols: 1, prompt: 'たかい だけ あって、しつが いいです means…', opts: [{ jp: 'You get what you pay for: the quality is good', ok: true }, { jp: 'It’s only expensive, the quality isn’t good' }, { jp: 'Because it’s too expensive, I want better quality' }], ok: 'Correct. The result fits the cause.', no: 'だけ あって: the result lives up to it.' })],
    sayIt({ id: 's_puro_dakeatte', cue: 'Watching a chef cut vegetables, say: as you’d expect from a pro, he’s good.', scene: 'chef', text: true, item: 'g:dakeatte' }));
  if (n === 2) return kanjiStep(J94, [...J91, ...J92, ...J93], ['seiji'], ['keizai', 'kokusai'], base);
  return [
    practise(about('r_kokusai', 'read', 'Why is the town called international?', 'Many foreigners live there', ['It has an airport', 'It is very big'])), about('r_kokusai', 'read', 'What is connected to the world?', 'The economy and politics', ['The trains', 'The schools']),
    about('r_kokusai', 'hear', 'Can everyone in the town speak English?', 'Not necessarily', ['Yes', 'Nobody can']),
    dialogue('Aya’s essay.', [['Aya', 'f', 's_gaikokujin_kotokara'], ['Kenji', 'm', 's_ryuugaku_dakeatte'], ['Aya', 'f', 's_katachi_kotokara'], ['Kenji', 'm', 's_yuumei_dakeatte']]),
    ...shuffle<Card>([
      recallSound(pick(J94, 1)[0]), recallLetter(pick([...J93, ...J94], 1)[0]), writeKana(pick(J94, 1)[0], 'free'),
      spell('kokusai', 'audio'), spell('keizai', 'pic'), spell('seiji', 'audio'),
      buildLine(pick(KOTOKARA, 1)[0], KOTOKARA, 'g:kotokara'), meaningOf(pick(DAKEATTE, 1)[0], DAKEATTE, 'g:dakeatte'), buildLine(pick(DAKEATTE, 1)[0], DAKEATTE, 'g:dakeatte'),
    ]),
    sayIt({ id: 's_takai_dakeatte', cue: 'Last one: your new shoes are expensive but wonderful. Say: as you’d expect for the price, the quality is good.', scene: 'shoes', text: true, item: 'g:dakeatte' }),
  ];
}
function chapter142(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kikai'], ['keizai'], 'karatoitte', KARATO, [
    practise(choose({ tag: 'read', item: 'g:karatoitte', cols: 1, prompt: 'JUST BECAUSE you failed once, don’t give up: いちど しっぱいしたからと ＿、あきらめないで ください', opts: [{ jp: 'いって', ok: true }, { jp: 'して' }, { jp: 'おもって' }], ok: 'Correct. からと いって.', no: 'The pattern is からと いって.' })),
    choose({ tag: 'read', item: 'g:karatoitte', cols: 1, prompt: 'What usually follows からと いって?', opts: [{ jp: 'A negative: it doesn’t mean…', ok: true }, { jp: 'A positive result' }, { jp: 'A question' }], ok: 'Correct. It warns against a quick conclusion.', no: 'からと いって is followed by a negative.' })],
    sayIt({ id: 's_isogashii_karatoitte', cue: 'Your colleague is skipping lunch again. Tell them being busy is no reason to skip meals.', scene: 'office', text: true, item: 'g:karatoitte' }));
  if (n === 1) return gStep(['kagirimasu'], ['kikai'], 'towakagiranai', KAGIRANAI, [
    practise(choose({ tag: 'read', item: 'g:towakagiranai', cols: 1, prompt: 'Rich people aren’t NECESSARILY happy: おかねもちが しあわせだ＿ かぎりません', opts: [{ jp: 'とは', ok: true }, { jp: 'のは' }, { jp: 'では' }], ok: 'Correct. とは かぎらない: not necessarily.', no: 'Not necessarily: とは かぎりません.' })),
    choose({ tag: 'read', item: 'g:towakagiranai', cols: 1, prompt: 'みんなが さんせいするとは かぎりません means…', opts: [{ jp: 'Not everyone will necessarily agree', ok: true }, { jp: 'Nobody will agree' }, { jp: 'Everyone has to agree' }], ok: 'Correct. Some may, some may not.', no: 'とは かぎらない: not necessarily, not everyone.' })],
    sayIt({ id: 's_yohou_kagiranai', cue: 'Your friend left the umbrella at home because the forecast said sun. Remind them the forecast isn’t always right.', scene: 'forecast', text: true, item: 'g:towakagiranai' }));
  if (n === 2) return kanjiStep(J95, [...J92, ...J93, ...J94], [], ['kikai', 'kagirimasu'], base);
  return [
    practise(about('r_kikai', 'read', 'What did Mika buy?', 'A new machine', ['A new phone', 'A new car'])), about('r_kikai', 'read', 'Is it easy to use?', 'Not really', ['Very easy', 'She hasn’t tried']),
    about('r_kikai', 'hear', 'How long did the manual take?', 'Two hours', ['Ten minutes', 'All day']),
    dialogue('The coffee machine.', [['Mika', 'f', 's_takai_karatoitte'], ['Kenji', 'm', 's_sensei_kagiranai'], ['Mika', 'f', 's_shippai_karatoitte'], ['Kenji', 'm', 's_kanemochi_kagiranai']]),
    ...shuffle<Card>([
      recallSound(pick(J95, 1)[0]), recallLetter(pick([...J94, ...J95], 1)[0]), writeKana(pick(J95, 1)[0], 'free'),
      spell('kikai', 'audio'), spell('kagirimasu', 'pic'), spell('kokusai', 'audio'),
      buildLine(pick(KARATO, 1)[0], KARATO, 'g:karatoitte'), meaningOf(pick(KAGIRANAI, 1)[0], KAGIRANAI, 'g:towakagiranai'), buildLine(pick(KAGIRANAI, 1)[0], KAGIRANAI, 'g:towakagiranai'),
    ]),
    sayIt({ id: 's_nihonjin_karatoitte', cue: 'Last one: someone assumes your Japanese friend loves sushi. Say that being Japanese doesn’t mean everyone likes sushi.', scene: 'sushi', text: true, item: 'g:karatoitte' }),
  ];
}
function chapter143(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kankou', 'read', 'When did Kenji go to Kyoto?', 'Last week', ['Yesterday', 'Last year'])), q('r_kankou', 'read', 'What was beautiful besides the temples?', 'The streets', ['The hotel', 'The trains']),
    practise(q('r_kokusai', 'read', 'What does Aya’s town have a lot of?', 'Foreign residents', ['Temples', 'Factories'])), q('r_kokusai', 'read', 'What doesn’t it mean?', 'That everyone speaks English', ['That it’s big', 'That it’s rich']),
    practise(q('r_kikai', 'read', 'Is the machine handy?', 'Yes, as you’d expect for the price', ['No', 'Only sometimes'])), q('r_kikai', 'read', 'What did Mika have to read?', 'The manual', ['A book', 'A letter']),
  ];
  if (n === 1) return [
    practise(q('r_kankou', 'hear', 'Why did Kenji go to Kyoto?', 'Sightseeing', ['Work', 'To see family'])), q('r_kokusai', 'hear', 'What is the town called?', 'International', ['Historic', 'Modern']),
    practise(q('r_kikai', 'hear', 'Was the machine cheap?', 'No, expensive', ['Yes', 'It was free'])), q('r_kankou', 'hear', 'What has Kyoto got, besides good food?', 'History', ['Beaches', 'Snow']),
    meaningOf(pick(BAKARIKA, 1)[0], BAKARIKA, 'g:bakarika'), meaningOf(pick(KOTOKARA, 1)[0], KOTOKARA, 'g:kotokara'), meaningOf(pick(KARATO, 1)[0], KARATO, 'g:karatoitte'), meaningOf(pick(KAGIRANAI, 1)[0], KAGIRANAI, 'g:towakagiranai'),
  ];
  if (n === 2) return [
    dialogue('Comparing notes.', [['Kenji', 'm', 's_okureta_bakarika'], ['Aya', 'f', 's_denki_kotokara'], ['Mika', 'f', 's_minna_kagiranai'], ['Kenji', 'm', 's_takai_dakeatte']]),
    practise(buildLine('s_yasui_bakarika', BAKARIKA, 'g:bakarika')), buildLine('s_takai_ueni', UENI, 'g:ueni'), buildLine('s_yuumei_dakeatte', DAKEATTE, 'g:dakeatte'),
    sayIt({ id: 's_benri_ueni', cue: 'A friend is thinking of moving to your town. Say it’s convenient, and pretty as well.', scene: 'town', text: true, item: 'g:ueni' }),
    sayIt({ id: 's_gaikokujin_kotokara', cue: 'Explain to a visitor: because there are many foreigners, it’s called an international town.', scene: 'international', text: true, item: 'g:kotokara' }),
    sayIt({ id: 's_shippai_karatoitte', cue: 'Encourage a friend who failed their driving test: don’t give up just because you failed once.', scene: 'driving', text: true, item: 'g:karatoitte' }),
    sayIt({ id: 's_sensei_kagiranai', cue: 'Your classmate trusts the teacher blindly. Say teachers aren’t always right.', scene: 'classroom', text: true, item: 'g:towakagiranai' }),
  ];
  const J = [...J93, ...J94, ...J95];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W34, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BAKARIKA, 1)[0], BAKARIKA, 'g:bakarika'), meaningOf(pick(UENI, 1)[0], UENI, 'g:ueni'), buildLine(pick(KOTOKARA, 1)[0], KOTOKARA, 'g:kotokara'), meaningOf(pick(DAKEATTE, 1)[0], DAKEATTE, 'g:dakeatte'),
      buildLine(pick(KARATO, 1)[0], KARATO, 'g:karatoitte'), meaningOf(pick(KAGIRANAI, 1)[0], KAGIRANAI, 'g:towakagiranai'),
    ]),
    sayIt({ id: 's_katachi_kotokara', cue: 'Last one: a tourist asks about a hill’s name. Say it got its name because its shape looks like Mount Fuji.', scene: 'fuji', text: true, item: 'g:kotokara' }),
  ];
}

const KIKKAKE = ['s_shuushoku_kikkake', 's_ryokou_kikkake', 's_byouki_kikkake', 's_eiga_kikkake'], TOMONI = ['s_toshi_totomoni', 's_kazoku_totomoni', 's_jidai_totomoni', 's_haru_totomoni'];
const MONONO = ['s_katta_monono', 's_hikkoshita_monono', 's_wakatte_monono', 's_yakusoku_monono'], KAKAWARAZU = ['s_ame_kakawarazu', 's_benkyou_kakawarazu', 's_yoru_kakawarazu', 's_byouki_kakawarazu'];
const IRARENAI = ['s_warawanai_irarenai', 's_iwanai_irarenai', 's_shinpai_irarenai', 's_tabenai_irarenai'], KUWAETE = ['s_ame_kuwaete', 's_eigo_kuwaete', 's_shigoto_kuwaete', 's_kyuuryou_kuwaete'];
const J96 = [...'京都町'], J97 = [...'帰引光'], J98 = [...'練消加'], W35 = ['kyouto', 'kikkake', 'hikari', 'renshuu', 'kuwaemasu', 'keshimasu', 'machi', 'hikkoshimasu'];
function chapter144(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kyouto'], ['kankou'], 'wokikkakeni', KIKKAKE, [
    practise(choose({ tag: 'read', item: 'g:wokikkakeni', cols: 1, prompt: 'A trip GOT ME STARTED on Japanese: りょこう＿ きっかけに、にほんごを べんきょうし はじめました', opts: [{ jp: 'を', ok: true }, { jp: 'に' }, { jp: 'が' }], ok: 'Correct. Noun + を きっかけに.', no: 'It takes を: りょこうを きっかけに.' })),
    choose({ tag: 'read', item: 'g:wokikkakeni', cols: 1, prompt: 'びょうきを きっかけに、たばこを やめました means…', opts: [{ jp: 'Getting ill made me quit smoking', ok: true }, { jp: 'Smoking made me ill' }, { jp: 'I quit smoking before I got ill' }], ok: 'Correct. The illness was the trigger.', no: 'を きっかけに names what started it: the illness.' })],
    sayIt({ id: 's_eiga_kikkake', cue: 'Someone asks how you met your best friend. Say this film is how the two of you became friends.', scene: 'film', text: true, item: 'g:wokikkakeni' }));
  if (n === 1) return gStep(['kikkake'], ['kyouto'], 'totomoni', TOMONI, [
    practise(choose({ tag: 'read', item: 'g:totomoni', cols: 1, prompt: 'I live in Kyoto WITH my family: かぞく＿ ともに、きょうとに すんで います', opts: [{ jp: 'と', ok: true }, { jp: 'に' }, { jp: 'を' }], ok: 'Correct. と ともに: together with.', no: 'Together with: かぞくと ともに.' })),
    choose({ tag: 'read', item: 'g:totomoni', cols: 1, prompt: 'としを とると ともに、からだが よわく なります means…', opts: [{ jp: 'As we get older, our bodies get weaker', ok: true }, { jp: 'Old people and weak people live together' }, { jp: 'Take your age together with your body' }], ok: 'Correct. Two changes moving together.', no: 'After a change, と ともに means as … so ….' })],
    sayIt({ id: 's_jidai_totomoni', cue: 'Showing an old photo of your town, say it has changed with the times.', scene: 'olddays', text: true, item: 'g:totomoni' }));
  if (n === 2) return kanjiStep(J96, [...J93, ...J94, ...J95], [], ['kyouto', 'machi'], base);
  return [
    practise(about('r_kyouto', 'read', 'Why did Aya move to Kyoto?', 'For a job', ['To study', 'For family'])), about('r_kyouto', 'read', 'How has Kyoto changed?', 'With the times', ['Not at all', 'It got smaller']),
    about('r_kyouto', 'hear', 'How does Aya feel now?', 'She’s enjoying it', ['Still lonely', 'Homesick']),
    dialogue('First week in Kyoto.', [['Aya', 'f', 's_shuushoku_kikkake'], ['Kenji', 'm', 's_ryokou_kikkake'], ['Aya', 'f', 's_kazoku_totomoni'], ['Kenji', 'm', 's_haru_totomoni']]),
    ...shuffle<Card>([
      recallSound(pick(J96, 1)[0]), recallLetter(pick(J96, 1)[0]), writeKana(pick(J96, 1)[0], 'free'),
      spell('kyouto', 'audio'), spell('kikkake', 'pic'), spell('machi', 'audio'),
      buildLine(pick(KIKKAKE, 1)[0], KIKKAKE, 'g:wokikkakeni'), meaningOf(pick(TOMONI, 1)[0], TOMONI, 'g:totomoni'), buildLine(pick(TOMONI, 1)[0], TOMONI, 'g:totomoni'),
    ]),
    sayIt({ id: 's_byouki_kikkake', cue: 'Last one: a friend asks why you quit smoking. Say getting ill made you quit.', scene: 'hospital', text: true, item: 'g:wokikkakeni' }),
  ];
}
function chapter145(n: number, base: string[]): Card[] {
  if (n === 0) return gStep([], [], 'monono', MONONO, [
    practise(choose({ tag: 'read', item: 'g:monono', cols: 1, prompt: 'I bought the book, BUT I haven’t read it: ほんを かった ＿、まだ よんで いません', opts: [{ jp: 'ものの', ok: true }, { jp: 'もので' }, { jp: 'ものだ' }], ok: 'Correct. ものの: although.', no: 'Although: ものの.' })),
    choose({ tag: 'read', item: 'g:monono', cols: 1, prompt: 'Which is closest to ものの in everyday speech?', opts: [{ jp: 'けど', ok: true }, { jp: 'から' }, { jp: 'ので' }], ok: 'Correct. ものの is a more written けど.', no: 'ものの is a more written けど.' })],
    sayIt({ id: 's_yakusoku_monono', cue: 'Confess to a friend: you promised to go to the party, but you don’t want to.', scene: 'party', text: true, item: 'g:monono' }));
  if (n === 1) return gStep(['hikari'], ['kikkake'], 'nimokakawarazu', KAKAWARAZU, [
    practise(choose({ tag: 'read', item: 'g:nimokakawarazu', cols: 1, prompt: 'DESPITE the rain, lots of people came: あめ＿ かかわらず', opts: [{ jp: 'にも', ok: true }, { jp: 'でも' }, { jp: 'のに' }], ok: 'Correct. にも かかわらず: despite.', no: 'Despite: あめにも かかわらず.' })),
    choose({ tag: 'read', item: 'g:nimokakawarazu', cols: 1, prompt: 'よる おそいにも かかわらず、でんわに でて くれました. How does the speaker feel?', opts: [{ jp: 'Grateful', ok: true }, { jp: 'Annoyed' }, { jp: 'Sleepy' }], ok: 'Correct. Despite the late hour, she answered: thanks!', no: 'She answered despite the late hour, so the speaker is grateful.' })],
    sayIt({ id: 's_benkyou_kakawarazu', cue: 'Tell a friend the bad news: despite studying hard, you failed the exam.', scene: 'exam', text: true, item: 'g:nimokakawarazu' }));
  if (n === 2) return kanjiStep(J97, [...J94, ...J95, ...J96], [], ['hikari', 'kaerimasu'], base);
  return [
    practise(about('r_hikkoshibi', 'read', 'What was the weather on moving day?', 'Rain', ['Snow', 'Sunny'])), about('r_hikkoshibi', 'read', 'Who came to help?', 'Aya’s friends', ['Her mother', 'Nobody']),
    about('r_hikkoshibi', 'hear', 'What could Aya see from the window?', 'The lights of the town', ['The sea', 'A temple']),
    dialogue('After the move.', [['Aya', 'f', 's_hikkoshita_monono'], ['Kenji', 'm', 's_ame_kakawarazu'], ['Aya', 'f', 's_katta_monono'], ['Kenji', 'm', 's_byouki_kakawarazu']]),
    ...shuffle<Card>([
      recallSound(pick(J97, 1)[0]), recallLetter(pick([...J96, ...J97], 1)[0]), writeKana(pick(J97, 1)[0], 'free'),
      spell('hikari', 'audio'), spell('hikkoshimasu', 'pic'), spell('kaerimasu', 'audio'),
      buildLine(pick(MONONO, 1)[0], MONONO, 'g:monono'), meaningOf(pick(KAKAWARAZU, 1)[0], KAKAWARAZU, 'g:nimokakawarazu'), buildLine(pick(KAKAWARAZU, 1)[0], KAKAWARAZU, 'g:nimokakawarazu'),
    ]),
    sayIt({ id: 's_yoru_kakawarazu', cue: 'Last one: thank your friend. Even though it was late at night, she answered the phone.', scene: 'phone', text: true, item: 'g:nimokakawarazu' }),
  ];
}
function chapter146(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['renshuu'], ['hikari'], 'naidewairarenai', IRARENAI, [
    practise(choose({ tag: 'read', item: 'g:naidewairarenai', cols: 1, prompt: 'I COULDN’T HELP laughing: わらわないでは ＿', opts: [{ jp: 'いられませんでした', ok: true }, { jp: 'ありませんでした' }, { jp: 'なりませんでした' }], ok: 'Correct. ないでは いられない.', no: 'The pattern is ないでは いられない.' })),
    formQ('g:naidewairarenai', 'can’t-help form', 'たべます', 'たべないでは いられない', ['たべては いられない', 'たべないで いられる'])],
    sayIt({ id: 's_shinpai_irarenai', cue: 'Your little brother is travelling alone for the first time. Say you can’t help worrying.', scene: 'worry', text: true, item: 'g:naidewairarenai' }));
  if (n === 1) return gStep(['kuwaemasu'], ['renshuu'], 'nikuwaete', KUWAETE, [
    practise(choose({ tag: 'read', item: 'g:nikuwaete', cols: 1, prompt: 'IN ADDITION TO English, she speaks Japanese: えいごに ＿、にほんごも はなせます', opts: [{ jp: 'くわえて', ok: true }, { jp: 'くらべて' }, { jp: 'たいして' }], ok: 'Correct. に くわえて: in addition to.', no: 'In addition to: に くわえて.' })),
    choose({ tag: 'read', item: 'g:nikuwaete', cols: 1, prompt: 'きゅうりょうに くわえて、ボーナスも もらいました means…', opts: [{ jp: 'I got a bonus on top of my salary', ok: true }, { jp: 'My bonus replaced my salary' }, { jp: 'I got my salary but no bonus' }], ok: 'Correct. Something extra on top.', no: 'に くわえて adds something on top.' })],
    sayIt({ id: 's_shigoto_kuwaete', cue: 'Explain why you’re busy: besides work, you have to get ready for the move.', scene: 'packing', text: true, item: 'g:nikuwaete' }));
  if (n === 2) return kanjiStep(J98, [...J95, ...J96, ...J97], ['keshimasu'], ['renshuu', 'kuwaemasu'], base);
  return [
    practise(about('r_renshuu', 'read', 'What does Kenji practise?', 'The guitar', ['The piano', 'Singing'])), about('r_renshuu', 'read', 'Why is he busy?', 'Work and practice', ['Two jobs', 'Studying']),
    about('r_renshuu', 'hear', 'Why can’t he stop playing?', 'He loves music', ['He has a concert', 'His teacher says so']),
    dialogue('Late-night guitar.', [['Kenji', 'm', 's_iwanai_irarenai'], ['Mika', 'f', 's_eigo_kuwaete'], ['Kenji', 'm', 's_tabenai_irarenai'], ['Mika', 'f', 's_ame_kuwaete']]),
    ...shuffle<Card>([
      recallSound(pick(J98, 1)[0]), recallLetter(pick([...J97, ...J98], 1)[0]), writeKana(pick(J98, 1)[0], 'free'),
      spell('renshuu', 'audio'), spell('kuwaemasu', 'pic'), spell('keshimasu', 'audio'),
      buildLine(pick(IRARENAI, 1)[0], IRARENAI, 'g:naidewairarenai'), meaningOf(pick(KUWAETE, 1)[0], KUWAETE, 'g:nikuwaete'), buildLine(pick(KUWAETE, 1)[0], KUWAETE, 'g:nikuwaete'),
    ]),
    sayIt({ id: 's_warawanai_irarenai', cue: 'Last one: describe the comedy show. It was so funny you couldn’t help laughing.', scene: 'laughing', text: true, item: 'g:naidewairarenai' }),
  ];
}
function chapter147(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kyouto', 'read', 'What kind of town is Kyoto?', 'An old town', ['A new town', 'A small village'])), q('r_kyouto', 'read', 'How did Aya feel at first?', 'Lonely', ['Excited', 'Tired']),
    practise(q('r_hikkoshibi', 'read', 'What did Aya turn off?', 'The light', ['The TV', 'The heater'])), q('r_hikkoshibi', 'read', 'What couldn’t she resist?', 'Taking a photo', ['Eating cake', 'Calling Mika']),
    practise(q('r_renshuu', 'read', 'How often does Kenji practise?', 'Every day', ['At weekends', 'Once a week'])), q('r_renshuu', 'read', 'Is Kenji busy?', 'Yes', ['No', 'Only at weekends']),
  ];
  if (n === 1) return [
    practise(q('r_kyouto', 'hear', 'What brought Aya to Kyoto?', 'A job', ['A trip', 'A friend'])), q('r_hikkoshibi', 'hear', 'Did the rain stop her friends?', 'No', ['Yes', 'Some of them']),
    practise(q('r_renshuu', 'hear', 'What does Kenji love?', 'Music', ['Work', 'Sport'])), q('r_kyouto', 'hear', 'How is Kyoto now for Aya?', 'Fun', ['Lonely', 'Boring']),
    meaningOf(pick(KIKKAKE, 1)[0], KIKKAKE, 'g:wokikkakeni'), meaningOf(pick(MONONO, 1)[0], MONONO, 'g:monono'), meaningOf(pick(IRARENAI, 1)[0], IRARENAI, 'g:naidewairarenai'), meaningOf(pick(KUWAETE, 1)[0], KUWAETE, 'g:nikuwaete'),
  ];
  if (n === 2) return [
    dialogue('A video call.', [['Aya', 'f', 's_toshi_totomoni'], ['Kenji', 'm', 's_wakatte_monono'], ['Mika', 'f', 's_kyuuryou_kuwaete'], ['Kenji', 'm', 's_shinpai_irarenai']]),
    practise(buildLine('s_shuushoku_kikkake', KIKKAKE, 'g:wokikkakeni')), buildLine('s_ame_kakawarazu', KAKAWARAZU, 'g:nimokakawarazu'), buildLine('s_warawanai_irarenai', IRARENAI, 'g:naidewairarenai'),
    sayIt({ id: 's_kazoku_totomoni', cue: 'Introduce yourself at a neighbourhood meeting: you live in Kyoto with your family.', scene: 'family', text: true, item: 'g:totomoni' }),
    sayIt({ id: 's_hikkoshita_monono', cue: 'Admit to your mother: you’ve moved, but you don’t have any friends yet.', scene: 'moving', text: true, item: 'g:monono' }),
    sayIt({ id: 's_byouki_kakawarazu', cue: 'Tell your boss about your colleague: he came to work despite being ill.', scene: 'office', text: true, item: 'g:nimokakawarazu' }),
    sayIt({ id: 's_eigo_kuwaete', cue: 'Recommend a candidate: in addition to English, she speaks Japanese.', scene: 'interview', text: true, item: 'g:nikuwaete' }),
  ];
  const J = [...J96, ...J97, ...J98];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W35, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KIKKAKE, 1)[0], KIKKAKE, 'g:wokikkakeni'), meaningOf(pick(TOMONI, 1)[0], TOMONI, 'g:totomoni'), buildLine(pick(MONONO, 1)[0], MONONO, 'g:monono'), meaningOf(pick(KAKAWARAZU, 1)[0], KAKAWARAZU, 'g:nimokakawarazu'),
      buildLine(pick(IRARENAI, 1)[0], IRARENAI, 'g:naidewairarenai'), meaningOf(pick(KUWAETE, 1)[0], KUWAETE, 'g:nikuwaete'),
    ]),
    sayIt({ id: 's_tabenai_irarenai', cue: 'Last one: explain the empty cake box. It looked so good you couldn’t resist eating it.', scene: 'cake', text: true, item: 'g:naidewairarenai' }),
  ];
}

const BEKI = ['s_mamoru_beki', 's_sekinin_beki', 's_iu_beki_dewa', 's_ayamaru_beki'], MOCHIRON = ['s_eigo_wamochiron', 's_heijitsu_wamochiron', 's_kodomo_wamochiron', 's_aji_wamochiron'];
const TOIUYORI = ['s_heya_toiuyori', 's_samui_toiuyori', 's_tomodachi_toiuyori', 's_shumi_toiuyori'], TOITTEMO = ['s_heya_toittemo', 's_ryouri_toittemo', 's_ryokou_toittemo', 's_isogashii_toittemo'];
const OKINI = ['s_ichinichi_okini', 's_gofun_okini', 's_ichiretsu_okini', 's_isshuukan_okini'], TOIUKOTO = ['s_chuushi_kotoda', 's_kekkon_kotoda', 's_kaigai_kotoda', 's_ame_kotoda'];
const J99 = [...'仕事作'], J100 = [...'部屋着'], J101 = [...'暑静夢'], W36 = ['sekinin', 'jouhou', 'semai', 'kibun', 'tsuukin', 'buchou', 'shigoto', 'heya'];
function chapter148(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sekinin'], ['renshuu'], 'beki', BEKI, [
    practise(choose({ tag: 'read', item: 'g:beki', cols: 1, prompt: 'You SHOULD keep your promises: やくそくは まもる ＿です', opts: [{ jp: 'べき', ok: true }, { jp: 'はず' }, { jp: 'わけ' }], ok: 'Correct. べき: what is right.', no: 'Should, as a duty: べき.' })),
    choose({ tag: 'read', item: 'g:beki', cols: 1, prompt: 'すぐに あやまる べきでした means…', opts: [{ jp: 'I should have apologised right away', ok: true }, { jp: 'I apologised right away' }, { jp: 'I’ll apologise right away' }], ok: 'Correct. べきでした: should have, with regret.', no: 'べきでした looks back: should have.' })],
    sayIt({ id: 's_iu_beki_dewa', cue: 'Your friend said something cruel about a colleague. Tell them they shouldn’t say that kind of thing.', scene: 'angry', text: true, item: 'g:beki' }));
  if (n === 1) return gStep(['jouhou'], ['sekinin'], 'wamochiron', MOCHIRON, [
    practise(choose({ tag: 'read', item: 'g:wamochiron', cols: 1, prompt: 'Children OF COURSE, and adults too: こどもは ＿、おとなも たのしめます', opts: [{ jp: 'もちろん', ok: true }, { jp: 'ばかりか' }, { jp: 'として' }], ok: 'Correct. は もちろん: needless to say.', no: 'Needless to say: は もちろん.' })),
    choose({ tag: 'read', item: 'g:wamochiron', cols: 1, prompt: 'あじは もちろん、みためも きれいです. What is taken for granted?', opts: [{ jp: 'That it tastes good', ok: true }, { jp: 'That it looks good' }, { jp: 'Neither' }], ok: 'Correct. The は もちろん part is the obvious one.', no: 'The thing before は もちろん is the obvious one: the taste.' })],
    sayIt({ id: 's_heijitsu_wamochiron', cue: 'A friend wants to meet on Saturday. Say you work weekends too, never mind weekdays.', scene: 'office', text: true, item: 'g:wamochiron' }));
  if (n === 2) return kanjiStep(J99, [...J96, ...J97, ...J98], [], ['shigoto', 'tsukurimasu'], base);
  return [
    practise(about('r_shigoto', 'read', 'What does Kenji think you should have at work?', 'Responsibility', ['Fun', 'Free time'])), about('r_shigoto', 'read', 'Does he work weekends?', 'Sometimes', ['Never', 'Every weekend']),
    about('r_shigoto', 'hear', 'What does he do when he should rest?', 'Rests properly', ['Keeps working', 'Goes out']),
    dialogue('The new team.', [['Kenji', 'm', 's_mamoru_beki'], ['Aya', 'f', 's_eigo_wamochiron'], ['Kenji', 'm', 's_sekinin_beki'], ['Aya', 'f', 's_kodomo_wamochiron']]),
    ...shuffle<Card>([
      recallSound(pick(J99, 1)[0]), recallLetter(pick(J99, 1)[0]), writeKana(pick(J99, 1)[0], 'free'),
      spell('sekinin', 'audio'), spell('jouhou', 'pic'), spell('shigoto', 'audio'),
      buildLine(pick(BEKI, 1)[0], BEKI, 'g:beki'), meaningOf(pick(MOCHIRON, 1)[0], MOCHIRON, 'g:wamochiron'), buildLine(pick(MOCHIRON, 1)[0], MOCHIRON, 'g:wamochiron'),
    ]),
    sayIt({ id: 's_ayamaru_beki', cue: 'Last one: you were rude to a friend and waited a week to say sorry. Admit you should have apologised right away.', scene: 'friends', text: true, item: 'g:beki' }),
  ];
}
function chapter149(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['semai'], ['jouhou'], 'toiuyori', TOIUYORI, [
    practise(choose({ tag: 'read', item: 'g:toiuyori', cols: 1, prompt: 'It’s not so much cold AS painful: さむいと ＿、いたいです', opts: [{ jp: 'いうより', ok: true }, { jp: 'いっても' }, { jp: 'いえば' }], ok: 'Correct. と いうより: rather than.', no: 'Rather than: と いうより.' })),
    choose({ tag: 'read', item: 'g:toiuyori', cols: 1, prompt: 'かのじょは ともだちと いうより、かぞくです means…', opts: [{ jp: 'She’s more family than a friend', ok: true }, { jp: 'She’s a friend of the family' }, { jp: 'She says she’s family' }], ok: 'Correct. The second word fits better.', no: 'と いうより swaps in a better word: family.' })],
    sayIt({ id: 's_shumi_toiuyori', cue: 'Someone asks about your weekend baking. Say it’s more a job than a hobby now.', scene: 'bakery', text: true, item: 'g:toiuyori' }));
  if (n === 1) return gStep(['kibun'], ['semai'], 'toittemo', TOITTEMO, [
    practise(choose({ tag: 'read', item: 'g:toittemo', cols: 1, prompt: 'I can cook, BUT only simple things: りょうりが できると ＿、かんたんな ものだけです', opts: [{ jp: 'いっても', ok: true }, { jp: 'いうより' }, { jp: 'いうのは' }], ok: 'Correct. と いっても lowers expectations.', no: 'To lower expectations: と いっても.' })),
    choose({ tag: 'read', item: 'g:toittemo', cols: 1, prompt: 'りょこうと いっても、いっぱく だけです. Is it a long trip?', opts: [{ jp: 'No, just one night', ok: true }, { jp: 'Yes, a long one' }], ok: 'Correct. と いっても makes it smaller.', no: 'と いっても lowers expectations: just one night.' })],
    sayIt({ id: 's_isogashii_toittemo', cue: 'Your friend apologises for bothering you while you’re busy. Say you’re busy, but only a little.', scene: 'busy', text: true, item: 'g:toittemo' }));
  if (n === 2) return kanjiStep(J100, [...J97, ...J98, ...J99], [], ['heya', 'tsukimasu'], base);
  return [
    practise(about('r_semaiheya', 'read', 'What is Mika’s new room like?', 'Very cramped', ['Big', 'Old'])), about('r_semaiheya', 'read', 'What does she compare it to?', 'A box', ['A cupboard', 'A train']),
    about('r_semaiheya', 'hear', 'Why is she in a good mood?', 'It’s five minutes from the station', ['It’s cheap', 'It’s quiet']),
    dialogue('The tiny flat.', [['Mika', 'f', 's_heya_toittemo'], ['Kenji', 'm', 's_samui_toiuyori'], ['Mika', 'f', 's_heya_toiuyori'], ['Kenji', 'm', 's_ryokou_toittemo']]),
    ...shuffle<Card>([
      recallSound(pick(J100, 1)[0]), recallLetter(pick([...J99, ...J100], 1)[0]), writeKana(pick(J100, 1)[0], 'free'),
      spell('semai', 'audio'), spell('kibun', 'pic'), spell('heya', 'audio'),
      buildLine(pick(TOIUYORI, 1)[0], TOIUYORI, 'g:toiuyori'), meaningOf(pick(TOITTEMO, 1)[0], TOITTEMO, 'g:toittemo'), buildLine(pick(TOITTEMO, 1)[0], TOITTEMO, 'g:toittemo'),
    ]),
    sayIt({ id: 's_tomodachi_toiuyori', cue: 'Last one: introduce your oldest friend. Say she’s more family than a friend.', scene: 'friends', text: true, item: 'g:toiuyori' }),
  ];
}
function chapter150(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tsuukin'], ['kibun'], 'okini', OKINI, [
    practise(choose({ tag: 'read', item: 'g:okini', cols: 1, prompt: 'The bus comes EVERY five minutes: バスは ごふん ＿ きます', opts: [{ jp: 'おきに', ok: true }, { jp: 'ごろに' }, { jp: 'までに' }], ok: 'Correct. おきに: at regular gaps.', no: 'Every five minutes: ごふん おきに.' })),
    choose({ tag: 'read', item: 'g:okini', cols: 1, prompt: 'いちにち おきに ジムに いきます. How often?', opts: [{ jp: 'Every other day', ok: true }, { jp: 'Every day' }, { jp: 'Once a day' }], ok: 'Correct. With days, おき skips one.', no: 'With days, おきに skips one: every other day.' })],
    sayIt({ id: 's_ichiretsu_okini', cue: 'You’re organising an exam room. Ask everyone to sit in every other row.', scene: 'classroom', text: true, item: 'g:okini' }));
  if (n === 1) return gStep(['buchou'], ['tsuukin'], 'toiukotoda', TOIUKOTO, [
    practise(choose({ tag: 'read', item: 'g:toiukotoda', cols: 1, prompt: 'APPARENTLY the match is off: しあいは ちゅうしだと いう ＿です', opts: [{ jp: 'こと', ok: true }, { jp: 'もの' }, { jp: 'わけ' }], ok: 'Correct. と いう ことだ: I hear.', no: 'Passing on news: と いう ことです.' })),
    choose({ tag: 'read', item: 'g:toiukotoda', cols: 1, prompt: 'せんぱいは らいげつ けっこんすると いう ことです. Who says so?', opts: [{ jp: 'Someone else; the speaker heard it', ok: true }, { jp: 'The speaker decided it' }, { jp: 'The senior, to the speaker’s face' }], ok: 'Correct. It’s second-hand news.', no: 'と いう ことだ passes on what you heard.' })],
    sayIt({ id: 's_ame_kotoda', cue: 'Your flatmate is going out. Tell them that according to the forecast, it’s going to rain.', scene: 'forecast', text: true, item: 'g:toiukotoda' }));
  if (n === 2) return kanjiStep(J101, [...J98, ...J99, ...J100], [], ['atsui', 'shizuka'], base);
  return [
    practise(about('r_tsuukin', 'read', 'How does Aya get to work?', 'By bicycle, every other day', ['By train', 'On foot every day'])), about('r_tsuukin', 'read', 'Who told her the news?', 'Her senior', ['Her manager', 'Kenji']),
    about('r_tsuukin', 'hear', 'What will start next month?', 'A new bus', ['A new train', 'A new job']),
    dialogue('Office rumours.', [['Aya', 'f', 's_kaigai_kotoda'], ['Kenji', 'm', 's_kekkon_kotoda'], ['Aya', 'f', 's_ichinichi_okini'], ['Kenji', 'm', 's_gofun_okini']]),
    ...shuffle<Card>([
      recallSound(pick(J101, 1)[0]), recallLetter(pick([...J100, ...J101], 1)[0]), writeKana(pick(J101, 1)[0], 'free'),
      spell('tsuukin', 'audio'), spell('buchou', 'pic'), spell('yume', 'audio'),
      buildLine(pick(OKINI, 1)[0], OKINI, 'g:okini'), meaningOf(pick(TOIUKOTO, 1)[0], TOIUKOTO, 'g:toiukotoda'), buildLine(pick(TOIUKOTO, 1)[0], TOIUKOTO, 'g:toiukotoda'),
    ]),
    sayIt({ id: 's_chuushi_kotoda', cue: 'Last one: phone your teammate. Apparently tomorrow’s match is called off.', scene: 'football', text: true, item: 'g:toiukotoda' }),
  ];
}
function chapter151(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shigoto', 'read', 'When does Kenji work, besides weekdays?', 'Sometimes at weekends', ['At night', 'Never'])), q('r_shigoto', 'read', 'Does Kenji rest?', 'Yes, when he should', ['Never', 'Too much']),
    practise(q('r_semaiheya', 'read', 'Where is Mika’s room?', 'Five minutes from the station', ['Next to the sea', 'In Kyoto'])), q('r_semaiheya', 'read', 'How is Mika’s mood?', 'Good', ['Bad', 'Sad']),
    practise(q('r_tsuukin', 'read', 'Where does Aya live?', 'Kyoto', ['Tokyo', 'Osaka'])), q('r_tsuukin', 'read', 'What will get easier?', 'Her commute', ['Her job', 'Her studies']),
  ];
  if (n === 1) return [
    practise(q('r_shigoto', 'hear', 'What should you take at work, says Kenji?', 'Responsibility', ['Breaks', 'Notes'])), q('r_semaiheya', 'hear', 'What did Mika do?', 'Moved to a new room', ['Bought a house', 'Started a job']),
    practise(q('r_tsuukin', 'hear', 'How often does Aya cycle?', 'Every other day', ['Every day', 'Once a week'])), q('r_semaiheya', 'hear', 'Is the room big?', 'No, it’s cramped', ['Yes', 'Quite big']),
    meaningOf(pick(BEKI, 1)[0], BEKI, 'g:beki'), meaningOf(pick(TOIUYORI, 1)[0], TOIUYORI, 'g:toiuyori'), meaningOf(pick(OKINI, 1)[0], OKINI, 'g:okini'), meaningOf(pick(TOIUKOTO, 1)[0], TOIUKOTO, 'g:toiukotoda'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Mika', 'f', 's_ryouri_toittemo'], ['Kenji', 'm', 's_aji_wamochiron'], ['Aya', 'f', 's_isshuukan_okini'], ['Kenji', 'm', 's_iu_beki_dewa']]),
    practise(buildLine('s_mamoru_beki', BEKI, 'g:beki')), buildLine('s_eigo_wamochiron', MOCHIRON, 'g:wamochiron'), buildLine('s_heya_toittemo', TOITTEMO, 'g:toittemo'),
    sayIt({ id: 's_sekinin_beki', cue: 'Advise a new colleague: you should take responsibility for your own work.', scene: 'responsibility', text: true, item: 'g:beki' }),
    sayIt({ id: 's_heya_toiuyori', cue: 'Show a friend your tiny new flat. Say it’s less a room than a box.', scene: 'cramped', text: true, item: 'g:toiuyori' }),
    sayIt({ id: 's_gofun_okini', cue: 'A tourist asks how often the bus comes. Say every five minutes.', scene: 'bus', text: true, item: 'g:okini' }),
    sayIt({ id: 's_kaigai_kotoda', cue: 'Whisper to a colleague: apparently the manager is going overseas.', scene: 'gossip', text: true, item: 'g:toiukotoda' }),
  ];
  const J = [...J99, ...J100, ...J101];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W36, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BEKI, 1)[0], BEKI, 'g:beki'), meaningOf(pick(MOCHIRON, 1)[0], MOCHIRON, 'g:wamochiron'), buildLine(pick(TOIUYORI, 1)[0], TOIUYORI, 'g:toiuyori'), meaningOf(pick(TOITTEMO, 1)[0], TOITTEMO, 'g:toittemo'),
      buildLine(pick(OKINI, 1)[0], OKINI, 'g:okini'), meaningOf(pick(TOIUKOTO, 1)[0], TOIUKOTO, 'g:toiukotoda'),
    ]),
    sayIt({ id: 's_kekkon_kotoda', cue: 'Last one: share the news. You hear your senior is getting married next month.', scene: 'wedding', text: true, item: 'g:toiukotoda' }),
  ];
}

const KUSENI = ['s_shiranai_kuseni', 's_heta_kuseni', 's_kodomo_kuseni', 's_iya_kuseni'], SHOUGANAI = ['s_nemukute_shouganai', 's_shinpai_shouganai', 's_atsukute_shouganai', 's_onaka_shouganai'];
const HODO2 = ['s_naku_hodo', 's_shinu_hodo', 's_shinjirarenai_hodo', 's_arukenai_hodo'], KAKE = ['s_yomikake', 's_tabekake', 's_iikakete', 's_kakikake'];
const DARAKE = ['s_gomi_darake', 's_machigai_darake', 's_doro_darake', 's_kizu_darake'], TOSHITEMO = ['s_ame_toshitemo', 's_takai_toshitemo', 's_isoida_toshitemo', 's_hikui_toshitemo'];
const J102 = [...'知発表'], J103 = [...'品番号'], J104 = [...'低直暖'], W37 = ['shirimasu', 'happyou', 'tenrankai', 'sakuhin', 'gomi', 'hikui'];
function chapter152(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shirimasu'], ['buchou'], 'kuseni', KUSENI, [
    practise(choose({ tag: 'read', item: 'g:kuseni', cols: 1, prompt: 'He’s bad at it, YET he always sings (said with a frown): かれは へたな ＿、いつも うたいたがります', opts: [{ jp: 'くせに', ok: true }, { jp: 'ために' }, { jp: 'として' }], ok: 'Correct. くせに: and yet, with a complaint.', no: 'A complaint about someone: くせに.' })),
    choose({ tag: 'read', item: 'g:kuseni', cols: 1, prompt: 'こどもの くせに、なまいきです. How does the speaker feel?', opts: [{ jp: 'Annoyed', ok: true }, { jp: 'Impressed' }, { jp: 'Worried' }], ok: 'Correct. くせに criticises.', no: 'くせに always carries a complaint: annoyed.' })],
    sayIt({ id: 's_shiranai_kuseni', cue: 'Your brother criticises your plan but has no idea about it. Tell him: you don’t know anything, so don’t complain.', scene: 'angry', text: true, item: 'g:kuseni' }));
  if (n === 1) return gStep(['happyou'], ['shirimasu'], 'teshouganai', SHOUGANAI, [
    practise(choose({ tag: 'read', item: 'g:teshouganai', cols: 1, prompt: 'I’m SO sleepy I can’t stand it: ねむくて ＿です', opts: [{ jp: 'しょうがない', ok: true }, { jp: 'かまわない' }, { jp: 'ほしい' }], ok: 'Correct. てしょうがない: unbearably.', no: 'Too strong to bear: てしょうがない.' })),
    choose({ tag: 'read', item: 'g:teshouganai', cols: 1, prompt: 'おなかが すいて しょうがないです means…', opts: [{ jp: 'I’m absolutely starving', ok: true }, { jp: 'I’m not hungry at all' }, { jp: 'I can’t eat any more' }], ok: 'Correct.', no: 'てしょうがない makes the feeling very strong: starving.' })],
    sayIt({ id: 's_nemukute_shouganai', cue: 'It’s three in the afternoon and you slept badly. Tell your colleague you’re so sleepy you can’t stand it.', scene: 'sleepy', text: true, item: 'g:teshouganai' }));
  if (n === 2) return kanjiStep(J102, [...J99, ...J100, ...J101], [], [], base);
  return [
    practise(about('r_kenji_happyou', 'read', 'What does Kenji have next week?', 'An important presentation', ['A holiday', 'An exam'])), about('r_kenji_happyou', 'read', 'Who laughs at him?', 'His younger brother', ['His manager', 'Aya']),
    about('r_kenji_happyou', 'hear', 'What is Kenji doing about it?', 'Preparing properly', ['Nothing', 'Asking for help']),
    dialogue('Brothers.', [['Kenji', 'm', 's_shinpai_shouganai'], ['Aya', 'f', 's_heta_kuseni'], ['Kenji', 'm', 's_atsukute_shouganai'], ['Aya', 'f', 's_iya_kuseni']]),
    ...shuffle<Card>([
      recallSound(pick(J102, 1)[0]), recallLetter(pick(J102, 1)[0]), writeKana(pick(J102, 1)[0], 'free'),
      spell('shirimasu', 'audio'), spell('happyou', 'pic'), spell('shigoto', 'audio'),
      buildLine(pick(KUSENI, 1)[0], KUSENI, 'g:kuseni'), meaningOf(pick(SHOUGANAI, 1)[0], SHOUGANAI, 'g:teshouganai'), buildLine(pick(SHOUGANAI, 1)[0], SHOUGANAI, 'g:teshouganai'),
    ]),
    sayIt({ id: 's_onaka_shouganai', cue: 'Last one: you skipped lunch. Tell your friend you’re absolutely starving.', scene: 'food', text: true, item: 'g:teshouganai' }),
  ];
}
function chapter153(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tenrankai'], ['happyou'], 'hodo', HODO2, [
    practise(choose({ tag: 'read', item: 'g:hodo', cols: 1, prompt: 'So beautiful it was unbelievable: しんじられない ＿ きれいでした', opts: [{ jp: 'ほど', ok: true }, { jp: 'だけ' }, { jp: 'まで' }], ok: 'Correct. ほど: to the point of.', no: 'To the point of: ほど.' })),
    choose({ tag: 'read', item: 'g:hodo', cols: 1, prompt: 'しぬ ほど つかれました. Is the speaker in danger?', opts: [{ jp: 'No, just very tired', ok: true }, { jp: 'Yes, very ill' }], ok: 'Correct. ほど often exaggerates.', no: 'ほど exaggerates, like “dead tired”.' })],
    sayIt({ id: 's_arukenai_hodo', cue: 'After a long hike, tell your friend your feet hurt so much you can’t walk.', scene: 'leg', text: true, item: 'g:hodo' }));
  if (n === 1) return gStep(['sakuhin'], ['tenrankai'], 'kake', KAKE, [
    practise(choose({ tag: 'read', item: 'g:kake', cols: 1, prompt: 'A HALF-eaten cake: たべ＿の ケーキ', opts: [{ jp: 'かけ', ok: true }, { jp: 'すぎ' }, { jp: 'たて' }], ok: 'Correct. かけ: started, not finished.', no: 'Half-done: かけ.' })),
    choose({ tag: 'read', item: 'g:kake', cols: 1, prompt: 'かのじょは なにか いいかけて、やめました. Did she finish her sentence?', opts: [{ jp: 'No, she stopped', ok: true }, { jp: 'Yes' }], ok: 'Correct. いいかけて: started to say.', no: 'いいかけて: she started, then stopped.' })],
    sayIt({ id: 's_yomikake', cue: 'A friend offers to lend you a novel. Say you already have lots of half-read books.', scene: 'library', text: true, item: 'g:kake' }));
  if (n === 2) return kanjiStep(J103, [...J100, ...J101, ...J102], [], [], base);
  return [
    practise(about('r_tenrankai', 'read', 'Whose exhibition was it?', 'Her friend’s', ['Her own', 'A famous artist’s'])), about('r_tenrankai', 'read', 'How did she feel?', 'So moved she nearly cried', ['Bored', 'Angry']),
    about('r_tenrankai', 'hear', 'Why didn’t she read on the way home?', 'She was too sleepy', ['She forgot her book', 'The train was full']),
    dialogue('After the gallery.', [['Aya', 'f', 's_naku_hodo'], ['Kenji', 'm', 's_shinu_hodo'], ['Aya', 'f', 's_tabekake'], ['Kenji', 'm', 's_kakikake']]),
    ...shuffle<Card>([
      recallSound(pick(J103, 1)[0]), recallLetter(pick([...J102, ...J103], 1)[0]), writeKana(pick(J103, 1)[0], 'free'),
      spell('tenrankai', 'audio'), spell('sakuhin', 'pic'), spell('bangou', 'audio'),
      buildLine(pick(HODO2, 1)[0], HODO2, 'g:hodo'), meaningOf(pick(KAKE, 1)[0], KAKE, 'g:kake'), buildLine(pick(KAKE, 1)[0], KAKE, 'g:kake'),
    ]),
    sayIt({ id: 's_shinjirarenai_hodo', cue: 'Last one: describe the view from the mountain top. It was unbelievably beautiful.', scene: 'fuji', text: true, item: 'g:hodo' }),
  ];
}
function chapter154(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['gomi'], ['sakuhin'], 'darake', DARAKE, [
    practise(choose({ tag: 'read', item: 'g:darake', cols: 1, prompt: 'This essay is FULL OF mistakes: この さくぶんは まちがい＿です', opts: [{ jp: 'だらけ', ok: true }, { jp: 'ばかり' }, { jp: 'っぽい' }], ok: 'Correct. だらけ: covered in something bad.', no: 'Full of something unwanted: だらけ.' })),
    choose({ tag: 'read', item: 'g:darake', cols: 1, prompt: 'こどもの くつが どろだらけです. What are the shoes like?', opts: [{ jp: 'Covered in mud', ok: true }, { jp: 'Brand new' }, { jp: 'Too small' }], ok: 'Correct.', no: 'どろだらけ: covered in mud.' })],
    sayIt({ id: 's_gomi_darake', cue: 'Your flatmate asks why you look shocked. Say the room is full of rubbish.', scene: 'messy', text: true, item: 'g:darake' }));
  if (n === 1) return gStep(['hikui'], ['gomi'], 'toshitemo', TOSHITEMO, [
    practise(choose({ tag: 'read', item: 'g:toshitemo', cols: 1, prompt: 'EVEN IF it’s expensive, I want it: たかいと ＿、かいたいです', opts: [{ jp: 'しても', ok: true }, { jp: 'すれば' }, { jp: 'したら' }], ok: 'Correct. と しても: even if.', no: 'Even if, imagining it: と しても.' })),
    choose({ tag: 'read', item: 'g:toshitemo', cols: 1, prompt: 'いまから いそいだと しても、まにあいません means…', opts: [{ jp: 'Even if we hurry now, we won’t make it', ok: true }, { jp: 'If we hurry now, we’ll make it' }, { jp: 'We hurried, so we made it' }], ok: 'Correct.', no: 'と しても: even if, and it changes nothing.' })],
    sayIt({ id: 's_ame_toshitemo', cue: 'Your friend worries the festival might be rained off. Say that even if it rains, you’ll go.', scene: 'rain', text: true, item: 'g:toshitemo' }));
  if (n === 2) return kanjiStep(J104, [...J101, ...J102, ...J103], [], [], base);
  return [
    practise(about('r_katazuke', 'read', 'What was Mika’s room like?', 'Full of rubbish', ['Very clean', 'Empty'])), about('r_katazuke', 'read', 'What is her excuse?', 'She was busy', ['She was ill', 'She was away']),
    about('r_katazuke', 'hear', 'What will she fix?', 'A broken chair', ['A door', 'A window']),
    dialogue('The big tidy.', [['Mika', 'f', 's_machigai_darake'], ['Kenji', 'm', 's_doro_darake'], ['Mika', 'f', 's_takai_toshitemo'], ['Kenji', 'm', 's_isoida_toshitemo']]),
    ...shuffle<Card>([
      recallSound(pick(J104, 1)[0]), recallLetter(pick([...J103, ...J104], 1)[0]), writeKana(pick(J104, 1)[0], 'free'),
      spell('gomi', 'audio'), spell('hikui', 'pic'), spell('naoshimasu', 'audio'),
      buildLine(pick(DARAKE, 1)[0], DARAKE, 'g:darake'), meaningOf(pick(TOSHITEMO, 1)[0], TOSHITEMO, 'g:toshitemo'), buildLine(pick(TOSHITEMO, 1)[0], TOSHITEMO, 'g:toshitemo'),
    ]),
    sayIt({ id: 's_hikui_toshitemo', cue: 'Last one: a friend says the job you want is hard to get. Say even if the chances are low, you’ll give it a try.', scene: 'lowbar', text: true, item: 'g:toshitemo' }),
  ];
}
function chapter155(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kenji_happyou', 'read', 'How does Kenji feel about the presentation?', 'Very worried', ['Calm', 'Excited'])), q('r_kenji_happyou', 'read', 'What does his brother say?', 'That he worries too much', ['That he’ll fail', 'That he’s clever']),
    practise(q('r_tenrankai', 'read', 'Where did Aya go?', 'An exhibition', ['A concert', 'A café'])), q('r_tenrankai', 'read', 'What kind of book was she reading?', 'A half-read one', ['A new one', 'A borrowed one']),
    practise(q('r_katazuke', 'read', 'What will Mika do today?', 'Tidy everything', ['Go shopping', 'Sleep'])), q('r_katazuke', 'read', 'What does she think of the mess?', 'It’s terrible', ['It’s fine', 'It’s funny']),
  ];
  if (n === 1) return [
    practise(q('r_kenji_happyou', 'hear', 'When is the presentation?', 'Next week', ['Tomorrow', 'Next month'])), q('r_tenrankai', 'hear', 'What did Aya see?', 'Her friend’s work', ['A film', 'A play']),
    practise(q('r_katazuke', 'hear', 'What was broken?', 'A chair', ['A table', 'A lamp'])), q('r_tenrankai', 'hear', 'Did she read on the way home?', 'No, she was too sleepy', ['Yes, the whole book', 'Yes, a little']),
    meaningOf(pick(KUSENI, 1)[0], KUSENI, 'g:kuseni'), meaningOf(pick(HODO2, 1)[0], HODO2, 'g:hodo'), meaningOf(pick(DARAKE, 1)[0], DARAKE, 'g:darake'), meaningOf(pick(TOSHITEMO, 1)[0], TOSHITEMO, 'g:toshitemo'),
  ];
  if (n === 2) return [
    dialogue('Sunday evening.', [['Mika', 'f', 's_kizu_darake'], ['Kenji', 'm', 's_kodomo_kuseni'], ['Aya', 'f', 's_iikakete'], ['Kenji', 'm', 's_nemukute_shouganai']]),
    practise(buildLine('s_naku_hodo', HODO2, 'g:hodo')), buildLine('s_yomikake', KAKE, 'g:kake'), buildLine('s_gomi_darake', DARAKE, 'g:darake'),
    sayIt({ id: 's_iya_kuseni', cue: 'Tease a friend who said they hated karaoke, then sang all night: you said you didn’t want to, yet you looked like you were enjoying it.', scene: 'karaoke', text: true, item: 'g:kuseni' }),
    sayIt({ id: 's_shinpai_shouganai', cue: 'Tell a friend you can’t stop worrying about your presentation.', scene: 'presentation', text: true, item: 'g:teshouganai' }),
    sayIt({ id: 's_tabekake', cue: 'Tell your flatmate you put the half-eaten cake in the fridge.', scene: 'cake', text: true, item: 'g:kake' }),
    sayIt({ id: 's_takai_toshitemo', cue: 'You love a coat in a shop window. Say even if it’s expensive, you want to buy it.', scene: 'clothes', text: true, item: 'g:toshitemo' }),
  ];
  const J = [...J102, ...J103, ...J104];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W37.slice(1), 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KUSENI, 1)[0], KUSENI, 'g:kuseni'), meaningOf(pick(SHOUGANAI, 1)[0], SHOUGANAI, 'g:teshouganai'), buildLine(pick(HODO2, 1)[0], HODO2, 'g:hodo'), meaningOf(pick(KAKE, 1)[0], KAKE, 'g:kake'),
      buildLine(pick(DARAKE, 1)[0], DARAKE, 'g:darake'), meaningOf(pick(TOSHITEMO, 1)[0], TOSHITEMO, 'g:toshitemo'),
    ]),
    sayIt({ id: 's_machigai_darake', cue: 'Last one: hand back a friend’s essay, gently. Say it’s full of mistakes.', scene: 'handwriting', text: true, item: 'g:darake' }),
  ];
}

const KIRU = ['s_hashirikiru', 's_tabekirenai', 's_tsukaikiru', 's_chikara_dashikiru'], KOTONI = ['s_ureshii_kotoni', 's_zannen_kotoni', 's_odoroita_kotoni', 's_fushigi_kotoni'];
const NIKAKETE = ['s_konya_nikakete', 's_tsuyu_nikakete', 's_yuki_nikakete', 's_komu_nikakete'], HOKANAI = ['s_aruku_hokanai', 's_matsu_hokanai', 's_ayamaru_hokanai', 's_akirameru_hokanai'];
const DAKEDENAKU = ['s_shizen_dakedenaku', 's_eigo_dakedenaku', 's_gakusei_dakedenaku', 's_miru_dakedenaku'], MUKE = ['s_shoshinsha_muke', 's_kodomo_muke', 's_gaikokujin_muke', 's_wakamono_muke'];
const J105 = [...'朝昼夜'], J106 = [...'目耳手'], J107 = [...'早少力'], W38 = ['marason', 'takarakuji', 'tsuyu', 'shuuden', 'shizen', 'shoshinsha'];
function chapter156(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['marason'], ['hikui'], 'kiru', KIRU, [
    practise(choose({ tag: 'read', item: 'g:kiru', cols: 1, prompt: 'I can’t eat it ALL: こんなに たくさん、たべ＿ません', opts: [{ jp: 'きれ', ok: true }, { jp: 'かけ' }, { jp: 'すぎ' }], ok: 'Correct. きれない: can’t get through it all.', no: 'Can’t finish it all: たべきれません.' })),
    choose({ tag: 'read', item: 'g:kiru', cols: 1, prompt: 'きゅうりょうを ぜんぶ つかいきりました. How much money is left?', opts: [{ jp: 'None', ok: true }, { jp: 'Half' }, { jp: 'Most of it' }], ok: 'Correct. つかいきる: use up completely.', no: 'きる means completely: none left.' })],
    sayIt({ id: 's_hashirikiru', cue: 'Your friend asks how the marathon went. Say you ran it all the way to the end.', scene: 'marathon', text: true, item: 'g:kiru' }));
  if (n === 1) return gStep(['takarakuji'], ['marason'], 'kotoni', KOTONI, [
    practise(choose({ tag: 'read', item: 'g:kotoni', cols: 1, prompt: 'SADLY, we lost the match: ざんねんな ＿、しあいに まけました', opts: [{ jp: 'ことに', ok: true }, { jp: 'ように' }, { jp: 'ために' }], ok: 'Correct. ことに puts the feeling first.', no: 'Feeling first, then the news: ことに.' })),
    choose({ tag: 'read', item: 'g:kotoni', cols: 1, prompt: 'おどろいた ことに、かれは もう けっこんして いました. How did the speaker feel?', opts: [{ jp: 'Surprised', ok: true }, { jp: 'Bored' }, { jp: 'Angry' }], ok: 'Correct. おどろいた: surprised.', no: 'おどろいた ことに: to my surprise.' })],
    sayIt({ id: 's_ureshii_kotoni', cue: 'Share some good news with a friend: to your delight, you won the lottery.', scene: 'lottery', text: true, item: 'g:kotoni' }));
  if (n === 2) return kanjiStep(J105, [...J102, ...J103, ...J104], [], [], base);
  return [
    practise(about('r_marason', 'read', 'Was this Kenji’s first marathon?', 'Yes', ['No, his second', 'No, his tenth'])), about('r_marason', 'read', 'Did he want to stop?', 'Yes, halfway', ['No, never', 'Yes, at the start']),
    about('r_marason', 'hear', 'Who was waiting at the finish?', 'His family', ['His manager', 'Nobody']),
    dialogue('After the race.', [['Kenji', 'm', 's_chikara_dashikiru'], ['Aya', 'f', 's_tabekirenai'], ['Kenji', 'm', 's_zannen_kotoni'], ['Aya', 'f', 's_fushigi_kotoni']]),
    ...shuffle<Card>([
      recallSound(pick(J105, 1)[0]), recallLetter(pick(J105, 1)[0]), writeKana(pick(J105, 1)[0], 'free'),
      spell('marason', 'audio'), spell('takarakuji', 'pic'), spell('hiru', 'audio'),
      buildLine(pick(KIRU, 1)[0], KIRU, 'g:kiru'), meaningOf(pick(KOTONI, 1)[0], KOTONI, 'g:kotoni'), buildLine(pick(KOTONI, 1)[0], KOTONI, 'g:kotoni'),
    ]),
    sayIt({ id: 's_tsukaikiru', cue: 'Last one: it’s the 20th and your wallet is empty. Admit you’ve spent your whole salary.', scene: 'wallet', text: true, item: 'g:kiru' }),
  ];
}
function chapter157(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tsuyu'], ['takarakuji'], 'nikakete', NIKAKETE, [
    practise(choose({ tag: 'read', item: 'g:nikakete', cols: 1, prompt: 'Crowded FROM the afternoon INTO the evening: ごごから よるに ＿ こみます', opts: [{ jp: 'かけて', ok: true }, { jp: 'ついて' }, { jp: 'よって' }], ok: 'Correct. から…に かけて: a stretch of time.', no: 'From … into …: に かけて.' })),
    choose({ tag: 'read', item: 'g:nikakete', cols: 1, prompt: 'から…まで and から…に かけて: which is looser?', opts: [{ jp: 'から…に かけて', ok: true }, { jp: 'から…まで' }], ok: 'Correct. に かけて is roughly.', no: 'まで is exact; に かけて is roughly.' })],
    sayIt({ id: 's_konya_nikakete', cue: 'Read out the forecast: rain from tonight into tomorrow.', scene: 'forecast', text: true, item: 'g:nikakete' }));
  if (n === 1) return gStep(['shuuden'], ['tsuyu'], 'hokanai', HOKANAI, [
    practise(choose({ tag: 'read', item: 'g:hokanai', cols: 1, prompt: 'The bus isn’t coming, so ALL WE CAN DO is wait: まつ ＿ ないです', opts: [{ jp: 'ほか', ok: true }, { jp: 'ほど' }, { jp: 'まで' }], ok: 'Correct. ほかない: no other choice.', no: 'Only one option: ほか ない.' })),
    choose({ tag: 'read', item: 'g:hokanai', cols: 1, prompt: 'Which means the same as あやまる ほか ありません?', opts: [{ jp: 'あやまる しか ありません', ok: true }, { jp: 'あやまる ことは ありません' }, { jp: 'あやまった ことが ありません' }], ok: 'Correct. ほかない = しかない.', no: 'ほかない means the same as しかない.' })],
    sayIt({ id: 's_aruku_hokanai', cue: 'You missed the last train and taxis are too expensive. Say you have no choice but to walk home.', scene: 'lasttrain', text: true, item: 'g:hokanai' }));
  if (n === 2) return kanjiStep(J106, [...J103, ...J104, ...J105], [], [], base);
  return [
    practise(about('r_shuuden', 'read', 'Why did Mika miss the last train?', 'She drank too much with friends', ['She was working late', 'The train was cancelled'])), about('r_shuuden', 'read', 'Why didn’t she take a taxi?', 'It was too expensive', ['There weren’t any', 'She forgot']),
    about('r_shuuden', 'hear', 'How long did she walk?', 'An hour', ['Ten minutes', 'All day']),
    dialogue('The morning after.', [['Mika', 'f', 's_matsu_hokanai'], ['Kenji', 'm', 's_komu_nikakete'], ['Mika', 'f', 's_tsuyu_nikakete'], ['Kenji', 'm', 's_akirameru_hokanai']]),
    ...shuffle<Card>([
      recallSound(pick(J106, 1)[0]), recallLetter(pick([...J105, ...J106], 1)[0]), writeKana(pick(J106, 1)[0], 'free'),
      spell('tsuyu', 'audio'), spell('shuuden', 'pic'), spell('mimi', 'audio'),
      buildLine(pick(NIKAKETE, 1)[0], NIKAKETE, 'g:nikakete'), meaningOf(pick(HOKANAI, 1)[0], HOKANAI, 'g:hokanai'), buildLine(pick(HOKANAI, 1)[0], HOKANAI, 'g:hokanai'),
    ]),
    sayIt({ id: 's_ayamaru_hokanai', cue: 'Last one: you broke your friend’s favourite cup. Say it’s your fault, so you can only apologise.', scene: 'broken', text: true, item: 'g:hokanai' }),
  ];
}
function chapter158(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shizen'], ['shuuden'], 'dakedenaku', DAKEDENAKU, [
    practise(choose({ tag: 'read', item: 'g:dakedenaku', cols: 1, prompt: 'NOT ONLY the students, the teachers came too: がくせい＿、せんせいも きました', opts: [{ jp: 'だけでなく', ok: true }, { jp: 'だけあって' }, { jp: 'として' }], ok: 'Correct. だけでなく: not only.', no: 'Not only: だけでなく.' })),
    choose({ tag: 'read', item: 'g:dakedenaku', cols: 1, prompt: 'みるだけでなく、さわる ことも できます. Can you touch things?', opts: [{ jp: 'Yes', ok: true }, { jp: 'No, only look' }], ok: 'Correct.', no: 'だけでなく adds the second thing: you can touch too.' })],
    sayIt({ id: 's_eigo_dakedenaku', cue: 'Introduce your clever colleague: she can speak Chinese as well as English.', scene: 'office', text: true, item: 'g:dakedenaku' }));
  if (n === 1) return gStep(['shoshinsha'], ['shizen'], 'muke', MUKE, [
    practise(choose({ tag: 'read', item: 'g:muke', cols: 1, prompt: 'A film made FOR children: こども＿の えいが', opts: [{ jp: 'むけ', ok: true }, { jp: 'っぽい' }, { jp: 'だらけ' }], ok: 'Correct. むけ: made for.', no: 'Made for an audience: むけ.' })),
    choose({ tag: 'read', item: 'g:muke', cols: 1, prompt: 'この みせは わかものむけです means…', opts: [{ jp: 'This shop is aimed at young people', ok: true }, { jp: 'This shop is run by young people' }, { jp: 'This shop is full of young people' }], ok: 'Correct. むけ: the intended audience.', no: 'むけ says who it’s for.' })],
    sayIt({ id: 's_shoshinsha_muke', cue: 'A friend wants to start learning to cook. Hand them a book and say it’s a book for beginners.', scene: 'beginner', text: true, item: 'g:muke' }));
  if (n === 2) return kanjiStep(J107, [...J104, ...J105, ...J106], [], [], base);
  return [
    practise(about('r_shizen', 'read', 'What kind of tour did Aya join?', 'A climbing tour for beginners', ['A food tour', 'A city tour'])), about('r_shizen', 'read', 'What was wonderful besides nature?', 'The food on the mountain', ['The hotel', 'The bus']),
    about('r_shizen', 'hear', 'What does she want to do next?', 'Climb a higher mountain', ['Stay home', 'Go to the sea']),
    dialogue('The mountain tour.', [['Aya', 'f', 's_shizen_dakedenaku'], ['Kenji', 'm', 's_kodomo_muke'], ['Aya', 'f', 's_gaikokujin_muke'], ['Kenji', 'm', 's_gakusei_dakedenaku']]),
    ...shuffle<Card>([
      recallSound(pick(J107, 1)[0]), recallLetter(pick([...J106, ...J107], 1)[0]), writeKana(pick(J107, 1)[0], 'free'),
      spell('shizen', 'audio'), spell('shoshinsha', 'pic'), spell('chikara', 'audio'),
      buildLine(pick(DAKEDENAKU, 1)[0], DAKEDENAKU, 'g:dakedenaku'), meaningOf(pick(MUKE, 1)[0], MUKE, 'g:muke'), buildLine(pick(MUKE, 1)[0], MUKE, 'g:muke'),
    ]),
    sayIt({ id: 's_miru_dakedenaku', cue: 'Last one: tell a child at the science museum that here you can touch things, not just look.', scene: 'exhibition', text: true, item: 'g:dakedenaku' }),
  ];
}
function chapter159(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_marason', 'read', 'When did Kenji run the marathon?', 'Yesterday', ['Last year', 'Today'])), q('r_marason', 'read', 'Did he finish?', 'Yes, all the way', ['No', 'Only half']),
    practise(q('r_shuuden', 'read', 'How did Mika get home?', 'She walked', ['By taxi', 'By train'])), q('r_shuuden', 'read', 'When did she walk?', 'From night into morning', ['In the afternoon', 'At noon']),
    practise(q('r_shizen', 'read', 'Who was the tour for?', 'Beginners', ['Experts', 'Children'])), q('r_shizen', 'read', 'Did Aya enjoy it?', 'Yes, very much', ['No', 'Not really']),
  ];
  if (n === 1) return [
    practise(q('r_marason', 'hear', 'How did Kenji feel at the finish?', 'Happy, his family was there', ['Angry', 'Sad'])), q('r_shuuden', 'hear', 'Who was Mika with?', 'Friends', ['Her family', 'Nobody']),
    practise(q('r_shizen', 'hear', 'Where did Aya eat?', 'On the mountain', ['At a station', 'At home'])), q('r_shuuden', 'hear', 'What did Mika miss?', 'The last train', ['A flight', 'A meeting']),
    meaningOf(pick(KIRU, 1)[0], KIRU, 'g:kiru'), meaningOf(pick(NIKAKETE, 1)[0], NIKAKETE, 'g:nikakete'), meaningOf(pick(DAKEDENAKU, 1)[0], DAKEDENAKU, 'g:dakedenaku'), meaningOf(pick(MUKE, 1)[0], MUKE, 'g:muke'),
  ];
  if (n === 2) return [
    dialogue('Weekend stories.', [['Kenji', 'm', 's_hashirikiru'], ['Mika', 'f', 's_aruku_hokanai'], ['Aya', 'f', 's_shoshinsha_muke'], ['Kenji', 'm', 's_odoroita_kotoni']]),
    practise(buildLine('s_ureshii_kotoni', KOTONI, 'g:kotoni')), buildLine('s_yuki_nikakete', NIKAKETE, 'g:nikakete'), buildLine('s_wakamono_muke', MUKE, 'g:muke'),
    sayIt({ id: 's_tabekirenai', cue: 'Your host keeps bringing food. Say politely you can’t eat all this much.', scene: 'food', text: true, item: 'g:kiru' }),
    sayIt({ id: 's_zannen_kotoni', cue: 'Tell a friend the result of your team’s match: sadly, you lost.', scene: 'football', text: true, item: 'g:kotoni' }),
    sayIt({ id: 's_matsu_hokanai', cue: 'The bus is very late. Tell your friend all you can do is wait.', scene: 'bus', text: true, item: 'g:hokanai' }),
    sayIt({ id: 's_shizen_dakedenaku', cue: 'Recommend a town to a friend: it has wonderful food, not just nature.', scene: 'nature', text: true, item: 'g:dakedenaku' }),
  ];
  const J = [...J105, ...J106, ...J107];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W38, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KIRU, 1)[0], KIRU, 'g:kiru'), meaningOf(pick(KOTONI, 1)[0], KOTONI, 'g:kotoni'), buildLine(pick(NIKAKETE, 1)[0], NIKAKETE, 'g:nikakete'), meaningOf(pick(HOKANAI, 1)[0], HOKANAI, 'g:hokanai'),
      buildLine(pick(DAKEDENAKU, 1)[0], DAKEDENAKU, 'g:dakedenaku'), meaningOf(pick(MUKE, 1)[0], MUKE, 'g:muke'),
    ]),
    sayIt({ id: 's_chikara_dashikiru', cue: 'Last one: after a tough match, tell your coach you gave it everything you had.', scene: 'running', text: true, item: 'g:kiru' }),
  ];
}

const TATE = ['s_yakitate', 's_dekitate', 's_nuritate', 's_kitate'], GIMI = ['s_futorigimi', 's_kazegimi', 's_tsukaregimi', 's_okuregimi'];
const KIMATTE = ['s_katsu_kimatte', 's_uso_kimatte', 's_okureru_kimatte', 's_takai_kimatte'], NISHITEWA = ['s_shoshinsha_nishitewa', 's_hajimete_nishitewa', 's_rokugatsu_nishitewa', 's_nedan_nishitewa'];
const TOIEBA = ['s_kyouto_toieba', 's_natsu_toieba', 's_hiroshima_toieba', 's_sushi_toieba'], SUMU = ['s_chuusha_sumu', 's_zangyou_sumu', 's_tatanai_sumu', 's_kawanai_sumu'];
const J108 = [...'始持開'], J109 = [...'赤青黒'], J110 = [...'色味夕'], W39 = ['shinsen', 'taijuu', 'shoubu', 'nedan', 'meibutsu', 'chuusha'];
function chapter160(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shinsen'], ['shoshinsha'], 'tate', TATE, [
    practise(choose({ tag: 'read', item: 'g:tate', cols: 1, prompt: 'Ramen STRAIGHT FROM the pot: でき＿の ラーメン', opts: [{ jp: 'たて', ok: true }, { jp: 'かけ' }, { jp: 'ぎみ' }], ok: 'Correct. たて: freshly done.', no: 'Freshly made: できたて.' })),
    choose({ tag: 'read', item: 'g:tate', cols: 1, prompt: 'A sign says ペンキ ぬりたて. What should you do?', opts: [{ jp: 'Not touch it: wet paint', ok: true }, { jp: 'Buy some paint' }, { jp: 'Paint it' }], ok: 'Correct. ぬりたて: freshly painted.', no: 'ぬりたて: just painted, so don’t touch.' })],
    sayIt({ id: 's_yakitate', cue: 'A friend asks why you queue at the bakery every morning. Say freshly baked bread is delicious.', scene: 'bakery', text: true, item: 'g:tate' }));
  if (n === 1) return gStep(['taijuu'], ['shinsen'], 'kimi', GIMI, [
    practise(choose({ tag: 'read', item: 'g:kimi', cols: 1, prompt: 'A TOUCH OF a cold, so I’ll sleep early: かぜ＿なので、はやく ねます', opts: [{ jp: 'ぎみ', ok: true }, { jp: 'っぽい' }, { jp: 'がち' }], ok: 'Correct. ぎみ: a slight sign.', no: 'A slight sign of something: ぎみ.' })),
    choose({ tag: 'read', item: 'g:kimi', cols: 1, prompt: 'しごとが すこし おくれぎみです means…', opts: [{ jp: 'The work is running a little behind', ok: true }, { jp: 'The work is finished early' }, { jp: 'I’m late for work' }], ok: 'Correct.', no: 'おくれぎみ: a little behind.' })],
    sayIt({ id: 's_futorigimi', cue: 'A friend offers you a second cake. Say you’ve been putting on a bit of weight lately.', scene: 'scale', text: true, item: 'g:kimi' }));
  if (n === 2) return kanjiStep(J108, [...J105, ...J106, ...J107], [], [], base);
  return [
    practise(about('r_panya', 'read', 'What opened near Kenji’s home?', 'A bakery', ['A gym', 'A café'])), about('r_panya', 'read', 'What does he buy every morning?', 'Freshly baked bread', ['Coffee', 'A newspaper']),
    about('r_panya', 'hear', 'What has he decided to do?', 'Go running in the early evening', ['Stop eating bread', 'Move house']),
    dialogue('The bakery.', [['Kenji', 'm', 's_dekitate'], ['Aya', 'f', 's_kitate'], ['Kenji', 'm', 's_tsukaregimi'], ['Aya', 'f', 's_kazegimi']]),
    ...shuffle<Card>([
      recallSound(pick(J108, 1)[0]), recallLetter(pick(J108, 1)[0]), writeKana(pick(J108, 1)[0], 'free'),
      spell('shinsen', 'audio'), spell('taijuu', 'pic'), spell('yuugata', 'audio'),
      buildLine(pick(TATE, 1)[0], TATE, 'g:tate'), meaningOf(pick(GIMI, 1)[0], GIMI, 'g:kimi'), buildLine(pick(GIMI, 1)[0], GIMI, 'g:kimi'),
    ]),
    sayIt({ id: 's_okuregimi', cue: 'Last one: your manager asks about the project. Admit the work is running a little behind.', scene: 'office', text: true, item: 'g:kimi' }),
  ];
}
function chapter161(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shoubu'], ['taijuu'], 'nikimatteiru', KIMATTE, [
    practise(choose({ tag: 'read', item: 'g:nikimatteiru', cols: 1, prompt: 'He’s SURE to be late again: かれは また おくれるに ＿ います', opts: [{ jp: 'きまって', ok: true }, { jp: 'ちがって' }, { jp: 'かぎって' }], ok: 'Correct. に きまって いる: bound to.', no: 'Bound to: に きまって いる.' })),
    choose({ tag: 'read', item: 'g:nikimatteiru', cols: 1, prompt: 'そんな はなしは うそに きまって います. Does the speaker believe the story?', opts: [{ jp: 'No, not at all', ok: true }, { jp: 'Yes' }, { jp: 'Maybe' }], ok: 'Correct. They are sure it’s a lie.', no: 'に きまって いる is very sure: it’s a lie.' })],
    sayIt({ id: 's_katsu_kimatte', cue: 'Your friend asks who will win the final. Say that team is bound to win.', scene: 'contest', text: true, item: 'g:nikimatteiru' }));
  if (n === 1) return gStep(['nedan'], ['shoubu'], 'nishitewa', NISHITEWA, [
    practise(choose({ tag: 'read', item: 'g:nishitewa', cols: 1, prompt: 'It’s cold FOR June: ろくがつに ＿、さむいです', opts: [{ jp: 'しては', ok: true }, { jp: 'しても' }, { jp: 'すれば' }], ok: 'Correct. に しては: for a …', no: 'Compared with what you’d expect: に しては.' })),
    choose({ tag: 'read', item: 'g:nishitewa', cols: 1, prompt: 'この ねだんに しては、おいしいです. Is it expensive?', opts: [{ jp: 'No, it’s cheap, and tastier than you’d expect', ok: true }, { jp: 'Yes, very' }], ok: 'Correct.', no: 'For the price: it’s cheap but tasty.' })],
    sayIt({ id: 's_hajimete_nishitewa', cue: 'Your friend just baked their first cake. Say it went well, for a first try.', scene: 'cakes', text: true, item: 'g:nishitewa' }));
  if (n === 2) return kanjiStep(J109, [...J106, ...J107, ...J108], [], [], base);
  return [
    practise(about('r_shoubu', 'read', 'What happened yesterday?', 'A football match', ['A concert', 'An exam'])), about('r_shoubu', 'read', 'What did Mika expect?', 'To lose', ['To win', 'A draw']),
    about('r_shoubu', 'hear', 'How did her team do, for beginners?', 'Very well', ['Badly', 'They didn’t play']),
    dialogue('After the match.', [['Mika', 'f', 's_shoshinsha_nishitewa'], ['Kenji', 'm', 's_uso_kimatte'], ['Mika', 'f', 's_rokugatsu_nishitewa'], ['Kenji', 'm', 's_okureru_kimatte']]),
    ...shuffle<Card>([
      recallSound(pick(J109, 1)[0]), recallLetter(pick([...J108, ...J109], 1)[0]), writeKana(pick(J109, 1)[0], 'free'),
      spell('shoubu', 'audio'), spell('nedan', 'pic'), spell('kuroi', 'audio'),
      buildLine(pick(KIMATTE, 1)[0], KIMATTE, 'g:nikimatteiru'), meaningOf(pick(NISHITEWA, 1)[0], NISHITEWA, 'g:nishitewa'), buildLine(pick(NISHITEWA, 1)[0], NISHITEWA, 'g:nishitewa'),
    ]),
    sayIt({ id: 's_takai_kimatte', cue: 'Last one: your friend wants to book the hotel right by the station. Say it’s bound to be expensive.', scene: 'booking', text: true, item: 'g:nikimatteiru' }),
  ];
}
function chapter162(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['meibutsu'], ['nedan'], 'toieba', TOIEBA, [
    practise(choose({ tag: 'read', item: 'g:toieba', cols: 1, prompt: 'Summer MEANS fireworks: なつと ＿、はなびです', opts: [{ jp: 'いえば', ok: true }, { jp: 'いっても' }, { jp: 'いうより' }], ok: 'Correct. と いえば: speaking of.', no: 'The first thing it makes you think of: と いえば.' })),
    choose({ tag: 'read', item: 'g:toieba', cols: 1, prompt: 'すしと いえば、あの みせが いちばんです means…', opts: [{ jp: 'Speaking of sushi, that place is the best', ok: true }, { jp: 'That shop only sells sushi' }, { jp: 'I said sushi was best' }], ok: 'Correct.', no: 'と いえば picks up a topic: speaking of sushi.' })],
    sayIt({ id: 's_hiroshima_toieba', cue: 'A friend is going to Hiroshima. Say: speaking of Hiroshima, okonomiyaki is the local speciality.', scene: 'speciality', text: true, item: 'g:toieba' }));
  if (n === 1) return gStep(['chuusha'], ['meibutsu'], 'sumu', SUMU, [
    practise(choose({ tag: 'read', item: 'g:sumu', cols: 1, prompt: 'The train was empty, so I DIDN’T HAVE TO stand: たたないで ＿', opts: [{ jp: 'すみました', ok: true }, { jp: 'しまいました' }, { jp: 'おきました' }], ok: 'Correct. ないで すむ: spared.', no: 'Spared something: ないで すみました.' })),
    choose({ tag: 'read', item: 'g:sumu', cols: 1, prompt: 'ともだちに かりたので、かわないで すみました. Did the speaker buy it?', opts: [{ jp: 'No, they borrowed one', ok: true }, { jp: 'Yes' }], ok: 'Correct.', no: 'ないで すんだ: they didn’t need to buy it.' })],
    sayIt({ id: 's_zangyou_sumu', cue: 'Tell your partner the good news: a friend helped, so you didn’t have to work overtime.', scene: 'overtime', text: true, item: 'g:sumu' }));
  if (n === 2) return kanjiStep(J110, [...J107, ...J108, ...J109], [], [], base);
  return [
    practise(about('r_meibutsu', 'read', 'Where did Aya go?', 'Hiroshima', ['Kyoto', 'Osaka'])), about('r_meibutsu', 'read', 'What is Hiroshima known for?', 'Okonomiyaki', ['Sushi', 'Ramen']),
    about('r_meibutsu', 'hear', 'Why didn’t she go to the hospital?', 'She took medicine', ['It was closed', 'She was too busy']),
    dialogue('Weekend away.', [['Aya', 'f', 's_natsu_toieba'], ['Kenji', 'm', 's_kyouto_toieba'], ['Aya', 'f', 's_chuusha_sumu'], ['Kenji', 'm', 's_kawanai_sumu']]),
    ...shuffle<Card>([
      recallSound(pick(J110, 1)[0]), recallLetter(pick([...J109, ...J110], 1)[0]), writeKana(pick(J110, 1)[0], 'free'),
      spell('meibutsu', 'audio'), spell('chuusha', 'pic'), spell('aji', 'audio'),
      buildLine(pick(TOIEBA, 1)[0], TOIEBA, 'g:toieba'), meaningOf(pick(SUMU, 1)[0], SUMU, 'g:sumu'), buildLine(pick(SUMU, 1)[0], SUMU, 'g:sumu'),
    ]),
    sayIt({ id: 's_tatanai_sumu', cue: 'Last one: tell a colleague about your lucky commute. The train was empty, so you didn’t have to stand.', scene: 'train', text: true, item: 'g:sumu' }),
  ];
}
function chapter163(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_panya', 'read', 'When does Kenji buy bread?', 'Every morning', ['Every evening', 'At weekends'])), q('r_panya', 'read', 'What is his problem?', 'He’s putting on weight', ['He’s always late', 'He’s tired']),
    practise(q('r_shoubu', 'read', 'Who was the other team?', 'A strong team', ['A weak team', 'Children'])), q('r_shoubu', 'read', 'Did Mika’s team win?', 'No, they lost', ['Yes', 'It was a draw']),
    practise(q('r_meibutsu', 'read', 'How did Aya feel?', 'She had a slight cold', ['Very well', 'Very ill'])), q('r_meibutsu', 'read', 'Did she go to the hospital?', 'No', ['Yes', 'Twice']),
  ];
  if (n === 1) return [
    practise(q('r_panya', 'hear', 'When will Kenji run?', 'In the early evening', ['In the morning', 'At night'])), q('r_shoubu', 'hear', 'What did Mika think before the match?', 'They were bound to lose', ['They would win easily', 'It would rain']),
    practise(q('r_meibutsu', 'hear', 'What is the local speciality?', 'Okonomiyaki', ['Ramen', 'Bread'])), q('r_shoubu', 'hear', 'What kind of team is Mika’s?', 'A team of beginners', ['Professionals', 'Students']),
    meaningOf(pick(TATE, 1)[0], TATE, 'g:tate'), meaningOf(pick(KIMATTE, 1)[0], KIMATTE, 'g:nikimatteiru'), meaningOf(pick(TOIEBA, 1)[0], TOIEBA, 'g:toieba'), meaningOf(pick(SUMU, 1)[0], SUMU, 'g:sumu'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Kenji', 'm', 's_futorigimi'], ['Mika', 'f', 's_hajimete_nishitewa'], ['Aya', 'f', 's_hiroshima_toieba'], ['Kenji', 'm', 's_zangyou_sumu']]),
    practise(buildLine('s_yakitate', TATE, 'g:tate')), buildLine('s_kazegimi', GIMI, 'g:kimi'), buildLine('s_nedan_nishitewa', NISHITEWA, 'g:nishitewa'),
    sayIt({ id: 's_nuritate', cue: 'Warn a child near a freshly painted bench: wet paint, please don’t touch.', scene: 'walking', text: true, item: 'g:tate' }),
    sayIt({ id: 's_tsukaregimi', cue: 'Tell your friend you’ve been feeling a bit tired these days.', scene: 'tired', text: true, item: 'g:kimi' }),
    sayIt({ id: 's_uso_kimatte', cue: 'Someone claims they met a famous actor on the bus. Say a story like that has to be a lie.', scene: 'lie', text: true, item: 'g:nikimatteiru' }),
    sayIt({ id: 's_sushi_toieba', cue: 'Your friend mentions sushi. Say: speaking of sushi, that place is the best.', scene: 'fish', text: true, item: 'g:toieba' }),
  ];
  const J = [...J108, ...J109, ...J110];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W39, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TATE, 1)[0], TATE, 'g:tate'), meaningOf(pick(GIMI, 1)[0], GIMI, 'g:kimi'), buildLine(pick(KIMATTE, 1)[0], KIMATTE, 'g:nikimatteiru'), meaningOf(pick(NISHITEWA, 1)[0], NISHITEWA, 'g:nishitewa'),
      buildLine(pick(TOIEBA, 1)[0], TOIEBA, 'g:toieba'), meaningOf(pick(SUMU, 1)[0], SUMU, 'g:sumu'),
    ]),
    sayIt({ id: 's_kawanai_sumu', cue: 'Last one: you needed an umbrella, but a friend lent you one. Say you didn’t need to buy it.', scene: 'rain', text: true, item: 'g:sumu' }),
  ];
}

const BAIINONI = ['s_hayaku_baiinoni', 's_ayamareba_baiinoni', 's_yasumeba_baiinoni', 's_tetsudatte_baiinoni'], TATSUMORI = ['s_kagi_tsumori', 's_setsumei_tsumori', 's_wakatta_tsumori', 's_wakai_tsumori'];
const OSORE = ['s_taifuu_osore', 's_kawa_osore', 's_densha_osore', 's_kaze_osore'], IPPOU = ['s_bukka_ippou', 's_shigoto_ippou', 's_kodomo_ippou', 's_samuku_ippou'];
const SUGINAI = ['s_uwasa_sugi', 's_gakusei_sugi', 's_ichibu_sugi', 's_kaze_sugi'], MONODAKARA = ['s_densha_monodakara', 's_shiranakatta_monodakara', 's_michi_monodakara', 's_netsu_monodakara'];
const J111 = [...'近遠寒'], J112 = [...'強弱暗'], J113 = [...'考好頭'], W40 = ['kouhai', 'mochimono', 'kouzui', 'bukka', 'ichibu', 'chikoku'];
function chapter164(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kouhai'], ['chuusha'], 'baiinoni', BAIINONI, [
    practise(choose({ tag: 'read', item: 'g:baiinoni', cols: 1, prompt: 'If you’re tired, you SHOULD JUST rest: やすめば ＿', opts: [{ jp: 'いいのに', ok: true }, { jp: 'いいから' }, { jp: 'いいので' }], ok: 'Correct. ば いいのに: you should just…', no: 'With a sigh: ば いいのに.' })),
    choose({ tag: 'read', item: 'g:baiinoni', cols: 1, prompt: 'だれか てつだって くれれば いいのに. What does the speaker want?', opts: [{ jp: 'Someone to help', ok: true }, { jp: 'To help someone' }, { jp: 'To be left alone' }], ok: 'Correct. A wish: if only someone would help.', no: 'It’s a wish: if only someone would help.' })],
    sayIt({ id: 's_hayaku_baiinoni', cue: 'Your junior tells you about a problem at five to five. Say they should have said so sooner.', scene: 'junior', text: true, item: 'g:baiinoni' }));
  if (n === 1) return gStep(['mochimono'], ['kouhai'], 'tatsumori', TATSUMORI, [
    practise(choose({ tag: 'read', item: 'g:tatsumori', cols: 1, prompt: 'I THOUGHT I’d understood, but I hadn’t: わかった ＿でしたが、わかって いませんでした', opts: [{ jp: 'つもり', ok: true }, { jp: 'はず' }, { jp: 'よう' }], ok: 'Correct. たつもり: what you believed you did.', no: 'What you believed: たつもり.' })),
    choose({ tag: 'read', item: 'g:tatsumori', cols: 1, prompt: 'かぎを かけた つもりでした. Was the door locked?', opts: [{ jp: 'Probably not', ok: true }, { jp: 'Yes, definitely' }], ok: 'Correct. たつもり often means you were wrong.', no: 'たつもり: you believed it, but it probably wasn’t.' })],
    sayIt({ id: 's_kagi_tsumori', cue: 'You come home and the door is open. Tell your flatmate you thought you’d locked it.', scene: 'key', text: true, item: 'g:tatsumori' }));
  if (n === 2) return kanjiStep(J111, [...J108, ...J109, ...J110], [], [], base);
  return [
    practise(about('r_kouhai', 'read', 'What did the junior forget?', 'His things', ['A meeting', 'His lunch'])), about('r_kouhai', 'read', 'What does he say?', 'He thought he’d packed them', ['Sorry, I forgot', 'Someone took them']),
    about('r_kouhai', 'hear', 'What does Kenji admit?', 'He was the same when young', ['He never forgets', 'He is angry']),
    dialogue('The junior.', [['Kenji', 'm', 's_ayamareba_baiinoni'], ['Aya', 'f', 's_setsumei_tsumori'], ['Kenji', 'm', 's_wakai_tsumori'], ['Aya', 'f', 's_yasumeba_baiinoni']]),
    ...shuffle<Card>([
      recallSound(pick(J111, 1)[0]), recallLetter(pick(J111, 1)[0]), writeKana(pick(J111, 1)[0], 'free'),
      spell('kouhai', 'audio'), spell('mochimono', 'pic'), spell('tooi', 'audio'),
      buildLine(pick(BAIINONI, 1)[0], BAIINONI, 'g:baiinoni'), meaningOf(pick(TATSUMORI, 1)[0], TATSUMORI, 'g:tatsumori'), buildLine(pick(TATSUMORI, 1)[0], TATSUMORI, 'g:tatsumori'),
    ]),
    sayIt({ id: 's_tetsudatte_baiinoni', cue: 'Last one: you’re moving house alone. Sigh: if only someone would help.', scene: 'moving', text: true, item: 'g:baiinoni' }),
  ];
}
function chapter165(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kouzui'], ['mochimono'], 'osoregaaru', OSORE, [
    practise(choose({ tag: 'read', item: 'g:osoregaaru', cols: 1, prompt: 'Trains MAY stop because of the snow: でんしゃが とまる ＿が あります', opts: [{ jp: 'おそれ', ok: true }, { jp: 'つもり' }, { jp: 'ところ' }], ok: 'Correct. おそれが ある: a risk.', no: 'A risk of something bad: おそれが ある.' })),
    choose({ tag: 'read', item: 'g:osoregaaru', cols: 1, prompt: 'Where would you most likely hear おそれが あります?', opts: [{ jp: 'On the news', ok: true }, { jp: 'Chatting with friends' }, { jp: 'Ordering food' }], ok: 'Correct. It’s formal, for warnings.', no: 'おそれが ある is formal: news and warnings.' })],
    sayIt({ id: 's_taifuu_osore', cue: 'Read out a warning to your class: there is a risk a typhoon will hit.', scene: 'typhoon', text: true, item: 'g:osoregaaru' }));
  if (n === 1) return gStep(['bukka'], ['kouzui'], 'ippouda', IPPOU, [
    practise(choose({ tag: 'read', item: 'g:ippouda', cols: 1, prompt: 'The work JUST KEEPS piling up: しごとが ふえる ＿です', opts: [{ jp: 'いっぽう', ok: true }, { jp: 'ばかり' }, { jp: 'ところ' }], ok: 'Correct. いっぽうだ: keeps going one way.', no: 'A change that keeps going: いっぽうだ.' })),
    choose({ tag: 'read', item: 'g:ippouda', cols: 1, prompt: 'こどもの かずは へる いっぽうです. What is happening?', opts: [{ jp: 'The number of children keeps falling', ok: true }, { jp: 'The number is rising' }, { jp: 'It stays the same' }], ok: 'Correct.', no: 'へる いっぽう: keeps going down.' })],
    sayIt({ id: 's_bukka_ippou', cue: 'At the till, complain to your friend: prices just keep going up.', scene: 'prices', text: true, item: 'g:ippouda' }));
  if (n === 2) return kanjiStep(J112, [...J109, ...J110, ...J111], [], [], base);
  return [
    practise(about('r_kouzui', 'read', 'What is the weather tonight?', 'Heavy rain', ['Snow', 'Sunshine'])), about('r_kouzui', 'read', 'What may happen?', 'The river may overflow', ['The trains will be free', 'The office will close']),
    about('r_kouzui', 'hear', 'What will Aya do today?', 'Go home early', ['Work late', 'Go shopping']),
    dialogue('Storm warning.', [['Aya', 'f', 's_kawa_osore'], ['Kenji', 'm', 's_samuku_ippou'], ['Aya', 'f', 's_densha_osore'], ['Kenji', 'm', 's_shigoto_ippou']]),
    ...shuffle<Card>([
      recallSound(pick(J112, 1)[0]), recallLetter(pick([...J111, ...J112], 1)[0]), writeKana(pick(J112, 1)[0], 'free'),
      spell('kouzui', 'audio'), spell('bukka', 'pic'), spell('tsuyoi', 'audio'),
      buildLine(pick(OSORE, 1)[0], OSORE, 'g:osoregaaru'), meaningOf(pick(IPPOU, 1)[0], IPPOU, 'g:ippouda'), buildLine(pick(IPPOU, 1)[0], IPPOU, 'g:ippouda'),
    ]),
    sayIt({ id: 's_kaze_osore', cue: 'Last one: half your office is sneezing. Warn your manager that the cold may spread.', scene: 'sickbed', text: true, item: 'g:osoregaaru' }),
  ];
}
function chapter166(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ichibu'], ['bukka'], 'nisuginai', SUGINAI, [
    practise(choose({ tag: 'read', item: 'g:nisuginai', cols: 1, prompt: 'I’m ONLY a student: わたしは ただの がくせいに ＿', opts: [{ jp: 'すぎません', ok: true }, { jp: 'ちがいません' }, { jp: 'かぎりません' }], ok: 'Correct. に すぎない: nothing but.', no: 'Nothing more than: に すぎません.' })),
    choose({ tag: 'read', item: 'g:nisuginai', cols: 1, prompt: 'ただの かぜに すぎません. Is it serious?', opts: [{ jp: 'No, only a cold', ok: true }, { jp: 'Yes, very' }], ok: 'Correct.', no: 'に すぎない makes it smaller: only a cold.' })],
    sayIt({ id: 's_uwasa_sugi', cue: 'Colleagues are panicking about office gossip. Calm them down: this is nothing but a rumour.', scene: 'gossip', text: true, item: 'g:nisuginai' }));
  if (n === 1) return gStep(['chikoku'], ['ichibu'], 'monodakara', MONODAKARA, [
    practise(choose({ tag: 'read', item: 'g:monodakara', cols: 1, prompt: 'I’m sorry, I didn’t know, YOU SEE: しらなかった ＿、すみません', opts: [{ jp: 'ものですから', ok: true }, { jp: 'ことですから' }, { jp: 'わけですから' }], ok: 'Correct. ものですから: a soft excuse.', no: 'An excuse: ものですから.' })),
    choose({ tag: 'read', item: 'g:monodakara', cols: 1, prompt: 'Why use ものだから instead of から?', opts: [{ jp: 'To sound like an apology or excuse', ok: true }, { jp: 'To give an order' }, { jp: 'To sound angry' }], ok: 'Correct.', no: 'ものだから softens a reason into an excuse.' })],
    sayIt({ id: 's_densha_monodakara', cue: 'You walk into the meeting ten minutes late. Explain: the train was late, you see.', scene: 'rushing', text: true, item: 'g:monodakara' }));
  if (n === 2) return kanjiStep(J113, [...J110, ...J111, ...J112], [], [], base);
  return [
    practise(about('r_chikoku', 'read', 'What was Mika late for?', 'A meeting', ['A train', 'A date'])), about('r_chikoku', 'read', 'What excuse did she give?', 'The train was late', ['She was ill', 'Her child had a fever']),
    about('r_chikoku', 'hear', 'What really happened?', 'She overslept', ['The train was late', 'She got lost']),
    dialogue('Running late.', [['Mika', 'f', 's_michi_monodakara'], ['Kenji', 'm', 's_gakusei_sugi'], ['Mika', 'f', 's_shiranakatta_monodakara'], ['Kenji', 'm', 's_kaze_sugi']]),
    ...shuffle<Card>([
      recallSound(pick(J113, 1)[0]), recallLetter(pick([...J112, ...J113], 1)[0]), writeKana(pick(J113, 1)[0], 'free'),
      spell('ichibu', 'audio'), spell('chikoku', 'pic'), spell('kangaemasu', 'audio'),
      buildLine(pick(SUGINAI, 1)[0], SUGINAI, 'g:nisuginai'), meaningOf(pick(MONODAKARA, 1)[0], MONODAKARA, 'g:monodakara'), buildLine(pick(MONODAKARA, 1)[0], MONODAKARA, 'g:monodakara'),
    ]),
    sayIt({ id: 's_netsu_monodakara', cue: 'Last one: phone your boss early in the morning. Your child has a fever, so you’ll take the day off.', scene: 'fever', text: true, item: 'g:monodakara' }),
  ];
}
function chapter167(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kouhai', 'read', 'Who is the story about?', 'Kenji’s junior', ['Kenji’s boss', 'Kenji’s brother'])), q('r_kouhai', 'read', 'What should the junior do?', 'Get ready the day before', ['Buy a new bag', 'Leave earlier']),
    practise(q('r_kouzui', 'read', 'Where did Aya hear the warning?', 'On the news', ['From her boss', 'From a friend'])), q('r_kouzui', 'read', 'What is getting more common?', 'Heavy rain like this', ['Snow', 'Hot days']),
    practise(q('r_chikoku', 'read', 'When was Mika late?', 'This morning', ['Yesterday', 'Last week'])), q('r_chikoku', 'read', 'Was the train really the reason?', 'Only part of it', ['Yes, completely', 'There was no train']),
  ];
  if (n === 1) return [
    practise(q('r_kouhai', 'hear', 'Is this the first time the junior forgot?', 'No, again', ['Yes', 'He never forgets'])), q('r_kouzui', 'hear', 'When is the heavy rain?', 'Tonight', ['Tomorrow morning', 'Now']),
    practise(q('r_chikoku', 'hear', 'What was the real reason?', 'She overslept', ['The roads were busy', 'Her child was ill'])), q('r_kouzui', 'hear', 'What may overflow?', 'The river', ['The sea', 'A lake']),
    meaningOf(pick(BAIINONI, 1)[0], BAIINONI, 'g:baiinoni'), meaningOf(pick(OSORE, 1)[0], OSORE, 'g:osoregaaru'), meaningOf(pick(SUGINAI, 1)[0], SUGINAI, 'g:nisuginai'), meaningOf(pick(MONODAKARA, 1)[0], MONODAKARA, 'g:monodakara'),
  ];
  if (n === 2) return [
    dialogue('Friday drinks.', [['Kenji', 'm', 's_wakatta_tsumori'], ['Aya', 'f', 's_kodomo_ippou'], ['Mika', 'f', 's_ichibu_sugi'], ['Kenji', 'm', 's_tetsudatte_baiinoni']]),
    practise(buildLine('s_kagi_tsumori', TATSUMORI, 'g:tatsumori')), buildLine('s_bukka_ippou', IPPOU, 'g:ippouda'), buildLine('s_densha_monodakara', MONODAKARA, 'g:monodakara'),
    sayIt({ id: 's_yasumeba_baiinoni', cue: 'Your friend keeps yawning at work. Tell them: if you’re tired, you should just rest.', scene: 'tired', text: true, item: 'g:baiinoni' }),
    sayIt({ id: 's_setsumei_tsumori', cue: 'Your team looks confused. Say you believe you explained it properly.', scene: 'meeting', text: true, item: 'g:tatsumori' }),
    sayIt({ id: 's_kawa_osore', cue: 'Warn your neighbour after the forecast: the river may overflow.', scene: 'flood', text: true, item: 'g:osoregaaru' }),
    sayIt({ id: 's_gakusei_sugi', cue: 'Someone asks for your expert opinion. Say modestly that you’re only a student.', scene: 'classroom', text: true, item: 'g:nisuginai' }),
  ];
  const J = [...J111, ...J112, ...J113];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W40, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BAIINONI, 1)[0], BAIINONI, 'g:baiinoni'), meaningOf(pick(TATSUMORI, 1)[0], TATSUMORI, 'g:tatsumori'), buildLine(pick(OSORE, 1)[0], OSORE, 'g:osoregaaru'), meaningOf(pick(IPPOU, 1)[0], IPPOU, 'g:ippouda'),
      buildLine(pick(SUGINAI, 1)[0], SUGINAI, 'g:nisuginai'), meaningOf(pick(MONODAKARA, 1)[0], MONODAKARA, 'g:monodakara'),
    ]),
    sayIt({ id: 's_wakatta_tsumori', cue: 'Last one: you got the homework wrong. Admit you thought you’d understood, but you hadn’t.', scene: 'homework', text: true, item: 'g:tatsumori' }),
  ];
}

const HANSHITE = ['s_yosou_hanshite', 's_kitai_hanshite', 's_yohou_hanshite', 's_oya_hanshite'], KOTAETE = ['s_fan_kotaete', 's_koe_kotaete', 's_kitai_kotaete', 's_request_kotaete'];
const TOOSHITE = ['s_borantia_tooshite', 's_tomodachi_tooshite', 's_ichinen_tooshite', 's_shigoto_tooshite'], OITE = ['s_kaijou_oite', 's_daigaku_oite', 's_gendai_oite', 's_bunya_oite'];
const KOSO = ['s_kochira_koso', 's_kotoshi_koso', 's_kore_koso', 's_isogashii_koso'], TOSHITARA = ['s_mahou_toshitara', 's_okane_toshitara', 's_umarekawaru_toshitara', 's_iku_toshitara'];
const J114 = [...'勉文工'], J115 = [...'動働売'], J116 = [...'住所乗'], W41 = ['yosou', 'kibou', 'borantia', 'kaijou', 'mokuhyou', 'mahou'];
function chapter168(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['yosou'], ['chikoku'], 'nihanshite', HANSHITE, [
    practise(choose({ tag: 'read', item: 'g:nihanshite', cols: 1, prompt: 'CONTRARY TO the forecast, it was sunny: てんきよほうに ＿、はれました', opts: [{ jp: 'はんして', ok: true }, { jp: 'たいして' }, { jp: 'よって' }], ok: 'Correct. に はんして: against.', no: 'Against the forecast: に はんして.' })),
    choose({ tag: 'read', item: 'g:nihanshite', cols: 1, prompt: 'みんなの きたいに はんして、えいがは つまらなかったです. Did people expect a good film?', opts: [{ jp: 'Yes, but it was dull', ok: true }, { jp: 'No, and it was dull' }, { jp: 'They didn’t care' }], ok: 'Correct.', no: 'に はんして: the result went against their hopes.' })],
    sayIt({ id: 's_yosou_hanshite', cue: 'Tell a friend about the tennis final: against expectations, he won.', scene: 'surprisewin', text: true, item: 'g:nihanshite' }));
  if (n === 1) return gStep(['kibou'], ['yosou'], 'nikotaete', KOTAETE, [
    practise(choose({ tag: 'read', item: 'g:nikotaete', cols: 1, prompt: 'BY request, I’ll play this song: リクエストに ＿、この きょくを ひきます', opts: [{ jp: 'こたえて', ok: true }, { jp: 'はんして' }, { jp: 'くわえて' }], ok: 'Correct. に こたえて: acting on a request.', no: 'Acting on a request: に こたえて.' })),
    choose({ tag: 'read', item: 'g:nikotaete', cols: 1, prompt: 'おきゃくさまの こえに こたえて、あたらしい メニューを つくりました. Why the new menu?', opts: [{ jp: 'Customers asked for it', ok: true }, { jp: 'The chef was bored' }, { jp: 'The old one was lost' }], ok: 'Correct.', no: 'に こたえて: because customers asked.' })],
    sayIt({ id: 's_kitai_kotaete', cue: 'At your farewell party, promise your colleagues you’ll do your best to live up to their hopes.', scene: 'boss', text: true, item: 'g:nikotaete' }));
  if (n === 2) return kanjiStep(J114, [...J111, ...J112, ...J113], [], [], base);
  return [
    practise(about('r_konsaato', 'read', 'Whose concert did Aya go to?', 'Her friend’s band’s', ['A famous singer’s', 'Her brother’s'])), about('r_konsaato', 'read', 'How was the band?', 'Very good', ['Terrible', 'OK']),
    about('r_konsaato', 'hear', 'What happened at the end?', 'They sang one more song', ['The lights went out', 'Everyone left']),
    dialogue('After the concert.', [['Aya', 'f', 's_yohou_hanshite'], ['Kenji', 'm', 's_request_kotaete'], ['Aya', 'f', 's_fan_kotaete'], ['Kenji', 'm', 's_kitai_hanshite']]),
    ...shuffle<Card>([
      recallSound(pick(J114, 1)[0]), recallLetter(pick(J114, 1)[0]), writeKana(pick(J114, 1)[0], 'free'),
      spell('yosou', 'audio'), spell('kibou', 'pic'), spell('koujou', 'audio'),
      buildLine(pick(HANSHITE, 1)[0], HANSHITE, 'g:nihanshite'), meaningOf(pick(KOTAETE, 1)[0], KOTAETE, 'g:nikotaete'), buildLine(pick(KOTAETE, 1)[0], KOTAETE, 'g:nikotaete'),
    ]),
    sayIt({ id: 's_oya_hanshite', cue: 'Last one: tell a friend about your bold cousin. Against her parents’ wishes, she went abroad.', scene: 'plane', text: true, item: 'g:nihanshite' }),
  ];
}
function chapter169(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['borantia'], ['kibou'], 'wotooshite', TOOSHITE, [
    practise(choose({ tag: 'read', item: 'g:wotooshite', cols: 1, prompt: 'I met her THROUGH a friend: ともだちを ＿、かのじょに あいました', opts: [{ jp: 'とおして', ok: true }, { jp: 'はじめ' }, { jp: 'として' }], ok: 'Correct. を とおして: by way of.', no: 'By way of: を とおして.' })),
    choose({ tag: 'read', item: 'g:wotooshite', cols: 1, prompt: 'ここは いちねんを とおして あたたかいです. When is it warm?', opts: [{ jp: 'All year round', ok: true }, { jp: 'Only in summer' }, { jp: 'For one year only' }], ok: 'Correct. With time, を とおして: all through.', no: 'With time, を とおして means all through: all year.' })],
    sayIt({ id: 's_borantia_tooshite', cue: 'A friend asks what you got out of volunteering. Say you learned a lot through it.', scene: 'volunteer', text: true, item: 'g:wotooshite' }));
  if (n === 1) return gStep(['kaijou'], ['borantia'], 'nioite', OITE, [
    practise(choose({ tag: 'read', item: 'g:nioite', cols: 1, prompt: 'The lecture will take place AT the university (formal): こうぎは だいがくに ＿ おこなわれます', opts: [{ jp: 'おいて', ok: true }, { jp: 'ついて' }, { jp: 'とって' }], ok: 'Correct. に おいて: a formal で.', no: 'A formal で: に おいて.' })),
    choose({ tag: 'read', item: 'g:nioite', cols: 1, prompt: 'Which everyday word does に おいて replace?', opts: [{ jp: 'で', ok: true }, { jp: 'を' }, { jp: 'から' }], ok: 'Correct.', no: 'に おいて is a formal で.' })],
    sayIt({ id: 's_kaijou_oite', cue: 'Read the exam notice aloud: the exam will be held in Hall One.', scene: 'venue', text: true, item: 'g:nioite' }));
  if (n === 2) return kanjiStep(J115, [...J112, ...J113, ...J114], [], [], base);
  return [
    practise(about('r_borantia', 'read', 'What did Kenji do at the weekend?', 'Volunteered at a conference', ['Went to a concert', 'Worked overtime'])), about('r_borantia', 'read', 'Where was the conference?', 'The city hall', ['A hotel', 'A university']),
    about('r_borantia', 'hear', 'What could he do through the work?', 'Talk with people from many countries', ['Earn money', 'Sleep']),
    dialogue('The conference.', [['Kenji', 'm', 's_shigoto_tooshite'], ['Aya', 'f', 's_tomodachi_tooshite'], ['Kenji', 'm', 's_bunya_oite'], ['Aya', 'f', 's_gendai_oite']]),
    ...shuffle<Card>([
      recallSound(pick(J115, 1)[0]), recallLetter(pick([...J114, ...J115], 1)[0]), writeKana(pick(J115, 1)[0], 'free'),
      spell('borantia', 'audio'), spell('kaijou', 'pic'), spell('urimasu', 'audio'),
      buildLine(pick(TOOSHITE, 1)[0], TOOSHITE, 'g:wotooshite'), meaningOf(pick(OITE, 1)[0], OITE, 'g:nioite'), buildLine(pick(OITE, 1)[0], OITE, 'g:nioite'),
    ]),
    sayIt({ id: 's_ichinen_tooshite', cue: 'Last one: someone asks about the weather in your home town. Say it’s warm all year round.', scene: 'sunny', text: true, item: 'g:wotooshite' }),
  ];
}
function chapter170(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mokuhyou'], ['kaijou'], 'koso', KOSO, [
    practise(choose({ tag: 'read', item: 'g:koso', cols: 1, prompt: 'THIS is exactly the book I was looking for: これ＿、わたしが さがして いた ほんです', opts: [{ jp: 'こそ', ok: true }, { jp: 'さえ' }, { jp: 'ほど' }], ok: 'Correct. こそ: this one, exactly.', no: 'Strong stress: こそ.' })),
    choose({ tag: 'read', item: 'g:koso', cols: 1, prompt: 'Someone says よろしく おねがいします. A natural reply is…', opts: [{ jp: 'こちらこそ', ok: true }, { jp: 'こちらさえ' }, { jp: 'こちらほど' }], ok: 'Correct. こちらこそ: likewise.', no: 'Likewise: こちらこそ.' })],
    sayIt({ id: 's_kotoshi_koso', cue: 'It’s New Year’s Day. Declare that this year, for sure, you’ll reach your goal.', scene: 'goal', text: true, item: 'g:koso' }));
  if (n === 1) return gStep(['mahou'], ['mokuhyou'], 'toshitara', TOSHITARA, [
    practise(choose({ tag: 'read', item: 'g:toshitara', cols: 1, prompt: 'IF I were born again, I’d want to be a bird: うまれかわると ＿、とりに なりたいです', opts: [{ jp: 'したら', ok: true }, { jp: 'しても' }, { jp: 'しては' }], ok: 'Correct. と したら: supposing.', no: 'Supposing: と したら.' })),
    choose({ tag: 'read', item: 'g:toshitara', cols: 1, prompt: 'いちおくえん あったと したら、いえを かいます. Does the speaker have the money?', opts: [{ jp: 'No, it’s a daydream', ok: true }, { jp: 'Yes' }], ok: 'Correct.', no: 'と したら imagines: it’s a daydream.' })],
    sayIt({ id: 's_mahou_toshitara', cue: 'Ask a friend a fun question: if you could use magic, what would you do?', scene: 'magic', text: true, item: 'g:toshitara' }));
  if (n === 2) return kanjiStep(J116, [...J113, ...J114, ...J115], [], [], base);
  return [
    practise(about('r_mokuhyou', 'read', 'What is Mika’s goal this year?', 'Study Japanese every day', ['Run a marathon', 'Move house'])), about('r_mokuhyou', 'read', 'What would she do with magic?', 'Get good in an instant', ['Fly', 'Get rich']),
    about('r_mokuhyou', 'hear', 'How will she study?', 'Little by little', ['All at once', 'Only at weekends']),
    dialogue('New Year.', [['Mika', 'f', 's_kore_koso'], ['Kenji', 'm', 's_okane_toshitara'], ['Mika', 'f', 's_umarekawaru_toshitara'], ['Kenji', 'm', 's_isogashii_koso']]),
    ...shuffle<Card>([
      recallSound(pick(J116, 1)[0]), recallLetter(pick([...J115, ...J116], 1)[0]), writeKana(pick(J116, 1)[0], 'free'),
      spell('mokuhyou', 'audio'), spell('mahou', 'pic'), spell('norimasu', 'audio'),
      buildLine(pick(KOSO, 1)[0], KOSO, 'g:koso'), meaningOf(pick(TOSHITARA, 1)[0], TOSHITARA, 'g:toshitara'), buildLine(pick(TOSHITARA, 1)[0], TOSHITARA, 'g:toshitara'),
    ]),
    sayIt({ id: 's_kochira_koso', cue: 'Last one: a new colleague says よろしく おねがいします. Reply: likewise, I look forward to working with you.', scene: 'handshake', text: true, item: 'g:koso' }),
  ];
}
function chapter171(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_konsaato', 'read', 'What did Aya expect?', 'That the band would be bad', ['That it would be cancelled', 'Nothing']), ), q('r_konsaato', 'read', 'Why did they sing again?', 'The fans asked', ['They forgot a song', 'They were paid']),
    practise(q('r_borantia', 'read', 'What kind of conference was it?', 'International', ['Local', 'Online'])), q('r_borantia', 'read', 'When did Kenji volunteer?', 'At the weekend', ['On Monday', 'At night']),
    practise(q('r_mokuhyou', 'read', 'When is Mika starting?', 'This year', ['Next year', 'Next month'])), q('r_mokuhyou', 'read', 'Is getting good in an instant possible?', 'No', ['Yes', 'With magic only']),
  ];
  if (n === 1) return [
    practise(q('r_konsaato', 'hear', 'Who did Aya go to see?', 'Her friend’s band', ['A play', 'A film'])), q('r_borantia', 'hear', 'Where was the conference held?', 'The city hall', ['A school', 'A park']),
    practise(q('r_mokuhyou', 'hear', 'What will Mika study?', 'Japanese', ['English', 'Music'])), q('r_konsaato', 'hear', 'Was the band good?', 'Yes, very', ['No', 'Not really']),
    meaningOf(pick(HANSHITE, 1)[0], HANSHITE, 'g:nihanshite'), meaningOf(pick(TOOSHITE, 1)[0], TOOSHITE, 'g:wotooshite'), meaningOf(pick(KOSO, 1)[0], KOSO, 'g:koso'), meaningOf(pick(TOSHITARA, 1)[0], TOSHITARA, 'g:toshitara'),
  ];
  if (n === 2) return [
    dialogue('Weekend news.', [['Aya', 'f', 's_yosou_hanshite'], ['Kenji', 'm', 's_borantia_tooshite'], ['Mika', 'f', 's_kotoshi_koso'], ['Kenji', 'm', 's_iku_toshitara']]),
    practise(buildLine('s_fan_kotaete', KOTAETE, 'g:nikotaete')), buildLine('s_daigaku_oite', OITE, 'g:nioite'), buildLine('s_mahou_toshitara', TOSHITARA, 'g:toshitara'),
    sayIt({ id: 's_kitai_hanshite', cue: 'Tell a friend about the film everyone was excited about: contrary to their hopes, it was dull.', scene: 'film35', text: true, item: 'g:nihanshite' }),
    sayIt({ id: 's_koe_kotaete', cue: 'You run a café. Tell a regular that in response to customer feedback, you made a new menu.', scene: 'cafemenu', text: true, item: 'g:nikotaete' }),
    sayIt({ id: 's_tomodachi_tooshite', cue: 'Someone asks how you met your partner. Say you met her through a friend.', scene: 'friends', text: true, item: 'g:wotooshite' }),
    sayIt({ id: 's_isogashii_koso', cue: 'Your friend is overworked. Say it’s precisely when you’re busy that you should rest.', scene: 'busy', text: true, item: 'g:koso' }),
  ];
  const J = [...J114, ...J115, ...J116];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W41, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(HANSHITE, 1)[0], HANSHITE, 'g:nihanshite'), meaningOf(pick(KOTAETE, 1)[0], KOTAETE, 'g:nikotaete'), buildLine(pick(TOOSHITE, 1)[0], TOOSHITE, 'g:wotooshite'), meaningOf(pick(OITE, 1)[0], OITE, 'g:nioite'),
      buildLine(pick(KOSO, 1)[0], KOSO, 'g:koso'), meaningOf(pick(TOSHITARA, 1)[0], TOSHITARA, 'g:toshitara'),
    ]),
    sayIt({ id: 's_bunya_oite', cue: 'Last one: introduce a professor at a talk. Say that in this field, he is well known.', scene: 'interview', text: true, item: 'g:nioite' }),
  ];
}

const NANTE = ['s_yuurei_nante', 's_uso_nante', 's_benkyou_nante', 's_aeru_nante'], MONOKA = ['s_nidoto_monoka', 's_makeru_monoka', 's_shinjiru_monoka', 's_wasureru_monoka'];
const IJOU = ['s_yakusoku_ijou', 's_hikiuketa_ijou', 's_keiyaku_ijou', 's_nihon_ijou'], ZARU = ['s_okizaru', 's_yasumazaru', 's_yarazaru', 's_chuushi_zaru'];
const NAGARAMO = ['s_semai_nagaramo', 's_chiisai_nagaramo', 's_makenagaramo', 's_shitte_nagaramo'], MAI = ['s_osake_mai', 's_uso_mai', 's_ame_mai', 's_kare_mai'];
const J117 = [...'同答正'], J118 = [...'短太軽'], J119 = [...'死止有'], W42 = ['yuurei', 'nidoto', 'keiyaku', 'shucchou', 'wagaya', 'kinshu'];
function chapter172(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['yuurei'], ['mahou'], 'nante', NANTE, [
    practise(choose({ tag: 'read', item: 'g:nante', cols: 1, prompt: 'Studying? How BORING: べんきょう＿ つまらない', opts: [{ jp: 'なんて', ok: true }, { jp: 'こそ' }, { jp: 'さえ' }], ok: 'Correct. なんて makes light of it.', no: 'Making light of something: なんて.' })),
    choose({ tag: 'read', item: 'g:nante', cols: 1, prompt: 'こんな ところで あえるなんて! How does the speaker feel?', opts: [{ jp: 'Happily surprised', ok: true }, { jp: 'Annoyed' }, { jp: 'Bored' }], ok: 'Correct.', no: 'なんて here shows happy surprise.' })],
    sayIt({ id: 's_yuurei_nante', cue: 'Your friend is scared to enter the haunted house. Say there’s no such thing as ghosts.', scene: 'ghost', text: true, item: 'g:nante' }));
  if (n === 1) return gStep(['nidoto'], ['yuurei'], 'monoka', MONOKA, [
    practise(choose({ tag: 'read', item: 'g:monoka', cols: 1, prompt: 'There’s NO WAY I’ll lose!: まける ＿!', opts: [{ jp: 'ものか', ok: true }, { jp: 'ものだ' }, { jp: 'ことか' }], ok: 'Correct. ものか: no way!', no: 'A strong no way: ものか.' })),
    choose({ tag: 'read', item: 'g:monoka', cols: 1, prompt: 'だれが そんな はなしを しんじる ものか means…', opts: [{ jp: 'Nobody would believe that', ok: true }, { jp: 'Who believes that story?' }, { jp: 'Everyone believes it' }], ok: 'Correct. A strong denial.', no: 'ものか turns it into a strong no: nobody would.' })],
    sayIt({ id: 's_nidoto_monoka', cue: 'The waiter was rude and the food was cold. Tell your friend you’ll never go to that shop again.', scene: 'angry', text: true, item: 'g:monoka' }));
  if (n === 2) return kanjiStep(J117, [...J114, ...J115, ...J116], [], [], base);
  return [
    practise(about('r_yuurei', 'read', 'Where did Mika go?', 'A haunted house', ['A temple', 'A cinema'])), about('r_yuurei', 'read', 'What did she think beforehand?', 'Ghosts don’t exist', ['It would be fun', 'It would be closed']),
    about('r_yuurei', 'hear', 'Will she go again?', 'Never', ['Next week', 'Maybe']),
    dialogue('The haunted house.', [['Mika', 'f', 's_aeru_nante'], ['Kenji', 'm', 's_shinjiru_monoka'], ['Mika', 'f', 's_makeru_monoka'], ['Kenji', 'm', 's_benkyou_nante']]),
    ...shuffle<Card>([
      recallSound(pick(J117, 1)[0]), recallLetter(pick(J117, 1)[0]), writeKana(pick(J117, 1)[0], 'free'),
      spell('yuurei', 'audio'), spell('nidoto', 'pic'), spell('kotae', 'audio'),
      buildLine(pick(NANTE, 1)[0], NANTE, 'g:nante'), meaningOf(pick(MONOKA, 1)[0], MONOKA, 'g:monoka'), buildLine(pick(MONOKA, 1)[0], MONOKA, 'g:monoka'),
    ]),
    sayIt({ id: 's_uso_nante', cue: 'Last one: your friend says your honest colleague lied. Say you can’t believe he would lie.', scene: 'lie', text: true, item: 'g:nante' }),
  ];
}
function chapter173(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['keiyaku'], ['nidoto'], 'ijouwa', IJOU, [
    practise(choose({ tag: 'read', item: 'g:ijouwa', cols: 1, prompt: 'SINCE I took it on, I’ll see it through: ひきうけた ＿、さいごまで やります', opts: [{ jp: 'いじょうは', ok: true }, { jp: 'うちに' }, { jp: 'わりに' }], ok: 'Correct. いじょうは: now that.', no: 'Now that, so I must: いじょうは.' })),
    choose({ tag: 'read', item: 'g:ijouwa', cols: 1, prompt: 'What usually comes after いじょうは?', opts: [{ jp: 'A duty or a resolve', ok: true }, { jp: 'A question' }, { jp: 'A surprise' }], ok: 'Correct: なければ ならない, べきだ…', no: 'いじょうは leads to a duty or resolve.' })],
    sayIt({ id: 's_yakusoku_ijou', cue: 'Your friend says you could just cancel. Say now that you’ve promised, you have to keep it.', scene: 'handshake', text: true, item: 'g:ijouwa' }));
  if (n === 1) return gStep(['shucchou'], ['keiyaku'], 'zaruoenai', ZARU, [
    practise(choose({ tag: 'read', item: 'g:zaruoenai', cols: 1, prompt: 'If the boss says so, you HAVE TO do it: やら＿を えません', opts: [{ jp: 'ざる', ok: true }, { jp: 'ない' }, { jp: 'ず' }], ok: 'Correct. ざるを えない: no choice.', no: 'No choice: やらざるを えません.' })),
    choose({ tag: 'read', item: 'g:zaruoenai', cols: 1, prompt: 'する becomes…', opts: [{ jp: 'せざるを えない', ok: true }, { jp: 'しざるを えない' }, { jp: 'すざるを えない' }], ok: 'Correct.', no: 'する is irregular: せざるを えない.' })],
    sayIt({ id: 's_okizaru', cue: 'Your friend invites you out tonight. Say you have a business trip tomorrow, so you’ve no choice but to get up early.', scene: 'businesstrip', text: true, item: 'g:zaruoenai' }));
  if (n === 2) return kanjiStep(J118, [...J115, ...J116, ...J117], [], [], base);
  return [
    practise(about('r_shucchou', 'read', 'Where is Kenji going?', 'Osaka', ['Kyoto', 'Tokyo'])), about('r_shucchou', 'read', 'Does he want to go?', 'Not really', ['Yes, very much', 'He doesn’t mind']),
    about('r_shucchou', 'hear', 'How is he travelling?', 'By bullet train', ['By plane', 'By car']),
    dialogue('The business trip.', [['Kenji', 'm', 's_hikiuketa_ijou'], ['Aya', 'f', 's_yasumazaru'], ['Kenji', 'm', 's_yarazaru'], ['Aya', 'f', 's_nihon_ijou']]),
    ...shuffle<Card>([
      recallSound(pick(J118, 1)[0]), recallLetter(pick([...J117, ...J118], 1)[0]), writeKana(pick(J118, 1)[0], 'free'),
      spell('keiyaku', 'audio'), spell('shucchou', 'pic'), spell('karui', 'audio'),
      buildLine(pick(IJOU, 1)[0], IJOU, 'g:ijouwa'), meaningOf(pick(ZARU, 1)[0], ZARU, 'g:zaruoenai'), buildLine(pick(ZARU, 1)[0], ZARU, 'g:zaruoenai'),
    ]),
    sayIt({ id: 's_keiyaku_ijou', cue: 'Last one: you hate your new gym, but you signed a year’s contract. Say now that you’ve signed, you can’t quit.', scene: 'contract', text: true, item: 'g:ijouwa' }),
  ];
}
function chapter174(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['wagaya'], ['shucchou'], 'nagaramo', NAGARAMO, [
    practise(choose({ tag: 'read', item: 'g:nagaramo', cols: 1, prompt: 'Small AS it is, it works hard: ちいさい＿、よく はたらきます', opts: [{ jp: 'ながらも', ok: true }, { jp: 'ながら' }, { jp: 'ばかりか' }], ok: 'Correct. ながらも: although.', no: 'Although: ながらも.' })),
    choose({ tag: 'read', item: 'g:nagaramo', cols: 1, prompt: 'しって いながらも、なにも いいませんでした means…', opts: [{ jp: 'Even though he knew, he said nothing', ok: true }, { jp: 'While he knew it, he spoke' }, { jp: 'He didn’t know, so he said nothing' }], ok: 'Correct.', no: 'ながらも: although he knew.' })],
    sayIt({ id: 's_semai_nagaramo', cue: 'Show a friend round your tiny flat. Say it’s small, but it’s your happy home.', scene: 'ourhome', text: true, item: 'g:nagaramo' }));
  if (n === 1) return gStep(['kinshu'], ['wagaya'], 'mai', MAI, [
    practise(choose({ tag: 'read', item: 'g:mai', cols: 1, prompt: 'I will NEVER lie again: にどと うそは つく＿', opts: [{ jp: 'まい', ok: true }, { jp: 'べき' }, { jp: 'ほど' }], ok: 'Correct. まい: will not.', no: 'A firm won’t: まい.' })),
    choose({ tag: 'read', item: 'g:mai', cols: 1, prompt: 'かれは もう くるまい. What does the speaker think?', opts: [{ jp: 'He probably won’t come now', ok: true }, { jp: 'He must come' }, { jp: 'He came already' }], ok: 'Correct. About others, まい is a guess.', no: 'About others, まい guesses: probably won’t.' })],
    sayIt({ id: 's_osake_mai', cue: 'The morning after a big party, swear to yourself: you will not drink any more.', scene: 'nodrink', text: true, item: 'g:mai' }));
  if (n === 2) return kanjiStep(J119, [...J116, ...J117, ...J118], [], [], base);
  return [
    practise(about('r_wagaya', 'read', 'What is Aya’s flat like?', 'Small but warm', ['Big and cold', 'New and expensive'])), about('r_wagaya', 'read', 'What has she given up?', 'Alcohol', ['Coffee', 'Sweets']),
    about('r_wagaya', 'hear', 'Why did she give it up?', 'For her health', ['To save money', 'For a bet']),
    dialogue('A healthier life.', [['Aya', 'f', 's_chiisai_nagaramo'], ['Kenji', 'm', 's_makenagaramo'], ['Aya', 'f', 's_uso_mai'], ['Kenji', 'm', 's_kare_mai']]),
    ...shuffle<Card>([
      recallSound(pick(J119, 1)[0]), recallLetter(pick([...J118, ...J119], 1)[0]), writeKana(pick(J119, 1)[0], 'free'),
      spell('wagaya', 'audio'), spell('kinshu', 'pic'), spell('yuumei', 'audio'),
      buildLine(pick(NAGARAMO, 1)[0], NAGARAMO, 'g:nagaramo'), meaningOf(pick(MAI, 1)[0], MAI, 'g:mai'), buildLine(pick(MAI, 1)[0], MAI, 'g:mai'),
    ]),
    sayIt({ id: 's_ame_mai', cue: 'Last one: your friend wants to take an umbrella to the picnic. Look at the clear sky and say it probably won’t rain.', scene: 'sunny', text: true, item: 'g:mai' }),
  ];
}
function chapter175(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_yuurei', 'read', 'Who invited Mika?', 'A friend', ['Her manager', 'Kenji'])), q('r_yuurei', 'read', 'How was the haunted house?', 'Terrifying', ['Boring', 'Funny']),
    practise(q('r_shucchou', 'read', 'When is Kenji’s trip?', 'Next week', ['Tomorrow', 'Next month'])), q('r_shucchou', 'read', 'Why must he go?', 'He took it on', ['His boss is ill', 'He loves Osaka']),
    practise(q('r_wagaya', 'read', 'Is Aya’s home big?', 'No, it’s small', ['Yes', 'Quite big'])), q('r_wagaya', 'read', 'What has she decided?', 'Not to drink any more', ['To move house', 'To get a cat']),
  ];
  if (n === 1) return [
    practise(q('r_yuurei', 'hear', 'Did Mika believe in ghosts before?', 'No', ['Yes', 'A little'])), q('r_shucchou', 'hear', 'What time is Kenji’s train?', 'Six in the morning', ['Noon', 'Nine at night']),
    practise(q('r_wagaya', 'hear', 'What is warm?', 'Her home', ['The weather', 'Her tea'])), q('r_yuurei', 'hear', 'Will Mika go back?', 'Never', ['Tomorrow', 'With Kenji']),
    meaningOf(pick(NANTE, 1)[0], NANTE, 'g:nante'), meaningOf(pick(IJOU, 1)[0], IJOU, 'g:ijouwa'), meaningOf(pick(NAGARAMO, 1)[0], NAGARAMO, 'g:nagaramo'), meaningOf(pick(MAI, 1)[0], MAI, 'g:mai'),
  ];
  if (n === 2) return [
    dialogue('Sunday lunch.', [['Mika', 'f', 's_yuurei_nante'], ['Kenji', 'm', 's_okizaru'], ['Aya', 'f', 's_osake_mai'], ['Mika', 'f', 's_wasureru_monoka']]),
    practise(buildLine('s_nidoto_monoka', MONOKA, 'g:monoka')), buildLine('s_yakusoku_ijou', IJOU, 'g:ijouwa'), buildLine('s_semai_nagaramo', NAGARAMO, 'g:nagaramo'),
    sayIt({ id: 's_benkyou_nante', cue: 'Play a grumpy teenager: say studying is boring.', scene: 'homework', text: true, item: 'g:nante' }),
    sayIt({ id: 's_wasureru_monoka', cue: 'At your wedding, tell your partner you’ll never forget this day.', scene: 'wedding', text: true, item: 'g:monoka' }),
    sayIt({ id: 's_chuushi_zaru', cue: 'You organise a picnic. Announce that because of the rain, you have to call it off.', scene: 'rain', text: true, item: 'g:zaruoenai' }),
    sayIt({ id: 's_shitte_nagaramo', cue: 'Tell a friend about a colleague who kept a secret: even though he knew, he said nothing.', scene: 'secret', text: true, item: 'g:nagaramo' }),
  ];
  const J = [...J117, ...J118, ...J119];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W42, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NANTE, 1)[0], NANTE, 'g:nante'), meaningOf(pick(MONOKA, 1)[0], MONOKA, 'g:monoka'), buildLine(pick(IJOU, 1)[0], IJOU, 'g:ijouwa'), meaningOf(pick(ZARU, 1)[0], ZARU, 'g:zaruoenai'),
      buildLine(pick(NAGARAMO, 1)[0], NAGARAMO, 'g:nagaramo'), meaningOf(pick(MAI, 1)[0], MAI, 'g:mai'),
    ]),
    sayIt({ id: 's_yasumazaru', cue: 'Last one: your colleague is coughing at their desk. Tell them if they’re ill, they have to take time off.', scene: 'sickbed', text: true, item: 'g:zaruoenai' }),
  ];
}

const DOKOROKA = ['s_chokin_dokoroka', 's_yasumu_dokoroka', 's_suzushii_dokoroka', 's_homeru_dokoroka'], KIRI = ['s_dekaketa_kiri', 's_ichido_kiri', 's_futari_kiri', 's_renraku_kiri'];
const IPPOUDE = ['s_shigoto_ippoude', 's_tokai_ippoude', 's_sumaho_ippoude', 's_nedan_ippoude'], KOTOKA = ['s_aitakatta_kotoka', 's_nando_kotoka', 's_shinpai_kotoka', 's_matte_kotoka'];
const TTARA = ['s_musuko_ttara', 's_kenji_ttara', 's_anata_ttara', 's_okaasan_ttara'], TSUTSU = ['s_shiritsutsu', 's_tabako_tsutsu', 's_keizai_tsutsu', 's_yuki_tsutsu'];
const J120 = [...'通回合'], J121 = [...'映画世'], J122 = [...'界銀化'], W43 = ['shakkin', 'renraku', 'tokai', 'saikai', 'kenka', 'tabako'];
function chapter176(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shakkin'], ['kinshu'], 'dokoroka', DOKOROKA, [
    practise(choose({ tag: 'read', item: 'g:dokoroka', cols: 1, prompt: 'FAR FROM resting, I got busier: やすむ＿、まえより いそがしく なりました', opts: [{ jp: 'どころか', ok: true }, { jp: 'ばかりか' }, { jp: 'として' }], ok: 'Correct. どころか: far from.', no: 'The opposite is true: どころか.' })),
    choose({ tag: 'read', item: 'g:dokoroka', cols: 1, prompt: 'ほめられるどころか、おこられました. Was the speaker praised?', opts: [{ jp: 'No, told off instead', ok: true }, { jp: 'Yes, a lot' }, { jp: 'Yes, a little' }], ok: 'Correct.', no: 'どころか: the opposite happened.' })],
    sayIt({ id: 's_chokin_dokoroka', cue: 'Your friend asks if you’ve saved for the holiday. Say far from having savings, you’re in debt.', scene: 'debt', text: true, item: 'g:dokoroka' }));
  if (n === 1) return gStep(['renraku'], ['shakkin'], 'kiri', KIRI, [
    practise(choose({ tag: 'read', item: 'g:kiri', cols: 1, prompt: 'I want to talk JUST the two of us: ふたり＿で はなしたいです', opts: [{ jp: 'きり', ok: true }, { jp: 'だけ' }, { jp: 'ほど' }], ok: 'Correct. ふたりきり: just the two of us.', no: 'Just the two: ふたりきり.' })),
    choose({ tag: 'read', item: 'g:kiri', cols: 1, prompt: 'かれは でかけたきり、もどって きません. What happened?', opts: [{ jp: 'He left and never came back', ok: true }, { jp: 'He went out for a short while' }, { jp: 'He never left' }], ok: 'Correct.', no: 'たきり: it happened, and nothing since.' })],
    sayIt({ id: 's_renraku_kiri', cue: 'Someone asks about an old friend. Say you last spoke last year and haven’t heard from him since.', scene: 'nocontact', text: true, item: 'g:kiri' }));
  if (n === 2) return kanjiStep(J120, [...J117, ...J118, ...J119], [], [], base);
  return [
    practise(about('r_shakkin', 'read', 'Who did Kenji lend money to?', 'A university friend', ['His brother', 'His boss'])), about('r_shakkin', 'read', 'Has the friend been in touch?', 'No', ['Yes, every day', 'Once']),
    about('r_shakkin', 'hear', 'What can’t Kenji pay?', 'This month’s rent', ['His phone bill', 'For dinner']),
    dialogue('The missing friend.', [['Kenji', 'm', 's_yasumu_dokoroka'], ['Aya', 'f', 's_ichido_kiri'], ['Kenji', 'm', 's_dekaketa_kiri'], ['Aya', 'f', 's_suzushii_dokoroka']]),
    ...shuffle<Card>([
      recallSound(pick(J120, 1)[0]), recallLetter(pick(J120, 1)[0]), writeKana(pick(J120, 1)[0], 'free'),
      spell('shakkin', 'audio'), spell('renraku', 'pic'), spell('toorimasu', 'audio'),
      buildLine(pick(DOKOROKA, 1)[0], DOKOROKA, 'g:dokoroka'), meaningOf(pick(KIRI, 1)[0], KIRI, 'g:kiri'), buildLine(pick(KIRI, 1)[0], KIRI, 'g:kiri'),
    ]),
    sayIt({ id: 's_homeru_dokoroka', cue: 'Last one: you fixed the office printer but broke the copier. Say far from being praised, you got told off.', scene: 'boss', text: true, item: 'g:dokoroka' }),
  ];
}
function chapter177(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tokai'], ['renraku'], 'ippoude', IPPOUDE, [
    practise(choose({ tag: 'read', item: 'g:ippoude', cols: 1, prompt: 'Smartphones are handy, but ON THE OTHER HAND…: スマホは べんりな ＿、つかいすぎは よく ないです', opts: [{ jp: 'いっぽうで', ok: true }, { jp: 'いっぽうだ' }, { jp: 'わりに' }], ok: 'Correct. いっぽうで: on the other hand.', no: 'Two sides: いっぽうで.' })),
    choose({ tag: 'read', item: 'g:ippoude', cols: 1, prompt: 'ぶっかは あがる いっぽうです vs ねだんが あがる いっぽうで、… Which one sets two sides against each other?', opts: [{ jp: 'いっぽうで', ok: true }, { jp: 'いっぽうです' }], ok: 'Correct. いっぽうだ is “keeps going”.', no: 'いっぽうで contrasts; いっぽうだ means keeps going.' })],
    sayIt({ id: 's_tokai_ippoude', cue: 'A friend is thinking of moving to Tokyo. Say the city is convenient, but on the other hand it’s expensive.', scene: 'bigcity', text: true, item: 'g:ippoude' }));
  if (n === 1) return gStep(['saikai'], ['tokai'], 'kotoka', KOTOKA, [
    practise(choose({ tag: 'read', item: 'g:kotoka', cols: 1, prompt: 'You have NO IDEA how worried I was: どれだけ しんぱいした ＿', opts: [{ jp: 'ことか', ok: true }, { jp: 'ものか' }, { jp: 'のか' }], ok: 'Correct. ことか: how very!', no: 'An exclamation of how much: ことか.' })),
    choose({ tag: 'read', item: 'g:kotoka', cols: 1, prompt: 'Which word usually comes before … ことか?', opts: [{ jp: 'どんなに', ok: true }, { jp: 'たぶん' }, { jp: 'ぜんぜん' }], ok: 'Correct: どんなに, どれだけ, なんど.', no: 'ことか needs どんなに, どれだけ or なんど.' })],
    sayIt({ id: 's_aitakatta_kotoka', cue: 'You meet your best friend at the airport after years apart. Say how you’ve longed to see them!', scene: 'reunion', text: true, item: 'g:kotoka' }));
  if (n === 2) return kanjiStep(J121, [...J118, ...J119, ...J120], [], [], base);
  return [
    practise(about('r_saikai', 'read', 'How long since Aya saw her friend?', 'Ten years', ['One year', 'Five years'])), about('r_saikai', 'read', 'Where are they from?', 'The same home town', ['Tokyo', 'Abroad']),
    about('r_saikai', 'hear', 'What does the friend say about the city?', 'Convenient but lonely', ['Cheap and quiet', 'Fun and safe']),
    dialogue('The reunion.', [['Aya', 'f', 's_matte_kotoka'], ['Kenji', 'm', 's_shigoto_ippoude'], ['Aya', 'f', 's_nando_kotoka'], ['Kenji', 'm', 's_nedan_ippoude']]),
    ...shuffle<Card>([
      recallSound(pick(J121, 1)[0]), recallLetter(pick([...J120, ...J121], 1)[0]), writeKana(pick(J121, 1)[0], 'free'),
      spell('tokai', 'audio'), spell('saikai', 'pic'), spell('sekai', 'audio'),
      buildLine(pick(IPPOUDE, 1)[0], IPPOUDE, 'g:ippoude'), meaningOf(pick(KOTOKA, 1)[0], KOTOKA, 'g:kotoka'), buildLine(pick(KOTOKA, 1)[0], KOTOKA, 'g:kotoka'),
    ]),
    sayIt({ id: 's_shinpai_kotoka', cue: 'Last one: your brother comes home at 3 a.m. without calling. Tell him he has no idea how worried you were.', scene: 'angry', text: true, item: 'g:kotoka' }),
  ];
}
function chapter178(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kenka'], ['saikai'], 'ttara', TTARA, [
    practise(choose({ tag: 'read', item: 'g:ttara', cols: 1, prompt: 'HONESTLY, Kenji is late again: ケンジさん＿、また おくれて いる', opts: [{ jp: 'ったら', ok: true }, { jp: 'って' }, { jp: 'なら' }], ok: 'Correct. ったら: fond annoyance.', no: 'Fondly annoyed: ったら.' })),
    choose({ tag: 'read', item: 'g:ttara', cols: 1, prompt: 'おかあさんったら、しんぱいしすぎ. How does the speaker feel about Mum?', opts: [{ jp: 'Fondly annoyed', ok: true }, { jp: 'Very angry' }, { jp: 'Scared' }], ok: 'Correct. ったら is warm.', no: 'ったら is fond annoyance, not real anger.' })],
    sayIt({ id: 's_musuko_ttara', cue: 'Complain fondly to a friend: honestly, your son still won’t tidy his room.', scene: 'son', text: true, item: 'g:ttara' }));
  if (n === 1) return gStep(['tabako'], ['kenka'], 'tsutsu', TSUTSU, [
    practise(choose({ tag: 'read', item: 'g:tsutsu', cols: 1, prompt: 'The economy is GETTING better: けいざいは よく なり＿ あります', opts: [{ jp: 'つつ', ok: true }, { jp: 'ながら' }, { jp: 'かけ' }], ok: 'Correct. つつ ある: in progress.', no: 'In progress: つつ ある.' })),
    choose({ tag: 'read', item: 'g:tsutsu', cols: 1, prompt: 'わるいと しりつつ、うそを ついて しまいました. Did the speaker know it was wrong?', opts: [{ jp: 'Yes, but did it anyway', ok: true }, { jp: 'No' }], ok: 'Correct. つつ here means although.', no: 'しりつつ: although they knew.' })],
    sayIt({ id: 's_tabako_tsutsu', cue: 'Play Mika’s dad: say you know it’s bad for you, but you can’t quit smoking.', scene: 'smoking', text: true, item: 'g:tsutsu' }));
  if (n === 2) return kanjiStep(J122, [...J119, ...J120, ...J121], [], [], base);
  return [
    practise(about('r_kenka', 'read', 'Who did Mika fight with?', 'Her dad', ['Her mum', 'Kenji'])), about('r_kenka', 'read', 'What is the problem?', 'He still smokes', ['He drinks', 'He’s always late']),
    about('r_kenka', 'hear', 'Is anything getting better?', 'Yes, he smokes less', ['No', 'He quit completely']),
    dialogue('Family visit.', [['Mika', 'f', 's_okaasan_ttara'], ['Kenji', 'm', 's_shiritsutsu'], ['Mika', 'f', 's_anata_ttara'], ['Kenji', 'm', 's_keizai_tsutsu']]),
    ...shuffle<Card>([
      recallSound(pick(J122, 1)[0]), recallLetter(pick([...J121, ...J122], 1)[0]), writeKana(pick(J122, 1)[0], 'free'),
      spell('kenka', 'audio'), spell('tabako', 'pic'), spell('ginkou', 'audio'),
      buildLine(pick(TTARA, 1)[0], TTARA, 'g:ttara'), meaningOf(pick(TSUTSU, 1)[0], TSUTSU, 'g:tsutsu'), buildLine(pick(TSUTSU, 1)[0], TSUTSU, 'g:tsutsu'),
    ]),
    sayIt({ id: 's_yuki_tsutsu', cue: 'Last one: it’s early spring. Tell your friend the snow is melting.', scene: 'snow', text: true, item: 'g:tsutsu' }),
  ];
}
function chapter179(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shakkin', 'read', 'What did Kenji do?', 'Lent money to a friend', ['Borrowed money', 'Lost his wallet'])), q('r_shakkin', 'read', 'Does Kenji have savings?', 'No', ['Yes, lots', 'A little']),
    practise(q('r_saikai', 'read', 'Who did Aya meet?', 'A friend from home', ['Her sister', 'Her boss'])), q('r_saikai', 'read', 'How did Aya feel?', 'She had longed to see her', ['Nervous', 'Bored']),
    practise(q('r_kenka', 'read', 'Does Mika’s dad know smoking is bad?', 'Yes', ['No', 'He isn’t sure'])), q('r_kenka', 'read', 'What did Mika and her dad do?', 'Quarrelled', ['Went shopping', 'Cooked']),
  ];
  if (n === 1) return [
    practise(q('r_shakkin', 'hear', 'Has the friend been in touch since?', 'No', ['Yes', 'Every week'])), q('r_saikai', 'hear', 'What did the friend say about the city?', 'Convenient but lonely', ['Too noisy', 'Perfect']),
    practise(q('r_kenka', 'hear', 'Is her dad smoking less?', 'Yes, slowly', ['No, more', 'He stopped'])), q('r_saikai', 'hear', 'How long had it been?', 'Ten years', ['Two years', 'A month']),
    meaningOf(pick(DOKOROKA, 1)[0], DOKOROKA, 'g:dokoroka'), meaningOf(pick(IPPOUDE, 1)[0], IPPOUDE, 'g:ippoude'), meaningOf(pick(TTARA, 1)[0], TTARA, 'g:ttara'), meaningOf(pick(TSUTSU, 1)[0], TSUTSU, 'g:tsutsu'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Kenji', 'm', 's_chokin_dokoroka'], ['Aya', 'f', 's_aitakatta_kotoka'], ['Mika', 'f', 's_kenji_ttara'], ['Kenji', 'm', 's_sumaho_ippoude']]),
    practise(buildLine('s_dekaketa_kiri', KIRI, 'g:kiri')), buildLine('s_tokai_ippoude', IPPOUDE, 'g:ippoude'), buildLine('s_musuko_ttara', TTARA, 'g:ttara'),
    sayIt({ id: 's_yasumu_dokoroka', cue: 'A friend asks if your holiday was relaxing. Say far from resting, you got busier than before.', scene: 'busy', text: true, item: 'g:dokoroka' }),
    sayIt({ id: 's_futari_kiri', cue: 'Ask your partner for a quiet word: you want to talk, just the two of you.', scene: 'talk', text: true, item: 'g:kiri' }),
    sayIt({ id: 's_nando_kotoka', cue: 'Your friend finally answers the phone. Say you can’t tell them how many times you called.', scene: 'phone', text: true, item: 'g:kotoka' }),
    sayIt({ id: 's_shiritsutsu', cue: 'Confess to a friend: knowing it was wrong, you told a lie anyway.', scene: 'lie', text: true, item: 'g:tsutsu' }),
  ];
  const J = [...J120, ...J121, ...J122];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W43, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(DOKOROKA, 1)[0], DOKOROKA, 'g:dokoroka'), meaningOf(pick(KIRI, 1)[0], KIRI, 'g:kiri'), buildLine(pick(IPPOUDE, 1)[0], IPPOUDE, 'g:ippoude'), meaningOf(pick(KOTOKA, 1)[0], KOTOKA, 'g:kotoka'),
      buildLine(pick(TTARA, 1)[0], TTARA, 'g:ttara'), meaningOf(pick(TSUTSU, 1)[0], TSUTSU, 'g:tsutsu'),
    ]),
    sayIt({ id: 's_okaasan_ttara', cue: 'Last one: your mum calls for the third time today. Say: Mum, honestly, you worry too much.', scene: 'mother', text: true, item: 'g:ttara' }),
  ];
}

const BAKARINI = ['s_hitokoto_bakarini', 's_okane_bakarini', 's_nebou_bakarini', 's_shinjita_bakarini'], AGEKU = ['s_sanzan_ageku', 's_nijikan_ageku', 's_kenka_ageku', 's_hanashiatta_ageku'];
const KARANIWA = ['s_kimeta_karaniwa', 's_yakusoku_karaniwa', 's_nihon_karaniwa', 's_deru_karaniwa'], MONONARA = ['s_kaereru_mononara', 's_yareru_mononara', 's_modoreru_mononara', 's_aeru_mononara'];
const KOTONAKU = ['s_yasumu_kotonaku', 's_akirameru_kotonaku', 's_aji_kotonaku', 's_mayou_kotonaku'], UEDE = ['s_soudan_uede', 's_yonda_uede', 's_kenkyuu_uede', 's_seikatsu_uede'];
const J123 = [...'市区県'], J124 = [...'員者業'], J125 = [...'計研究'], W44 = ['hitokoto', 'sanzan', 'kesshin', 'akirameru', 'kenkyuu', 'ronbun'];
function chapter180(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hitokoto'], ['tabako'], 'bakarini', BAKARINI, [
    practise(choose({ tag: 'read', item: 'g:bakarini', cols: 1, prompt: 'JUST BECAUSE I overslept, I missed the exam: ねぼうした ＿、しけんに まにあいませんでした', opts: [{ jp: 'ばかりに', ok: true }, { jp: 'おかげで' }, { jp: 'からには' }], ok: 'Correct. ばかりに: one cause, a bad result.', no: 'A bad result from one cause: ばかりに.' })),
    choose({ tag: 'read', item: 'g:bakarini', cols: 1, prompt: 'Which result can follow …ばかりに?', opts: [{ jp: 'Something you regret', ok: true }, { jp: 'Something you are proud of' }, { jp: 'A plan for tomorrow' }], ok: 'Correct.', no: 'ばかりに always leads to a bad result.' })],
    sayIt({ id: 's_hitokoto_bakarini', cue: 'A friend asks why the manager is cross with you. Say just because you said one word too many, you made the manager angry.', scene: 'oneword', text: true, item: 'g:bakarini' }));
  if (n === 1) return gStep(['sanzan'], ['hitokoto'], 'ageku', AGEKU, [
    practise(choose({ tag: 'read', item: 'g:ageku', cols: 1, prompt: 'AFTER waiting two hours, the bus never came: にじかん まった ＿、バスは きませんでした', opts: [{ jp: 'あげく', ok: true }, { jp: 'うえで' }, { jp: 'ばかりに' }], ok: 'Correct. あげく: in the end, after all that.', no: 'After a long wait, the let-down: あげく.' })),
    choose({ tag: 'read', item: 'g:ageku', cols: 1, prompt: 'さんざん まよった あげく、なにも かいませんでした. What happened?', opts: [{ jp: 'After ages deciding, nothing was bought', ok: true }, { jp: 'They bought a lot quickly' }, { jp: 'They didn’t go shopping' }], ok: 'Correct.', no: 'あげく: after a long struggle, the end result.' })],
    sayIt({ id: 's_sanzan_ageku', cue: 'You spent the whole afternoon in a shoe shop. Say after agonising for ages, you didn’t buy anything.', scene: 'dithering', text: true, item: 'g:ageku' }));
  if (n === 2) return kanjiStep(J123, [...J120, ...J121, ...J122], [], [], base);
  return [
    practise(about('r_hitokoto', 'read', 'Where did Kenji say too much?', 'In a meeting', ['At a party', 'On the phone'])), about('r_hitokoto', 'read', 'What did Kenji do in the end?', 'He went to apologise', ['He quit', 'He did nothing']),
    about('r_hitokoto', 'hear', 'How did the manager react?', 'Laughed and forgave him', ['Shouted again', 'Said nothing']),
    dialogue('After the meeting.', [['Kenji', 'm', 's_nebou_bakarini'], ['Aya', 'f', 's_nijikan_ageku'], ['Kenji', 'm', 's_shinjita_bakarini'], ['Aya', 'f', 's_kenka_ageku']]),
    ...shuffle<Card>([
      recallSound(pick(J123, 1)[0]), recallLetter(pick(J123, 1)[0]), writeKana(pick(J123, 1)[0], 'free'),
      spell('hitokoto', 'audio'), spell('sanzan', 'pic'), spell('chiku', 'audio'),
      buildLine(pick(BAKARINI, 1)[0], BAKARINI, 'g:bakarini'), meaningOf(pick(AGEKU, 1)[0], AGEKU, 'g:ageku'), buildLine(pick(AGEKU, 1)[0], AGEKU, 'g:ageku'),
    ]),
    sayIt({ id: 's_hanashiatta_ageku', cue: 'Last one: a friend asks about your family’s big news. Say after talking it over at length, you decided to move.', scene: 'family', text: true, item: 'g:ageku' }),
  ];
}
function chapter181(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kesshin'], ['sanzan'], 'karaniwa', KARANIWA, [
    practise(choose({ tag: 'read', item: 'g:karaniwa', cols: 1, prompt: 'SINCE I promised, I have to keep it: やくそくした＿、まもらなければ なりません', opts: [{ jp: 'からには', ok: true }, { jp: 'ばかりに' }, { jp: 'ものなら' }], ok: 'Correct. からには: now that, so I must.', no: 'Since it is so, I must: からには.' })),
    choose({ tag: 'read', item: 'g:karaniwa', cols: 1, prompt: 'Which ending fits: しあいに でるからには、…', opts: [{ jp: 'かちたいです', ok: true }, { jp: 'ねむいです' }, { jp: 'きのう ねました' }], ok: 'Correct. からには leads to a resolve or wish.', no: 'からには needs a resolve: かちたいです.' })],
    sayIt({ id: 's_kimeta_karaniwa', cue: 'Your friend asks if you’re really doing the marathon. Say now that you’ve decided, you’ll see it through.', scene: 'resolve', text: true, item: 'g:karaniwa' }));
  if (n === 1) return gStep(['akirameru'], ['kesshin'], 'mononara', MONONARA, [
    practise(choose({ tag: 'read', item: 'g:mononara', cols: 1, prompt: 'IF I COULD go back to when I was young, I would: わかい ころに もどれる ＿、もどりたいです', opts: [{ jp: 'ものなら', ok: true }, { jp: 'からには' }, { jp: 'ことなく' }], ok: 'Correct. ものなら: if only I could.', no: 'A hard or impossible wish: ものなら.' })),
    choose({ tag: 'read', item: 'g:mononara', cols: 1, prompt: 'やれる ものなら、やって みなさい. What is this?', opts: [{ jp: 'A dare', ok: true }, { jp: 'An apology' }, { jp: 'A thank-you' }], ok: 'Correct: try it if you think you can.', no: 'It dares someone to try.' })],
    sayIt({ id: 's_kaereru_mononara', cue: 'You’re stuck at work late on a Friday. Say if you could go home, you’d go right now.', scene: 'office', text: true, item: 'g:mononara' }));
  if (n === 2) return kanjiStep(J124, [...J121, ...J122, ...J123], [], [], base);
  return [
    practise(about('r_kansou', 'read', 'What has Aya decided to do?', 'Run a marathon', ['Quit her job', 'Move house'])), about('r_kansou', 'read', 'How far does she want to run?', 'To the end', ['Halfway', 'Ten kilometres']),
    about('r_kansou', 'hear', 'How does she feel right now?', 'She’d quit if she could', ['Full of energy', 'Bored']),
    dialogue('Before the race.', [['Aya', 'f', 's_deru_karaniwa'], ['Kenji', 'm', 's_yareru_mononara'], ['Aya', 'f', 's_nihon_karaniwa'], ['Kenji', 'm', 's_modoreru_mononara']]),
    ...shuffle<Card>([
      recallSound(pick(J124, 1)[0]), recallLetter(pick([...J123, ...J124], 1)[0]), writeKana(pick(J124, 1)[0], 'free'),
      spell('kesshin', 'audio'), spell('akirameru', 'pic'), spell('sagyou', 'audio'),
      buildLine(pick(KARANIWA, 1)[0], KARANIWA, 'g:karaniwa'), meaningOf(pick(MONONARA, 1)[0], MONONARA, 'g:mononara'), buildLine(pick(MONONARA, 1)[0], MONONARA, 'g:mononara'),
    ]),
    sayIt({ id: 's_aeru_mononara', cue: 'Last one: you’re talking about an old friend who moved far away. Say if only you could, you’d love to see her once more.', scene: 'friends', text: true, item: 'g:mononara' }),
  ];
}
function chapter182(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kenkyuu'], ['akirameru'], 'kotonaku', KOTONAKU, [
    practise(choose({ tag: 'read', item: 'g:kotonaku', cols: 1, prompt: 'He answered WITHOUT hesitating: かれは まよう ＿、こたえました', opts: [{ jp: 'ことなく', ok: true }, { jp: 'ことか' }, { jp: 'うえで' }], ok: 'Correct. ことなく: without.', no: 'Without: ことなく.' })),
    choose({ tag: 'read', item: 'g:kotonaku', cols: 1, prompt: 'やすむ ことなく means the same as…', opts: [{ jp: 'やすまないで', ok: true }, { jp: 'やすんで' }, { jp: 'やすみながら' }], ok: 'Correct. ことなく is a firmer ないで.', no: 'ことなく = ないで, without.' })],
    sayIt({ id: 's_yasumu_kotonaku', cue: 'Tell a friend about Mika’s researcher friend: she kept on with her research without a break.', scene: 'lab', text: true, item: 'g:kotonaku' }));
  if (n === 1) return gStep(['ronbun'], ['kenkyuu'], 'uede', UEDE, [
    practise(choose({ tag: 'read', item: 'g:uede', cols: 1, prompt: 'Please sign AFTER reading it carefully: せつめいを よく よんだ ＿、サインして ください', opts: [{ jp: 'うえで', ok: true }, { jp: 'うえに' }, { jp: 'あげく' }], ok: 'Correct. た-form + うえで: after doing it properly.', no: 'After doing it properly: うえで.' })),
    choose({ tag: 'read', item: 'g:uede', cols: 1, prompt: 'にほんで せいかつする うえで、ことばは ひつようです. What does うえで mean here?', opts: [{ jp: 'For, in doing', ok: true }, { jp: 'After' }, { jp: 'On top of' }], ok: 'Correct. Dictionary form + うえで: in doing.', no: 'After a dictionary form, うえで means in doing.' })],
    sayIt({ id: 's_soudan_uede', cue: 'You’re offered a job abroad. Say you’ll decide after talking it over with your family.', scene: 'family', text: true, item: 'g:uede' }));
  if (n === 2) return kanjiStep(J125, [...J122, ...J123, ...J124], [], [], base);
  return [
    practise(about('r_kenkyuu', 'read', 'What does Mika’s friend do?', 'Research at university', ['Teaches children', 'Works in a shop'])), about('r_kenkyuu', 'read', 'What does she read every day?', 'Papers', ['Novels', 'Manga']),
    about('r_kenkyuu', 'hear', 'What did she decide?', 'To study abroad', ['To quit', 'To get married']),
    dialogue('The researcher.', [['Mika', 'f', 's_akirameru_kotonaku'], ['Kenji', 'm', 's_yonda_uede'], ['Mika', 'f', 's_kenkyuu_uede'], ['Kenji', 'm', 's_mayou_kotonaku']]),
    ...shuffle<Card>([
      recallSound(pick(J125, 1)[0]), recallLetter(pick([...J124, ...J125], 1)[0]), writeKana(pick(J125, 1)[0], 'free'),
      spell('kenkyuu', 'audio'), spell('ronbun', 'pic'), spell('tokei', 'audio'),
      buildLine(pick(KOTONAKU, 1)[0], KOTONAKU, 'g:kotonaku'), meaningOf(pick(UEDE, 1)[0], UEDE, 'g:uede'), buildLine(pick(UEDE, 1)[0], UEDE, 'g:uede'),
    ]),
    sayIt({ id: 's_aji_kotonaku', cue: 'Last one: you take a friend to your favourite old noodle shop. Say its taste has never changed, and it’s still popular.', scene: 'friends', text: true, item: 'g:kotonaku' }),
  ];
}
function chapter183(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_hitokoto', 'read', 'Why was the manager angry?', 'Kenji said too much', ['Kenji was late', 'Kenji lost a file'])), q('r_hitokoto', 'read', 'Did Kenji decide quickly to apologise?', 'No, he worried for ages', ['Yes, at once', 'He never did']),
    practise(q('r_kansou', 'read', 'What will Aya do?', 'Run a marathon', ['Watch a marathon', 'Go hiking'])), q('r_kansou', 'read', 'What would Aya do if she could?', 'Quit right now', ['Run faster', 'Run twice']),
    practise(q('r_kenkyuu', 'read', 'Where does Mika’s friend work?', 'At a university', ['At a bank', 'At a hospital'])), q('r_kenkyuu', 'read', 'Who did she talk it over with?', 'Her family', ['Her teacher', 'Nobody']),
  ];
  if (n === 1) return [
    practise(q('r_hitokoto', 'hear', 'Did the manager forgive Kenji?', 'Yes', ['No', 'Not yet'])), q('r_kansou', 'hear', 'Now that she’s decided, what does Aya want?', 'To run to the end', ['To stop', 'To walk']),
    practise(q('r_kenkyuu', 'hear', 'Does Mika’s friend take breaks?', 'No', ['Yes, often', 'Every hour'])), q('r_kenkyuu', 'hear', 'Where is she going?', 'Abroad to study', ['Home', 'On holiday']),
    meaningOf(pick(BAKARINI, 1)[0], BAKARINI, 'g:bakarini'), meaningOf(pick(KARANIWA, 1)[0], KARANIWA, 'g:karaniwa'), meaningOf(pick(KOTONAKU, 1)[0], KOTONAKU, 'g:kotonaku'), meaningOf(pick(UEDE, 1)[0], UEDE, 'g:uede'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Kenji', 'm', 's_okane_bakarini'], ['Aya', 'f', 's_kimeta_karaniwa'], ['Mika', 'f', 's_soudan_uede'], ['Kenji', 'm', 's_aji_kotonaku']]),
    practise(buildLine('s_nijikan_ageku', AGEKU, 'g:ageku')), buildLine('s_yakusoku_karaniwa', KARANIWA, 'g:karaniwa'), buildLine('s_yonda_uede', UEDE, 'g:uede'),
    sayIt({ id: 's_nebou_bakarini', cue: 'Your teacher asks why you missed the test. Say just because you overslept, you missed the exam.', scene: 'exam', text: true, item: 'g:bakarini' }),
    sayIt({ id: 's_kenka_ageku', cue: 'Tell a friend about a couple you know: after a long fight, the two of them split up.', scene: 'angry', text: true, item: 'g:ageku' }),
    sayIt({ id: 's_modoreru_mononara', cue: 'Looking at old photos, say if you could go back to when you were young, you would.', scene: 'home', text: true, item: 'g:mononara' }),
    sayIt({ id: 's_akirameru_kotonaku', cue: 'Tell your coach how you passed: without giving up, you tried again and again.', scene: 'study', text: true, item: 'g:kotonaku' }),
  ];
  const J = [...J123, ...J124, ...J125];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W44, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BAKARINI, 1)[0], BAKARINI, 'g:bakarini'), meaningOf(pick(AGEKU, 1)[0], AGEKU, 'g:ageku'), buildLine(pick(KARANIWA, 1)[0], KARANIWA, 'g:karaniwa'), meaningOf(pick(MONONARA, 1)[0], MONONARA, 'g:mononara'),
      buildLine(pick(KOTONAKU, 1)[0], KOTONAKU, 'g:kotonaku'), meaningOf(pick(UEDE, 1)[0], UEDE, 'g:uede'),
    ]),
    sayIt({ id: 's_seikatsu_uede', cue: 'Last one: a friend asks if they really need Japanese to live in Japan. Say for living in Japan, you need the language.', scene: 'talk', text: true, item: 'g:uede' }),
  ];
}

const WAKEDEWANAI = ['s_kirai_wakedewanai', 's_zenbu_wakedewanai', 's_hima_wakedewanai', 's_wakaranai_wakedewanai'], NISHITEMO = ['s_joudan_nishitemo', 's_isogashii_nishitemo', 's_iku_nishitemo', 's_inaka_nishitemo'];
const SHIDAI = ['s_owari_shidai', 's_tsuki_shidai', 's_kimari_shidai', 's_naori_shidai'], NUKI = ['s_choushoku_nuki', 's_joudan_nuki', 's_wasabi_nuki', 's_kare_nuki'];
const KKONAI = ['s_dekikkonai', 's_wakarikkonai', 's_kachikkonai', 's_owarikkonai'], MONOGAARU = ['s_kandou_mono', 's_sabishii_mono', 's_odoroku_mono', 's_natsukashii_mono'];
const J126 = [...'田村林'], J127 = [...'不便用'], J128 = [...'顔首悪'], W45 = ['tanbo', 'akiya', 'kouji', 'choushoku', 'kandou', 'bijutsukan'];
function chapter184(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tanbo'], ['ronbun'], 'wakedewanai', WAKEDEWANAI, [
    practise(choose({ tag: 'read', item: 'g:wakedewanai', cols: 1, prompt: 'IT’S NOT THAT I’m free, but I’ll help: ひまな ＿ ないですが、てつだいます', opts: [{ jp: 'わけでは', ok: true }, { jp: 'わけが' }, { jp: 'ばかりに' }], ok: 'Correct. わけでは ない: it’s not that.', no: 'Softening a conclusion: わけでは ない.' })),
    choose({ tag: 'read', item: 'g:wakedewanai', cols: 1, prompt: 'たかい ものが ぜんぶ いい わけでは ありません. What does the speaker think?', opts: [{ jp: 'Not every expensive thing is good', ok: true }, { jp: 'Expensive things are bad' }, { jp: 'Expensive things are all good' }], ok: 'Correct.', no: 'ぜんぶ … わけではない: not all.' })],
    sayIt({ id: 's_kirai_wakedewanai', cue: 'Your grandmother asks why you never visit. Say it’s not that you dislike the countryside.', scene: 'ricefield', text: true, item: 'g:wakedewanai' }));
  if (n === 1) return gStep(['akiya'], ['tanbo'], 'nishitemo', NISHITEMO, [
    practise(choose({ tag: 'read', item: 'g:nishitemo', cols: 1, prompt: 'EVEN AS a joke, that’s harsh: じょうだんに ＿、ひどいです', opts: [{ jp: 'しても', ok: true }, { jp: 'したら' }, { jp: 'すると' }], ok: 'Correct. にしても: even granted that.', no: 'Granting a point: にしても.' })),
    choose({ tag: 'read', item: 'g:nishitemo', cols: 1, prompt: 'いくに しても、いかないに しても、れんらくして ください. What is asked?', opts: [{ jp: 'Let me know either way', ok: true }, { jp: 'Please go' }, { jp: 'Please don’t go' }], ok: 'Correct.', no: 'Doubled にしても: whether … or ….' })],
    sayIt({ id: 's_isogashii_nishitemo', cue: 'Your friend hasn’t called for a month. Say even if they’re busy, they should at least call.', scene: 'phone', text: true, item: 'g:nishitemo' }));
  if (n === 2) return kanjiStep(J126, [...J123, ...J124, ...J125], [], [], base);
  return [
    practise(about('r_inaka', 'read', 'Where did Mika go?', 'Her grandparents’ village', ['A big city', 'The sea'])), about('r_inaka', 'read', 'What is increasing in the village?', 'Empty houses', ['Shops', 'Children']),
    about('r_inaka', 'hear', 'What would Mika need to live there?', 'A car', ['A bike', 'A dog']),
    dialogue('In the village.', [['Mika', 'f', 's_hima_wakedewanai'], ['Kenji', 'm', 's_inaka_nishitemo'], ['Mika', 'f', 's_wakaranai_wakedewanai'], ['Kenji', 'm', 's_joudan_nishitemo']]),
    ...shuffle<Card>([
      recallSound(pick(J126, 1)[0]), recallLetter(pick(J126, 1)[0]), writeKana(pick(J126, 1)[0], 'free'),
      spell('tanbo', 'audio'), spell('akiya', 'pic'), spell('hayashi', 'audio'),
      buildLine(pick(WAKEDEWANAI, 1)[0], WAKEDEWANAI, 'g:wakedewanai'), meaningOf(pick(NISHITEMO, 1)[0], NISHITEMO, 'g:nishitemo'), buildLine(pick(NISHITEMO, 1)[0], NISHITEMO, 'g:nishitemo'),
    ]),
    sayIt({ id: 's_iku_nishitemo', cue: 'Last one: you’re planning a party. Tell your friend: whether they come or not, let you know.', scene: 'message', text: true, item: 'g:nishitemo' }),
  ];
}
function chapter185(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kouji'], ['akiya'], 'shidai', SHIDAI, [
    practise(choose({ tag: 'read', item: 'g:shidai', cols: 1, prompt: 'I’ll call AS SOON AS I get to the station: えきに つき＿、でんわします', opts: [{ jp: 'しだい', ok: true }, { jp: 'ながら' }, { jp: 'つつ' }], ok: 'Correct. しだい: as soon as.', no: 'As soon as: ます-stem + しだい.' })),
    choose({ tag: 'read', item: 'g:shidai', cols: 1, prompt: 'Which ending fits: ひにちが きまりしだい、…', opts: [{ jp: 'しらせます', ok: true }, { jp: 'しらせました' }, { jp: 'しりませんでした' }], ok: 'Correct. The second half is never past.', no: 'After しだい comes a future action: しらせます.' })],
    sayIt({ id: 's_owari_shidai', cue: 'Play the site manager: tell Kenji you’ll contact him as soon as the work is finished.', scene: 'roadworks', text: true, item: 'g:shidai' }));
  if (n === 1) return gStep(['choushoku'], ['kouji'], 'nuki', NUKI, [
    practise(choose({ tag: 'read', item: 'g:nuki', cols: 1, prompt: 'Sushi WITHOUT wasabi, please: すしを わさび ＿ おねがいします', opts: [{ jp: 'ぬきで', ok: true }, { jp: 'だけで' }, { jp: 'しだい' }], ok: 'Correct. ぬきで: leaving it out.', no: 'Leaving something out: ぬきで.' })),
    choose({ tag: 'read', item: 'g:nuki', cols: 1, prompt: 'じょうだん ぬきで、はなしを きいて ください. What does the speaker want?', opts: [{ jp: 'To be taken seriously', ok: true }, { jp: 'A funny story' }, { jp: 'To stop talking' }], ok: 'Correct: joking aside.', no: 'じょうだん ぬきで: joking aside.' })],
    sayIt({ id: 's_choushoku_nuki', cue: 'A colleague hears your stomach rumble. Say this morning you came to work without breakfast.', scene: 'skipmeal', text: true, item: 'g:nuki' }));
  if (n === 2) return kanjiStep(J127, [...J124, ...J125, ...J126], [], [], base);
  return [
    practise(about('r_kouji', 'read', 'What is happening outside Kenji’s place?', 'Construction work', ['A festival', 'A market'])), about('r_kouji', 'read', 'What did Kenji skip?', 'Breakfast', ['Work', 'His shower']),
    about('r_kouji', 'hear', 'What will Kenji do when the work ends?', 'Have a long sleep', ['Move house', 'Go on holiday']),
    dialogue('The noisy week.', [['Kenji', 'm', 's_tsuki_shidai'], ['Aya', 'f', 's_joudan_nuki'], ['Kenji', 'm', 's_kare_nuki'], ['Aya', 'f', 's_kimari_shidai']]),
    ...shuffle<Card>([
      recallSound(pick(J127, 1)[0]), recallLetter(pick([...J126, ...J127], 1)[0]), writeKana(pick(J127, 1)[0], 'free'),
      spell('kouji', 'audio'), spell('choushoku', 'pic'), spell('youji', 'audio'),
      buildLine(pick(SHIDAI, 1)[0], SHIDAI, 'g:shidai'), meaningOf(pick(NUKI, 1)[0], NUKI, 'g:nuki'), buildLine(pick(NUKI, 1)[0], NUKI, 'g:nuki'),
    ]),
    sayIt({ id: 's_naori_shidai', cue: 'Last one: you call your boss from bed. Say as soon as your cold is better, you’ll go back to work.', scene: 'phone', text: true, item: 'g:shidai' }),
  ];
}
function chapter186(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kandou'], ['choushoku'], 'kkonai', KKONAI, [
    practise(choose({ tag: 'read', item: 'g:kkonai', cols: 1, prompt: 'NO WAY we’ll beat that team: あの チームに かち＿よ', opts: [{ jp: 'っこない', ok: true }, { jp: 'たい' }, { jp: 'そう' }], ok: 'Correct. っこない: no way.', no: 'A casual strong never: っこない.' })),
    choose({ tag: 'read', item: 'g:kkonai', cols: 1, prompt: 'Where would you say できっこない?', opts: [{ jp: 'Chatting with a friend', ok: true }, { jp: 'In a job interview' }, { jp: 'In a formal letter' }], ok: 'Correct. It is casual.', no: 'っこない is casual speech.' })],
    sayIt({ id: 's_dekikkonai', cue: 'Your friend suggests you run a marathon next week. Say there’s no way you can do that.', scene: 'awestruck', text: true, item: 'g:kkonai' }));
  if (n === 1) return gStep(['bijutsukan'], ['kandou'], 'monogaaru', MONOGAARU, [
    practise(choose({ tag: 'read', item: 'g:monogaaru', cols: 1, prompt: 'There’s SOMETHING nostalgic about this song: この うたには なつかしい ＿ あります', opts: [{ jp: 'ものが', ok: true }, { jp: 'ことが' }, { jp: 'わけが' }], ok: 'Correct. ものが ある: there’s something about it.', no: 'A feeling something stirs: ものが ある.' })),
    choose({ tag: 'read', item: 'g:monogaaru', cols: 1, prompt: 'ひとりで たべる ゆうごはんは、さびしい ものが あります. How does dinner alone feel?', opts: [{ jp: 'A bit lonely', ok: true }, { jp: 'Delicious' }, { jp: 'Expensive' }], ok: 'Correct.', no: 'さびしい ものが ある: something lonely about it.' })],
    sayIt({ id: 's_kandou_mono', cue: 'At the museum, tell your friend this picture has something that moves people.', scene: 'artmuseum', text: true, item: 'g:monogaaru' }));
  if (n === 2) return kanjiStep(J128, [...J125, ...J126, ...J127], [], [], base);
  return [
    practise(about('r_bijutsukan', 'read', 'Where did Aya go?', 'An art museum', ['A cinema', 'A concert'])), about('r_bijutsukan', 'read', 'What did the painting have?', 'Something that moves people', ['A famous name', 'A high price']),
    about('r_bijutsukan', 'hear', 'Could Aya paint like that?', 'No way', ['Yes, easily', 'Maybe one day']),
    dialogue('At the museum café.', [['Aya', 'f', 's_natsukashii_mono'], ['Kenji', 'm', 's_owarikkonai'], ['Aya', 'f', 's_wakarikkonai'], ['Kenji', 'm', 's_odoroku_mono']]),
    ...shuffle<Card>([
      recallSound(pick(J128, 1)[0]), recallLetter(pick([...J127, ...J128], 1)[0]), writeKana(pick(J128, 1)[0], 'free'),
      spell('kandou', 'audio'), spell('bijutsukan', 'pic'), spell('kubi', 'audio'),
      buildLine(pick(KKONAI, 1)[0], KKONAI, 'g:kkonai'), meaningOf(pick(MONOGAARU, 1)[0], MONOGAARU, 'g:monogaaru'), buildLine(pick(MONOGAARU, 1)[0], MONOGAARU, 'g:monogaaru'),
    ]),
    sayIt({ id: 's_sabishii_mono', cue: 'Last one: your friend lives alone now. Say there’s something lonely about eating dinner alone.', scene: 'home', text: true, item: 'g:monogaaru' }),
  ];
}
function chapter187(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_inaka', 'read', 'Whose village is it?', 'Mika’s grandparents’', ['Kenji’s', 'Aya’s'])), q('r_inaka', 'read', 'Does Mika dislike the countryside?', 'No, it’s not that', ['Yes, a lot', 'She never says']),
    practise(q('r_kouji', 'read', 'Why did Kenji leave early?', 'It was too noisy', ['He was late', 'He had a meeting'])), q('r_kouji', 'read', 'When will Kenji rest?', 'As soon as the work ends', ['Tonight', 'Next year']),
    practise(q('r_bijutsukan', 'read', 'When did Aya go to the museum?', 'Yesterday', ['Today', 'Last year'])), q('r_bijutsukan', 'read', 'What does Aya think of her own painting?', 'She could never paint like that', ['She paints better', 'She doesn’t paint']),
  ];
  if (n === 1) return [
    practise(q('r_inaka', 'hear', 'What is around the rice fields?', 'Empty houses', ['New shops', 'A school'])), q('r_kouji', 'hear', 'What did Kenji go without?', 'Breakfast', ['Lunch', 'Coffee']),
    practise(q('r_bijutsukan', 'hear', 'How did the painting make people feel?', 'Moved', ['Bored', 'Angry'])), q('r_inaka', 'hear', 'Without a car, the village is…', 'Inconvenient', ['Quiet', 'Cheap']),
    meaningOf(pick(WAKEDEWANAI, 1)[0], WAKEDEWANAI, 'g:wakedewanai'), meaningOf(pick(SHIDAI, 1)[0], SHIDAI, 'g:shidai'), meaningOf(pick(KKONAI, 1)[0], KKONAI, 'g:kkonai'), meaningOf(pick(NUKI, 1)[0], NUKI, 'g:nuki'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Mika', 'f', 's_kirai_wakedewanai'], ['Kenji', 'm', 's_owari_shidai'], ['Aya', 'f', 's_kandou_mono'], ['Kenji', 'm', 's_wasabi_nuki']]),
    practise(buildLine('s_zenbu_wakedewanai', WAKEDEWANAI, 'g:wakedewanai')), buildLine('s_tsuki_shidai', SHIDAI, 'g:shidai'), buildLine('s_kachikkonai', KKONAI, 'g:kkonai'),
    sayIt({ id: 's_joudan_nishitemo', cue: 'A friend makes a mean joke about your cooking. Say even as a joke, that’s harsh.', scene: 'angry', text: true, item: 'g:nishitemo' }),
    sayIt({ id: 's_kare_nuki', cue: 'Your best colleague wants a week off. Tell your boss you can’t do this job without him.', scene: 'office', text: true, item: 'g:nuki' }),
    sayIt({ id: 's_wakarikkonai', cue: 'Playing a moody teenager: say there’s no way they’d understand how you feel.', scene: 'angry', text: true, item: 'g:kkonai' }),
    sayIt({ id: 's_odoroku_mono', cue: 'Watching a sprinter on TV, say there’s something astonishing about his speed.', scene: 'talk', text: true, item: 'g:monogaaru' }),
  ];
  const J = [...J126, ...J127, ...J128];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W45, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WAKEDEWANAI, 1)[0], WAKEDEWANAI, 'g:wakedewanai'), meaningOf(pick(NISHITEMO, 1)[0], NISHITEMO, 'g:nishitemo'), buildLine(pick(SHIDAI, 1)[0], SHIDAI, 'g:shidai'), meaningOf(pick(NUKI, 1)[0], NUKI, 'g:nuki'),
      buildLine(pick(KKONAI, 1)[0], KKONAI, 'g:kkonai'), meaningOf(pick(MONOGAARU, 1)[0], MONOGAARU, 'g:monogaaru'),
    ]),
    sayIt({ id: 's_natsukashii_mono', cue: 'Last one: an old song comes on the radio. Say there’s something nostalgic about this song.', scene: 'home', text: true, item: 'g:monogaaru' }),
  ];
}

const WOMEGUTTE = ['s_tatemono_megutte', 's_isan_megutte', 's_kankyou_megutte', 's_basho_megutte'], NIMOTOZUITE = ['s_deeta_motozuite', 's_jijitsu_motozuite', 's_kisoku_motozuite', 's_keiken_motozuite'];
const NIKAWATTE = ['s_shachou_kawatte', 's_haha_kawatte', 's_robotto_kawatte', 's_sensei_kawatte'], DAKENI = ['s_kitai_dakeni', 's_ganbatta_dakeni', 's_wakai_dakeni', 's_takai_dakeni'];
const AMARI = ['s_shinpai_amari', 's_ureshisa_amari', 's_kinchou_amari', 's_isogu_amari'], MOKAMAWAZU = ['s_hitome_kamawazu', 's_ame_kamawazu', 's_yonaka_kamawazu', 's_fuku_kamawazu'];
const J129 = [...'建広室'], J130 = [...'紙池門'], J131 = [...'進以堂'], W46 = ['juumin', 'deeta', 'shikai', 'kitai', 'hitome', 'kinchou'];
function chapter188(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['juumin'], ['bijutsukan'], 'womegutte', WOMEGUTTE, [
    practise(choose({ tag: 'read', item: 'g:womegutte', cols: 1, prompt: 'The siblings fought OVER the inheritance: おやの いさんを ＿、きょうだいが けんかしました', opts: [{ jp: 'めぐって', ok: true }, { jp: 'もとづいて' }, { jp: 'かわって' }], ok: 'Correct. を めぐって: over, around.', no: 'What people fight over: を めぐって.' })),
    choose({ tag: 'read', item: 'g:womegutte', cols: 1, prompt: 'Which word often follows を めぐって?', opts: [{ jp: 'いけんが わかれる', ok: true }, { jp: 'ごはんを たべる' }, { jp: 'ねる' }], ok: 'Correct. It names a dispute.', no: 'を めぐって comes with disagreement: いけんが わかれる.' })],
    sayIt({ id: 's_tatemono_megutte', cue: 'A visitor asks why there are posters everywhere. Say residents are divided over the new building.', scene: 'townmeeting', text: true, item: 'g:womegutte' }));
  if (n === 1) return gStep(['deeta'], ['juumin'], 'nimotozuite', NIMOTOZUITE, [
    practise(choose({ tag: 'read', item: 'g:nimotozuite', cols: 1, prompt: 'We’ll decide BASED ON the rules: きそくに ＿、はんだんします', opts: [{ jp: 'もとづいて', ok: true }, { jp: 'めぐって' }, { jp: 'くらべて' }], ok: 'Correct. に もとづいて: based on.', no: 'Based on: に もとづいて.' })),
    choose({ tag: 'read', item: 'g:nimotozuite', cols: 1, prompt: 'じじつに もとづいた えいが is…', opts: [{ jp: 'A film based on a true story', ok: true }, { jp: 'A film about the future' }, { jp: 'A cartoon' }], ok: 'Correct.', no: 'じじつ = facts: a true story.' })],
    sayIt({ id: 's_deeta_motozuite', cue: 'Play the city official: say this plan is based on data.', scene: 'datachart', text: true, item: 'g:nimotozuite' }));
  if (n === 2) return kanjiStep(J129, [...J126, ...J127, ...J128], [], [], base);
  return [
    practise(about('r_juumin', 'read', 'What are residents divided over?', 'A new building', ['A new park', 'A festival'])), about('r_juumin', 'read', 'What does the city say the plan is based on?', 'Data', ['Feelings', 'An old map']),
    about('r_juumin', 'hear', 'What makes Kenji sad?', 'Losing the greenery', ['The noise', 'The price']),
    dialogue('The town meeting.', [['Kenji', 'm', 's_kankyou_megutte'], ['Aya', 'f', 's_keiken_motozuite'], ['Kenji', 'm', 's_basho_megutte'], ['Aya', 'f', 's_jijitsu_motozuite']]),
    ...shuffle<Card>([
      recallSound(pick(J129, 1)[0]), recallLetter(pick(J129, 1)[0]), writeKana(pick(J129, 1)[0], 'free'),
      spell('juumin', 'audio'), spell('deeta', 'pic'), spell('tatemono', 'audio'),
      buildLine(pick(WOMEGUTTE, 1)[0], WOMEGUTTE, 'g:womegutte'), meaningOf(pick(NIMOTOZUITE, 1)[0], NIMOTOZUITE, 'g:nimotozuite'), buildLine(pick(NIMOTOZUITE, 1)[0], NIMOTOZUITE, 'g:nimotozuite'),
    ]),
    sayIt({ id: 's_isan_megutte', cue: 'Last one: a friend asks why two brothers stopped talking. Say the siblings fought over their parents’ inheritance.', scene: 'angry', text: true, item: 'g:womegutte' }),
  ];
}
function chapter189(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shikai'], ['deeta'], 'nikawatte', NIKAWATTE, [
    practise(choose({ tag: 'read', item: 'g:nikawatte', cols: 1, prompt: 'I cooked IN PLACE OF my mother: ははに ＿、わたしが ごはんを つくりました', opts: [{ jp: 'かわって', ok: true }, { jp: 'くわえて' }, { jp: 'たいして' }], ok: 'Correct. に かわって: in place of.', no: 'Standing in for someone: に かわって.' })),
    choose({ tag: 'read', item: 'g:nikawatte', cols: 1, prompt: 'ひとに かわって、ロボットが はたらいて います. What is happening?', opts: [{ jp: 'Robots are replacing people', ok: true }, { jp: 'People are fixing robots' }, { jp: 'Robots and people play together' }], ok: 'Correct.', no: 'に かわって: in place of people.' })],
    sayIt({ id: 's_shachou_kawatte', cue: 'The president is stuck in traffic. Tell the guests you’ll give the greeting in place of the president.', scene: 'emcee', text: true, item: 'g:nikawatte' }));
  if (n === 1) return gStep(['kitai'], ['shikai'], 'dakeni', DAKENI, [
    practise(choose({ tag: 'read', item: 'g:dakeni', cols: 1, prompt: 'Because I worked so hard, I’m ALL THE happier: がんばった ＿、うれしいです', opts: [{ jp: 'だけに', ok: true }, { jp: 'だけで' }, { jp: 'ばかりに' }], ok: 'Correct. だけに: all the more because.', no: 'The reason makes it stronger: だけに.' })),
    choose({ tag: 'read', item: 'g:dakeni', cols: 1, prompt: 'たかかった だけに、おいしいです. What does the speaker mean?', opts: [{ jp: 'It’s as good as the price suggests', ok: true }, { jp: 'It was too expensive' }, { jp: 'It’s only expensive' }], ok: 'Correct.', no: 'だけに: as you would expect from it.' })],
    sayIt({ id: 's_kitai_dakeni', cue: 'The concert you waited months for is cancelled. Say because you’d been looking forward to it so much, it’s all the more disappointing.', scene: 'hopeful', text: true, item: 'g:dakeni' }));
  if (n === 2) return kanjiStep(J130, [...J127, ...J128, ...J129], [], [], base);
  return [
    practise(about('r_shikai', 'read', 'What did Mika do at the party?', 'She hosted it', ['She cooked', 'She sang'])), about('r_shikai', 'read', 'Who was she standing in for?', 'The manager', ['The president', 'A friend']),
    about('r_shikai', 'hear', 'How did Mika feel in the end?', 'Happy', ['Angry', 'Bored']),
    dialogue('After the party.', [['Mika', 'f', 's_haha_kawatte'], ['Kenji', 'm', 's_wakai_dakeni'], ['Mika', 'f', 's_sensei_kawatte'], ['Kenji', 'm', 's_takai_dakeni']]),
    ...shuffle<Card>([
      recallSound(pick(J130, 1)[0]), recallLetter(pick([...J129, ...J130], 1)[0]), writeKana(pick(J130, 1)[0], 'free'),
      spell('shikai', 'audio'), spell('kitai', 'pic'), spell('mon', 'audio'),
      buildLine(pick(NIKAWATTE, 1)[0], NIKAWATTE, 'g:nikawatte'), meaningOf(pick(DAKENI, 1)[0], DAKENI, 'g:dakeni'), buildLine(pick(DAKENI, 1)[0], DAKENI, 'g:dakeni'),
    ]),
    sayIt({ id: 's_ganbatta_dakeni', cue: 'Last one: you passed a hard exam after months of study. Say because you worked so hard, you’re all the happier.', scene: 'exam', text: true, item: 'g:dakeni' }),
  ];
}
function chapter190(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kinchou'], ['kitai'], 'amari', AMARI, [
    practise(choose({ tag: 'read', item: 'g:amari', cols: 1, prompt: 'I was SO happy I cried: うれしさの ＿、ないて しまいました', opts: [{ jp: 'あまり', ok: true }, { jp: 'ばかり' }, { jp: 'だけに' }], ok: 'Correct. の あまり: so much that.', no: 'A feeling so strong it caused something: の あまり.' })),
    choose({ tag: 'read', item: 'g:amari', cols: 1, prompt: 'いそぐ あまり、さいふを わすれました. Why did they forget the wallet?', opts: [{ jp: 'They were in too much of a hurry', ok: true }, { jp: 'They didn’t need it' }, { jp: 'It was stolen' }], ok: 'Correct.', no: 'いそぐ あまり: so rushed that.' })],
    sayIt({ id: 's_kinchou_amari', cue: 'Your friend asks how your wedding speech went. Say you were so nervous you couldn’t say a thing.', scene: 'nerves', text: true, item: 'g:amari' }));
  if (n === 1) return gStep(['hitome'], ['kinchou'], 'mokamawazu', MOKAMAWAZU, [
    practise(choose({ tag: 'read', item: 'g:mokamawazu', cols: 1, prompt: 'NEVER MINDING the rain, the children play outside: あめも ＿、こどもたちは そとで あそんで います', opts: [{ jp: 'かまわず', ok: true }, { jp: 'かかわらず' }, { jp: 'あまり' }], ok: 'Correct. も かまわず: not caring about.', no: 'Not minding something: も かまわず.' })),
    choose({ tag: 'read', item: 'g:mokamawazu', cols: 1, prompt: 'かれは よなかも かまわず、でんわして きます. How does the speaker feel?', opts: [{ jp: 'A bit annoyed', ok: true }, { jp: 'Delighted' }, { jp: 'Sleepy but grateful' }], ok: 'Correct. It often sounds critical.', no: 'Calling at midnight without a thought: annoying.' })],
    sayIt({ id: 's_hitome_kamawazu', cue: 'Tell a friend about the bride at the wedding: she cried, not caring who saw.', scene: 'publiccry', text: true, item: 'g:mokamawazu' }));
  if (n === 2) return kanjiStep(J131, [...J128, ...J129, ...J130], [], [], base);
  return [
    practise(about('r_hitome', 'read', 'Where was Aya’s friend crying?', 'At her wedding', ['At work', 'At the station'])), about('r_hitome', 'read', 'Why was she crying?', 'She was so happy', ['She was sad', 'She was hurt']),
    about('r_hitome', 'hear', 'What did Aya do?', 'She cried too', ['She laughed', 'She left']),
    dialogue('At the wedding.', [['Aya', 'f', 's_ureshisa_amari'], ['Kenji', 'm', 's_isogu_amari'], ['Aya', 'f', 's_fuku_kamawazu'], ['Kenji', 'm', 's_ame_kamawazu']]),
    ...shuffle<Card>([
      recallSound(pick(J131, 1)[0]), recallLetter(pick([...J130, ...J131], 1)[0]), writeKana(pick(J131, 1)[0], 'free'),
      spell('kinchou', 'audio'), spell('hitome', 'pic'), spell('shokudou', 'audio'),
      buildLine(pick(AMARI, 1)[0], AMARI, 'g:amari'), meaningOf(pick(MOKAMAWAZU, 1)[0], MOKAMAWAZU, 'g:mokamawazu'), buildLine(pick(MOKAMAWAZU, 1)[0], MOKAMAWAZU, 'g:mokamawazu'),
    ]),
    sayIt({ id: 's_shinpai_amari', cue: 'Last one: your sister finally gets home safe. Tell her you were so worried you couldn’t sleep.', scene: 'home', text: true, item: 'g:amari' }),
  ];
}
function chapter191(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_juumin', 'read', 'Where is the new building?', 'In front of the station', ['By the sea', 'Next to a school'])), q('r_juumin', 'read', 'Do all residents agree?', 'No, they are divided', ['Yes', 'Nobody cares']),
    practise(q('r_shikai', 'read', 'When was the party?', 'Yesterday', ['Last month', 'Tomorrow'])), q('r_shikai', 'read', 'Why was Mika nervous?', 'People expected a lot', ['She was ill', 'She was late']),
    practise(q('r_hitome', 'read', 'Who got married?', 'Aya’s friend', ['Aya', 'Kenji'])), q('r_hitome', 'read', 'Did the bride hide her tears?', 'No, she didn’t care who saw', ['Yes', 'She didn’t cry']),
  ];
  if (n === 1) return [
    practise(q('r_juumin', 'hear', 'What will be lost?', 'Greenery', ['Shops', 'Parking'])), q('r_shikai', 'hear', 'What did everyone do?', 'Laughed', ['Left early', 'Complained']),
    practise(q('r_hitome', 'hear', 'How did the bride feel?', 'So happy she cried', ['Nervous', 'Tired'])), q('r_juumin', 'hear', 'What did the city base the plan on?', 'Data', ['A vote', 'A dream']),
    meaningOf(pick(WOMEGUTTE, 1)[0], WOMEGUTTE, 'g:womegutte'), meaningOf(pick(NIKAWATTE, 1)[0], NIKAWATTE, 'g:nikawatte'), meaningOf(pick(AMARI, 1)[0], AMARI, 'g:amari'), meaningOf(pick(MOKAMAWAZU, 1)[0], MOKAMAWAZU, 'g:mokamawazu'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Kenji', 'm', 's_deeta_motozuite'], ['Mika', 'f', 's_kitai_dakeni'], ['Aya', 'f', 's_hitome_kamawazu'], ['Kenji', 'm', 's_robotto_kawatte']]),
    practise(buildLine('s_kisoku_motozuite', NIMOTOZUITE, 'g:nimotozuite')), buildLine('s_haha_kawatte', NIKAWATTE, 'g:nikawatte'), buildLine('s_ureshisa_amari', AMARI, 'g:amari'),
    sayIt({ id: 's_kankyou_megutte', cue: 'On a radio show, say the debate over environmental problems goes on.', scene: 'talk', text: true, item: 'g:womegutte' }),
    sayIt({ id: 's_keiken_motozuite', cue: 'An interviewer asks about your novel. Say you wrote it based on your own experience.', scene: 'study', text: true, item: 'g:nimotozuite' }),
    sayIt({ id: 's_wakai_dakeni', cue: 'Watching kids run around for hours, say: being young, they’re full of energy.', scene: 'family', text: true, item: 'g:dakeni' }),
    sayIt({ id: 's_yonaka_kamawazu', cue: 'Complain about a friend: he calls you even in the middle of the night, without a thought.', scene: 'phone', text: true, item: 'g:mokamawazu' }),
  ];
  const J = [...J129, ...J130, ...J131];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W46, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WOMEGUTTE, 1)[0], WOMEGUTTE, 'g:womegutte'), meaningOf(pick(NIMOTOZUITE, 1)[0], NIMOTOZUITE, 'g:nimotozuite'), buildLine(pick(NIKAWATTE, 1)[0], NIKAWATTE, 'g:nikawatte'), meaningOf(pick(DAKENI, 1)[0], DAKENI, 'g:dakeni'),
      buildLine(pick(AMARI, 1)[0], AMARI, 'g:amari'), meaningOf(pick(MOKAMAWAZU, 1)[0], MOKAMAWAZU, 'g:mokamawazu'),
    ]),
    sayIt({ id: 's_fuku_kamawazu', cue: 'Last one: describe your friend meeting her old dog. Not caring that her clothes got dirty, she hugged the dog.', scene: 'friends', text: true, item: 'g:mokamawazu' }),
  ];
}

const WOKOMETE = ['s_kokoro_komete', 's_kansha_komete', 's_ai_komete', 's_negai_komete'], KOSHITA = ['s_hayaku_koshita', 's_kenkou_koshita', 's_yasui_koshita', 's_junbi_koshita'];
const NAIKOTONIWA = ['s_yatte_naikotoniwa', 's_atte_naikotoniwa', 's_shikin_naikotoniwa', 's_tabete_naikotoniwa'], TOMOKAKU = ['s_fuiki_tomokaku', 's_dezain_tomokaku', 's_kekka_tomokaku', 's_hoka_tomokaku'];
const TOWAZU = ['s_nenrei_towazu', 's_kisetsu_towazu', 's_danjo_towazu', 's_hiruyoru_towazu'], HOKANARANAI = ['s_doryoku_hokanaranai', 's_ai_hokanaranai', 's_minasan_hokanaranai', 's_kowai_hokanaranai'];
const J132 = [...'牛産民'], J133 = [...'達両実'], J134 = [...'葉果選'], W47 = ['bokujou', 'gyuunyuu', 'kaiten', 'shikin', 'nenrei', 'shimin'];
function chapter192(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['bokujou'], ['hitome'], 'wokomete', WOKOMETE, [
    practise(choose({ tag: 'read', item: 'g:wokomete', cols: 1, prompt: 'I baked a cake WITH love: あいを ＿、ケーキを やきました', opts: [{ jp: 'こめて', ok: true }, { jp: 'めぐって' }, { jp: 'とわず' }], ok: 'Correct. を こめて: with feeling put in.', no: 'Putting a feeling in: を こめて.' })),
    choose({ tag: 'read', item: 'g:wokomete', cols: 1, prompt: 'Which word goes best before を こめて?', opts: [{ jp: 'かんしゃ', ok: true }, { jp: 'でんしゃ' }, { jp: 'てがみ' }], ok: 'Correct. A feeling: かんしゃ.', no: 'を こめて takes a feeling: かんしゃ, あい, こころ.' })],
    sayIt({ id: 's_kokoro_komete', cue: 'A friend asks about the letter you sent your grandmother. Say you wrote it with all your heart.', scene: 'dairyfarm', text: true, item: 'g:wokomete' }));
  if (n === 1) return gStep(['gyuunyuu'], ['bokujou'], 'nikoshitakotowanai', KOSHITA, [
    practise(choose({ tag: 'read', item: 'g:nikoshitakotowanai', cols: 1, prompt: 'The earlier you prepare, THE BETTER: じゅんびは はやいに ＿ ことは ありません', opts: [{ jp: 'こした', ok: true }, { jp: 'かぎった' }, { jp: 'ちがいない' }], ok: 'Correct. に こした ことは ない: it’s best.', no: 'Nothing beats it: に こした ことは ない.' })),
    choose({ tag: 'read', item: 'g:nikoshitakotowanai', cols: 1, prompt: 'やすいに こした ことは ありませんが、しつも だいじです. What does the speaker think?', opts: [{ jp: 'Cheap is good, but quality matters too', ok: true }, { jp: 'Cheap things are bad' }, { jp: 'Only price matters' }], ok: 'Correct.', no: 'Cheap is best, but… quality matters too.' })],
    sayIt({ id: 's_kenkou_koshita', cue: 'Play the farmer: pour a glass of milk and say nothing beats good health.', scene: 'milkbottle', text: true, item: 'g:nikoshitakotowanai' }));
  if (n === 2) return kanjiStep(J132, [...J129, ...J130, ...J131], [], [], base);
  return [
    practise(about('r_bokujou', 'read', 'Where was the farm?', 'Hokkaido', ['Kyoto', 'Okinawa'])), about('r_bokujou', 'read', 'How do the farmers raise their cows?', 'With all their heart', ['Quickly', 'With machines only']),
    about('r_bokujou', 'hear', 'What did the farmer say beats everything?', 'Good health', ['Money', 'Big cows']),
    dialogue('On the farm.', [['Kenji', 'm', 's_hayaku_koshita'], ['Aya', 'f', 's_kansha_komete'], ['Kenji', 'm', 's_junbi_koshita'], ['Aya', 'f', 's_negai_komete']]),
    ...shuffle<Card>([
      recallSound(pick(J132, 1)[0]), recallLetter(pick(J132, 1)[0]), writeKana(pick(J132, 1)[0], 'free'),
      spell('bokujou', 'audio'), spell('gyuunyuu', 'pic'), spell('shimin', 'audio'),
      buildLine(pick(WOKOMETE, 1)[0], WOKOMETE, 'g:wokomete'), meaningOf(pick(KOSHITA, 1)[0], KOSHITA, 'g:nikoshitakotowanai'), buildLine(pick(KOSHITA, 1)[0], KOSHITA, 'g:nikoshitakotowanai'),
    ]),
    sayIt({ id: 's_ai_komete', cue: 'Last one: it’s your partner’s birthday. Say you baked a cake with love.', scene: 'home', text: true, item: 'g:wokomete' }),
  ];
}
function chapter193(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kaiten'], ['gyuunyuu'], 'naikotoniwa', NAIKOTONIWA, [
    practise(choose({ tag: 'read', item: 'g:naikotoniwa', cols: 1, prompt: 'You can’t tell if it’s good UNTIL you taste it: たべて みない ＿、おいしいか どうか わかりません', opts: [{ jp: 'ことには', ok: true }, { jp: 'ことなく' }, { jp: 'ことか' }], ok: 'Correct. ない ことには: unless.', no: 'Nothing happens without this first: ない ことには.' })),
    choose({ tag: 'read', item: 'g:naikotoniwa', cols: 1, prompt: 'Which ending fits: あって みない ことには、…', opts: [{ jp: 'わかりません', ok: true }, { jp: 'わかります' }, { jp: 'あいました' }], ok: 'Correct. The ending is negative.', no: 'ない ことには needs a negative ending.' })],
    sayIt({ id: 's_yatte_naikotoniwa', cue: 'Your friend asks if her café will succeed. Say you won’t know unless you try.', scene: 'cafeopen', text: true, item: 'g:naikotoniwa' }));
  if (n === 1) return gStep(['shikin'], ['kaiten'], 'hatomokaku', TOMOKAKU, [
    practise(choose({ tag: 'read', item: 'g:hatomokaku', cols: 1, prompt: 'The colour ASIDE, the design is lovely: いろは ＿、デザインが すてきです', opts: [{ jp: 'ともかく', ok: true }, { jp: 'もちろん' }, { jp: 'とわず' }], ok: 'Correct. は ともかく: aside from.', no: 'Putting a point aside: は ともかく.' })),
    choose({ tag: 'read', item: 'g:hatomokaku', cols: 1, prompt: 'けっかは ともかく、さいごまで がんばりました. What matters to the speaker?', opts: [{ jp: 'Giving it everything', ok: true }, { jp: 'Winning' }, { jp: 'Finishing early' }], ok: 'Correct.', no: 'The result is set aside: the effort matters.' })],
    sayIt({ id: 's_fuiki_tomokaku', cue: 'Your friend asks what you think of the new café. Say price aside, the shop has a nice atmosphere.', scene: 'funds', text: true, item: 'g:hatomokaku' }));
  if (n === 2) return kanjiStep(J133, [...J130, ...J131, ...J132], [], [], base);
  return [
    practise(about('r_kaiten', 'read', 'What did Mika’s friend open?', 'A café', ['A bakery', 'A bookshop'])), about('r_kaiten', 'read', 'How long did she save?', 'Three years', ['One year', 'Ten years']),
    about('r_kaiten', 'hear', 'What is the best thing about the café?', 'The atmosphere', ['The prices', 'The size']),
    dialogue('Opening day.', [['Mika', 'f', 's_tabete_naikotoniwa'], ['Kenji', 'm', 's_hoka_tomokaku'], ['Mika', 'f', 's_atte_naikotoniwa'], ['Kenji', 'm', 's_dezain_tomokaku']]),
    ...shuffle<Card>([
      recallSound(pick(J133, 1)[0]), recallLetter(pick([...J132, ...J133], 1)[0]), writeKana(pick(J133, 1)[0], 'free'),
      spell('kaiten', 'audio'), spell('shikin', 'pic'), spell('ryoushin', 'audio'),
      buildLine(pick(NAIKOTONIWA, 1)[0], NAIKOTONIWA, 'g:naikotoniwa'), meaningOf(pick(TOMOKAKU, 1)[0], TOMOKAKU, 'g:hatomokaku'), buildLine(pick(TOMOKAKU, 1)[0], TOMOKAKU, 'g:hatomokaku'),
    ]),
    sayIt({ id: 's_shikin_naikotoniwa', cue: 'Last one: someone asks why your friend waited so long to open a shop. Say without funds, you can’t open a shop.', scene: 'funds', text: true, item: 'g:naikotoniwa' }),
  ];
}
function chapter194(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nenrei'], ['shikin'], 'wotowazu', TOWAZU, [
    practise(choose({ tag: 'read', item: 'g:wotowazu', cols: 1, prompt: 'This dish is popular in EVERY season: きせつを ＿、にんきが あります', opts: [{ jp: 'とわず', ok: true }, { jp: 'こめて' }, { jp: 'めぐって' }], ok: 'Correct. を とわず: regardless of.', no: 'It doesn’t matter which: を とわず.' })),
    choose({ tag: 'read', item: 'g:wotowazu', cols: 1, prompt: 'だんじょを とわず means…', opts: [{ jp: 'Men and women alike', ok: true }, { jp: 'Only men' }, { jp: 'Only women' }], ok: 'Correct.', no: 'だんじょ = men and women; を とわず = regardless.' })],
    sayIt({ id: 's_nenrei_towazu', cue: 'Read Aya’s class poster aloud: anyone can join, whatever their age.', scene: 'allages', text: true, item: 'g:wotowazu' }));
  if (n === 1) return gStep(['shimin'], ['nenrei'], 'nihokanaranai', HOKANARANAI, [
    practise(choose({ tag: 'read', item: 'g:nihokanaranai', cols: 1, prompt: 'This success is ENTIRELY thanks to you all: この せいこうは みなさんの おかげに ＿', opts: [{ jp: 'ほかなりません', ok: true }, { jp: 'すぎません' }, { jp: 'かぎりません' }], ok: 'Correct. に ほかならない: nothing but.', no: 'Only this: に ほかならない.' })),
    choose({ tag: 'read', item: 'g:nihokanaranai', cols: 1, prompt: 'Where would you most likely hear に ほかなりません?', opts: [{ jp: 'In a speech', ok: true }, { jp: 'Chatting with a child' }, { jp: 'Ordering coffee' }], ok: 'Correct. It is firm and formal.', no: 'It is formal: speeches and writing.' })],
    sayIt({ id: 's_doryoku_hokanaranai', cue: 'Give Aya’s end-of-term speech: success is nothing but the result of effort.', scene: 'citizens', text: true, item: 'g:nihokanaranai' }));
  if (n === 2) return kanjiStep(J134, [...J131, ...J132, ...J133], [], [], base);
  return [
    practise(about('r_shimin', 'read', 'What does Aya volunteer at?', 'A Japanese class', ['A hospital', 'A farm'])), about('r_shimin', 'read', 'Who can join?', 'Anyone, any age', ['Only children', 'Only students']),
    about('r_shimin', 'hear', 'Why did everyone improve?', 'Their own effort', ['A new textbook', 'Luck']),
    dialogue('At the class.', [['Aya', 'f', 's_kisetsu_towazu'], ['Kenji', 'm', 's_ai_hokanaranai'], ['Aya', 'f', 's_danjo_towazu'], ['Kenji', 'm', 's_kowai_hokanaranai']]),
    ...shuffle<Card>([
      recallSound(pick(J134, 1)[0]), recallLetter(pick([...J133, ...J134], 1)[0]), writeKana(pick(J134, 1)[0], 'free'),
      spell('nenrei', 'audio'), spell('shimin', 'pic'), spell('kotoba', 'audio'),
      buildLine(pick(TOWAZU, 1)[0], TOWAZU, 'g:wotowazu'), meaningOf(pick(HOKANARANAI, 1)[0], HOKANARANAI, 'g:nihokanaranai'), buildLine(pick(HOKANARANAI, 1)[0], HOKANARANAI, 'g:nihokanaranai'),
    ]),
    sayIt({ id: 's_minasan_hokanaranai', cue: 'Last one: you win an award for your team. Say this success is entirely thanks to all of you.', scene: 'office', text: true, item: 'g:nihokanaranai' }),
  ];
}
function chapter195(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_bokujou', 'read', 'Who did Kenji meet?', 'Farmers', ['Fishermen', 'Teachers'])), q('r_bokujou', 'read', 'What does the farm raise?', 'Cows', ['Sheep', 'Chickens']),
    practise(q('r_kaiten', 'read', 'Why did Mika’s friend save money?', 'To open a café', ['To travel', 'To study'])), q('r_kaiten', 'read', 'What does Mika put aside?', 'The prices', ['The coffee', 'The staff']),
    practise(q('r_shimin', 'read', 'Where is Aya’s class?', 'In her town', ['Online', 'Abroad'])), q('r_shimin', 'read', 'Does age matter for joining?', 'No', ['Yes', 'Only for children']),
  ];
  if (n === 1) return [
    practise(q('r_bokujou', 'hear', 'Where did Kenji go?', 'A farm in Hokkaido', ['A zoo', 'A market'])), q('r_kaiten', 'hear', 'Can you open a shop without funds?', 'No', ['Yes', 'Sometimes']),
    practise(q('r_shimin', 'hear', 'What is the students’ progress the result of?', 'Effort', ['Talent', 'Money'])), q('r_bokujou', 'hear', 'Who should stay healthy, says the farmer?', 'Cows and people', ['Only cows', 'Only children']),
    meaningOf(pick(WOKOMETE, 1)[0], WOKOMETE, 'g:wokomete'), meaningOf(pick(NAIKOTONIWA, 1)[0], NAIKOTONIWA, 'g:naikotoniwa'), meaningOf(pick(TOWAZU, 1)[0], TOWAZU, 'g:wotowazu'), meaningOf(pick(HOKANARANAI, 1)[0], HOKANARANAI, 'g:nihokanaranai'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Kenji', 'm', 's_kenkou_koshita'], ['Mika', 'f', 's_yatte_naikotoniwa'], ['Aya', 'f', 's_nenrei_towazu'], ['Kenji', 'm', 's_kekka_tomokaku']]),
    practise(buildLine('s_kansha_komete', WOKOMETE, 'g:wokomete')), buildLine('s_yasui_koshita', KOSHITA, 'g:nikoshitakotowanai'), buildLine('s_hiruyoru_towazu', TOWAZU, 'g:wotowazu'),
    sayIt({ id: 's_negai_komete', cue: 'Describe a school concert: the children sang with a wish for peace.', scene: 'school', text: true, item: 'g:wokomete' }),
    sayIt({ id: 's_tabete_naikotoniwa', cue: 'Your friend asks if the new ramen shop is good. Say you can’t tell until you taste it.', scene: 'friends', text: true, item: 'g:naikotoniwa' }),
    sayIt({ id: 's_kekka_tomokaku', cue: 'You lost the race but feel proud. Say whatever the result, you gave it your all to the end.', scene: 'marathon', text: true, item: 'g:hatomokaku' }),
    sayIt({ id: 's_ai_hokanaranai', cue: 'Explain to a child why their teacher is strict: it’s nothing other than love.', scene: 'school', text: true, item: 'g:nihokanaranai' }),
  ];
  const J = [...J132, ...J133, ...J134];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W47, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WOKOMETE, 1)[0], WOKOMETE, 'g:wokomete'), meaningOf(pick(KOSHITA, 1)[0], KOSHITA, 'g:nikoshitakotowanai'), buildLine(pick(NAIKOTONIWA, 1)[0], NAIKOTONIWA, 'g:naikotoniwa'), meaningOf(pick(TOMOKAKU, 1)[0], TOMOKAKU, 'g:hatomokaku'),
      buildLine(pick(TOWAZU, 1)[0], TOWAZU, 'g:wotowazu'), meaningOf(pick(HOKANARANAI, 1)[0], HOKANARANAI, 'g:nihokanaranai'),
    ]),
    sayIt({ id: 's_hiruyoru_towazu', cue: 'Last one: describe a doctor friend who never rests. Say he works day and night.', scene: 'busy', text: true, item: 'g:wotowazu' }),
  ];
}

const NITSUKE = ['s_shashin_tsuke', 's_ame_tsuke', 's_kiku_tsuke', 's_nanigoto_tsuke'], KOTODASHI = ['s_hareta_kotodashi', 's_osoi_kotodashi', 's_minna_kotodashi', 's_kyuuryou_kotodashi'];
const ATATTE = ['s_shuunin_atatte', 's_ryuugaku_atatte', 's_kaishi_atatte', 's_kekkon_atatte'], KAGITTE = ['s_isogashii_kagitte', 's_kasa_kagitte', 's_kare_kagitte', 's_kyou_kagitte'];
const SAEBA = ['s_tenki_saeba', 's_jikan_saeba', 's_kusuri_saeba', 's_renshuu_saeba'], TOIUMONO = ['s_tomodachi_toiumono', 's_jinsei_toiumono', 's_muri_toiumono', 's_oya_toiumono'];
const J135 = [...'彼遊泳'], J136 = [...'席階段'], J137 = [...'晴雪降'], W48 = ['arubamu', 'osanai', 'shinjin', 'buka', 'gerende', 'fubuki'];
function chapter196(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['arubamu'], ['shimin'], 'nitsuke', NITSUKE, [
    practise(choose({ tag: 'read', item: 'g:nitsuke', cols: 1, prompt: 'WHENEVER it rains, I remember that day: あめが ふるに ＿、あの ひの ことを おもいだします', opts: [{ jp: 'つけ', ok: true }, { jp: 'つれ' }, { jp: 'かけ' }], ok: 'Correct. に つけ: whenever.', no: 'Each time, a feeling returns: に つけ.' })),
    choose({ tag: 'read', item: 'g:nitsuke', cols: 1, prompt: 'ははは なにごとに つけ、しんぱいしすぎます. What is Mum like?', opts: [{ jp: 'She worries about everything', ok: true }, { jp: 'She never worries' }, { jp: 'She worries only about money' }], ok: 'Correct.', no: 'なにごとに つけ: about everything.' })],
    sayIt({ id: 's_shashin_tsuke', cue: 'Show a friend an old photo. Say whenever you look at this photo, you remember your childhood.', scene: 'oldalbum', text: true, item: 'g:nitsuke' }));
  if (n === 1) return gStep(['osanai'], ['arubamu'], 'kotodashi', KOTODASHI, [
    practise(choose({ tag: 'read', item: 'g:kotodashi', cols: 1, prompt: 'NOW THAT everyone’s here, let’s begin: みんな そろった ＿、はじめましょう', opts: [{ jp: 'ことだし', ok: true }, { jp: 'ことか' }, { jp: 'ことなく' }], ok: 'Correct. ことだし: since, so let’s.', no: 'A soft reason for a suggestion: ことだし.' })),
    choose({ tag: 'read', item: 'g:kotodashi', cols: 1, prompt: 'Which ending fits: もう おそい ことだし、…', opts: [{ jp: 'そろそろ かえります', ok: true }, { jp: 'きのう かえりました' }, { jp: 'かえりませんでした' }], ok: 'Correct.', no: 'ことだし leads to a plan or suggestion.' })],
    sayIt({ id: 's_hareta_kotodashi', cue: 'The rain has stopped. Suggest to your mother: since it’s cleared up, let’s go for a walk.', scene: 'littlekid', text: true, item: 'g:kotodashi' }));
  if (n === 2) return kanjiStep(J135, [...J132, ...J133, ...J134], [], [], base);
  return [
    practise(about('r_arubamu', 'read', 'Who did Mika look at the album with?', 'Her mother', ['Her brother', 'Kenji'])), about('r_arubamu', 'read', 'What do the photos remind her of?', 'Being little', ['Her wedding', 'Her first job']),
    about('r_arubamu', 'hear', 'Where did they go?', 'The park she played in', ['A café', 'The sea']),
    dialogue('The album.', [['Mika', 'f', 's_ame_tsuke'], ['Kenji', 'm', 's_osoi_kotodashi'], ['Mika', 'f', 's_kiku_tsuke'], ['Kenji', 'm', 's_minna_kotodashi']]),
    ...shuffle<Card>([
      recallSound(pick(J135, 1)[0]), recallLetter(pick(J135, 1)[0]), writeKana(pick(J135, 1)[0], 'free'),
      spell('arubamu', 'audio'), spell('osanai', 'pic'), spell('oyogu', 'audio'),
      buildLine(pick(NITSUKE, 1)[0], NITSUKE, 'g:nitsuke'), meaningOf(pick(KOTODASHI, 1)[0], KOTODASHI, 'g:kotodashi'), buildLine(pick(KOTODASHI, 1)[0], KOTODASHI, 'g:kotodashi'),
    ]),
    sayIt({ id: 's_kyuuryou_kotodashi', cue: 'Last one: it’s payday. Suggest to a friend: payday’s come, so let’s go and eat something nice.', scene: 'friends', text: true, item: 'g:kotodashi' }),
  ];
}
function chapter197(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shinjin'], ['osanai'], 'niatatte', ATATTE, [
    practise(choose({ tag: 'read', item: 'g:niatatte', cols: 1, prompt: 'To study abroad, you need a visa: りゅうがくするに ＿、ビザが ひつようです', opts: [{ jp: 'あたって', ok: true }, { jp: 'かぎって' }, { jp: 'つけ' }], ok: 'Correct. に あたって: on the occasion of.', no: 'An important start: に あたって.' })),
    choose({ tag: 'read', item: 'g:niatatte', cols: 1, prompt: 'Where would you hear に あたって?', opts: [{ jp: 'In a formal speech or notice', ok: true }, { jp: 'Joking with a friend' }, { jp: 'Talking to a baby' }], ok: 'Correct.', no: 'に あたって is formal.' })],
    sayIt({ id: 's_shuunin_atatte', cue: 'You are the new manager. Open your speech: as you start your new job, let me say a few words.', scene: 'rookie', text: true, item: 'g:niatatte' }));
  if (n === 1) return gStep(['buka'], ['shinjin'], 'nikagitte', KAGITTE, [
    practise(choose({ tag: 'read', item: 'g:nikagitte', cols: 1, prompt: 'It always rains on the VERY day I forget my umbrella: かさを わすれた ひに ＿、あめが ふります', opts: [{ jp: 'かぎって', ok: true }, { jp: 'あたって' }, { jp: 'くらべて' }], ok: 'Correct. に かぎって: just when.', no: 'Bad luck at the worst moment: に かぎって.' })),
    choose({ tag: 'read', item: 'g:nikagitte', cols: 1, prompt: 'かれに かぎって、うそを つく はずが ありません. What does the speaker think?', opts: [{ jp: 'He would never lie', ok: true }, { jp: 'He often lies' }, { jp: 'Only he lies' }], ok: 'Correct.', no: 'About a person: he of all people would not.' })],
    sayIt({ id: 's_isogashii_kagitte', cue: 'Complain to a colleague: the phone always rings just when you’re busy.', scene: 'mystaff', text: true, item: 'g:nikagitte' }));
  if (n === 2) return kanjiStep(J136, [...J133, ...J134, ...J135], [], [], base);
  return [
    practise(about('r_shinjin', 'read', 'What happened to Kenji today?', 'He became a manager', ['He quit', 'He moved house'])), about('r_shinjin', 'read', 'Who did he speak to?', 'His team', ['His parents', 'Customers']),
    about('r_shinjin', 'hear', 'What went wrong?', 'The train was late', ['He got lost', 'He forgot his speech']),
    dialogue('The first day.', [['Kenji', 'm', 's_kaishi_atatte'], ['Aya', 'f', 's_kasa_kagitte'], ['Kenji', 'm', 's_kyou_kagitte'], ['Aya', 'f', 's_kekkon_atatte']]),
    ...shuffle<Card>([
      recallSound(pick(J136, 1)[0]), recallLetter(pick([...J135, ...J136], 1)[0]), writeKana(pick(J136, 1)[0], 'free'),
      spell('shinjin', 'audio'), spell('buka', 'pic'), spell('kaidan', 'audio'),
      buildLine(pick(ATATTE, 1)[0], ATATTE, 'g:niatatte'), meaningOf(pick(KAGITTE, 1)[0], KAGITTE, 'g:nikagitte'), buildLine(pick(KAGITTE, 1)[0], KAGITTE, 'g:nikagitte'),
    ]),
    sayIt({ id: 's_kare_kagitte', cue: 'Last one: someone says your best friend lied. Say he of all people would never lie.', scene: 'talk', text: true, item: 'g:nikagitte' }),
  ];
}
function chapter198(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['gerende'], ['buka'], 'saeba', SAEBA, [
    practise(choose({ tag: 'read', item: 'g:saeba', cols: 1, prompt: 'AS LONG AS you practise, anyone can do it: れんしゅう＿ すれば、だれでも できます', opts: [{ jp: 'さえ', ok: true }, { jp: 'しか' }, { jp: 'だけで' }], ok: 'Correct. さえ … ば: as long as.', no: 'One condition is enough: さえ … ば.' })),
    choose({ tag: 'read', item: 'g:saeba', cols: 1, prompt: 'じかんさえ あれば、もっと りょこうしたいです. What is missing?', opts: [{ jp: 'Time', ok: true }, { jp: 'Money' }, { jp: 'A friend' }], ok: 'Correct.', no: 'じかんさえ あれば: if only there were time.' })],
    sayIt({ id: 's_tenki_saeba', cue: 'Your friends ask about tomorrow’s ski plans. Say as long as the weather is good, you can ski tomorrow.', scene: 'skislope', text: true, item: 'g:saeba' }));
  if (n === 1) return gStep(['fubuki'], ['gerende'], 'toiumonoda', TOIUMONO, [
    practise(choose({ tag: 'read', item: 'g:toiumonoda', cols: 1, prompt: 'Worrying about your children is WHAT PARENTS DO: こどもを しんぱいするのが おやと ＿', opts: [{ jp: 'いう ものです', ok: true }, { jp: 'いう ことです' }, { jp: 'いった ものです' }], ok: 'Correct. と いう ものだ: that’s what it is.', no: 'What something truly is: と いう ものだ.' })),
    choose({ tag: 'read', item: 'g:toiumonoda', cols: 1, prompt: 'うまく いかない ことも ある、それが じんせいと いう ものです. What is the speaker saying?', opts: [{ jp: 'That’s just life', ok: true }, { jp: 'Life is easy' }, { jp: 'Life is unfair to me' }], ok: 'Correct.', no: 'と いう ものだ: that’s how it is.' })],
    sayIt({ id: 's_tomodachi_toiumono', cue: 'Your friend thanks you for helping them move. Say helping in hard times is what friends are for.', scene: 'blizzard', text: true, item: 'g:toiumonoda' }));
  if (n === 2) return kanjiStep(J137, [...J134, ...J135, ...J136], [], [], base);
  return [
    practise(about('r_gerende', 'read', 'Where did Aya go?', 'Skiing', ['Swimming', 'Hiking'])), about('r_gerende', 'read', 'What was the weather yesterday?', 'A snowstorm', ['Sunny', 'Rain']),
    about('r_gerende', 'hear', 'What does Aya say about mountain weather?', 'It changes easily', ['It is always sunny', 'It never snows']),
    dialogue('On the slopes.', [['Aya', 'f', 's_jikan_saeba'], ['Kenji', 'm', 's_muri_toiumono'], ['Aya', 'f', 's_renshuu_saeba'], ['Kenji', 'm', 's_oya_toiumono']]),
    ...shuffle<Card>([
      recallSound(pick(J137, 1)[0]), recallLetter(pick([...J136, ...J137], 1)[0]), writeKana(pick(J137, 1)[0], 'free'),
      spell('gerende', 'audio'), spell('fubuki', 'pic'), spell('furu', 'audio'),
      buildLine(pick(SAEBA, 1)[0], SAEBA, 'g:saeba'), meaningOf(pick(TOIUMONO, 1)[0], TOIUMONO, 'g:toiumonoda'), buildLine(pick(TOIUMONO, 1)[0], TOIUMONO, 'g:toiumonoda'),
    ]),
    sayIt({ id: 's_kusuri_saeba', cue: 'Last one: play the doctor. Say as long as they take this medicine, they’ll soon be better.', scene: 'phone', text: true, item: 'g:saeba' }),
  ];
}
function chapter199(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_arubamu', 'read', 'What did Mika look at?', 'An old album', ['A film', 'A map'])), q('r_arubamu', 'read', 'Why could they go out?', 'The rain had stopped', ['It was Sunday', 'The shops opened']),
    practise(q('r_shinjin', 'read', 'What is Kenji now?', 'A manager', ['A newcomer', 'A teacher'])), q('r_shinjin', 'read', 'When was the train late?', 'On his important day', ['Every day', 'Last week']),
    practise(q('r_gerende', 'read', 'Who did Aya ski with?', 'Friends', ['Her family', 'Alone'])), q('r_gerende', 'read', 'When is the slope at its best?', 'When the weather is good', ['At night', 'In a storm']),
  ];
  if (n === 1) return [
    practise(q('r_arubamu', 'hear', 'What do the photos make Mika remember?', 'Her childhood', ['Her trip', 'Her school exams'])), q('r_shinjin', 'hear', 'What did Kenji do first?', 'Greeted his team', ['Had coffee', 'Went home']),
    practise(q('r_gerende', 'hear', 'What does Aya call changeable weather?', 'Nature', ['Bad luck', 'A mistake'])), q('r_arubamu', 'hear', 'Where did they go together?', 'An old park', ['A museum', 'A station']),
    meaningOf(pick(NITSUKE, 1)[0], NITSUKE, 'g:nitsuke'), meaningOf(pick(ATATTE, 1)[0], ATATTE, 'g:niatatte'), meaningOf(pick(SAEBA, 1)[0], SAEBA, 'g:saeba'), meaningOf(pick(TOIUMONO, 1)[0], TOIUMONO, 'g:toiumonoda'),
  ];
  if (n === 2) return [
    dialogue('Chapter 200 catch-up.', [['Mika', 'f', 's_nanigoto_tsuke'], ['Kenji', 'm', 's_ryuugaku_atatte'], ['Aya', 'f', 's_tenki_saeba'], ['Kenji', 'm', 's_jinsei_toiumono']]),
    practise(buildLine('s_osoi_kotodashi', KOTODASHI, 'g:kotodashi')), buildLine('s_kasa_kagitte', KAGITTE, 'g:nikagitte'), buildLine('s_jikan_saeba', SAEBA, 'g:saeba'),
    sayIt({ id: 's_ame_tsuke', cue: 'Tell a friend about a sad memory: whenever it rains, you remember that day.', scene: 'rain', text: true, item: 'g:nitsuke' }),
    sayIt({ id: 's_kekkon_atatte', cue: 'A friend asks how you prepared for your wedding. Say before getting married, the two of you talked it through.', scene: 'wedding', text: true, item: 'g:niatatte' }),
    sayIt({ id: 's_renshuu_saeba', cue: 'A beginner says they’ll never ski. Say as long as you practise, anyone can do it.', scene: 'ski', text: true, item: 'g:saeba' }),
    sayIt({ id: 's_muri_toiumono', cue: 'A student wants to learn 100 kanji tonight. Say learning it all in a day is simply impossible.', scene: 'study', text: true, item: 'g:toiumonoda' }),
  ];
  const J = [...J135, ...J136, ...J137];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W48, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NITSUKE, 1)[0], NITSUKE, 'g:nitsuke'), meaningOf(pick(KOTODASHI, 1)[0], KOTODASHI, 'g:kotodashi'), buildLine(pick(ATATTE, 1)[0], ATATTE, 'g:niatatte'), meaningOf(pick(KAGITTE, 1)[0], KAGITTE, 'g:nikagitte'),
      buildLine(pick(SAEBA, 1)[0], SAEBA, 'g:saeba'), meaningOf(pick(TOIUMONO, 1)[0], TOIUMONO, 'g:toiumonoda'),
    ]),
    sayIt({ id: 's_oya_toiumono', cue: 'Last one: your mother calls to check you’ve eaten. Say worrying about your children is what parents do.', scene: 'mother', text: true, item: 'g:toiumonoda' }),
  ];
}

const KATOOMOU = ['s_furidashita_katoomou', 's_kaetta_katoomou', 's_neta_katoomou', 's_naita_katoomou'], KARADENAITO = ['s_owatte_karadenaito', 's_mite_karadenaito', 's_harau_karadenaito', 's_soudan_karadenaito'];
const NUKU = ['s_hashirinuku', 's_yarinuku', 's_kangaenuku', 's_tatakainuku'], YOUNIMO = ['s_ugokou_younimo', 's_neyou_younimo', 's_renraku_younimo', 's_kaeru_younimo'];
const GATAI = ['s_shinji_gatai', 's_wasure_gatai', 's_yurushi_gatai', 's_rikai_gatai'], KANENAI = ['s_kaze_kanenai', 's_jiko_kanenai', 's_okure_kanenai', 's_wasure_kanenai'];
const J138 = [...'込寄越'], J139 = [...'優美恥'], J140 = [...'泊荷置'], W49 = ['danbooru', 'hikkoshi', 'kossetsu', 'rihabiri', 'kekkou', 'kyanseru'];
function chapter200(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['danbooru'], ['fubuki'], 'katoomou', KATOOMOU, [
    practise(choose({ tag: 'read', item: 'g:katoomou', cols: 1, prompt: 'The moment he lay down, he was snoring: かれは ねた＿、もう いびきを かいて いました', opts: [{ jp: 'かと おもうと', ok: true }, { jp: 'ことだし' }, { jp: 'ように' }], ok: 'Correct. かと おもうと: no sooner … than.', no: 'One thing, then straight away another: かと おもうと.' })),
    choose({ tag: 'read', item: 'g:katoomou', cols: 1, prompt: 'Can you use かと おもうと about your own actions?', opts: [{ jp: 'No, only what you saw', ok: true }, { jp: 'Yes, always' }], ok: 'Correct.', no: 'It describes what you saw others do.' })],
    sayIt({ id: 's_furidashita_katoomou', cue: 'Describe the weather on moving day: no sooner had it cleared up than it started raining again.', scene: 'boxes', text: true, item: 'g:katoomou' }));
  if (n === 1) return gStep(['hikkoshi'], ['danbooru'], 'tekaradenaito', KARADENAITO, [
    practise(choose({ tag: 'read', item: 'g:tekaradenaito', cols: 1, prompt: 'You don’t get the key UNTIL you’ve paid: おかねを はらって＿ ないと、かぎは もらえません', opts: [{ jp: 'からで', ok: true }, { jp: 'までに' }, { jp: 'ばかり' }], ok: 'Correct. てからで ないと: not until.', no: 'Something must come first: てからで ないと.' })),
    choose({ tag: 'read', item: 'g:tekaradenaito', cols: 1, prompt: 'Which ending fits: つまに そうだんしてからで ないと、…', opts: [{ jp: 'へんじできません', ok: true }, { jp: 'へんじしました' }, { jp: 'へんじしたいです' }], ok: 'Correct. The ending is negative.', no: 'てからで ないと needs can’t: できません.' })],
    sayIt({ id: 's_mite_karadenaito', cue: 'An estate agent pushes you to sign. Say you can’t decide until you’ve seen the flat.', scene: 'movingvan', text: true, item: 'g:tekaradenaito' }));
  if (n === 2) return kanjiStep(J138, [...J135, ...J136, ...J137], [], [], base);
  return [
    practise(about('r_danbooru', 'read', 'What did Mika do?', 'Moved to a new flat', ['Bought a cat', 'Went on holiday'])), about('r_danbooru', 'read', 'What did the cat do?', 'Climbed into a box', ['Ran away', 'Slept on the bed']),
    about('r_danbooru', 'hear', 'When can Mika relax?', 'After unpacking', ['Tonight', 'Never']),
    dialogue('Moving day.', [['Mika', 'f', 's_kaetta_katoomou'], ['Kenji', 'm', 's_harau_karadenaito'], ['Mika', 'f', 's_neta_katoomou'], ['Kenji', 'm', 's_soudan_karadenaito']]),
    ...shuffle<Card>([
      recallSound(pick(J138, 1)[0]), recallLetter(pick(J138, 1)[0]), writeKana(pick(J138, 1)[0], 'free'),
      spell('danbooru', 'audio'), spell('hikkoshi', 'pic'), spell('komu', 'audio'),
      buildLine(pick(KATOOMOU, 1)[0], KATOOMOU, 'g:katoomou'), meaningOf(pick(KARADENAITO, 1)[0], KARADENAITO, 'g:tekaradenaito'), buildLine(pick(KARADENAITO, 1)[0], KARADENAITO, 'g:tekaradenaito'),
    ]),
    sayIt({ id: 's_owatte_karadenaito', cue: 'Last one: a friend invites you out tonight. Say you can’t rest until the tidying is done.', scene: 'home', text: true, item: 'g:tekaradenaito' }),
  ];
}
function chapter201(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kossetsu'], ['hikkoshi'], 'nuku', NUKU, [
    practise(choose({ tag: 'read', item: 'g:nuku', cols: 1, prompt: 'He fought to the VERY END: かれは さいごまで たたかい＿ました', opts: [{ jp: 'ぬき', ok: true }, { jp: 'かけ' }, { jp: 'つつ' }], ok: 'Correct. ぬく: all the way through.', no: 'To the very end: ます-stem + ぬく.' })),
    choose({ tag: 'read', item: 'g:nuku', cols: 1, prompt: 'かんがえぬいて きめた means the decision was…', opts: [{ jp: 'Thought through completely', ok: true }, { jp: 'Made without thinking' }, { jp: 'Made by someone else' }], ok: 'Correct.', no: 'かんがえぬく: think it through to the end.' })],
    sayIt({ id: 's_hashirinuku', cue: 'Your friend asks how the marathon went. Say even with a sore leg, you ran all the way to the end.', scene: 'cast', text: true, item: 'g:nuku' }));
  if (n === 1) return gStep(['rihabiri'], ['kossetsu'], 'younimo', YOUNIMO, [
    practise(choose({ tag: 'read', item: 'g:younimo', cols: 1, prompt: 'There are no trains, so I can’t get home EVEN IF I TRY: でんしゃが なくて、かえろう＿ かえれません', opts: [{ jp: 'にも', ok: true }, { jp: 'から' }, { jp: 'なら' }], ok: 'Correct. ようにも … ない: can’t even if you try.', no: 'Wanting to but unable: volitional + にも.' })),
    choose({ tag: 'read', item: 'g:younimo', cols: 1, prompt: 'ねようにも ねられません. Why?', opts: [{ jp: 'It’s too noisy, so I can’t sleep', ok: true }, { jp: 'I don’t want to sleep' }, { jp: 'I slept too much' }], ok: 'Correct.', no: 'They want to sleep but cannot.' })],
    sayIt({ id: 's_ugokou_younimo', cue: 'Play Kenji the morning after the marathon: your leg hurts so much you can’t move even if you try.', scene: 'rehab', text: true, item: 'g:younimo' }));
  if (n === 2) return kanjiStep(J139, [...J136, ...J137, ...J138], [], [], base);
  return [
    practise(about('r_kossetsu', 'read', 'When did Kenji hurt his leg?', 'Halfway through the marathon', ['At the start', 'After the race'])), about('r_kossetsu', 'read', 'Did he finish?', 'Yes, to the end', ['No', 'He walked back']),
    about('r_kossetsu', 'hear', 'What had happened to his leg?', 'It was broken', ['It was fine', 'It was bruised']),
    dialogue('In the hospital.', [['Kenji', 'm', 's_yarinuku'], ['Aya', 'f', 's_neyou_younimo'], ['Kenji', 'm', 's_tatakainuku'], ['Aya', 'f', 's_renraku_younimo']]),
    ...shuffle<Card>([
      recallSound(pick(J139, 1)[0]), recallLetter(pick([...J138, ...J139], 1)[0]), writeKana(pick(J139, 1)[0], 'free'),
      spell('kossetsu', 'audio'), spell('rihabiri', 'pic'), spell('utsukushii', 'audio'),
      buildLine(pick(NUKU, 1)[0], NUKU, 'g:nuku'), meaningOf(pick(YOUNIMO, 1)[0], YOUNIMO, 'g:younimo'), buildLine(pick(YOUNIMO, 1)[0], YOUNIMO, 'g:younimo'),
    ]),
    sayIt({ id: 's_kangaenuku', cue: 'Last one: your parents question your decision to change careers. Say it’s a decision you thought through to the very end.', scene: 'family', text: true, item: 'g:nuku' }),
  ];
}
function chapter202(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kekkou'], ['rihabiri'], 'gatai', GATAI, [
    practise(choose({ tag: 'read', item: 'g:gatai', cols: 1, prompt: 'Lying is HARD TO forgive: うそを つくのは ゆるし＿です', opts: [{ jp: 'がたい', ok: true }, { jp: 'やすい' }, { jp: 'すぎ' }], ok: 'Correct. がたい: hard to accept.', no: 'Hard to accept or feel: がたい.' })),
    choose({ tag: 'read', item: 'g:gatai', cols: 1, prompt: 'This bag is heavy and hard to carry. Which fits?', opts: [{ jp: 'もちにくい', ok: true }, { jp: 'もちがたい' }], ok: 'Correct. Physical difficulty: にくい.', no: 'がたい is for feelings; for physical difficulty use にくい.' })],
    sayIt({ id: 's_shinji_gatai', cue: 'Your friend tells you a wild story about their weekend. Say that story is hard to believe.', scene: 'cancelboard', text: true, item: 'g:gatai' }));
  if (n === 1) return gStep(['kyanseru'], ['kekkou'], 'kanenai', KANENAI, [
    practise(choose({ tag: 'read', item: 'g:kanenai', cols: 1, prompt: 'If I don’t write it down, I MIGHT forget: メモしないと、わすれ＿', opts: [{ jp: 'かねません', ok: true }, { jp: 'かねます' }, { jp: 'がたいです' }], ok: 'Correct. かねない: could well (bad).', no: 'A warning about a bad result: かねない.' })),
    choose({ tag: 'read', item: 'g:kanenai', cols: 1, prompt: 'Which is natural?', opts: [{ jp: 'じこを おこしかねない', ok: true }, { jp: 'しあわせに なりかねない' }], ok: 'Correct. Only bad results.', no: 'かねない is only for bad results.' })],
    sayIt({ id: 's_okure_kanenai', cue: 'Your friend is still packing. Warn them: if you don’t leave now, you might miss the plane.', scene: 'nohotel', text: true, item: 'g:kanenai' }));
  if (n === 2) return kanjiStep(J140, [...J137, ...J138, ...J139], [], [], base);
  return [
    practise(about('r_kekkou', 'read', 'Why was Aya’s flight cancelled?', 'Snow', ['A strike', 'Fog'])), about('r_kekkou', 'read', 'What else went wrong?', 'Her hotel was cancelled', ['She lost her bag', 'She missed a train']),
    about('r_kekkou', 'hear', 'Where might Aya sleep tonight?', 'At the airport', ['At a friend’s', 'On a train']),
    dialogue('At the airport.', [['Aya', 'f', 's_wasure_gatai'], ['Kenji', 'm', 's_jiko_kanenai'], ['Aya', 'f', 's_rikai_gatai'], ['Kenji', 'm', 's_wasure_kanenai']]),
    ...shuffle<Card>([
      recallSound(pick(J140, 1)[0]), recallLetter(pick([...J139, ...J140], 1)[0]), writeKana(pick(J140, 1)[0], 'free'),
      spell('kekkou', 'audio'), spell('kyanseru', 'pic'), spell('tomaru', 'audio'),
      buildLine(pick(GATAI, 1)[0], GATAI, 'g:gatai'), meaningOf(pick(KANENAI, 1)[0], KANENAI, 'g:kanenai'), buildLine(pick(KANENAI, 1)[0], KANENAI, 'g:kanenai'),
    ]),
    sayIt({ id: 's_kaze_kanenai', cue: 'Last one: your friend goes out in a T-shirt in the snow. Say dressed like that, they could easily catch a cold.', scene: 'blizzard', text: true, item: 'g:kanenai' }),
  ];
}
function chapter203(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_danbooru', 'read', 'Where did Mika move?', 'A new flat', ['Her parents’ house', 'Abroad'])), q('r_danbooru', 'read', 'What jumped into the box?', 'Her cat', ['A dog', 'A child']),
    practise(q('r_kossetsu', 'read', 'What race did Kenji run?', 'A marathon', ['A relay', 'A sprint'])), q('r_kossetsu', 'read', 'Could Kenji move the next day?', 'No', ['Yes, easily', 'A little']),
    practise(q('r_kekkou', 'read', 'What cancelled Aya’s flight?', 'Snow', ['Rain', 'Wind'])), q('r_kekkou', 'read', 'How was Aya’s day?', 'Hard to believe', ['Relaxing', 'Boring']),
  ];
  if (n === 1) return [
    practise(q('r_danbooru', 'hear', 'What must Mika finish first?', 'Unpacking', ['Cooking', 'Work'])), q('r_kossetsu', 'hear', 'What was wrong with Kenji’s leg?', 'It was broken', ['Nothing', 'It was tired']),
    practise(q('r_kekkou', 'hear', 'What must Aya do soon?', 'Book somewhere to stay', ['Call her boss', 'Buy a coat'])), q('r_danbooru', 'hear', 'Did Mika’s cat go into the box at once?', 'Yes, straight away', ['No', 'The next day']),
    meaningOf(pick(KATOOMOU, 1)[0], KATOOMOU, 'g:katoomou'), meaningOf(pick(NUKU, 1)[0], NUKU, 'g:nuku'), meaningOf(pick(GATAI, 1)[0], GATAI, 'g:gatai'), meaningOf(pick(KANENAI, 1)[0], KANENAI, 'g:kanenai'),
  ];
  if (n === 2) return [
    dialogue('Weekend catch-up.', [['Mika', 'f', 's_naita_katoomou'], ['Kenji', 'm', 's_hashirinuku'], ['Aya', 'f', 's_shinji_gatai'], ['Kenji', 'm', 's_okure_kanenai']]),
    practise(buildLine('s_mite_karadenaito', KARADENAITO, 'g:tekaradenaito')), buildLine('s_kaeru_younimo', YOUNIMO, 'g:younimo'), buildLine('s_yurushi_gatai', GATAI, 'g:gatai'),
    sayIt({ id: 's_kaetta_katoomou', cue: 'Describe your kids after school: no sooner had they come home than they went out to play.', scene: 'family', text: true, item: 'g:katoomou' }),
    sayIt({ id: 's_yarinuku', cue: 'Your boss asks if the project is too much. Say even if it’s hard, you want to see this job through.', scene: 'office', text: true, item: 'g:nuku' }),
    sayIt({ id: 's_neyou_younimo', cue: 'Complain about the party next door: it’s so noisy you can’t sleep however hard you try.', scene: 'angry', text: true, item: 'g:younimo' }),
    sayIt({ id: 's_jiko_kanenai', cue: 'Warn a friend: driving while looking at your phone could cause an accident.', scene: 'talk', text: true, item: 'g:kanenai' }),
  ];
  const J = [...J138, ...J139, ...J140];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W49, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KATOOMOU, 1)[0], KATOOMOU, 'g:katoomou'), meaningOf(pick(KARADENAITO, 1)[0], KARADENAITO, 'g:tekaradenaito'), buildLine(pick(NUKU, 1)[0], NUKU, 'g:nuku'), meaningOf(pick(YOUNIMO, 1)[0], YOUNIMO, 'g:younimo'),
      buildLine(pick(GATAI, 1)[0], GATAI, 'g:gatai'), meaningOf(pick(KANENAI, 1)[0], KANENAI, 'g:kanenai'),
    ]),
    sayIt({ id: 's_wasure_gatai', cue: 'Last one: someone asks about your trip to Japan. Say that trip is an unforgettable memory.', scene: 'friends', text: true, item: 'g:gatai' }),
  ];
}

const BURI = ['s_juunen_buri', 's_mikka_buri', 's_sannen_buri', 's_isshuukan_buri'], HAJIMETE = ['s_byouki_hajimete', 's_hitori_hajimete', 's_hanashite_hajimete', 's_nakushite_hajimete'];
const OMOIKIYA = ['s_ame_omoikiya', 's_kantan_omoikiya', 's_kotowarareru_omoikiya', 's_owari_omoikiya'], WAKEGANAI = ['s_wakaru_wakeganai', 's_shiru_wakeganai', 's_maniau_wakeganai', 's_suki_wakeganai'];
const KARAKOSO = ['s_suki_karakoso', 's_doryoku_karakoso', 's_tomodachi_karakoso', 's_shippai_karakoso'], SUENI = ['s_nayanda_sueni', 's_hanashiai_sueni', 's_kangaeta_sueni', 's_kurou_sueni'];
const J141 = [...'再久恋'], J142 = [...'告相談'], J143 = [...'受格内'], W50 = ['dousoukai', 'tannin', 'kokuhaku', 'shitsuren', 'goukaku', 'naitei'];
function chapter204(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['dousoukai'], ['kyanseru'], 'buri', BURI, [
    practise(choose({ tag: 'read', item: 'g:buri', cols: 1, prompt: 'It cleared up for the first time IN three days: みっか＿ はれました', opts: [{ jp: 'ぶりに', ok: true }, { jp: 'までに' }, { jp: 'ごとに' }], ok: 'Correct. ぶりに: again after a gap.', no: 'Again after a gap of time: ぶりに.' })),
    choose({ tag: 'read', item: 'g:buri', cols: 1, prompt: 'You meet a friend you haven’t seen for ages. What do you say?', opts: [{ jp: 'ひさしぶり!', ok: true }, { jp: 'はじめまして!' }, { jp: 'またね!' }], ok: 'Correct. ひさしぶり: long time no see.', no: 'After a long gap: ひさしぶり.' })],
    sayIt({ id: 's_juunen_buri', cue: 'Tell a colleague about your weekend: you met a friend for the first time in ten years.', scene: 'classphoto', text: true, item: 'g:buri' }));
  if (n === 1) return gStep(['tannin'], ['dousoukai'], 'tehajimete', HAJIMETE, [
    practise(choose({ tag: 'read', item: 'g:tehajimete', cols: 1, prompt: 'ONLY after living alone did I appreciate my parents: ひとりで くらして＿、おやの ありがたさが わかりました', opts: [{ jp: 'はじめて', ok: true }, { jp: 'から' }, { jp: 'ばかりで' }], ok: 'Correct. てはじめて: only after.', no: 'Only once it happened: て-form + はじめて.' })),
    choose({ tag: 'read', item: 'g:tehajimete', cols: 1, prompt: 'なくして はじめて、その たいせつさに きづきます. When do you notice?', opts: [{ jp: 'Only after losing it', ok: true }, { jp: 'Before losing it' }, { jp: 'Never' }], ok: 'Correct.', no: 'てはじめて: only after it happens.' })],
    sayIt({ id: 's_byouki_hajimete', cue: 'A friend says they never take a day off. Tell them only when you got ill did you understand how precious health is.', scene: 'oldteacher', text: true, item: 'g:tehajimete' }));
  if (n === 2) return kanjiStep(J141, [...J138, ...J139, ...J140], [], [], base);
  return [
    practise(about('r_dousoukai', 'read', 'What kind of reunion was it?', 'High school', ['University', 'Work'])), about('r_dousoukai', 'read', 'How long since they had met?', 'Ten years', ['Three years', 'One year']),
    about('r_dousoukai', 'hear', 'Who else came?', 'Their homeroom teacher', ['Aya’s parents', 'Nobody else']),
    dialogue('At the reunion.', [['Aya', 'f', 's_sannen_buri'], ['Kenji', 'm', 's_hitori_hajimete'], ['Aya', 'f', 's_hanashite_hajimete'], ['Kenji', 'm', 's_mikka_buri']]),
    ...shuffle<Card>([
      recallSound(pick(J141, 1)[0]), recallLetter(pick(J141, 1)[0]), writeKana(pick(J141, 1)[0], 'free'),
      spell('dousoukai', 'audio'), spell('tannin', 'pic'), spell('koibito', 'audio'),
      buildLine(pick(BURI, 1)[0], BURI, 'g:buri'), meaningOf(pick(HAJIMETE, 1)[0], HAJIMETE, 'g:tehajimete'), buildLine(pick(HAJIMETE, 1)[0], HAJIMETE, 'g:tehajimete'),
    ]),
    sayIt({ id: 's_nakushite_hajimete', cue: 'Last one: your friend lost their favourite watch. Say you only realise how precious something is once you lose it.', scene: 'friends', text: true, item: 'g:tehajimete' }),
  ];
}
function chapter205(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kokuhaku'], ['tannin'], 'toomoikiya', OMOIKIYA, [
    practise(choose({ tag: 'read', item: 'g:toomoikiya', cols: 1, prompt: 'I THOUGHT it would be easy, BUT it was quite hard: かんたんだと＿、かなり むずかしかったです', opts: [{ jp: 'おもいきや', ok: true }, { jp: 'おもうと' }, { jp: 'おもって' }], ok: 'Correct. と おもいきや: expected one thing, got the opposite.', no: 'The opposite of what you expected: と おもいきや.' })),
    choose({ tag: 'read', item: 'g:toomoikiya', cols: 1, prompt: 'あめかと おもいきや… What happened next?', opts: [{ jp: 'It turned out fine', ok: true }, { jp: 'It rained' }], ok: 'Correct. The opposite of what was expected.', no: 'おもいきや: the opposite happened.' })],
    sayIt({ id: 's_kotowarareru_omoikiya', cue: 'Tell a friend about asking someone out: you thought she’d turn you down, but she said yes.', scene: 'confession', text: true, item: 'g:toomoikiya' }));
  if (n === 1) return gStep(['shitsuren'], ['kokuhaku'], 'wakeganai', WAKEGANAI, [
    practise(choose({ tag: 'read', item: 'g:wakeganai', cols: 1, prompt: 'There’s NO WAY he knows how I feel: かれが わたしの きもちを しる＿', opts: [{ jp: 'わけが ない', ok: true }, { jp: 'わけだ' }, { jp: 'ことが ある' }], ok: 'Correct. わけが ない: no way.', no: 'Impossible: わけが ない.' })),
    choose({ tag: 'read', item: 'g:wakeganai', cols: 1, prompt: 'Which sounds more emotional and certain?', opts: [{ jp: 'わかる わけが ない', ok: true }, { jp: 'わかるかもしれない' }], ok: 'Correct.', no: 'わけが ない is a strong, emotional no.' })],
    sayIt({ id: 's_maniau_wakeganai', cue: 'Your friend wants to leave for the concert now, but it starts in ten minutes. Say there’s no way you’ll make it.', scene: 'brokenheart', text: true, item: 'g:wakeganai' }));
  if (n === 2) return kanjiStep(J142, [...J139, ...J140, ...J141], [], [], base);
  return [
    practise(about('r_kokuhaku', 'read', 'When did the classmate confess?', 'After the reunion', ['At school', 'At work'])), about('r_kokuhaku', 'read', 'Was he joking?', 'No, he was serious', ['Yes', 'He was drunk']),
    about('r_kokuhaku', 'hear', 'Why can’t Aya say yes?', 'She has a partner', ['She is moving away', 'She doesn’t like him']),
    dialogue('Aya calls Mika.', [['Aya', 'f', 's_owari_omoikiya'], ['Mika', 'f', 's_suki_wakeganai'], ['Aya', 'f', 's_shiru_wakeganai'], ['Mika', 'f', 's_ame_omoikiya']]),
    ...shuffle<Card>([
      recallSound(pick(J142, 1)[0]), recallLetter(pick([...J141, ...J142], 1)[0]), writeKana(pick(J142, 1)[0], 'free'),
      spell('kokuhaku', 'audio'), spell('shitsuren', 'pic'), spell('aite', 'audio'),
      buildLine(pick(OMOIKIYA, 1)[0], OMOIKIYA, 'g:toomoikiya'), meaningOf(pick(WAKEGANAI, 1)[0], WAKEGANAI, 'g:wakeganai'), buildLine(pick(WAKEGANAI, 1)[0], WAKEGANAI, 'g:wakeganai'),
    ]),
    sayIt({ id: 's_wakaru_wakeganai', cue: 'Last one: your friend asks you to solve a university maths problem. Say there’s no way you could solve something this hard.', scene: 'cafe', text: true, item: 'g:wakeganai' }),
  ];
}
function chapter206(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['goukaku'], ['shitsuren'], 'karakoso', KARAKOSO, [
    practise(choose({ tag: 'read', item: 'g:karakoso', cols: 1, prompt: 'I passed PRECISELY because I worked hard: どりょくした＿、ごうかくできました', opts: [{ jp: 'からこそ', ok: true }, { jp: 'のに' }, { jp: 'けど' }], ok: 'Correct. からこそ: precisely because.', no: 'This reason and nothing else: からこそ.' })),
    choose({ tag: 'read', item: 'g:karakoso', cols: 1, prompt: 'すきだからこそ、きびしく いうんです. Why is the speaker strict?', opts: [{ jp: 'Because they care', ok: true }, { jp: 'Because they are angry' }, { jp: 'Because it’s their job' }], ok: 'Correct.', no: 'からこそ turns care into the reason.' })],
    sayIt({ id: 's_tomodachi_karakoso', cue: 'Your friend asks why you are being so honest. Say because they are your friend, you’ll tell them the truth.', scene: 'offerletter', text: true, item: 'g:karakoso' }));
  if (n === 1) return gStep(['naitei'], ['goukaku'], 'sueni', SUENI, [
    practise(choose({ tag: 'read', item: 'g:sueni', cols: 1, prompt: 'AFTER careful thought, I chose this company: よく かんがえた＿、この かいしゃに きめました', opts: [{ jp: 'すえに', ok: true }, { jp: 'うちに' }, { jp: 'たびに' }], ok: 'Correct. すえに: after a long process.', no: 'A result after a long, hard process: すえに.' })),
    choose({ tag: 'read', item: 'g:sueni', cols: 1, prompt: 'Which fits before すえに?', opts: [{ jp: 'ながい はなしあいの', ok: true }, { jp: 'ちょっと みた' }], ok: 'Correct. Something long or hard.', no: 'すえに follows something long or hard.' })],
    sayIt({ id: 's_nayanda_sueni', cue: 'Your old classmate asks why you changed careers. Say after a lot of agonising, you decided to quit your job.', scene: 'interviewdesk', text: true, item: 'g:sueni' }));
  if (n === 2) return kanjiStep(J143, [...J140, ...J141, ...J142], [], [], base);
  return [
    practise(about('r_goukaku', 'read', 'Which company was the interview with?', 'The one he’d always dreamed of', ['His father’s company', 'A small local shop'])), about('r_goukaku', 'read', 'How did Kenji answer?', 'Honestly', ['Very formally', 'Quickly']),
    about('r_goukaku', 'hear', 'Why does Kenji think he got the offer?', 'Because he was honest', ['Because he was lucky', 'Because of his suit']),
    dialogue('Kenji’s good news.', [['Kenji', 'm', 's_doryoku_karakoso'], ['Mika', 'f', 's_kangaeta_sueni'], ['Kenji', 'm', 's_kurou_sueni'], ['Mika', 'f', 's_shippai_karakoso']]),
    ...shuffle<Card>([
      recallSound(pick(J143, 1)[0]), recallLetter(pick([...J142, ...J143], 1)[0]), writeKana(pick(J143, 1)[0], 'free'),
      spell('goukaku', 'audio'), spell('naitei', 'pic'), spell('ukeru', 'audio'),
      buildLine(pick(KARAKOSO, 1)[0], KARAKOSO, 'g:karakoso'), meaningOf(pick(SUENI, 1)[0], SUENI, 'g:sueni'), buildLine(pick(SUENI, 1)[0], SUENI, 'g:sueni'),
    ]),
    sayIt({ id: 's_hanashiai_sueni', cue: 'Last one: your boss asks about the team meeting. Say after a long discussion, you reached a conclusion.', scene: 'office', text: true, item: 'g:sueni' }),
  ];
}
function chapter207(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_dousoukai', 'read', 'Whose reunion was it?', 'Aya’s high-school class', ['Kenji’s office', 'Mika’s family'])), q('r_dousoukai', 'read', 'What did Aya only understand as an adult?', 'Her teacher’s words', ['Maths', 'Her parents’ jobs']),
    practise(q('r_kokuhaku', 'read', 'Who confessed to Aya?', 'An old classmate', ['Kenji', 'Her teacher'])), q('r_kokuhaku', 'read', 'What does Aya already have?', 'A partner', ['A new job', 'A cat']),
    practise(q('r_goukaku', 'read', 'What did Kenji have?', 'A job interview', ['An exam', 'A wedding'])), q('r_goukaku', 'read', 'When did the news come?', 'Yesterday', ['Today', 'Last week']),
  ];
  if (n === 1) return [
    practise(q('r_dousoukai', 'hear', 'How many years had passed?', 'Ten', ['Three', 'Twenty'])), q('r_kokuhaku', 'hear', 'What did Aya think at first?', 'That he was joking', ['That he was angry', 'That he was drunk']),
    practise(q('r_goukaku', 'hear', 'What came yesterday?', 'News that he passed', ['A letter from Aya', 'His new suit'])), q('r_goukaku', 'hear', 'How did Kenji answer in the interview?', 'Honestly', ['Shyly', 'In English']),
    meaningOf(pick(BURI, 1)[0], BURI, 'g:buri'), meaningOf(pick(OMOIKIYA, 1)[0], OMOIKIYA, 'g:toomoikiya'), meaningOf(pick(KARAKOSO, 1)[0], KARAKOSO, 'g:karakoso'), meaningOf(pick(SUENI, 1)[0], SUENI, 'g:sueni'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_isshuukan_buri'], ['Kenji', 'm', 's_kantan_omoikiya'], ['Aya', 'f', 's_tomodachi_karakoso'], ['Kenji', 'm', 's_kangaeta_sueni']]),
    practise(buildLine('s_hitori_hajimete', HAJIMETE, 'g:tehajimete')), buildLine('s_shiru_wakeganai', WAKEGANAI, 'g:wakeganai'), buildLine('s_kurou_sueni', SUENI, 'g:sueni'),
    sayIt({ id: 's_sannen_buri', cue: 'Tell a colleague about your holiday: you went back to your home town for the first time in three years.', scene: 'family', text: true, item: 'g:buri' }),
    sayIt({ id: 's_hanashite_hajimete', cue: 'Talk about a new neighbour: only after talking to him did you learn how kind he is.', scene: 'talk', text: true, item: 'g:tehajimete' }),
    sayIt({ id: 's_owari_omoikiya', cue: 'Describe a long film: you thought that was the end, but there was more.', scene: 'friends', text: true, item: 'g:toomoikiya' }),
    sayIt({ id: 's_suki_karakoso', cue: 'Your child asks why you are so strict. Say it’s precisely because you care.', scene: 'family', text: true, item: 'g:karakoso' }),
  ];
  const J = [...J141, ...J142, ...J143];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W50, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BURI, 1)[0], BURI, 'g:buri'), meaningOf(pick(HAJIMETE, 1)[0], HAJIMETE, 'g:tehajimete'), buildLine(pick(OMOIKIYA, 1)[0], OMOIKIYA, 'g:toomoikiya'), meaningOf(pick(WAKEGANAI, 1)[0], WAKEGANAI, 'g:wakeganai'),
      buildLine(pick(KARAKOSO, 1)[0], KARAKOSO, 'g:karakoso'), meaningOf(pick(SUENI, 1)[0], SUENI, 'g:sueni'),
    ]),
    sayIt({ id: 's_isshuukan_buri', cue: 'Last one: your friend asks about your workout. Say you swam in the pool for the first time in a week.', scene: 'friends', text: true, item: 'g:buri' }),
  ];
}

const MOTONI = ['s_jijitsu_womotoni', 's_data_womotoni', 's_keiken_womotoni', 's_hanashi_womotoni'], GE = ['s_sabishige', 's_tanoshige', 's_fuange', 's_iitage'];
const KAGIRI = ['s_genki_kagiri', 's_dekiru_kagiri', 's_doryoku_kagiri', 's_watashi_kagiri'], YOUDEWA = ['s_chikoku_youdewa', 's_naku_youdewa', 's_kikanai_youdewa', 's_wasureru_youdewa'];
const NISHIRO = ['s_iku_nishiro', 's_ame_nishiro', 's_kau_nishiro', 's_sansei_nishiro'], NEBA = ['s_mamoraneba', 's_kimeneba', 's_ikaneba', 's_seneba'];
const J144 = [...'記筆版'], J145 = [...'役任責'], J146 = [...'判断認'], W51 = ['sakka', 'genkou', 'joushi', 'kachou', 'chounaikai', 'kairanban'];
function chapter208(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sakka'], ['naitei'], 'womotoni', MOTONI, [
    practise(choose({ tag: 'read', item: 'g:womotoni', cols: 1, prompt: 'We drew up a plan BASED ON the data: データを＿ けいかくを たてました', opts: [{ jp: 'もとに', ok: true }, { jp: 'かわりに' }, { jp: 'たびに' }], ok: 'Correct. を もとに: based on.', no: 'What it was made from: を もとに.' })),
    choose({ tag: 'read', item: 'g:womotoni', cols: 1, prompt: 'そふの はなしを もとに えいがが つくられました. Where did the film come from?', opts: [{ jp: 'Grandfather’s story', ok: true }, { jp: 'A famous novel' }, { jp: 'The news' }], ok: 'Correct.', no: 'を もとに: made from grandfather’s story.' })],
    sayIt({ id: 's_jijitsu_womotoni', cue: 'Someone at a book event asks where your story came from. Say you wrote the novel based on true events.', scene: 'novelist', text: true, item: 'g:womotoni' }));
  if (n === 1) return gStep(['genkou'], ['sakka'], 'ge', GE, [
    practise(choose({ tag: 'read', item: 'g:ge', cols: 1, prompt: 'He had an ANXIOUS-LOOKING face: かれは ふあん＿な かおを して いました', opts: [{ jp: 'げ', ok: true }, { jp: 'らしい' }, { jp: 'っぽい' }], ok: 'Correct. げ: how someone looks.', no: 'How someone looks from outside: げ.' })),
    choose({ tag: 'read', item: 'g:ge', cols: 1, prompt: 'こどもたちが たのしげに あそんで います. How do they look?', opts: [{ jp: 'Happy', ok: true }, { jp: 'Bored' }, { jp: 'Tired' }], ok: 'Correct.', no: 'たのしげ: looking happy.' })],
    sayIt({ id: 's_sabishige', cue: 'Describe the last scene of a film: she smiled sadly.', scene: 'manuscript', text: true, item: 'g:ge' }));
  if (n === 2) return kanjiStep(J144, [...J141, ...J142, ...J143], [], [], base);
  return [
    practise(about('r_sakka', 'read', 'What is Aya’s novel based on?', 'Her grandmother’s diary', ['Her own life', 'A film'])), about('r_sakka', 'read', 'Who did she show the manuscript to?', 'A novelist who teaches her', ['Her mother', 'Kenji']),
    about('r_sakka', 'hear', 'How did the teacher look?', 'As if she wanted to say something', ['Angry', 'Bored']),
    dialogue('Aya’s writing class.', [['Aya', 'f', 's_keiken_womotoni'], ['Kenji', 'm', 's_fuange'], ['Aya', 'f', 's_hanashi_womotoni'], ['Kenji', 'm', 's_iitage']]),
    ...shuffle<Card>([
      recallSound(pick(J144, 1)[0]), recallLetter(pick(J144, 1)[0]), writeKana(pick(J144, 1)[0], 'free'),
      spell('sakka', 'audio'), spell('genkou', 'pic'), spell('nikki', 'audio'),
      buildLine(pick(MOTONI, 1)[0], MOTONI, 'g:womotoni'), meaningOf(pick(GE, 1)[0], GE, 'g:ge'), buildLine(pick(GE, 1)[0], GE, 'g:ge'),
    ]),
    sayIt({ id: 's_tanoshige', cue: 'Last one: describe the park from your window. The children are playing happily.', scene: 'park', text: true, item: 'g:ge' }),
  ];
}
function chapter209(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['joushi'], ['genkou'], 'kagiri', KAGIRI, [
    practise(choose({ tag: 'read', item: 'g:kagiri', cols: 1, prompt: 'AS LONG AS I’m here, don’t worry: わたしが いる＿、しんぱいしないで ください', opts: [{ jp: 'かぎり', ok: true }, { jp: 'ばかり' }, { jp: 'くせに' }], ok: 'Correct. かぎり: as long as.', no: 'A condition that holds while it lasts: かぎり.' })),
    choose({ tag: 'read', item: 'g:kagiri', cols: 1, prompt: 'できる かぎり てつだいます means…', opts: [{ jp: 'I’ll help as much as I can', ok: true }, { jp: 'I can’t help' }, { jp: 'I helped once' }], ok: 'Correct.', no: 'できる かぎり: as much as possible.' })],
    sayIt({ id: 's_genki_kagiri', cue: 'A friend asks when you’ll retire. Say as long as you’re healthy, you want to keep working.', scene: 'newboss', text: true, item: 'g:kagiri' }));
  if (n === 1) return gStep(['kachou'], ['joushi'], 'youdewa', YOUDEWA, [
    practise(choose({ tag: 'read', item: 'g:youdewa', cols: 1, prompt: 'IF you don’t listen to people, you can’t be a leader: ひとの はなしを きかない＿、リーダーは むりです', opts: [{ jp: 'ようでは', ok: true }, { jp: 'ように' }, { jp: 'ようと' }], ok: 'Correct. ようでは: criticising a habit.', no: 'A habit that leads nowhere good: ようでは.' })),
    choose({ tag: 'read', item: 'g:youdewa', cols: 1, prompt: 'Who would most likely say まいにち ちこくする ようでは…?', opts: [{ jp: 'A boss', ok: true }, { jp: 'A new colleague' }, { jp: 'A shop assistant' }], ok: 'Correct. It is a criticism from above.', no: 'ようでは is what a boss, teacher or parent says.' })],
    sayIt({ id: 's_chikoku_youdewa', cue: 'Play the section chief: tell a new employee that if they’re late every day, you can’t trust them with work.', scene: 'lateclock', text: true, item: 'g:youdewa' }));
  if (n === 2) return kanjiStep(J145, [...J142, ...J143, ...J144], [], [], base);
  return [
    practise(about('r_joushi', 'read', 'What is Kenji’s section chief like?', 'Strict', ['Lazy', 'Shy'])), about('r_joushi', 'read', 'What does the chief say about being late?', 'He can’t trust you with work', ['It’s fine', 'Call first']),
    about('r_joushi', 'hear', 'When does the chief help Kenji?', 'As long as he makes an effort', ['Never', 'Only on Fridays']),
    dialogue('After work.', [['Kenji', 'm', 's_naku_youdewa'], ['Mika', 'f', 's_dekiru_kagiri'], ['Kenji', 'm', 's_doryoku_kagiri'], ['Mika', 'f', 's_wasureru_youdewa']]),
    ...shuffle<Card>([
      recallSound(pick(J145, 1)[0]), recallLetter(pick([...J144, ...J145], 1)[0]), writeKana(pick(J145, 1)[0], 'free'),
      spell('joushi', 'audio'), spell('kachou', 'pic'), spell('makaseru', 'audio'),
      buildLine(pick(KAGIRI, 1)[0], KAGIRI, 'g:kagiri'), meaningOf(pick(YOUDEWA, 1)[0], YOUDEWA, 'g:youdewa'), buildLine(pick(YOUDEWA, 1)[0], YOUDEWA, 'g:youdewa'),
    ]),
    sayIt({ id: 's_watashi_kagiri', cue: 'Last one: your younger colleague is nervous about the presentation. Say as long as you’re here, they shouldn’t worry.', scene: 'office', text: true, item: 'g:kagiri' }),
  ];
}
function chapter210(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['chounaikai'], ['kachou'], 'nishiro', NISHIRO, [
    practise(choose({ tag: 'read', item: 'g:nishiro', cols: 1, prompt: 'WHETHER you buy OR rent, it costs money: かうに＿ かりるに＿、おかねが かかります', opts: [{ jp: 'しろ … しろ', ok: true }, { jp: 'して … して' }, { jp: 'すると … すると' }], ok: 'Correct. にしろ … にしろ: either way.', no: 'The same result either way: にしろ … にしろ.' })),
    choose({ tag: 'read', item: 'g:nishiro', cols: 1, prompt: 'Which means the same as にしろ … にしろ but sounds more formal?', opts: [{ jp: 'にせよ … にせよ', ok: true }, { jp: 'にとって … にとって' }], ok: 'Correct.', no: 'にせよ … にせよ is the formal version.' })],
    sayIt({ id: 's_iku_nishiro', cue: 'You are organising a party. Tell your friend: whether you go or not, please let us know.', scene: 'noticeboard', text: true, item: 'g:nishiro' }));
  if (n === 1) return gStep(['kairanban'], ['chounaikai'], 'nebanaranai', NEBA, [
    practise(choose({ tag: 'read', item: 'g:nebanaranai', cols: 1, prompt: 'We MUST decide by the end of this week: こんしゅうちゅうに きめ＿ なりません', opts: [{ jp: 'ねば', ok: true }, { jp: 'れば' }, { jp: 'ても' }], ok: 'Correct. ねば ならない: must.', no: 'Formal must: ない-stem + ねば ならない.' })),
    choose({ tag: 'read', item: 'g:nebanaranai', cols: 1, prompt: 'What does する become before ねば?', opts: [{ jp: 'せ (せねば)', ok: true }, { jp: 'し (しねば)' }, { jp: 'す (すねば)' }], ok: 'Correct. せねば ならない.', no: 'する becomes せねば.' })],
    sayIt({ id: 's_mamoraneba', cue: 'Play the association head at a meeting: rules must be kept.', scene: 'rubbish', text: true, item: 'g:nebanaranai' }));
  if (n === 2) return kanjiStep(J146, [...J143, ...J144, ...J145], [], [], base);
  return [
    practise(about('r_chounaikai', 'read', 'What did Mika join?', 'The neighbourhood association', ['A sports club', 'A new company'])), about('r_chounaikai', 'read', 'By when must the rubbish be out?', 'Eight in the morning', ['Noon', 'Midnight']),
    about('r_chounaikai', 'hear', 'What is the town like?', 'Very clean', ['Very noisy', 'Very big']),
    dialogue('At the association meeting.', [['Head', 'm', 's_ame_nishiro'], ['Mika', 'f', 's_sansei_nishiro'], ['Head', 'm', 's_kimeneba'], ['Mika', 'f', 's_seneba']]),
    ...shuffle<Card>([
      recallSound(pick(J146, 1)[0]), recallLetter(pick([...J145, ...J146], 1)[0]), writeKana(pick(J146, 1)[0], 'free'),
      spell('chounaikai', 'audio'), spell('kairanban', 'pic'), spell('kotowaru', 'audio'),
      buildLine(pick(NISHIRO, 1)[0], NISHIRO, 'g:nishiro'), meaningOf(pick(NEBA, 1)[0], NEBA, 'g:nebanaranai'), buildLine(pick(NEBA, 1)[0], NEBA, 'g:nebanaranai'),
    ]),
    sayIt({ id: 's_ikaneba', cue: 'Last one: it’s late at a friend’s house. Say you must be going soon.', scene: 'home', text: true, item: 'g:nebanaranai' }),
  ];
}
function chapter211(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_sakka', 'read', 'Whose diary is the novel based on?', 'Aya’s grandmother’s', ['Mika’s', 'A stranger’s'])), q('r_sakka', 'read', 'When did Aya show the manuscript?', 'Yesterday', ['Last year', 'Today']),
    practise(q('r_joushi', 'read', 'Who is strict?', 'Kenji’s section chief', ['Kenji', 'Aya’s teacher'])), q('r_joushi', 'read', 'What does Kenji think of his boss?', 'He’s a good boss', ['He’s unfair', 'He’s lazy']),
    practise(q('r_chounaikai', 'read', 'What told Mika about the rubbish rule?', 'The notice clipboard', ['A neighbour’s dog', 'The TV'])), q('r_chounaikai', 'read', 'Does the rule change in bad weather?', 'No, rain or snow', ['Yes', 'Only in snow']),
  ];
  if (n === 1) return [
    practise(q('r_sakka', 'hear', 'What is Aya writing?', 'A novel', ['A diary', 'A letter'])), q('r_joushi', 'hear', 'What does the chief say about being late?', 'He can’t trust you with work', ['It’s no problem', 'He was late too']),
    practise(q('r_chounaikai', 'hear', 'Are the rules easy?', 'No, they’re strict', ['Yes', 'There are none'])), q('r_joushi', 'hear', 'Where does Kenji work now?', 'At a new company', ['At home', 'At a school']),
    meaningOf(pick(MOTONI, 1)[0], MOTONI, 'g:womotoni'), meaningOf(pick(KAGIRI, 1)[0], KAGIRI, 'g:kagiri'), meaningOf(pick(NISHIRO, 1)[0], NISHIRO, 'g:nishiro'), meaningOf(pick(NEBA, 1)[0], NEBA, 'g:nebanaranai'),
  ];
  if (n === 2) return [
    dialogue('Sunday lunch.', [['Aya', 'f', 's_jijitsu_womotoni'], ['Kenji', 'm', 's_kikanai_youdewa'], ['Mika', 'f', 's_kau_nishiro'], ['Kenji', 'm', 's_genki_kagiri']]),
    practise(buildLine('s_iitage', GE, 'g:ge')), buildLine('s_wasureru_youdewa', YOUDEWA, 'g:youdewa'), buildLine('s_seneba', NEBA, 'g:nebanaranai'),
    sayIt({ id: 's_data_womotoni', cue: 'Your boss asks how you made the plan. Say you drew it up based on the data.', scene: 'office', text: true, item: 'g:womotoni' }),
    sayIt({ id: 's_fuange', cue: 'Describe a friend before an exam: he had an anxious look on his face.', scene: 'talk', text: true, item: 'g:ge' }),
    sayIt({ id: 's_naku_youdewa', cue: 'Play a strict coach: if you cry over a little mistake like this, you’ll never be a pro.', scene: 'angry', text: true, item: 'g:youdewa' }),
    sayIt({ id: 's_sansei_nishiro', cue: 'Chair a meeting: whether people agree or not, ask them to say what they think.', scene: 'office', text: true, item: 'g:nishiro' }),
  ];
  const J = [...J144, ...J145, ...J146];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W51, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(MOTONI, 1)[0], MOTONI, 'g:womotoni'), meaningOf(pick(GE, 1)[0], GE, 'g:ge'), buildLine(pick(KAGIRI, 1)[0], KAGIRI, 'g:kagiri'), meaningOf(pick(YOUDEWA, 1)[0], YOUDEWA, 'g:youdewa'),
      buildLine(pick(NISHIRO, 1)[0], NISHIRO, 'g:nishiro'), meaningOf(pick(NEBA, 1)[0], NEBA, 'g:nebanaranai'),
    ]),
    sayIt({ id: 's_dekiru_kagiri', cue: 'Last one: a neighbour asks for help moving. Say you’ll help as much as you can.', scene: 'friends', text: true, item: 'g:kagiri' }),
  ];
}

const NAIUCHI = ['s_samenai_uchini', 's_kurakunaranai_uchini2', 's_wasurenai_uchini', 's_furanai_uchini'], KAKAWARAZU2 = ['s_nenrei_kakawarazu', 's_tenki_kakawarazu', 's_kekka_kakawarazu', 's_kisetsu_kakawarazu'];
const GATERA = ['s_sanpo_gatera', 's_kaimono_gatera', 's_shucchou_gatera', 's_omimai_gatera'], TOKORODE = ['s_itta_tokorode', 's_ayamatta_tokorode', 's_isoida_tokorode', 's_kangaeta_tokorode'];
const TOMONATTE = ['s_jinkou_tomonatte', 's_kaihatsu_tomonatte', 's_toshi_tomonatte', 's_machi_tomonatte'], OUJITE = ['s_hitsuyou_oujite', 's_level_oujite', 's_kibou_oujite', 's_nenrei_oujite'];
const J147 = [...'血圧科'], J148 = [...'危険保'], J149 = [...'平和争'], W52 = ['kensa', 'nyuuin', 'yatai', 'nami', 'jinkou', 'kaihatsu'];
function chapter212(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kensa'], ['kairanban'], 'naiuchini', NAIUCHI, [
    practise(choose({ tag: 'read', item: 'g:naiuchini', cols: 1, prompt: 'I’ll write it down BEFORE I forget: わすれない＿ メモして おきます', opts: [{ jp: 'うちに', ok: true }, { jp: 'あとで' }, { jp: 'たびに' }], ok: 'Correct. ないうちに: before it happens.', no: 'Before a change happens: ない-form + うちに.' })),
    choose({ tag: 'read', item: 'g:naiuchini', cols: 1, prompt: 'さめない うちに どうぞ. When should you eat?', opts: [{ jp: 'Now, while it’s hot', ok: true }, { jp: 'After it cools' }, { jp: 'Tomorrow' }], ok: 'Correct.', no: 'Before it gets cold: now.' })],
    sayIt({ id: 's_samenai_uchini', cue: 'You have cooked dinner for a guest. Tell them to please have it before it gets cold.', scene: 'checkup', text: true, item: 'g:naiuchini' }));
  if (n === 1) return gStep(['nyuuin'], ['kensa'], 'nikakawarazu', KAKAWARAZU2, [
    practise(choose({ tag: 'read', item: 'g:nikakawarazu', cols: 1, prompt: 'The match goes ahead WHATEVER the weather: てんきに＿、しあいは おこなわれます', opts: [{ jp: 'かかわらず', ok: true }, { jp: 'くらべて' }, { jp: 'ついて' }], ok: 'Correct. に かかわらず: regardless of.', no: 'It does not depend on the weather: に かかわらず.' })),
    choose({ tag: 'read', item: 'g:nikakawarazu', cols: 1, prompt: 'Which one means “despite”?', opts: [{ jp: 'にもかかわらず', ok: true }, { jp: 'にかかわらず' }], ok: 'Correct. にも makes it “despite”.', no: 'にもかかわらず is despite; にかかわらず is regardless of.' })],
    sayIt({ id: 's_nenrei_kakawarazu', cue: 'You are running a Japanese club. Tell people anyone can take part, regardless of age.', scene: 'hospitalbed', text: true, item: 'g:nikakawarazu' }));
  if (n === 2) return kanjiStep(J147, [...J144, ...J145, ...J146], [], [], base);
  return [
    practise(about('r_kensa', 'read', 'What did they say at the health check?', 'His blood pressure is high', ['He is fine', 'He is too thin'])), about('r_kensa', 'read', 'What did Kenji have?', 'A detailed test', ['An operation', 'A day off']),
    about('r_kensa', 'hear', 'When is it best to treat it?', 'Before it gets worse', ['Next year', 'Never']),
    dialogue('At the clinic.', [['Doctor', 'm', 's_wasurenai_uchini'], ['Kenji', 'm', 's_tenki_kakawarazu'], ['Mika', 'f', 's_furanai_uchini'], ['Kenji', 'm', 's_kekka_kakawarazu']]),
    ...shuffle<Card>([
      recallSound(pick(J147, 1)[0]), recallLetter(pick(J147, 1)[0]), writeKana(pick(J147, 1)[0], 'free'),
      spell('kensa', 'audio'), spell('nyuuin', 'pic'), spell('ketsuatsu', 'audio'),
      buildLine(pick(NAIUCHI, 1)[0], NAIUCHI, 'g:naiuchini'), meaningOf(pick(KAKAWARAZU2, 1)[0], KAKAWARAZU2, 'g:nikakawarazu'), buildLine(pick(KAKAWARAZU2, 1)[0], KAKAWARAZU2, 'g:nikakawarazu'),
    ]),
    sayIt({ id: 's_kurakunaranai_uchini2', cue: 'Last one: you’re hiking with a friend and the sun is low. Say let’s go home before it gets dark.', scene: 'park', text: true, item: 'g:naiuchini' }),
  ];
}
function chapter213(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['yatai'], ['nyuuin'], 'gatera', GATERA, [
    practise(choose({ tag: 'read', item: 'g:gatera', cols: 1, prompt: 'I strolled round the station ON MY WAY shopping: かいもの＿、えきまえを あるきました', opts: [{ jp: 'がてら', ok: true }, { jp: 'ばかり' }, { jp: 'しだい' }], ok: 'Correct. がてら: while at it.', no: 'Using one thing as a chance for another: がてら.' })),
    choose({ tag: 'read', item: 'g:gatera', cols: 1, prompt: 'Which verb usually follows がてら?', opts: [{ jp: 'A movement, like いく or よる', ok: true }, { jp: 'A feeling, like うれしい' }], ok: 'Correct.', no: 'がてら is usually followed by a movement.' })],
    sayIt({ id: 's_sanpo_gatera', cue: 'Your partner asks where you went this morning. Say you went to buy bread while out for a walk.', scene: 'foodstall', text: true, item: 'g:gatera' }));
  if (n === 1) return gStep(['nami'], ['yatai'], 'tatokorode', TOKORODE, [
    practise(choose({ tag: 'read', item: 'g:tatokorode', cols: 1, prompt: 'EVEN IF I apologise, they probably won’t forgive me: あやまった＿、ゆるして もらえないでしょう', opts: [{ jp: 'ところで', ok: true }, { jp: 'ところに' }, { jp: 'ところを' }], ok: 'Correct. たところで: even if (no use).', no: 'Even if you do it, it won’t help: たところで.' })),
    choose({ tag: 'read', item: 'g:tatokorode', cols: 1, prompt: 'いくら かんがえた ところで、こたえは でません. Is thinking more useful?', opts: [{ jp: 'No', ok: true }, { jp: 'Yes' }], ok: 'Correct.', no: 'たところで: it won’t help.' })],
    sayIt({ id: 's_itta_tokorode', cue: 'The concert started an hour ago. Tell your friend even if you go now, you won’t make it.', scene: 'bigwaves', text: true, item: 'g:tatokorode' }));
  if (n === 2) return kanjiStep(J148, [...J145, ...J146, ...J147], [], [], base);
  return [
    practise(about('r_yatai', 'read', 'Why did Aya go to the town?', 'A business trip', ['A holiday', 'A wedding'])), about('r_yatai', 'read', 'Where did she eat at night?', 'At a food stall', ['At her hotel', 'At a friend’s']),
    about('r_yatai', 'hear', 'Why couldn’t she swim?', 'The waves were high', ['It was too cold', 'She was tired']),
    dialogue('On the phone from the coast.', [['Aya', 'f', 's_shucchou_gatera'], ['Kenji', 'm', 's_isoida_tokorode'], ['Aya', 'f', 's_kaimono_gatera'], ['Kenji', 'm', 's_ayamatta_tokorode']]),
    ...shuffle<Card>([
      recallSound(pick(J148, 1)[0]), recallLetter(pick([...J147, ...J148], 1)[0]), writeKana(pick(J148, 1)[0], 'free'),
      spell('yatai', 'audio'), spell('nami', 'pic'), spell('hoken', 'audio'),
      buildLine(pick(GATERA, 1)[0], GATERA, 'g:gatera'), meaningOf(pick(TOKORODE, 1)[0], TOKORODE, 'g:tatokorode'), buildLine(pick(TOKORODE, 1)[0], TOKORODE, 'g:tatokorode'),
    ]),
    sayIt({ id: 's_kangaeta_tokorode', cue: 'Last one: your friend keeps worrying about a riddle. Say however much they think about it, they won’t find the answer.', scene: 'sea', text: true, item: 'g:tatokorode' }),
  ];
}
function chapter214(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['jinkou'], ['nami'], 'nitomonatte', TOMONATTE, [
    practise(choose({ tag: 'read', item: 'g:nitomonatte', cols: 1, prompt: 'WITH development, there is less nature: かいはつに＿、しぜんが すくなく なりました', opts: [{ jp: 'ともなって', ok: true }, { jp: 'かわって' }, { jp: 'とって' }], ok: 'Correct. に ともなって: one change brings another.', no: 'One change brings another: に ともなって.' })),
    choose({ tag: 'read', item: 'g:nitomonatte', cols: 1, prompt: 'Where would you most often hear に ともなって?', opts: [{ jp: 'On the news', ok: true }, { jp: 'Chatting with a close friend' }], ok: 'Correct. It is a little formal.', no: 'It is a little formal, common in news.' })],
    sayIt({ id: 's_jinkou_tomonatte', cue: 'Describe your grandparents’ village: as the population fell, so did the number of shops.', scene: 'oldschool', text: true, item: 'g:nitomonatte' }));
  if (n === 1) return gStep(['kaihatsu'], ['jinkou'], 'nioujite', OUJITE, [
    practise(choose({ tag: 'read', item: 'g:nioujite', cols: 1, prompt: 'The price differs ACCORDING TO age: ねんれいに＿、りょうきんが ちがいます', opts: [{ jp: 'おうじて', ok: true }, { jp: 'かかわらず' }, { jp: 'くわえて' }], ok: 'Correct. に おうじて: to suit.', no: 'It changes to fit age: に おうじて.' })),
    choose({ tag: 'read', item: 'g:nioujite', cols: 1, prompt: 'ひつように おうじて means…', opts: [{ jp: 'As needed', ok: true }, { jp: 'Never' }, { jp: 'Always' }], ok: 'Correct.', no: 'ひつように おうじて: as needed.' })],
    sayIt({ id: 's_level_oujite', cue: 'You work at a language school. Tell a new student they can choose a class to suit their level.', scene: 'cranes', text: true, item: 'g:nioujite' }));
  if (n === 2) return kanjiStep(J149, [...J146, ...J147, ...J148], [], [], base);
  return [
    practise(about('r_jinkou', 'read', 'What is happening in Mika’s home town?', 'The population is falling', ['It is growing fast', 'Nothing has changed'])), about('r_jinkou', 'read', 'What closed?', 'The school', ['The station', 'The hospital']),
    about('r_jinkou', 'hear', 'What will the town build as needed?', 'New houses', ['A new school', 'A big shop']),
    dialogue('Mika and her mother.', [['Mother', 'f', 's_toshi_tomonatte'], ['Mika', 'f', 's_kibou_oujite'], ['Mother', 'f', 's_machi_tomonatte'], ['Mika', 'f', 's_hitsuyou_oujite']]),
    ...shuffle<Card>([
      recallSound(pick(J149, 1)[0]), recallLetter(pick([...J148, ...J149], 1)[0]), writeKana(pick(J149, 1)[0], 'free'),
      spell('jinkou', 'audio'), spell('kaihatsu', 'pic'), spell('heiwa', 'audio'),
      buildLine(pick(TOMONATTE, 1)[0], TOMONATTE, 'g:nitomonatte'), meaningOf(pick(OUJITE, 1)[0], OUJITE, 'g:nioujite'), buildLine(pick(OUJITE, 1)[0], OUJITE, 'g:nioujite'),
    ]),
    sayIt({ id: 's_kaihatsu_tomonatte', cue: 'Last one: an old neighbour asks how the hill has changed. Say with development, there is less nature.', scene: 'hometown', text: true, item: 'g:nitomonatte' }),
  ];
}
function chapter215(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kensa', 'read', 'What was high?', 'Kenji’s blood pressure', ['His fever', 'His weight'])), q('r_kensa', 'read', 'Who should look after their body?', 'Everyone, whatever their age', ['Only old people', 'Only Kenji']),
    practise(q('r_yatai', 'read', 'Where was the town?', 'By the sea', ['In the mountains', 'In the city'])), q('r_yatai', 'read', 'What was dangerous?', 'Swimming in the high waves', ['The food stall', 'The road']),
    practise(q('r_jinkou', 'read', 'Whose home town is it?', 'Mika’s', ['Aya’s', 'Kenji’s'])), q('r_jinkou', 'read', 'What is the town drawing up?', 'A development plan', ['A festival', 'A new map']),
  ];
  if (n === 1) return [
    practise(q('r_kensa', 'hear', 'What did Kenji have after the health check?', 'A detailed test', ['A holiday', 'An operation'])), q('r_yatai', 'hear', 'When did Aya eat at the food stall?', 'At night', ['In the morning', 'At lunch']),
    practise(q('r_jinkou', 'hear', 'What happened as the population fell?', 'The school closed', ['The station grew', 'Prices went up'])), q('r_yatai', 'hear', 'Can Aya still swim?', 'No', ['Yes', 'Tomorrow']),
    meaningOf(pick(NAIUCHI, 1)[0], NAIUCHI, 'g:naiuchini'), meaningOf(pick(GATERA, 1)[0], GATERA, 'g:gatera'), meaningOf(pick(TOMONATTE, 1)[0], TOMONATTE, 'g:nitomonatte'), meaningOf(pick(OUJITE, 1)[0], OUJITE, 'g:nioujite'),
  ];
  if (n === 2) return [
    dialogue('Back together.', [['Kenji', 'm', 's_kisetsu_kakawarazu'], ['Aya', 'f', 's_omimai_gatera'], ['Mika', 'f', 's_nenrei_oujite'], ['Kenji', 'm', 's_samenai_uchini']]),
    practise(buildLine('s_furanai_uchini', NAIUCHI, 'g:naiuchini')), buildLine('s_tenki_kakawarazu', KAKAWARAZU2, 'g:nikakawarazu'), buildLine('s_toshi_tomonatte', TOMONATTE, 'g:nitomonatte'),
    sayIt({ id: 's_wasurenai_uchini', cue: 'A colleague gives you a phone number. Say you’ll write it down before you forget.', scene: 'office', text: true, item: 'g:naiuchini' }),
    sayIt({ id: 's_omimai_gatera', cue: 'Explain why you’re at Kenji’s door: you dropped by to see how he was doing.', scene: 'talk', text: true, item: 'g:gatera' }),
    sayIt({ id: 's_isoida_tokorode', cue: 'Your friend starts running for the train. Tell them even if you hurry, the train has already left.', scene: 'friends', text: true, item: 'g:tatokorode' }),
    sayIt({ id: 's_hitsuyou_oujite', cue: 'Play a manager: say you’ll add staff as needed.', scene: 'office', text: true, item: 'g:nioujite' }),
  ];
  const J = [...J147, ...J148, ...J149];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W52, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NAIUCHI, 1)[0], NAIUCHI, 'g:naiuchini'), meaningOf(pick(KAKAWARAZU2, 1)[0], KAKAWARAZU2, 'g:nikakawarazu'), buildLine(pick(GATERA, 1)[0], GATERA, 'g:gatera'), meaningOf(pick(TOKORODE, 1)[0], TOKORODE, 'g:tatokorode'),
      buildLine(pick(TOMONATTE, 1)[0], TOMONATTE, 'g:nitomonatte'), meaningOf(pick(OUJITE, 1)[0], OUJITE, 'g:nioujite'),
    ]),
    sayIt({ id: 's_kekka_kakawarazu', cue: 'Last one: you are interviewing someone for a job. Tell them whatever the result, you will be sure to contact them.', scene: 'office', text: true, item: 'g:nikakawarazu' }),
  ];
}

const TSUTSUARU = ['s_kawari_tsutsuaru', 's_fue_tsutsuaru', 's_naori_tsutsuaru', 's_kie_tsutsuaru'], SOTTE = ['s_keikaku_nisotte', 's_kawa_nisotte', 's_houshin_nisotte', 's_kibou_nisotte'];
const KAKETE = ['s_ryouri_nikaketewa', 's_bunshou_nikaketewa', 's_ashi_nikaketewa', 's_kikai_nikaketewa'], MASHI = ['s_kega_dakemashi', 's_shigoto_dakemashi', 's_ame_dakemashi', 's_nyuusen_dakemashi'];
const NISHITARA = ['s_sobo_nishitara', 's_kodomo_nishitara', 's_kaisha_nishitara', 's_neko_nishitara'], SHIKANAI = ['s_matsu_shikanai', 's_yaru_shikanai', 's_shisetsu_shikanai', 's_ayamaru_shikanai'];
const J150 = [...'望願然'], J151 = [...'突落付'], J152 = [...'戦労給'], W53 = ['houshin', 'kaikaku', 'nyuusen', 'shimekiri', 'kaigo', 'shisetsu'];
function chapter216(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['houshin'], ['kaihatsu'], 'tsutsuaru', TSUTSUARU, [
    practise(choose({ tag: 'read', item: 'g:tsutsuaru', cols: 1, prompt: 'The injury IS HEALING: けがは なおり＿ あります', opts: [{ jp: 'つつ', ok: true }, { jp: 'ながら' }, { jp: 'たり' }], ok: 'Correct. つつ ある: changing little by little.', no: 'A change in progress: ます-stem + つつ ある.' })),
    choose({ tag: 'read', item: 'g:tsutsuaru', cols: 1, prompt: 'Which kind of change suits つつ ある?', opts: [{ jp: 'A slow change, like customs disappearing', ok: true }, { jp: 'A sudden one, like a door slamming' }], ok: 'Correct.', no: 'つつ ある is for slow changes.' })],
    sayIt({ id: 's_kawari_tsutsuaru', cue: 'An old friend asks about your workplace. Say the company is changing right now.', scene: 'strategy', text: true, item: 'g:tsutsuaru' }));
  if (n === 1) return gStep(['kaikaku'], ['houshin'], 'nisotte', SOTTE, [
    practise(choose({ tag: 'read', item: 'g:nisotte', cols: 1, prompt: 'Cherry trees are blooming ALONG the river: かわに＿ さくらが さいて います', opts: [{ jp: 'そって', ok: true }, { jp: 'よって' }, { jp: 'かけて' }], ok: 'Correct. に そって: along.', no: 'Following a line: に そって.' })),
    choose({ tag: 'read', item: 'g:nisotte', cols: 1, prompt: 'おきゃくさんの きぼうに そって デザインしました. What guided the design?', opts: [{ jp: 'The customer’s wishes', ok: true }, { jp: 'The designer’s taste' }, { jp: 'The price' }], ok: 'Correct.', no: 'に そって: following the customer’s wishes.' })],
    sayIt({ id: 's_keikaku_nisotte', cue: 'Your team asks how to proceed. Tell them to go ahead according to the plan.', scene: 'reformchart', text: true, item: 'g:nisotte' }));
  if (n === 2) return kanjiStep(J150, [...J147, ...J148, ...J149], [], [], base);
  return [
    practise(about('r_houshin', 'read', 'What is happening at Kenji’s company?', 'It is changing', ['It is closing', 'Nothing'])), about('r_houshin', 'read', 'What got shorter?', 'Meetings', ['Holidays', 'Lunch breaks']),
    about('r_houshin', 'hear', 'What does Kenji think of the reform?', 'It’s a good change', ['It’s terrible', 'He doesn’t care']),
    dialogue('After the announcement.', [['Kenji', 'm', 's_houshin_nisotte'], ['Aya', 'f', 's_fue_tsutsuaru'], ['Kenji', 'm', 's_kie_tsutsuaru'], ['Aya', 'f', 's_kibou_nisotte']]),
    ...shuffle<Card>([
      recallSound(pick(J150, 1)[0]), recallLetter(pick(J150, 1)[0]), writeKana(pick(J150, 1)[0], 'free'),
      spell('houshin', 'audio'), spell('kaikaku', 'pic'), spell('nozomu', 'audio'),
      buildLine(pick(TSUTSUARU, 1)[0], TSUTSUARU, 'g:tsutsuaru'), meaningOf(pick(SOTTE, 1)[0], SOTTE, 'g:nisotte'), buildLine(pick(SOTTE, 1)[0], SOTTE, 'g:nisotte'),
    ]),
    sayIt({ id: 's_naori_tsutsuaru', cue: 'Last one: a friend asks about your sprained ankle. Say the injury is healing.', scene: 'park', text: true, item: 'g:tsutsuaru' }),
  ];
}
function chapter217(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nyuusen'], ['kaikaku'], 'nikaketewa', KAKETE, [
    practise(choose({ tag: 'read', item: 'g:nikaketewa', cols: 1, prompt: 'WHEN IT COMES TO machines, Kenji’s the one to ask: きかいに＿、ケンジに きくのが いちばんです', opts: [{ jp: 'かけては', ok: true }, { jp: 'とっては' }, { jp: 'よっては' }], ok: 'Correct. に かけては: when it comes to (a skill).', no: 'Praising a skill: に かけては.' })),
    choose({ tag: 'read', item: 'g:nikaketewa', cols: 1, prompt: 'Which ending fits: りょうりに かけては、…', opts: [{ jp: 'だれにも まけません', ok: true }, { jp: 'ぜんぜん できません' }], ok: 'Correct. It praises a skill.', no: 'に かけては is followed by something good.' })],
    sayIt({ id: 's_bunshou_nikaketewa', cue: 'Introduce Aya to a publisher: when it comes to writing, she’s the best.', scene: 'contestposter', text: true, item: 'g:nikaketewa' }));
  if (n === 1) return gStep(['shimekiri'], ['nyuusen'], 'dakemashi', MASHI, [
    practise(choose({ tag: 'read', item: 'g:dakemashi', cols: 1, prompt: 'It’s cold, but AT LEAST it isn’t raining: さむいけど、あめが ふって いない＿ ましです', opts: [{ jp: 'だけ', ok: true }, { jp: 'しか' }, { jp: 'ほど' }], ok: 'Correct. だけ ましだ: at least.', no: 'The one good thing: だけ ましだ.' })),
    choose({ tag: 'read', item: 'g:dakemashi', cols: 1, prompt: 'けがが なかった だけ ましです. How was the situation?', opts: [{ jp: 'Bad, but nobody was hurt', ok: true }, { jp: 'Perfect' }, { jp: 'Terrible, people were hurt' }], ok: 'Correct.', no: 'Bad overall, with one good thing.' })],
    sayIt({ id: 's_kega_dakemashi', cue: 'Your friend’s car was scratched in a small accident. Comfort them: at least nobody was hurt.', scene: 'deadlinecal', text: true, item: 'g:dakemashi' }));
  if (n === 2) return kanjiStep(J151, [...J148, ...J149, ...J150], [], [], base);
  return [
    practise(about('r_nyuusen', 'read', 'What did Aya enter?', 'A novel contest', ['A race', 'A cooking show'])), about('r_nyuusen', 'read', 'What did she do the day before the deadline?', 'She didn’t sleep', ['She went out', 'She gave up']),
    about('r_nyuusen', 'hear', 'What was the result?', 'She was selected', ['She won first place', 'She failed']),
    dialogue('The phone call.', [['Mika', 'f', 's_ryouri_nikaketewa'], ['Aya', 'f', 's_nyuusen_dakemashi'], ['Kenji', 'm', 's_kikai_nikaketewa'], ['Aya', 'f', 's_ame_dakemashi']]),
    ...shuffle<Card>([
      recallSound(pick(J151, 1)[0]), recallLetter(pick([...J150, ...J151], 1)[0]), writeKana(pick(J151, 1)[0], 'free'),
      spell('nyuusen', 'audio'), spell('shimekiri', 'pic'), spell('totsuzen', 'audio'),
      buildLine(pick(KAKETE, 1)[0], KAKETE, 'g:nikaketewa'), meaningOf(pick(MASHI, 1)[0], MASHI, 'g:dakemashi'), buildLine(pick(MASHI, 1)[0], MASHI, 'g:dakemashi'),
    ]),
    sayIt({ id: 's_shigoto_dakemashi', cue: 'Last one: a friend asks about your new job. Say the pay is low, but at least you have a job.', scene: 'office', text: true, item: 'g:dakemashi' }),
  ];
}
function chapter218(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kaigo'], ['shimekiri'], 'nishitara', NISHITARA, [
    practise(choose({ tag: 'read', item: 'g:nishitara', cols: 1, prompt: 'FROM a child’s POINT OF VIEW, grown-up talk is probably boring: こどもに＿、おとなの はなしは つまらないでしょう', opts: [{ jp: 'したら', ok: true }, { jp: 'くらべて' }, { jp: 'そって' }], ok: 'Correct. に したら: from someone’s point of view.', no: 'Imagining someone else’s view: に したら.' })),
    choose({ tag: 'read', item: 'g:nishitara', cols: 1, prompt: 'Can you say わたしに したら about yourself?', opts: [{ jp: 'Not usually: it’s for other people', ok: true }, { jp: 'Yes, it’s the normal way' }], ok: 'Correct.', no: 'に したら is for imagining other people’s feelings.' })],
    sayIt({ id: 's_sobo_nishitara', cue: 'Talk to your mother about grandma moving: for her, leaving her home must be lonely.', scene: 'wheelchair', text: true, item: 'g:nishitara' }));
  if (n === 1) return gStep(['shisetsu'], ['kaigo'], 'shikanai', SHIKANAI, [
    practise(choose({ tag: 'read', item: 'g:shikanai', cols: 1, prompt: 'It’s my fault, so ALL I CAN DO is apologise: わたしが わるいので、あやまる＿ ありません', opts: [{ jp: 'しか', ok: true }, { jp: 'だけ' }, { jp: 'ばかり' }], ok: 'Correct. しか ない: no choice but.', no: 'Only one thing left: しか ない.' })),
    choose({ tag: 'read', item: 'g:shikanai', cols: 1, prompt: 'Which means the same as しか ない but sounds more formal?', opts: [{ jp: 'ほかない', ok: true }, { jp: 'わけがない' }], ok: 'Correct.', no: 'ほかない is the formal version.' })],
    sayIt({ id: 's_yaru_shikanai', cue: 'Your team is nervous before the big launch. Say you’ve come this far; there’s nothing to do but go for it.', scene: 'carehome', text: true, item: 'g:shikanai' }));
  if (n === 2) return kanjiStep(J152, [...J149, ...J150, ...J151], [], [], base);
  return [
    practise(about('r_kaigo', 'read', 'What has become hard for Mika’s grandmother?', 'Living alone', ['Cooking', 'Sleeping'])), about('r_kaigo', 'read', 'What did the family decide?', 'To ask a care home', ['To move in with her', 'To do nothing']),
    about('r_kaigo', 'hear', 'How often will Mika visit?', 'Every week', ['Every year', 'Every day']),
    dialogue('The family talks.', [['Mother', 'f', 's_kaisha_nishitara'], ['Mika', 'f', 's_shisetsu_shikanai'], ['Father', 'm', 's_kodomo_nishitara'], ['Mika', 'f', 's_matsu_shikanai']]),
    ...shuffle<Card>([
      recallSound(pick(J152, 1)[0]), recallLetter(pick([...J151, ...J152], 1)[0]), writeKana(pick(J152, 1)[0], 'free'),
      spell('kaigo', 'audio'), spell('shisetsu', 'pic'), spell('roudou', 'audio'),
      buildLine(pick(NISHITARA, 1)[0], NISHITARA, 'g:nishitara'), meaningOf(pick(SHIKANAI, 1)[0], SHIKANAI, 'g:shikanai'), buildLine(pick(SHIKANAI, 1)[0], SHIKANAI, 'g:shikanai'),
    ]),
    sayIt({ id: 's_neko_nishitara', cue: 'Last one: your cat hides under the bed on moving day. Joke that from the cat’s point of view, moving is a nuisance.', scene: 'home', text: true, item: 'g:nishitara' }),
  ];
}
function chapter219(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_houshin', 'read', 'Whose policy changed things?', 'The new president’s', ['Kenji’s', 'The section chief’s'])), q('r_houshin', 'read', 'Does everyone like the reform?', 'No, some oppose it', ['Yes, everyone', 'Nobody knows about it']),
    practise(q('r_nyuusen', 'read', 'Was Aya first?', 'No, but she was selected', ['Yes', 'She was last'])), q('r_nyuusen', 'read', 'What did Aya gain?', 'Confidence in her writing', ['Money', 'A new job']),
    practise(q('r_kaigo', 'read', 'Who decided about the care home?', 'The family, together', ['Mika alone', 'The doctor'])), q('r_kaigo', 'read', 'How must it feel for the grandmother?', 'Lonely', ['Exciting', 'Boring']),
  ];
  if (n === 1) return [
    practise(q('r_houshin', 'hear', 'What got shorter at Kenji’s company?', 'Meetings', ['The working day', 'Lunch'])), q('r_nyuusen', 'hear', 'What did Aya enter?', 'A novel contest', ['A speech contest', 'A photo contest']),
    practise(q('r_kaigo', 'hear', 'Where will the grandmother live?', 'In a care home', ['With Mika', 'In the hospital'])), q('r_nyuusen', 'hear', 'Did Aya sleep before the deadline?', 'No', ['Yes, well', 'A little']),
    meaningOf(pick(TSUTSUARU, 1)[0], TSUTSUARU, 'g:tsutsuaru'), meaningOf(pick(KAKETE, 1)[0], KAKETE, 'g:nikaketewa'), meaningOf(pick(NISHITARA, 1)[0], NISHITARA, 'g:nishitara'), meaningOf(pick(SHIKANAI, 1)[0], SHIKANAI, 'g:shikanai'),
  ];
  if (n === 2) return [
    dialogue('Sunday at the care home.', [['Mika', 'f', 's_kawa_nisotte'], ['Kenji', 'm', 's_ashi_nikaketewa'], ['Aya', 'f', 's_kega_dakemashi'], ['Mika', 'f', 's_sobo_nishitara']]),
    practise(buildLine('s_fue_tsutsuaru', TSUTSUARU, 'g:tsutsuaru')), buildLine('s_houshin_nisotte', SOTTE, 'g:nisotte'), buildLine('s_ayamaru_shikanai', SHIKANAI, 'g:shikanai'),
    sayIt({ id: 's_kie_tsutsuaru', cue: 'Talk about your home country: old customs are disappearing.', scene: 'talk', text: true, item: 'g:tsutsuaru' }),
    sayIt({ id: 's_ryouri_nikaketewa', cue: 'Boast a little at a party: when it comes to cooking, you’re second to none.', scene: 'friends', text: true, item: 'g:nikaketewa' }),
    sayIt({ id: 's_nyuusen_dakemashi', cue: 'Play Aya: you didn’t win first place, but at least you were selected.', scene: 'contestposter', text: true, item: 'g:dakemashi' }),
    sayIt({ id: 's_matsu_shikanai', cue: 'The train is delayed. Tell your friend there’s nothing for it but to wait.', scene: 'station', text: true, item: 'g:shikanai' }),
  ];
  const J = [...J150, ...J151, ...J152];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W53, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TSUTSUARU, 1)[0], TSUTSUARU, 'g:tsutsuaru'), meaningOf(pick(SOTTE, 1)[0], SOTTE, 'g:nisotte'), buildLine(pick(KAKETE, 1)[0], KAKETE, 'g:nikaketewa'), meaningOf(pick(MASHI, 1)[0], MASHI, 'g:dakemashi'),
      buildLine(pick(NISHITARA, 1)[0], NISHITARA, 'g:nishitara'), meaningOf(pick(SHIKANAI, 1)[0], SHIKANAI, 'g:shikanai'),
    ]),
    sayIt({ id: 's_kibou_nisotte', cue: 'Last one: a client asks about the new logo. Say you designed it to match their wishes.', scene: 'office', text: true, item: 'g:nisotte' }),
  ];
}

const IRAI = ['s_kite_irai', 's_kossetsu_irai', 's_sotsugyou_irai', 's_haisha_irai'], TEMADE = ['s_shakkin_temade', 's_kezutte_made', 's_uso_temade', 's_narande_made'];
const KAIGA = ['s_ganbatta_kai', 's_matta_kai', 's_benkyou_kai', 's_kita_kai'], SHIDAIDE = ['s_doryoku_shidaide', 's_tenki_shidaide', 's_kangaekata_shidaide', 's_yosan_shidaide'];
const HODONAI = ['s_ryokou_hodo', 's_haha_hodo', 's_fuyu_hodo', 's_kenkou_hodo'], TOITTA = ['s_sushi_toitta', 's_nara_toitta', 's_shouyu_toitta', 's_tenisu_toitta'];
const J153 = [...'歯指鼻'], J154 = [...'髪腕背'], J155 = [...'甘辛苦'], W54 = ['mushiba', 'masui', 'biyouin', 'imechen', 'reshipi', 'choumiryou'];
function chapter220(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mushiba'], ['shisetsu'], 'teirai', IRAI, [
    practise(choose({ tag: 'read', item: 'g:teirai', cols: 1, prompt: 'I haven’t seen him EVER SINCE we graduated: そつぎょうして＿、かれには あって いません', opts: [{ jp: 'いらい', ok: true }, { jp: 'までに' }, { jp: 'うちに' }], ok: 'Correct. ていらい: ever since.', no: 'A state since one event: て-form + いらい.' })),
    choose({ tag: 'read', item: 'g:teirai', cols: 1, prompt: 'Which fits ていらい best?', opts: [{ jp: 'A big change still true now', ok: true }, { jp: 'Something that happened once yesterday' }], ok: 'Correct.', no: 'ていらい is for a lasting change.' })],
    sayIt({ id: 's_kite_irai', cue: 'A new friend asks about your Japanese. Say ever since you came to Japan, you’ve spoken it every day.', scene: 'toothache', text: true, item: 'g:teirai' }));
  if (n === 1) return gStep(['masui'], ['mushiba'], 'temade', TEMADE, [
    practise(choose({ tag: 'read', item: 'g:temade', cols: 1, prompt: 'I studied so hard I EVEN cut into my sleep: ねる じかんを けずって＿、べんきょうしました', opts: [{ jp: 'まで', ok: true }, { jp: 'から' }, { jp: 'だけ' }], ok: 'Correct. てまで: going so far as.', no: 'An extreme: て-form + まで.' })),
    choose({ tag: 'read', item: 'g:temade', cols: 1, prompt: 'しゃっきんを して まで、くるまを かいたくないです. Will the speaker borrow money?', opts: [{ jp: 'No', ok: true }, { jp: 'Yes' }], ok: 'Correct. Not worth that much.', no: 'Negative てまで: not worth going that far.' })],
    sayIt({ id: 's_narande_made', cue: 'Tell a friend about the famous ramen shop: you went as far as queuing three hours to eat it.', scene: 'dentistchair', text: true, item: 'g:temade' }));
  if (n === 2) return kanjiStep(J153, [...J150, ...J151, ...J152], [], [], base);
  return [
    practise(about('r_mushiba', 'read', 'Why did Kenji go to the dentist?', 'His tooth hurt', ['For a check-up', 'He lost a tooth'])), about('r_mushiba', 'read', 'What was wrong?', 'A cavity', ['A broken tooth', 'Nothing']),
    about('r_mushiba', 'hear', 'What has Kenji hardly eaten since?', 'Sweet things', ['Meat', 'Rice']),
    dialogue('At the dentist.', [['Dentist', 'm', 's_haisha_irai'], ['Kenji', 'm', 's_uso_temade'], ['Mika', 'f', 's_sotsugyou_irai'], ['Kenji', 'm', 's_shakkin_temade']]),
    ...shuffle<Card>([
      recallSound(pick(J153, 1)[0]), recallLetter(pick(J153, 1)[0]), writeKana(pick(J153, 1)[0], 'free'),
      spell('mushiba', 'audio'), spell('masui', 'pic'), spell('yubi', 'audio'),
      buildLine(pick(IRAI, 1)[0], IRAI, 'g:teirai'), meaningOf(pick(TEMADE, 1)[0], TEMADE, 'g:temade'), buildLine(pick(TEMADE, 1)[0], TEMADE, 'g:temade'),
    ]),
    sayIt({ id: 's_kossetsu_irai', cue: 'Last one: your running club asks where you’ve been. Say you haven’t run since you broke your leg.', scene: 'park', text: true, item: 'g:teirai' }),
  ];
}
function chapter221(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['biyouin'], ['masui'], 'kaigaaru', KAIGA, [
    practise(choose({ tag: 'read', item: 'g:kaigaaru', cols: 1, prompt: 'It was WORTH coming all this way: とおくから きた＿ ありました', opts: [{ jp: 'かいが', ok: true }, { jp: 'ことが' }, { jp: 'はずが' }], ok: 'Correct. かいが ある: worth it.', no: 'Effort that paid off: かいが ある.' })),
    choose({ tag: 'read', item: 'g:kaigaaru', cols: 1, prompt: 'べんきょうした かいが あって… What happened?', opts: [{ jp: 'I passed', ok: true }, { jp: 'I failed' }, { jp: 'I forgot everything' }], ok: 'Correct.', no: 'かいが あって: it paid off.' })],
    sayIt({ id: 's_ganbatta_kai', cue: 'You just finished your first marathon. Say all that effort was worth it.', scene: 'salon', text: true, item: 'g:kaigaaru' }));
  if (n === 1) return gStep(['imechen'], ['biyouin'], 'shidaide', SHIDAIDE, [
    practise(choose({ tag: 'read', item: 'g:shidaide', cols: 1, prompt: 'We’ll choose the room DEPENDING ON the budget: よさん＿、へやを えらびます', opts: [{ jp: 'しだいで', ok: true }, { jp: 'しだい' }, { jp: 'ばかりで' }], ok: 'Correct. noun + しだいで: depending on.', no: 'It depends on the budget: しだいで.' })),
    choose({ tag: 'read', item: 'g:shidaide', cols: 1, prompt: 'つきしだい、れんらくします uses しだい to mean…', opts: [{ jp: 'As soon as', ok: true }, { jp: 'Depending on' }], ok: 'Correct. After a verb, しだい means as soon as.', no: 'Verb + しだい: as soon as. Noun + しだいで: depending on.' })],
    sayIt({ id: 's_tenki_shidaide', cue: 'Your friend asks about Sunday’s hike. Say you’ll decide depending on the weather.', scene: 'mirrorcut', text: true, item: 'g:shidaide' }));
  if (n === 2) return kanjiStep(J154, [...J151, ...J152, ...J153], [], [], base);
  return [
    practise(about('r_imechen', 'read', 'What did Aya do at the salon?', 'Had her hair cut short', ['Dyed her hair', 'Grew her hair'])), about('r_imechen', 'read', 'How long did she wait?', 'An hour', ['Five minutes', 'All day']),
    about('r_imechen', 'hear', 'What do her friends say?', 'The makeover is a huge success', ['It was a mistake', 'They prefer long hair']),
    dialogue('After the salon.', [['Aya', 'f', 's_matta_kai'], ['Mika', 'f', 's_kangaekata_shidaide'], ['Kenji', 'm', 's_benkyou_kai'], ['Aya', 'f', 's_doryoku_shidaide']]),
    ...shuffle<Card>([
      recallSound(pick(J154, 1)[0]), recallLetter(pick([...J153, ...J154], 1)[0]), writeKana(pick(J154, 1)[0], 'free'),
      spell('biyouin', 'audio'), spell('imechen', 'pic'), spell('ude', 'audio'),
      buildLine(pick(KAIGA, 1)[0], KAIGA, 'g:kaigaaru'), meaningOf(pick(SHIDAIDE, 1)[0], SHIDAIDE, 'g:shidaide'), buildLine(pick(SHIDAIDE, 1)[0], SHIDAIDE, 'g:shidaide'),
    ]),
    sayIt({ id: 's_yosan_shidaide', cue: 'Last one: an estate agent asks which flat you want. Say you’ll choose depending on the budget.', scene: 'office', text: true, item: 'g:shidaide' }),
  ];
}
function chapter222(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['reshipi'], ['imechen'], 'hodonai', HODONAI, [
    practise(choose({ tag: 'read', item: 'g:hodonai', cols: 1, prompt: 'There’s NOTHING AS fun AS travelling: りょこう＿ たのしい ことは ありません', opts: [{ jp: 'ほど', ok: true }, { jp: 'より' }, { jp: 'まで' }], ok: 'Correct. ほど … は ない: nothing is as … as.', no: 'The most: A ほど … は ない.' })),
    choose({ tag: 'read', item: 'g:hodonai', cols: 1, prompt: 'けんこう ほど たいせつな ものは ありません. What matters most?', opts: [{ jp: 'Health', ok: true }, { jp: 'Money' }, { jp: 'Work' }], ok: 'Correct.', no: 'Nothing is as important as health.' })],
    sayIt({ id: 's_haha_hodo', cue: 'Your friend praises a restaurant. Say nothing tastes as good as your mother’s cooking.', scene: 'recipebook', text: true, item: 'g:hodonai' }));
  if (n === 1) return gStep(['choumiryou'], ['reshipi'], 'toitta', TOITTA, [
    practise(choose({ tag: 'read', item: 'g:toitta', cols: 1, prompt: 'I’m good at sports SUCH AS tennis and football: テニスや サッカー＿ スポーツが とくいです', opts: [{ jp: 'といった', ok: true }, { jp: 'として' }, { jp: 'といっても' }], ok: 'Correct. といった: such as.', no: 'Examples of a group: A や B といった.' })),
    choose({ tag: 'read', item: 'g:toitta', cols: 1, prompt: 'Which is more formal?', opts: [{ jp: 'すしや てんぷら といった りょうり', ok: true }, { jp: 'すしとか てんぷらとか' }], ok: 'Correct.', no: 'といった is a little more formal.' })],
    sayIt({ id: 's_sushi_toitta', cue: 'A visitor asks what you like about Japan. Say you like Japanese food such as sushi and tempura.', scene: 'spices', text: true, item: 'g:toitta' }));
  if (n === 2) return kanjiStep(J155, [...J152, ...J153, ...J154], [], [], base);
  return [
    practise(about('r_reshipi', 'read', 'What is Mika doing?', 'Taking a cooking class', ['Opening a restaurant', 'Writing a recipe book'])), about('r_reshipi', 'read', 'What did she learn to use?', 'Seasonings like soy sauce and miso', ['Knives', 'An oven']),
    about('r_reshipi', 'hear', 'What changes the taste?', 'How you make it', ['The price', 'The plate']),
    dialogue('In the kitchen.', [['Teacher', 'f', 's_shouyu_toitta'], ['Mika', 'f', 's_fuyu_hodo'], ['Teacher', 'f', 's_kenkou_hodo'], ['Mika', 'f', 's_nara_toitta']]),
    ...shuffle<Card>([
      recallSound(pick(J155, 1)[0]), recallLetter(pick([...J154, ...J155], 1)[0]), writeKana(pick(J155, 1)[0], 'free'),
      spell('reshipi', 'audio'), spell('choumiryou', 'pic'), spell('nigai', 'audio'),
      buildLine(pick(HODONAI, 1)[0], HODONAI, 'g:hodonai'), meaningOf(pick(TOITTA, 1)[0], TOITTA, 'g:toitta'), buildLine(pick(TOITTA, 1)[0], TOITTA, 'g:toitta'),
    ]),
    sayIt({ id: 's_ryokou_hodo', cue: 'Last one: a colleague asks about your hobby. Say there’s nothing as fun as travelling.', scene: 'friends', text: true, item: 'g:hodonai' }),
  ];
}
function chapter223(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_mushiba', 'read', 'What did the dentist do first?', 'Gave an anaesthetic', ['Pulled the tooth', 'Sent him home'])), q('r_mushiba', 'read', 'What did Kenji realise?', 'Nothing is as important as health', ['Dentists are scary', 'Sweets are cheap']),
    practise(q('r_imechen', 'read', 'Where did Aya go?', 'A hair salon', ['A dentist', 'A cooking class'])), q('r_imechen', 'read', 'Why did she wait?', 'She couldn’t get a booking', ['The stylist was late', 'She was early']),
    practise(q('r_reshipi', 'read', 'What are the teacher’s recipes like?', 'Simple', ['Very difficult', 'Expensive'])), q('r_reshipi', 'read', 'Whose class is it?', 'Mika’s cooking class', ['Aya’s writing class', 'Kenji’s gym']),
  ];
  if (n === 1) return [
    practise(q('r_mushiba', 'hear', 'What was wrong with Kenji’s tooth?', 'A cavity', ['It was loose', 'Nothing'])), q('r_imechen', 'hear', 'Was waiting worth it?', 'Yes', ['No', 'She left']),
    practise(q('r_reshipi', 'hear', 'Which seasonings did Mika learn about?', 'Soy sauce and miso', ['Salt and pepper', 'Sugar and vinegar'])), q('r_imechen', 'hear', 'How did Aya change her hair?', 'Cut it short', ['Dyed it red', 'Grew it long']),
    meaningOf(pick(IRAI, 1)[0], IRAI, 'g:teirai'), meaningOf(pick(KAIGA, 1)[0], KAIGA, 'g:kaigaaru'), meaningOf(pick(HODONAI, 1)[0], HODONAI, 'g:hodonai'), meaningOf(pick(TOITTA, 1)[0], TOITTA, 'g:toitta'),
  ];
  if (n === 2) return [
    dialogue('Saturday lunch.', [['Kenji', 'm', 's_kite_irai'], ['Aya', 'f', 's_kita_kai'], ['Mika', 'f', 's_tenisu_toitta'], ['Kenji', 'm', 's_kezutte_made']]),
    practise(buildLine('s_sotsugyou_irai', IRAI, 'g:teirai')), buildLine('s_kangaekata_shidaide', SHIDAIDE, 'g:shidaide'), buildLine('s_fuyu_hodo', HODONAI, 'g:hodonai'),
    sayIt({ id: 's_uso_temade', cue: 'A colleague suggests calling in sick to go to the beach. Say you don’t want a day off badly enough to lie for it.', scene: 'office', text: true, item: 'g:temade' }),
    sayIt({ id: 's_matta_kai', cue: 'You finally got into the famous café. Say it was worth waiting three hours.', scene: 'cafe', text: true, item: 'g:kaigaaru' }),
    sayIt({ id: 's_doryoku_shidaide', cue: 'Encourage a nervous student: anyone can get better, depending on effort.', scene: 'talk', text: true, item: 'g:shidaide' }),
    sayIt({ id: 's_shouyu_toitta', cue: 'Explain Japanese cooking to a friend: you use seasonings such as soy sauce and miso.', scene: 'spices', text: true, item: 'g:toitta' }),
  ];
  const J = [...J153, ...J154, ...J155];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W54, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(IRAI, 1)[0], IRAI, 'g:teirai'), meaningOf(pick(TEMADE, 1)[0], TEMADE, 'g:temade'), buildLine(pick(KAIGA, 1)[0], KAIGA, 'g:kaigaaru'), meaningOf(pick(SHIDAIDE, 1)[0], SHIDAIDE, 'g:shidaide'),
      buildLine(pick(HODONAI, 1)[0], HODONAI, 'g:hodonai'), meaningOf(pick(TOITTA, 1)[0], TOITTA, 'g:toitta'),
    ]),
    sayIt({ id: 's_kenkou_hodo', cue: 'Last one: a friend is working too hard. Tell them nothing is as important as health.', scene: 'friends', text: true, item: 'g:hodonai' }),
  ];
}

const DOKORO = ['s_ryokou_dokoro', 's_shiken_dokoro', 's_netsu_dokoro', 's_terebi_dokoro'], SAKIDATTE = ['s_hatsubai_saki', 's_shuppatsu_saki', 's_kaigi_saki', 's_kouji_saki'];
const KAGIRAZU = ['s_wakamono_kagirazu', 's_nihon_kagirazu', 's_doyou_kagirazu', 's_hon_kagirazu'], KARASURU = ['s_kaoiro_karasuru', 's_nimotsu_karasuru', 's_koe_karasuru', 's_kotoba_karasuru'];
const WATATTE = ['s_mikka_watatte', 's_juunen_watatte', 's_zenkoku_watatte', 's_nijikan_watatte'], KOTONINATTE = ['s_gomi_kotoni', 's_petto_kotoni', 's_yoru_kotoni', 's_raishuu_kotoni'];
const J156 = [...'肩腰骨'], J157 = [...'箱棚壁'], J158 = [...'床鏡鳴'], W55 = ['hatsubai', 'katakori', 'nizukuri', 'gyousha', 'kanrinin', 'souon'];
function chapter224(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hatsubai'], ['choumiryou'], 'dokorodewanai', DOKORO, [
    practise(choose({ tag: 'read', item: 'g:dokorodewanai', cols: 1, prompt: 'I had a fever, so work was OUT OF THE QUESTION: ねつが あって、しごと＿ ありませんでした', opts: [{ jp: 'どころでは', ok: true }, { jp: 'どころか' }, { jp: 'ばかりでは' }], ok: 'Correct. どころでは ない: no room for it now.', no: 'No time or room for it: どころでは ない.' })),
    choose({ tag: 'read', item: 'g:dokorodewanai', cols: 1, prompt: 'しけんの まえで、あそぶ どころでは ない. Will the speaker go out tonight?', opts: [{ jp: 'No', ok: true }, { jp: 'Yes' }], ok: 'Correct. Playing is out of the question.', no: 'どころでは ない: out of the question.' })],
    sayIt({ id: 's_ryokou_dokoro', cue: 'A friend invites you on a weekend trip. Say you’re so busy that a trip is out of the question.', scene: 'launchstage', text: true, item: 'g:dokorodewanai' }));
  if (n === 1) return gStep(['katakori'], ['hatsubai'], 'nisakidatte', SAKIDATTE, [
    practise(choose({ tag: 'read', item: 'g:nisakidatte', cols: 1, prompt: 'Please check your passport BEFORE departure: しゅっぱつ＿、パスポートを かくにんして ください', opts: [{ jp: 'に さきだって', ok: true }, { jp: 'に かぎらず' }, { jp: 'に わたって' }], ok: 'Correct. に さきだって: prior to.', no: 'Done before an event: に さきだって.' })),
    choose({ tag: 'read', item: 'g:nisakidatte', cols: 1, prompt: 'Where would you most likely see に さきだって?', opts: [{ jp: 'An official announcement', ok: true }, { jp: 'A chat with a close friend' }], ok: 'Correct. It is formal.', no: 'It is formal, for notices and plans.' })],
    sayIt({ id: 's_kaigi_saki', cue: 'You are chairing a meeting. Announce that you’ll hand out the documents ahead of it.', scene: 'stiffneck', text: true, item: 'g:nisakidatte' }));
  if (n === 2) return kanjiStep(J156, [...J153, ...J154, ...J155], [], [], base);
  return [
    practise(about('r_hatsubai', 'read', 'What is Kenji’s company doing next month?', 'Releasing a new product', ['Moving office', 'Closing down'])), about('r_hatsubai', 'read', 'What happens before the release?', 'A launch event', ['A party', 'A holiday']),
    about('r_hatsubai', 'hear', 'What is wrong with Kenji?', 'His shoulders are very stiff', ['He has a fever', 'He broke a bone']),
    dialogue('In the office at night.', [['Boss', 'm', 's_hatsubai_saki'], ['Kenji', 'm', 's_terebi_dokoro'], ['Aya', 'f', 's_shuppatsu_saki'], ['Kenji', 'm', 's_shiken_dokoro']]),
    ...shuffle<Card>([
      recallSound(pick(J156, 1)[0]), recallLetter(pick(J156, 1)[0]), writeKana(pick(J156, 1)[0], 'free'),
      spell('hatsubai', 'audio'), spell('katakori', 'pic'), spell('hone', 'audio'),
      buildLine(pick(DOKORO, 1)[0], DOKORO, 'g:dokorodewanai'), meaningOf(pick(SAKIDATTE, 1)[0], SAKIDATTE, 'g:nisakidatte'), buildLine(pick(SAKIDATTE, 1)[0], SAKIDATTE, 'g:nisakidatte'),
    ]),
    sayIt({ id: 's_netsu_dokoro', cue: 'Last one: your boss asks why you didn’t reply yesterday. Say you had a fever, so work was out of the question.', scene: 'office', text: true, item: 'g:dokorodewanai' }),
  ];
}
function chapter225(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nizukuri'], ['katakori'], 'nikagirazu', KAGIRAZU, [
    practise(choose({ tag: 'read', item: 'g:nikagirazu', cols: 1, prompt: 'It’s crowded NOT ONLY on Saturdays: どようびに＿、へいじつも こんで います', opts: [{ jp: 'かぎらず', ok: true }, { jp: 'さきだって' }, { jp: 'わたって' }], ok: 'Correct. に かぎらず: not only.', no: 'Not limited to this: に かぎらず.' })),
    choose({ tag: 'read', item: 'g:nikagirazu', cols: 1, prompt: 'にほんに かぎらず、どこの くにでも ゴミの もんだいが あります. Where is there a rubbish problem?', opts: [{ jp: 'Everywhere', ok: true }, { jp: 'Only in Japan' }, { jp: 'Nowhere' }], ok: 'Correct.', no: 'Not just Japan: every country.' })],
    sayIt({ id: 's_hon_kagirazu', cue: 'A friend helping you pack says to throw things away. Say not just books: old things are hard to throw away.', scene: 'boxpacking', text: true, item: 'g:nikagirazu' }));
  if (n === 1) return gStep(['gyousha'], ['nizukuri'], 'karasuruto', KARASURU, [
    practise(choose({ tag: 'read', item: 'g:karasuruto', cols: 1, prompt: 'JUDGING FROM his voice, Kenji has a cold: こえ＿、ケンジさんは かぜを ひいて いる', opts: [{ jp: 'から すると', ok: true }, { jp: 'に かぎらず' }, { jp: 'どころでは' }], ok: 'Correct. から すると: judging from.', no: 'A clue for a guess: から すると.' })),
    choose({ tag: 'read', item: 'g:karasuruto', cols: 1, prompt: 'かおいろ から すると、かなり つかれて いる ようです. What is the clue?', opts: [{ jp: 'Their colour', ok: true }, { jp: 'Their voice' }, { jp: 'Their words' }], ok: 'Correct.', no: 'かおいろ: the colour of your face.' })],
    sayIt({ id: 's_kaoiro_karasuru', cue: 'Your colleague looks pale. Say judging from their colour, they seem very tired.', scene: 'movers', text: true, item: 'g:karasuruto' }));
  if (n === 2) return kanjiStep(J157, [...J154, ...J155, ...J156], [], [], base);
  return [
    practise(about('r_nizukuri', 'read', 'When is Mika moving?', 'Next week', ['Tomorrow', 'Next year'])), about('r_nizukuri', 'read', 'What does she find hard?', 'Throwing old things away', ['Finding a flat', 'Carrying boxes']),
    about('r_nizukuri', 'hear', 'Who will move the heavy things?', 'A moving company', ['Kenji', 'Her mother']),
    dialogue('Packing day.', [['Mika', 'f', 's_nimotsu_karasuru'], ['Aya', 'f', 's_wakamono_kagirazu'], ['Kenji', 'm', 's_koe_karasuru'], ['Mika', 'f', 's_doyou_kagirazu']]),
    ...shuffle<Card>([
      recallSound(pick(J157, 1)[0]), recallLetter(pick([...J156, ...J157], 1)[0]), writeKana(pick(J157, 1)[0], 'free'),
      spell('nizukuri', 'audio'), spell('gyousha', 'pic'), spell('tana', 'audio'),
      buildLine(pick(KAGIRAZU, 1)[0], KAGIRAZU, 'g:nikagirazu'), meaningOf(pick(KARASURU, 1)[0], KARASURU, 'g:karasuruto'), buildLine(pick(KARASURU, 1)[0], KARASURU, 'g:karasuruto'),
    ]),
    sayIt({ id: 's_kotoba_karasuru', cue: 'Last one: a friend wonders where a new colleague is from. Say judging from the way she talks, she’s probably from Kansai.', scene: 'friends', text: true, item: 'g:karasuruto' }),
  ];
}
function chapter226(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kanrinin'], ['gyousha'], 'kotoninatteiru', KOTONINATTE, [
    practise(choose({ tag: 'read', item: 'g:kotoninatteiru', cols: 1, prompt: 'Pets AREN’T ALLOWED here (it’s the rule): ペットを かっては いけない＿ います', opts: [{ jp: 'ことに なって', ok: true }, { jp: 'ことに して' }, { jp: 'ように なって' }], ok: 'Correct. ことに なって いる: it’s the rule.', no: 'A standing rule: ことに なって いる.' })),
    choose({ tag: 'read', item: 'g:kotoninatteiru', cols: 1, prompt: 'らいしゅう、かんりにんと あう ことに なって います. What does this mean?', opts: [{ jp: 'The meeting is already arranged', ok: true }, { jp: 'I just decided it myself' }], ok: 'Correct.', no: 'ことに なって いる: already arranged.' })],
    sayIt({ id: 's_gomi_kotoni', cue: 'A new neighbour asks about rubbish. Say it’s supposed to go out by eight in the morning.', scene: 'caretaker', text: true, item: 'g:kotoninatteiru' }));
  if (n === 1) return gStep(['souon'], ['kanrinin'], 'niwatatte', WATATTE, [
    practise(choose({ tag: 'read', item: 'g:niwatatte', cols: 1, prompt: 'It will rain ACROSS the whole country: ぜんこくに＿、あめが ふるでしょう', opts: [{ jp: 'わたって', ok: true }, { jp: 'かぎらず' }, { jp: 'さきだって' }], ok: 'Correct. に わたって: over a whole span.', no: 'A whole span: に わたって.' })),
    choose({ tag: 'read', item: 'g:niwatatte', cols: 1, prompt: 'Where is に わたって most common?', opts: [{ jp: 'News and notices', ok: true }, { jp: 'Texts to friends' }], ok: 'Correct.', no: 'It is common in news and notices.' })],
    sayIt({ id: 's_juunen_watatte', cue: 'A new neighbour asks how long you’ve lived here. Say you’ve lived in this flat for ten years.', scene: 'noisewall', text: true, item: 'g:niwatatte' }));
  if (n === 2) return kanjiStep(J158, [...J155, ...J156, ...J157], [], [], base);
  return [
    practise(about('r_souon', 'read', 'What is the manager like?', 'Strict', ['Kind and relaxed', 'Never there'])), about('r_souon', 'read', 'When must rubbish go out?', 'By eight in the morning', ['At night', 'Any time']),
    about('r_souon', 'hear', 'Why is she worried?', 'Building work next door', ['The rent', 'Her new job']),
    dialogue('At the new building.', [['Manager', 'm', 's_petto_kotoni'], ['Mika', 'f', 's_raishuu_kotoni'], ['Manager', 'm', 's_mikka_watatte'], ['Mika', 'f', 's_yoru_kotoni']]),
    ...shuffle<Card>([
      recallSound(pick(J158, 1)[0]), recallLetter(pick([...J157, ...J158], 1)[0]), writeKana(pick(J158, 1)[0], 'free'),
      spell('kanrinin', 'audio'), spell('souon', 'pic'), spell('kagami', 'audio'),
      buildLine(pick(KOTONINATTE, 1)[0], KOTONINATTE, 'g:kotoninatteiru'), meaningOf(pick(WATATTE, 1)[0], WATATTE, 'g:niwatatte'), buildLine(pick(WATATTE, 1)[0], WATATTE, 'g:niwatatte'),
    ]),
    sayIt({ id: 's_nijikan_watatte', cue: 'Last one: a colleague missed the meeting. Tell them it went on for two hours.', scene: 'office', text: true, item: 'g:niwatatte' }),
  ];
}
function chapter227(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_hatsubai', 'read', 'How late does Kenji work?', 'Late every night', ['Only on Mondays', 'He goes home early'])), q('r_hatsubai', 'read', 'What about his weekends?', 'No time to rest', ['He goes hiking', 'He sleeps all day']),
    practise(q('r_nizukuri', 'read', 'Why won’t packing finish in a day?', 'She has so much stuff', ['The movers are late', 'She is ill'])), q('r_nizukuri', 'read', 'What is hard to throw away?', 'Old things, not just books', ['Only clothes', 'Nothing']),
    practise(q('r_souon', 'read', 'How long is the building work?', 'Three days', ['Three weeks', 'One hour'])), q('r_souon', 'read', 'Where is the work?', 'Next door', ['In her flat', 'At the station']),
  ];
  if (n === 1) return [
    practise(q('r_hatsubai', 'hear', 'What comes before the release?', 'A launch event', ['A sale', 'A meeting abroad'])), q('r_nizukuri', 'hear', 'What did Mika decide?', 'To ask movers for the heavy things', ['To throw everything away', 'Not to move']),
    practise(q('r_souon', 'hear', 'What is Mika worried about?', 'The noise', ['The manager', 'The rubbish'])), q('r_hatsubai', 'hear', 'How are Kenji’s shoulders?', 'Very stiff', ['Fine', 'Broken']),
    meaningOf(pick(DOKORO, 1)[0], DOKORO, 'g:dokorodewanai'), meaningOf(pick(KAGIRAZU, 1)[0], KAGIRAZU, 'g:nikagirazu'), meaningOf(pick(WATATTE, 1)[0], WATATTE, 'g:niwatatte'), meaningOf(pick(KOTONINATTE, 1)[0], KOTONINATTE, 'g:kotoninatteiru'),
  ];
  if (n === 2) return [
    dialogue('Housewarming.', [['Mika', 'f', 's_juunen_watatte'], ['Kenji', 'm', 's_ryokou_dokoro'], ['Aya', 'f', 's_nihon_kagirazu'], ['Kenji', 'm', 's_kouji_saki']]),
    practise(buildLine('s_shiken_dokoro', DOKORO, 'g:dokorodewanai')), buildLine('s_kotoba_karasuru', KARASURU, 'g:karasuruto'), buildLine('s_zenkoku_watatte', WATATTE, 'g:niwatatte'),
    sayIt({ id: 's_shuppatsu_saki', cue: 'You are a tour guide. Ask everyone to check their passport before departure.', scene: 'station', text: true, item: 'g:nisakidatte' }),
    sayIt({ id: 's_wakamono_kagirazu', cue: 'Your friend says only young people use smartphones. Say older people use them too.', scene: 'talk', text: true, item: 'g:nikagirazu' }),
    sayIt({ id: 's_nimotsu_karasuru', cue: 'Look at your friend’s piles of stuff. Say judging from it, the move won’t be done in a day.', scene: 'boxpacking', text: true, item: 'g:karasuruto' }),
    sayIt({ id: 's_yoru_kotoni', cue: 'Your guests are getting loud. Say you’re supposed to keep quiet after ten at night.', scene: 'home', text: true, item: 'g:kotoninatteiru' }),
  ];
  const J = [...J156, ...J157, ...J158];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W55, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(DOKORO, 1)[0], DOKORO, 'g:dokorodewanai'), meaningOf(pick(SAKIDATTE, 1)[0], SAKIDATTE, 'g:nisakidatte'), buildLine(pick(KAGIRAZU, 1)[0], KAGIRAZU, 'g:nikagirazu'), meaningOf(pick(KARASURU, 1)[0], KARASURU, 'g:karasuruto'),
      buildLine(pick(WATATTE, 1)[0], WATATTE, 'g:niwatatte'), meaningOf(pick(KOTONINATTE, 1)[0], KOTONINATTE, 'g:kotoninatteiru'),
    ]),
    sayIt({ id: 's_petto_kotoni', cue: 'Last one: a friend wants to bring their dog to stay. Say pets aren’t allowed in this building.', scene: 'caretaker', text: true, item: 'g:kotoninatteiru' }),
  ];
}

const NITSUKI = ['s_kaisou_nitsuki', 's_ame_nitsuki', 's_kinen_nitsuki', 's_junbi_nitsuki'], TOKA = ['s_open_toka', 's_kekkon_toka', 's_yuki_toka', 's_tenchou_toka'];
const SURA = ['s_hirugohan_sura', 's_hiragana_sura', 's_sensei_sura', 's_mizu_sura'], ZUJIMAI = ['s_iezu_jimai', 's_yomazu_jimai', 's_awazu_jimai', 's_ikazu_jimai'];
const YARA = ['s_netsu_yara', 's_shigoto_yara', 's_ureshii_yara', 's_omiyage_yara'], KIRAI = ['s_muri_kirai', 's_hitori_kirai', 's_neru_kirai', 's_kangaesugi_kirai'];
const J159 = [...'閉改装'], J160 = [...'眠汗涙'], J161 = [...'症状患'], W56 = ['harigami', 'kyuugyou', 'tetsuya', 'ichiyazuke', 'hayari', 'zutsuu'];
function chapter228(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['harigami'], ['souon'], 'nitsuki', NITSUKI, [
    practise(choose({ tag: 'read', item: 'g:nitsuki', cols: 1, prompt: 'OWING TO rain, the match has been called off: あめ＿、しあいは ちゅうしと なりました', opts: [{ jp: 'に つき', ok: true }, { jp: 'に とって' }, { jp: 'に しては' }], ok: 'Correct. に つき: owing to, on a notice.', no: 'The reason on a notice: に つき.' })),
    choose({ tag: 'read', item: 'g:nitsuki', cols: 1, prompt: 'Where would you most likely see に つき?', opts: [{ jp: 'On a sign on a shop door', ok: true }, { jp: 'In a text to a friend' }], ok: 'Correct. It is stiff and written.', no: 'It is for notices and signs.' })],
    sayIt({ id: 's_junbi_nitsuki', cue: 'You work at a restaurant that isn’t open yet. Politely ask the queue to wait a little longer as you’re getting ready.', scene: 'noticedoor', text: true, item: 'g:nitsuki' }));
  if (n === 1) return gStep(['kyuugyou'], ['harigami'], 'toka_kiku', TOKA, [
    practise(choose({ tag: 'read', item: 'g:toka_kiku', cols: 1, prompt: 'They say it’ll snow tomorrow: あしたは ゆきが ふる＿', opts: [{ jp: 'とか', ok: true }, { jp: 'ばかり' }, { jp: 'すら' }], ok: 'Correct. とか: I hear, they say.', no: 'Passing on what you heard: とか.' })),
    choose({ tag: 'read', item: 'g:toka_kiku', cols: 1, prompt: 'やまださん、らいねん けっこんする とか. How sure is the speaker?', opts: [{ jp: 'Not very: it’s something they heard', ok: true }, { jp: 'Completely: Yamada told them' }], ok: 'Correct.', no: 'とか is vague hearsay.' })],
    sayIt({ id: 's_open_toka', cue: 'A friend misses the closed café. Tell them you hear it’s reopening next month.', scene: 'renovation', text: true, item: 'g:toka_kiku' }));
  if (n === 2) return kanjiStep(J159, [...J156, ...J157, ...J158], [], [], base);
  return [
    practise(about('r_harigami', 'read', 'What was on the café door?', 'A notice', ['A menu', 'A photo'])), about('r_harigami', 'read', 'Why is the café closed?', 'Renovation', ['The owner is ill', 'It went bankrupt']),
    about('r_harigami', 'hear', 'When will it reopen?', 'Next month', ['Next week', 'Never']),
    dialogue('Outside the café.', [['Aya', 'f', 's_kaisou_nitsuki'], ['Kenji', 'm', 's_tenchou_toka'], ['Aya', 'f', 's_kekkon_toka'], ['Kenji', 'm', 's_ame_nitsuki']]),
    ...shuffle<Card>([
      recallSound(pick(J159, 1)[0]), recallLetter(pick(J159, 1)[0]), writeKana(pick(J159, 1)[0], 'free'),
      spell('harigami', 'audio'), spell('kyuugyou', 'pic'), spell('kaisou', 'audio'),
      buildLine(pick(NITSUKI, 1)[0], NITSUKI, 'g:nitsuki'), meaningOf(pick(TOKA, 1)[0], TOKA, 'g:toka_kiku'), buildLine(pick(TOKA, 1)[0], TOKA, 'g:toka_kiku'),
    ]),
    sayIt({ id: 's_yuki_toka', cue: 'Last one: a colleague is planning a drive tomorrow. Say they say it’ll snow.', scene: 'office', text: true, item: 'g:toka_kiku' }),
  ];
}
function chapter229(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tetsuya'], ['kyuugyou'], 'sura', SURA, [
    practise(choose({ tag: 'read', item: 'g:sura', cols: 1, prompt: 'At first I couldn’t EVEN read hiragana: さいしょは ひらがな＿ よめませんでした', opts: [{ jp: 'すら', ok: true }, { jp: 'とか' }, { jp: 'やら' }], ok: 'Correct. すら: even.', no: 'Even the basics: すら.' })),
    choose({ tag: 'read', item: 'g:sura', cols: 1, prompt: 'すら is closest to…', opts: [{ jp: 'さえ', ok: true }, { jp: 'だけ' }, { jp: 'しか' }], ok: 'Correct. すら is like さえ, but more written.', no: 'すら means even, like さえ.' })],
    sayIt({ id: 's_hirugohan_sura', cue: 'A friend asks you to lunch. Say you’re so busy you don’t even have time to eat lunch.', scene: 'allnighter', text: true, item: 'g:sura' }));
  if (n === 1) return gStep(['ichiyazuke'], ['tetsuya'], 'zujimai', ZUJIMAI, [
    practise(choose({ tag: 'read', item: 'g:zujimai', cols: 1, prompt: 'I never made it to the cherry blossoms: はなみに いか＿でした', opts: [{ jp: 'ずじまい', ok: true }, { jp: 'ないで' }, { jp: 'ずに' }], ok: 'Correct. ずじまい: never got round to it.', no: 'It never happened: ずじまい.' })),
    choose({ tag: 'read', item: 'g:zujimai', cols: 1, prompt: 'すきだと いえずじまいでした. How does the speaker feel?', opts: [{ jp: 'Regretful', ok: true }, { jp: 'Relieved' }, { jp: 'Proud' }], ok: 'Correct. ずじまい carries regret.', no: 'ずじまい carries regret.' })],
    sayIt({ id: 's_yomazu_jimai', cue: 'A friend asks how the book you bought was. Admit you never got round to reading it.', scene: 'cramdesk', text: true, item: 'g:zujimai' }));
  if (n === 2) return kanjiStep(J160, [...J157, ...J158, ...J159], [], [], base);
  return [
    practise(about('r_tetsuya', 'read', 'Why did Aya stay up all night?', 'To study for an exam', ['To finish work', 'To watch a film'])), about('r_tetsuya', 'read', 'What did she know?', 'Cramming is a bad idea', ['The exam was easy', 'She would pass']),
    about('r_tetsuya', 'hear', 'What happened with the last question?', 'She never solved it', ['She got it right', 'She skipped the exam']),
    dialogue('The morning after.', [['Aya', 'f', 's_mizu_sura'], ['Mika', 'f', 's_sensei_sura'], ['Kenji', 'm', 's_awazu_jimai'], ['Aya', 'f', 's_hiragana_sura']]),
    ...shuffle<Card>([
      recallSound(pick(J160, 1)[0]), recallLetter(pick([...J159, ...J160], 1)[0]), writeKana(pick(J160, 1)[0], 'free'),
      spell('tetsuya', 'audio'), spell('ichiyazuke', 'pic'), spell('namida', 'audio'),
      buildLine(pick(SURA, 1)[0], SURA, 'g:sura'), meaningOf(pick(ZUJIMAI, 1)[0], ZUJIMAI, 'g:zujimai'), buildLine(pick(ZUJIMAI, 1)[0], ZUJIMAI, 'g:zujimai'),
    ]),
    sayIt({ id: 's_ikazu_jimai', cue: 'Last one: spring is over. Say you were so busy you never made it to the cherry blossoms.', scene: 'park', text: true, item: 'g:zujimai' }),
  ];
}
function chapter230(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hayari'], ['ichiyazuke'], 'yarayara', YARA, [
    practise(choose({ tag: 'read', item: 'g:yarayara', cols: 1, prompt: 'What with work and the move, I’m busy: しごと＿ ひっこし＿で、いそがしいです', opts: [{ jp: 'やら … やら', ok: true }, { jp: 'すら … すら' }, { jp: 'とか … だけ' }], ok: 'Correct. やら … やら: what with … and ….', no: 'A few of many things: やら … やら.' })),
    choose({ tag: 'read', item: 'g:yarayara', cols: 1, prompt: 'うれしいやら はずかしいやら. How does the speaker feel?', opts: [{ jp: 'Mixed', ok: true }, { jp: 'Only happy' }, { jp: 'Only angry' }], ok: 'Correct.', no: 'Two feelings at once: mixed.' })],
    sayIt({ id: 's_netsu_yara', cue: 'A colleague asks about your week off sick. Say what with the fever and the cough, it was awful.', scene: 'coldbed', text: true, item: 'g:yarayara' }));
  if (n === 1) return gStep(['zutsuu'], ['hayari'], 'kiraigaaru', KIRAI, [
    practise(choose({ tag: 'read', item: 'g:kiraigaaru', cols: 1, prompt: 'I have a TENDENCY to overthink: わたしは かんがえすぎる＿ あります', opts: [{ jp: 'きらいが', ok: true }, { jp: 'ことが' }, { jp: 'はずが' }], ok: 'Correct. きらいが ある: tends to.', no: 'A bad tendency: きらいが ある.' })),
    choose({ tag: 'read', item: 'g:kiraigaaru', cols: 1, prompt: 'Which fits きらいが ある?', opts: [{ jp: 'Always being late', ok: true }, { jp: 'Always being kind' }], ok: 'Correct. It is for faults.', no: 'It is for bad habits, not good ones.' })],
    sayIt({ id: 's_muri_kirai', cue: 'The doctor asks about your friend. Say he has a tendency to push himself too hard.', scene: 'thermometer', text: true, item: 'g:kiraigaaru' }));
  if (n === 2) return kanjiStep(J161, [...J158, ...J159, ...J160], [], [], base);
  return [
    practise(about('r_hayari', 'read', 'How long was Kenji off work?', 'A week', ['A day', 'A month'])), about('r_hayari', 'read', 'What is going around?', 'A cold', ['A rumour', 'A new game']),
    about('r_hayari', 'hear', 'Why is Mika worried?', 'Kenji tends to push himself', ['Kenji lost his job', 'Kenji moved away']),
    dialogue('At the clinic.', [['Mika', 'f', 's_hitori_kirai'], ['Kenji', 'm', 's_shigoto_yara'], ['Doctor', 'f', 's_neru_kirai'], ['Kenji', 'm', 's_omiyage_yara']]),
    ...shuffle<Card>([
      recallSound(pick(J161, 1)[0]), recallLetter(pick([...J160, ...J161], 1)[0]), writeKana(pick(J161, 1)[0], 'free'),
      spell('hayari', 'audio'), spell('zutsuu', 'pic'), spell('kanja', 'audio'),
      buildLine(pick(YARA, 1)[0], YARA, 'g:yarayara'), meaningOf(pick(KIRAI, 1)[0], KIRAI, 'g:kiraigaaru'), buildLine(pick(KIRAI, 1)[0], KIRAI, 'g:kiraigaaru'),
    ]),
    sayIt({ id: 's_ureshii_yara', cue: 'Last one: tell a friend how you felt when you won a prize at work: half happy, half embarrassed, you went red.', scene: 'friends', text: true, item: 'g:yarayara' }),
  ];
}
function chapter231(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_harigami', 'read', 'Whose favourite café is it?', 'Aya’s', ['Kenji’s', 'Mika’s'])), q('r_harigami', 'read', 'How does Aya feel?', 'A little lonely', ['Angry', 'Relieved']),
    practise(q('r_tetsuya', 'read', 'What kind of exam was it?', 'A qualification exam', ['A driving test', 'A school entrance exam'])), q('r_tetsuya', 'read', 'Why didn’t she sleep?', 'She was too busy', ['She was nervous', 'Her neighbours were noisy']),
    practise(q('r_hayari', 'read', 'What were Kenji’s symptoms?', 'Fever and a cough', ['A broken arm', 'Toothache'])), q('r_hayari', 'read', 'What does Mika want?', 'For him to rest properly', ['For him to go to work', 'For him to move']),
  ];
  if (n === 1) return [
    practise(q('r_harigami', 'hear', 'Who said the café would reopen?', 'The staff', ['Aya’s boss', 'A customer'])), q('r_tetsuya', 'hear', 'What did Aya do all night?', 'Studied', ['Worked', 'Cleaned']),
    practise(q('r_hayari', 'hear', 'What is still hurting Kenji?', 'His head', ['His back', 'His teeth'])), q('r_harigami', 'hear', 'How often did Aya go to the café?', 'Every day', ['Once a month', 'Never']),
    meaningOf(pick(NITSUKI, 1)[0], NITSUKI, 'g:nitsuki'), meaningOf(pick(SURA, 1)[0], SURA, 'g:sura'), meaningOf(pick(YARA, 1)[0], YARA, 'g:yarayara'), meaningOf(pick(KIRAI, 1)[0], KIRAI, 'g:kiraigaaru'),
  ];
  if (n === 2) return [
    dialogue('Back at the café.', [['Aya', 'f', 's_open_toka'], ['Kenji', 'm', 's_iezu_jimai'], ['Mika', 'f', 's_kangaesugi_kirai'], ['Kenji', 'm', 's_kinen_nitsuki']]),
    practise(buildLine('s_ame_nitsuki', NITSUKI, 'g:nitsuki')), buildLine('s_awazu_jimai', ZUJIMAI, 'g:zujimai'), buildLine('s_omiyage_yara', YARA, 'g:yarayara'),
    sayIt({ id: 's_kekkon_toka', cue: 'Share some office gossip: you hear Yamada is getting married next year.', scene: 'office', text: true, item: 'g:toka_kiku' }),
    sayIt({ id: 's_sensei_sura', cue: 'A classmate is upset about a hard question. Say even the teacher says it’s hard.', scene: 'talk', text: true, item: 'g:sura' }),
    sayIt({ id: 's_shigoto_yara', cue: 'A friend asks why you haven’t called. Say what with work and the move, you’re busy.', scene: 'phone', text: true, item: 'g:yarayara' }),
    sayIt({ id: 's_hitori_kirai', cue: 'Explain why the team was surprised: Kenji tends to decide everything on his own.', scene: 'office', text: true, item: 'g:kiraigaaru' }),
  ];
  const J = [...J159, ...J160, ...J161];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W56, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NITSUKI, 1)[0], NITSUKI, 'g:nitsuki'), meaningOf(pick(TOKA, 1)[0], TOKA, 'g:toka_kiku'), buildLine(pick(SURA, 1)[0], SURA, 'g:sura'), meaningOf(pick(ZUJIMAI, 1)[0], ZUJIMAI, 'g:zujimai'),
      buildLine(pick(YARA, 1)[0], YARA, 'g:yarayara'), meaningOf(pick(KIRAI, 1)[0], KIRAI, 'g:kiraigaaru'),
    ]),
    sayIt({ id: 's_iezu_jimai', cue: 'Last one: a friend asks about your school crush. Say you never did get to tell her you liked her.', scene: 'friends', text: true, item: 'g:zujimai' }),
  ];
}

const NARADEWA = ['s_machi_naradewa', 's_kyouto_naradewa', 's_tezukuri_naradewa', 's_kodomo_naradewa'], TOMONARU = ['s_fuyu_tomonaru', 's_shachou_tomonaru', 's_shuumatsu_tomonaru', 's_daigakusei_tomonaru'];
const HIKIKAE = ['s_ani_hikikae', 's_kyonen_hikikae', 's_mae_hikikae', 's_haha_hikikae'], TOITTARA = ['s_sobo_toittara', 's_samusa_toittara', 's_hazukashii_toittara', 's_oishisa_toittara'];
const ARUMAI = ['s_kodomo_arumai', 's_saigo_arumai', 's_kami_arumai', 's_wakare_arumai'], NBAKARI = ['s_naku_nbakari', 's_tobiagaru_nbakari', 's_iwan_nbakari', 's_afureru_nbakari'];
const J162 = [...'温泉湯'], J163 = [...'祖孫贈'], J164 = [...'応援点'], W57 = ['onsengai', 'yukemuri', 'shinseki', 'oiwai', 'kesshousen', 'sapootaa'];
function chapter232(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['onsengai'], ['zutsuu'], 'naradewa', NARADEWA, [
    practise(choose({ tag: 'read', item: 'g:naradewa', cols: 1, prompt: 'A warmth ONLY handmade things have: てづくり＿ あたたかさが あります', opts: [{ jp: 'ならではの', ok: true }, { jp: 'ともなると' }, { jp: 'に ひきかえ' }], ok: 'Correct. ならではの: only … has.', no: 'Something only this has: ならではの.' })),
    choose({ tag: 'read', item: 'g:naradewa', cols: 1, prompt: 'ならでは is usually…', opts: [{ jp: 'Praise', ok: true }, { jp: 'A complaint' }], ok: 'Correct. It is always positive.', no: 'ならでは praises.' })],
    sayIt({ id: 's_machi_naradewa', cue: 'At a hot-spring inn, tell the staff you want to eat food you can only get in this town.', scene: 'onsentown', text: true, item: 'g:naradewa' }));
  if (n === 1) return gStep(['yukemuri'], ['onsengai'], 'tomonaruto', TOMONARU, [
    practise(choose({ tag: 'read', item: 'g:tomonaruto', cols: 1, prompt: 'AT THE WEEKEND, the hot springs are packed: しゅうまつ＿、おんせんは かんこうきゃくで いっぱいです', opts: [{ jp: 'ともなると', ok: true }, { jp: 'ならでは' }, { jp: 'では あるまいし' }], ok: 'Correct. ともなると: once it’s, come ….', no: 'At this time, things change: ともなると.' })),
    choose({ tag: 'read', item: 'g:tomonaruto', cols: 1, prompt: 'しゃちょう ともなると、やすみも ほとんど ありません. What changes for a president?', opts: [{ jp: 'Almost no time off', ok: true }, { jp: 'Lots of holidays' }, { jp: 'Nothing' }], ok: 'Correct.', no: 'Once you’re president, hardly any time off.' })],
    sayIt({ id: 's_fuyu_tomonaru', cue: 'A visitor asks about your town in winter. Say come winter, it turns white with snow.', scene: 'steamstreet', text: true, item: 'g:tomonaruto' }));
  if (n === 2) return kanjiStep(J162, [...J159, ...J160, ...J161], [], [], base);
  return [
    practise(about('r_onsengai', 'read', 'Who did Kenji go with?', 'Nobody, he went alone', ['Mika', 'His boss'])), about('r_onsengai', 'read', 'What rises all over town in winter?', 'Steam', ['Smoke', 'Snow']),
    about('r_onsengai', 'hear', 'What did Kenji eat?', 'Eggs boiled in the springs', ['Ramen', 'Sushi']),
    dialogue('At the inn.', [['Innkeeper', 'f', 's_shuumatsu_tomonaru'], ['Kenji', 'm', 's_kyouto_naradewa'], ['Innkeeper', 'f', 's_tezukuri_naradewa'], ['Kenji', 'm', 's_shachou_tomonaru']]),
    ...shuffle<Card>([
      recallSound(pick(J162, 1)[0]), recallLetter(pick(J162, 1)[0]), writeKana(pick(J162, 1)[0], 'free'),
      spell('onsengai', 'audio'), spell('yukemuri', 'pic'), spell('oyu_hot', 'audio'),
      buildLine(pick(NARADEWA, 1)[0], NARADEWA, 'g:naradewa'), meaningOf(pick(TOMONARU, 1)[0], TOMONARU, 'g:tomonaruto'), buildLine(pick(TOMONARU, 1)[0], TOMONARU, 'g:tomonaruto'),
    ]),
    sayIt({ id: 's_daigakusei_tomonaru', cue: 'Last one: advise a new student. Say once you’re at university, thinking for yourself matters.', scene: 'talk', text: true, item: 'g:tomonaruto' }),
  ];
}
function chapter233(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shinseki'], ['yukemuri'], 'nihikikae', HIKIKAE, [
    practise(choose({ tag: 'read', item: 'g:nihikikae', cols: 1, prompt: 'IN CONTRAST TO last year, this winter is warm: きょねん＿、ことしは あたたかい ふゆです', opts: [{ jp: 'に ひきかえ', ok: true }, { jp: 'ならでは' }, { jp: 'ともなると' }], ok: 'Correct. に ひきかえ: in contrast to.', no: 'A sharp contrast: に ひきかえ.' })),
    choose({ tag: 'read', item: 'g:nihikikae', cols: 1, prompt: 'Which is stronger, with more judgement?', opts: [{ jp: 'あにに ひきかえ', ok: true }, { jp: 'あにと ちがって' }], ok: 'Correct.', no: 'に ひきかえ is the stronger one.' })],
    sayIt({ id: 's_ani_hikikae', cue: 'Describe two brothers you know: unlike the serious older one, the younger one does nothing but play.', scene: 'family80', text: true, item: 'g:nihikikae' }));
  if (n === 1) return gStep(['oiwai'], ['shinseki'], 'toittaranai', TOITTARA, [
    practise(choose({ tag: 'read', item: 'g:toittaranai', cols: 1, prompt: 'This cake is UNBELIEVABLY good: この ケーキの おいしさ＿', opts: [{ jp: 'といったら ない', ok: true }, { jp: 'では あるまいし' }, { jp: 'ならでは' }], ok: 'Correct. といったら ない: beyond words.', no: 'Too strong to describe: といったら ない.' })),
    choose({ tag: 'read', item: 'g:toittaranai', cols: 1, prompt: 'けさの さむさ といったら ない. How cold is it?', opts: [{ jp: 'Extremely', ok: true }, { jp: 'Not cold at all' }, { jp: 'A little' }], ok: 'Correct.', no: 'Beyond words: extremely.' })],
    sayIt({ id: 's_sobo_toittara', cue: 'A friend asks how the party went. Say your grandmother was overjoyed beyond words.', scene: 'grancake', text: true, item: 'g:toittaranai' }));
  if (n === 2) return kanjiStep(J163, [...J160, ...J161, ...J162], [], [], base);
  return [
    practise(about('r_oiwai', 'read', 'How old did Mika’s grandmother turn?', 'Eighty', ['Seventy', 'Ninety'])), about('r_oiwai', 'read', 'Who gathered?', 'The relatives', ['Her neighbours', 'Her colleagues']),
    about('r_oiwai', 'hear', 'Who helped with everything?', 'Mika', ['Her brother', 'Nobody']),
    dialogue('At the party.', [['Mika', 'f', 's_haha_hikikae'], ['Uncle', 'm', 's_kyonen_hikikae'], ['Mika', 'f', 's_oishisa_toittara'], ['Uncle', 'm', 's_mae_hikikae']]),
    ...shuffle<Card>([
      recallSound(pick(J163, 1)[0]), recallLetter(pick([...J162, ...J163], 1)[0]), writeKana(pick(J163, 1)[0], 'free'),
      spell('shinseki', 'audio'), spell('oiwai', 'pic'), spell('mago', 'audio'),
      buildLine(pick(HIKIKAE, 1)[0], HIKIKAE, 'g:nihikikae'), meaningOf(pick(TOITTARA, 1)[0], TOITTARA, 'g:toittaranai'), buildLine(pick(TOITTARA, 1)[0], TOITTARA, 'g:toittaranai'),
    ]),
    sayIt({ id: 's_hazukashii_toittara', cue: 'Last one: tell a friend you fell over in front of everyone and have never been so embarrassed.', scene: 'friends', text: true, item: 'g:toittaranai' }),
  ];
}
function chapter234(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kesshousen'], ['oiwai'], 'dewaarumaishi', ARUMAI, [
    practise(choose({ tag: 'read', item: 'g:dewaarumaishi', cols: 1, prompt: 'I’m not a god, so I can’t know everything: かみさま＿、ぜんぶ わかる わけが ない', opts: [{ jp: 'では あるまいし', ok: true }, { jp: 'ともなると' }, { jp: 'に ひきかえ' }], ok: 'Correct. では あるまいし: it’s not as if.', no: 'It’s not as if …, so: では あるまいし.' })),
    choose({ tag: 'read', item: 'g:dewaarumaishi', cols: 1, prompt: 'How does では あるまいし sound?', opts: [{ jp: 'A little scolding', ok: true }, { jp: 'Very polite and gentle' }], ok: 'Correct.', no: 'It sounds a little scolding.' })],
    sayIt({ id: 's_wakare_arumai', cue: 'A friend is sad you’re moving away. Say it’s not goodbye forever: you’ll see each other again.', scene: 'stadium', text: true, item: 'g:dewaarumaishi' }));
  if (n === 1) return gStep(['sapootaa'], ['kesshousen'], 'nbakarini', NBAKARI, [
    practise(choose({ tag: 'read', item: 'g:nbakarini', cols: 1, prompt: 'He was so happy he ALMOST cried: かれは なか＿ よろこびました', opts: [{ jp: 'んばかりに', ok: true }, { jp: 'ないばかりに' }, { jp: 'ばかりで' }], ok: 'Correct. んばかりに: all but, almost.', no: 'Almost happened: ない-stem + んばかりに.' })),
    choose({ tag: 'read', item: 'g:nbakarini', cols: 1, prompt: 'いう becomes…', opts: [{ jp: 'いわんばかりに', ok: true }, { jp: 'いいんばかりに' }, { jp: 'いうんばかりに' }], ok: 'Correct. Like いわない.', no: 'Make it like ない: いわ + んばかりに.' })],
    sayIt({ id: 's_afureru_nbakari', cue: 'Describe the final to a friend: the stadium was almost overflowing with people.', scene: 'supporters', text: true, item: 'g:nbakarini' }));
  if (n === 2) return kanjiStep(J164, [...J161, ...J162, ...J163], [], [], base);
  return [
    practise(about('r_kesshousen', 'read', 'What did Kenji go to see?', 'The football final', ['A concert', 'A baseball game'])), about('r_kesshousen', 'read', 'How full was the stadium?', 'Almost overflowing', ['Half empty', 'Closed']),
    about('r_kesshousen', 'hear', 'What did Aya tell Kenji?', 'It’s not the last match ever', ['Let’s go home', 'Buy more tickets']),
    dialogue('After the final.', [['Kenji', 'm', 's_naku_nbakari'], ['Aya', 'f', 's_saigo_arumai'], ['Kenji', 'm', 's_tobiagaru_nbakari'], ['Aya', 'f', 's_kodomo_arumai']]),
    ...shuffle<Card>([
      recallSound(pick(J164, 1)[0]), recallLetter(pick([...J163, ...J164], 1)[0]), writeKana(pick(J164, 1)[0], 'free'),
      spell('kesshousen', 'audio'), spell('sapootaa', 'pic'), spell('ouen', 'audio'),
      buildLine(pick(ARUMAI, 1)[0], ARUMAI, 'g:dewaarumaishi'), meaningOf(pick(NBAKARI, 1)[0], NBAKARI, 'g:nbakarini'), buildLine(pick(NBAKARI, 1)[0], NBAKARI, 'g:nbakarini'),
    ]),
    sayIt({ id: 's_kami_arumai', cue: 'Last one: your boss expects you to know every answer. Say you’re not a god: there’s no way you can know everything.', scene: 'office', text: true, item: 'g:dewaarumaishi' }),
  ];
}
function chapter235(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_onsengai', 'read', 'Why could Kenji travel?', 'His cold was better', ['He had a holiday', 'He won a trip'])), q('r_onsengai', 'read', 'How did he feel after?', 'Warm, body and soul', ['Tired', 'Bored']),
    practise(q('r_oiwai', 'read', 'What was Mika’s brother like?', 'Busy', ['Very helpful', 'Ill'])), q('r_oiwai', 'read', 'What was the party for?', 'Grandmother’s eightieth birthday', ['A wedding', 'A new house']),
    practise(q('r_kesshousen', 'read', 'Who scored at the end?', 'The other team', ['Kenji’s team', 'Nobody'])), q('r_kesshousen', 'read', 'How did Kenji feel?', 'Close to tears', ['Happy', 'Sleepy']),
  ];
  if (n === 1) return [
    practise(q('r_onsengai', 'hear', 'Where did Kenji go?', 'A hot-spring town', ['The sea', 'A big city'])), q('r_oiwai', 'hear', 'How did Grandmother react?', 'Overjoyed beyond words', ['Quietly', 'She was angry']),
    practise(q('r_kesshousen', 'hear', 'Who did Kenji go with?', 'Friends', ['His father', 'Alone'])), q('r_oiwai', 'hear', 'What did Mika help with?', 'All the preparations', ['Only the cake', 'Nothing']),
    meaningOf(pick(NARADEWA, 1)[0], NARADEWA, 'g:naradewa'), meaningOf(pick(HIKIKAE, 1)[0], HIKIKAE, 'g:nihikikae'), meaningOf(pick(ARUMAI, 1)[0], ARUMAI, 'g:dewaarumaishi'), meaningOf(pick(NBAKARI, 1)[0], NBAKARI, 'g:nbakarini'),
  ];
  if (n === 2) return [
    dialogue('A winter catch-up.', [['Kenji', 'm', 's_fuyu_tomonaru'], ['Mika', 'f', 's_sobo_toittara'], ['Aya', 'f', 's_iwan_nbakari'], ['Kenji', 'm', 's_kodomo_naradewa']]),
    practise(buildLine('s_kyouto_naradewa', NARADEWA, 'g:naradewa')), buildLine('s_mae_hikikae', HIKIKAE, 'g:nihikikae'), buildLine('s_saigo_arumai', ARUMAI, 'g:dewaarumaishi'),
    sayIt({ id: 's_shuumatsu_tomonaru', cue: 'Warn a friend planning a trip: at the weekend, the hot springs are packed with tourists.', scene: 'onsentown', text: true, item: 'g:tomonaruto' }),
    sayIt({ id: 's_kyonen_hikikae', cue: 'Talk about the weather: in contrast to last year, this winter is warm.', scene: 'park', text: true, item: 'g:nihikikae' }),
    sayIt({ id: 's_samusa_toittara', cue: 'You step outside at dawn. Say it’s unbelievably cold this morning.', scene: 'station', text: true, item: 'g:toittaranai' }),
    sayIt({ id: 's_tobiagaru_nbakari', cue: 'Describe the winning goal: the fans shouted, almost leaping into the air.', scene: 'supporters', text: true, item: 'g:nbakarini' }),
  ];
  const J = [...J162, ...J163, ...J164];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W57, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NARADEWA, 1)[0], NARADEWA, 'g:naradewa'), meaningOf(pick(TOMONARU, 1)[0], TOMONARU, 'g:tomonaruto'), buildLine(pick(HIKIKAE, 1)[0], HIKIKAE, 'g:nihikikae'), meaningOf(pick(TOITTARA, 1)[0], TOITTARA, 'g:toittaranai'),
      buildLine(pick(ARUMAI, 1)[0], ARUMAI, 'g:dewaarumaishi'), meaningOf(pick(NBAKARI, 1)[0], NBAKARI, 'g:nbakarini'),
    ]),
    sayIt({ id: 's_kodomo_arumai', cue: 'Last one: your friend is upset over a small thing. Say they’re not a child, so please don’t cry.', scene: 'friends', text: true, item: 'g:dewaarumaishi' }),
  ];
}

const TOATTE = ['s_shuumatsu_toatte', 's_sale_toatte', 's_hajimete_toatte', 's_nenmatsu_toatte'], KARASHITE = ['s_title_karashite', 's_kaoiro_karashite', 's_kakaku_karashite', 's_hanashikata_karashite'];
const YOSONI = ['s_shinpai_yosoni', 's_hantai_yosoni', 's_neage_yosoni', 's_shiken_yosoni'], NIMOMASHITE = ['s_kyonen_mashite', 's_nanimo_mashite', 's_izen_mashite', 's_bukka_mashite'];
const SOREMADE = ['s_kowareba_soremade', 's_wasureba_soremade', 's_kabi_soremade', 's_ame_soremade'], NAIMONOKA = ['s_houhou_naimonoka', 's_hayaku_naimonoka', 's_yasuku_naimonoka', 's_tsuyu_naimonoka'];
const J165 = [...'警察犯'], J166 = [...'税価値'], J167 = [...'湿乾燥'], W58 = ['koban', 'tounan', 'kakuteishinkoku', 'neage', 'joshitsuki', 'kabi'];
function chapter236(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['koban'], ['sapootaa'], 'toatte', TOATTE, [
    practise(choose({ tag: 'read', item: 'g:toatte', cols: 1, prompt: 'IT BEING the end of the year, every shop is crowded: ねんまつ＿、どこの みせも こんで います', opts: [{ jp: 'とあって', ok: true }, { jp: 'からして' }, { jp: 'を よそに' }], ok: 'Correct. とあって: it being ….', no: 'A special situation as the reason: とあって.' })),
    choose({ tag: 'read', item: 'g:toatte', cols: 1, prompt: 'Which fits とあって best?', opts: [{ jp: 'Describing what you saw people do', ok: true }, { jp: 'Your own plan for tomorrow' }], ok: 'Correct.', no: 'とあって describes what you saw, not your plan.' })],
    sayIt({ id: 's_shuumatsu_toatte', cue: 'Tell a friend about your walk: it being the weekend, the park was full of families.', scene: 'policebox', text: true, item: 'g:toatte' }));
  if (n === 1) return gStep(['tounan'], ['koban'], 'karashite', KARASHITE, [
    practise(choose({ tag: 'read', item: 'g:karashite', cols: 1, prompt: 'The price ALONE puts it out of my reach: かかく＿、わたしには かえない', opts: [{ jp: 'からして', ok: true }, { jp: 'とあって' }, { jp: 'にも まして' }], ok: 'Correct. からして: even just from.', no: 'One small thing shows the whole: からして.' })),
    choose({ tag: 'read', item: 'g:karashite', cols: 1, prompt: 'はなしかた からして、しんようできない. What is the clue?', opts: [{ jp: 'The way he talks', ok: true }, { jp: 'His clothes' }, { jp: 'His job' }], ok: 'Correct.', no: 'はなしかた: the way he talks.' })],
    sayIt({ id: 's_title_karashite', cue: 'A friend shows you a film poster. Say even from the title, it looks fun.', scene: 'stolenbike', text: true, item: 'g:karashite' }));
  if (n === 2) return kanjiStep(J165, [...J162, ...J163, ...J164], [], [], base);
  return [
    practise(about('r_tounan', 'read', 'What happened to Kenji’s bike?', 'It was stolen', ['It broke', 'He sold it'])), about('r_tounan', 'read', 'Where did he report it?', 'The police box by the station', ['His office', 'A bike shop']),
    about('r_tounan', 'hear', 'Will the bike be easy to find?', 'Probably not', ['Yes, very easy', 'It was already found']),
    dialogue('At the police box.', [['Officer', 'm', 's_nenmatsu_toatte'], ['Kenji', 'm', 's_kaoiro_karashite'], ['Haruka', 'f', 's_sale_toatte'], ['Kenji', 'm', 's_hanashikata_karashite']]),
    ...shuffle<Card>([
      recallSound(pick(J165, 1)[0]), recallLetter(pick(J165, 1)[0]), writeKana(pick(J165, 1)[0], 'free'),
      spell('koban', 'audio'), spell('tounan', 'pic'), spell('hannin', 'audio'),
      buildLine(pick(TOATTE, 1)[0], TOATTE, 'g:toatte'), meaningOf(pick(KARASHITE, 1)[0], KARASHITE, 'g:karashite'), buildLine(pick(KARASHITE, 1)[0], KARASHITE, 'g:karashite'),
    ]),
    sayIt({ id: 's_hajimete_toatte', cue: 'Last one: describe a friend’s arrival. It being his first time in Japan, he was very nervous.', scene: 'station', text: true, item: 'g:toatte' }),
  ];
}
function chapter237(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kakuteishinkoku'], ['tounan'], 'woyosoni', YOSONI, [
    practise(choose({ tag: 'read', item: 'g:woyosoni', cols: 1, prompt: 'The work started DESPITE the residents’ objections: じゅうみんの はんたい＿、こうじが はじまった', opts: [{ jp: 'を よそに', ok: true }, { jp: 'にも まして' }, { jp: 'とあって' }], ok: 'Correct. を よそに: ignoring.', no: 'Ignoring others’ feelings: を よそに.' })),
    choose({ tag: 'read', item: 'g:woyosoni', cols: 1, prompt: 'What usually comes before を よそに?', opts: [{ jp: 'Other people’s worries or objections', ok: true }, { jp: 'A time of day' }], ok: 'Correct.', no: 'しんぱい, はんたい: feelings that get ignored.' })],
    sayIt({ id: 's_shinpai_yosoni', cue: 'Tell a story about your cousin: ignoring his parents’ worries, he set off travelling alone.', scene: 'taxforms', text: true, item: 'g:woyosoni' }));
  if (n === 1) return gStep(['neage'], ['kakuteishinkoku'], 'nimomashite', NIMOMASHITE, [
    practise(choose({ tag: 'read', item: 'g:nimomashite', cols: 1, prompt: 'This year is EVEN hotter THAN last year: ことしは きょねん＿ あついです', opts: [{ jp: 'にも まして', ok: true }, { jp: 'を よそに' }, { jp: 'からして' }], ok: 'Correct. にも まして: even more than.', no: 'Even more than: にも まして.' })),
    choose({ tag: 'read', item: 'g:nimomashite', cols: 1, prompt: 'なにも まして、けんこうが たいせつです means…', opts: [{ jp: 'Above all else, health matters', ok: true }, { jp: 'Health doesn’t matter at all' }], ok: 'Correct.', no: 'なにも まして: above all else.' })],
    sayIt({ id: 's_kyonen_mashite', cue: 'It’s a heatwave. Say this year is even hotter than last year.', scene: 'pricerise', text: true, item: 'g:nimomashite' }));
  if (n === 2) return kanjiStep(J166, [...J163, ...J164, ...J165], [], [], base);
  return [
    practise(about('r_neage', 'read', 'What did Aya do for the first time?', 'Her own tax return', ['A job interview', 'A house move'])), about('r_neage', 'read', 'What did she think?', 'Isn’t there a better way', ['It was easy', 'She loved paperwork']),
    about('r_neage', 'hear', 'What hasn’t changed?', 'Her pay', ['Prices', 'Taxes']),
    dialogue('Over coffee.', [['Aya', 'f', 's_bukka_mashite'], ['Kenji', 'm', 's_neage_yosoni'], ['Aya', 'f', 's_hantai_yosoni'], ['Kenji', 'm', 's_nanimo_mashite']]),
    ...shuffle<Card>([
      recallSound(pick(J166, 1)[0]), recallLetter(pick([...J165, ...J166], 1)[0]), writeKana(pick(J166, 1)[0], 'free'),
      spell('kakuteishinkoku', 'audio'), spell('neage', 'pic'), spell('zeikin', 'audio'),
      buildLine(pick(YOSONI, 1)[0], YOSONI, 'g:woyosoni'), meaningOf(pick(NIMOMASHITE, 1)[0], NIMOMASHITE, 'g:nimomashite'), buildLine(pick(NIMOMASHITE, 1)[0], NIMOMASHITE, 'g:nimomashite'),
    ]),
    sayIt({ id: 's_shiken_yosoni', cue: 'Last one: complain about your brother. Exam or no exam, he does nothing but play games.', scene: 'home', text: true, item: 'g:woyosoni' }),
  ];
}
function chapter238(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['joshitsuki'], ['neage'], 'basoremadeda', SOREMADE, [
    practise(choose({ tag: 'read', item: 'g:basoremadeda', cols: 1, prompt: 'If it rains, THAT’S THAT: あめが ふれば＿', opts: [{ jp: 'それまでだ', ok: true }, { jp: 'ないものか' }, { jp: 'からして' }], ok: 'Correct. ば それまでだ: that’s the end of it.', no: 'All over if it happens: ば それまでだ.' })),
    choose({ tag: 'read', item: 'g:basoremadeda', cols: 1, prompt: 'こわれて しまえば それまでです. What is the speaker saying?', opts: [{ jp: 'Be careful before it breaks', ok: true }, { jp: 'It’s fine if it breaks' }], ok: 'Correct. It is a warning.', no: 'It is a warning.' })],
    sayIt({ id: 's_kabi_soremade', cue: 'Warn a friend with a damp flat: once mould grows, that’s the end of it.', scene: 'monsoon', text: true, item: 'g:basoremadeda' }));
  if (n === 1) return gStep(['kabi'], ['joshitsuki'], 'naimonoka', NAIMONOKA, [
    practise(choose({ tag: 'read', item: 'g:naimonoka', cols: 1, prompt: 'Can’t it get even a LITTLE cheaper?: すこしでも やすく ならない＿', opts: [{ jp: 'ものか', ok: true }, { jp: 'それまでだ' }, { jp: 'とあって' }], ok: 'Correct. ない ものか: isn’t there some way.', no: 'A sighing wish: ない ものか.' })),
    choose({ tag: 'read', item: 'g:naimonoka', cols: 1, prompt: 'Compare: いく ものか means…', opts: [{ jp: 'No way I’m going', ok: true }, { jp: 'I wish I could go' }], ok: 'Correct. ものか alone is a strong no.', no: 'ものか alone: no way.' })],
    sayIt({ id: 's_houhou_naimonoka', cue: 'You’re stuck on a problem. Sigh: isn’t there some good way?', scene: 'moldwall', text: true, item: 'g:naimonoka' }));
  if (n === 2) return kanjiStep(J167, [...J164, ...J165, ...J166], [], [], base);
  return [
    practise(about('r_tsuyu', 'read', 'What is Mika’s flat full of?', 'Damp', ['Boxes', 'Guests'])), about('r_tsuyu', 'read', 'What won’t dry?', 'Her washing', ['Her hair', 'The paint']),
    about('r_tsuyu', 'hear', 'What did Mika buy?', 'A dehumidifier', ['An umbrella', 'A heater']),
    dialogue('Rainy evening.', [['Mika', 'f', 's_hayaku_naimonoka'], ['Aya', 'f', 's_wasureba_soremade'], ['Mika', 'f', 's_tsuyu_naimonoka'], ['Kenji', 'm', 's_ame_soremade']]),
    ...shuffle<Card>([
      recallSound(pick(J167, 1)[0]), recallLetter(pick([...J166, ...J167], 1)[0]), writeKana(pick(J167, 1)[0], 'free'),
      spell('joshitsuki', 'audio'), spell('kabi', 'pic'), spell('shikke', 'audio'),
      buildLine(pick(SOREMADE, 1)[0], SOREMADE, 'g:basoremadeda'), meaningOf(pick(NAIMONOKA, 1)[0], NAIMONOKA, 'g:naimonoka'), buildLine(pick(NAIMONOKA, 1)[0], NAIMONOKA, 'g:naimonoka'),
    ]),
    sayIt({ id: 's_kowareba_soremade', cue: 'Last one: lend a friend your camera, with a warning. Once it breaks, that’s the end of it.', scene: 'friends', text: true, item: 'g:basoremadeda' }),
  ];
}
function chapter239(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_tounan', 'read', 'Where was the police box?', 'In front of the station', ['Next to his office', 'In the park'])), q('r_tounan', 'read', 'Why was the police box busy?', 'It was the weekend', ['There was a festival', 'It was raining']),
    practise(q('r_neage', 'read', 'Why did Aya want a better way?', 'There was so much paperwork', ['She was bored', 'Her computer broke'])), q('r_neage', 'read', 'How are prices rising?', 'Even more than last year', ['Less than before', 'Not at all']),
    practise(q('r_tsuyu', 'read', 'Why did Mika buy the machine?', 'To stop mould', ['To cool the room', 'For a friend'])), q('r_tsuyu', 'read', 'What does Mika do every day?', 'Looks at the sky', ['Goes swimming', 'Cleans the bath']),
  ];
  if (n === 1) return [
    practise(q('r_tounan', 'hear', 'What did Kenji hand in?', 'A theft report', ['His bike lock', 'A complaint'])), q('r_neage', 'hear', 'Who did the tax return?', 'Aya, by herself', ['Her boss', 'Kenji']),
    practise(q('r_tsuyu', 'hear', 'What season is it?', 'The rainy season', ['Winter', 'Autumn'])), q('r_tounan', 'hear', 'Whose bike was stolen?', 'Kenji’s', ['Mika’s', 'Aya’s']),
    meaningOf(pick(TOATTE, 1)[0], TOATTE, 'g:toatte'), meaningOf(pick(YOSONI, 1)[0], YOSONI, 'g:woyosoni'), meaningOf(pick(SOREMADE, 1)[0], SOREMADE, 'g:basoremadeda'), meaningOf(pick(NAIMONOKA, 1)[0], NAIMONOKA, 'g:naimonoka'),
  ];
  if (n === 2) return [
    dialogue('A wet Sunday.', [['Kenji', 'm', 's_kakaku_karashite'], ['Aya', 'f', 's_izen_mashite'], ['Mika', 'f', 's_yasuku_naimonoka'], ['Kenji', 'm', 's_sale_toatte']]),
    practise(buildLine('s_nenmatsu_toatte', TOATTE, 'g:toatte')), buildLine('s_hantai_yosoni', YOSONI, 'g:woyosoni'), buildLine('s_ame_soremade', SOREMADE, 'g:basoremadeda'),
    sayIt({ id: 's_kaoiro_karashite', cue: 'Your colleague looks pale. Say even his colour says he’s not well.', scene: 'office', text: true, item: 'g:karashite' }),
    sayIt({ id: 's_bukka_mashite', cue: 'Complain about shopping: prices are rising even faster than last month.', scene: 'pricerise', text: true, item: 'g:nimomashite' }),
    sayIt({ id: 's_wasureba_soremade', cue: 'Advise a student to review: however much you study, if you forget it, that’s that.', scene: 'talk', text: true, item: 'g:basoremadeda' }),
    sayIt({ id: 's_tsuyu_naimonoka', cue: 'Look out at the rain and sigh: if only the rainy season would end soon.', scene: 'monsoon', text: true, item: 'g:naimonoka' }),
  ];
  const J = [...J165, ...J166, ...J167];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W58, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TOATTE, 1)[0], TOATTE, 'g:toatte'), meaningOf(pick(KARASHITE, 1)[0], KARASHITE, 'g:karashite'), buildLine(pick(YOSONI, 1)[0], YOSONI, 'g:woyosoni'), meaningOf(pick(NIMOMASHITE, 1)[0], NIMOMASHITE, 'g:nimomashite'),
      buildLine(pick(SOREMADE, 1)[0], SOREMADE, 'g:basoremadeda'), meaningOf(pick(NAIMONOKA, 1)[0], NAIMONOKA, 'g:naimonoka'),
    ]),
    sayIt({ id: 's_izen_mashite', cue: 'Last one: compliment an old friend. Say she’s become even more beautiful than before.', scene: 'friends', text: true, item: 'g:nimomashite' }),
  ];
}

const WOOITE = ['s_kanojo_oite', 's_kare_oite', 's_kyouto_oite', 's_ima_oite'], ZUNIWA = ['s_ayamarazu_sumanai', 's_harawazu_sumanai', 's_iwazu_sumanai', 's_dezu_sumanai'];
const TOMONAKU = ['s_kiku_tomonaku', 's_miru_tomonaku', 's_doko_tomonaku', 's_dare_tomonaku'], NAGARANI = ['s_namida_nagara', 's_umare_nagara', 's_mukashi_nagara', 's_inagara_nagara'];
const NITAENAI = ['s_miru_taenai', 's_kiku_taenai', 's_kansha_taenai', 's_yorokobi_taenai'], NIATTE = ['s_fukyou_atte', 's_kyuukei_atte', 's_gendai_atte', 's_tachiba_atte'];
const J168 = [...'舞劇演'], J169 = [...'奏曲踊'], J170 = [...'芸展覧'], W59 = ['butai', 'kyakuhon', 'ensoukai', 'gakufu', 'koten', 'gaka'];
function chapter240(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['butai'], ['kabi'], 'woite', WOOITE, [
    practise(choose({ tag: 'read', item: 'g:woite', cols: 1, prompt: 'There’s NO time LIKE now: はじめるなら、いま＿ ほかに ない', opts: [{ jp: 'を おいて', ok: true }, { jp: 'に あって' }, { jp: 'ともなく' }], ok: 'Correct. を おいて … ない: no one but, nothing but.', no: 'The only one: を おいて ほかに ない.' })),
    choose({ tag: 'read', item: 'g:woite', cols: 1, prompt: 'For a PERSON, which ending?', opts: [{ jp: 'ほかに いない', ok: true }, { jp: 'ほかに ない' }], ok: 'Correct.', no: 'People: いない. Things and places: ない.' })],
    sayIt({ id: 's_kanojo_oite', cue: 'After the play, praise the lead actress: there’s no one but her for this role.', scene: 'playstage', text: true, item: 'g:woite' }));
  if (n === 1) return gStep(['kyakuhon'], ['butai'], 'zunihasumanai', ZUNIWA, [
    practise(choose({ tag: 'read', item: 'g:zunihasumanai', cols: 1, prompt: 'I broke it, so I’ll HAVE TO pay: こわして しまったので、べんしょう＿ すまない', opts: [{ jp: 'せずには', ok: true }, { jp: 'しずには' }, { jp: 'するには' }], ok: 'Correct. する becomes せずには.', no: 'する → せずには すまない.' })),
    choose({ tag: 'read', item: 'g:zunihasumanai', cols: 1, prompt: 'What makes you do it with ずには すまない?', opts: [{ jp: 'Duty or the situation', ok: true }, { jp: 'Your own strong wish' }], ok: 'Correct.', no: 'It is about duty or social pressure.' })],
    sayIt({ id: 's_ayamarazu_sumanai', cue: 'You fell asleep during your friend’s big scene. Say you messed up, so you can’t get away without apologising.', scene: 'backstage', text: true, item: 'g:zunihasumanai' }));
  if (n === 2) return kanjiStep(J168, [...J165, ...J166, ...J167], [], [], base);
  return [
    practise(about('r_butai', 'read', 'Whose play did Aya see?', 'A friend’s', ['Her brother’s', 'A famous actor’s'])), about('r_butai', 'read', 'What did Aya think of the performance?', 'No one else could play that role', ['It was boring', 'It was too long']),
    about('r_butai', 'hear', 'What did Aya do at the end?', 'Stood and clapped', ['Left early', 'Fell asleep']),
    dialogue('At the interval.', [['Aya', 'f', 's_kare_oite'], ['Rie', 'f', 's_iwazu_sumanai'], ['Kenji', 'm', 's_dezu_sumanai'], ['Aya', 'f', 's_ima_oite']]),
    ...shuffle<Card>([
      recallSound(pick(J168, 1)[0]), recallLetter(pick(J168, 1)[0]), writeKana(pick(J168, 1)[0], 'free'),
      spell('butai', 'audio'), spell('kyakuhon', 'pic'), spell('engeki', 'audio'),
      buildLine(pick(WOOITE, 1)[0], WOOITE, 'g:woite'), meaningOf(pick(ZUNIWA, 1)[0], ZUNIWA, 'g:zunihasumanai'), buildLine(pick(ZUNIWA, 1)[0], ZUNIWA, 'g:zunihasumanai'),
    ]),
    sayIt({ id: 's_kyouto_oite', cue: 'Last one: a friend asks where to see autumn leaves. Say there’s nowhere like Kyoto.', scene: 'friends', text: true, item: 'g:woite' }),
  ];
}
function chapter241(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ensoukai'], ['kyakuhon'], 'tomonaku', TOMONAKU, [
    practise(choose({ tag: 'read', item: 'g:tomonaku', cols: 1, prompt: 'I was watching TV WITHOUT REALLY watching: テレビを みる＿ みて いました', opts: [{ jp: 'ともなく', ok: true }, { jp: 'ながらに' }, { jp: 'を おいて' }], ok: 'Correct. ともなく: without really meaning to.', no: 'Half-aware: verb ともなく same verb.' })),
    choose({ tag: 'read', item: 'g:tomonaku', cols: 1, prompt: 'どこから ともなく means…', opts: [{ jp: 'From somewhere or other', ok: true }, { jp: 'From nowhere at all' }], ok: 'Correct.', no: 'With a question word: some … or other.' })],
    sayIt({ id: 's_doko_tomonaku', cue: 'Describe walking home: from somewhere, the sound of a piano drifted over.', scene: 'recital', text: true, item: 'g:tomonaku' }));
  if (n === 1) return gStep(['gakufu'], ['ensoukai'], 'nagarani', NAGARANI, [
    practise(choose({ tag: 'read', item: 'g:nagarani', cols: 1, prompt: 'Shops FROM THE OLD DAYS still remain: この まちには むかし＿ みせが のこって いる', opts: [{ jp: 'ながらの', ok: true }, { jp: 'ともなく' }, { jp: 'に あって' }], ok: 'Correct. むかしながらの: as in the old days.', no: 'Unchanged from the old days: むかしながらの.' })),
    choose({ tag: 'read', item: 'g:nagarani', cols: 1, prompt: 'なみだながらに おれいを いった. How did she say thank you?', opts: [{ jp: 'In tears', ok: true }, { jp: 'Laughing' }, { jp: 'Angrily' }], ok: 'Correct.', no: 'なみだながらに: in tears.' })],
    sayIt({ id: 's_umare_nagara', cue: 'You just heard an amazing pianist. Say he’s a born musician.', scene: 'pianoscore', text: true, item: 'g:nagarani' }));
  if (n === 2) return kanjiStep(J169, [...J166, ...J167, ...J168], [], [], base);
  return [
    practise(about('r_ensoukai', 'read', 'Who gave the recital?', 'Haruka, Kenji’s coworker', ['Mika', 'Kenji’s boss'])), about('r_ensoukai', 'read', 'What instrument?', 'Piano', ['Violin', 'Guitar']),
    about('r_ensoukai', 'hear', 'How did Haruka speak at the end?', 'In tears', ['Laughing', 'Very fast']),
    dialogue('After the recital.', [['Kenji', 'm', 's_kiku_tomonaku'], ['Haruka', 'f', 's_namida_nagara'], ['Mika', 'f', 's_dare_tomonaku'], ['Kenji', 'm', 's_mukashi_nagara']]),
    ...shuffle<Card>([
      recallSound(pick(J169, 1)[0]), recallLetter(pick([...J168, ...J169], 1)[0]), writeKana(pick(J169, 1)[0], 'free'),
      spell('ensoukai', 'audio'), spell('gakufu', 'pic'), spell('kyoku', 'audio'),
      buildLine(pick(TOMONAKU, 1)[0], TOMONAKU, 'g:tomonaku'), meaningOf(pick(NAGARANI, 1)[0], NAGARANI, 'g:nagarani'), buildLine(pick(NAGARANI, 1)[0], NAGARANI, 'g:nagarani'),
    ]),
    sayIt({ id: 's_inagara_nagara', cue: 'Last one: tell a friend about an online museum. Without leaving home, you can see the world’s paintings.', scene: 'home', text: true, item: 'g:nagarani' }),
  ];
}
function chapter242(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['koten'], ['gakufu'], 'niatte', NIATTE, [
    practise(choose({ tag: 'read', item: 'g:niatte', cols: 1, prompt: 'IN this day and age, few people write letters: げんだい＿、てがみを かく ひとは すくない', opts: [{ jp: 'に あって', ok: true }, { jp: 'を おいて' }, { jp: 'ながらに' }], ok: 'Correct. に あって: in a situation.', no: 'In a special situation: に あって.' })),
    choose({ tag: 'read', item: 'g:niatte', cols: 1, prompt: 'この ふきょうに あって、うりあげを のばして いる. What is surprising?', opts: [{ jp: 'Sales are rising in a recession', ok: true }, { jp: 'Sales are falling in a recession' }], ok: 'Correct.', no: 'The result goes against the situation.' })],
    sayIt({ id: 's_fukyou_atte', cue: 'Talk about a popular shop: even in this recession, it is growing its sales.', scene: 'artgallery', text: true, item: 'g:niatte' }));
  if (n === 1) return gStep(['gaka'], ['koten'], 'nitaenai', NITAENAI, [
    practise(choose({ tag: 'read', item: 'g:nitaenai', cols: 1, prompt: 'His insults are UNBEARABLE to listen to: かれの わるぐちは きく＿', opts: [{ jp: 'に たえない', ok: true }, { jp: 'に あって' }, { jp: 'ともなく' }], ok: 'Correct. に たえない: too painful to.', no: 'Too bad to bear: きくに たえない.' })),
    choose({ tag: 'read', item: 'g:nitaenai', cols: 1, prompt: 'かんしゃの ねんに たえません means…', opts: [{ jp: 'I am deeply grateful', ok: true }, { jp: 'I can’t stand saying thanks' }], ok: 'Correct.', no: 'After a feeling, it means deeply.' })],
    sayIt({ id: 's_kansha_taenai', cue: 'You are giving a speech at your exhibition. Say you are deeply grateful for everyone’s support.', scene: 'painterwork', text: true, item: 'g:nitaenai' }));
  if (n === 2) return kanjiStep(J170, [...J167, ...J168, ...J169], [], [], base);
  return [
    practise(about('r_tenji', 'read', 'Where did Mika go?', 'A painter’s solo exhibition', ['A concert', 'A cooking class'])), about('r_tenji', 'read', 'How crowded was it?', 'Packed', ['Empty', 'Closed']),
    about('r_tenji', 'hear', 'What did the painter say about one picture?', 'It was painful to look at', ['It was her best', 'It was sold']),
    dialogue('At the gallery.', [['Owner', 'm', 's_gendai_atte'], ['Mika', 'f', 's_miru_taenai'], ['Painter', 'f', 's_yorokobi_taenai'], ['Mika', 'f', 's_kyuukei_atte']]),
    ...shuffle<Card>([
      recallSound(pick(J170, 1)[0]), recallLetter(pick([...J169, ...J170], 1)[0]), writeKana(pick(J170, 1)[0], 'free'),
      spell('koten', 'audio'), spell('gaka', 'pic'), spell('geijutsu', 'audio'),
      buildLine(pick(NIATTE, 1)[0], NIATTE, 'g:niatte'), meaningOf(pick(NITAENAI, 1)[0], NITAENAI, 'g:nitaenai'), buildLine(pick(NITAENAI, 1)[0], NITAENAI, 'g:nitaenai'),
    ]),
    sayIt({ id: 's_tachiba_atte', cue: 'Last one: criticise a politician’s remark. In a position of responsibility, it can’t be excused.', scene: 'office', text: true, item: 'g:niatte' }),
  ];
}
function chapter243(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_butai', 'read', 'Who was on stage?', 'Aya’s friend', ['Aya', 'Kenji'])), q('r_butai', 'read', 'Who started the clapping?', 'Someone in the audience', ['The director', 'Aya']),
    practise(q('r_ensoukai', 'read', 'When was the recital?', 'At the weekend', ['On Monday', 'Last year'])), q('r_ensoukai', 'read', 'What did Haruka seem like?', 'A born musician', ['A nervous beginner', 'A teacher']),
    practise(q('r_tenji', 'read', 'Whose exhibition was it?', 'A young painter’s', ['Mika’s', 'A famous old artist’s'])), q('r_tenji', 'read', 'What did Mika think of the missing picture?', 'It looked the best', ['It was ugly', 'She didn’t see it']),
  ];
  if (n === 1) return [
    practise(q('r_butai', 'hear', 'What did Aya go to see?', 'A play', ['A film', 'A match'])), q('r_ensoukai', 'hear', 'What was Haruka grateful for?', 'Everyone’s support', ['The prize money', 'The weather']),
    practise(q('r_tenji', 'hear', 'What did the painter do with one picture?', 'Took it down', ['Sold it', 'Signed it'])), q('r_butai', 'hear', 'How did Aya clap?', 'Standing up', ['Sitting quietly', 'She didn’t']),
    meaningOf(pick(WOOITE, 1)[0], WOOITE, 'g:woite'), meaningOf(pick(TOMONAKU, 1)[0], TOMONAKU, 'g:tomonaku'), meaningOf(pick(NITAENAI, 1)[0], NITAENAI, 'g:nitaenai'), meaningOf(pick(NIATTE, 1)[0], NIATTE, 'g:niatte'),
  ];
  if (n === 2) return [
    dialogue('An evening out.', [['Aya', 'f', 's_harawazu_sumanai'], ['Kenji', 'm', 's_miru_tomonaku'], ['Mika', 'f', 's_kiku_taenai'], ['Kenji', 'm', 's_umare_nagara']]),
    practise(buildLine('s_kare_oite', WOOITE, 'g:woite')), buildLine('s_mukashi_nagara', NAGARANI, 'g:nagarani'), buildLine('s_gendai_atte', NIATTE, 'g:niatte'),
    sayIt({ id: 's_iwazu_sumanai', cue: 'You found a serious mistake at work. Say it’s important, so you’ll have to tell the manager.', scene: 'office', text: true, item: 'g:zunihasumanai' }),
    sayIt({ id: 's_kiku_tomonaku', cue: 'Admit to a friend you overheard their news: you were half listening to the conversation next to you.', scene: 'cafe', text: true, item: 'g:tomonaku' }),
    sayIt({ id: 's_namida_nagara', cue: 'Describe the end of a farewell party: she thanked everyone with tears in her eyes.', scene: 'friends', text: true, item: 'g:nagarani' }),
    sayIt({ id: 's_yorokobi_taenai', cue: 'You have just won an award. Say you are overjoyed to receive it.', scene: 'talk', text: true, item: 'g:nitaenai' }),
  ];
  const J = [...J168, ...J169, ...J170];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(W59, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WOOITE, 1)[0], WOOITE, 'g:woite'), meaningOf(pick(ZUNIWA, 1)[0], ZUNIWA, 'g:zunihasumanai'), buildLine(pick(TOMONAKU, 1)[0], TOMONAKU, 'g:tomonaku'), meaningOf(pick(NAGARANI, 1)[0], NAGARANI, 'g:nagarani'),
      buildLine(pick(NITAENAI, 1)[0], NITAENAI, 'g:nitaenai'), meaningOf(pick(NIATTE, 1)[0], NIATTE, 'g:niatte'),
    ]),
    sayIt({ id: 's_miru_taenai', cue: 'Last one: a friend asks about a film you saw. Say it was so bad it was painful to watch.', scene: 'friends', text: true, item: 'g:nitaenai' }),
  ];
}

const MAMIRE = ['s_doro_mamire', 's_ase_mamire', 's_hokori_mamire', 's_shakkin_mamire'], ZUKUME = ['s_iikoto_zukume', 's_kuro_zukume', 's_kekkou_zukume', 's_kisoku_zukume'];
const BEKU = ['s_shiru_beku', 's_ukaru_beku', 's_kaeru_beku', 's_au_beku'], KATAKUNAI = ['s_souzou_katakunai', 's_sassuru_katakunai', 's_yorokobi_katakunai', 's_riyuu_katakunai'];
const WOMOTTE = ['s_honjitsu_motte', 's_kore_motte', 's_jishin_motte', 's_ai_motte'], KINJIENAI = ['s_namida_kinjienai', 's_ikari_kinjienai', 's_doujou_kinjienai', 's_odoroki_kinjienai'];
const J171 = [...'農畑植'], J172 = [...'島岸波'], J173 = [...'招祝式'], WB60 = ['nouka', 'shuukaku', 'ritou', 'kaisuiyoku', 'shoutaijou', 'hiroen'];
function chapter244(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nouka'], ['gaka'], 'mamire', MAMIRE, [
    practise(choose({ tag: 'read', item: 'g:mamire', cols: 1, prompt: 'I’m DRENCHED in sweat: いちにちじゅう はたらいて、あせ＿だ', opts: [{ jp: 'まみれ', ok: true }, { jp: 'ずくめ' }, { jp: 'べく' }], ok: 'Correct. あせまみれ: covered in sweat.', no: 'Covered all over in something messy: まみれ.' })),
    choose({ tag: 'read', item: 'g:mamire', cols: 1, prompt: 'Which one sounds natural?', opts: [{ jp: 'どろまみれ', ok: true }, { jp: 'しあわせまみれ' }], ok: 'Correct.', no: 'まみれ is for messy, unpleasant things like mud.' })],
    sayIt({ id: 's_doro_mamire', cue: 'You are at a farm. Say the kids who played in the field got covered in mud.', scene: 'farmfield', text: true, item: 'g:mamire' }));
  if (n === 1) return gStep(['shuukaku'], ['nouka'], 'zukume', ZUKUME, [
    practise(choose({ tag: 'read', item: 'g:zukume', cols: 1, prompt: 'He came dressed ALL in black: かれは くろ＿の ふくで あらわれた', opts: [{ jp: 'ずくめ', ok: true }, { jp: 'まみれ' }, { jp: 'をもって' }], ok: 'Correct. くろずくめ: all in black.', no: 'Nothing but one thing: ずくめ.' })),
    choose({ tag: 'read', item: 'g:zukume', cols: 1, prompt: 'いいことずくめ means…', opts: [{ jp: 'Nothing but good things', ok: true }, { jp: 'Covered in good things, messily' }], ok: 'Correct.', no: 'ずくめ: nothing but.' })],
    sayIt({ id: 's_iikoto_zukume', cue: 'Your grandmother loves the countryside. Say, as she does, that country life is nothing but good things.', scene: 'harvestbasket', text: true, item: 'g:zukume' }));
  if (n === 2) return kanjiStep(J171, [...J168, ...J169, ...J170], [], [], base);
  return [
    practise(about('r_hatake', 'read', 'Where did Mika go?', 'Her grandmother’s field', ['A big farm shop', 'An island'])), about('r_hatake', 'read', 'Who else came?', 'Her cousin Ryō', ['Kenji', 'Aya']),
    about('r_hatake', 'hear', 'What happened to Mika and Ryō?', 'They got covered in mud', ['They got lost', 'They fell asleep']),
    dialogue('In the field.', [['Ryō', 'm', 's_ase_mamire'], ['Fumi', 'f', 's_kekkou_zukume'], ['Mika', 'f', 's_hokori_mamire'], ['Ryō', 'm', 's_kisoku_zukume']]),
    ...shuffle<Card>([
      recallSound(pick(J171, 1)[0]), recallLetter(pick(J171, 1)[0]), writeKana(pick(J171, 1)[0], 'free'),
      spell('nouka', 'audio'), spell('shuukaku', 'pic'), spell('hatake', 'audio'),
      buildLine(pick(MAMIRE, 1)[0], MAMIRE, 'g:mamire'), meaningOf(pick(ZUKUME, 1)[0], ZUKUME, 'g:zukume'), buildLine(pick(ZUKUME, 1)[0], ZUKUME, 'g:zukume'),
    ]),
    sayIt({ id: 's_shakkin_mamire', cue: 'Last one: a friend asks about a character in a drama. Say he is living a life buried in debt.', scene: 'friends', text: true, item: 'g:mamire' }),
  ];
}
function chapter245(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ritou'], ['shuukaku'], 'beku', BEKU, [
    practise(choose({ tag: 'read', item: 'g:beku', cols: 1, prompt: 'I study every day IN ORDER TO pass: しけんに うかる＿、まいにち べんきょうして いる', opts: [{ jp: 'べく', ok: true }, { jp: 'まみれ' }, { jp: 'ずくめ' }], ok: 'Correct. うかるべく: in order to pass.', no: 'Formal “in order to”: dictionary form + べく.' })),
    choose({ tag: 'read', item: 'g:beku', cols: 1, prompt: 'する + べく becomes…', opts: [{ jp: 'すべく', ok: true }, { jp: 'しべく' }, { jp: 'せべく' }], ok: 'Correct. すべく (or するべく).', no: 'する → すべく.' })],
    sayIt({ id: 's_shiru_beku', cue: 'Tell the inn owner why you came: to learn about island life, you are staying a week.', scene: 'ferryisland', text: true, item: 'g:beku' }));
  if (n === 1) return gStep(['kaisuiyoku'], ['ritou'], 'nikatakunai', KATAKUNAI, [
    practise(choose({ tag: 'read', item: 'g:nikatakunai', cols: 1, prompt: 'Her sadness is EASY TO GUESS: かのじょの かなしみは さっするに＿', opts: [{ jp: 'かたくない', ok: true }, { jp: 'きんじえない' }, { jp: 'たえない' }], ok: 'Correct. さっするに かたくない: easy to guess.', no: 'Not hard to imagine: に かたくない.' })),
    choose({ tag: 'read', item: 'g:nikatakunai', cols: 1, prompt: 'そうぞうに かたくない means…', opts: [{ jp: 'It is easy to imagine', ok: true }, { jp: 'It is impossible to imagine' }], ok: 'Correct.', no: 'かたくない = not hard: easy to imagine.' })],
    sayIt({ id: 's_souzou_katakunai', cue: 'You see the high winter waves. Say the islanders’ hardships aren’t hard to imagine.', scene: 'beachswim', text: true, item: 'g:nikatakunai' }));
  if (n === 2) return kanjiStep(J172, [...J169, ...J170, ...J171], [], [], base);
  return [
    practise(about('r_shima', 'read', 'How did they get to the island?', 'By boat', ['By plane', 'They walked'])), about('r_shima', 'read', 'How long did they stay?', 'A week', ['One night', 'A month']),
    about('r_shima', 'hear', 'What made them think of the islanders’ hardships?', 'High waves after a typhoon', ['An empty shop', 'A closed school']),
    dialogue('At the inn.', [['Kenji', 'm', 's_au_beku'], ['Owner', 'f', 's_sassuru_katakunai'], ['Mika', 'f', 's_kaeru_beku'], ['Kenji', 'm', 's_riyuu_katakunai']]),
    ...shuffle<Card>([
      recallSound(pick(J172, 1)[0]), recallLetter(pick([...J171, ...J172], 1)[0]), writeKana(pick(J172, 1)[0], 'free'),
      spell('ritou', 'audio'), spell('kaisuiyoku', 'pic'), spell('shima', 'audio'),
      buildLine(pick(BEKU, 1)[0], BEKU, 'g:beku'), meaningOf(pick(KATAKUNAI, 1)[0], KATAKUNAI, 'g:nikatakunai'), buildLine(pick(KATAKUNAI, 1)[0], KATAKUNAI, 'g:nikatakunai'),
    ]),
    sayIt({ id: 's_ukaru_beku', cue: 'Last one: explain your routine. You are studying every day in order to pass the exam.', scene: 'home', text: true, item: 'g:beku' }),
  ];
}
function chapter246(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shoutaijou'], ['kaisuiyoku'], 'womotte', WOMOTTE, [
    practise(choose({ tag: 'read', item: 'g:womotte', cols: 1, prompt: 'AS OF today we are closing: ほんじつ＿ えいぎょうを しゅうりょう いたします', opts: [{ jp: 'を もって', ok: true }, { jp: 'べく' }, { jp: 'に かたくない' }], ok: 'Correct. ほんじつを もって: as of today.', no: 'Formal end point: を もって.' })),
    choose({ tag: 'read', item: 'g:womotte', cols: 1, prompt: 'At a wedding, the host closes with…', opts: [{ jp: 'おひらきと いたします', ok: true }, { jp: 'へいかいと いたします' }], ok: 'Correct. へいかい (closing) is avoided at weddings.', no: 'Weddings say おひらき, never へいかい.' })],
    sayIt({ id: 's_jishin_motte', cue: 'A customer asks about a product you love. Say you recommend it with confidence.', scene: 'invitecard', text: true, item: 'g:womotte' }));
  if (n === 1) return gStep(['hiroen'], ['shoutaijou'], 'wokinjienai', KINJIENAI, [
    practise(choose({ tag: 'read', item: 'g:wokinjienai', cols: 1, prompt: 'I CAN’T HELP feeling angry: その ニュースには いかり＿', opts: [{ jp: 'を きんじえない', ok: true }, { jp: 'を もって' }, { jp: 'まみれ' }], ok: 'Correct. いかりを きんじえない.', no: 'A feeling you can’t hold back: を きんじえない.' })),
    choose({ tag: 'read', item: 'g:wokinjienai', cols: 1, prompt: 'Whose feelings does it usually describe?', opts: [{ jp: 'Your own', ok: true }, { jp: 'Someone else’s' }], ok: 'Correct.', no: 'It describes your own feeling rising up.' })],
    sayIt({ id: 's_namida_kinjienai', cue: 'Tell a friend about the reception: you couldn’t hold back your tears at the bride’s letter.', scene: 'weddingparty', text: true, item: 'g:wokinjienai' }));
  if (n === 2) return kanjiStep(J173, [...J170, ...J171, ...J172], [], [], base);
  return [
    practise(about('r_hiroen', 'read', 'What arrived from Lin?', 'A wedding invitation', ['A parcel', 'A postcard'])), about('r_hiroen', 'read', 'What did Lin read out?', 'A letter to her parents', ['A poem', 'The menu']),
    about('r_hiroen', 'hear', 'What did the host say at the end?', 'This brings the party to a close', ['Please eat more', 'Time for a photo']),
    dialogue('At the reception.', [['Host', 'm', 's_kore_motte'], ['Mika', 'f', 's_odoroki_kinjienai'], ['Kenji', 'm', 's_ai_motte'], ['Aya', 'f', 's_doujou_kinjienai']]),
    ...shuffle<Card>([
      recallSound(pick(J173, 1)[0]), recallLetter(pick([...J172, ...J173], 1)[0]), writeKana(pick(J173, 1)[0], 'free'),
      spell('shoutaijou', 'audio'), spell('hiroen', 'pic'), spell('iwau', 'audio'),
      buildLine(pick(WOMOTTE, 1)[0], WOMOTTE, 'g:womotte'), meaningOf(pick(KINJIENAI, 1)[0], KINJIENAI, 'g:wokinjienai'), buildLine(pick(KINJIENAI, 1)[0], KINJIENAI, 'g:wokinjienai'),
    ]),
    sayIt({ id: 's_honjitsu_motte', cue: 'Last one: you run a small shop that is closing. Tell customers that as of today you are closing for business.', scene: 'cafe', text: true, item: 'g:womotte' }),
  ];
}
function chapter247(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_hatake', 'read', 'Whose field was it?', 'Grandma Fumi’s', ['Ryō’s', 'A neighbour’s'])), q('r_hatake', 'read', 'What did Grandma say about country life?', 'It is all good things', ['It is very hard', 'It is lonely']),
    practise(q('r_shima', 'read', 'Where did they stay?', 'A family inn', ['A big hotel', 'A tent'])), q('r_shima', 'read', 'Why did they go?', 'To learn about island life', ['For work', 'To swim in a race']),
    practise(q('r_hiroen', 'read', 'Who got married?', 'Lin', ['Aya', 'Haruka'])), q('r_hiroen', 'read', 'How did Mika feel?', 'She couldn’t hold back tears', ['She was bored', 'She was angry']),
  ];
  if (n === 1) return [
    practise(q('r_hatake', 'hear', 'Where does Grandma Fumi live?', 'Osaka', ['Kyoto', 'Tokyo'])), q('r_shima', 'hear', 'Who went to the island?', 'Kenji and Mika', ['Aya and Rie', 'Mika and Ryō']),
    practise(q('r_hiroen', 'hear', 'Where did Lin read her letter?', 'At the reception', ['At the station', 'At home'])), q('r_shima', 'hear', 'What were the waves like?', 'High', ['Calm', 'Frozen']),
    meaningOf(pick(MAMIRE, 1)[0], MAMIRE, 'g:mamire'), meaningOf(pick(BEKU, 1)[0], BEKU, 'g:beku'), meaningOf(pick(WOMOTTE, 1)[0], WOMOTTE, 'g:womotte'), meaningOf(pick(KINJIENAI, 1)[0], KINJIENAI, 'g:wokinjienai'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_doro_mamire'], ['Aya', 'f', 's_iikoto_zukume'], ['Kenji', 'm', 's_shiru_beku'], ['Mika', 'f', 's_namida_kinjienai']]),
    practise(buildLine('s_ase_mamire', MAMIRE, 'g:mamire')), buildLine('s_kuro_zukume', ZUKUME, 'g:zukume'), buildLine('s_yorokobi_katakunai', KATAKUNAI, 'g:nikatakunai'),
    sayIt({ id: 's_hokori_mamire', cue: 'You cleaned out the attic. Say the boxes were covered in dust.', scene: 'home', text: true, item: 'g:mamire' }),
    sayIt({ id: 's_kaeru_beku', cue: 'Tell a friend about your uncle: he quit his job in order to go back to his hometown.', scene: 'friends', text: true, item: 'g:beku' }),
    sayIt({ id: 's_ai_motte', cue: 'Give a wedding toast: the two of them will surely build a new home with love.', scene: 'weddingparty', text: true, item: 'g:womotte' }),
    sayIt({ id: 's_ikari_kinjienai', cue: 'React to a news story: you can’t help feeling angry at it.', scene: 'talk', text: true, item: 'g:wokinjienai' }),
  ];
  const J = [...J171, ...J172, ...J173];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB60, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(MAMIRE, 1)[0], MAMIRE, 'g:mamire'), meaningOf(pick(ZUKUME, 1)[0], ZUKUME, 'g:zukume'), buildLine(pick(BEKU, 1)[0], BEKU, 'g:beku'), meaningOf(pick(KATAKUNAI, 1)[0], KATAKUNAI, 'g:nikatakunai'),
      buildLine(pick(WOMOTTE, 1)[0], WOMOTTE, 'g:womotte'), meaningOf(pick(KINJIENAI, 1)[0], KINJIENAI, 'g:wokinjienai'),
    ]),
    sayIt({ id: 's_au_beku', cue: 'Last one: tell the story of your trip home. You took the last boat to go and see your mother.', scene: 'ferryisland', text: true, item: 'g:beku' }),
  ];
}

const WOHETE = ['s_nikagetsu_hete', 's_kyouto_hete', 's_kunan_hete', 's_shinsa_hete'], TOMOAROU = ['s_yuubin_tomoarou', 's_sensei_tomoarou', 's_puro_tomoarou', 's_daijin_tomoarou'];
const YOGINAKU = ['s_mawari_yoginaku', 's_chuushi_yoginaku', 's_heiten_yoginaku', 's_hikkoshi_yoginaku'], NAIMADEMO = ['s_mainichi_naimademo', 's_kanpeki_naimademo', 's_tetsudawa_naimademo', 's_okureta_naimademo'];
const KAWAKIRI = ['s_tokyo_kawakiri', 's_kanpai_kawakiri', 's_kare_kawakiri', 's_osaka_kawakiri'], ITARUMADE = ['s_kodomo_itarumade', 's_saifu_itarumade', 's_genzai_itarumade', 's_komakai_itarumade'];
const J174 = [...'郵封配'], J175 = [...'鉄橋線'], J176 = [...'祭季節'], WB61 = ['kozutsumi', 'takuhaibin', 'unkyuu', 'mawarimichi', 'bonodori', 'yukata'];
function chapter248(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kozutsumi'], ['hiroen'], 'wohete', WOHETE, [
    practise(choose({ tag: 'read', item: 'g:wohete', cols: 1, prompt: 'This train goes on to Osaka VIA Kyoto: きょうと＿ おおさかへ むかいます', opts: [{ jp: 'を へて', ok: true }, { jp: 'ともあろう' }, { jp: 'に いたるまで' }], ok: 'Correct. を へて: via, after going through.', no: 'Passing through a place: を へて.' })),
    choose({ tag: 'read', item: 'g:wohete', cols: 1, prompt: 'ながい くろうを へて, ゆめを かなえた. When did the dream come true?', opts: [{ jp: 'After a long struggle', ok: true }, { jp: 'Before any struggle' }], ok: 'Correct.', no: 'を へて: after going through.' })],
    sayIt({ id: 's_nikagetsu_hete', cue: 'Your grandmother’s parcel finally came. Say it arrived after two weeks.', scene: 'parcelbox', text: true, item: 'g:wohete' }));
  if (n === 1) return gStep(['takuhaibin'], ['kozutsumi'], 'tomoarou', TOMOAROU, [
    practise(choose({ tag: 'read', item: 'g:tomoarou', cols: 1, prompt: 'To think a PROFESSIONAL would make this mistake: プロ＿ ものが、こんな ミスを するとは', opts: [{ jp: 'ともあろう', ok: true }, { jp: 'を へて' }, { jp: 'ないまでも' }], ok: 'Correct. プロ ともあろう もの: a professional, of all people.', no: 'Someone who should know better: ともあろう.' })),
    choose({ tag: 'read', item: 'g:tomoarou', cols: 1, prompt: 'What feeling does ともあろう carry?', opts: [{ jp: 'Surprise or blame', ok: true }, { jp: 'Praise and thanks' }], ok: 'Correct.', no: 'They should know better: surprise or blame.' })],
    sayIt({ id: 's_yuubin_tomoarou', cue: 'Your parcel was lost. Complain: for the post office, of all places, to lose a parcel!', scene: 'postcounter', text: true, item: 'g:tomoarou' }));
  if (n === 2) return kanjiStep(J174, [...J171, ...J172, ...J173], [], [], base);
  return [
    practise(about('r_kozutsumi', 'read', 'Who sent the parcel?', 'Grandma Fumi', ['Kenji', 'Mika’s mother'])), about('r_kozutsumi', 'read', 'How long did it take?', 'Two weeks', ['One day', 'Two months']),
    about('r_kozutsumi', 'hear', 'How were the vegetables?', 'Fine', ['Rotten', 'Missing']),
    dialogue('At the post office.', [['Mika', 'f', 's_puro_tomoarou'], ['Clerk', 'm', 's_shinsa_hete'], ['Mika', 'f', 's_kunan_hete'], ['Clerk', 'm', 's_kyouto_hete']]),
    ...shuffle<Card>([
      recallSound(pick(J174, 1)[0]), recallLetter(pick(J174, 1)[0]), writeKana(pick(J174, 1)[0], 'free'),
      spell('kozutsumi', 'audio'), spell('takuhaibin', 'pic'), spell('kaifuu', 'audio'),
      buildLine(pick(WOHETE, 1)[0], WOHETE, 'g:wohete'), meaningOf(pick(TOMOAROU, 1)[0], TOMOAROU, 'g:tomoarou'), buildLine(pick(TOMOAROU, 1)[0], TOMOAROU, 'g:tomoarou'),
    ]),
    sayIt({ id: 's_sensei_tomoarou', cue: 'Last one: a teacher said something unkind. Say someone in a teacher’s position mustn’t say such a thing.', scene: 'friends', text: true, item: 'g:tomoarou' }),
  ];
}
function chapter249(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['unkyuu'], ['takuhaibin'], 'woyoginakusareru', YOGINAKU, [
    practise(choose({ tag: 'read', item: 'g:woyoginakusareru', cols: 1, prompt: 'The match HAD TO be called off: しあいは ちゅうしを＿', opts: [{ jp: 'よぎなく された', ok: true }, { jp: 'かわきりに した' }, { jp: 'へて いた' }], ok: 'Correct. ちゅうしを よぎなく された.', no: 'Forced by events: を よぎなく される.' })),
    choose({ tag: 'read', item: 'g:woyoginakusareru', cols: 1, prompt: 'Who chose the detour in まわりみちを よぎなく された?', opts: [{ jp: 'Nobody: events forced it', ok: true }, { jp: 'The speaker, happily' }], ok: 'Correct.', no: 'There was no choice.' })],
    sayIt({ id: 's_mawari_yoginaku', cue: 'Explain why you are late: an accident stopped the trains and you were forced to go the long way round.', scene: 'trainstop', text: true, item: 'g:woyoginakusareru' }));
  if (n === 1) return gStep(['mawarimichi'], ['unkyuu'], 'naimademo', NAIMADEMO, [
    practise(choose({ tag: 'read', item: 'g:naimademo', cols: 1, prompt: 'It needn’t be PERFECT, but I want a pass: かんぺきで＿、ごうかくてんは とりたい', opts: [{ jp: 'ないまでも', ok: true }, { jp: 'ともあろう' }, { jp: 'を へて' }], ok: 'Correct. かんぺきで ないまでも.', no: 'High bar, then a smaller one: ないまでも.' })),
    choose({ tag: 'read', item: 'g:naimademo', cols: 1, prompt: 'てつだわないまでも、じゃまは しないで. What is the minimum asked?', opts: [{ jp: 'Don’t get in the way', ok: true }, { jp: 'Help a lot' }], ok: 'Correct.', no: 'The part after ないまでも is the minimum.' })],
    sayIt({ id: 's_mainichi_naimademo', cue: 'Talk about your exercise plan: not every day, but at least three runs a week.', scene: 'detourmap', text: true, item: 'g:naimademo' }));
  if (n === 2) return kanjiStep(J175, [...J172, ...J173, ...J174], [], [], base);
  return [
    practise(about('r_unkyuu', 'read', 'What stopped Kenji’s line?', 'An accident', ['Snow', 'A strike'])), about('r_unkyuu', 'read', 'How did he go instead?', 'By bus', ['By taxi', 'On foot']),
    about('r_unkyuu', 'hear', 'Was he late for the meeting?', 'No, but only just', ['Yes, an hour late', 'He missed it']),
    dialogue('On the bus.', [['Kenji', 'm', 's_okureta_naimademo'], ['Haruka', 'f', 's_chuushi_yoginaku'], ['Kenji', 'm', 's_tetsudawa_naimademo'], ['Haruka', 'f', 's_hikkoshi_yoginaku']]),
    ...shuffle<Card>([
      recallSound(pick(J175, 1)[0]), recallLetter(pick([...J174, ...J175], 1)[0]), writeKana(pick(J175, 1)[0], 'free'),
      spell('unkyuu', 'audio'), spell('mawarimichi', 'pic'), spell('tetsudou', 'audio'),
      buildLine(pick(YOGINAKU, 1)[0], YOGINAKU, 'g:woyoginakusareru'), meaningOf(pick(NAIMADEMO, 1)[0], NAIMADEMO, 'g:naimademo'), buildLine(pick(NAIMADEMO, 1)[0], NAIMADEMO, 'g:naimademo'),
    ]),
    sayIt({ id: 's_heiten_yoginaku', cue: 'Last one: your favourite shop has closed. Say the recession forced it to close.', scene: 'cafe', text: true, item: 'g:woyoginakusareru' }),
  ];
}
function chapter250(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['bonodori'], ['mawarimichi'], 'wokawakirini', KAWAKIRI, [
    practise(choose({ tag: 'read', item: 'g:wokawakirini', cols: 1, prompt: 'The party KICKED OFF WITH a toast: かんぱい＿、パーティーが はじまった', opts: [{ jp: 'を かわきりに', ok: true }, { jp: 'に いたるまで' }, { jp: 'ないまでも' }], ok: 'Correct. かんぱいを かわきりに.', no: 'The first in a series: を かわきりに.' })),
    choose({ tag: 'read', item: 'g:wokawakirini', cols: 1, prompt: 'とうきょうを かわきりに ぜんこくで. Where does it start?', opts: [{ jp: 'Tokyo', ok: true }, { jp: 'Everywhere at once' }], ok: 'Correct.', no: 'The noun before を かわきりに comes first.' })],
    sayIt({ id: 's_tokyo_kawakiri', cue: 'Describe a festival tour: it opens in Tokyo and then goes round the country.', scene: 'festivalstalls', text: true, item: 'g:wokawakirini' }));
  if (n === 1) return gStep(['yukata'], ['bonodori'], 'niitarumade', ITARUMADE, [
    practise(choose({ tag: 'read', item: 'g:niitarumade', cols: 1, prompt: 'He checked everything RIGHT DOWN TO the details: こまかい ところ＿ しらべた', opts: [{ jp: 'に いたるまで', ok: true }, { jp: 'を かわきりに' }, { jp: 'を へて' }], ok: 'Correct. こまかい ところに いたるまで.', no: 'All the way to the far end: に いたるまで.' })),
    choose({ tag: 'read', item: 'g:niitarumade', cols: 1, prompt: 'What does に いたるまで stress?', opts: [{ jp: 'How far the range goes', ok: true }, { jp: 'Where it starts' }], ok: 'Correct.', no: 'It stretches the range to its far end.' })],
    sayIt({ id: 's_kodomo_itarumade', cue: 'You are at the Bon dance. Say everyone from children to the elderly is dancing.', scene: 'yukatakids', text: true, item: 'g:niitarumade' }));
  if (n === 2) return kanjiStep(J176, [...J173, ...J174, ...J175], [], [], base);
  return [
    practise(about('r_matsuri', 'read', 'Who did Mika go with?', 'Her little brother Yuta', ['Kenji', 'Grandma Fumi'])), about('r_matsuri', 'read', 'What were they wearing?', 'Yukata', ['Suits', 'Raincoats']),
    about('r_matsuri', 'hear', 'What started the Bon dance?', 'Fireworks', ['A speech', 'A drum contest']),
    dialogue('At the festival.', [['Yuta', 'm', 's_kanpai_kawakiri'], ['Mika', 'f', 's_genzai_itarumade'], ['Stall owner', 'm', 's_osaka_kawakiri'], ['Mika', 'f', 's_saifu_itarumade']]),
    ...shuffle<Card>([
      recallSound(pick(J176, 1)[0]), recallLetter(pick([...J175, ...J176], 1)[0]), writeKana(pick(J176, 1)[0], 'free'),
      spell('bonodori', 'audio'), spell('yukata', 'pic'), spell('matsuri', 'audio'),
      buildLine(pick(KAWAKIRI, 1)[0], KAWAKIRI, 'g:wokawakirini'), meaningOf(pick(ITARUMADE, 1)[0], ITARUMADE, 'g:niitarumade'), buildLine(pick(ITARUMADE, 1)[0], ITARUMADE, 'g:niitarumade'),
    ]),
    sayIt({ id: 's_kare_kawakiri', cue: 'Last one: describe a meeting. Starting with his remark, everyone began to give their opinion.', scene: 'office', text: true, item: 'g:wokawakirini' }),
  ];
}
function chapter251(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kozutsumi', 'read', 'What was in the parcel?', 'Vegetables', ['Books', 'Clothes'])), q('r_kozutsumi', 'read', 'Who was angry?', 'Mika', ['Grandma Fumi', 'The post office']),
    practise(q('r_unkyuu', 'read', 'When did the accident happen?', 'In the morning', ['At night', 'At lunch'])), q('r_unkyuu', 'read', 'What did Kenji have that day?', 'A meeting', ['A day off', 'An exam']),
    practise(q('r_matsuri', 'read', 'What season was the festival?', 'Summer', ['Winter', 'Spring'])), q('r_matsuri', 'read', 'Who was dancing?', 'Everyone, young and old', ['Only children', 'Only the elderly']),
  ];
  if (n === 1) return [
    practise(q('r_kozutsumi', 'hear', 'How long did the parcel take?', 'Two weeks', ['Two days', 'A month'])), q('r_unkyuu', 'hear', 'How did Kenji get to work?', 'By bus, the long way round', ['By train as usual', 'He stayed home']),
    practise(q('r_matsuri', 'hear', 'Who is Yuta?', 'Mika’s little brother', ['Kenji’s son', 'Mika’s cousin'])), q('r_matsuri', 'hear', 'What came first?', 'Fireworks', ['The dance', 'The goldfish game']),
    meaningOf(pick(WOHETE, 1)[0], WOHETE, 'g:wohete'), meaningOf(pick(YOGINAKU, 1)[0], YOGINAKU, 'g:woyoginakusareru'), meaningOf(pick(KAWAKIRI, 1)[0], KAWAKIRI, 'g:wokawakirini'), meaningOf(pick(ITARUMADE, 1)[0], ITARUMADE, 'g:niitarumade'),
  ];
  if (n === 2) return [
    dialogue('A long week.', [['Mika', 'f', 's_nikagetsu_hete'], ['Kenji', 'm', 's_mawari_yoginaku'], ['Aya', 'f', 's_kanpeki_naimademo'], ['Mika', 'f', 's_kodomo_itarumade']]),
    practise(buildLine('s_daijin_tomoarou', TOMOAROU, 'g:tomoarou')), buildLine('s_mainichi_naimademo', NAIMADEMO, 'g:naimademo'), buildLine('s_komakai_itarumade', ITARUMADE, 'g:niitarumade'),
    sayIt({ id: 's_kunan_hete', cue: 'Tell the story of a friend: after a long struggle, he made his dream come true.', scene: 'friends', text: true, item: 'g:wohete' }),
    sayIt({ id: 's_daijin_tomoarou', cue: 'React to the news: for a minister of all people to lie!', scene: 'talk', text: true, item: 'g:tomoarou' }),
    sayIt({ id: 's_okureta_naimademo', cue: 'Tell a colleague about your commute: you weren’t actually late, but it was close.', scene: 'office', text: true, item: 'g:naimademo' }),
    sayIt({ id: 's_kanpai_kawakiri', cue: 'Describe the start of a party: it kicked off with a toast.', scene: 'friends', text: true, item: 'g:wokawakirini' }),
  ];
  const J = [...J174, ...J175, ...J176];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB61, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WOHETE, 1)[0], WOHETE, 'g:wohete'), meaningOf(pick(TOMOAROU, 1)[0], TOMOAROU, 'g:tomoarou'), buildLine(pick(YOGINAKU, 1)[0], YOGINAKU, 'g:woyoginakusareru'), meaningOf(pick(NAIMADEMO, 1)[0], NAIMADEMO, 'g:naimademo'),
      buildLine(pick(KAWAKIRI, 1)[0], KAWAKIRI, 'g:wokawakirini'), meaningOf(pick(ITARUMADE, 1)[0], ITARUMADE, 'g:niitarumade'),
    ]),
    sayIt({ id: 's_saifu_itarumade', cue: 'Last one: report a theft. Everything was stolen, from your bag right down to your wallet.', scene: 'talk', text: true, item: 'g:niitarumade' }),
  ];
}

const IZASHIRAZU = ['s_kodomo_izashirazu', 's_mukashi_izashirazu', 's_shoshinsha_izashirazu', 's_ichido_izashirazu'], ATARANAI = ['s_odoroku_ataranai', 's_shinpai_ataranai', 's_semeru_ataranai', 's_sawagu_ataranai'];
const TOIEDOMO = ['s_isha_toiedomo', 's_wakai_toiedomo', 's_ichien_toiedomo', 's_tomodachi_toiedomo'], BAKOSO = ['s_omoeba_koso', 's_aiseba_koso', 's_kenkou_koso', 's_shinrai_koso'];
const MONOTOMO = ['s_ame_monotomosezu', 's_kega_monotomosezu', 's_nenrei_monotomosezu', 's_hantai_monotomosezu'], NGATAME = ['s_inochi_ngatame', 's_katan_gatame', 's_shiran_gatame', 's_uran_gatame'];
const J177 = [...'預額損'], J178 = [...'診検療'], J179 = [...'災害避'], WB62 = ['tsuuchou', 'genkin', 'kenkoushindan', 'choushinki', 'bousai', 'hinanjo'];
function chapter252(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tsuuchou'], ['yukata'], 'naraizashirazu', IZASHIRAZU, [
    practise(choose({ tag: 'read', item: 'g:naraizashirazu', cols: 1, prompt: 'A BEGINNER, maybe, but a pro mustn’t: しょしんしゃなら＿、プロが まちがえては こまる', opts: [{ jp: 'いざしらず', ok: true }, { jp: 'あたらない' }, { jp: 'ものともせず' }], ok: 'Correct. しょしんしゃなら いざしらず.', no: 'Excuse A, blame B: なら いざしらず.' })),
    choose({ tag: 'read', item: 'g:naraizashirazu', cols: 1, prompt: 'What does the B part usually carry?', opts: [{ jp: 'Surprise or blame', ok: true }, { jp: 'Praise' }], ok: 'Correct.', no: 'B usually carries surprise or blame.' })],
    sayIt({ id: 's_mukashi_izashirazu', cue: 'The bank clerk explains: in the old days, perhaps, but now you can transfer money by phone.', scene: 'bankcounter', text: true, item: 'g:naraizashirazu' }));
  if (n === 1) return gStep(['genkin'], ['tsuuchou'], 'niataranai', ATARANAI, [
    practise(choose({ tag: 'read', item: 'g:niataranai', cols: 1, prompt: 'No need to BLAME him: かれを せめるには＿', opts: [{ jp: 'あたらない', ok: true }, { jp: 'いざしらず' }, { jp: 'といえども' }], ok: 'Correct. せめるには あたらない.', no: 'Not called for: に あたらない.' })),
    choose({ tag: 'read', item: 'g:niataranai', cols: 1, prompt: 'おどろくに あたらない means…', opts: [{ jp: 'It is no surprise', ok: true }, { jp: 'It is very surprising' }], ok: 'Correct.', no: 'There is no need to be surprised.' })],
    sayIt({ id: 's_shinpai_ataranai', cue: 'A friend has a small cut. Tell them an injury like this is nothing to worry about.', scene: 'atmscreen', text: true, item: 'g:niataranai' }));
  if (n === 2) return kanjiStep(J177, [...J174, ...J175, ...J176], [], [], base);
  return [
    practise(about('r_tsuuchou', 'read', 'Where did Kenji go?', 'The bank', ['The post office', 'The station'])), about('r_tsuuchou', 'read', 'What did he make?', 'A new bankbook', ['A credit card', 'A loan']),
    about('r_tsuuchou', 'hear', 'What surprised nobody?', 'The low interest', ['The long queue', 'The high fees']),
    dialogue('At the bank.', [['Clerk', 'f', 's_shoshinsha_izashirazu'], ['Kenji', 'm', 's_ichien_toiedomo'], ['Clerk', 'f', 's_semeru_ataranai'], ['Kenji', 'm', 's_ichido_izashirazu']]),
    ...shuffle<Card>([
      recallSound(pick(J177, 1)[0]), recallLetter(pick(J177, 1)[0]), writeKana(pick(J177, 1)[0], 'free'),
      spell('tsuuchou', 'audio'), spell('genkin', 'pic'), spell('yokin', 'audio'),
      buildLine(pick(IZASHIRAZU, 1)[0], IZASHIRAZU, 'g:naraizashirazu'), meaningOf(pick(ATARANAI, 1)[0], ATARANAI, 'g:niataranai'), buildLine(pick(ATARANAI, 1)[0], ATARANAI, 'g:niataranai'),
    ]),
    sayIt({ id: 's_kodomo_izashirazu', cue: 'Last one: an adult friend didn’t know something basic. Say a child, maybe, but for an adult not to know that!', scene: 'friends', text: true, item: 'g:naraizashirazu' }),
  ];
}
function chapter253(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kenkoushindan'], ['genkin'], 'toiedomo', TOIEDOMO, [
    practise(choose({ tag: 'read', item: 'g:toiedomo', cols: 1, prompt: 'EVEN a single yen can’t be wasted: いちえんと＿、むだには できない', opts: [{ jp: 'いえども', ok: true }, { jp: 'いざしらず' }, { jp: 'あらんがため' }], ok: 'Correct. いちえんと いえども.', no: 'Even this case: と いえども.' })),
    choose({ tag: 'read', item: 'g:toiedomo', cols: 1, prompt: 'と いえども is a formal version of…', opts: [{ jp: 'ても / でも', ok: true }, { jp: 'から' }, { jp: 'ので' }], ok: 'Correct.', no: 'It works like ても or でも.' })],
    sayIt({ id: 's_wakai_toiedomo', cue: 'Advise a young colleague: young or not, you should have a check-up every year.', scene: 'clinicroom', text: true, item: 'g:toiedomo' }));
  if (n === 1) return gStep(['choushinki'], ['kenkoushindan'], 'bakoso', BAKOSO, [
    practise(choose({ tag: 'read', item: 'g:bakoso', cols: 1, prompt: 'It’s BECAUSE I trust you: しんらいして いれ＿、ほんとうの ことを いうのです', opts: [{ jp: 'ばこそ', ok: true }, { jp: 'ども' }, { jp: 'ず' }], ok: 'Correct. いればこそ.', no: 'The real reason: ば form + こそ.' })),
    choose({ tag: 'read', item: 'g:bakoso', cols: 1, prompt: 'ばこそ often explains…', opts: [{ jp: 'A kind reason behind something hard', ok: true }, { jp: 'A reason for failing' }], ok: 'Correct.', no: 'It shows the real, often caring, reason.' })],
    sayIt({ id: 's_omoeba_koso', cue: 'You are being strict with a friend about smoking. Say it’s precisely because you care about their health.', scene: 'stethoscope', text: true, item: 'g:bakoso' }));
  if (n === 2) return kanjiStep(J178, [...J175, ...J176, ...J177], [], [], base);
  return [
    practise(about('r_kenshin', 'read', 'What did Kenji have?', 'A health check-up', ['A job interview', 'A driving test'])), about('r_kenshin', 'read', 'Who is Dr Mori?', 'The doctor', ['Kenji’s boss', 'A nurse']),
    about('r_kenshin', 'hear', 'Why is Dr Mori strict?', 'Because the doctor cares about his health', ['Because the doctor is angry', 'Because he was late']),
    dialogue('In the clinic.', [['Dr Mori', 'f', 's_isha_toiedomo'], ['Kenji', 'm', 's_kenkou_koso'], ['Dr Mori', 'f', 's_shinrai_koso'], ['Kenji', 'm', 's_tomodachi_toiedomo']]),
    ...shuffle<Card>([
      recallSound(pick(J178, 1)[0]), recallLetter(pick(J178, 1)[0]), writeKana(pick(J178, 1)[0], 'free'),
      spell('kenkoushindan', 'audio'), spell('choushinki', 'pic'), spell('kensa', 'audio'),
      buildLine(pick(TOIEDOMO, 1)[0], TOIEDOMO, 'g:toiedomo'), meaningOf(pick(BAKOSO, 1)[0], BAKOSO, 'g:bakoso'), buildLine(pick(BAKOSO, 1)[0], BAKOSO, 'g:bakoso'),
    ]),
    sayIt({ id: 's_aiseba_koso', cue: 'Last one: explain parenting to a friend. It’s because you love your children that you scold them.', scene: 'home', text: true, item: 'g:bakoso' }),
  ];
}
function chapter254(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['bousai'], ['choushinki'], 'womonotomosezu', MONOTOMO, [
    practise(choose({ tag: 'read', item: 'g:womonotomosezu', cols: 1, prompt: 'IGNORING his injury, he ran to the end: かれは けがを＿、さいごまで はしった', opts: [{ jp: 'ものともせず', ok: true }, { jp: 'いえども' }, { jp: 'あたらず' }], ok: 'Correct. けがを ものともせず.', no: 'Pushing on through: を ものともせず.' })),
    choose({ tag: 'read', item: 'g:womonotomosezu', cols: 1, prompt: 'Who is を ものともせず usually about?', opts: [{ jp: 'Other people, admiringly', ok: true }, { jp: 'Yourself, proudly' }], ok: 'Correct.', no: 'It praises other people.' })],
    sayIt({ id: 's_ame_monotomosezu', cue: 'Describe the drill: undeterred by the heavy rain, they carried on.', scene: 'disasterdrill', text: true, item: 'g:womonotomosezu' }));
  if (n === 1) return gStep(['hinanjo'], ['bousai'], 'ngatame', NGATAME, [
    practise(choose({ tag: 'read', item: 'g:ngatame', cols: 1, prompt: 'DETERMINED TO WIN, they practised: しあいに かた＿、やすまず れんしゅうした', opts: [{ jp: 'んが ため', ok: true }, { jp: 'ばこそ' }, { jp: 'いざしらず' }], ok: 'Correct. かたんが ため.', no: 'Strong purpose: ない-stem + んが ため.' })),
    choose({ tag: 'read', item: 'g:ngatame', cols: 1, prompt: 'する + んが ため becomes…', opts: [{ jp: 'せんが ため', ok: true }, { jp: 'しんが ため' }, { jp: 'すんが ため' }], ok: 'Correct.', no: 'する → せんが ため.' })],
    sayIt({ id: 's_inochi_ngatame', cue: 'Explain the drill: we hold one every year to protect lives.', scene: 'evacmap', text: true, item: 'g:ngatame' }));
  if (n === 2) return kanjiStep(J179, [...J176, ...J177, ...J178], [], [], base);
  return [
    practise(about('r_bousai', 'read', 'What happened on Sunday?', 'A disaster drill', ['A festival', 'A marathon'])), about('r_bousai', 'read', 'Who led everyone?', 'Mr Sato', ['Kenji', 'A firefighter']),
    about('r_bousai', 'hear', 'What was the weather?', 'Heavy rain', ['Snow', 'Bright sun']),
    dialogue('At the drill.', [['Mr Sato', 'm', 's_inochi_ngatame'], ['Mika', 'f', 's_nenrei_monotomosezu'], ['Mr Sato', 'm', 's_sawagu_ataranai'], ['Mika', 'f', 's_hantai_monotomosezu']]),
    ...shuffle<Card>([
      recallSound(pick(J179, 1)[0]), recallLetter(pick(J179, 1)[0]), writeKana(pick(J179, 1)[0], 'free'),
      spell('bousai', 'audio'), spell('hinanjo', 'pic'), spell('saigai', 'audio'),
      buildLine(pick(MONOTOMO, 1)[0], MONOTOMO, 'g:womonotomosezu'), meaningOf(pick(NGATAME, 1)[0], NGATAME, 'g:ngatame'), buildLine(pick(NGATAME, 1)[0], NGATAME, 'g:ngatame'),
    ]),
    sayIt({ id: 's_shiran_gatame', cue: 'Last one: describe a reporter. Determined to learn the truth, she headed to the scene.', scene: 'talk', text: true, item: 'g:ngatame' }),
  ];
}
function chapter255(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_tsuuchou', 'read', 'What can you do by phone now?', 'Everything', ['Nothing', 'Only check the balance'])), q('r_tsuuchou', 'read', 'How was the interest?', 'Low', ['High', 'Free']),
    practise(q('r_kenshin', 'read', 'Whose check-up was it?', 'The company’s', ['A sports club’s', 'A school’s'])), q('r_kenshin', 'read', 'What did Dr Mori say Kenji needs?', 'To be careful', ['A long holiday', 'An operation']),
    practise(q('r_bousai', 'read', 'Where did Mr Sato take everyone?', 'To the shelter', ['To the station', 'Home'])), q('r_bousai', 'read', 'How often is the drill?', 'Every year', ['Every month', 'Once only']),
  ];
  if (n === 1) return [
    practise(q('r_tsuuchou', 'hear', 'Who spoke to Kenji?', 'The clerk at the counter', ['His boss', 'Mika'])), q('r_kenshin', 'hear', 'Is Kenji old?', 'No, he is young', ['Yes, very', 'Nobody says']),
    practise(q('r_bousai', 'hear', 'Why do they do the drill?', 'To protect lives', ['For fun', 'To win a prize'])), q('r_bousai', 'hear', 'When was the drill?', 'Sunday', ['Monday', 'Friday']),
    meaningOf(pick(IZASHIRAZU, 1)[0], IZASHIRAZU, 'g:naraizashirazu'), meaningOf(pick(TOIEDOMO, 1)[0], TOIEDOMO, 'g:toiedomo'), meaningOf(pick(MONOTOMO, 1)[0], MONOTOMO, 'g:womonotomosezu'), meaningOf(pick(NGATAME, 1)[0], NGATAME, 'g:ngatame'),
  ];
  if (n === 2) return [
    dialogue('A serious week.', [['Kenji', 'm', 's_odoroku_ataranai'], ['Mika', 'f', 's_omoeba_koso'], ['Aya', 'f', 's_kega_monotomosezu'], ['Kenji', 'm', 's_katan_gatame']]),
    practise(buildLine('s_mukashi_izashirazu', IZASHIRAZU, 'g:naraizashirazu')), buildLine('s_isha_toiedomo', TOIEDOMO, 'g:toiedomo'), buildLine('s_nenrei_monotomosezu', MONOTOMO, 'g:womonotomosezu'),
    sayIt({ id: 's_ichido_izashirazu', cue: 'Talk to a colleague: once might be fine, but making the same mistake again and again isn’t.', scene: 'office', text: true, item: 'g:naraizashirazu' }),
    sayIt({ id: 's_sawagu_ataranai', cue: 'Calm a friend after a small earthquake: no need to make a fuss.', scene: 'home', text: true, item: 'g:niataranai' }),
    sayIt({ id: 's_shinrai_koso', cue: 'Tell a friend a hard truth: it’s because you trust them that you are telling them.', scene: 'cafe', text: true, item: 'g:bakoso' }),
    sayIt({ id: 's_uran_gatame', cue: 'Warn a friend about adverts: lies told just to make a sale are soon found out.', scene: 'talk', text: true, item: 'g:ngatame' }),
  ];
  const J = [...J177, ...J178, ...J179];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB62, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(IZASHIRAZU, 1)[0], IZASHIRAZU, 'g:naraizashirazu'), meaningOf(pick(ATARANAI, 1)[0], ATARANAI, 'g:niataranai'), buildLine(pick(TOIEDOMO, 1)[0], TOIEDOMO, 'g:toiedomo'), meaningOf(pick(BAKOSO, 1)[0], BAKOSO, 'g:bakoso'),
      buildLine(pick(MONOTOMO, 1)[0], MONOTOMO, 'g:womonotomosezu'), meaningOf(pick(NGATAME, 1)[0], NGATAME, 'g:ngatame'),
    ]),
    sayIt({ id: 's_tomodachi_toiedomo', cue: 'Last one: a friend wants to borrow money. Friends or not, you want to avoid lending each other money.', scene: 'friends', text: true, item: 'g:toiedomo' }),
  ];
}

const TOWAIE = ['s_aki_towaie', 's_asobi_towaie', 's_yasumi_towaie', 's_shinjin_towaie'], NASHINI = ['s_renshuu_nashini', 's_kotowari_nashini', 's_yoyaku_nashini', 's_doryoku_nashini'];
const YAMANAI = ['s_seikou_yamanai', 's_kenkou_yamanai', 's_aishite_yamanai', 's_sonkei_yamanai'], TOKORODA = ['s_gyara_tokoro', 's_deban_tokoro', 's_seiseki_tokoro', 's_shinchoku_tokoro'];
const KIWAMARI = ['s_meiwaku_kiwamarinai', 's_shitsurei_kiwamarinai', 's_kiken_kiwamarinai', 's_fuben_kiwamarinai'], MONOWO = ['s_ieba_monowo', 's_kakunin_monowo', 's_hayaku_monowo', 's_kiite_monowo'];
const J180 = [...'競賞退'], J181 = [...'監督撮'], J182 = [...'燃源染'], WB63 = ['undoukai', 'tsunahiki', 'ekisutora', 'rokechi', 'bunbetsu', 'risaikuru'];
function chapter256(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['undoukai'], ['hinanjo'], 'towaie', TOWAIE, [
    practise(choose({ tag: 'read', item: 'g:towaie', cols: 1, prompt: 'It’s my DAY OFF, but I still check email: やすみ＿、しごとの メールは みて しまう', opts: [{ jp: 'とは いえ', ok: true }, { jp: 'なしに' }, { jp: 'ものを' }], ok: 'Correct. やすみとは いえ.', no: 'Admit, then a surprise: とは いえ.' })),
    choose({ tag: 'read', item: 'g:towaie', cols: 1, prompt: 'とは いえ is close to…', opts: [{ jp: 'けれども', ok: true }, { jp: 'だから' }, { jp: 'それで' }], ok: 'Correct.', no: 'It works like けれども.' })],
    sayIt({ id: 's_aki_towaie', cue: 'At the sports day, say it may be autumn, but it’s still hot in the daytime.', scene: 'sportsday', text: true, item: 'g:towaie' }));
  if (n === 1) return gStep(['tsunahiki'], ['undoukai'], 'nashini', NASHINI, [
    practise(choose({ tag: 'read', item: 'g:nashini', cols: 1, prompt: 'Don’t use my things WITHOUT ASKING: ことわり＿ ひとの ものを つかわないで', opts: [{ jp: 'なしに', ok: true }, { jp: 'とは いえ' }, { jp: 'きわまりない' }], ok: 'Correct. ことわり なしに.', no: 'Without a needed thing: なしに.' })),
    choose({ tag: 'read', item: 'g:nashini', cols: 1, prompt: 'どりょく なしに せいこうは ない means…', opts: [{ jp: 'No success without effort', ok: true }, { jp: 'Success needs no effort' }], ok: 'Correct.', no: 'なしに: without.' })],
    sayIt({ id: 's_renshuu_nashini', cue: 'Your team lost. Laugh and say there’s no way you could win without practice.', scene: 'tugofwar', text: true, item: 'g:nashini' }));
  if (n === 2) return kanjiStep(J180, [...J177, ...J178, ...J179], [], [], base);
  return [
    practise(about('r_undoukai', 'read', 'Whose sports day was it?', 'Aya’s company’s', ['Yuta’s school’s', 'Kenji’s company’s'])), about('r_undoukai', 'read', 'What was the weather like?', 'Very hot', ['Cold', 'Rainy']),
    about('r_undoukai', 'hear', 'What did Aya’s team lose?', 'The tug of war', ['The relay', 'The quiz']),
    dialogue('At the sports day.', [['Aya', 'f', 's_asobi_towaie'], ['Haruka', 'f', 's_doryoku_nashini'], ['Kenji', 'm', 's_shinjin_towaie'], ['Aya', 'f', 's_kotowari_nashini']]),
    ...shuffle<Card>([
      recallSound(pick(J180, 1)[0]), recallLetter(pick(J180, 1)[0]), writeKana(pick(J180, 1)[0], 'free'),
      spell('undoukai', 'audio'), spell('tsunahiki', 'pic'), spell('kyousou', 'audio'),
      buildLine(pick(TOWAIE, 1)[0], TOWAIE, 'g:towaie'), meaningOf(pick(NASHINI, 1)[0], NASHINI, 'g:nashini'), buildLine(pick(NASHINI, 1)[0], NASHINI, 'g:nashini'),
    ]),
    sayIt({ id: 's_yoyaku_nashini', cue: 'Last one: a friend wants to try a famous restaurant. Say few places let you in without a reservation.', scene: 'cafe', text: true, item: 'g:nashini' }),
  ];
}
function chapter257(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ekisutora'], ['tsunahiki'], 'teyamanai', YAMANAI, [
    practise(choose({ tag: 'read', item: 'g:teyamanai', cols: 1, prompt: 'He LOVES his hometown with all his heart: かれは ふるさとを あいして＿', opts: [{ jp: 'やまない', ok: true }, { jp: 'ものを' }, { jp: 'なしに' }], ok: 'Correct. あいして やまない.', no: 'A feeling that never stops: て やまない.' })),
    choose({ tag: 'read', item: 'g:teyamanai', cols: 1, prompt: 'Where would you hear て やみません?', opts: [{ jp: 'In speeches and letters', ok: true }, { jp: 'In casual chat' }], ok: 'Correct.', no: 'It is formal.' })],
    sayIt({ id: 's_sonkei_yamanai', cue: 'Talk about someone you admire: the person you respect above all is your grandfather.', scene: 'extrascrowd', text: true, item: 'g:teyamanai' }));
  if (n === 1) return gStep(['rokechi'], ['ekisutora'], 'toittatokoroda', TOKORODA, [
    practise(choose({ tag: 'read', item: 'g:toittatokoroda', cols: 1, prompt: 'We’re ABOUT halfway: しんちょくは はんぶん＿', opts: [{ jp: 'と いった ところです', ok: true }, { jp: 'とは いえ' }, { jp: 'きわまりない' }], ok: 'Correct.', no: 'A rough, small amount: と いった ところだ.' })),
    choose({ tag: 'read', item: 'g:toittatokoroda', cols: 1, prompt: 'How does と いった ところだ usually sound?', opts: [{ jp: 'Modest, a bit disappointed', ok: true }, { jp: 'Very proud' }], ok: 'Correct.', no: 'It gives a modest, rough amount.' })],
    sayIt({ id: 's_gyara_tokoro', cue: 'A friend asks about the extra job. Say the pay is about a thousand yen, if that.', scene: 'filmset', text: true, item: 'g:toittatokoroda' }));
  if (n === 2) return kanjiStep(J181, [...J178, ...J179, ...J180], [], [], base);
  return [
    practise(about('r_roke', 'read', 'What did Ryō become?', 'A film extra', ['A director', 'A camera operator'])), about('r_roke', 'read', 'How much was the pay?', 'About a thousand yen', ['Ten thousand yen', 'Nothing']),
    about('r_roke', 'hear', 'When did Ryō go to the location?', 'At five in the morning', ['At noon', 'At night']),
    dialogue('On set.', [['Ryō', 'm', 's_deban_tokoro'], ['Mika', 'f', 's_aishite_yamanai'], ['Ryō', 'm', 's_shinchoku_tokoro'], ['Mika', 'f', 's_seikou_yamanai']]),
    ...shuffle<Card>([
      recallSound(pick(J181, 1)[0]), recallLetter(pick(J181, 1)[0]), writeKana(pick(J181, 1)[0], 'free'),
      spell('ekisutora', 'audio'), spell('rokechi', 'pic'), spell('kantoku', 'audio'),
      buildLine(pick(YAMANAI, 1)[0], YAMANAI, 'g:teyamanai'), meaningOf(pick(TOKORODA, 1)[0], TOKORODA, 'g:toittatokoroda'), buildLine(pick(TOKORODA, 1)[0], TOKORODA, 'g:toittatokoroda'),
    ]),
    sayIt({ id: 's_kenkou_yamanai', cue: 'Last one: end a formal letter. You wish everyone the very best of health.', scene: 'message', text: true, item: 'g:teyamanai' }),
  ];
}
function chapter258(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['bunbetsu'], ['rokechi'], 'kiwamarinai', KIWAMARI, [
    practise(choose({ tag: 'read', item: 'g:kiwamarinai', cols: 1, prompt: 'Not replying is the HEIGHT of rudeness: へんじも しないとは、しつれい＿', opts: [{ jp: 'きわまりない', ok: true }, { jp: 'ものを' }, { jp: 'やまない' }], ok: 'Correct. しつれい きわまりない.', no: 'To the limit: きわまりない.' })),
    choose({ tag: 'read', item: 'g:kiwamarinai', cols: 1, prompt: 'Which goes with きわまりない?', opts: [{ jp: 'めいわく', ok: true }, { jp: 'しあわせ' }], ok: 'Correct.', no: 'It is for bad qualities.' })],
    sayIt({ id: 's_meiwaku_kiwamarinai', cue: 'Complain about a neighbour: putting rubbish out at night is extremely inconsiderate.', scene: 'rubbishsort', text: true, item: 'g:kiwamarinai' }));
  if (n === 1) return gStep(['risaikuru'], ['bunbetsu'], 'monowo', MONOWO, [
    practise(choose({ tag: 'read', item: 'g:monowo', cols: 1, prompt: 'IF ONLY we’d left earlier: はやく でれば まにあった＿', opts: [{ jp: 'ものを', ok: true }, { jp: 'とは いえ' }, { jp: 'なしに' }], ok: 'Correct. まにあった ものを.', no: 'Regret: ものを.' })),
    choose({ tag: 'read', item: 'g:monowo', cols: 1, prompt: 'What feeling does ものを add?', opts: [{ jp: 'Regret or complaint', ok: true }, { jp: 'Joy' }], ok: 'Correct.', no: 'It sounds regretful, a little reproachful.' })],
    sayIt({ id: 's_ieba_monowo', cue: 'A friend struggled alone. Tell them that if only they’d told you, you would have helped.', scene: 'recyclebins', text: true, item: 'g:monowo' }));
  if (n === 2) return kanjiStep(J182, [...J179, ...J180, ...J181], [], [], base);
  return [
    practise(about('r_bunbetsu', 'read', 'When was the rubbish put out?', 'At night', ['In the morning', 'On a holiday'])), about('r_bunbetsu', 'read', 'Who was angry?', 'Mr Sato', ['Mika', 'The landlord']),
    about('r_bunbetsu', 'hear', 'What else was wrong?', 'The sorting', ['The bags were too big', 'The bin was broken']),
    dialogue('At the rubbish point.', [['Mr Sato', 'm', 's_shitsurei_kiwamarinai'], ['Mika', 'f', 's_kakunin_monowo'], ['Mr Sato', 'm', 's_kiite_monowo'], ['Mika', 'f', 's_fuben_kiwamarinai']]),
    ...shuffle<Card>([
      recallSound(pick(J182, 1)[0]), recallLetter(pick(J182, 1)[0]), writeKana(pick(J182, 1)[0], 'free'),
      spell('bunbetsu', 'audio'), spell('risaikuru', 'pic'), spell('shigen', 'audio'),
      buildLine(pick(KIWAMARI, 1)[0], KIWAMARI, 'g:kiwamarinai'), meaningOf(pick(MONOWO, 1)[0], MONOWO, 'g:monowo'), buildLine(pick(MONOWO, 1)[0], MONOWO, 'g:monowo'),
    ]),
    sayIt({ id: 's_kiken_kiwamarinai', cue: 'Last one: warn a friend. Speeding on a rainy day is extremely dangerous.', scene: 'talk', text: true, item: 'g:kiwamarinai' }),
  ];
}
function chapter259(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_undoukai', 'read', 'What season was it?', 'Autumn', ['Spring', 'Winter'])), q('r_undoukai', 'read', 'Why did they lose?', 'No practice', ['Bad luck', 'A broken rope']),
    practise(q('r_roke', 'read', 'Who is Ryō?', 'Mika’s cousin', ['Kenji’s boss', 'A famous actor'])), q('r_roke', 'read', 'How does Ryō feel about the director?', 'He deeply admires the director', ['He dislikes the director', 'He has never heard of him']),
    practise(q('r_bunbetsu', 'read', 'Where did it happen?', 'Mika’s flats', ['Kenji’s office', 'The station'])), q('r_bunbetsu', 'read', 'What would Mr Sato have done?', 'Shown them how', ['Called the police', 'Moved away']),
  ];
  if (n === 1) return [
    practise(q('r_undoukai', 'hear', 'How did Aya react?', 'She laughed', ['She cried', 'She was angry'])), q('r_roke', 'hear', 'What was the job?', 'A film extra', ['A waiter', 'A driver']),
    practise(q('r_bunbetsu', 'hear', 'What did Mr Sato call it?', 'Extremely inconsiderate', ['Very kind', 'A small thing'])), q('r_roke', 'hear', 'How early did Ryō start?', 'Five in the morning', ['Nine', 'Noon']),
    meaningOf(pick(TOWAIE, 1)[0], TOWAIE, 'g:towaie'), meaningOf(pick(YAMANAI, 1)[0], YAMANAI, 'g:teyamanai'), meaningOf(pick(KIWAMARI, 1)[0], KIWAMARI, 'g:kiwamarinai'), meaningOf(pick(MONOWO, 1)[0], MONOWO, 'g:monowo'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Aya', 'f', 's_renshuu_nashini'], ['Kenji', 'm', 's_seiseki_tokoro'], ['Mika', 'f', 's_meiwaku_kiwamarinai'], ['Aya', 'f', 's_hayaku_monowo']]),
    practise(buildLine('s_yasumi_towaie', TOWAIE, 'g:towaie')), buildLine('s_aishite_yamanai', YAMANAI, 'g:teyamanai'), buildLine('s_fuben_kiwamarinai', KIWAMARI, 'g:kiwamarinai'),
    sayIt({ id: 's_shinjin_towaie', cue: 'Talk about a new colleague: new or not, this mistake can’t be excused.', scene: 'office', text: true, item: 'g:towaie' }),
    sayIt({ id: 's_kotowari_nashini', cue: 'Your flatmate used your things. Ask them not to use other people’s things without asking.', scene: 'home', text: true, item: 'g:nashini' }),
    sayIt({ id: 's_deban_tokoro', cue: 'Talk about your film role, modestly: your part is about three seconds, at most.', scene: 'filmset', text: true, item: 'g:toittatokoroda' }),
    sayIt({ id: 's_kakunin_monowo', cue: 'You made a mistake. Say, with regret: if only you’d checked.', scene: 'office', text: true, item: 'g:monowo' }),
  ];
  const J = [...J180, ...J181, ...J182];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB63, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(TOWAIE, 1)[0], TOWAIE, 'g:towaie'), meaningOf(pick(NASHINI, 1)[0], NASHINI, 'g:nashini'), buildLine(pick(YAMANAI, 1)[0], YAMANAI, 'g:teyamanai'), meaningOf(pick(TOKORODA, 1)[0], TOKORODA, 'g:toittatokoroda'),
      buildLine(pick(KIWAMARI, 1)[0], KIWAMARI, 'g:kiwamarinai'), meaningOf(pick(MONOWO, 1)[0], MONOWO, 'g:monowo'),
    ]),
    sayIt({ id: 's_doryoku_nashini', cue: 'Last one: encourage a friend. There’s no success without effort.', scene: 'friends', text: true, item: 'g:nashini' }),
  ];
}

const SARUKOTO = ['s_yachin_sarukoto', 's_aji_sarukoto', 's_nouryoku_sarukoto', 's_dezain_sarukoto'], TEMAE = ['s_oya_temae', 's_buka_temae', 's_yakusoku_temae', 's_kodomo_temae'];
const TARITOMO = ['s_ichinichi_taritomo', 's_ichien_taritomo', 's_ippun_taritomo', 's_hitori_taritomo'], TOAREBA = ['s_kazoku_toareba', 's_shigoto_toareba', 's_kimi_toareba', 's_hitsuyou_toareba'];
const SOBAKARA = ['s_katazukeru_sobakara', 's_oboeru_sobakara', 's_kau_sobakara', 's_harau_sobakara'], NARINI = ['s_watashi_narini', 's_kodomo_narini', 's_yasui_narini', 's_jibun_narini'];
const J183 = [...'契約賃'], J184 = [...'雲雷嵐'], J185 = [...'利得捨'], WB64 = ['fudousan', 'madori', 'tenkiyohou', 'teiden', 'furima', 'shuppin'];
function chapter260(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['fudousan'], ['risaikuru'], 'mosarukotonagara', SARUKOTO, [
    practise(choose({ tag: 'read', item: 'g:mosarukotonagara', cols: 1, prompt: 'The food is good, OF COURSE, BUT the atmosphere: あじも＿、ふんいきが すばらしい', opts: [{ jp: 'さることながら', ok: true }, { jp: 'たりとも' }, { jp: 'そばから' }], ok: 'Correct. あじも さることながら.', no: 'A, of course, but B: も さることながら.' })),
    choose({ tag: 'read', item: 'g:mosarukotonagara', cols: 1, prompt: 'In A も さることながら B, which is stressed more?', opts: [{ jp: 'B', ok: true }, { jp: 'A' }], ok: 'Correct.', no: 'A is granted; B is the main point.' })],
    sayIt({ id: 's_yachin_sarukoto', cue: 'Tell the agent what you want: the rent matters, but so does the distance from the station.', scene: 'flathunt', text: true, item: 'g:mosarukotonagara' }));
  if (n === 1) return gStep(['madori'], ['fudousan'], 'temae', TEMAE, [
    practise(choose({ tag: 'read', item: 'g:temae', cols: 1, prompt: 'Having PROMISED, I can’t say no: やくそくした＿、ことわれない', opts: [{ jp: 'てまえ', ok: true }, { jp: 'とあれば' }, { jp: 'なりに' }], ok: 'Correct. やくそくした てまえ.', no: 'Keeping face: てまえ.' })),
    choose({ tag: 'read', item: 'g:temae', cols: 1, prompt: 'ぶかの てまえ means…', opts: [{ jp: 'In front of my team', ok: true }, { jp: 'Behind my team’s back' }], ok: 'Correct.', no: 'てまえ: in front of, so you must keep face.' })],
    sayIt({ id: 's_oya_temae', cue: 'Explain to a friend: having told your parents you’d live alone, you can’t back out now.', scene: 'floorplan', text: true, item: 'g:temae' }));
  if (n === 2) return kanjiStep(J183, [...J180, ...J181, ...J182], [], [], base);
  return [
    practise(about('r_shinkyo', 'read', 'What is Aya looking for?', 'A new flat', ['A new job', 'A new car'])), about('r_shinkyo', 'read', 'What matters besides the rent?', 'Distance from the station', ['The colour of the walls', 'The neighbours’ ages']),
    about('r_shinkyo', 'hear', 'Why can’t Aya move back home?', 'She told her parents she’d live alone', ['Her parents moved away', 'Her room is gone']),
    dialogue('At the estate agent.', [['Agent', 'm', 's_dezain_sarukoto'], ['Aya', 'f', 's_yakusoku_temae'], ['Agent', 'm', 's_aji_sarukoto'], ['Aya', 'f', 's_buka_temae']]),
    ...shuffle<Card>([
      recallSound(pick(J183, 1)[0]), recallLetter(pick(J183, 1)[0]), writeKana(pick(J183, 1)[0], 'free'),
      spell('fudousan', 'audio'), spell('madori', 'pic'), spell('yachin', 'audio'),
      buildLine(pick(SARUKOTO, 1)[0], SARUKOTO, 'g:mosarukotonagara'), meaningOf(pick(TEMAE, 1)[0], TEMAE, 'g:temae'), buildLine(pick(TEMAE, 1)[0], TEMAE, 'g:temae'),
    ]),
    sayIt({ id: 's_kodomo_temae', cue: 'Last one: describe a hard day as a parent. In front of the children, you can’t cry.', scene: 'home', text: true, item: 'g:temae' }),
  ];
}
function chapter261(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tenkiyohou'], ['madori'], 'taritomo', TARITOMO, [
    practise(choose({ tag: 'read', item: 'g:taritomo', cols: 1, prompt: 'Not a SINGLE yen can be wasted: いちえん＿ むだに できない', opts: [{ jp: 'たりとも', ok: true }, { jp: 'とあれば' }, { jp: 'てまえ' }], ok: 'Correct. いちえん たりとも.', no: 'Not even one: たりとも.' })),
    choose({ tag: 'read', item: 'g:taritomo', cols: 1, prompt: 'What comes before たりとも?', opts: [{ jp: 'One of something', ok: true }, { jp: 'A large number' }], ok: 'Correct.', no: 'Always one: いちにち, ひとり, いっぷん.' })],
    sayIt({ id: 's_ippun_taritomo', cue: 'The storm is coming. Tell your partner not to go outside, not even for a minute.', scene: 'stormnight', text: true, item: 'g:taritomo' }));
  if (n === 1) return gStep(['teiden'], ['tenkiyohou'], 'toareba', TOAREBA, [
    practise(choose({ tag: 'read', item: 'g:toareba', cols: 1, prompt: 'If it’s for MY FAMILY, I’ll do anything: かぞくの ため＿、なんでも する', opts: [{ jp: 'と あれば', ok: true }, { jp: 'たりとも' }, { jp: 'そばから' }], ok: 'Correct. ためと あれば.', no: 'For a special reason: と あれば.' })),
    choose({ tag: 'read', item: 'g:toareba', cols: 1, prompt: 'と あれば shows…', opts: [{ jp: 'Strong will to do it for that reason', ok: true }, { jp: 'Doubt about doing it' }], ok: 'Correct.', no: 'It shows strong will or acceptance.' })],
    sayIt({ id: 's_shigoto_toareba', cue: 'Explain to your partner: if it’s work, you have to go even in a storm.', scene: 'powercut', text: true, item: 'g:toareba' }));
  if (n === 2) return kanjiStep(J184, [...J181, ...J182, ...J183], [], [], base);
  return [
    practise(about('r_arashi', 'read', 'What caused the power cut?', 'A storm', ['An earthquake', 'A fire'])), about('r_arashi', 'read', 'When did it happen?', 'At night', ['In the morning', 'At lunch']),
    about('r_arashi', 'hear', 'What did Mika tell Kenji?', 'Not to go out, even for a minute', ['To buy candles', 'To call his boss']),
    dialogue('In the dark.', [['Mika', 'f', 's_hitori_taritomo'], ['Kenji', 'm', 's_kimi_toareba'], ['Mika', 'f', 's_ichien_taritomo'], ['Kenji', 'm', 's_hitsuyou_toareba']]),
    ...shuffle<Card>([
      recallSound(pick(J184, 1)[0]), recallLetter(pick(J184, 1)[0]), writeKana(pick(J184, 1)[0], 'free'),
      spell('tenkiyohou', 'audio'), spell('teiden', 'pic'), spell('arashi', 'audio'),
      buildLine(pick(TARITOMO, 1)[0], TARITOMO, 'g:taritomo'), meaningOf(pick(TOAREBA, 1)[0], TOAREBA, 'g:toareba'), buildLine(pick(TOAREBA, 1)[0], TOAREBA, 'g:toareba'),
    ]),
    sayIt({ id: 's_ichinichi_taritomo', cue: 'Last one: talk about your training. You practised without missing a single day.', scene: 'friends', text: true, item: 'g:taritomo' }),
  ];
}
function chapter262(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['furima'], ['teiden'], 'sobakara', SOBAKARA, [
    practise(choose({ tag: 'read', item: 'g:sobakara', cols: 1, prompt: 'I forget things AS SOON AS I learn them: おぼえる＿ わすれて しまう', opts: [{ jp: 'そばから', ok: true }, { jp: 'てまえ' }, { jp: 'なりに' }], ok: 'Correct. おぼえる そばから.', no: 'Undone right away, again and again: そばから.' })),
    choose({ tag: 'read', item: 'g:sobakara', cols: 1, prompt: 'そばから is about…', opts: [{ jp: 'A repeated, annoying pattern', ok: true }, { jp: 'One happy event' }], ok: 'Correct.', no: 'It describes something that keeps happening.' })],
    sayIt({ id: 's_katazukeru_sobakara', cue: 'Complain about your kids: as soon as you tidy up, they make a mess.', scene: 'fleaapp', text: true, item: 'g:sobakara' }));
  if (n === 1) return gStep(['shuppin'], ['furima'], 'narini', NARINI, [
    practise(choose({ tag: 'read', item: 'g:narini', cols: 1, prompt: 'I’ll do it MY OWN way: じぶん＿ やりかたで やって みます', opts: [{ jp: 'なりの', ok: true }, { jp: 'そばから' }, { jp: 'たりとも' }], ok: 'Correct. じぶんなりの やりかた.', no: 'Before a noun: なりの.' })),
    choose({ tag: 'read', item: 'g:narini', cols: 1, prompt: 'やすいなりに つかえる means…', opts: [{ jp: 'Good enough for being cheap', ok: true }, { jp: 'Too cheap to use' }], ok: 'Correct.', no: 'なりに: within its limits.' })],
    sayIt({ id: 's_watashi_narini', cue: 'Your boss asks about the report. Say you did your best, in your own way.', scene: 'tidyroom', text: true, item: 'g:narini' }));
  if (n === 2) return kanjiStep(J185, [...J182, ...J183, ...J184], [], [], base);
  return [
    practise(about('r_furima', 'read', 'Who is clearing out the house?', 'Yōko, Mika’s mother', ['Mika', 'Grandma Fumi'])), about('r_furima', 'read', 'Where is she selling things?', 'On a flea-market app', ['At a shop', 'At school']),
    about('r_furima', 'hear', 'What does Yuta keep doing?', 'Making a mess', ['Selling things', 'Sleeping']),
    dialogue('At home.', [['Yōko', 'f', 's_oboeru_sobakara'], ['Yuta', 'm', 's_kodomo_narini'], ['Yōko', 'f', 's_kau_sobakara'], ['Mika', 'f', 's_yasui_narini']]),
    ...shuffle<Card>([
      recallSound(pick(J185, 1)[0]), recallLetter(pick(J185, 1)[0]), writeKana(pick(J185, 1)[0], 'free'),
      spell('furima', 'audio'), spell('shuppin', 'pic'), spell('suteru', 'audio'),
      buildLine(pick(SOBAKARA, 1)[0], SOBAKARA, 'g:sobakara'), meaningOf(pick(NARINI, 1)[0], NARINI, 'g:narini'), buildLine(pick(NARINI, 1)[0], NARINI, 'g:narini'),
    ]),
    sayIt({ id: 's_harau_sobakara', cue: 'Last one: admit a bad habit. You spend money as fast as you earn it.', scene: 'friends', text: true, item: 'g:sobakara' }),
  ];
}
function chapter263(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shinkyo', 'read', 'Whose flat search is it?', 'Aya’s', ['Mika’s', 'Ryō’s'])), q('r_shinkyo', 'read', 'Where can’t she go back to?', 'Her parents’ home', ['Her old office', 'Osaka']),
    practise(q('r_arashi', 'read', 'What went out?', 'The power', ['The water', 'The gas'])), q('r_arashi', 'read', 'What did Kenji say about work?', 'He has to go tomorrow too', ['He will quit', 'He will work from home']),
    practise(q('r_furima', 'read', 'What did Yōko list?', 'Old things', ['New clothes', 'Her car'])), q('r_furima', 'read', 'What did Yuta say?', 'He is helping in his own way', ['He is tired', 'He wants money']),
  ];
  if (n === 1) return [
    practise(q('r_shinkyo', 'hear', 'What is the second thing Aya cares about?', 'Distance from the station', ['A big kitchen', 'A garden'])), q('r_arashi', 'hear', 'Who wanted Kenji to stay in?', 'Mika', ['His boss', 'Mr Sato']),
    practise(q('r_furima', 'hear', 'Who is Yuta?', 'Mika’s little brother', ['Kenji’s cousin', 'A neighbour'])), q('r_furima', 'hear', 'What happens when Yōko tidies?', 'Yuta makes a mess', ['It stays tidy', 'Mika helps']),
    meaningOf(pick(SARUKOTO, 1)[0], SARUKOTO, 'g:mosarukotonagara'), meaningOf(pick(TARITOMO, 1)[0], TARITOMO, 'g:taritomo'), meaningOf(pick(SOBAKARA, 1)[0], SOBAKARA, 'g:sobakara'), meaningOf(pick(NARINI, 1)[0], NARINI, 'g:narini'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Aya', 'f', 's_oya_temae'], ['Kenji', 'm', 's_shigoto_toareba'], ['Mika', 'f', 's_katazukeru_sobakara'], ['Aya', 'f', 's_jibun_narini']]),
    practise(buildLine('s_nouryoku_sarukoto', SARUKOTO, 'g:mosarukotonagara')), buildLine('s_ippun_taritomo', TARITOMO, 'g:taritomo'), buildLine('s_kazoku_toareba', TOAREBA, 'g:toareba'),
    sayIt({ id: 's_aji_sarukoto', cue: 'Review a restaurant: the food is good, of course, but the atmosphere is wonderful.', scene: 'cafe', text: true, item: 'g:mosarukotonagara' }),
    sayIt({ id: 's_buka_temae', cue: 'Explain to a friend why you rush in: in front of your team, you can’t be late.', scene: 'office', text: true, item: 'g:temae' }),
    sayIt({ id: 's_kazoku_toareba', cue: 'Tell a friend how you feel: if it’s for your family, you’ll do anything.', scene: 'home', text: true, item: 'g:toareba' }),
    sayIt({ id: 's_kau_sobakara', cue: 'Complain about phones: as soon as you buy one, a new model comes out.', scene: 'talk', text: true, item: 'g:sobakara' }),
  ];
  const J = [...J183, ...J184, ...J185];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB64, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(SARUKOTO, 1)[0], SARUKOTO, 'g:mosarukotonagara'), meaningOf(pick(TEMAE, 1)[0], TEMAE, 'g:temae'), buildLine(pick(TARITOMO, 1)[0], TARITOMO, 'g:taritomo'), meaningOf(pick(TOAREBA, 1)[0], TOAREBA, 'g:toareba'),
      buildLine(pick(SOBAKARA, 1)[0], SOBAKARA, 'g:sobakara'), meaningOf(pick(NARINI, 1)[0], NARINI, 'g:narini'),
    ]),
    sayIt({ id: 's_hitsuyou_toareba', cue: 'Last one: tell a client that if it’s necessary, you’ll come again tomorrow morning.', scene: 'office', text: true, item: 'g:toareba' }),
  ];
}

const YAINAYA = ['s_nabe_yainaya', 's_densha_yainaya', 's_beru_yainaya', 's_kao_yainaya'], GASAIGO = ['s_taberu_gasaigo', 's_neru_gasaigo', 's_hanasu_gasaigo', 's_sumaho_gasaigo'];
const MADEMONAI = ['s_chizu_mademonai', 's_iu_mademonai', 's_shiraberu_mademonai', 's_denwa_mademonai'], NIITATTE = ['s_lin_niitattewa', 's_ani_niitattewa', 's_kyou_niitattewa', 's_yuta_niitattewa'];
const GOTOKI = ['s_watashi_gotoki', 's_kaze_gotoki', 's_shinjin_gotoki', 's_ame_gotoki'], DEARE = ['s_riyuu_deare', 's_dare_deare', 's_yuki_deare', 's_shigoto_deare'];
const J186 = [...'鍋焼卵'], J187 = [...'登森湖'], J188 = [...'混雑券'], WB65 = ['nabepaatii', 'shime', 'tozan', 'choujou', 'manin', 'teikiken'];
function chapter264(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nabepaatii'], ['shuppin'], 'yainaya', YAINAYA, [
    practise(choose({ tag: 'read', item: 'g:yainaya', cols: 1, prompt: 'The MOMENT the train arrived, people poured out: でんしゃが つく＿、ひとが おりて きた', opts: [{ jp: 'や いなや', ok: true }, { jp: 'が さいご' }, { jp: 'までもない' }], ok: 'Correct. つくや いなや.', no: 'The very instant: や いなや.' })),
    choose({ tag: 'read', item: 'g:yainaya', cols: 1, prompt: 'や いなや is used for…', opts: [{ jp: 'Things that already happened', ok: true }, { jp: 'Your own future plans' }], ok: 'Correct.', no: 'It describes past events, not your plans.' })],
    sayIt({ id: 's_nabe_yainaya', cue: 'Tell a friend about dinner: the moment the pot boiled, Yuta reached in.', scene: 'hotpotparty', text: true, item: 'g:yainaya' }));
  if (n === 1) return gStep(['shime'], ['nabepaatii'], 'gasaigo', GASAIGO, [
    practise(choose({ tag: 'read', item: 'g:gasaigo', cols: 1, prompt: 'ONCE he’s asleep, he won’t wake: かれは ねた＿、あさまで おきない', opts: [{ jp: 'が さいご', ok: true }, { jp: 'や いなや' }, { jp: 'であれ' }], ok: 'Correct. ねたが さいご.', no: 'Once A, no going back: が さいご.' })),
    choose({ tag: 'read', item: 'g:gasaigo', cols: 1, prompt: 'What comes before が さいご?', opts: [{ jp: 'The た form', ok: true }, { jp: 'The ない form' }], ok: 'Correct.', no: 'たが さいご.' })],
    sayIt({ id: 's_taberu_gasaigo', cue: 'Warn a friend about this hot pot: once you taste it, you can’t stop.', scene: 'shimeudon', text: true, item: 'g:gasaigo' }));
  if (n === 2) return kanjiStep(J186, [...J183, ...J184, ...J185], [], [], base);
  return [
    practise(about('r_nabe', 'read', 'Where was the party?', 'At Kenji and Mika’s', ['At Lin’s', 'At a restaurant'])), about('r_nabe', 'read', 'What did Yuta do when the pot boiled?', 'Reached in with his chopsticks', ['Went to sleep', 'Washed the dishes']),
    about('r_nabe', 'hear', 'What was the last course?', 'Udon', ['Rice', 'Ice cream']),
    dialogue('Round the pot.', [['Kenji', 'm', 's_densha_yainaya'], ['Mika', 'f', 's_hanasu_gasaigo'], ['Kenji', 'm', 's_neru_gasaigo'], ['Mika', 'f', 's_beru_yainaya']]),
    ...shuffle<Card>([
      recallSound(pick(J186, 1)[0]), recallLetter(pick(J186, 1)[0]), writeKana(pick(J186, 1)[0], 'free'),
      spell('nabepaatii', 'audio'), spell('shime', 'pic'), spell('tamago', 'audio'),
      buildLine(pick(YAINAYA, 1)[0], YAINAYA, 'g:yainaya'), meaningOf(pick(GASAIGO, 1)[0], GASAIGO, 'g:gasaigo'), buildLine(pick(GASAIGO, 1)[0], GASAIGO, 'g:gasaigo'),
    ]),
    sayIt({ id: 's_sumaho_gasaigo', cue: 'Last one: admit a bad habit. Once you start looking at your phone, there goes your sleep.', scene: 'friends', text: true, item: 'g:gasaigo' }),
  ];
}
function chapter265(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['tozan'], ['shime'], 'mademonai', MADEMONAI, [
    practise(choose({ tag: 'read', item: 'g:mademonai', cols: 1, prompt: 'No NEED to call. An email is enough: でんわする＿。メールで じゅうぶんだ', opts: [{ jp: 'までもない', ok: true }, { jp: 'が さいご' }, { jp: 'ごとき' }], ok: 'Correct. でんわする までもない.', no: 'Unnecessary: までもない.' })),
    choose({ tag: 'read', item: 'g:mademonai', cols: 1, prompt: 'いうまでもなく means…', opts: [{ jp: 'It goes without saying', ok: true }, { jp: 'I can’t say it' }], ok: 'Correct.', no: 'A set phrase: it goes without saying.' })],
    sayIt({ id: 's_chizu_mademonai', cue: 'Your friend reaches for the map. Tell them there is no need: there is only one path.', scene: 'hikestart', text: true, item: 'g:mademonai' }));
  if (n === 1) return gStep(['choujou'], ['tozan'], 'niitattewa', NIITATTE, [
    practise(choose({ tag: 'read', item: 'g:niitattewa', cols: 1, prompt: 'As for my BROTHER, he never helps: あに＿、いちども てつだわない', opts: [{ jp: 'に いたっては', ok: true }, { jp: 'であれ' }, { jp: 'や いなや' }], ok: 'Correct. あにに いたっては.', no: 'The extreme case: に いたっては.' })),
    choose({ tag: 'read', item: 'g:niitattewa', cols: 1, prompt: 'に いたっては picks out…', opts: [{ jp: 'The most extreme example', ok: true }, { jp: 'The first example' }], ok: 'Correct.', no: 'It singles out the extreme case.' })],
    sayIt({ id: 's_lin_niitattewa', cue: 'Describe the climb: everyone was tired, and as for Lin, she fell asleep at the top.', scene: 'summitnap', text: true, item: 'g:niitattewa' }));
  if (n === 2) return kanjiStep(J187, [...J184, ...J185, ...J186], [], [], base);
  return [
    practise(about('r_tozan', 'read', 'Who invited everyone?', 'Haruka', ['Mr Ishida', 'Aya'])), about('r_tozan', 'read', 'Why was the map unnecessary?', 'There was only one path', ['Kenji knew the way', 'They had a guide']),
    about('r_tozan', 'hear', 'What did Lin do at the summit?', 'Fell asleep', ['Took photos', 'Ate lunch']),
    dialogue('On the trail.', [['Haruka', 'f', 's_shiraberu_mademonai'], ['Kenji', 'm', 's_ani_niitattewa'], ['Haruka', 'f', 's_iu_mademonai'], ['Kenji', 'm', 's_kyou_niitattewa']]),
    ...shuffle<Card>([
      recallSound(pick(J187, 1)[0]), recallLetter(pick(J187, 1)[0]), writeKana(pick(J187, 1)[0], 'free'),
      spell('tozan', 'audio'), spell('choujou', 'pic'), spell('mizuumi', 'audio'),
      buildLine(pick(MADEMONAI, 1)[0], MADEMONAI, 'g:mademonai'), meaningOf(pick(NIITATTE, 1)[0], NIITATTE, 'g:niitattewa'), buildLine(pick(NIITATTE, 1)[0], NIITATTE, 'g:niitattewa'),
    ]),
    sayIt({ id: 's_yuta_niitattewa', cue: 'Last one: complain about the kids. As for Yuta, he has forgotten all about his homework.', scene: 'home', text: true, item: 'g:niitattewa' }),
  ];
}
function chapter266(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['manin'], ['choujou'], 'gotoki', GOTOKI, [
    practise(choose({ tag: 'read', item: 'g:gotoki', cols: 1, prompt: 'I can’t rest for a MERE cold: かぜ＿で やすむ わけには いかない', opts: [{ jp: 'ごとき', ok: true }, { jp: 'であれ' }, { jp: 'までもない' }], ok: 'Correct. かぜごときで.', no: 'A mere, the likes of: ごとき.' })),
    choose({ tag: 'read', item: 'g:gotoki', cols: 1, prompt: 'わたしごとき sounds…', opts: [{ jp: 'Humble', ok: true }, { jp: 'Proud' }], ok: 'Correct.', no: 'About yourself, ごとき is humble.' })],
    sayIt({ id: 's_watashi_gotoki', cue: 'Your boss offers you a big project. Say humbly it’s not a job someone like you could do.', scene: 'packedtrain', text: true, item: 'g:gotoki' }));
  if (n === 1) return gStep(['teikiken'], ['manin'], 'deare', DEARE, [
    practise(choose({ tag: 'read', item: 'g:deare', cols: 1, prompt: 'WHOEVER you are, follow the rules: だれ＿、ルールは まもらなければ ならない', opts: [{ jp: 'であれ', ok: true }, { jp: 'ごとき' }, { jp: 'に いたっては' }], ok: 'Correct. だれであれ.', no: 'It doesn’t matter who: であれ.' })),
    choose({ tag: 'read', item: 'g:deare', cols: 1, prompt: 'あめであれ ゆきであれ means…', opts: [{ jp: 'Rain or snow', ok: true }, { jp: 'Only in rain' }], ok: 'Correct.', no: 'Paired, it means either way.' })],
    sayIt({ id: 's_riyuu_deare', cue: 'You’re the manager. Tell the team: whatever the reason, being late is not OK.', scene: 'sobastand', text: true, item: 'g:deare' }));
  if (n === 2) return kanjiStep(J188, [...J185, ...J186, ...J187], [], [], base);
  return [
    practise(about('r_rasshu', 'read', 'What changed for Mika?', 'Her work hours', ['Her office', 'Her boss'])), about('r_rasshu', 'read', 'How is the morning train now?', 'Packed', ['Empty', 'Late every day']),
    about('r_rasshu', 'hear', 'What does Mr Ishida say?', 'Whatever the reason, being late is not OK', ['Come in at ten', 'Take a taxi']),
    dialogue('On the platform.', [['Mika', 'f', 's_kaze_gotoki'], ['Mr Ishida', 'm', 's_dare_deare'], ['Mika', 'f', 's_yuki_deare'], ['Mr Ishida', 'm', 's_shigoto_deare']]),
    ...shuffle<Card>([
      recallSound(pick(J188, 1)[0]), recallLetter(pick(J188, 1)[0]), writeKana(pick(J188, 1)[0], 'free'),
      spell('manin', 'audio'), spell('teikiken', 'pic'), spell('konzatsu', 'audio'),
      buildLine(pick(GOTOKI, 1)[0], GOTOKI, 'g:gotoki'), meaningOf(pick(DEARE, 1)[0], DEARE, 'g:deare'), buildLine(pick(DEARE, 1)[0], DEARE, 'g:deare'),
    ]),
    sayIt({ id: 's_ame_gotoki', cue: 'Last one: you’re the team captain. Tell everyone a bit of rain won’t stop the match.', scene: 'friends', text: true, item: 'g:gotoki' }),
  ];
}
function chapter267(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_nabe', 'read', 'What kind of party was it?', 'A hot-pot party', ['A birthday party', 'A barbecue'])), q('r_nabe', 'read', 'What did Lin say?', 'Once you taste it, you can’t stop', ['It is too hot', 'She is full']),
    practise(q('r_tozan', 'read', 'What did they climb?', 'A mountain', ['A tower', 'A hill in the city'])), q('r_tozan', 'read', 'How was the climb?', 'Very hard', ['Very easy', 'Boring']),
    practise(q('r_rasshu', 'read', 'Who says being late is not OK?', 'Mr Ishida', ['Kenji', 'Aya'])), q('r_rasshu', 'read', 'What did Mika think?', 'Complaining would do no good', ['She should quit', 'She should drive']),
  ];
  if (n === 1) return [
    practise(q('r_nabe', 'hear', 'Who reached in first?', 'Yuta', ['Lin', 'Kenji'])), q('r_tozan', 'hear', 'Who fell asleep at the top?', 'Lin', ['Haruka', 'Mika']),
    practise(q('r_rasshu', 'hear', 'Why is Mika’s train packed now?', 'Her hours changed', ['A strike', 'A festival'])), q('r_rasshu', 'hear', 'How does Mika see herself here?', 'As someone too small to complain', ['As the boss', 'As a hero']),
    meaningOf(pick(YAINAYA, 1)[0], YAINAYA, 'g:yainaya'), meaningOf(pick(MADEMONAI, 1)[0], MADEMONAI, 'g:mademonai'), meaningOf(pick(GOTOKI, 1)[0], GOTOKI, 'g:gotoki'), meaningOf(pick(DEARE, 1)[0], DEARE, 'g:deare'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Lin', 'f', 's_taberu_gasaigo'], ['Kenji', 'm', 's_chizu_mademonai'], ['Mika', 'f', 's_riyuu_deare'], ['Lin', 'f', 's_kao_yainaya']]),
    practise(buildLine('s_densha_yainaya', YAINAYA, 'g:yainaya')), buildLine('s_neru_gasaigo', GASAIGO, 'g:gasaigo'), buildLine('s_ani_niitattewa', NIITATTE, 'g:niitattewa'),
    sayIt({ id: 's_beru_yainaya', cue: 'Describe the end of class: as soon as the bell rang, the students left.', scene: 'school', text: true, item: 'g:yainaya' }),
    sayIt({ id: 's_iu_mademonai', cue: 'Give advice to a friend: it goes without saying that health comes first.', scene: 'talk', text: true, item: 'g:mademonai' }),
    sayIt({ id: 's_kaze_gotoki', cue: 'Your partner says stay home. Say you can’t take a day off for a mere cold.', scene: 'home', text: true, item: 'g:gotoki' }),
    sayIt({ id: 's_yuki_deare', cue: 'Tell a friend about your habit: rain or snow, you run every morning.', scene: 'friends', text: true, item: 'g:deare' }),
  ];
  const J = [...J186, ...J187, ...J188];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB65, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(YAINAYA, 1)[0], YAINAYA, 'g:yainaya'), meaningOf(pick(GASAIGO, 1)[0], GASAIGO, 'g:gasaigo'), buildLine(pick(MADEMONAI, 1)[0], MADEMONAI, 'g:mademonai'), meaningOf(pick(NIITATTE, 1)[0], NIITATTE, 'g:niitattewa'),
      buildLine(pick(GOTOKI, 1)[0], GOTOKI, 'g:gotoki'), meaningOf(pick(DEARE, 1)[0], DEARE, 'g:deare'),
    ]),
    sayIt({ id: 's_shigoto_deare', cue: 'Last one: tell a new colleague that whatever the job, you should do it properly.', scene: 'office', text: true, item: 'g:deare' }),
  ];
}

const NARI = ['s_kaeru_nari', 's_kao_nari', 's_tsuku_nari', 's_denwa_nari'], KATAGATA = ['s_aisatsu_katagata', 's_omimai_katagata', 's_sanpo_katagata', 's_orei_katagata'];
const SHIMATSU = ['s_kenka_shimatsu', 's_kagi_shimatsu', 's_naku_shimatsu', 's_kowasu_shimatsu'], TOKITARA = ['s_buchou_tokitara', 's_kenji_tokitara', 's_heya_tokitara', 's_pasokon_tokitara'];
const SHIKARU = ['s_hyouka_shikarubeki', 's_ayamaru_shikarubeki', 's_setsumei_shikarubeki', 's_kyuuryou_shikarubeki'], NITARU = ['s_shinrai_nitaru', 's_kiku_nitaru', 's_manzoku_nitaru', 's_yomu_nitaru'];
const J189 = [...'浴石星'], J190 = [...'掃除磨'], J191 = [...'響騒呼'], WB66 = ['rotenburo', 'hoshizora', 'oosouji', 'gomibukuro', 'gasshou', 'hakushu'];
function chapter268(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['rotenburo'], ['teikiken'], 'nari', NARI, [
    practise(choose({ tag: 'read', item: 'g:nari', cols: 1, prompt: 'The moment he HUNG UP, he went out: でんわを きる＿、でかけて いった', opts: [{ jp: 'なり', ok: true }, { jp: 'かたがた' }, { jp: 'しまつだ' }], ok: 'Correct. きる なり.', no: 'Right after: なり.' })),
    choose({ tag: 'read', item: 'g:nari', cols: 1, prompt: 'なり is usually about…', opts: [{ jp: 'Other people, in the past', ok: true }, { jp: 'Your own plans' }], ok: 'Correct.', no: 'It describes what someone else did.' })],
    sayIt({ id: 's_tsuku_nari', cue: 'Tell a friend about the trip: the moment you reached the inn, Grandma got in the bath.', scene: 'rotenbath', text: true, item: 'g:nari' }));
  if (n === 1) return gStep(['hoshizora'], ['rotenburo'], 'katagata', KATAGATA, [
    practise(choose({ tag: 'read', item: 'g:katagata', cols: 1, prompt: 'I went for a WALK and to buy bread: さんぽ＿、パンを かいに いった', opts: [{ jp: 'かたがた', ok: true }, { jp: 'なり' }, { jp: 'と きたら' }], ok: 'Correct. さんぽ かたがた.', no: 'Two purposes: かたがた.' })),
    choose({ tag: 'read', item: 'g:katagata', cols: 1, prompt: 'ごあいさつ かたがた sounds…', opts: [{ jp: 'Polite and formal', ok: true }, { jp: 'Rude and casual' }], ok: 'Correct.', no: 'かたがた is formal.' })],
    sayIt({ id: 's_orei_katagata', cue: 'Explain your visit: you brought some sweets, partly as a thank-you.', scene: 'starrysky', text: true, item: 'g:katagata' }));
  if (n === 2) return kanjiStep(J189, [...J186, ...J187, ...J188], [], [], base);
  return [
    practise(about('r_onsenryokou', 'read', 'Who went to the hot spring?', 'Mika, her mother and Grandma Fumi', ['Mika and Kenji', 'Mika and Aya'])), about('r_onsenryokou', 'read', 'What did Grandma do the moment they arrived?', 'Got into the open-air bath', ['Went to sleep', 'Ate dinner']),
    about('r_onsenryokou', 'hear', 'What was beautiful at night?', 'The starry sky', ['The town lights', 'The fireworks']),
    dialogue('At the inn.', [['Yōko', 'f', 's_omimai_katagata'], ['Mika', 'f', 's_kao_nari'], ['Yōko', 'f', 's_sanpo_katagata'], ['Mika', 'f', 's_denwa_nari']]),
    ...shuffle<Card>([
      recallSound(pick(J189, 1)[0]), recallLetter(pick(J189, 1)[0]), writeKana(pick(J189, 1)[0], 'free'),
      spell('rotenburo', 'audio'), spell('hoshizora', 'pic'), spell('ishi', 'audio'),
      buildLine(pick(NARI, 1)[0], NARI, 'g:nari'), meaningOf(pick(KATAGATA, 1)[0], KATAGATA, 'g:katagata'), buildLine(pick(KATAGATA, 1)[0], KATAGATA, 'g:katagata'),
    ]),
    sayIt({ id: 's_kaeru_nari', cue: 'Last one: describe your partner after a long day. The moment they got home, they fell asleep.', scene: 'home', text: true, item: 'g:nari' }),
  ];
}
function chapter269(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['oosouji'], ['hoshizora'], 'tokitara', TOKITARA, [
    practise(choose({ tag: 'read', item: 'g:tokitara', cols: 1, prompt: 'YUTA’S ROOM, honestly, is all rubbish: ユウタの へや＿、ゴミばかりだ', opts: [{ jp: 'と きたら', ok: true }, { jp: 'なり' }, { jp: 'に たる' }], ok: 'Correct. へやと きたら.', no: 'Before a complaint: と きたら.' })),
    choose({ tag: 'read', item: 'g:tokitara', cols: 1, prompt: 'と きたら is usually followed by…', opts: [{ jp: 'A complaint', ok: true }, { jp: 'Praise' }], ok: 'Correct.', no: 'It is spoken and critical.' })],
    sayIt({ id: 's_kenji_tokitara', cue: 'Complain to a friend: Kenji, honestly, never does any cleaning.', scene: 'bigclean', text: true, item: 'g:tokitara' }));
  if (n === 1) return gStep(['gomibukuro'], ['oosouji'], 'shimatsuda', SHIMATSU, [
    practise(choose({ tag: 'read', item: 'g:shimatsuda', cols: 1, prompt: 'He even ended up FORGETTING his keys: かぎまで わすれる＿', opts: [{ jp: 'しまつだ', ok: true }, { jp: 'しかるべきだ' }, { jp: 'かたがた' }], ok: 'Correct. わすれる しまつだ.', no: 'Ended up badly: しまつだ.' })),
    choose({ tag: 'read', item: 'g:shimatsuda', cols: 1, prompt: 'しまつだ sounds…', opts: [{ jp: 'Fed up', ok: true }, { jp: 'Delighted' }], ok: 'Correct.', no: 'It describes a bad outcome.' })],
    sayIt({ id: 's_kenka_shimatsu', cue: 'Describe the meeting: it went so badly that in the end they even started fighting.', scene: 'rubbishbags', text: true, item: 'g:shimatsuda' }));
  if (n === 2) return kanjiStep(J190, [...J187, ...J188, ...J189], [], [], base);
  return [
    practise(about('r_oosouji', 'read', 'What did the office do?', 'A big clean-up', ['A party', 'A sports day'])), about('r_oosouji', 'read', 'What did the manager end up doing?', 'Looking at old photos', ['Cleaning windows', 'Going home']),
    about('r_oosouji', 'hear', 'How many rubbish bags did they fill?', 'Twenty', ['Two', 'Twelve']),
    dialogue('In the office.', [['Haruka', 'f', 's_buchou_tokitara'], ['Kenji', 'm', 's_kowasu_shimatsu'], ['Haruka', 'f', 's_pasokon_tokitara'], ['Kenji', 'm', 's_kagi_shimatsu']]),
    ...shuffle<Card>([
      recallSound(pick(J190, 1)[0]), recallLetter(pick(J190, 1)[0]), writeKana(pick(J190, 1)[0], 'free'),
      spell('oosouji', 'audio'), spell('gomibukuro', 'pic'), spell('migaku', 'audio'),
      buildLine(pick(TOKITARA, 1)[0], TOKITARA, 'g:tokitara'), meaningOf(pick(SHIMATSU, 1)[0], SHIMATSU, 'g:shimatsuda'), buildLine(pick(SHIMATSU, 1)[0], SHIMATSU, 'g:shimatsuda'),
    ]),
    sayIt({ id: 's_naku_shimatsu', cue: 'Last one: tell a friend how the afternoon went. In the end, Yuta even burst into tears.', scene: 'home', text: true, item: 'g:shimatsuda' }),
  ];
}
function chapter270(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['gasshou'], ['gomibukuro'], 'teshikarubeki', SHIKARU, [
    practise(choose({ tag: 'read', item: 'g:teshikarubeki', cols: 1, prompt: 'You DESERVE to be paid more: もっと きゅうりょうを もらって＿', opts: [{ jp: 'しかるべきだ', ok: true }, { jp: 'しまつだ' }, { jp: 'たる' }], ok: 'Correct. もらって しかるべきだ.', no: 'Rightly should: て しかるべきだ.' })),
    choose({ tag: 'read', item: 'g:teshikarubeki', cols: 1, prompt: 'て しかるべきだ is used to say…', opts: [{ jp: 'What is only right', ok: true }, { jp: 'What is impossible' }], ok: 'Correct.', no: 'It argues what ought to happen.' })],
    sayIt({ id: 's_setsumei_shikarubeki', cue: 'The concert started an hour late. Say there should rightly be an explanation.', scene: 'choirstage', text: true, item: 'g:teshikarubeki' }));
  if (n === 1) return gStep(['hakushu'], ['gasshou'], 'nitaru', NITARU, [
    practise(choose({ tag: 'read', item: 'g:nitaru', cols: 1, prompt: 'An opinion WORTH listening to: きくに＿ いけんだ', opts: [{ jp: 'たる', ok: true }, { jp: 'なり' }, { jp: 'かたがた' }], ok: 'Correct. きくに たる.', no: 'Worth it: に たる.' })),
    choose({ tag: 'read', item: 'g:nitaru', cols: 1, prompt: 'The negative に たらない means…', opts: [{ jp: 'Not worth it', ok: true }, { jp: 'Very worth it' }], ok: 'Correct.', no: 'に たらない: not worth it.' })],
    sayIt({ id: 's_shinrai_nitaru', cue: 'Recommend the music teacher to a friend: they are someone worth trusting.', scene: 'applause', text: true, item: 'g:nitaru' }));
  if (n === 2) return kanjiStep(J191, [...J188, ...J189, ...J190], [], [], base);
  return [
    practise(about('r_gasshou', 'read', 'Whose school had a concert?', 'Yuta’s', ['Mika’s', 'Lin’s'])), about('r_gasshou', 'read', 'Where did the voices ring out?', 'Through the hall', ['In the park', 'In the street']),
    about('r_gasshou', 'hear', 'How did the audience react?', 'Big applause', ['Silence', 'They left early']),
    dialogue('After the concert.', [['Kenji', 'm', 's_hyouka_shikarubeki'], ['Yōko', 'f', 's_kiku_nitaru'], ['Kenji', 'm', 's_manzoku_nitaru'], ['Yōko', 'f', 's_ayamaru_shikarubeki']]),
    ...shuffle<Card>([
      recallSound(pick(J191, 1)[0]), recallLetter(pick(J191, 1)[0]), writeKana(pick(J191, 1)[0], 'free'),
      spell('gasshou', 'audio'), spell('hakushu', 'pic'), spell('yobu', 'audio'),
      buildLine(pick(SHIKARU, 1)[0], SHIKARU, 'g:teshikarubeki'), meaningOf(pick(NITARU, 1)[0], NITARU, 'g:nitaru'), buildLine(pick(NITARU, 1)[0], NITARU, 'g:nitaru'),
    ]),
    sayIt({ id: 's_yomu_nitaru', cue: 'Last one: talk about books. Few books are really worth reading.', scene: 'friends', text: true, item: 'g:nitaru' }),
  ];
}
function chapter271(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_onsenryokou', 'read', 'Who is Fumi?', 'Mika’s grandmother', ['Mika’s aunt', 'Kenji’s mother'])), q('r_onsenryokou', 'read', 'Where did they stay?', 'At an inn', ['At a hotel in town', 'At home']),
    practise(q('r_oosouji', 'read', 'Who ended up not helping?', 'The manager', ['Kenji', 'Haruka'])), q('r_oosouji', 'read', 'What filled twenty bags?', 'Rubbish', ['Books', 'Presents']),
    practise(q('r_gasshou', 'read', 'What kind of concert was it?', 'A choir concert', ['A piano concert', 'A rock concert'])), q('r_gasshou', 'read', 'Did it deserve praise?', 'Yes', ['No', 'Nobody knew']),
  ];
  if (n === 1) return [
    practise(q('r_onsenryokou', 'hear', 'What kind of bath did Grandma get into?', 'An open-air bath', ['A cold bath', 'A foot bath'])), q('r_oosouji', 'hear', 'What did the manager look at?', 'Old photos', ['Old letters', 'His phone']),
    practise(q('r_gasshou', 'hear', 'Whose voices rang out?', 'The children’s', ['The teachers’', 'The parents’'])), q('r_gasshou', 'hear', 'What did they receive?', 'Big applause', ['A prize', 'Flowers']),
    meaningOf(pick(NARI, 1)[0], NARI, 'g:nari'), meaningOf(pick(TOKITARA, 1)[0], TOKITARA, 'g:tokitara'), meaningOf(pick(SHIKARU, 1)[0], SHIKARU, 'g:teshikarubeki'), meaningOf(pick(NITARU, 1)[0], NITARU, 'g:nitaru'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_tsuku_nari'], ['Kenji', 'm', 's_buchou_tokitara'], ['Mika', 'f', 's_naku_shimatsu'], ['Kenji', 'm', 's_hyouka_shikarubeki']]),
    practise(buildLine('s_kao_nari', NARI, 'g:nari')), buildLine('s_aisatsu_katagata', KATAGATA, 'g:katagata'), buildLine('s_kenka_shimatsu', SHIMATSU, 'g:shimatsuda'),
    sayIt({ id: 's_aisatsu_katagata', cue: 'You visit a new neighbour. Say you have come by to say hello.', scene: 'home', text: true, item: 'g:katagata' }),
    sayIt({ id: 's_pasokon_tokitara', cue: 'Complain to a colleague: this computer, honestly, freezes all the time.', scene: 'office', text: true, item: 'g:tokitara' }),
    sayIt({ id: 's_kyuuryou_shikarubeki', cue: 'Your friend works too hard. Tell them they deserve to be paid more.', scene: 'talk', text: true, item: 'g:teshikarubeki' }),
    sayIt({ id: 's_manzoku_nitaru', cue: 'Describe your team’s project: it was a result worth being satisfied with.', scene: 'office', text: true, item: 'g:nitaru' }),
  ];
  const J = [...J189, ...J190, ...J191];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB66, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(NARI, 1)[0], NARI, 'g:nari'), meaningOf(pick(KATAGATA, 1)[0], KATAGATA, 'g:katagata'), buildLine(pick(SHIMATSU, 1)[0], SHIMATSU, 'g:shimatsuda'), meaningOf(pick(TOKITARA, 1)[0], TOKITARA, 'g:tokitara'),
      buildLine(pick(SHIKARU, 1)[0], SHIKARU, 'g:teshikarubeki'), meaningOf(pick(NITARU, 1)[0], NITARU, 'g:nitaru'),
    ]),
    sayIt({ id: 's_shinrai_nitaru', cue: 'Last one: recommend a colleague. They are someone worth trusting.', scene: 'office', text: true, item: 'g:nitaru' }),
  ];
}

const MEKU = ['s_haru_meku', 's_hiniku_meku', 's_himitsu_meku', 's_nazo_meku'], WOITTE = ['s_kare_woitte', 's_mise_woitte', 's_ima_woitte', 's_kanojo_woitte'];
const KIWAMI = ['s_koufuku_kiwami', 's_zeitaku_kiwami', 's_hirou_kiwami', 's_kangeki_kiwami'], IWANBAKARI = ['s_iya_bakarini', 's_hayaku_bakarini', 's_shiranai_bakarini', 's_heta_bakarini'];
const ZUNIOKANAI = ['s_kandou_okanai', 's_shiraberu_okanai', 's_mitsukeru_okanai', 's_kaeru_okanai'], MADASHIMO = ['s_ichido_madashimo', 's_kodomo_madashimo', 's_sukoshi_madashimo', 's_ame_madashimo'];
const J192 = [...'酒米豆'], J193 = [...'冷氷滑'], J194 = [...'猫迷困'], WB67 = ['hatsumoude', 'omikuji', 'sukiijou', 'yukidaruma', 'maigo', 'mitsukaru'];
function chapter272(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hatsumoude'], ['hakushu'], 'meku', MEKU, [
    practise(choose({ tag: 'read', item: 'g:meku', cols: 1, prompt: 'He said something a bit SARCASTIC: かれは ひにく＿ ことを いった', opts: [{ jp: 'めいた', ok: true }, { jp: 'をおいて' }, { jp: 'のきわみ' }], ok: 'Correct. ひにくめいた.', no: 'Taking on a feel: めく, めいた.' })),
    choose({ tag: 'read', item: 'g:meku', cols: 1, prompt: 'はるめく means…', opts: [{ jp: 'Starting to feel like spring', ok: true }, { jp: 'Spring is over' }], ok: 'Correct.', no: 'A hint of spring.' })],
    sayIt({ id: 's_haru_meku', cue: 'Chat in the shrine queue: the sunshine is starting to feel like spring.', scene: 'shrinevisit', text: true, item: 'g:meku' }));
  if (n === 1) return gStep(['omikuji'], ['hatsumoude'], 'woitte', WOITTE, [
    practise(choose({ tag: 'read', item: 'g:woitte', cols: 1, prompt: 'There’s no chance but NOW: いま＿ チャンスは ない', opts: [{ jp: 'を おいて', ok: true }, { jp: 'なら まだしも' }, { jp: 'めいて' }], ok: 'Correct. いまを おいて.', no: 'The only one: を おいて.' })),
    choose({ tag: 'read', item: 'g:woitte', cols: 1, prompt: 'を おいて ほかに ない is…', opts: [{ jp: 'High praise for the one best choice', ok: true }, { jp: 'A complaint' }], ok: 'Correct.', no: 'It names the only good choice.' })],
    sayIt({ id: 's_kare_woitte', cue: 'Recommend a colleague: there is nobody but him for this job.', scene: 'omikujitie', text: true, item: 'g:woitte' }));
  if (n === 2) return kanjiStep(J192, [...J189, ...J190, ...J191], [], [], base);
  return [
    practise(about('r_shougatsu', 'read', 'Where did they go at New Year?', 'To the shrine', ['To the sea', 'To the office'])), about('r_shougatsu', 'read', 'How did the sunshine feel?', 'Like spring', ['Like summer', 'Very cold']),
    about('r_shougatsu', 'hear', 'What did the fortune slip say?', 'Great luck', ['Bad luck', 'Be careful']),
    dialogue('At the shrine.', [['Yōko', 'f', 's_nazo_meku'], ['Mika', 'f', 's_mise_woitte'], ['Yōko', 'f', 's_ima_woitte'], ['Mika', 'f', 's_himitsu_meku']]),
    ...shuffle<Card>([
      recallSound(pick(J192, 1)[0]), recallLetter(pick(J192, 1)[0]), writeKana(pick(J192, 1)[0], 'free'),
      spell('hatsumoude', 'audio'), spell('omikuji', 'pic'), spell('kome', 'audio'),
      buildLine(pick(MEKU, 1)[0], MEKU, 'g:meku'), meaningOf(pick(WOITTE, 1)[0], WOITTE, 'g:woitte'), buildLine(pick(WOITTE, 1)[0], WOITTE, 'g:woitte'),
    ]),
    sayIt({ id: 's_kanojo_woitte', cue: 'Last one: your team needs a leader. Say there is no leader but her.', scene: 'office', text: true, item: 'g:woitte' }),
  ];
}
function chapter273(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sukiijou'], ['omikuji'], 'kiwami', KIWAMI, [
    practise(choose({ tag: 'read', item: 'g:kiwami', cols: 1, prompt: 'New Year with family is the HEIGHT of happiness: こうふくの＿だ', opts: [{ jp: 'きわみ', ok: true }, { jp: 'めいた' }, { jp: 'まだしも' }], ok: 'Correct. こうふくの きわみ.', no: 'The very top: の きわみ.' })),
    choose({ tag: 'read', item: 'g:kiwami', cols: 1, prompt: 'の きわみ sounds…', opts: [{ jp: 'Formal', ok: true }, { jp: 'Slangy' }], ok: 'Correct.', no: 'It is formal, often in speeches.' })],
    sayIt({ id: 's_zeitaku_kiwami', cue: 'You are at the ski hotel. Say a hot spring first thing in the morning is the height of luxury.', scene: 'skirun', text: true, item: 'g:kiwami' }));
  if (n === 1) return gStep(['yukidaruma'], ['sukiijou'], 'iwanbakari', IWANBAKARI, [
    practise(choose({ tag: 'read', item: 'g:iwanbakari', cols: 1, prompt: 'The cat turned away AS IF TO SAY no: いやだと＿ かおを そむけた', opts: [{ jp: 'いわんばかりに', ok: true }, { jp: 'ずには おかない' }, { jp: 'を おいて' }], ok: 'Correct. いわんばかりに.', no: 'As if to say: と いわんばかりに.' })),
    choose({ tag: 'read', item: 'g:iwanbakari', cols: 1, prompt: 'と いわんばかりの comes before…', opts: [{ jp: 'A noun', ok: true }, { jp: 'A verb' }], ok: 'Correct.', no: 'いわんばかりの かお.' })],
    sayIt({ id: 's_heta_bakarini', cue: 'Describe your fall: a child laughed as if to say you were hopeless.', scene: 'snowman', text: true, item: 'g:iwanbakari' }));
  if (n === 2) return kanjiStep(J193, [...J190, ...J191, ...J192], [], [], base);
  return [
    practise(about('r_sukii', 'read', 'Where did Kenji and Mika go?', 'A ski resort', ['A beach', 'A museum'])), about('r_sukii', 'read', 'Was it Kenji’s first time?', 'Yes', ['No', 'He is a teacher']),
    about('r_sukii', 'hear', 'What did the child do?', 'Laughed and slid away', ['Helped Kenji up', 'Cried']),
    dialogue('On the slope.', [['Mika', 'f', 's_hayaku_bakarini'], ['Kenji', 'm', 's_hirou_kiwami'], ['Mika', 'f', 's_shiranai_bakarini'], ['Kenji', 'm', 's_koufuku_kiwami']]),
    ...shuffle<Card>([
      recallSound(pick(J193, 1)[0]), recallLetter(pick(J193, 1)[0]), writeKana(pick(J193, 1)[0], 'free'),
      spell('sukiijou', 'audio'), spell('yukidaruma', 'pic'), spell('koori', 'audio'),
      buildLine(pick(KIWAMI, 1)[0], KIWAMI, 'g:kiwami'), meaningOf(pick(IWANBAKARI, 1)[0], IWANBAKARI, 'g:iwanbakari'), buildLine(pick(IWANBAKARI, 1)[0], IWANBAKARI, 'g:iwanbakari'),
    ]),
    sayIt({ id: 's_kangeki_kiwami', cue: 'Last one: you win an award. Say you are deeply moved to receive it.', scene: 'office', text: true, item: 'g:kiwami' }),
  ];
}
function chapter274(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['maigo'], ['yukidaruma'], 'zuniwaokanai', ZUNIOKANAI, [
    practise(choose({ tag: 'read', item: 'g:zuniwaokanai', cols: 1, prompt: 'This film CAN’T FAIL to move people: みる ひとを かんどうさせずには＿', opts: [{ jp: 'おかない', ok: true }, { jp: 'まだしも' }, { jp: 'きわみだ' }], ok: 'Correct. させずには おかない.', no: 'Bound to: ずには おかない.' })),
    choose({ tag: 'read', item: 'g:zuniwaokanai', cols: 1, prompt: 'ずには おかない says something will…', opts: [{ jp: 'Certainly happen', ok: true }, { jp: 'Probably not happen' }], ok: 'Correct.', no: 'It is certain, by will or by nature.' })],
    sayIt({ id: 's_mitsukeru_okanai', cue: 'You are helping Mr Sato. Promise you will find the cat, no matter what.', scene: 'lostcat', text: true, item: 'g:zuniwaokanai' }));
  if (n === 1) return gStep(['mitsukaru'], ['maigo'], 'naramadashimo', MADASHIMO, [
    practise(choose({ tag: 'read', item: 'g:naramadashimo', cols: 1, prompt: 'A LITTLE late, maybe, but three hours!: すこし＿、さんじかんも おくれるなんて', opts: [{ jp: 'なら まだしも', ok: true }, { jp: 'を おいて' }, { jp: 'めいて' }], ok: 'Correct. すこしなら まだしも.', no: 'A is OK, B is not: なら まだしも.' })),
    choose({ tag: 'read', item: 'g:naramadashimo', cols: 1, prompt: 'In A なら まだしも B, which is the problem?', opts: [{ jp: 'B', ok: true }, { jp: 'A' }], ok: 'Correct.', no: 'B is the bigger problem.' })],
    sayIt({ id: 's_ichido_madashimo', cue: 'The cat keeps running away. Say once would be one thing, but every day is a problem.', scene: 'catfound', text: true, item: 'g:naramadashimo' }));
  if (n === 2) return kanjiStep(J194, [...J191, ...J192, ...J193], [], [], base);
  return [
    practise(about('r_maigoneko', 'read', 'Whose cat went missing?', 'Mr Sato’s', ['Mika’s', 'Aya’s'])), about('r_maigoneko', 'read', 'How long has it been missing?', 'Three days', ['One day', 'A week']),
    about('r_maigoneko', 'hear', 'What did Mr Sato say?', 'He will find it, no matter what', ['He will get a new cat', 'He doesn’t mind']),
    dialogue('On the street.', [['Mr Sato', 'm', 's_shiraberu_okanai'], ['Mika', 'f', 's_sukoshi_madashimo'], ['Mr Sato', 'm', 's_kaeru_okanai'], ['Mika', 'f', 's_ame_madashimo']]),
    ...shuffle<Card>([
      recallSound(pick(J194, 1)[0]), recallLetter(pick(J194, 1)[0]), writeKana(pick(J194, 1)[0], 'free'),
      spell('maigo', 'audio'), spell('mitsukaru', 'pic'), spell('neko', 'audio'),
      buildLine(pick(ZUNIOKANAI, 1)[0], ZUNIOKANAI, 'g:zuniwaokanai'), meaningOf(pick(MADASHIMO, 1)[0], MADASHIMO, 'g:naramadashimo'), buildLine(pick(MADASHIMO, 1)[0], MADASHIMO, 'g:naramadashimo'),
    ]),
    sayIt({ id: 's_kodomo_madashimo', cue: 'Last one: complain about a colleague. For a child it would be fine, but an adult can’t act like that.', scene: 'office', text: true, item: 'g:naramadashimo' }),
  ];
}
function chapter275(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_shougatsu', 'read', 'When did they go to the shrine?', 'At New Year', ['In summer', 'On a birthday'])), q('r_shougatsu', 'read', 'How was the wind?', 'Cold', ['Warm', 'Strong and hot']),
    practise(q('r_sukii', 'read', 'How often did Kenji fall?', 'Again and again', ['Once', 'Never'])), q('r_sukii', 'read', 'Who laughed at Kenji?', 'A child', ['Mika', 'His boss']),
    practise(q('r_maigoneko', 'read', 'Where does Mr Sato live?', 'Next door', ['In Osaka', 'Upstairs at work'])), q('r_maigoneko', 'read', 'What went missing?', 'A cat', ['A dog', 'A bike']),
  ];
  if (n === 1) return [
    practise(q('r_shougatsu', 'hear', 'Who said the height of happiness?', 'Mika’s mum', ['Kenji', 'Mr Sato'])), q('r_sukii', 'hear', 'Where were they?', 'A ski resort', ['A hot spring', 'A shrine']),
    practise(q('r_maigoneko', 'hear', 'Is Mr Sato giving up?', 'No', ['Yes', 'He hasn’t decided'])), q('r_maigoneko', 'hear', 'Why is it worrying now?', 'It has been three days', ['It is raining', 'The cat is old']),
    meaningOf(pick(MEKU, 1)[0], MEKU, 'g:meku'), meaningOf(pick(KIWAMI, 1)[0], KIWAMI, 'g:kiwami'), meaningOf(pick(ZUNIOKANAI, 1)[0], ZUNIOKANAI, 'g:zuniwaokanai'), meaningOf(pick(MADASHIMO, 1)[0], MADASHIMO, 'g:naramadashimo'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_haru_meku'], ['Kenji', 'm', 's_zeitaku_kiwami'], ['Mika', 'f', 's_mitsukeru_okanai'], ['Kenji', 'm', 's_ichido_madashimo']]),
    practise(buildLine('s_kare_woitte', WOITTE, 'g:woitte')), buildLine('s_iya_bakarini', IWANBAKARI, 'g:iwanbakari'), buildLine('s_kandou_okanai', ZUNIOKANAI, 'g:zuniwaokanai'),
    sayIt({ id: 's_hiniku_meku', cue: 'Tell a friend about the meeting: he said something that sounded a bit sarcastic.', scene: 'office', text: true, item: 'g:meku' }),
    sayIt({ id: 's_mise_woitte', cue: 'Recommend a restaurant: for sushi, there is no place but this one.', scene: 'cafe', text: true, item: 'g:woitte' }),
    sayIt({ id: 's_hayaku_bakarini', cue: 'Describe your boss: he looked at you as if to say hurry up.', scene: 'office', text: true, item: 'g:iwanbakari' }),
    sayIt({ id: 's_ame_madashimo', cue: 'A friend wants to go out. Say rain would be one thing, but you can’t go out in snow.', scene: 'home', text: true, item: 'g:naramadashimo' }),
  ];
  const J = [...J192, ...J193, ...J194];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB67, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(MEKU, 1)[0], MEKU, 'g:meku'), meaningOf(pick(WOITTE, 1)[0], WOITTE, 'g:woitte'), buildLine(pick(KIWAMI, 1)[0], KIWAMI, 'g:kiwami'), meaningOf(pick(IWANBAKARI, 1)[0], IWANBAKARI, 'g:iwanbakari'),
      buildLine(pick(ZUNIOKANAI, 1)[0], ZUNIOKANAI, 'g:zuniwaokanai'), meaningOf(pick(MADASHIMO, 1)[0], MADASHIMO, 'g:naramadashimo'),
    ]),
    sayIt({ id: 's_kandou_okanai', cue: 'Last one: recommend a film. It can’t fail to move anyone who sees it.', scene: 'friends', text: true, item: 'g:zuniwaokanai' }),
  ];
}

const KATAWARA = ['s_shigoto_katawara', 's_kosodate_katawara', 's_kaisha_katawara', 's_benkyou_katawara'], HAOROKA = ['s_kanji_haoroka', 's_kuruma_haoroka', 's_kaigai_haoroka', 's_ryouri_haoroka'];
const FUMAETE = ['s_kekka_fumaete', 's_iken_fumaete', 's_keiken_fumaete', 's_genjou_fumaete'], IKANDE = ['s_kekka_ikande', 's_doryoku_ikande', 's_tenki_ikande', 's_kotae_ikande'];
const MADEDA = ['s_kau_madeda', 's_yarinaosu_madeda', 's_jibun_madeda', 's_itta_madeda'], YUENI = ['s_wakai_yueni', 's_ai_yueni', 's_shizuka_yueni', 's_benri_yueni'];
const J195 = [...'粉糖塩'], J196 = [...'定期満'], J197 = [...'船湾陽'], WB68 = ['okashizukuri', 'keiryou', 'purezen', 'kikakusho', 'umizuri', 'hiyake'];
function chapter276(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['okashizukuri'], ['mitsukaru'], 'katawara', KATAWARA, [
    practise(choose({ tag: 'read', item: 'g:katawara', cols: 1, prompt: 'Alongside STUDYING, I have a part-time job: べんきょうの＿、アルバイトを して いる', opts: [{ jp: 'かたわら', ok: true }, { jp: 'いかんで' }, { jp: 'ゆえに' }], ok: 'Correct. べんきょうの かたわら.', no: 'Alongside the main thing: かたわら.' })),
    choose({ tag: 'read', item: 'g:katawara', cols: 1, prompt: 'かたわら is used for…', opts: [{ jp: 'A long-term side activity', ok: true }, { jp: 'Something done once' }], ok: 'Correct.', no: 'B is an ongoing activity besides A.' })],
    sayIt({ id: 's_kaisha_katawara', cue: 'Tell a friend about Haruka: while working at a company, she runs a baking class.', scene: 'bakingclass', text: true, item: 'g:katawara' }));
  if (n === 1) return gStep(['keiryou'], ['okashizukuri'], 'haoroka', HAOROKA, [
    practise(choose({ tag: 'read', item: 'g:haoroka', cols: 1, prompt: 'LET ALONE abroad, I’ve never even been to Tokyo: かいがい＿、とうきょうにも いった ことが ない', opts: [{ jp: 'は おろか', ok: true }, { jp: 'を ふまえて' }, { jp: 'までだ' }], ok: 'Correct. かいがいは おろか.', no: 'Let alone: は おろか.' })),
    choose({ tag: 'read', item: 'g:haoroka', cols: 1, prompt: 'After は おろか, the B part usually takes…', opts: [{ jp: 'も or さえ', ok: true }, { jp: 'を' }], ok: 'Correct.', no: 'は おろか、Bも.' })],
    sayIt({ id: 's_kanji_haoroka', cue: 'Admit something to your teacher: never mind kanji, you can’t even write hiragana yet.', scene: 'weighflour', text: true, item: 'g:haoroka' }));
  if (n === 2) return kanjiStep(J195, [...J192, ...J193, ...J194], [], [], base);
  return [
    practise(about('r_okashi', 'read', 'What does Haruka run at weekends?', 'A baking class', ['A running club', 'A shop'])), about('r_okashi', 'read', 'Had Mika baked before?', 'No, not even cookies', ['Yes, often', 'Only cakes']),
    about('r_okashi', 'hear', 'How did it go today?', 'Well', ['Badly', 'She left early']),
    dialogue('In the kitchen.', [['Haruka', 'f', 's_benkyou_katawara'], ['Mika', 'f', 's_ryouri_haoroka'], ['Haruka', 'f', 's_kosodate_katawara'], ['Mika', 'f', 's_kaigai_haoroka']]),
    ...shuffle<Card>([
      recallSound(pick(J195, 1)[0]), recallLetter(pick(J195, 1)[0]), writeKana(pick(J195, 1)[0], 'free'),
      spell('okashizukuri', 'audio'), spell('keiryou', 'pic'), spell('shio', 'audio'),
      buildLine(pick(KATAWARA, 1)[0], KATAWARA, 'g:katawara'), meaningOf(pick(HAOROKA, 1)[0], HAOROKA, 'g:haoroka'), buildLine(pick(HAOROKA, 1)[0], HAOROKA, 'g:haoroka'),
    ]),
    sayIt({ id: 's_kuruma_haoroka', cue: 'Last one: a friend asks you for a lift. Say that, let alone a car, you don’t even have a bike.', scene: 'friends', text: true, item: 'g:haoroka' }),
  ];
}
function chapter277(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['purezen'], ['keiryou'], 'wofumaete', FUMAETE, [
    practise(choose({ tag: 'read', item: 'g:wofumaete', cols: 1, prompt: 'I revised it BASED ON everyone’s opinions: みなさんの いけん＿、あんを なおしました', opts: [{ jp: 'を ふまえて', ok: true }, { jp: 'いかんで' }, { jp: 'は おろか' }], ok: 'Correct. いけんを ふまえて.', no: 'Building on facts: を ふまえて.' })),
    choose({ tag: 'read', item: 'g:wofumaete', cols: 1, prompt: 'を ふまえて is common in…', opts: [{ jp: 'Business and meetings', ok: true }, { jp: 'Children’s songs' }], ok: 'Correct.', no: 'It is a business phrase.' })],
    sayIt({ id: 's_kekka_fumaete', cue: 'Open your presentation: say you made the plan based on the survey results.', scene: 'pitchslides', text: true, item: 'g:wofumaete' }));
  if (n === 1) return gStep(['kikakusho'], ['purezen'], 'ikande', IKANDE, [
    practise(choose({ tag: 'read', item: 'g:ikande', cols: 1, prompt: 'DEPENDING ON the weather, it may be cancelled: てんき＿、ちゅうしに なる', opts: [{ jp: 'いかんでは', ok: true }, { jp: 'かたわら' }, { jp: 'ゆえに' }], ok: 'Correct. てんき いかんでは.', no: 'Depends on: いかんで(は).' })),
    choose({ tag: 'read', item: 'g:ikande', cols: 1, prompt: 'けっか いかんで means…', opts: [{ jp: 'Depending on the results', ok: true }, { jp: 'Without the results' }], ok: 'Correct.', no: 'The outcome depends on A.' })],
    sayIt({ id: 's_kotae_ikande', cue: 'Your colleague is thinking it over. Tell them everything depends on their answer.', scene: 'proposaldesk', text: true, item: 'g:ikande' }));
  if (n === 2) return kanjiStep(J196, [...J193, ...J194, ...J195], [], [], base);
  return [
    practise(about('r_purezen', 'read', 'What was Kenji’s proposal based on?', 'Survey results', ['A dream', 'His boss’s idea'])), about('r_purezen', 'read', 'What depends on the presentation?', 'The plan', ['Kenji’s salary', 'The holiday']),
    about('r_purezen', 'hear', 'What did Kenji do that night?', 'Practised until late', ['Went drinking', 'Slept early']),
    dialogue('At the office.', [['Mr Ishida', 'm', 's_genjou_fumaete'], ['Kenji', 'm', 's_iken_fumaete'], ['Haruka', 'f', 's_tenki_ikande'], ['Kenji', 'm', 's_keiken_fumaete']]),
    ...shuffle<Card>([
      recallSound(pick(J196, 1)[0]), recallLetter(pick(J196, 1)[0]), writeKana(pick(J196, 1)[0], 'free'),
      spell('purezen', 'audio'), spell('kikakusho', 'pic'), spell('manzoku', 'audio'),
      buildLine(pick(FUMAETE, 1)[0], FUMAETE, 'g:wofumaete'), meaningOf(pick(IKANDE, 1)[0], IKANDE, 'g:ikande'), buildLine(pick(IKANDE, 1)[0], IKANDE, 'g:ikande'),
    ]),
    sayIt({ id: 's_doryoku_ikande', cue: 'Last one: encourage a nervous learner. Depending on effort, anyone can get good.', scene: 'talk', text: true, item: 'g:ikande' }),
  ];
}
function chapter278(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['umizuri'], ['kikakusho'], 'madeda', MADEDA, [
    practise(choose({ tag: 'read', item: 'g:madeda', cols: 1, prompt: 'If it fails, I’ll SIMPLY do it again: だめなら やりなおす＿', opts: [{ jp: 'までだ', ok: true }, { jp: 'ゆえに' }, { jp: 'かたわら' }], ok: 'Correct. やりなおすまでだ.', no: 'Calmly decided: までだ.' })),
    choose({ tag: 'read', item: 'g:madeda', cols: 1, prompt: 'いったまでです means…', opts: [{ jp: 'I only said it', ok: true }, { jp: 'I will say it' }], ok: 'Correct.', no: 'After た: I only did that.' })],
    sayIt({ id: 's_kau_madeda', cue: 'Nothing is biting. Say calmly that if you catch nothing, you will just buy some.', scene: 'fishingboat', text: true, item: 'g:madeda' }));
  if (n === 1) return gStep(['hiyake'], ['umizuri'], 'yueni', YUENI, [
    practise(choose({ tag: 'read', item: 'g:yueni', cols: 1, prompt: 'BECAUSE it’s quiet, anglers gather: しずかな＿、つりびとが あつまる', opts: [{ jp: 'ゆえに', ok: true }, { jp: 'までだ' }, { jp: 'いかんで' }], ok: 'Correct. しずかな ゆえに.', no: 'A formal reason: ゆえに.' })),
    choose({ tag: 'read', item: 'g:yueni', cols: 1, prompt: 'ゆえに sounds…', opts: [{ jp: 'Formal or literary', ok: true }, { jp: 'Casual' }], ok: 'Correct.', no: 'It is formal.' })],
    sayIt({ id: 's_wakai_yueni', cue: 'Defend a young colleague: because they are young, they make many mistakes.', scene: 'sunburn', text: true, item: 'g:yueni' }));
  if (n === 2) return kanjiStep(J197, [...J194, ...J195, ...J196], [], [], base);
  return [
    practise(about('r_tsuri', 'read', 'Who went fishing?', 'Kenji, Mika and Ryō', ['Kenji and Haruka', 'Mika and Aya'])), about('r_tsuri', 'read', 'What will they do if they catch nothing?', 'Buy some on the way home', ['Stay all night', 'Go swimming']),
    about('r_tsuri', 'hear', 'What happened to everyone?', 'They got sunburned', ['They got wet', 'They got lost']),
    dialogue('On the boat.', [['Ryō', 'm', 's_jibun_madeda'], ['Mika', 'f', 's_benri_yueni'], ['Ryō', 'm', 's_shizuka_yueni'], ['Mika', 'f', 's_itta_madeda']]),
    ...shuffle<Card>([
      recallSound(pick(J197, 1)[0]), recallLetter(pick(J197, 1)[0]), writeKana(pick(J197, 1)[0], 'free'),
      spell('umizuri', 'audio'), spell('hiyake', 'pic'), spell('taiyou', 'audio'),
      buildLine(pick(MADEDA, 1)[0], MADEDA, 'g:madeda'), meaningOf(pick(YUENI, 1)[0], YUENI, 'g:yueni'), buildLine(pick(YUENI, 1)[0], YUENI, 'g:yueni'),
    ]),
    sayIt({ id: 's_ai_yueni', cue: 'Last one: explain why you are strict with your child. It is out of love.', scene: 'home', text: true, item: 'g:yueni' }),
  ];
}
function chapter279(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_okashi', 'read', 'Where does Haruka work in the week?', 'At a company', ['At a bakery', 'At a school'])), q('r_okashi', 'read', 'What had Mika never baked?', 'Cookies, let alone a cake', ['Bread', 'Pizza']),
    practise(q('r_purezen', 'read', 'What did Kenji make?', 'A new proposal', ['A cake', 'A video'])), q('r_purezen', 'read', 'When is the presentation?', 'Tomorrow', ['Next month', 'Today']),
    practise(q('r_tsuri', 'read', 'How did they go fishing?', 'By boat', ['From the pier', 'In a river'])), q('r_tsuri', 'read', 'Who laughed about buying fish?', 'Ryō', ['Kenji', 'Mika']),
  ];
  if (n === 1) return [
    practise(q('r_okashi', 'hear', 'Who teaches the class?', 'Haruka', ['Yōko', 'Ms Tanaka'])), q('r_purezen', 'hear', 'How late did Kenji practise?', 'Until late at night', ['Until lunch', 'Not at all']),
    practise(q('r_tsuri', 'hear', 'Why did everyone get sunburned?', 'The sun was strong', ['They fell asleep', 'The boat broke'])), q('r_tsuri', 'hear', 'Where did they fish?', 'At sea', ['In a lake', 'In a pool']),
    meaningOf(pick(KATAWARA, 1)[0], KATAWARA, 'g:katawara'), meaningOf(pick(FUMAETE, 1)[0], FUMAETE, 'g:wofumaete'), meaningOf(pick(MADEDA, 1)[0], MADEDA, 'g:madeda'), meaningOf(pick(YUENI, 1)[0], YUENI, 'g:yueni'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_kaisha_katawara'], ['Kenji', 'm', 's_kekka_ikande'], ['Mika', 'f', 's_kau_madeda'], ['Kenji', 'm', 's_wakai_yueni']]),
    practise(buildLine('s_shigoto_katawara', KATAWARA, 'g:katawara')), buildLine('s_kuruma_haoroka', HAOROKA, 'g:haoroka'), buildLine('s_iken_fumaete', FUMAETE, 'g:wofumaete'),
    sayIt({ id: 's_ryouri_haoroka', cue: 'Tease a friend: let alone cook, he can’t even boil water.', scene: 'home', text: true, item: 'g:haoroka' }),
    sayIt({ id: 's_keiken_fumaete', cue: 'Report to your boss: you prepared, building on last year’s experience.', scene: 'office', text: true, item: 'g:wofumaete' }),
    sayIt({ id: 's_yarinaosu_madeda', cue: 'Your friend is worried about your exam. Say if it fails, you will simply do it again.', scene: 'talk', text: true, item: 'g:madeda' }),
    sayIt({ id: 's_benri_yueni', cue: 'Talk about your phone: because it is so convenient, you end up using it too much.', scene: 'friends', text: true, item: 'g:yueni' }),
  ];
  const J = [...J195, ...J196, ...J197];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB68, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KATAWARA, 1)[0], KATAWARA, 'g:katawara'), meaningOf(pick(HAOROKA, 1)[0], HAOROKA, 'g:haoroka'), buildLine(pick(FUMAETE, 1)[0], FUMAETE, 'g:wofumaete'), meaningOf(pick(IKANDE, 1)[0], IKANDE, 'g:ikande'),
      buildLine(pick(MADEDA, 1)[0], MADEDA, 'g:madeda'), meaningOf(pick(YUENI, 1)[0], YUENI, 'g:yueni'),
    ]),
    sayIt({ id: 's_jibun_madeda', cue: 'Last one: nobody will clean the kitchen. Say you will just do it yourself.', scene: 'home', text: true, item: 'g:madeda' }),
  ];
}

const KAKOTSUKE = ['s_shukudai_kakotsukete', 's_shutchou_kakotsukete', 's_byouki_kakotsukete', 's_ame_kakotsukete'], AIMATTE = ['s_tenki_aimatte', 's_kankyou_aimatte', 's_doryoku_aimatte', 's_ongaku_aimatte'];
const BEKARAZU = ['s_tachiiru_bekarazu', 's_sawaru_bekarazu', 's_wasureru_bekarazu', 's_suteru_bekarazu'], KONOUE = ['s_utsukushii_konoue', 's_ureshii_konoue', 's_kiken_konoue', 's_mendou_konoue'];
const SOKUSHITE = ['s_kitei_sokushite', 's_jijitsu_sokushite', 's_genjitsu_sokushite', 's_houritsu_sokushite'], TOKOROWO = ['s_isogashii_tokorowo', 's_yasumi_tokorowo', 's_ayauku_tokorowo', 's_neru_tokorowo'];
const J198 = [...'馬象熊'], J199 = [...'煙岩灰'], J200 = [...'駐停渋'], WB69 = ['doubutsuen', 'esa', 'kazan', 'yougan', 'shayousha', 'kitei'];
function chapter280(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['doubutsuen'], ['hiyake'], 'nikakotsukete', KAKOTSUKE, [
    practise(choose({ tag: 'read', item: 'g:nikakotsukete', cols: 1, prompt: 'Using the RAIN as an excuse, I stayed in bed: あめに＿、いちにち ねて いた', opts: [{ jp: 'かこつけて', ok: true }, { jp: 'あいまって' }, { jp: 'そくして' }], ok: 'Correct. あめに かこつけて.', no: 'A pretext: に かこつけて.' })),
    choose({ tag: 'read', item: 'g:nikakotsukete', cols: 1, prompt: 'With に かこつけて, A is…', opts: [{ jp: 'Not the real reason', ok: true }, { jp: 'The real reason' }], ok: 'Correct.', no: 'It is a pretext.' })],
    sayIt({ id: 's_shukudai_kakotsukete', cue: 'Explain the day out: using homework as an excuse, you went to the zoo.', scene: 'zoogate', text: true, item: 'g:nikakotsukete' }));
  if (n === 1) return gStep(['esa'], ['doubutsuen'], 'aimatte', AIMATTE, [
    practise(choose({ tag: 'read', item: 'g:aimatte', cols: 1, prompt: 'Effort and luck TOGETHER brought success: どりょくと うんが＿、せいこうした', opts: [{ jp: 'あいまって', ok: true }, { jp: 'かこつけて' }, { jp: 'べからず' }], ok: 'Correct. うんが あいまって.', no: 'Working together: と あいまって.' })),
    choose({ tag: 'read', item: 'g:aimatte', cols: 1, prompt: 'と あいまって sounds…', opts: [{ jp: 'Written, formal', ok: true }, { jp: 'Slangy' }], ok: 'Correct.', no: 'It is written style.' })],
    sayIt({ id: 's_tenki_aimatte', cue: 'Describe the zoo: combined with the good weather, it was packed.', scene: 'feedelephant', text: true, item: 'g:aimatte' }));
  if (n === 2) return kanjiStep(J198, [...J195, ...J196, ...J197], [], [], base);
  return [
    practise(about('r_doubutsuen', 'read', 'What was the excuse for the zoo trip?', 'Yuta’s homework', ['A birthday', 'Rain'])), about('r_doubutsuen', 'read', 'Why was the zoo so crowded?', 'The good weather too', ['A festival', 'A new panda']),
    about('r_doubutsuen', 'hear', 'What did Yuta feed?', 'An elephant', ['A bear', 'A horse']),
    dialogue('At the zoo.', [['Mika', 'f', 's_ame_kakotsukete'], ['Yōko', 'f', 's_ongaku_aimatte'], ['Mika', 'f', 's_doryoku_aimatte'], ['Yōko', 'f', 's_byouki_kakotsukete']]),
    ...shuffle<Card>([
      recallSound(pick(J198, 1)[0]), recallLetter(pick(J198, 1)[0]), writeKana(pick(J198, 1)[0], 'free'),
      spell('doubutsuen', 'audio'), spell('esa', 'pic'), spell('zou', 'audio'),
      buildLine(pick(KAKOTSUKE, 1)[0], KAKOTSUKE, 'g:nikakotsukete'), meaningOf(pick(AIMATTE, 1)[0], AIMATTE, 'g:aimatte'), buildLine(pick(AIMATTE, 1)[0], AIMATTE, 'g:aimatte'),
    ]),
    sayIt({ id: 's_shutchou_kakotsukete', cue: 'Last one: gossip about a colleague. Using the business trip as an excuse, he stopped at a hot spring.', scene: 'office', text: true, item: 'g:nikakotsukete' }),
  ];
}
function chapter281(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kazan'], ['esa'], 'bekarazu', BEKARAZU, [
    practise(choose({ tag: 'read', item: 'g:bekarazu', cols: 1, prompt: 'Do not TOUCH the rocks: いわに さわる＿', opts: [{ jp: 'べからず', ok: true }, { jp: 'この うえない' }, { jp: 'ところを' }], ok: 'Correct. さわる べからず.', no: 'Old, strong “do not”: べからず.' })),
    choose({ tag: 'read', item: 'g:bekarazu', cols: 1, prompt: 'Where do you usually see べからず?', opts: [{ jp: 'On signs and in sayings', ok: true }, { jp: 'In casual chat' }], ok: 'Correct.', no: 'Signs and old sayings.' })],
    sayIt({ id: 's_tachiiru_bekarazu', cue: 'Read the old sign aloud for your friend: do not enter here.', scene: 'volcanoview', text: true, item: 'g:bekarazu' }));
  if (n === 1) return gStep(['yougan'], ['kazan'], 'kotokonouenai', KONOUE, [
    practise(choose({ tag: 'read', item: 'g:kotokonouenai', cols: 1, prompt: 'Meeting you makes me happier than ANYTHING: うれしい こと＿', opts: [{ jp: 'この うえない', ok: true }, { jp: 'べからず' }, { jp: 'あいまって' }], ok: 'Correct. うれしい こと この うえない.', no: 'Nothing more so: こと この うえない.' })),
    choose({ tag: 'read', item: 'g:kotokonouenai', cols: 1, prompt: 'こと この うえない means…', opts: [{ jp: 'Beyond compare', ok: true }, { jp: 'Not at all' }], ok: 'Correct.', no: 'Nothing could be more so.' })],
    sayIt({ id: 's_utsukushii_konoue', cue: 'At the top, tell your friend the view is beautiful beyond compare.', scene: 'warnsign', text: true, item: 'g:kotokonouenai' }));
  if (n === 2) return kanjiStep(J199, [...J196, ...J197, ...J198], [], [], base);
  return [
    practise(about('r_kazanmichi', 'read', 'What did Kenji and Mika visit?', 'A volcano', ['A castle', 'A zoo'])), about('r_kazanmichi', 'read', 'What did the sign say?', 'Do not enter', ['Welcome', 'Shop open']),
    about('r_kazanmichi', 'hear', 'How was the view from the top?', 'Beautiful beyond compare', ['Foggy', 'Boring']),
    dialogue('At the crater.', [['Kenji', 'm', 's_sawaru_bekarazu'], ['Mika', 'f', 's_kiken_konoue'], ['Kenji', 'm', 's_suteru_bekarazu'], ['Mika', 'f', 's_ureshii_konoue']]),
    ...shuffle<Card>([
      recallSound(pick(J199, 1)[0]), recallLetter(pick(J199, 1)[0]), writeKana(pick(J199, 1)[0], 'free'),
      spell('kazan', 'audio'), spell('yougan', 'pic'), spell('kemuri', 'audio'),
      buildLine(pick(BEKARAZU, 1)[0], BEKARAZU, 'g:bekarazu'), meaningOf(pick(KONOUE, 1)[0], KONOUE, 'g:kotokonouenai'), buildLine(pick(KONOUE, 1)[0], KONOUE, 'g:kotokonouenai'),
    ]),
    sayIt({ id: 's_mendou_konoue', cue: 'Last one: complain about visa forms. This paperwork is a hassle beyond words.', scene: 'office', text: true, item: 'g:kotokonouenai' }),
  ];
}
function chapter282(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shayousha'], ['yougan'], 'nisokushite', SOKUSHITE, [
    practise(choose({ tag: 'read', item: 'g:nisokushite', cols: 1, prompt: 'Please speak IN LINE WITH the facts: じじつに＿ はなして ください', opts: [{ jp: 'そくして', ok: true }, { jp: 'かこつけて' }, { jp: 'あいまって' }], ok: 'Correct. じじつに そくして.', no: 'According to: に そくして.' })),
    choose({ tag: 'read', item: 'g:nisokushite', cols: 1, prompt: 'げんじつに そくした けいかく is…', opts: [{ jp: 'A realistic plan', ok: true }, { jp: 'A dream plan' }], ok: 'Correct.', no: 'Grounded in reality.' })],
    sayIt({ id: 's_kitei_sokushite', cue: 'A client asks about a refund. Say you will handle it in line with company regulations.', scene: 'companycar', text: true, item: 'g:nisokushite' }));
  if (n === 1) return gStep(['kitei'], ['shayousha'], 'tokorowo', TOKOROWO, [
    practise(choose({ tag: 'read', item: 'g:tokorowo', cols: 1, prompt: 'Sorry to bother you on your DAY OFF: おやすみの＿ すみません', opts: [{ jp: 'ところを', ok: true }, { jp: 'べからず' }, { jp: 'この うえない' }], ok: 'Correct. おやすみの ところを.', no: 'Polite moment: ところを.' })),
    choose({ tag: 'read', item: 'g:tokorowo', cols: 1, prompt: 'おいそがしい ところを is used to…', opts: [{ jp: 'Thank someone for their time', ok: true }, { jp: 'Complain about someone' }], ok: 'Correct.', no: 'It is polite thanks.' })],
    sayIt({ id: 's_isogashii_tokorowo', cue: 'Thank the client at the door for their time when they are so busy.', scene: 'carparkrules', text: true, item: 'g:tokorowo' }));
  if (n === 2) return kanjiStep(J200, [...J197, ...J198, ...J199], [], [], base);
  return [
    practise(about('r_shayousha', 'read', 'What did Mika drive?', 'The company car', ['A bus', 'A truck'])), about('r_shayousha', 'read', 'What did Mr Ishida tell her?', 'Drive safely, by company rules', ['Drive fast', 'Take a taxi']),
    about('r_shayousha', 'hear', 'What did the client say?', 'Thank you for coming when you’re busy', ['You are late', 'Please leave']),
    dialogue('At the client’s.', [['Mr Ishida', 'm', 's_genjitsu_sokushite'], ['Mika', 'f', 's_yasumi_tokorowo'], ['Mr Ishida', 'm', 's_jijitsu_sokushite'], ['Mika', 'f', 's_ayauku_tokorowo']]),
    ...shuffle<Card>([
      recallSound(pick(J200, 1)[0]), recallLetter(pick(J200, 1)[0]), writeKana(pick(J200, 1)[0], 'free'),
      spell('shayousha', 'audio'), spell('kitei', 'pic'), spell('chuushajou', 'audio'),
      buildLine(pick(SOKUSHITE, 1)[0], SOKUSHITE, 'g:nisokushite'), meaningOf(pick(TOKOROWO, 1)[0], TOKOROWO, 'g:tokorowo'), buildLine(pick(TOKOROWO, 1)[0], TOKOROWO, 'g:tokorowo'),
    ]),
    sayIt({ id: 's_houritsu_sokushite', cue: 'Last one: you are a manager. Say you will judge in accordance with the law.', scene: 'office', text: true, item: 'g:nisokushite' }),
  ];
}
function chapter283(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_doubutsuen', 'read', 'Who went to the zoo with Mika?', 'Yuta', ['Kenji', 'Lin'])), q('r_doubutsuen', 'read', 'How was Yuta?', 'Overjoyed', ['Bored', 'Scared']),
    practise(q('r_kazanmichi', 'read', 'Where was the sign?', 'At the volcano', ['At the zoo', 'At the office'])), q('r_kazanmichi', 'read', 'Where was the best view?', 'From the top', ['From the car park', 'From the shop']),
    practise(q('r_shayousha', 'read', 'Was it Mika’s first time driving it?', 'Yes', ['No', 'She didn’t drive'])), q('r_shayousha', 'read', 'Who gave her the rules?', 'Mr Ishida', ['Kenji', 'The client']),
  ];
  if (n === 1) return [
    practise(q('r_doubutsuen', 'hear', 'Why was it crowded?', 'Good weather too', ['A holiday sale', 'A new animal'])), q('r_kazanmichi', 'hear', 'Who went to the volcano?', 'Kenji and Mika', ['Yuta and Yōko', 'Ryō and Lin']),
    practise(q('r_shayousha', 'hear', 'How did the client thank her?', 'For coming when she is busy', ['For the gift', 'For the call'])), q('r_shayousha', 'hear', 'What should she follow?', 'Company rules', ['Her feelings', 'The map only']),
    meaningOf(pick(KAKOTSUKE, 1)[0], KAKOTSUKE, 'g:nikakotsukete'), meaningOf(pick(BEKARAZU, 1)[0], BEKARAZU, 'g:bekarazu'), meaningOf(pick(SOKUSHITE, 1)[0], SOKUSHITE, 'g:nisokushite'), meaningOf(pick(TOKOROWO, 1)[0], TOKOROWO, 'g:tokorowo'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_shukudai_kakotsukete'], ['Kenji', 'm', 's_utsukushii_konoue'], ['Mika', 'f', 's_kitei_sokushite'], ['Kenji', 'm', 's_neru_tokorowo']]),
    practise(buildLine('s_kankyou_aimatte', AIMATTE, 'g:aimatte')), buildLine('s_mendou_konoue', KONOUE, 'g:kotokonouenai'), buildLine('s_genjitsu_sokushite', SOKUSHITE, 'g:nisokushite'),
    sayIt({ id: 's_byouki_kakotsukete', cue: 'Gossip about a colleague: using illness as an excuse, she skipped work.', scene: 'office', text: true, item: 'g:nikakotsukete' }),
    sayIt({ id: 's_wasureru_bekarazu', cue: 'Quote the old saying to a new colleague: never forget the beginner’s spirit.', scene: 'office', text: true, item: 'g:bekarazu' }),
    sayIt({ id: 's_ureshii_konoue', cue: 'Give a short speech: meeting everyone makes you happier than anything.', scene: 'talk', text: true, item: 'g:kotokonouenai' }),
    sayIt({ id: 's_yasumi_tokorowo', cue: 'Call your boss on a Sunday. Apologise for bothering them on their day off.', scene: 'phone', text: true, item: 'g:tokorowo' }),
  ];
  const J = [...J198, ...J199, ...J200];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB69, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KAKOTSUKE, 1)[0], KAKOTSUKE, 'g:nikakotsukete'), meaningOf(pick(AIMATTE, 1)[0], AIMATTE, 'g:aimatte'), buildLine(pick(BEKARAZU, 1)[0], BEKARAZU, 'g:bekarazu'), meaningOf(pick(KONOUE, 1)[0], KONOUE, 'g:kotokonouenai'),
      buildLine(pick(SOKUSHITE, 1)[0], SOKUSHITE, 'g:nisokushite'), meaningOf(pick(TOKOROWO, 1)[0], TOKOROWO, 'g:tokorowo'),
    ]),
    sayIt({ id: 's_ayauku_tokorowo', cue: 'Last one: thank a stranger. They helped you just when you were in danger.', scene: 'friends', text: true, item: 'g:tokorowo' }),
  ];
}

const WOSHITE = ['s_itami_woshite', 's_byouki_woshite', 's_hantai_woshite', 's_ame_woshite'], HODOGA = ['s_muri_hodogaaru', 's_joudan_hodogaaru', 's_wagamama_hodogaaru', 's_baka_hodogaaru'];
const HAYAIKA = ['s_maku_hayaika', 's_beru_hayaika', 's_kaeru_hayaika', 's_kiku_hayaika'], KARATOIU = ['s_hairu_karatoiu', 's_kekkon_karatoiu', 's_neko_karatoiu', 's_nihon_karatoiu'];
const ZUTOMO = ['s_iwazu_zutomo', 's_shirabezu_zutomo', 's_isogazu_zutomo', 's_kazu_zutomo'], MONODEMONAI = ['s_kaenai_monodemonai', 's_dekinai_monodemonai', 's_wakaranai_monodemonai', 's_ikenai_monodemonai'];
const J201 = [...'胸腹筋'], J202 = [...'芝居幕'], J203 = [...'傘袋靴'], WB70 = ['jimu', 'youtsuu', 'gekidan', 'keiko', 'nagagutsu', 'kasatate'];
function chapter284(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['jimu'], ['kitei'], 'woshite', WOSHITE, [
    practise(choose({ tag: 'read', item: 'g:woshite', cols: 1, prompt: 'They married DESPITE their family’s opposition: かぞくの はんたいを＿、けっこんした', opts: [{ jp: 'おして', ok: true }, { jp: 'ずとも' }, { jp: 'が はやいか' }], ok: 'Correct. はんたいを おして.', no: 'Despite: を おして.' })),
    choose({ tag: 'read', item: 'g:woshite', cols: 1, prompt: 'を おして is often used with…', opts: [{ jp: 'Illness, opposition, bad weather', ok: true }, { jp: 'Good news' }], ok: 'Correct.', no: 'It pushes through a difficulty.' })],
    sayIt({ id: 's_itami_woshite', cue: 'Tell a friend about Kenji: despite the pain, he went to the gym.', scene: 'gymweights', text: true, item: 'g:woshite' }));
  if (n === 1) return gStep(['youtsuu'], ['jimu'], 'nimohodogaaru', HODOGA, [
    practise(choose({ tag: 'read', item: 'g:nimohodogaaru', cols: 1, prompt: 'That joke has gone TOO FAR: じょうだんにも＿', opts: [{ jp: 'ほどが ある', ok: true }, { jp: 'ものでも ない' }, { jp: 'と いうもの' }], ok: 'Correct. じょうだんにも ほどが ある.', no: 'Too far: にも ほどが ある.' })),
    choose({ tag: 'read', item: 'g:nimohodogaaru', cols: 1, prompt: 'にも ほどが ある sounds…', opts: [{ jp: 'Like a strong complaint', ok: true }, { jp: 'Like praise' }], ok: 'Correct.', no: 'It is a complaint.' })],
    sayIt({ id: 's_muri_hodogaaru', cue: 'Scold your partner gently: there is a limit to pushing yourself.', scene: 'backache', text: true, item: 'g:nimohodogaaru' }));
  if (n === 2) return kanjiStep(J201, [...J198, ...J199, ...J200], [], [], base);
  return [
    practise(about('r_youtsuu', 'read', 'Where did Kenji go despite his back?', 'The gym', ['The office', 'The doctor'])), about('r_youtsuu', 'read', 'How did Mika react?', 'She got angry', ['She laughed', 'She went too']),
    about('r_youtsuu', 'hear', 'What happened the next day?', 'He couldn’t get out of bed', ['He ran a marathon', 'He went to work early']),
    dialogue('At home.', [['Mika', 'f', 's_joudan_hodogaaru'], ['Kenji', 'm', 's_byouki_woshite'], ['Mika', 'f', 's_wagamama_hodogaaru'], ['Kenji', 'm', 's_ame_woshite']]),
    ...shuffle<Card>([
      recallSound(pick(J201, 1)[0]), recallLetter(pick(J201, 1)[0]), writeKana(pick(J201, 1)[0], 'free'),
      spell('jimu', 'audio'), spell('youtsuu', 'pic'), spell('kinniku', 'audio'),
      buildLine(pick(WOSHITE, 1)[0], WOSHITE, 'g:woshite'), meaningOf(pick(HODOGA, 1)[0], HODOGA, 'g:nimohodogaaru'), buildLine(pick(HODOGA, 1)[0], HODOGA, 'g:nimohodogaaru'),
    ]),
    sayIt({ id: 's_baka_hodogaaru', cue: 'Last one: someone mocks your friend. Say making fun of people like that is going too far.', scene: 'friends', text: true, item: 'g:nimohodogaaru' }),
  ];
}
function chapter285(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['gekidan'], ['youtsuu'], 'tekaratoiumono', KARATOIU, [
    practise(choose({ tag: 'read', item: 'g:tekaratoiumono', cols: 1, prompt: 'EVER SINCE I came to Japan, every day feels new: にほんに きてから＿、まいにちが あたらしい', opts: [{ jp: 'と いうもの', ok: true }, { jp: 'が はやいか' }, { jp: 'を おして' }], ok: 'Correct. きてから と いうもの.', no: 'Ever since: てから と いうもの.' })),
    choose({ tag: 'read', item: 'g:tekaratoiumono', cols: 1, prompt: 'てから と いうもの stresses…', opts: [{ jp: 'A lasting change', ok: true }, { jp: 'A single moment' }], ok: 'Correct.', no: 'The change continues.' })],
    sayIt({ id: 's_hairu_karatoiu', cue: 'Tell a friend about Lin: ever since joining the theatre company, she has practised every night.', scene: 'stagecurtain', text: true, item: 'g:tekaratoiumono' }));
  if (n === 1) return gStep(['keiko'], ['gekidan'], 'gahayaika', HAYAIKA, [
    practise(choose({ tag: 'read', item: 'g:gahayaika', cols: 1, prompt: 'NO SOONER had the bell rung than they ran: ベルが なる＿、はしりだした', opts: [{ jp: 'が はやいか', ok: true }, { jp: 'ものでも ない' }, { jp: 'ずとも' }], ok: 'Correct. なるが はやいか.', no: 'The same instant: が はやいか.' })),
    choose({ tag: 'read', item: 'g:gahayaika', cols: 1, prompt: 'が はやいか is close to…', opts: [{ jp: 'や いなや', ok: true }, { jp: 'ながら' }], ok: 'Correct.', no: 'Both mean the instant A happened.' })],
    sayIt({ id: 's_maku_hayaika', cue: 'Describe the show: the instant the curtain rose, the audience fell silent.', scene: 'rehearsalroom', text: true, item: 'g:gahayaika' }));
  if (n === 2) return kanjiStep(J202, [...J199, ...J200, ...J201], [], [], base);
  return [
    practise(about('r_gekidan', 'read', 'What did Lin join?', 'A theatre company', ['A choir', 'A gym'])), about('r_gekidan', 'read', 'How often does she rehearse?', 'Every night', ['Once a month', 'Never']),
    about('r_gekidan', 'hear', 'What happened when the curtain rose?', 'The hall fell silent', ['People left', 'The lights went out']),
    dialogue('After the show.', [['Lin', 'f', 's_nihon_karatoiu'], ['Mika', 'f', 's_kiku_hayaika'], ['Lin', 'f', 's_neko_karatoiu'], ['Kenji', 'm', 's_kaeru_hayaika']]),
    ...shuffle<Card>([
      recallSound(pick(J202, 1)[0]), recallLetter(pick(J202, 1)[0]), writeKana(pick(J202, 1)[0], 'free'),
      spell('gekidan', 'audio'), spell('keiko', 'pic'), spell('maku', 'audio'),
      buildLine(pick(KARATOIU, 1)[0], KARATOIU, 'g:tekaratoiumono'), meaningOf(pick(HAYAIKA, 1)[0], HAYAIKA, 'g:gahayaika'), buildLine(pick(HAYAIKA, 1)[0], HAYAIKA, 'g:gahayaika'),
    ]),
    sayIt({ id: 's_kekkon_karatoiu', cue: 'Last one: talk about a friend. Ever since he got married, he has changed.', scene: 'friends', text: true, item: 'g:tekaratoiumono' }),
  ];
}
function chapter286(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nagagutsu'], ['keiko'], 'naimonodemonai', MONODEMONAI, [
    practise(choose({ tag: 'read', item: 'g:naimonodemonai', cols: 1, prompt: 'If we hurry, it’s NOT IMPOSSIBLE to make it: いそげば、いけない＿', opts: [{ jp: 'ものでも ない', ok: true }, { jp: 'ずとも' }, { jp: 'ほどが ある' }], ok: 'Correct. いけない ものでも ない.', no: 'A cautious yes: ない ものでも ない.' })),
    choose({ tag: 'read', item: 'g:naimonodemonai', cols: 1, prompt: 'ない ものでも ない is…', opts: [{ jp: 'A cautious, roundabout yes', ok: true }, { jp: 'A firm no' }], ok: 'Correct.', no: 'It means possible, under some condition.' })],
    sayIt({ id: 's_kaenai_monodemonai', cue: 'The boots are expensive. Say if they get cheaper, it is not impossible you would buy them.', scene: 'shoeshop', text: true, item: 'g:naimonodemonai' }));
  if (n === 1) return gStep(['kasatate'], ['nagagutsu'], 'zutomo', ZUTOMO, [
    practise(choose({ tag: 'read', item: 'g:zutomo', cols: 1, prompt: 'You’ll make it even WITHOUT rushing: いそが＿ まにあう', opts: [{ jp: 'ずとも', ok: true }, { jp: 'ないで' }, { jp: 'をおして' }], ok: 'Correct. いそがずとも.', no: 'Even without: ずとも.' })),
    choose({ tag: 'read', item: 'g:zutomo', cols: 1, prompt: 'ずとも is a written form of…', opts: [{ jp: 'なくても', ok: true }, { jp: 'ながら' }], ok: 'Correct.', no: 'It means なくても.' })],
    sayIt({ id: 's_kazu_zutomo', cue: 'Tell your friend: even without buying an umbrella, rain boots will do.', scene: 'umbrellastand', text: true, item: 'g:zutomo' }));
  if (n === 2) return kanjiStep(J203, [...J200, ...J201, ...J202], [], [], base);
  return [
    practise(about('r_nagagutsu', 'read', 'What did Aya go to buy?', 'Rain boots', ['An umbrella', 'A raincoat'])), about('r_nagagutsu', 'read', 'Will she buy them?', 'Maybe, if they go on sale', ['Never', 'She already did']),
    about('r_nagagutsu', 'hear', 'What does Aya say she doesn’t need?', 'A new umbrella', ['New boots', 'A bag']),
    dialogue('At the shoe shop.', [['Shop staff', 'f', 's_dekinai_monodemonai'], ['Aya', 'f', 's_isogazu_zutomo'], ['Shop staff', 'f', 's_ikenai_monodemonai'], ['Aya', 'f', 's_iwazu_zutomo']]),
    ...shuffle<Card>([
      recallSound(pick(J203, 1)[0]), recallLetter(pick(J203, 1)[0]), writeKana(pick(J203, 1)[0], 'free'),
      spell('nagagutsu', 'audio'), spell('kasatate', 'pic'), spell('fukuro', 'audio'),
      buildLine(pick(MONODEMONAI, 1)[0], MONODEMONAI, 'g:naimonodemonai'), meaningOf(pick(ZUTOMO, 1)[0], ZUTOMO, 'g:zutomo'), buildLine(pick(ZUTOMO, 1)[0], ZUTOMO, 'g:zutomo'),
    ]),
    sayIt({ id: 's_shirabezu_zutomo', cue: 'Last one: your colleague offers to check the data. Say even without checking, you know the answer.', scene: 'office', text: true, item: 'g:zutomo' }),
  ];
}
function chapter287(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_youtsuu', 'read', 'What hurt Kenji?', 'His back', ['His knee', 'His head'])), q('r_youtsuu', 'read', 'What did Mika say?', 'There’s a limit to pushing yourself', ['Well done', 'Go again']),
    practise(q('r_gekidan', 'read', 'Who joined the theatre company?', 'Lin', ['Aya', 'Haruka'])), q('r_gekidan', 'read', 'What does she do every night?', 'Rehearse', ['Cook', 'Swim']),
    practise(q('r_nagagutsu', 'read', 'What season is it?', 'The rainy season', ['Winter', 'Autumn'])), q('r_nagagutsu', 'read', 'Were the boots cheap?', 'A bit pricey', ['Very cheap', 'Free']),
  ];
  if (n === 1) return [
    practise(q('r_youtsuu', 'hear', 'Why couldn’t Kenji get up?', 'His back hurt after the gym', ['He was sleepy', 'It was Sunday'])), q('r_gekidan', 'hear', 'Was it Lin’s first show?', 'Yes', ['No', 'She didn’t perform']),
    practise(q('r_nagagutsu', 'hear', 'What does Aya think she needs?', 'Boots, not an umbrella', ['A coat', 'A car'])), q('r_nagagutsu', 'hear', 'When might she buy them?', 'If they go on sale', ['Today', 'Next year']),
    meaningOf(pick(WOSHITE, 1)[0], WOSHITE, 'g:woshite'), meaningOf(pick(HAYAIKA, 1)[0], HAYAIKA, 'g:gahayaika'), meaningOf(pick(ZUTOMO, 1)[0], ZUTOMO, 'g:zutomo'), meaningOf(pick(MONODEMONAI, 1)[0], MONODEMONAI, 'g:naimonodemonai'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_muri_hodogaaru'], ['Lin', 'f', 's_hairu_karatoiu'], ['Aya', 'f', 's_kaenai_monodemonai'], ['Kenji', 'm', 's_itami_woshite']]),
    practise(buildLine('s_hantai_woshite', WOSHITE, 'g:woshite')), buildLine('s_beru_hayaika', HAYAIKA, 'g:gahayaika'), buildLine('s_iwazu_zutomo', ZUTOMO, 'g:zutomo'),
    sayIt({ id: 's_wagamama_hodogaaru', cue: 'Complain about a guest: there is a limit to how selfish you can be.', scene: 'home', text: true, item: 'g:nimohodogaaru' }),
    sayIt({ id: 's_nihon_karatoiu', cue: 'Tell a friend: ever since you came to Japan, every day feels new.', scene: 'talk', text: true, item: 'g:tekaratoiumono' }),
    sayIt({ id: 's_wakaranai_monodemonai', cue: 'Talk about a colleague who quit. You can, in a way, understand how he feels.', scene: 'office', text: true, item: 'g:naimonodemonai' }),
    sayIt({ id: 's_byouki_woshite', cue: 'Praise a colleague: she came to work in spite of being ill.', scene: 'office', text: true, item: 'g:woshite' }),
  ];
  const J = [...J201, ...J202, ...J203];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB70, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(WOSHITE, 1)[0], WOSHITE, 'g:woshite'), meaningOf(pick(HODOGA, 1)[0], HODOGA, 'g:nimohodogaaru'), buildLine(pick(HAYAIKA, 1)[0], HAYAIKA, 'g:gahayaika'), meaningOf(pick(KARATOIU, 1)[0], KARATOIU, 'g:tekaratoiumono'),
      buildLine(pick(ZUTOMO, 1)[0], ZUTOMO, 'g:zutomo'), meaningOf(pick(MONODEMONAI, 1)[0], MONODEMONAI, 'g:naimonodemonai'),
    ]),
    sayIt({ id: 's_dekinai_monodemonai', cue: 'Last one: encourage a friend. If you try hard, it is not impossible.', scene: 'friends', text: true, item: 'g:naimonodemonai' }),
  ];
}

const KAGIRINI = ['s_kyou_kagirini', 's_kongetsu_kagirini', 's_haru_kagirini', 's_koe_kagirini'], IKAN = ['s_riyuu_ikan', 's_tenki_ikan', 's_kekka_ikan', 's_nenrei_ikan'];
const BEKUMONAI = ['s_shiru_bekumonai', 's_kuraberu_bekumonai', 's_nozomu_bekumonai', 's_imasara_bekumonai'], SHINOBINAI = ['s_suteru_shinobinai', 's_miru_shinobinai', 's_kiku_shinobinai', 's_kotowaru_shinobinai'];
const MIRUYA = ['s_ame_miruya', 's_chansu_miruya', 's_kyaku_miruya', 's_furi_miruya'], SASHITSUKAE = ['s_suwatte_sashitsukae', 's_ashi_sashitsukae', 's_henji_sashitsukae', 's_shashin_sashitsukae'];
const J204 = [...'庭咲枝'], J205 = [...'糸針布'], J206 = [...'畳訪宅'], WB71 = ['ueki', 'kadan', 'mishin', 'tsukurou', 'zashiki', 'shouji'];
function chapter288(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ueki'], ['kasatate'], 'wokagirini', KAGIRINI, [
    practise(choose({ tag: 'read', item: 'g:wokagirini', cols: 1, prompt: 'As of TODAY, I’m quitting smoking: きょうを＿、たばこを やめる', opts: [{ jp: 'かぎりに', ok: true }, { jp: 'とみるや' }, { jp: 'べくも' }], ok: 'Correct. きょうを かぎりに.', no: 'Ending at a point: を かぎりに.' })),
    choose({ tag: 'read', item: 'g:wokagirini', cols: 1, prompt: 'を かぎりに marks…', opts: [{ jp: 'The point where something ends', ok: true }, { jp: 'A reason' }], ok: 'Correct.', no: 'It marks an end point.' })],
    sayIt({ id: 's_haru_kagirini', cue: 'Tell a friend about Mika’s mother: she is leaving work as of this spring.', scene: 'pottedplants', text: true, item: 'g:wokagirini' }));
  if (n === 1) return gStep(['kadan'], ['ueki'], 'ikanniyorazu', IKAN, [
    practise(choose({ tag: 'read', item: 'g:ikanniyorazu', cols: 1, prompt: 'WHATEVER the result, we’ll contact you: けっかの＿、れんらくします', opts: [{ jp: 'いかんに よらず', ok: true }, { jp: 'かぎりに' }, { jp: 'しのびない' }], ok: 'Correct. けっかの いかんに よらず.', no: 'Regardless of: の いかんに よらず.' })),
    choose({ tag: 'read', item: 'g:ikanniyorazu', cols: 1, prompt: 'の いかんに よらず sounds…', opts: [{ jp: 'Formal, like a rule', ok: true }, { jp: 'Casual' }], ok: 'Correct.', no: 'It is formal.' })],
    sayIt({ id: 's_tenki_ikan', cue: 'Describe Yōko: whatever the weather, she goes out to the garden every morning.', scene: 'gardenbed', text: true, item: 'g:ikanniyorazu' }));
  if (n === 2) return kanjiStep(J204, [...J201, ...J202, ...J203], [], [], base);
  return [
    practise(about('r_kadan', 'read', 'What did Yōko do this spring?', 'She left work', ['She moved house', 'She started a shop'])), about('r_kadan', 'read', 'When does she tend the flower bed?', 'Every morning, whatever the weather', ['Only when sunny', 'At weekends']),
    about('r_kadan', 'hear', 'What is the garden like now?', 'Full of flowers', ['Empty', 'Covered in snow']),
    dialogue('In the garden.', [['Yōko', 'f', 's_tenki_ikan'], ['Mika', 'f', 's_haru_kagirini'], ['Yōko', 'f', 's_kongetsu_kagirini'], ['Mika', 'f', 's_kekka_ikan']]),
    ...shuffle<Card>([
      recallSound(pick(J204, 1)[0]), recallLetter(pick(J204, 1)[0]), writeKana(pick(J204, 1)[0], 'free'),
      spell('ueki', 'audio'), spell('kadan', 'pic'), spell('niwa', 'audio'),
      buildLine(pick(KAGIRINI, 1)[0], KAGIRINI, 'g:wokagirini'), meaningOf(pick(IKAN, 1)[0], IKAN, 'g:ikanniyorazu'), buildLine(pick(IKAN, 1)[0], IKAN, 'g:ikanniyorazu'),
    ]),
    sayIt({ id: 's_koe_kagirini', cue: 'Last one: describe the end of a match. A fan shouted at the top of her voice.', scene: 'friends', text: true, item: 'g:wokagirini' }),
  ];
}
function chapter289(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['mishin'], ['kadan'], 'nishinobinai', SHINOBINAI, [
    practise(choose({ tag: 'read', item: 'g:nishinobinai', cols: 1, prompt: 'It was TOO PAINFUL to look at: みるに＿ すがただった', opts: [{ jp: 'しのびない', ok: true }, { jp: 'かぎりに' }, { jp: 'さしつかえ ない' }], ok: 'Correct. みるに しのびない.', no: 'Can’t bear to: に しのびない.' })),
    choose({ tag: 'read', item: 'g:nishinobinai', cols: 1, prompt: 'に しのびない means…', opts: [{ jp: 'It would hurt too much to do', ok: true }, { jp: 'It is easy to do' }], ok: 'Correct.', no: 'It hurts too much.' })],
    sayIt({ id: 's_suteru_shinobinai', cue: 'Hold up your old coat. Say you can’t bear to throw it away.', scene: 'sewingmachine', text: true, item: 'g:nishinobinai' }));
  if (n === 1) return gStep(['tsukurou'], ['mishin'], 'bekumonai', BEKUMONAI, [
    practise(choose({ tag: 'read', item: 'g:bekumonai', cols: 1, prompt: 'I had NO WAY of knowing that: そんな ことは しる＿ なかった', opts: [{ jp: 'べくも', ok: true }, { jp: 'しのびず' }, { jp: 'みるや' }], ok: 'Correct. しる べくも なかった.', no: 'Impossible: べくも ない.' })),
    choose({ tag: 'read', item: 'g:bekumonai', cols: 1, prompt: 'べくも ない says something is…', opts: [{ jp: 'Out of the question', ok: true }, { jp: 'Likely' }], ok: 'Correct.', no: 'It is impossible.' })],
    sayIt({ id: 's_kuraberu_bekumonai', cue: 'Admire your grandma’s sewing. Say yours can’t possibly compare with a pro’s.', scene: 'mendcoat', text: true, item: 'g:bekumonai' }));
  if (n === 2) return kanjiStep(J205, [...J202, ...J203, ...J204], [], [], base);
  return [
    practise(about('r_tsukuroi', 'read', 'What did Fumi mend?', 'Mika’s old coat', ['A curtain', 'Yuta’s bag'])), about('r_tsukuroi', 'read', 'Why didn’t Mika throw it away?', 'She couldn’t bear to', ['It was new', 'It was Yōko’s']),
    about('r_tsukuroi', 'hear', 'How did Fumi sew it?', 'By hand', ['With a sewing machine', 'At a shop']),
    dialogue('At the table.', [['Mika', 'f', 's_suteru_shinobinai'], ['Fumi', 'f', 's_nozomu_bekumonai'], ['Mika', 'f', 's_kuraberu_bekumonai'], ['Fumi', 'f', 's_kiku_shinobinai']]),
    ...shuffle<Card>([
      recallSound(pick(J205, 1)[0]), recallLetter(pick(J205, 1)[0]), writeKana(pick(J205, 1)[0], 'free'),
      spell('mishin', 'audio'), spell('tsukurou', 'pic'), spell('ito', 'audio'),
      buildLine(pick(SHINOBINAI, 1)[0], SHINOBINAI, 'g:nishinobinai'), meaningOf(pick(BEKUMONAI, 1)[0], BEKUMONAI, 'g:bekumonai'), buildLine(pick(BEKUMONAI, 1)[0], BEKUMONAI, 'g:bekumonai'),
    ]),
    sayIt({ id: 's_kotowaru_shinobinai', cue: 'Last one: a friend kindly invites you out. Say you can’t bring yourself to turn it down.', scene: 'friends', text: true, item: 'g:nishinobinai' }),
  ];
}
function chapter290(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['zashiki'], ['tsukurou'], 'temosashitsukaenai', SASHITSUKAE, [
    practise(choose({ tag: 'read', item: 'g:temosashitsukaenai', cols: 1, prompt: 'Is it ALL RIGHT to take photos?: しゃしんを とっても＿ ないですか', opts: [{ jp: 'さしつかえ', ok: true }, { jp: 'しのびない' }, { jp: 'いかん' }], ok: 'Correct. とっても さしつかえ ない.', no: 'It’s fine: ても さしつかえ ない.' })),
    choose({ tag: 'read', item: 'g:temosashitsukaenai', cols: 1, prompt: 'ても さしつかえ ない is a formal…', opts: [{ jp: 'ても いい', ok: true }, { jp: 'なければ ならない' }], ok: 'Correct.', no: 'It means ても いい.' })],
    sayIt({ id: 's_ashi_sashitsukae', cue: 'You are the host. Tell your guest politely they may sit comfortably.', scene: 'tatamiroom', text: true, item: 'g:temosashitsukaenai' }));
  if (n === 1) return gStep(['shouji'], ['zashiki'], 'tomiruya', MIRUYA, [
    practise(choose({ tag: 'read', item: 'g:tomiruya', cols: 1, prompt: 'SEEING they were losing, they changed tactics: ふりだと＿、さくせんを かえた', opts: [{ jp: 'みるや', ok: true }, { jp: 'かぎりに' }, { jp: 'しのびず' }], ok: 'Correct. ふりだと みるや.', no: 'The moment one sees: と みるや.' })),
    choose({ tag: 'read', item: 'g:tomiruya', cols: 1, prompt: 'と みるや is close to…', opts: [{ jp: 'や いなや', ok: true }, { jp: 'ながら' }], ok: 'Correct.', no: 'Both mean the instant.' })],
    sayIt({ id: 's_ame_miruya', cue: 'Describe a festival: the moment they saw it start to rain, everyone ran.', scene: 'shojiscreen', text: true, item: 'g:tomiruya' }));
  if (n === 2) return kanjiStep(J206, [...J203, ...J204, ...J205], [], [], base);
  return [
    practise(about('r_houmon', 'read', 'Whose home did Mika visit?', 'Mr Ishida’s', ['Fumi’s', 'Lin’s'])), about('r_houmon', 'read', 'What did Mr Ishida tell her?', 'She could sit comfortably', ['She had to leave', 'She was late']),
    about('r_houmon', 'hear', 'What did the cat do?', 'It hid behind the paper screen', ['It sat on her lap', 'It ran outside']),
    dialogue('In the tatami room.', [['Mika', 'f', 's_suwatte_sashitsukae'], ['Mr Ishida', 'm', 's_kyaku_miruya'], ['Mika', 'f', 's_shashin_sashitsukae'], ['Mr Ishida', 'm', 's_henji_sashitsukae']]),
    ...shuffle<Card>([
      recallSound(pick(J206, 1)[0]), recallLetter(pick(J206, 1)[0]), writeKana(pick(J206, 1)[0], 'free'),
      spell('zashiki', 'audio'), spell('shouji', 'pic'), spell('tatami', 'audio'),
      buildLine(pick(SASHITSUKAE, 1)[0], SASHITSUKAE, 'g:temosashitsukaenai'), meaningOf(pick(MIRUYA, 1)[0], MIRUYA, 'g:tomiruya'), buildLine(pick(MIRUYA, 1)[0], MIRUYA, 'g:tomiruya'),
    ]),
    sayIt({ id: 's_chansu_miruya', cue: 'Last one: describe a football player. Seeing a chance, he moved at once.', scene: 'friends', text: true, item: 'g:tomiruya' }),
  ];
}
function chapter291(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_kadan', 'read', 'Who left work this spring?', 'Yōko', ['Mika', 'Fumi'])), q('r_kadan', 'read', 'What does she tend every morning?', 'The flower bed', ['A shop', 'A café']),
    practise(q('r_tsukuroi', 'read', 'Who mended the coat?', 'Fumi', ['Aya', 'Mika'])), q('r_tsukuroi', 'read', 'Did she use a machine?', 'No, she sewed by hand', ['Yes', 'She took it to a shop']),
    practise(q('r_houmon', 'read', 'What room was Mika shown into?', 'A tatami room', ['A kitchen', 'An office'])), q('r_houmon', 'read', 'Where did the cat hide?', 'Behind the paper screen', ['Under the table', 'In a box']),
  ];
  if (n === 1) return [
    practise(q('r_kadan', 'hear', 'Does the weather stop Yōko?', 'No, whatever the weather', ['Yes, rain stops her', 'Only snow'])), q('r_tsukuroi', 'hear', 'Can Mika sew as well as Fumi?', 'Not at all', ['Better', 'About the same']),
    practise(q('r_houmon', 'hear', 'Whose home was it?', 'Mr Ishida’s', ['Mr Sato’s', 'Dr Mori’s'])), q('r_houmon', 'hear', 'How did the cat react to a guest?', 'It hid at once', ['It slept', 'It played']),
    meaningOf(pick(KAGIRINI, 1)[0], KAGIRINI, 'g:wokagirini'), meaningOf(pick(SHINOBINAI, 1)[0], SHINOBINAI, 'g:nishinobinai'), meaningOf(pick(MIRUYA, 1)[0], MIRUYA, 'g:tomiruya'), meaningOf(pick(SASHITSUKAE, 1)[0], SASHITSUKAE, 'g:temosashitsukaenai'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Yōko', 'f', 's_tenki_ikan'], ['Mika', 'f', 's_suteru_shinobinai'], ['Fumi', 'f', 's_kuraberu_bekumonai'], ['Mr Ishida', 'm', 's_ashi_sashitsukae']]),
    practise(buildLine('s_kongetsu_kagirini', KAGIRINI, 'g:wokagirini')), buildLine('s_riyuu_ikan', IKAN, 'g:ikanniyorazu'), buildLine('s_kyaku_miruya', MIRUYA, 'g:tomiruya'),
    sayIt({ id: 's_shiru_bekumonai', cue: 'A friend asks why you didn’t warn them. Say you had no way of knowing.', scene: 'talk', text: true, item: 'g:bekumonai' }),
    sayIt({ id: 's_miru_shinobinai', cue: 'Describe a sad scene on the news: it was too painful to look at.', scene: 'home', text: true, item: 'g:nishinobinai' }),
    sayIt({ id: 's_suwatte_sashitsukae', cue: 'On a crowded train, ask politely if it is all right to sit here.', scene: 'talk', text: true, item: 'g:temosashitsukaenai' }),
    sayIt({ id: 's_nenrei_ikan', cue: 'Read out a club notice: anyone can take part, regardless of age.', scene: 'office', text: true, item: 'g:ikanniyorazu' }),
  ];
  const J = [...J204, ...J205, ...J206];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB71, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KAGIRINI, 1)[0], KAGIRINI, 'g:wokagirini'), meaningOf(pick(IKAN, 1)[0], IKAN, 'g:ikanniyorazu'), buildLine(pick(BEKUMONAI, 1)[0], BEKUMONAI, 'g:bekumonai'), meaningOf(pick(SHINOBINAI, 1)[0], SHINOBINAI, 'g:nishinobinai'),
      buildLine(pick(MIRUYA, 1)[0], MIRUYA, 'g:tomiruya'), meaningOf(pick(SASHITSUKAE, 1)[0], SASHITSUKAE, 'g:temosashitsukaenai'),
    ]),
    sayIt({ id: 's_henji_sashitsukae', cue: 'Last one: tell a client politely it is fine to reply tomorrow.', scene: 'office', text: true, item: 'g:temosashitsukaenai' }),
  ];
}

const KAMAKETE = ['s_shigoto_kamakete', 's_game_kamakete', 's_kosodate_kamakete', 's_isogashisa_kamakete'], HAJIMARANAI = ['s_nageite_hajimaranai', 's_okotte_hajimaranai', 's_kuyande_hajimaranai', 's_matte_hajimaranai'];
const MAJIKI = ['s_otona_majiki', 's_kyoushi_majiki', 's_yurusu_majiki', 's_iu_majiki'], TARUMONO = ['s_shakaijin_tarumono', 's_gakusei_tarumono', 's_oya_tarumono', 's_puro_tarumono'];
const KAGIRIDA = ['s_ureshii_kagirida', 's_sabishii_kagirida', 's_urayamashii_kagirida', 's_kokorobosoi_kagirida'], NAKUSHITE = ['s_tasuke_nakushite', 's_doryoku_nakushite', 's_ai_nakushite', 's_kyouryoku_nakushite'];
const J207 = [...'板柱机'], J208 = [...'油瓶缶'], J209 = [...'渡砂泥'], WB72 = ['hondana', 'nokogiri', 'akikan', 'pettobotoru', 'kawara', 'tsuribashi'];
function chapter292(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['hondana'], ['shouji'], 'nikamakete', KAMAKETE, [
    practise(choose({ tag: 'read', item: 'g:nikamakete', cols: 1, prompt: 'Busy RAISING KIDS, she has no time for hobbies: こそだてに＿、しゅみの じかんが ない', opts: [{ jp: 'かまけて', ok: true }, { jp: 'たる もの' }, { jp: 'なくしては' }], ok: 'Correct. こそだてに かまけて.', no: 'Too busy with: に かまけて.' })),
    choose({ tag: 'read', item: 'g:nikamakete', cols: 1, prompt: 'に かまけて is used to…', opts: [{ jp: 'Admit or criticise neglect', ok: true }, { jp: 'Give praise' }], ok: 'Correct.', no: 'It is about neglect.' })],
    sayIt({ id: 's_shigoto_kamakete', cue: 'Explain your messy room: too busy with work, you haven’t tidied up.', scene: 'diyshelf', text: true, item: 'g:nikamakete' }));
  if (n === 1) return gStep(['nokogiri'], ['hondana'], 'temohajimaranai', HAJIMARANAI, [
    practise(choose({ tag: 'read', item: 'g:temohajimaranai', cols: 1, prompt: 'Getting angry WON’T HELP: おこっても＿', opts: [{ jp: 'はじまらない', ok: true }, { jp: 'かぎりだ' }, { jp: 'まじき' }], ok: 'Correct. おこっても はじまらない.', no: 'No use: ても はじまらない.' })),
    choose({ tag: 'read', item: 'g:temohajimaranai', cols: 1, prompt: 'ても はじまらない means…', opts: [{ jp: 'It won’t help', ok: true }, { jp: 'It has started' }], ok: 'Correct.', no: 'It means doing it is pointless.' })],
    sayIt({ id: 's_kuyande_hajimaranai', cue: 'Your board is cut crooked. Say regretting won’t help, and you’ll do better next time.', scene: 'sawboard', text: true, item: 'g:temohajimaranai' }));
  if (n === 2) return kanjiStep(J207, [...J204, ...J205, ...J206], [], [], base);
  return [
    practise(about('r_hondana', 'read', 'Why was Kenji’s room messy?', 'He was too busy with work', ['He was ill', 'He was moving'])), about('r_hondana', 'read', 'What did he decide to build?', 'A bookshelf', ['A desk', 'A bed']),
    about('r_hondana', 'hear', 'What went wrong?', 'He cut the boards without reading the instructions', ['He lost the saw', 'The wood was wet']),
    dialogue('In Kenji’s room.', [['Mika', 'f', 's_isogashisa_kamakete'], ['Kenji', 'm', 's_okotte_hajimaranai'], ['Mika', 'f', 's_game_kamakete'], ['Kenji', 'm', 's_matte_hajimaranai']]),
    ...shuffle<Card>([
      recallSound(pick(J207, 1)[0]), recallLetter(pick(J207, 1)[0]), writeKana(pick(J207, 1)[0], 'free'),
      spell('hondana', 'audio'), spell('nokogiri', 'pic'), spell('ita', 'audio'),
      buildLine(pick(KAMAKETE, 1)[0], KAMAKETE, 'g:nikamakete'), meaningOf(pick(HAJIMARANAI, 1)[0], HAJIMARANAI, 'g:temohajimaranai'), buildLine(pick(HAJIMARANAI, 1)[0], HAJIMARANAI, 'g:temohajimaranai'),
    ]),
    sayIt({ id: 's_nageite_hajimaranai', cue: 'Last one: your team lost the match. Say there is no use lamenting now.', scene: 'friends', text: true, item: 'g:temohajimaranai' }),
  ];
}
function chapter293(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['akikan'], ['nokogiri'], 'majiki', MAJIKI, [
    practise(choose({ tag: 'read', item: 'g:majiki', cols: 1, prompt: 'A remark UNWORTHY of a teacher: きょうしに ある＿ はつげんだ', opts: [{ jp: 'まじき', ok: true }, { jp: 'かまけて' }, { jp: 'かぎり' }], ok: 'Correct. ある まじき.', no: 'Unbecoming of: に ある まじき.' })),
    choose({ tag: 'read', item: 'g:majiki', cols: 1, prompt: 'ゆるす まじき means…', opts: [{ jp: 'Unforgivable', ok: true }, { jp: 'Easy to forgive' }], ok: 'Correct.', no: 'It means unforgivable.' })],
    sayIt({ id: 's_otona_majiki', cue: 'Someone threw a can in the street. Say it is behaviour unbecoming of an adult.', scene: 'litteredcan', text: true, item: 'g:majiki' }));
  if (n === 1) return gStep(['pettobotoru'], ['akikan'], 'tarumono', TARUMONO, [
    practise(choose({ tag: 'read', item: 'g:tarumono', cols: 1, prompt: 'For a STUDENT, study comes first: がくせい＿、べんきょうが だいいちだ', opts: [{ jp: 'たる もの', ok: true }, { jp: 'なくしては' }, { jp: 'かまけて' }], ok: 'Correct. がくせい たる もの.', no: 'As a true …: たる もの.' })),
    choose({ tag: 'read', item: 'g:tarumono', cols: 1, prompt: 'たる もの is usually followed by…', opts: [{ jp: 'べきだ or なければ ならない', ok: true }, { jp: 'ましょう' }], ok: 'Correct.', no: 'It states a duty.' })],
    sayIt({ id: 's_shakaijin_tarumono', cue: 'Sorting the bottles, say a working adult ought to follow the rules.', scene: 'bottlesandcans', text: true, item: 'g:tarumono' }));
  if (n === 2) return kanjiStep(J208, [...J205, ...J206, ...J207], [], [], base);
  return [
    practise(about('r_shigenbi', 'read', 'What day was it?', 'Recycling day', ['A holiday', 'Sports day'])), about('r_shigenbi', 'read', 'What had someone thrown in the street?', 'An empty can', ['A bag', 'A bottle of oil']),
    about('r_shigenbi', 'hear', 'How did Mr Sato feel?', 'Angry', ['Happy', 'Sleepy']),
    dialogue('By the bins.', [['Mr Sato', 'm', 's_shakaijin_tarumono'], ['Mika', 'f', 's_iu_majiki'], ['Mr Sato', 'm', 's_oya_tarumono'], ['Mika', 'f', 's_gakusei_tarumono']]),
    ...shuffle<Card>([
      recallSound(pick(J208, 1)[0]), recallLetter(pick(J208, 1)[0]), writeKana(pick(J208, 1)[0], 'free'),
      spell('akikan', 'audio'), spell('pettobotoru', 'pic'), spell('kan', 'audio'),
      buildLine(pick(MAJIKI, 1)[0], MAJIKI, 'g:majiki'), meaningOf(pick(TARUMONO, 1)[0], TARUMONO, 'g:tarumono'), buildLine(pick(TARUMONO, 1)[0], TARUMONO, 'g:tarumono'),
    ]),
    sayIt({ id: 's_puro_tarumono', cue: 'Last one: a colleague keeps making excuses. Say a professional makes no excuses.', scene: 'office', text: true, item: 'g:tarumono' }),
  ];
}
function chapter294(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kawara'], ['pettobotoru'], 'kagirida', KAGIRIDA, [
    practise(choose({ tag: 'read', item: 'g:kagirida', cols: 1, prompt: 'I’m TRULY delighted to see you again: また あえて、うれしい＿です', opts: [{ jp: 'かぎり', ok: true }, { jp: 'まじき' }, { jp: 'たる' }], ok: 'Correct. うれしい かぎりです.', no: 'So very: かぎりだ.' })),
    choose({ tag: 'read', item: 'g:kagirida', cols: 1, prompt: 'かぎりだ goes with…', opts: [{ jp: 'Feelings like うれしい, さびしい', ok: true }, { jp: 'Actions like たべる' }], ok: 'Correct.', no: 'It stresses feelings.' })],
    sayIt({ id: 's_kokorobosoi_kagirida', cue: 'Standing at the bridge, say crossing alone is really nerve-racking.', scene: 'riverbank', text: true, item: 'g:kagirida' }));
  if (n === 1) return gStep(['tsuribashi'], ['kawara'], 'nakushitewa', NAKUSHITE, [
    practise(choose({ tag: 'read', item: 'g:nakushitewa', cols: 1, prompt: 'There is no success WITHOUT effort: どりょく＿、せいこうは ない', opts: [{ jp: 'なくしては', ok: true }, { jp: 'かまけて' }, { jp: 'たる もの' }], ok: 'Correct. どりょく なくしては.', no: 'Without: なくしては.' })),
    choose({ tag: 'read', item: 'g:nakushitewa', cols: 1, prompt: 'なくしては is followed by…', opts: [{ jp: 'A negative', ok: true }, { jp: 'A command' }], ok: 'Correct.', no: 'B cannot happen.' })],
    sayIt({ id: 's_tasuke_nakushite', cue: 'Thank your partner: without their help, you couldn’t have crossed.', scene: 'ropebridge', text: true, item: 'g:nakushitewa' }));
  if (n === 2) return kanjiStep(J209, [...J206, ...J207, ...J208], [], [], base);
  return [
    practise(about('r_tsuribashi', 'read', 'Where did they walk?', 'Along a mountain riverbank', ['On a beach', 'In a city park'])), about('r_tsuribashi', 'read', 'How did Mika feel about crossing alone?', 'Very nervous', ['Excited', 'Bored']),
    about('r_tsuribashi', 'hear', 'How did they cross?', 'Kenji held her hand', ['They swam', 'They took a boat']),
    dialogue('At the river.', [['Kenji', 'm', 's_ureshii_kagirida'], ['Mika', 'f', 's_tasuke_nakushite'], ['Kenji', 'm', 's_doryoku_nakushite'], ['Mika', 'f', 's_sabishii_kagirida']]),
    ...shuffle<Card>([
      recallSound(pick(J209, 1)[0]), recallLetter(pick(J209, 1)[0]), writeKana(pick(J209, 1)[0], 'free'),
      spell('kawara', 'audio'), spell('tsuribashi', 'pic'), spell('suna', 'audio'),
      buildLine(pick(KAGIRIDA, 1)[0], KAGIRIDA, 'g:kagirida'), meaningOf(pick(NAKUSHITE, 1)[0], NAKUSHITE, 'g:nakushitewa'), buildLine(pick(NAKUSHITE, 1)[0], NAKUSHITE, 'g:nakushitewa'),
    ]),
    sayIt({ id: 's_kyouryoku_nakushite', cue: 'Last one: thank your team. It couldn’t have been done without everyone’s cooperation.', scene: 'office', text: true, item: 'g:nakushitewa' }),
  ];
}
function chapter295(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_hondana', 'read', 'What did Kenji build?', 'A bookshelf', ['A table', 'A chair'])), q('r_hondana', 'read', 'What did Kenji say after his mistake?', 'No use regretting it', ['I give up', 'Buy a new one']),
    practise(q('r_shigenbi', 'read', 'Who got angry?', 'Mr Sato', ['Mika', 'Kenji'])), q('r_shigenbi', 'read', 'What should a working adult do?', 'Follow the rules', ['Work late', 'Buy a car']),
    practise(q('r_tsuribashi', 'read', 'What was old?', 'The rope bridge', ['The path', 'Their boots'])), q('r_tsuribashi', 'read', 'Did they cross safely?', 'Yes', ['No', 'They turned back']),
  ];
  if (n === 1) return [
    practise(q('r_hondana', 'hear', 'Why hadn’t Kenji tidied?', 'He was too busy with work', ['He forgot', 'He was away'])), q('r_shigenbi', 'hear', 'Where was the can?', 'In the street', ['In the bin', 'On the roof']),
    practise(q('r_tsuribashi', 'hear', 'Who helped Mika?', 'Kenji', ['Mr Sato', 'Lin'])), q('r_tsuribashi', 'hear', 'How did Mika feel about crossing alone?', 'Nervous', ['Calm', 'Angry']),
    meaningOf(pick(KAMAKETE, 1)[0], KAMAKETE, 'g:nikamakete'), meaningOf(pick(MAJIKI, 1)[0], MAJIKI, 'g:majiki'), meaningOf(pick(KAGIRIDA, 1)[0], KAGIRIDA, 'g:kagirida'), meaningOf(pick(NAKUSHITE, 1)[0], NAKUSHITE, 'g:nakushitewa'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Kenji', 'm', 's_shigoto_kamakete'], ['Mr Sato', 'm', 's_otona_majiki'], ['Mika', 'f', 's_kokorobosoi_kagirida'], ['Kenji', 'm', 's_kuyande_hajimaranai']]),
    practise(buildLine('s_kosodate_kamakete', KAMAKETE, 'g:nikamakete')), buildLine('s_yurusu_majiki', MAJIKI, 'g:majiki'), buildLine('s_ai_nakushite', NAKUSHITE, 'g:nakushitewa'),
    sayIt({ id: 's_matte_hajimaranai', cue: 'Your group is waiting for someone else to start. Say waiting won’t help, let’s do it ourselves.', scene: 'talk', text: true, item: 'g:temohajimaranai' }),
    sayIt({ id: 's_gakusei_tarumono', cue: 'Advise a young friend: for a student, study comes first.', scene: 'friends', text: true, item: 'g:tarumono' }),
    sayIt({ id: 's_urayamashii_kagirida', cue: 'A friend travels abroad every year. Say you are so envious.', scene: 'talk', text: true, item: 'g:kagirida' }),
    sayIt({ id: 's_kyoushi_majiki', cue: 'Comment on the news: it was a remark unworthy of a teacher.', scene: 'home', text: true, item: 'g:majiki' }),
  ];
  const J = [...J207, ...J208, ...J209];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB72, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(KAMAKETE, 1)[0], KAMAKETE, 'g:nikamakete'), meaningOf(pick(HAJIMARANAI, 1)[0], HAJIMARANAI, 'g:temohajimaranai'), buildLine(pick(MAJIKI, 1)[0], MAJIKI, 'g:majiki'), meaningOf(pick(TARUMONO, 1)[0], TARUMONO, 'g:tarumono'),
      buildLine(pick(KAGIRIDA, 1)[0], KAGIRIDA, 'g:kagirida'), meaningOf(pick(NAKUSHITE, 1)[0], NAKUSHITE, 'g:nakushitewa'),
    ]),
    sayIt({ id: 's_ureshii_kagirida', cue: 'Last one: meet an old friend. Say you are truly delighted to see them again.', scene: 'friends', text: true, item: 'g:kagirida' }),
  ];
}

const ATTENO = ['s_kyaku_atteno', 's_kenkou_atteno', 's_fan_atteno', 's_anata_atteno'], NARITOMO = ['s_sukoshi_naritomo', 's_ichien_naritomo', 's_ikkai_naritomo', 's_yakuni_naritomo'];
const HABAKARANAI = ['s_kousui_habakaranai', 's_tensai_habakaranai', 's_hihan_habakaranai', 's_ichiban_habakaranai'], DANI = ['s_souzou_dani', 's_kangaeru_dani', 's_yume_dani', 's_kiku_dani'];
const SUMANAI = ['s_yasumu_sumanai', 's_ayamaru_sumanai', 's_joudan_sumanai', 's_chuui_sumanai'], NANDAROU = ['s_undoubusoku_nandarou', 's_ai_nandarou', 's_unmei_nandarou', 's_kiseki_nandarou'];
const J210 = [...'皮粒束'], J211 = [...'香匂紅'], J212 = [...'折伸縮'], WB73 = ['ichiba', 'hanataba', 'kousui', 'keshouhin', 'sutoretchi', 'juunan'];
function chapter296(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['ichiba'], ['tsuribashi'], 'atteno', ATTENO, [
    practise(choose({ tag: 'read', item: 'g:atteno', cols: 1, prompt: 'Work DEPENDS ON good health: けんこう＿ しごとだ', opts: [{ jp: 'あっての', ok: true }, { jp: 'なりとも' }, { jp: 'だに' }], ok: 'Correct. けんこう あっての しごと.', no: 'Only possible with: あっての.' })),
    choose({ tag: 'read', item: 'g:atteno', cols: 1, prompt: 'A あっての B means…', opts: [{ jp: 'B exists only because of A', ok: true }, { jp: 'A and B are the same' }], ok: 'Correct.', no: 'B depends on A.' })],
    sayIt({ id: 's_kyaku_atteno', cue: 'You run a café. Say a shop exists only because of its customers.', scene: 'fruitmarket', text: true, item: 'g:atteno' }));
  if (n === 1) return gStep(['hanataba'], ['ichiba'], 'naritomo', NARITOMO, [
    practise(choose({ tag: 'read', item: 'g:naritomo', cols: 1, prompt: 'I’d like to meet EVEN JUST once: いっかい＿ あいたい', opts: [{ jp: 'なりとも', ok: true }, { jp: 'あっての' }, { jp: 'では すまない' }], ok: 'Correct. いっかい なりとも.', no: 'Even a little: なりとも.' })),
    choose({ tag: 'read', item: 'g:naritomo', cols: 1, prompt: 'なりとも goes with…', opts: [{ jp: 'Small amounts like すこし, いちえん', ok: true }, { jp: 'Large numbers' }], ok: 'Correct.', no: 'Even a small amount.' })],
    sayIt({ id: 's_sukoshi_naritomo', cue: 'At the flower stall, ask them to make it even a little cheaper.', scene: 'flowerstall', text: true, item: 'g:naritomo' }));
  if (n === 2) return kanjiStep(J210, [...J207, ...J208, ...J209], [], [], base);
  return [
    practise(about('r_ichiba', 'read', 'Where does Ms Tanaka go every morning?', 'The market', ['The gym', 'The station'])), about('r_ichiba', 'read', 'Why does she choose good fruit?', 'Her shop exists for its customers', ['She is hungry', 'It is cheap']),
    about('r_ichiba', 'hear', 'What else did she buy?', 'A bouquet', ['A fish', 'A bag']),
    dialogue('At the market.', [['Ms Tanaka', 'f', 's_kenkou_atteno'], ['Mika', 'f', 's_ichien_naritomo'], ['Ms Tanaka', 'f', 's_yakuni_naritomo'], ['Mika', 'f', 's_anata_atteno']]),
    ...shuffle<Card>([
      recallSound(pick(J210, 1)[0]), recallLetter(pick(J210, 1)[0]), writeKana(pick(J210, 1)[0], 'free'),
      spell('ichiba', 'audio'), spell('hanataba', 'pic'), spell('kawa', 'audio'),
      buildLine(pick(ATTENO, 1)[0], ATTENO, 'g:atteno'), meaningOf(pick(NARITOMO, 1)[0], NARITOMO, 'g:naritomo'), buildLine(pick(NARITOMO, 1)[0], NARITOMO, 'g:naritomo'),
    ]),
    sayIt({ id: 's_fan_atteno', cue: 'Last one: talk about a famous footballer. Say a player is nothing without fans.', scene: 'friends', text: true, item: 'g:atteno' }),
  ];
}
function chapter297(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['kousui'], ['hanataba'], 'tehabakaranai', HABAKARANAI, [
    practise(choose({ tag: 'read', item: 'g:tehabakaranai', cols: 1, prompt: 'He OPENLY calls himself a genius: かれは じぶんを てんさいだと いって＿', opts: [{ jp: 'はばからない', ok: true }, { jp: 'すまない' }, { jp: 'だに' }], ok: 'Correct. いって はばからない.', no: 'Openly: て はばからない.' })),
    choose({ tag: 'read', item: 'g:tehabakaranai', cols: 1, prompt: 'て はばからない usually describes…', opts: [{ jp: 'Other people, a bit critically', ok: true }, { jp: 'Your own modesty' }], ok: 'Correct.', no: 'It describes others.' })],
    sayIt({ id: 's_kousui_habakaranai', cue: 'Describe Aya: she doesn’t hesitate to say perfume is life.', scene: 'perfumeshop', text: true, item: 'g:tehabakaranai' }));
  if (n === 1) return gStep(['keshouhin'], ['kousui'], 'dani', DANI, [
    practise(choose({ tag: 'read', item: 'g:dani', cols: 1, prompt: 'I never EVEN dreamed of it: ゆめに＿ おもわなかった', opts: [{ jp: 'だに', ok: true }, { jp: 'なりとも' }, { jp: 'あっての' }], ok: 'Correct. ゆめに だに.', no: 'Even just: だに.' })),
    choose({ tag: 'read', item: 'g:dani', cols: 1, prompt: 'だに sounds…', opts: [{ jp: 'Old and written', ok: true }, { jp: 'Casual and modern' }], ok: 'Correct.', no: 'It is old written style.' })],
    sayIt({ id: 's_souzou_dani', cue: 'Imagine life without perfume. Say it is frightening even to imagine.', scene: 'cosmeticscounter', text: true, item: 'g:dani' }));
  if (n === 2) return kanjiStep(J211, [...J208, ...J209, ...J210], [], [], base);
  return [
    practise(about('r_kousui', 'read', 'What does Aya say perfume is?', 'Life', ['Expensive', 'Boring'])), about('r_kousui', 'read', 'What does she find frightening to imagine?', 'Life without perfume', ['A big spider', 'Losing her job']),
    about('r_kousui', 'hear', 'Where did she spend an hour?', 'A cosmetics shop', ['A café', 'A bookshop']),
    dialogue('At the shop.', [['Mika', 'f', 's_tensai_habakaranai'], ['Aya', 'f', 's_kangaeru_dani'], ['Mika', 'f', 's_ichiban_habakaranai'], ['Aya', 'f', 's_yume_dani']]),
    ...shuffle<Card>([
      recallSound(pick(J211, 1)[0]), recallLetter(pick(J211, 1)[0]), writeKana(pick(J211, 1)[0], 'free'),
      spell('kousui', 'audio'), spell('keshouhin', 'pic'), spell('kaori', 'audio'),
      buildLine(pick(HABAKARANAI, 1)[0], HABAKARANAI, 'g:tehabakaranai'), meaningOf(pick(DANI, 1)[0], DANI, 'g:dani'), buildLine(pick(DANI, 1)[0], DANI, 'g:dani'),
    ]),
    sayIt({ id: 's_kiku_dani', cue: 'Last one: a friend tells you a sad story. Say just hearing it breaks your heart.', scene: 'friends', text: true, item: 'g:dani' }),
  ];
}
function chapter298(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sutoretchi'], ['keshouhin'], 'dewasumanai', SUMANAI, [
    practise(choose({ tag: 'read', item: 'g:dewasumanai', cols: 1, prompt: 'An apology ALONE WON’T settle it: あやまる だけでは＿', opts: [{ jp: 'すまない', ok: true }, { jp: 'はばからない' }, { jp: 'なんだろう' }], ok: 'Correct. だけでは すまない.', no: 'Won’t end with: では すまない.' })),
    choose({ tag: 'read', item: 'g:dewasumanai', cols: 1, prompt: 'じょうだんでは すまない means…', opts: [{ jp: 'It’s no joking matter', ok: true }, { jp: 'It’s a good joke' }], ok: 'Correct.', no: 'It is serious.' })],
    sayIt({ id: 's_yasumu_sumanai', cue: 'You are the doctor. Warn your patient: if he hurts his back again, resting won’t be enough.', scene: 'stretchclass', text: true, item: 'g:dewasumanai' }));
  if (n === 1) return gStep(['juunan'], ['sutoretchi'], 'denakutenandarou', NANDAROU, [
    practise(choose({ tag: 'read', item: 'g:denakutenandarou', cols: 1, prompt: 'If this isn’t a MIRACLE, what is?: これが きせき で なくて＿', opts: [{ jp: 'なんだろう', ok: true }, { jp: 'すまない' }, { jp: 'だに' }], ok: 'Correct. で なくて なんだろう.', no: 'If not A, what?: で なくて なんだろう.' })),
    choose({ tag: 'read', item: 'g:denakutenandarou', cols: 1, prompt: 'で なくて なんだろう insists that…', opts: [{ jp: 'It really is A', ok: true }, { jp: 'It is not A' }], ok: 'Correct.', no: 'It is surely A.' })],
    sayIt({ id: 's_undoubusoku_nandarou', cue: 'You can’t touch your toes. Say if this isn’t a lack of exercise, what is?', scene: 'toetouch', text: true, item: 'g:denakutenandarou' }));
  if (n === 2) return kanjiStep(J212, [...J209, ...J210, ...J211], [], [], base);
  return [
    practise(about('r_sutoretchi', 'read', 'Who recommended stretching?', 'Dr Mori', ['Mika', 'Mr Sato'])), about('r_sutoretchi', 'read', 'What could Kenji not reach?', 'His feet', ['The shelf', 'The door']),
    about('r_sutoretchi', 'hear', 'What does Kenji lack?', 'Exercise', ['Money', 'Sleep']),
    dialogue('At the clinic.', [['Dr Mori', 'f', 's_chuui_sumanai'], ['Kenji', 'm', 's_kiseki_nandarou'], ['Dr Mori', 'f', 's_joudan_sumanai'], ['Kenji', 'm', 's_unmei_nandarou']]),
    ...shuffle<Card>([
      recallSound(pick(J212, 1)[0]), recallLetter(pick(J212, 1)[0]), writeKana(pick(J212, 1)[0], 'free'),
      spell('sutoretchi', 'audio'), spell('juunan', 'pic'), spell('nobiru', 'audio'),
      buildLine(pick(SUMANAI, 1)[0], SUMANAI, 'g:dewasumanai'), meaningOf(pick(NANDAROU, 1)[0], NANDAROU, 'g:denakutenandarou'), buildLine(pick(NANDAROU, 1)[0], NANDAROU, 'g:denakutenandarou'),
    ]),
    sayIt({ id: 's_ai_nandarou', cue: 'Last one: your friend crossed the city in the rain to bring you soup. Say if this isn’t love, what is?', scene: 'friends', text: true, item: 'g:denakutenandarou' }),
  ];
}
function chapter299(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_ichiba', 'read', 'Who goes to the market?', 'Ms Tanaka', ['Aya', 'Yōko'])), q('r_ichiba', 'read', 'What did she ask for?', 'A small discount', ['A bag', 'Directions']),
    practise(q('r_kousui', 'read', 'Who loves perfume?', 'Aya', ['Mika', 'Lin'])), q('r_kousui', 'read', 'How long did she spend in the shop?', 'An hour', ['Five minutes', 'All day']),
    practise(q('r_sutoretchi', 'read', 'What did Dr Mori recommend?', 'Stretching', ['Running', 'Swimming'])), q('r_sutoretchi', 'read', 'Could Kenji reach his feet?', 'No', ['Yes', 'Only one foot']),
  ];
  if (n === 1) return [
    practise(q('r_ichiba', 'hear', 'Why does she choose good fruit?', 'Because of her customers', ['Because it is cheap', 'For herself'])), q('r_kousui', 'hear', 'What does Aya say openly?', 'Perfume is life', ['Work is life', 'Food is life']),
    practise(q('r_sutoretchi', 'hear', 'What would not be enough next time?', 'Just resting', ['Medicine', 'Sleep'])), q('r_sutoretchi', 'hear', 'Which way did Kenji bend?', 'Forward', ['Backward', 'Sideways']),
    meaningOf(pick(ATTENO, 1)[0], ATTENO, 'g:atteno'), meaningOf(pick(HABAKARANAI, 1)[0], HABAKARANAI, 'g:tehabakaranai'), meaningOf(pick(SUMANAI, 1)[0], SUMANAI, 'g:dewasumanai'), meaningOf(pick(NANDAROU, 1)[0], NANDAROU, 'g:denakutenandarou'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Ms Tanaka', 'f', 's_kyaku_atteno'], ['Aya', 'f', 's_souzou_dani'], ['Dr Mori', 'f', 's_yasumu_sumanai'], ['Kenji', 'm', 's_undoubusoku_nandarou']]),
    practise(buildLine('s_sukoshi_naritomo', NARITOMO, 'g:naritomo')), buildLine('s_hihan_habakaranai', HABAKARANAI, 'g:tehabakaranai'), buildLine('s_ayamaru_sumanai', SUMANAI, 'g:dewasumanai'),
    sayIt({ id: 's_anata_atteno', cue: 'Thank your partner on your anniversary: I am who I am because of you.', scene: 'home', text: true, item: 'g:atteno' }),
    sayIt({ id: 's_kangaeru_dani', cue: 'Someone mentions Monday’s exam. Say you hate even thinking about it.', scene: 'talk', text: true, item: 'g:dani' }),
    sayIt({ id: 's_ichien_naritomo', cue: 'Explain your budget: you don’t want to waste even a single yen.', scene: 'talk', text: true, item: 'g:naritomo' }),
    sayIt({ id: 's_unmei_nandarou', cue: 'You met your old friend by chance in Paris. Say if this isn’t fate, what is?', scene: 'friends', text: true, item: 'g:denakutenandarou' }),
  ];
  const J = [...J210, ...J211, ...J212];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB73, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(ATTENO, 1)[0], ATTENO, 'g:atteno'), meaningOf(pick(NARITOMO, 1)[0], NARITOMO, 'g:naritomo'), buildLine(pick(HABAKARANAI, 1)[0], HABAKARANAI, 'g:tehabakaranai'), meaningOf(pick(DANI, 1)[0], DANI, 'g:dani'),
      buildLine(pick(SUMANAI, 1)[0], SUMANAI, 'g:dewasumanai'), meaningOf(pick(NANDAROU, 1)[0], NANDAROU, 'g:denakutenandarou'),
    ]),
    sayIt({ id: 's_joudan_sumanai', cue: 'Last one: a colleague laughs about a big mistake. Say it is no joking matter.', scene: 'office', text: true, item: 'g:dewasumanai' }),
  ];
}

const MAIGA = ['s_kau_maiga', 's_ame_maiga', 's_iku_maiga', 's_taberu_maiga'], NARINARI = ['s_katai_narinari', 's_denwa_narinari', 's_kouen_narinari', 's_sensei_narinari'];
const KAIMONAKU = ['s_sagashita_kaimonaku', 's_benkyou_kaimonaku', 's_kanbyou_kaimonaku', 's_hashitta_kaimonaku'], TAMESHI = ['s_nakusanai_tameshi', 's_jikan_tameshi', 's_yohou_tameshi', 's_kuji_tameshi'];
const KAREKARE = ['s_ooi_karekare', 's_osoi_karekare', 's_yoi_karekare', 's_toshi_karekare'], MADESHITE = ['s_yasunde_madeshite', 's_shakkin_madeshite', 's_tetsuya_madeshite', 's_uso_madeshite'];
const J213 = [...'柔軟硬'], J214 = [...'財札符'], J215 = [...'寿歳皆'], WB74 = ['futon', 'makura', 'otoshimono', 'kaisatsu', 'nagaiki', 'kinenshashin'];
function chapter300(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['futon'], ['juunan'], 'yougamaiga', MAIGA, [
    practise(choose({ tag: 'read', item: 'g:yougamaiga', cols: 1, prompt: 'EAT IT OR NOT, it’s up to you: たべようが＿、じゆうです', opts: [{ jp: 'たべまいが', ok: true }, { jp: 'たべなりが' }, { jp: 'たべかれ' }], ok: 'Correct. たべようが たべまいが.', no: 'Whether or not: ようが まいが.' })),
    choose({ tag: 'read', item: 'g:yougamaiga', cols: 1, prompt: 'ようが まいが uses…', opts: [{ jp: 'The same verb twice', ok: true }, { jp: 'Two different verbs' }], ok: 'Correct.', no: 'The same verb, yes and no.' })],
    sayIt({ id: 's_kau_maiga', cue: 'You are the shop assistant. Say whether they buy or not, trying it lying down is free.', scene: 'futonshop', text: true, item: 'g:yougamaiga' }));
  if (n === 1) return gStep(['makura'], ['futon'], 'narinari', NARINARI, [
    practise(choose({ tag: 'read', item: 'g:narinari', cols: 1, prompt: 'Talk to a teacher, a parent, SOMEONE: せんせい＿ おや なりに そうだんしなさい', opts: [{ jp: 'なり', ok: true }, { jp: 'かれ' }, { jp: 'まで' }], ok: 'Correct. せんせい なり おや なり.', no: 'Examples of choices: なり なり.' })),
    choose({ tag: 'read', item: 'g:narinari', cols: 1, prompt: 'なり なり is used for…', opts: [{ jp: 'Suggestions and requests', ok: true }, { jp: 'Things that already happened' }], ok: 'Correct.', no: 'Not for the past.' })],
    sayIt({ id: 's_katai_narinari', cue: 'Your partner can’t choose a pillow. Say hard or soft, just decide quickly.', scene: 'pillowtest', text: true, item: 'g:narinari' }));
  if (n === 2) return kanjiStep(J213, [...J210, ...J211, ...J212], [], [], base);
  return [
    practise(about('r_futon', 'read', 'Where did Mika and Kenji go?', 'A futon shop', ['A furniture fair', 'A hotel'])), about('r_futon', 'read', 'What did the assistant say was free?', 'Trying them lying down', ['Delivery', 'A pillow']),
    about('r_futon', 'hear', 'What did Kenji do?', 'He fell asleep on a pillow', ['He bought three', 'He left']),
    dialogue('At the futon shop.', [['Mika', 'f', 's_denwa_narinari'], ['Kenji', 'm', 's_taberu_maiga'], ['Mika', 'f', 's_kouen_narinari'], ['Kenji', 'm', 's_iku_maiga']]),
    ...shuffle<Card>([
      recallSound(pick(J213, 1)[0]), recallLetter(pick(J213, 1)[0]), writeKana(pick(J213, 1)[0], 'free'),
      spell('futon', 'audio'), spell('makura', 'pic'), spell('katai', 'audio'),
      buildLine(pick(MAIGA, 1)[0], MAIGA, 'g:yougamaiga'), meaningOf(pick(NARINARI, 1)[0], NARINARI, 'g:narinari'), buildLine(pick(NARINARI, 1)[0], NARINARI, 'g:narinari'),
    ]),
    sayIt({ id: 's_ame_maiga', cue: 'Last one: tell the team the plan. Rain or no rain, the match is on.', scene: 'friends', text: true, item: 'g:yougamaiga' }),
  ];
}
function chapter301(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['otoshimono'], ['makura'], 'tameshiganai', TAMESHI, [
    practise(choose({ tag: 'read', item: 'g:tameshiganai', cols: 1, prompt: 'He has NEVER ONCE come on time: かれが じかんどおりに きた＿', opts: [{ jp: 'ためしが ない', ok: true }, { jp: 'かいも なく' }, { jp: 'まで して' }], ok: 'Correct. きた ためしが ない.', no: 'Never once: ためしが ない.' })),
    choose({ tag: 'read', item: 'g:tameshiganai', cols: 1, prompt: 'ためしが ない is usually…', opts: [{ jp: 'A complaint about a habit', ok: true }, { jp: 'Praise' }], ok: 'Correct.', no: 'It complains.' })],
    sayIt({ id: 's_nakusanai_tameshi', cue: 'Complain about your partner: Kenji has never once gone without losing his wallet.', scene: 'lostwallet', text: true, item: 'g:tameshiganai' }));
  if (n === 1) return gStep(['kaisatsu'], ['otoshimono'], 'kaimonaku', KAIMONAKU, [
    practise(choose({ tag: 'read', item: 'g:kaimonaku', cols: 1, prompt: 'For all my RUNNING, the train had left: はしった＿、でんしゃは でて しまった', opts: [{ jp: 'かいも なく', ok: true }, { jp: 'ためしが ない' }, { jp: 'なり' }], ok: 'Correct. はしった かいも なく.', no: 'Wasted effort: かいも なく.' })),
    choose({ tag: 'read', item: 'g:kaimonaku', cols: 1, prompt: 'The happy version of かいも なく is…', opts: [{ jp: 'かいが あって', ok: true }, { jp: 'かいも ない' }], ok: 'Correct.', no: 'かいが あって means it paid off.' })],
    sayIt({ id: 's_sagashita_kaimonaku', cue: 'At the ticket gate, say that for all your searching, the wallet wasn’t found.', scene: 'ticketgate', text: true, item: 'g:kaimonaku' }));
  if (n === 2) return kanjiStep(J214, [...J211, ...J212, ...J213], [], [], base);
  return [
    practise(about('r_otoshimono', 'read', 'What did Kenji lose?', 'His wallet', ['His phone', 'His umbrella'])), about('r_otoshimono', 'read', 'Did searching the station help?', 'No', ['Yes, at once', 'He didn’t search']),
    about('r_otoshimono', 'hear', 'Where was it the next day?', 'Lost property by the ticket gates', ['In his bag', 'At home']),
    dialogue('At the station.', [['Mika', 'f', 's_jikan_tameshi'], ['Kenji', 'm', 's_hashitta_kaimonaku'], ['Mika', 'f', 's_yohou_tameshi'], ['Kenji', 'm', 's_benkyou_kaimonaku']]),
    ...shuffle<Card>([
      recallSound(pick(J214, 1)[0]), recallLetter(pick(J214, 1)[0]), writeKana(pick(J214, 1)[0], 'free'),
      spell('otoshimono', 'audio'), spell('kaisatsu', 'pic'), spell('osatsu', 'audio'),
      buildLine(pick(TAMESHI, 1)[0], TAMESHI, 'g:tameshiganai'), meaningOf(pick(KAIMONAKU, 1)[0], KAIMONAKU, 'g:kaimonaku'), buildLine(pick(KAIMONAKU, 1)[0], KAIMONAKU, 'g:kaimonaku'),
    ]),
    sayIt({ id: 's_kuji_tameshi', cue: 'Last one: a friend buys lottery tickets. Say you have never once won.', scene: 'friends', text: true, item: 'g:tameshiganai' }),
  ];
}
function chapter302(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['nagaiki'], ['kaisatsu'], 'madeshite', MADESHITE, [
    practise(choose({ tag: 'read', item: 'g:madeshite', cols: 1, prompt: 'He even TOOK OUT A LOAN to buy a car: しゃっきん＿ くるまを かった', opts: [{ jp: 'まで して', ok: true }, { jp: 'かいも なく' }, { jp: 'なり' }], ok: 'Correct. しゃっきん まで して.', no: 'Going as far as: まで して.' })),
    choose({ tag: 'read', item: 'g:madeshite', cols: 1, prompt: 'まで して can…', opts: [{ jp: 'Praise effort or criticise going too far', ok: true }, { jp: 'Only praise' }], ok: 'Correct.', no: 'Both are possible.' })],
    sayIt({ id: 's_yasunde_madeshite', cue: 'Tell your grandma about your cousin: he even took time off work to come and celebrate.', scene: 'birthdayparty', text: true, item: 'g:madeshite' }));
  if (n === 1) return gStep(['kinenshashin'], ['nagaiki'], 'karekare', KAREKARE, [
    practise(choose({ tag: 'read', item: 'g:karekare', cols: 1, prompt: 'Everyone has worries, MORE OR LESS: おおかれ＿、だれにでも なやみは ある', opts: [{ jp: 'すくなかれ', ok: true }, { jp: 'おそかれ' }, { jp: 'よかれ' }], ok: 'Correct. おおかれ すくなかれ.', no: 'More or less: おおかれ すくなかれ.' })),
    choose({ tag: 'read', item: 'g:karekare', cols: 1, prompt: 'おそかれ はやかれ means…', opts: [{ jp: 'Sooner or later', ok: true }, { jp: 'More or less' }], ok: 'Correct.', no: 'Sooner or later.' })],
    sayIt({ id: 's_toshi_karekare', cue: 'Looking at the group photo, say sooner or later, everyone grows old.', scene: 'groupphoto', text: true, item: 'g:karekare' }));
  if (n === 2) return kanjiStep(J215, [...J212, ...J213, ...J214], [], [], base);
  return [
    practise(about('r_beiju', 'read', 'How old did Fumi turn?', 'Eighty-eight', ['Seventy', 'Ninety'])), about('r_beiju', 'read', 'What did Ryō do to come?', 'Took time off work', ['Flew from abroad', 'Skipped school']),
    about('r_beiju', 'hear', 'What is Fumi’s secret to a long life?', 'Laughing a lot', ['Eating fish', 'Early nights']),
    dialogue('At the party.', [['Fumi', 'f', 's_toshi_karekare'], ['Ryō', 'm', 's_tetsuya_madeshite'], ['Fumi', 'f', 's_ooi_karekare'], ['Mika', 'f', 's_yoi_karekare']]),
    ...shuffle<Card>([
      recallSound(pick(J215, 1)[0]), recallLetter(pick(J215, 1)[0]), writeKana(pick(J215, 1)[0], 'free'),
      spell('nagaiki', 'audio'), spell('kinenshashin', 'pic'), spell('minasan', 'audio'),
      buildLine(pick(MADESHITE, 1)[0], MADESHITE, 'g:madeshite'), meaningOf(pick(KAREKARE, 1)[0], KAREKARE, 'g:karekare'), buildLine(pick(KAREKARE, 1)[0], KAREKARE, 'g:karekare'),
    ]),
    sayIt({ id: 's_osoi_karekare', cue: 'Last one: a friend is hiding a secret. Say sooner or later, it will come out.', scene: 'friends', text: true, item: 'g:karekare' }),
  ];
}
function chapter303(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_futon', 'read', 'What were they shopping for?', 'A futon', ['A sofa', 'A desk'])), q('r_futon', 'read', 'Who fell asleep?', 'Kenji', ['Mika', 'The assistant']),
    practise(q('r_otoshimono', 'read', 'Was it the first time Kenji lost his wallet?', 'No, he lost it again', ['Yes', 'It was Mika’s'])), q('r_otoshimono', 'read', 'When was it found?', 'The next day', ['A year later', 'Never']),
    practise(q('r_beiju', 'read', 'Whose birthday was it?', 'Fumi’s', ['Yōko’s', 'Lin’s'])), q('r_beiju', 'read', 'What did everyone take?', 'A photo together', ['A taxi', 'A nap']),
  ];
  if (n === 1) return [
    practise(q('r_futon', 'hear', 'What was free?', 'Trying them lying down', ['The pillows', 'Delivery'])), q('r_otoshimono', 'hear', 'Where did Kenji search?', 'The whole station', ['His office', 'The park']),
    practise(q('r_beiju', 'hear', 'Who took time off work?', 'Ryō', ['Kenji', 'Mika'])), q('r_beiju', 'hear', 'What did Fumi say keeps you young?', 'Laughing a lot', ['Walking', 'Sleeping']),
    meaningOf(pick(MAIGA, 1)[0], MAIGA, 'g:yougamaiga'), meaningOf(pick(KAIMONAKU, 1)[0], KAIMONAKU, 'g:kaimonaku'), meaningOf(pick(KAREKARE, 1)[0], KAREKARE, 'g:karekare'), meaningOf(pick(MADESHITE, 1)[0], MADESHITE, 'g:madeshite'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_katai_narinari'], ['Kenji', 'm', 's_sagashita_kaimonaku'], ['Fumi', 'f', 's_osoi_karekare'], ['Ryō', 'm', 's_yasunde_madeshite']]),
    practise(buildLine('s_iku_maiga', MAIGA, 'g:yougamaiga')), buildLine('s_jikan_tameshi', TAMESHI, 'g:tameshiganai'), buildLine('s_shakkin_madeshite', MADESHITE, 'g:madeshite'),
    sayIt({ id: 's_sensei_narinari', cue: 'A younger colleague is worried. Tell them to talk to a teacher, a parent, someone.', scene: 'talk', text: true, item: 'g:narinari' }),
    sayIt({ id: 's_kanbyou_kaimonaku', cue: 'Tell a friend sad news: despite all the care, the cat died.', scene: 'home', text: true, item: 'g:kaimonaku' }),
    sayIt({ id: 's_uso_madeshite', cue: 'A colleague suggests calling in sick. Say you don’t want a day off badly enough to lie.', scene: 'office', text: true, item: 'g:madeshite' }),
    sayIt({ id: 's_yoi_karekare', cue: 'Describe a blunt friend: for better or worse, she is honest.', scene: 'friends', text: true, item: 'g:karekare' }),
  ];
  const J = [...J213, ...J214, ...J215];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB74, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(MAIGA, 1)[0], MAIGA, 'g:yougamaiga'), meaningOf(pick(NARINARI, 1)[0], NARINARI, 'g:narinari'), buildLine(pick(KAIMONAKU, 1)[0], KAIMONAKU, 'g:kaimonaku'), meaningOf(pick(TAMESHI, 1)[0], TAMESHI, 'g:tameshiganai'),
      buildLine(pick(KAREKARE, 1)[0], KAREKARE, 'g:karekare'), meaningOf(pick(MADESHITE, 1)[0], MADESHITE, 'g:madeshite'),
    ]),
    sayIt({ id: 's_yohou_tameshi', cue: 'Last one: it’s raining again despite the sunny forecast. Say this forecast has never once been right.', scene: 'talk', text: true, item: 'g:tameshiganai' }),
  ];
}

const BURU = ['s_otona_buru', 's_erai_buru', 's_gakusha_buru', 's_jouhin_buru'], JIMITA = ['s_kodomo_jimita', 's_joudan_jimita', 's_kyouki_jimita', 's_sekkyou_jimita'];
const GOTOKU = ['s_kage_gotoku', 's_yume_gotoku', 's_yama_gotoku', 's_itsumo_gotoku'], GAMASHII = ['s_oshitsuke_gamashii', 's_iiwake_gamashii', 's_onkise_gamashii', 's_sashide_gamashii'];
const GURUMI = ['s_machi_gurumi', 's_kazoku_gurumi', 's_kaisha_gurumi', 's_mi_gurumi'], NOMINARAZU = ['s_kodomo_nominarazu', 's_nihon_nominarazu', 's_gakusei_nominarazu', 's_okane_nominarazu'];
const J216 = [...'絵描鉛'], J217 = [...'似姿影'], J218 = [...'緑訓刻'], WB75 = ['sukecchi', 'enogu', 'shiruetto', 'nigaoe', 'sairen', 'shoukaki'];
function chapter304(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sukecchi'], ['kinenshashin'], 'buru', BURU, [
    practise(choose({ tag: 'read', item: 'g:buru', cols: 1, prompt: 'He uses hard words, ACTING LIKE a scholar: がくしゃ＿ むずかしい ことばを つかう', opts: [{ jp: 'ぶって', ok: true }, { jp: 'じみて' }, { jp: 'ぐるみで' }], ok: 'Correct. がくしゃぶって.', no: 'Putting on airs: ぶる.' })),
    choose({ tag: 'read', item: 'g:buru', cols: 1, prompt: 'ぶる sounds…', opts: [{ jp: 'Critical', ok: true }, { jp: 'Admiring' }], ok: 'Correct.', no: 'It criticises.' })],
    sayIt({ id: 's_otona_buru', cue: 'Tell a friend about your little brother: he drank coffee, acting all grown-up.', scene: 'artclass', text: true, item: 'g:buru' }));
  if (n === 1) return gStep(['enogu'], ['sukecchi'], 'jimiru', JIMITA, [
    practise(choose({ tag: 'read', item: 'g:jimiru', cols: 1, prompt: 'I don’t want to sound PREACHY: せっきょう＿ ことは いいたく ない', opts: [{ jp: 'じみた', ok: true }, { jp: 'ぶった' }, { jp: 'がましい' }], ok: 'Correct. せっきょうじみた.', no: 'Smacking of: じみた.' })),
    choose({ tag: 'read', item: 'g:jimiru', cols: 1, prompt: 'じみる is usually…', opts: [{ jp: 'Negative', ok: true }, { jp: 'Positive' }], ok: 'Correct.', no: 'It is usually negative.' })],
    sayIt({ id: 's_kodomo_jimita', cue: 'Your partner sulks after losing to a child. Tell them not to say such childish things.', scene: 'artcontest', text: true, item: 'g:jimiru' }));
  if (n === 2) return kanjiStep(J216, [...J213, ...J214, ...J215], [], [], base);
  return [
    practise(about('r_ezu', 'read', 'Who taught whom to draw?', 'Yuta taught Kenji', ['Kenji taught Yuta', 'Mika taught Yuta'])), about('r_ezu', 'read', 'How did Kenji react to losing?', 'He said Yuta’s picture wasn’t fair', ['He laughed', 'He cried']),
    about('r_ezu', 'hear', 'What did Mika say?', 'Don’t be childish', ['Well done', 'Try again']),
    dialogue('At the art club.', [['Yuta', 'm', 's_gakusha_buru'], ['Mika', 'f', 's_sekkyou_jimita'], ['Kenji', 'm', 's_joudan_jimita'], ['Mika', 'f', 's_erai_buru']]),
    ...shuffle<Card>([
      recallSound(pick(J216, 1)[0]), recallLetter(pick(J216, 1)[0]), writeKana(pick(J216, 1)[0], 'free'),
      spell('sukecchi', 'audio'), spell('enogu', 'pic'), spell('e', 'audio'),
      buildLine(pick(BURU, 1)[0], BURU, 'g:buru'), meaningOf(pick(JIMITA, 1)[0], JIMITA, 'g:jimiru'), buildLine(pick(JIMITA, 1)[0], JIMITA, 'g:jimiru'),
    ]),
    sayIt({ id: 's_kyouki_jimita', cue: 'Last one: it is forty degrees outside. Say the heat is almost insane.', scene: 'friends', text: true, item: 'g:jimiru' }),
  ];
}
function chapter305(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['shiruetto'], ['enogu'], 'gotoshi', GOTOKU, [
    practise(choose({ tag: 'read', item: 'g:gotoshi', cols: 1, prompt: 'Time passed LIKE a dream: ときは ゆめの＿ すぎた', opts: [{ jp: 'ごとく', ok: true }, { jp: 'がましく' }, { jp: 'ぐるみ' }], ok: 'Correct. ゆめの ごとく.', no: 'Like: の ごとく.' })),
    choose({ tag: 'read', item: 'g:gotoshi', cols: 1, prompt: 'の ごとく is a written way to say…', opts: [{ jp: 'のように', ok: true }, { jp: 'のために' }], ok: 'Correct.', no: 'It means のように.' })],
    sayIt({ id: 's_itsumo_gotoku', cue: 'Complain about a colleague: he came late, as always.', scene: 'eveningshadows', text: true, item: 'g:gotoshi' }));
  if (n === 1) return gStep(['nigaoe'], ['shiruetto'], 'gamashii', GAMASHII, [
    practise(choose({ tag: 'read', item: 'g:gamashii', cols: 1, prompt: 'Stop making EXCUSES: いいわけ＿ ことを いわないで', opts: [{ jp: 'がましい', ok: true }, { jp: 'じみた' }, { jp: 'のみならず' }], ok: 'Correct. いいわけがましい.', no: 'Annoyingly like: がましい.' })),
    choose({ tag: 'read', item: 'g:gamashii', cols: 1, prompt: 'さしでがましい ようですが is used to…', opts: [{ jp: 'Politely offer an opinion', ok: true }, { jp: 'Complain loudly' }], ok: 'Correct.', no: 'It softens advice.' })],
    sayIt({ id: 's_oshitsuke_gamashii', cue: 'Your partner keeps correcting your photos. Say you don’t need pushy advice.', scene: 'photoadvice', text: true, item: 'g:gamashii' }));
  if (n === 2) return kanjiStep(J217, [...J214, ...J215, ...J216], [], [], base);
  return [
    practise(about('r_kage', 'read', 'What does Kenji like to photograph?', 'Evening shadows', ['Birds', 'Food'])), about('r_kage', 'read', 'What did Mika call his advice?', 'Pushy', ['Helpful', 'Funny']),
    about('r_kage', 'hear', 'How were the photos?', 'Beautiful', ['Blurry', 'Too dark']),
    dialogue('At sunset.', [['Kenji', 'm', 's_yume_gotoku'], ['Mika', 'f', 's_iiwake_gamashii'], ['Kenji', 'm', 's_kage_gotoku'], ['Mika', 'f', 's_sashide_gamashii']]),
    ...shuffle<Card>([
      recallSound(pick(J217, 1)[0]), recallLetter(pick(J217, 1)[0]), writeKana(pick(J217, 1)[0], 'free'),
      spell('shiruetto', 'audio'), spell('nigaoe', 'pic'), spell('kage', 'audio'),
      buildLine(pick(GOTOKU, 1)[0], GOTOKU, 'g:gotoshi'), meaningOf(pick(GAMASHII, 1)[0], GAMASHII, 'g:gamashii'), buildLine(pick(GAMASHII, 1)[0], GAMASHII, 'g:gamashii'),
    ]),
    sayIt({ id: 's_yama_gotoku', cue: 'Last one: a friend invites you out. Say there is a mountain of work.', scene: 'office', text: true, item: 'g:gotoshi' }),
  ];
}
function chapter306(n: number, base: string[]): Card[] {
  if (n === 0) return gStep(['sairen'], ['nigaoe'], 'gurumi', GURUMI, [
    practise(choose({ tag: 'read', item: 'g:gurumi', cols: 1, prompt: 'Our WHOLE FAMILIES are friends: かぞく＿の つきあいです', opts: [{ jp: 'ぐるみ', ok: true }, { jp: 'のみならず' }, { jp: 'ごとく' }], ok: 'Correct. かぞくぐるみ.', no: 'The whole …: ぐるみ.' })),
    choose({ tag: 'read', item: 'g:gurumi', cols: 1, prompt: 'かいしゃぐるみの ふせい means…', opts: [{ jp: 'Fraud by the whole company', ok: true }, { jp: 'A company party' }], ok: 'Correct.', no: 'The whole company was involved.' })],
    sayIt({ id: 's_machi_gurumi', cue: 'Tell a friend about Saturday: the whole town took part in the drill.', scene: 'drillsiren', text: true, item: 'g:gurumi' }));
  if (n === 1) return gStep(['shoukaki'], ['sairen'], 'nominarazu', NOMINARAZU, [
    practise(choose({ tag: 'read', item: 'g:nominarazu', cols: 1, prompt: 'Popular NOT ONLY in Japan but worldwide: にほん＿、せかいで にんきだ', opts: [{ jp: 'のみならず', ok: true }, { jp: 'ぐるみ' }, { jp: 'ぶって' }], ok: 'Correct. にほん のみならず.', no: 'Not only: のみならず.' })),
    choose({ tag: 'read', item: 'g:nominarazu', cols: 1, prompt: 'のみならず is a formal…', opts: [{ jp: 'ばかりでなく', ok: true }, { jp: 'だけで' }], ok: 'Correct.', no: 'It means ばかりでなく.' })],
    sayIt({ id: 's_kodomo_nominarazu', cue: 'Report on the drill: not only children but elderly people took part.', scene: 'fireextinguisher', text: true, item: 'g:nominarazu' }));
  if (n === 2) return kanjiStep(J218, [...J215, ...J216, ...J217], [], [], base);
  return [
    practise(about('r_kunren', 'read', 'What kind of drill was it?', 'A town-wide disaster drill', ['A school fire drill', 'A swimming test'])), about('r_kunren', 'read', 'Who took part?', 'Children and elderly people', ['Only children', 'Only Mr Sato']),
    about('r_kunren', 'hear', 'What did Mr Sato do on time?', 'Sounded the siren', ['Served tea', 'Gave a speech']),
    dialogue('In the park.', [['Mr Sato', 'm', 's_nihon_nominarazu'], ['Mika', 'f', 's_kazoku_gurumi'], ['Mr Sato', 'm', 's_gakusei_nominarazu'], ['Kenji', 'm', 's_kaisha_gurumi']]),
    ...shuffle<Card>([
      recallSound(pick(J218, 1)[0]), recallLetter(pick(J218, 1)[0]), writeKana(pick(J218, 1)[0], 'free'),
      spell('sairen', 'audio'), spell('shoukaki', 'pic'), spell('kunren', 'audio'),
      buildLine(pick(GURUMI, 1)[0], GURUMI, 'g:gurumi'), meaningOf(pick(NOMINARAZU, 1)[0], NOMINARAZU, 'g:nominarazu'), buildLine(pick(NOMINARAZU, 1)[0], NOMINARAZU, 'g:nominarazu'),
    ]),
    sayIt({ id: 's_okane_nominarazu', cue: 'Last one: a friend wants to renovate. Say it takes not only money but time.', scene: 'home', text: true, item: 'g:nominarazu' }),
  ];
}
function chapter307(n: number): Card[] {
  const q = about;
  if (n === 0) return [
    practise(q('r_ezu', 'read', 'Who acted grown-up?', 'Yuta', ['Kenji', 'Mika'])), q('r_ezu', 'read', 'Who lost the contest?', 'Kenji', ['Yuta', 'Mika']),
    practise(q('r_kage', 'read', 'When does Kenji like to take photos?', 'In the evening', ['At dawn', 'At night'])), q('r_kage', 'read', 'Who gave long advice?', 'Kenji', ['Mika', 'Yuta']),
    practise(q('r_kunren', 'read', 'Who ran the drill?', 'Mr Sato', ['Dr Mori', 'Mr Ishida'])), q('r_kunren', 'read', 'Was the siren on time?', 'Yes, exactly', ['No, late', 'There was no siren']),
  ];
  if (n === 1) return [
    practise(q('r_ezu', 'hear', 'What did Kenji say about Yuta’s picture?', 'It wasn’t fair', ['It was boring', 'It was huge'])), q('r_kage', 'hear', 'Were the photos good in the end?', 'Yes, beautiful', ['No', 'They were lost']),
    practise(q('r_kunren', 'hear', 'How much of the town took part?', 'The whole town', ['Only one street', 'Nobody'])), q('r_kunren', 'hear', 'Who took part besides children?', 'Elderly people', ['Dogs', 'Tourists']),
    meaningOf(pick(BURU, 1)[0], BURU, 'g:buru'), meaningOf(pick(GOTOKU, 1)[0], GOTOKU, 'g:gotoshi'), meaningOf(pick(GURUMI, 1)[0], GURUMI, 'g:gurumi'), meaningOf(pick(NOMINARAZU, 1)[0], NOMINARAZU, 'g:nominarazu'),
  ];
  if (n === 2) return [
    dialogue('Catching up.', [['Mika', 'f', 's_kodomo_jimita'], ['Kenji', 'm', 's_itsumo_gotoku'], ['Mr Sato', 'm', 's_machi_gurumi'], ['Mika', 'f', 's_oshitsuke_gamashii']]),
    practise(buildLine('s_jouhin_buru', BURU, 'g:buru')), buildLine('s_onkise_gamashii', GAMASHII, 'g:gamashii'), buildLine('s_okane_nominarazu', NOMINARAZU, 'g:nominarazu'),
    sayIt({ id: 's_joudan_jimita', cue: 'A rumour sounds unbelievable. Say it sounds almost like a joke.', scene: 'talk', text: true, item: 'g:jimiru' }),
    sayIt({ id: 's_kage_gotoku', cue: 'Describe your dog: it follows you like a shadow.', scene: 'home', text: true, item: 'g:gotoshi' }),
    sayIt({ id: 's_kazoku_gurumi', cue: 'Explain your neighbours: your whole families are friends.', scene: 'friends', text: true, item: 'g:gurumi' }),
    sayIt({ id: 's_erai_buru', cue: 'Complain about a new manager: you hate that self-important attitude.', scene: 'office', text: true, item: 'g:buru' }),
  ];
  const J = [...J216, ...J217, ...J218];
  return [
    ...shuffle<Card>([
      recallSound(pick(J, 1)[0]), recallSound(pick(J, 1)[0]), recallLetter(pick(J, 1)[0]), writeKana(pick(J, 1)[0], 'free'), writeKana(pick(J, 1)[0], 'free'),
      ...pick(WB75, 4).map((id, i) => spell(id, i % 2 ? 'audio' : 'pic')),
      buildLine(pick(BURU, 1)[0], BURU, 'g:buru'), meaningOf(pick(JIMITA, 1)[0], JIMITA, 'g:jimiru'), buildLine(pick(GOTOKU, 1)[0], GOTOKU, 'g:gotoshi'), meaningOf(pick(GAMASHII, 1)[0], GAMASHII, 'g:gamashii'),
      buildLine(pick(GURUMI, 1)[0], GURUMI, 'g:gurumi'), meaningOf(pick(NOMINARAZU, 1)[0], NOMINARAZU, 'g:nominarazu'),
    ]),
    sayIt({ id: 's_sashide_gamashii', cue: 'Last one: in a meeting, politely say it may be presumptuous, but may you say something?', scene: 'office', text: true, item: 'g:gamashii' }),
  ];
}
