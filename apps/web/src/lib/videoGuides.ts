/**
 * Original guide copy for the /videos/<topic-slug>/ hubs.
 *
 * One entry per curated section key. Every populated hub gets its own text,
 * written for that language and that topic (pronunciation or phrases) - the
 * shared parts below only add the video credits and the link back into the
 * app, so no guide is boilerplate copied from another topic.
 */
import type { CuratedSection } from './curatedVideos';
import { formatDuration, languageDisplayName, topicLabel } from './curatedVideos';

type Guide = {
  intro: string;
  practice: string;
  takeaways: [string, string, string];
};

const GUIDES: Record<string, Guide> = {
  'spanish:pronunciation': {
    intro:
      'Spanish spelling is refreshingly consistent: once you know what each letter sounds like, you can read almost any word aloud. The hard parts for English speakers are the five pure vowels (a, e, i, o, u never glide), the rolled r, and the jota in words like jamón.',
    practice:
      'Start by exaggerating each vowel on its own, then inside a word: casa, mesa, mira, moto, mula. The single r in pero taps once, while the double r in perro trills; the jota comes from the back of the throat, not from the English h. Keep your mouth relaxed and let the tongue do the work.',
    takeaways: [
      'Keep vowels short and pure, with no glide at the end as in English no or day.',
      'Practise perro/pero and caro/carro to hear the trilled versus tapped r.',
      'Read a station name aloud first, then listen to it on LinguaAudio.',
    ],
  },
  'spanish:phrases': {
    intro:
      'A handful of Spanish phrases covers most first conversations: hola, buenos días, por favor, gracias and adiós. The real skill is choosing between tú and usted, and remembering that greetings and adjectives change with gender and time of day.',
    practice:
      'Learn greetings as chunks, not word by word, and answer out loud as if someone had just spoken to you. Practise buenas tardes versus buenos días, and note that encantada is said by a woman while encantado is said by a man.',
    takeaways: [
      'Use usted with strangers, older people and formal settings; tú with friends.',
      'Answer "¿Cómo estás?" with "Bien, gracias, ¿y tú?" until it is automatic.',
      'Shadow one dialogue daily: listen, pause, repeat, then speak over the speaker.',
    ],
  },
  'french:pronunciation': {
    intro:
      'French sounds elegant partly because many final letters are silent and words flow together. The biggest beginner hurdles are nasal vowels, the rounded u in tu versus the oo in tout, and liaisons that make je ai sound like j\'ai.',
    practice:
      'Hum a nasal vowel with your mouth closed before trying bon or dans, and shape a tight u by saying "ee" and rounding your lips. Read short phrases slowly, marking silent endings in petit and grand. Liaison matters in vous avez and les amis, not before every word.',
    takeaways: [
      'Drop final consonants unless the next word begins with a vowel.',
      'Contrast tu/tout and rue/roue; the lips, not the tongue, do the work.',
      'Listen to a French station on LinguaAudio and copy one sentence at a time.',
    ],
  },
  'french:phrases': {
    intro:
      'Bonjour is the doorway to almost every French interaction, and a quiet bonjour when entering a shop is expected before anything else. Politeness formulas matter: s\'il vous plaît, merci, excusez-moi and au revoir.',
    practice:
      'Learn whole exchanges rather than isolated words: "Bonjour, je voudrais un café, s\'il vous plaît." "Très bien, merci." Practise tu versus vous, and remember that "Comment allez-vous ?" is formal while "Ça va ?" is friendly.',
    takeaways: [
      'Open every interaction with bonjour; skipping it can seem abrupt.',
      'Use vous with strangers and tu only when the other person offers it.',
      'Say merci and de rien out loud in pairs until the rhythm feels natural.',
    ],
  },
  'portuguese:phrases': {
    intro:
      'Portuguese greetings differ between Brazil and Portugal, so learn both versions early: olá and oi in Brazil, olá and bom dia everywhere. Obrigado changes to obrigada when the speaker is female, and the nasal vowels in não and bem appear in everyday phrases.',
    practice:
      'Start with a small conversation loop: "Oi, tudo bem?" "Tudo bem, obrigado. E você?" Then try the Portuguese variant: "Olá, como está?" "Estou bem, obrigado." Listen for the sh sound in Lisboa and the soft d in dia, which vary by region.',
    takeaways: [
      'Say obrigado if you are male and obrigada if you are female.',
      'Learn você in Brazil and o senhor/está in Portugal as respectful forms.',
      'Repeat "tudo bem" until the nasal vowel feels natural, then use it as a greeting.',
    ],
  },
  'italian:pronunciation': {
    intro:
      'Italian is close to phonetic: every vowel is pronounced and double consonants are held longer. The famous difficulties are gli in famiglia and gn in bagno, plus open versus closed e and o that can change meaning.',
    practice:
      'Tap out double consonants with your finger: palla versus pala, nonna versus nona. For gli, press the middle of the tongue to the roof of your mouth with lips relaxed; for gn, do the same but let air pass through the nose. Keep every vowel crisp, even at the end of long words.',
    takeaways: [
      'Hold double consonants twice as long; they change the meaning of a word.',
      'Practise gli/gn in a mirror, then inside whole words.',
      'Read station names aloud before listening; Italian rewards careful spelling.',
    ],
  },
  'italian:phrases': {
    intro:
      'Ciao works with friends, but buongiorno and buonasera are safer with strangers, shopkeepers and anyone older. Learn permesso for "excuse me" when passing, and prego as the all-purpose "you\'re welcome" or "go ahead".',
    practice:
      'Build a café script: "Buongiorno, un caffè per favore." "Subito." "Grazie mille!" "Prego, buona giornata!" Repeat it with different orders, then swap roles. Practise the difference between scusi (formal) and scusa (informal).',
    takeaways: [
      'Use buongiorno until early afternoon, then buonasera.',
      'Say permesso when entering a room or passing through a crowd.',
      'Answer "Come sta?" formally and "Come stai?" with "Bene, grazie."',
    ],
  },
  'german:pronunciation': {
    intro:
      'German spelling is regular once you learn a few letter combinations: z is "ts", v often sounds like "f", and w is the English v. The umlauts ü and ö, the two ch sounds in ich and Bach, and clean word endings are what make a speaker sound German.',
    practice:
      'For ü, say "ee" and round your lips; for ö, say "ay" and round them. Practise ich (soft, front) versus ach (raspy, back) with words like mich and Nacht. Final -en often shrinks to a schwa: haben sounds like "hah-bm" in fast speech.',
    takeaways: [
      'Round your lips for ü/ö while keeping the tongue in the ee/ay position.',
      'Match ch to the vowel: front ch after i/e, back ch after a/o/u.',
      'Say final consonants crisply: Rad and Rat should still sound distinct.',
    ],
  },
  'german:phrases': {
    intro:
      'Guten Tag is the safe greeting, Guten Morgen is for the morning and Guten Abend for the evening. Learn Sie and du early: Sie is the polite form with strangers, du is for friends, children and many online conversations.',
    practice:
      'Try a shop exchange: "Guten Tag, was kostet das?" "Das kostet drei Euro." "Danke schön!" "Bitte schön!" Then practise "Wie geht es Ihnen?" formally and "Wie geht\'s?" informally. German word order puts the verb second in statements and first in yes/no questions.',
    takeaways: [
      'Use Sie with strangers; du only when invited or among friends.',
      'Learn "Ich hätte gern…" for ordering politely in cafés and shops.',
      'Repeat "Entschuldigung" until the ch and g feel comfortable; you will use it often.',
    ],
  },
  'japanese:pronunciation': {
    intro:
      'Japanese is built from a small set of syllables, each taking roughly the same time, so rhythm matters more than stress. Long vowels, the small っ and pitch patterns can change meaning: obasan (aunt) versus obāsan (grandmother).',
    practice:
      'Clap mora by mora: ko-n-ni-chi-wa is five beats. Hold long vowels for two beats in kōhī, and pause deliberately on the small tsu in kippu. Pitch accent is regional, so imitate short recordings instead of reading isolated letters.',
    takeaways: [
      'Give every mora equal length; do not stress one syllable like English.',
      'Practise long/short vowel pairs: oji-san versus ojii-san.',
      'Shadow the first ten seconds of a lesson before watching the rest.',
    ],
  },
  'korean:pronunciation': {
    intro:
      'Hangul is learnable in a weekend, but its consonants come in three flavours: plain, tense and aspirated. Batchim (final consonants) also change sound when the next syllable begins with certain letters, which is why 한글 sounds smoother than its spelling suggests.',
    practice:
      'Compare 가/까/카 and 다/따/타 with a hand on your throat: tense consonants feel tight, aspirated ones push out a puff of air. Drill final sounds in 밥, 옷 and 집, then add particles to hear the shift: 밥이 sounds like "ba-bi".',
    takeaways: [
      'Feel the three-way contrast: plain, tense (tight) and aspirated (puff).',
      'Learn one batchim sound change at a time, then apply it to whole words.',
      'Read Hangul aloud daily; avoid relying on romanisation labels.',
    ],
  },
  'korean:phrases': {
    intro:
      'Korean politeness is built into verbs, so a phrase is not just vocabulary but a choice of level. 안녕하세요 works broadly, 감사합니다 is polite thanks, and -요 endings keep you safe in most situations.',
    practice:
      'Learn one request at a time: 물 주세요 (water, please), 이거 얼마예요? (how much is this?), 화장실 어디예요? (where is the toilet?). Say them with the gentle rising intonation Koreans use for questions, then practise answering with 네 or 아니요.',
    takeaways: [
      'Use polite -요 forms with strangers until someone invites you to speak informally.',
      'Say 네 for yes and also for "I understand", even when a question is negative.',
      'Practise "저는…" to introduce yourself, then swap in names and nationalities.',
    ],
  },
  'chinese:pronunciation': {
    intro:
      'Chinese (Mandarin) is a tone language: the same syllable with a different pitch contour can be a different word. Pinyin is the map, but you still need the four tones plus the neutral tone, and a few sounds that have no English equivalent.',
    practice:
      'Drill contrasts in pairs: mā (mother), má (hemp), mǎ (horse), mà (scold). Practise x/sh and j/zh with words like xià and shì, keeping your tongue forward for x and curled for sh. Record yourself and compare the pitch line with a native model.',
    takeaways: [
      'Learn each new word with its tone, never as a bare syllable.',
      'Practise tone pairs, not just single tones: māma and mǎshàng.',
      'Use short native audio clips to check your pitch instead of guessing.',
    ],
  },
  'chinese:phrases': {
    intro:
      'Chinese conversation rewards a few well-practised chunks: 你好 (hello), 谢谢 (thanks), 请问 (excuse me, may I ask) and 多少钱 (how much). The particle 吗 turns a statement into a question, and 了 marks something that has happened or changed.',
    practice:
      'Role-play a shop visit: "你好，这个多少钱？" "十块。" "太贵了！可以便宜一点吗？" "好吧，八块。" Then repeat without reading. Keep tones intact inside phrases; a wrong tone on 买 (buy) can turn it into 卖 (sell).',
    takeaways: [
      'Use 请问 before questions to sound polite in shops and stations.',
      'Answer yes/no questions by repeating the verb: 要/不要, 是/不是.',
      'Learn numbers and measure words together, e.g. 一个人, 一杯茶.',
    ],
  },
  'mandarin:pronunciation': {
    intro:
      'Mandarin learners usually know that tones exist, but the hard part is producing them inside longer sentences, where tone sandhi changes the shape. Third-tone pairs are the classic example: 你好 is spoken as ní hǎo, with the first tone rising.',
    practice:
      'Start with single syllables, then two, then a full sentence: 我很好. Practise the half third tone before a pause, and the neutral tone in 妈妈 or 谢谢. Initial r and zh/ch/sh need a curled tongue; z/c/s stay flat. Listen for meaning pairs like 睡觉/水饺.',
    takeaways: [
      'Apply third-tone sandhi in pairs: 3+3 becomes 2+3.',
      'Keep neutral-tone syllables short and quiet rather than flat.',
      'Practise tones inside sentences, not only as isolated syllables.',
    ],
  },
  'mandarin:phrases': {
    intro:
      'Everyday Mandarin uses short, portable formulas: 你好, 谢谢, 对不起, 没关系, 再见. Beginners often over-translate from English, but the natural reply to 谢谢 is 不客气, and 不用了 politely declines an offer.',
    practice:
      'Learn a few mini-dialogues by heart: greeting, ordering tea, asking for directions. Notice that 太…了 means "too…" (太贵了) and that 吧 softens a suggestion (我们走吧). Speak each line with the correct tone before you speed up.',
    takeaways: [
      'Reply to 谢谢 with 不客气; reply to 对不起 with 没关系.',
      'Use 吧 to soften suggestions and 请问 to open a request.',
      'Record each dialogue twice: once slowly, once at natural speed.',
    ],
  },
  'cantonese:pronunciation': {
    intro:
      'Cantonese has six tones in most descriptions, and the final consonants -p, -t and -k are pronounced sharply. Jyutping romanisation helps, but the tones must be learned as part of each word, not added afterwards.',
    practice:
      'Drill tone pairs with the same syllable: si1, si2, si3, si4, si5, si6. Practise the stopped finals in sap, sat and sak by holding the mouth shape without releasing a vowel. Listen for the difference between long and short vowels in saam and sam.',
    takeaways: [
      'Treat -p/-t/-k as clipped endings: stop the sound, do not add a vowel.',
      'Learn words with Jyutping tone numbers, then drop the numbers.',
      'Imitate whole phrases; songs help with the long tones.',
    ],
  },
  'cantonese:phrases': {
    intro:
      'Cantonese is full of sentence-final particles that carry feeling: 呀, 啦, 喇, 咩. A simple phrase like 唔該 (please/thanks) works in many situations, while 多謝 is reserved for gifts. Learn nei5 hou2 (hello) and 唔該晒 (thanks a lot) first.',
    practice:
      'Try a tea-house script: "唔該，一杯茶。" "多謝。" "唔使客氣。" Practise 唔該 for service and 多謝 for something received. Add particles one at a time: 係呀 (it is), 係啦 (it is, right?), 係咩 (is it?) and listen to how the tone changes the mood.',
    takeaways: [
      'Use 唔該 for a service or small favour; 多謝 for a gift.',
      'Learn final particles as parts of whole sentences, not by translation.',
      'Practise numbers and tones together when ordering food.',
    ],
  },
  'hindi:pronunciation': {
    intro:
      'Hindi distinguishes aspirated consonants (kha, gha, tha) from unaspirated ones, and retroflex ṭ/ḍ from dental t/d. Vowel length also changes words, so कल can mean yesterday or tomorrow depending on context and stress.',
    practice:
      'Compare क/ख, ग/घ, त/थ with a tissue in front of your mouth: aspirated sounds should move it. For retroflex ट/ड, curl the tongue back; for dental त/द, touch the teeth. Read Devanagari syllables aloud daily, then whole words. Record yourself reading a short paragraph and compare the consonant contrasts with a native clip.',
    takeaways: [
      'Practise aspiration pairs with a tissue: ka/kha, ta/tha.',
      'Keep dental t distinct from retroflex ṭ; they are different letters.',
      'Learn Devanagari early; it shows sounds that English spelling hides.',
    ],
  },
  'hindi:phrases': {
    intro:
      'Namaste covers greetings and farewells, but everyday Hindi quickly switches to नमस्कार in formal settings and सलाम in some regions. Learn आप for respect, तुम with friends and तू only in intimate or poetic contexts.',
    practice:
      'Run a simple exchange: "नमस्ते, आप कैसे हैं?" "मैं ठीक हूँ, धन्यवाद। आप?" "ठीक हूँ।" Then try "कितना है?" for prices and "माफ़ कीजिए" for apologies. Hindi word order is subject–object–verb, so the verb lands at the end.',
    takeaways: [
      'Use आप with strangers and elders; तुम only with close friends.',
      'Learn the verb at the end of the sentence: "मुझे पानी चाहिए."',
      'Repeat "ठीक है" as a chunk; it covers "fine", "okay" and "done".',
    ],
  },
  'arabic:phrases': {
    intro:
      'Arabic greetings work across most dialects: مرحبا (hello), صباح الخير (good morning) and شكرا (thanks). Modern Standard Arabic is the written standard, while everyday speech differs by country, so learn one dialect alongside the shared phrases.',
    practice:
      'Answer greetings properly: "صباح النور" to "صباح الخير", and "أهلا وسهلا" when welcoming someone. Practise كيف حالك؟ (how are you?) with the reply "بخير، الحمد لله". For a woman use كيف حالِك, and for a group كيف حالكم.',
    takeaways: [
      'Learn the standard reply to each greeting, not only the question.',
      'Use شكرا (thanks) and من فضلك (please) in shops and stations.',
      'Pick one dialect for listening; the shared phrases stay useful everywhere.',
    ],
  },
  'greek:phrases': {
    intro:
      'Greek politeness starts with καλημέρα (good morning), καλησπέρα (good evening) and γεια σας (hello, formal). The polite plural σας appears in greetings and requests, so it is worth recognising early. A smiling καλημέρα in a shop is appreciated even when the rest of your sentence is English.',
    practice:
      'Try a café exchange: "Καλημέρα, έναν καφέ παρακαλώ." "Αμέσως." "Ευχαριστώ πολύ!" "Παρακαλώ!" Notice that παρακαλώ means both "please" and "you\'re welcome". Practise the difference between γεια σου (informal) and γεια σας (formal).',
    takeaways: [
      'Use γεια σας and σας forms with strangers; γεια σου with friends.',
      'Remember παρακαλώ covers both "please" and "you\'re welcome".',
      'Learn the Greek alphabet; it makes signs and station names readable.',
    ],
  },
  'dutch:pronunciation': {
    intro:
      'Dutch combines familiar letters with surprising sounds: ui, eu, oe and the g/ch are the usual suspects. Final devoicing also turns hond into "hont" and huis into a hissing sound, even though the spelling keeps the voiced letter.',
    practice:
      'Say "house" and tighten the vowels for huis, then compare huis, hoed and hout. The g is a throaty scrape in the north and softer in the south; pick one region and stay consistent. Drill -en endings: lopen often sounds like "loh-puh" in casual speech.',
    takeaways: [
      'Practise the ui/eu/oe trio as separate vowel positions, not English diphthongs.',
      'Expect final consonants to devoice: hond sounds like hont.',
      'Choose one regional accent for models; mixed imitations confuse the ear.',
    ],
  },
  'dutch:phrases': {
    intro:
      'Dutch greetings are simple: hallo, goedemorgen, goedemiddag and goedenavond. Learn u for polite address and jij/je for friends, plus alsjeblieft and dank je wel, which become alstublieft and dank u wel in formal situations.',
    practice:
      'Try a shop script: "Goedemiddag, hoeveel kost dit?" "Dat kost vijf euro." "Dank u wel!" "Graag gedaan!" Practise the difference between "Hoe gaat het?" (informal) and "Hoe gaat het met u?" (formal), and answer "Goed, dank je" or "Het gaat wel."',
    takeaways: [
      'Switch to u with strangers, shopkeepers and older people.',
      'Use alsjeblieft/alstublieft when handing something over as well as for "please".',
      'Learn "Ik wil graag…" for polite requests in cafés and shops.',
    ],
  },
  'russian:pronunciation': {
    intro:
      'Russian pairs hard and soft consonants, and the soft sign ь changes both the consonant and the vowel around it. The letter ы, a central vowel between "i" and "u", and vowel reduction in unstressed syllables are the other big beginner hurdles.',
    practice:
      'Compare мат/мять and лук/люк to feel hard versus soft. Say ы by smiling with your tongue pulled back, then contrast мы and ми. Unstressed о sounds like a in Москва ("Moskva"), and unstressed е can sound like i. Read Cyrillic aloud every day.',
    takeaways: [
      'Feel the soft sign ь as a y-like glide on the consonant.',
      'Reduce unstressed vowels: молоко sounds like "mahlako".',
      'Learn Cyrillic first; romanisation hides hard/soft pairs.',
    ],
  },
  'russian:phrases': {
    intro:
      'Russian has a formal and an informal "you": вы for strangers, elders and groups, ты for friends and children. Learn здравствуйте (formal hello), привет (hi), спасибо (thanks) and пожалуйста (please/you\'re welcome).',
    practice:
      'Run a mini dialogue: "Здравствуйте! Как вас зовут?" "Меня зовут Анна. А вас?" "Очень приятно!" Then practise a shop request: "Сколько это стоит?" "Можно картой?" Listen for the verb at the end and the softened question intonation. Write each new phrase in Cyrillic and read it aloud twice before checking the translation.',
    takeaways: [
      'Use вы with strangers; wait for someone to offer ты.',
      'Learn "Меня зовут…" as one chunk for introductions.',
      'Say пожалуйста for both "please" and "you\'re welcome".',
    ],
  },
  'turkish:phrases': {
    intro:
      'Turkish greetings are warm and formulaic: merhaba (hello), günaydın (good morning), iyi günler (good day) and hoşça kal (bye). Learn the vowel-harmony-friendly endings through whole phrases rather than grammar first.',
    practice:
      'Try: "Merhaba, nasılsınız?" "İyiyim, teşekkür ederim. Siz nasılsınız?" Then a shop line: "Bu ne kadar?" "Teşekkürler, çok güzel." Notice that the formal "you" uses -ınız/-iniz endings and that questions often end with mi.',
    takeaways: [
      'Use -ınız/-iniz forms with strangers; the plural doubles as politeness.',
      'Learn "çok güzel" and "teşekkür ederim" as early all-purpose chunks.',
      'Listen for vowel harmony inside suffixes; endings copy the root vowels.',
    ],
  },
  'vietnamese:pronunciation': {
    intro:
      'Vietnamese is tonal and the tones are written with diacritics, so learning to see them is half the battle. Six tones in northern Vietnamese rise, fall, break and dip, and the same syllable with another tone is another word: ma, mà, mã, mả, má, mạ.',
    practice:
      'Drill each tone on one syllable, then contrast pairs: ma/mà, má/mạ. The á tone rises sharply, ả dips, ã is creaky-ish, and ạ is low and short. Practise ng and nh finals, and the difference between d, gi and đ by listening to native clips.',
    takeaways: [
      'Say the tone on the vowel, not on the whole word\'s mood.',
      'Learn the diacritics as part of spelling from day one.',
      'Compare northern and southern models, then choose one for consistency.',
    ],
  },
  'vietnamese:phrases': {
    intro:
      'Vietnamese travellers can get far with xin chào (hello), cảm ơn (thanks) and xin lỗi (sorry). Politeness often comes through a particle: ạ at the end, vâng/dạ for yes, and the right pronoun for age and relationship.',
    practice:
      'Try: "Xin chào, bạn khỏe không?" "Mình khỏe, cảm ơn bạn." In a shop: "Cái này bao nhiêu tiền?" "Trả tiền ở đâu?" Remember that chị (older sister) or anh (older brother) may be the natural "you" depending on the person.',
    takeaways: [
      'Choose pronouns by age and gender; they replace a neutral "you".',
      'Add ạ to a request to show respect, especially to older people.',
      'Practise numbers early; prices are the first real conversation.',
    ],
  },
  'indonesian:phrases': {
    intro:
      'Indonesian is famously forgiving for beginners: no verb conjugation, no tones and a Latin alphabet. Start with terima kasih (thanks), selamat pagi (good morning), permisi (excuse me) and maaf (sorry).',
    practice:
      'Try a market exchange: "Permisi, ini berapa?" "Ini lima puluh ribu." "Bisa kurang?" "Maaf, tidak bisa." Then a greeting: "Selamat pagi, apa kabar?" "Baik, terima kasih. Anda?" Notice that saya is formal and aku is for close friends.',
    takeaways: [
      'Use saya with strangers; aku only with people you know well.',
      'Learn "berapa?" as a universal "how much/how many?" question word.',
      'Say "tidak" for no and "bukan" when correcting an identity or noun.',
    ],
  },
  'thai:pronunciation': {
    intro:
      'Thai has five tones and a script where the class of the initial consonant decides the tone, so Romanisation can only take you so far. Long and short vowels also matter: they change both meaning and rhythm.',
    practice:
      'Drill the five tones on a single syllable: middle, low, falling, high and rising. Practise aspirated p/t/k against unaspirated bp/dt/gk with a tissue. Listen for the difference between มา (come, long) and มัก (often, short) and let native audio set the pitch.',
    takeaways: [
      'Practise tones with hand gestures: level, low, falling, high, rising.',
      'Distinguish aspirated p/t/k from unaspirated bp/dt/gk.',
      'Learn a few Thai letters early; tone rules become visible.',
    ],
  },
  'thai:phrases': {
    intro:
      'Thai politeness is partly built into the ending ครับ (male speakers) or ค่ะ (female speakers), which can turn a sentence into a polite statement or question. Sawasdee is a safe greeting, and khop khun is thank you.',
    practice:
      'Try: "สวัสดีครับ/ค่ะ" "สบายดีไหม" "สบายดี ขอบคุณ" In a café: "ขอเมนูหน่อยครับ/ค่ะ" "เท่าไหร่" "ขอบคุณครับ/ค่ะ". Repeat each line with the right ending and tone; dropping ครับ/ค่ะ can sound abrupt.',
    takeaways: [
      'Finish polite sentences with ครับ if male, ค่ะ if female.',
      'Use ไหม at the end to turn a statement into a question.',
      'Learn "เท่าไหร่" (how much) and numbers as a pair for shopping.',
    ],
  },
  'polish:phrases': {
    intro:
      'Polish greetings: cześć (hi, informal), dzień dobry (good day, formal), dobry wieczór (good evening) and do widzenia (goodbye). Learn dziękuję (thanks), proszę (please) and przepraszam (sorry) as the core trio.',
    practice:
      'Try: "Dzień dobry, poproszę kawę." "Proszę bardzo." "Dziękuję!" "Nie ma za co." Practise the formal pan/pani forms: "Jak się pani ma?" versus "Jak się masz?" Notice that pani is for a woman and pan for a man.',
    takeaways: [
      'Use pan/pani with strangers; cześć only with friends.',
      'Remember proszę means "please", "here you go" and "you\'re welcome".',
      'Break consonant clusters into syllables when speaking aloud: przepraszam.',
    ],
  },
  'swedish:pronunciation': {
    intro:
      'Swedish has two pitch patterns that give words their characteristic melody, plus vowels that come in long and short versions. The famous sj sound is a soft, breathy sh, and the letters å, ä, ö each carry their own vowel.',
    practice:
      'Contrast long and short vowels: vit/vitt, hat/hatt. Practise the sj sound in sju and sjunga by rounding your lips and letting air hiss; try the tj sound in tjugo too. Listen for pitch accent pairs like anden (the duck) versus anden (the spirit).',
    takeaways: [
      'Hold vowels long in stressed syllables and shorten before double consonants.',
      'Practise sj/tj separately; both appear in numbers like sju and tjugo.',
      'Imitate melody from native audio; pitch accent is hard to read.',
    ],
  },
  'swedish:phrases': {
    intro:
      'Swedish greetings are simple: hej (hi), hej då (bye), god morgon and god kväll. Tack is thanks, tack så mycket is thanks a lot, and ursäkta is excuse me. Most people switch to English quickly, so practise early.',
    practice:
      'Try: "Hej! Hur är det?" "Det är bra, tack. Och du?" In a café: "Kan jag få en kaffe, tack?" "Det blir fyrtio kronor." "Tack så mycket!" Note that du is used almost everywhere in Sweden, even with strangers.',
    takeaways: [
      'Use hej with almost anyone; it is casual and widely accepted.',
      'Learn "Kan jag få…" for ordering anything politely.',
      'Listen to numbers when paying; they are fast in real conversations.',
    ],
  },
  'tagalog:phrases': {
    intro:
      'Tagalog greetings often use po and opo to show respect: "Magandang umaga po" (good morning). Kumusta ka? is the everyday "how are you?", and salamat is thank you.',
    practice:
      'Try: "Magandang umaga po. Kumusta po kayo?" "Mabuti naman po. Ikaw?" In a shop: "Magkano po ito?" "Salamat po!" Practise the ng sound in words like ngayon and the glottal stop that careful speakers keep in words like hindi.',
    takeaways: [
      'Add po to almost any sentence when speaking to older people.',
      'Say opo instead of oo for a respectful "yes".',
      'Use "Magkano?" for prices and "Nasaan?" for locations.',
    ],
  },
  'filipino:phrases': {
    intro:
      'Filipino is the national standard built around Tagalog, with a lot of English mixed in naturally. Greetings: "Magandang araw po", "Kumusta ka?", "Salamat po". Many Filipinos will happily answer in English, so ask them to keep going in Filipino.',
    practice:
      'Try a jeepney or shop exchange: "Magkano po?" "Diyes lang." "Salamat po, kuya/ate." Practise po/opo for respect and the pronouns ko (mine), mo (yours) and niya (his/hers). Code-switching is normal: "Sige, salamat, ingat ka!"',
    takeaways: [
      'Use po and opo with elders and in service situations.',
      'Learn kuya/ate for older brother/sister, often used politely with strangers.',
      'Repeat numbers in Filipino; English numbers are common but not universal.',
    ],
  },
  'english:pronunciation': {
    intro:
      'English spelling is famously inconsistent, and English rhythm is stress-timed, so some syllables get squeezed while others are stretched. The schwa in about and the differences between th, r/l and short/long vowels cause most beginner confusion.',
    practice:
      'Tap the stressed beat in a sentence: "I WANT to GO to the STA-tion." Reduce the small words: "I wanna" for "I want to". Contrast ship/sheep, bad/bed and think/sink; for th, put the tongue lightly between the teeth. Read aloud daily and record yourself.',
    takeaways: [
      'Stress content words and squash function words into a schwa.',
      'Practise minimal pairs for vowels: ship/sheep, bad/bed, full/fool.',
      'Use shadowing: play a sentence, pause, imitate the melody exactly.',
    ],
  },
};

/** Channels credited in a short, human sentence (not SEO filler). */
function channelList(section: CuratedSection): string {
  const names = Array.from(new Set(section.videos.map((v) => v.channel)));
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function videoParagraph(section: CuratedSection): string {
  const n = Math.min(section.videos.length, 6);
  const language = languageDisplayName(section.language);
  const kind = section.topic === 'phrases' ? 'phrases' : 'pronunciation';
  return `The ${n} ${n === 1 ? 'lesson' : 'lessons'} below come from ${channelList(section)}, covering ${language} ${kind} at a beginner pace.`;
}

/** A suggested viewing order built from the actual curated titles and lengths. */
function videoPlanParagraph(section: CuratedSection): string {
  const items = section.videos
    .slice(0, 6)
    .map((v) => {
      const duration = formatDuration(v.duration_s);
      return `"${v.title}" (${v.channel}${duration ? `, ${duration}` : ''})`;
    });
  return `Work through them in order: ${items.join('; ')}. Pause after each example and say it back before moving on.`;
}

function appParagraph(section: CuratedSection): string {
  const language = languageDisplayName(section.language);
  if (section.topic === 'phrases') {
    return `To hear the phrases in real conversation, the LinguaAudio ${language} radio page streams live ${language} stations for free.`;
  }
  return `When you have finished, keep the sounds in your ears on the LinguaAudio ${language} radio page, where live ${language} stations stream free.`;
}

export type TopicGuide = {
  paragraphs: string[];
  takeaways: string[];
};

const FALLBACK: Guide = {
  intro:
    'This collection brings together beginner-friendly lessons on one topic, hand-picked so you can practise without sorting through unrelated clips.',
  practice:
    'Watch one video at a time, pause after each example and repeat it out loud before moving on. Short, repeated practice beats a single long session.',
  takeaways: [
    'Repeat each example out loud before moving to the next video.',
    'Practise in short sessions and return to the same clips a day later.',
    'Keep a note of the sounds or phrases that felt hardest.',
  ],
};

export function guideForSection(section: CuratedSection): TopicGuide {
  const guide = GUIDES[section.key] ?? FALLBACK;
  return {
    paragraphs: [
      guide.intro,
      guide.practice,
      videoParagraph(section),
      videoPlanParagraph(section),
      appParagraph(section),
    ],
    takeaways: [...guide.takeaways],
  };
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** Unique meta description for a topic hub. */
export function guideDescription(section: CuratedSection): string {
  const guide = GUIDES[section.key] ?? FALLBACK;
  return clip(`${topicLabel(section)} videos and guide: ${guide.intro}`, 155);
}
