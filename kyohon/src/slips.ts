/** Known slips: mistakes English speakers often make, spotted by plain matching in what was said or typed. Anything else is left
 * alone, because a wrong correction does more harm than none. Every rule is tested against all the course's own sentences
 * (tests/slips.test.ts): a rule that fires on correct Japanese does not get in. */
import { kanaOf } from './answer';

export interface Slip { /** Matched against one sentence in plain hiragana, without spaces. */ re: RegExp; tip: string; /** A wrong sentence and its correction. */ no: string; yes: string }

const PAST = '(?:きのう(?!え[にのではが])|おととい|ゆうべ|せんしゅう|せんげつ|きょねん)', FUTURE = '(?:あした|あさって|らいしゅう|らいげつ|らいねん)';
const PLACE = '(?:とうきょう|おおさか|きょうと|(?<!だ|え)にほん|がっこう|だいがく|かいしゃ|こうえん|としょかん|えいがかん|びょういん|れすとらん|かふぇ|きっさてん|こんびに|でぱーと)';
const RIDE = '(?:でんしゃ|ちかてつ|ばす|たくしー|じてんしゃ|ひこうき|しんかんせん)';
const ADJ = '(?:たのし|おいし|おもしろ|さむ|あつ|いそがし|むずかし|やさし|うれし|かなし|たか|やす|おおき|ちいさ|あたらし|ふる|ひろ|せま|とお|ちか|こわ|つまらな)';
const NA = '(?:きれい|しずか|ひま|ゆうめい|げんき|べんり|にぎやか|すき|きらい|じょうず|へた|たいへん|しんせつ|かんたん)';
const DO = 'ま(?:す|した|せん|しょう)';

export const SLIPS: Slip[] = [
  { re: new RegExp(`(?:えいが|てれび|どらま|ばんぐみ)[にが]み${DO}`), tip: 'The thing you watch takes を.', no: 'えいがに みました', yes: 'えいがを みました' },
  { re: new RegExp(`(?:ごはん|すし|らーめん|けーき|ぱん|にく|やさい|くだもの|おかし)[にが]たべ${DO}`), tip: 'The food you eat takes を.', no: 'すしが たべました', yes: 'すしを たべました' },
  { re: new RegExp(`(?:こーひー|こうちゃ|おちゃ|みず|びーる|じゅーす|おさけ|くすり)[にが]のみ${DO}`), tip: 'The thing you drink takes を. Medicine too.', no: 'コーヒーが のみます', yes: 'コーヒーを のみます' },
  { re: new RegExp(`(?:ほん|ざっし|しんぶん|てがみ|まんが|しょうせつ)[にが]よみ${DO}`), tip: 'The thing you read takes を.', no: 'ほんが よみました', yes: 'ほんを よみました' },
  { re: new RegExp(`(?:おんがく|らじお|うた|きょく)[にが]きき${DO}`), tip: 'The thing you listen to takes を.', no: 'おんがくに ききます', yes: 'おんがくを ききます' },
  { re: new RegExp(`${PLACE}[をで](?:いき|かえり)${DO}`), tip: 'The place you go to takes に.', no: 'がっこうを いきました', yes: 'がっこうに いきました' },
  { re: new RegExp(`${PLACE}[にを](?:べんきょうし|はたらき|たべ|のみ|あそび|かい|よみ|りょうりし)${DO}`), tip: 'The place where you do something takes で.', no: 'がっこうに べんきょうします', yes: 'がっこうで べんきょうします' },
  { re: new RegExp(`${PLACE}[をで](?:すんで|すみ${DO})`), tip: 'The place you live in takes に.', no: 'とうきょうで すんで います', yes: 'とうきょうに すんで います' },
  { re: new RegExp(`${RIDE}をのり`), tip: 'With のります (to ride), the train or bus takes に.', no: 'でんしゃを のりました', yes: 'でんしゃに のりました' },
  { re: new RegExp(`${RIDE}[をに]いき${DO}`), tip: 'How you travel takes で.', no: 'バスに いきました', yes: 'バスで いきました' },
  { re: new RegExp(`(?:さん|ともだち|かぞく|せんせい|ひと|りょうしん)をあい(?:${DO}|たい)`), tip: 'With あいます (to meet), the person takes に.', no: 'ともだちを あいました', yes: 'ともだちに あいました' },
  { re: /を(?:だい)?(?:すき|きらい|じょうず|へた|にがて)です$/, tip: 'What you like, or are good at, takes が.', no: 'すしを すきです', yes: 'すしが すきです' },
  { re: /をほしいです$/, tip: 'With ほしい (to want something), the thing takes が.', no: 'くるまを ほしいです', yes: 'くるまが ほしいです' },
  { re: new RegExp(`(?:にほんご|えいご|かんじ|いみ|ぴあの|すぽーつ|りょうり|てにす)を(?:わかり|でき)${DO}`), tip: 'With わかります and できます, use が.', no: 'にほんごを わかります', yes: 'にほんごが わかります' },
  { re: /(?:たべる|よむ|みる|きく|つくる|およぐ|うたう|はなす|かく|する|いく|はしる|おどる)[がを](?:だい)?(?:すき|きらい|じょうず|へた|にがて)/, tip: 'To say you like doing something, add の or こと after the verb.', no: 'よむが すきです', yes: 'よむのが すきです' },
  { re: new RegExp(`^${PAST}は?(?:とても|すごく|ちょっと|すこし)?${ADJ}いです$`), tip: 'That time is over, so い becomes かった.', no: 'きのうは さむいです', yes: 'きのうは さむかったです' },
  { re: new RegExp(`^${PAST}は?(?!の|より|から|まで)[^ただ]*(?<![てで]い)ます$`), tip: 'That time is over, so ます becomes ました.', no: 'きのう えいがを みます', yes: 'きのう えいがを みました' },
  { re: new RegExp(`^${FUTURE}は?(?!の|から|まで|も|.*よう)[^とのがた]*ました$`), tip: 'That time has not come yet, so use ます.', no: 'あした いきました', yes: 'あした いきます' },
  { re: new RegExp(`${ADJ}いでした`), tip: 'Words ending in い change themselves: い becomes かった, then です.', no: 'たのしいでした', yes: 'たのしかったです' },
  { re: new RegExp(`${NA}(?:い)?かったです`), tip: 'This word does not change. The past is でした.', no: 'きれいかったです', yes: 'きれいでした' },
  { re: /(?:やすみ|あめ|ゆき|がくせい|せんせい|こども|かいしゃいん)かったです/, tip: 'After a noun, the past is でした.', no: 'あめかったです', yes: 'あめでした' },
  { re: /いいかったです|いいでした/, tip: 'いい is irregular: the past is よかった.', no: 'いいでした', yes: 'よかったです' },
  { re: new RegExp(`${ADJ}い(?:じゃ|では)(?:ないです|ありません)$`), tip: 'To say “not”, い becomes くない.', no: 'たかいじゃないです', yes: 'たかくないです' },
  { re: /(?:きれい|ゆうめい|きらい|しずか|べんり|ひま|げんき)くな(?:い|かった)/, tip: 'This word does not change. “Not” is じゃない.', no: 'きれいくないです', yes: 'きれいじゃないです' },
  { re: new RegExp(`${ADJ}いだ(?:と|から|けど|った)`), tip: 'No だ after a word ending in い.', no: 'おいしいだと おもいます', yes: 'おいしいと おもいます' },
  { re: new RegExp(`${ADJ}いな(?:ひと|まち|ところ|へや|みせ|いえ|ほん|くるま|えいが|りょうり)`), tip: 'A word ending in い goes straight before the noun, without な.', no: 'おもしろいな ひと', yes: 'おもしろい ひと' },
  { re: /(?:きれい|しずか|ゆうめい|にぎやか|しんせつ|べんり|げんき|たいせつ)(?:ひと|まち|ところ|へや|みせ|いえ|ばしょ|こうえん)/, tip: 'This kind of word needs な before a noun.', no: 'しずか まちです', yes: 'しずかな まちです' },
  { re: /(?:(?<!くりす)ます|ました|ません)です/, tip: 'ます is already polite, so leave out です.', no: 'いきますです', yes: 'いきます' },
  { re: /(?:(?<!は)いく|たべる|のむ|みる|よむ|する|くる|あそぶ|ねる)です$/, tip: 'After a verb, use ます instead of です.', no: 'まいにち たべるです', yes: 'まいにち たべます' },
  { re: /[うくぐすつぬぶむる]ません/, tip: 'Before ません the verb ends in an い sound (いく, いきません) or drops る (たべる, たべません).', no: 'いくません', yes: 'いきません' },
  { re: /ますたい/, tip: 'たい takes the place of ます.', no: 'いきますたいです', yes: 'いきたいです' },
  { re: /ますください/, tip: 'Before ください, use the て form.', no: 'まちますください', yes: 'まって ください' },
  { re: /ないください/, tip: '“Please don’t” is ないで ください.', no: 'たべないください', yes: 'たべないで ください' },
  { re: /(?:ねこ|いぬ|ひと|ともだち|こども|きょうだい|いもうと|おとうと|あに|あね|せんせい)があり(?:ます|ません)/, tip: 'For people and animals, use います.', no: 'ねこが あります', yes: 'ねこが います' },
  { re: /(?:つくえ|ほん|くるま|いす|じてんしゃ|ぱそこん|れすとらん|みせ|えき|てーぶる)がい(?:ます|ません)$/, tip: 'For things and places, use あります.', no: 'ほんが います', yes: 'ほんが あります' },
  { re: /[をが]しります|をしってい(?:ません|ないです)/, tip: '“I know” is しって います, and “I don’t know” is しりません.', no: 'なまえを しって いません', yes: 'なまえを しりません' },
  { re: /^(?:わたしは|いま)[^ら]*にすみます$/, tip: 'Where you live now is すんで います.', no: 'わたしは とうきょうに すみます', yes: 'わたしは とうきょうに すんで います' },
  { re: new RegExp(`とても${ADJ}くないです$|とてもすきじゃないです$`), tip: 'For “not very”, use あまり instead of とても.', no: 'とても たかくないです', yes: 'あまり たかくないです' },
  { re: new RegExp(`あまり${ADJ}いです$|あまりすきです$`), tip: 'あまり means “not very”, so the ending is negative.', no: 'あまり さむいです', yes: 'あまり さむくないです' },
  { re: /^(?:きのう|きょう|まいにち|まいあさ|まいばん|まいしゅう|けさ)に(?!な|し|か|も|む|つ|く|ほん|っ|ゅ|いた)/, tip: 'Words like きのう and まいにち go without に.', no: 'きのうに いきました', yes: 'きのう いきました' },
  { re: /(?:^|は|が|で)(?:いちにん|ににん)(?:です|で|が|い)/, tip: 'One person is ひとり, two people are ふたり.', no: 'かぞくは ににんです', yes: 'かぞくは ふたりです' },
  { re: /(?:よんじ|きゅうじ)(?:に|です|から|まで|ごろ|はん)/, tip: 'Four o’clock is よじ, and nine o’clock is くじ.', no: 'よんじに おきます', yes: 'よじに おきます' },
  { re: /^わたし(?:は|のなまえは)(?!.*(?:おかあ|おとう|おくさん|おねえ|おにい|おじ|おば))[^をがでにの]{1,8}さんです$/, tip: 'さん is for other people. Leave it out after your own name.', no: 'わたしは スミスさんです', yes: 'わたしは スミスです' },
];

export interface Found { text: string; slip: Slip }
/** The slips in a text, sentence by sentence, each kind once. */
export function findSlips(text: string): Found[] {
  const out: Found[] = [];
  for (const raw of text.split(/[。．.！？!?\n]+/)) {
    const s = kanaOf(raw); if (!s) continue;
    for (const slip of SLIPS) if (!out.some((f) => f.slip === slip) && slip.re.test(s)) out.push({ text: raw.trim(), slip });
  }
  return out;
}
