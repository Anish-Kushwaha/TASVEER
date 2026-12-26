export interface LanguageMeta {
  code: string
  label: string
  native: string
  dir: 'ltr' | 'rtl'
  fontFamily: string
}

export const MULTILINGUAL_SCRIPTS: LanguageMeta[] = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr', fontFamily: "'Noto Sans Devanagari', 'Nirmala UI', 'Kohinoor Devanagari', Mangal, sans-serif" },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl', fontFamily: "'Noto Nastaliq Urdu', 'Noto Naskh Arabic', 'Jameel Noori Nastaleeq', 'Segoe UI', serif" },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', dir: 'ltr', fontFamily: "'Noto Sans Bengali', 'Nirmala UI', 'Vrinda', sans-serif" },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', dir: 'ltr', fontFamily: "'Noto Sans Gurmukhi', 'Nirmala UI', 'Raavi', sans-serif" },
  { code: 'mr', label: 'Marathi', native: 'मराठी', dir: 'ltr', fontFamily: "'Noto Sans Devanagari', 'Nirmala UI', Mangal, sans-serif" },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', dir: 'ltr', fontFamily: "'Noto Sans Tamil', 'Nirmala UI', 'Latha', sans-serif" },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', dir: 'ltr', fontFamily: "'Noto Sans Telugu', 'Nirmala UI', 'Gautami', sans-serif" },
  { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', dir: 'ltr', fontFamily: "'Noto Sans Devanagari', 'Nirmala UI', Mangal, serif" },
  { code: 'ar', label: 'Arabic', native: 'العربية', dir: 'rtl', fontFamily: "'Noto Naskh Arabic', 'Segoe UI', Tahoma, sans-serif" },
  { code: 'fr', label: 'French', native: 'Français', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'es', label: 'Spanish', native: 'Español', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'it', label: 'Italian', native: 'Italiano', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'de', label: 'German', native: 'Deutsch', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'pt', label: 'Portuguese', native: 'Português', dir: 'ltr', fontFamily: "Georgia, 'Times New Roman', serif" },
  { code: 'ru', label: 'Russian', native: 'Русский', dir: 'ltr', fontFamily: "Georgia, 'Segoe UI', serif" },
  { code: 'ja', label: 'Japanese', native: '日本語', dir: 'ltr', fontFamily: "'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Noto Sans JP', 'Meiryo', sans-serif" },
  { code: 'ko', label: 'Korean', native: '한국어', dir: 'ltr', fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif" },
  { code: 'zh', label: 'Chinese', native: '中文', dir: 'ltr', fontFamily: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif" },
]

export const DEFAULT_ENABLED_LANGS = ['en', 'hi', 'ur', 'bn', 'fr', 'es', 'ar', 'ja', 'ko', 'ru']

export interface PhrasePack {
  id: string
  label: string
  keywords: string[]
  translations: Record<string, string>
}

export const PHRASE_PACKS: PhrasePack[] = [
  {
    id: 'love',
    label: 'I love you',
    keywords: ['i love you', 'love you', 'love', 'pyar', 'ishq', 'mohabbat', 'mohabbatein'],
    translations: {
      en: 'I love you',
      hi: 'मैं तुमसे प्यार करता हूँ',
      ur: 'میں تم سے محبت کرتا ہوں',
      bn: 'আমি তোমায় ভালোবাসি',
      pa: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ',
      mr: 'माझं तुझ्यावर प्रेम आहे',
      ta: 'நான் உன்னை காதலிக்கிறேன்',
      te: 'నేను నిన్ను ప్రేమిస్తున్నాను',
      sa: 'अहं त्वां स्निह्यामि',
      ar: 'أحبك',
      fr: "Je t'aime",
      es: 'Te amo',
      it: 'Ti amo',
      de: 'Ich liebe dich',
      pt: 'Eu te amo',
      ru: 'Я тебя люблю',
      ja: '愛してる',
      ko: '사랑해',
      zh: '我爱你',
    },
  },
  {
    id: 'forever',
    label: 'Forever yours',
    keywords: ['forever yours', 'forever', 'always yours', 'hamesha', 'always'],
    translations: {
      en: 'Forever yours',
      hi: 'हमेशा तुम्हारा',
      ur: 'ہمیشہ تمہارا',
      bn: 'চিরকাল তোমার',
      pa: 'ਹਮੇਸ਼ਾ ਤੁਹਾਡਾ',
      mr: 'नेहमीच तुझा',
      ta: 'என்றென்றும் உன்னுடையவன்',
      te: 'ఎప్పటికీ నీవాడిని',
      sa: 'सदा तव',
      ar: 'لك إلى الأبد',
      fr: 'À toi pour toujours',
      es: 'Tuyo para siempre',
      it: 'Per sempre tuo',
      de: 'Für immer dein',
      pt: 'Para sempre seu',
      ru: 'Навсегда твой',
      ja: '永遠にあなたのもの',
      ko: '영원히 너의 것',
      zh: '永远属于你',
    },
  },
  {
    id: 'story',
    label: 'Every photo tells a story',
    keywords: ['every photo tells a story', 'har tasveer mein ek kahani', 'tasveer', 'story', 'memory', 'memories'],
    translations: {
      en: 'Every photo tells a story',
      hi: 'हर तस्वीर में एक कहानी',
      ur: 'ہر تصویر میں ایک کہانی',
      bn: 'প্রতিটি ছবিতে একটি গল্প',
      pa: 'ਹਰ ਤਸਵੀਰ ਵਿੱਚ ਇੱਕ ਕਹਾਣੀ',
      mr: 'प्रत्येक चित्रात एक गोष्ट',
      ta: 'ஒவ்வொரு படத்திலும் ஒரு கதை',
      te: 'ప్రతి చిత్రంలో ఒక కథ',
      sa: 'प्रतिचित्रं कथा एकं',
      ar: 'كل صورة تروي قصة',
      fr: 'Chaque photo raconte une histoire',
      es: 'Cada foto cuenta una historia',
      it: 'Ogni foto racconta una storia',
      de: 'Jedes Foto erzählt eine Geschichte',
      pt: 'Cada foto conta uma história',
      ru: 'Каждое фото хранит историю',
      ja: 'すべての写真に物語がある',
      ko: '모든 사진에는 이야기가 있다',
      zh: '每张照片都有一个故事',
    },
  },
  {
    id: 'everything',
    label: 'You are my everything',
    keywords: ['my everything', 'everything', 'soulmate', 'favorite', 'favourite', 'duniya', 'jaan'],
    translations: {
      en: 'You are my everything',
      hi: 'तुम मेरी पूरी दुनिया हो',
      ur: 'تم میری پوری دنیا ہو',
      bn: 'তুমি আমার সবকিছু',
      pa: 'ਤੂੰ ਮੇਰੀ ਸਭ ਕੁਝ ਹੈਂ',
      mr: 'तू माझं सर्वस्व आहेस',
      ta: 'நீயே என் எல்லாம்',
      te: 'నువ్వే నా సర్వస్వం',
      sa: 'त्वमेव मम सर्वम्',
      ar: 'أنت كل شيء بالنسبة لي',
      fr: 'Tu es tout pour moi',
      es: 'Eres mi todo',
      it: 'Sei il mio tutto',
      de: 'Du bist mein Alles',
      pt: 'Você é o meu tudo',
      ru: 'Ты — моё всё',
      ja: 'あなたは私のすべて',
      ko: '넌 나의 전부야',
      zh: '你是我的全部',
    },
  },
  {
    id: 'birthday',
    label: 'Happy Birthday',
    keywords: ['happy birthday', 'birthday', 'janamdin', 'salgirah'],
    translations: {
      en: 'Happy Birthday',
      hi: 'जन्मदिन मुबारक',
      ur: 'سالگرہ مبارک',
      bn: 'শুভ জন্মদিন',
      pa: 'ਜਨਮਦਿਨ ਮੁਬਾਰਕ',
      mr: 'वाढदिवसाच्या शुभेच्छा',
      ta: 'இனிய பிறந்தநாள்',
      te: 'పుట్టినరోజు శుభాకాంక్షలు',
      sa: 'जन्मदिवसस्य शुभाशयाः',
      ar: 'عيد ميلاد سعيد',
      fr: 'Joyeux anniversaire',
      es: 'Feliz cumpleaños',
      it: 'Buon compleanno',
      de: 'Alles Gute zum Geburtstag',
      pt: 'Feliz aniversário',
      ru: 'С днём рождения',
      ja: 'お誕生日おめでとう',
      ko: '생일 축하해',
      zh: '生日快乐',
    },
  },
  {
    id: 'smile',
    label: 'Keep smiling',
    keywords: ['keep smiling', 'smile', 'muskaan', 'muskurahat', 'happy', 'joy'],
    translations: {
      en: 'Keep smiling',
      hi: 'मुस्कुराते रहो',
      ur: 'مسکراتے رہو',
      bn: 'হাসতে থাকো',
      pa: 'ਮੁਸਕੁਰਾਉਂਦੇ ਰਹੋ',
      mr: 'हसत राहा',
      ta: 'புன்னகைத்துக் கொண்டே இரு',
      te: 'నవ్వుతూ ఉండు',
      sa: 'सस्मितं भव',
      ar: 'استمر في الابتسام',
      fr: 'Garde le sourire',
      es: 'Sigue sonriendo',
      it: 'Continua a sorridere',
      de: 'Lächle weiter',
      pt: 'Continue sorrindo',
      ru: 'Продолжай улыбаться',
      ja: '笑顔のままで',
      ko: '계속 웃어줘',
      zh: '保持微笑',
    },
  },
  {
    id: 'family',
    label: 'My home, my family',
    keywords: ['family', 'home', 'mom', 'mother', 'dad', 'father', 'maa', 'parivar'],
    translations: {
      en: 'My home, my family',
      hi: 'मेरा घर, मेरा परिवार',
      ur: 'میرا گھر، میرا خاندان',
      bn: 'আমার ঘর, আমার পরিবার',
      pa: 'ਮੇਰਾ ਘਰ, ਮੇਰਾ ਪਰਿਵਾਰ',
      mr: 'माझं घर, माझं कुटुंब',
      ta: 'என் வீடு, என் குடும்பம்',
      te: 'నా ఇల్లు, నా కుటుంబం',
      sa: 'मम गृहं मम परिवारः',
      ar: 'بيتي وعائلتي',
      fr: 'Ma maison, ma famille',
      es: 'Mi hogar, mi familia',
      it: 'La mia casa, la mia famiglia',
      de: 'Mein Zuhause, meine Familie',
      pt: 'Meu lar, minha família',
      ru: 'Мой дом, моя семья',
      ja: '私の家、私の家族',
      ko: '나의 집, 나의 가족',
      zh: '我的家，我的家人',
    },
  },
  {
    id: 'thankyou',
    label: 'Thank you',
    keywords: ['thank you', 'thanks', 'shukriya', 'dhanyawad', 'gratitude'],
    translations: {
      en: 'Thank you',
      hi: 'धन्यवाद',
      ur: 'شکریہ',
      bn: 'ধন্যবাদ',
      pa: 'ਧੰਨਵਾਦ',
      mr: 'धन्यवाद',
      ta: 'நன்றி',
      te: 'ధన్యవాదాలు',
      sa: 'धन्यवादाः',
      ar: 'شكراً لك',
      fr: 'Merci beaucoup',
      es: 'Muchas gracias',
      it: 'Grazie mille',
      de: 'Vielen Dank',
      pt: 'Muito obrigado',
      ru: 'Спасибо',
      ja: 'ありがとう',
      ko: '고마워',
      zh: '谢谢你',
    },
  },
  {
    id: 'friends',
    label: 'Friends forever',
    keywords: ['friends forever', 'best friend', 'friend', 'friends', 'dost', 'dosti', 'yaar'],
    translations: {
      en: 'Friends forever',
      hi: 'हमेशा के दोस्त',
      ur: 'ہمیشہ کے دوست',
      bn: 'চিরকালের বন্ধু',
      pa: 'ਹਮੇਸ਼ਾ ਦੇ ਦੋਸਤ',
      mr: 'नेहमीचे मित्र',
      ta: 'என்றென்றும் நண்பர்கள்',
      te: 'ఎప్పటికీ స్నేహితులు',
      sa: 'सदा मित्राणि',
      ar: 'أصدقاء إلى الأبد',
      fr: 'Amis pour toujours',
      es: 'Amigos por siempre',
      it: 'Amici per sempre',
      de: 'Freunde für immer',
      pt: 'Amigos para sempre',
      ru: 'Друзья навсегда',
      ja: 'ずっと友達',
      ko: '영원한 친구',
      zh: '永远的朋友',
    },
  },
  {
    id: 'peace',
    label: 'Peace and light',
    keywords: ['peace', 'light', 'hope', 'dream', 'shanti', 'roshni', 'sukoon'],
    translations: {
      en: 'Peace and light',
      hi: 'शांति और प्रकाश',
      ur: 'سکون اور روشنی',
      bn: 'শান্তি ও আলো',
      pa: 'ਸ਼ਾਂਤੀ ਅਤੇ ਰੋਸ਼ਨੀ',
      mr: 'शांतता आणि प्रकाश',
      ta: 'அமைதியும் ஒளியும்',
      te: 'శాంతి మరియు వెలుగు',
      sa: 'शान्तिः प्रकाशश्च',
      ar: 'سلام ونور',
      fr: 'Paix et lumière',
      es: 'Paz y luz',
      it: 'Pace e luce',
      de: 'Frieden und Licht',
      pt: 'Paz e luz',
      ru: 'Мир и свет',
      ja: '平和と光',
      ko: '평화와 빛',
      zh: '和平与光明',
    },
  },
]

const WORD_GLOSSARY: Record<string, Record<string, string>> = {
  love: { en: 'Love', hi: 'प्यार', ur: 'محبت', bn: 'ভালোবাসা', pa: 'ਪਿਆਰ', mr: 'प्रेम', ta: 'காதல்', te: 'ప్రేమ', sa: 'प्रेम', ar: 'حب', fr: 'Amour', es: 'Amor', it: 'Amore', de: 'Liebe', pt: 'Amor', ru: 'Любовь', ja: '愛', ko: '사랑', zh: '爱' },
  heart: { en: 'Heart', hi: 'दिल', ur: 'دل', bn: 'হৃদয়', pa: 'ਦਿਲ', mr: 'हृदय', ta: 'இதயம்', te: 'హృదయం', sa: 'हृदयम्', ar: 'قلب', fr: 'Cœur', es: 'Corazón', it: 'Cuore', de: 'Herz', pt: 'Coração', ru: 'Сердце', ja: '心', ko: '마음', zh: '心' },
  soul: { en: 'Soul', hi: 'आत्मा', ur: 'روح', bn: 'আত্মা', pa: 'ਰੂਹ', mr: 'आत्मा', ta: 'ஆன்மா', te: 'ఆత్మ', sa: 'आत्मा', ar: 'روح', fr: 'Âme', es: 'Alma', it: 'Anima', de: 'Seele', pt: 'Alma', ru: 'Душа', ja: '魂', ko: '영혼', zh: '灵魂' },
  dream: { en: 'Dream', hi: 'सपना', ur: 'خواب', bn: 'স্বপ্ন', pa: 'ਸੁਪਨਾ', mr: 'स्वप्न', ta: 'கனவு', te: 'కల', sa: 'स्वप्नः', ar: 'حلم', fr: 'Rêve', es: 'Sueño', it: 'Sogno', de: 'Traum', pt: 'Sonho', ru: 'Мечта', ja: '夢', ko: '꿈', zh: '梦' },
  life: { en: 'Life', hi: 'ज़िन्दगी', ur: 'زندگی', bn: 'জীবন', pa: 'ਜ਼ਿੰਦਗੀ', mr: 'आयुष्य', ta: 'வாழ்க்கை', te: 'జీవితం', sa: 'जीवनम्', ar: 'حياة', fr: 'Vie', es: 'Vida', it: 'Vita', de: 'Leben', pt: 'Vida', ru: 'Жизнь', ja: '人生', ko: '인생', zh: '生命' },
  beautiful: { en: 'Beautiful', hi: 'ख़ूबसूरत', ur: 'خوبصورت', bn: 'সুন্দর', pa: 'ਖ਼ੂਬਸੂਰਤ', mr: 'सुंदर', ta: 'அழகான', te: 'అందమైన', sa: 'सुन्दरम्', ar: 'جميل', fr: 'Beau', es: 'Hermoso', it: 'Bello', de: 'Schön', pt: 'Lindo', ru: 'Красивый', ja: '美しい', ko: '아름다운', zh: '美丽' },
  miss: { en: 'Miss you', hi: 'तुम्हारी याद आती है', ur: 'تمہاری یاد آتی ہے', bn: 'তোমায় মনে পড়ে', pa: 'ਤੇਰੀ ਯਾਦ ਆਉਂਦੀ ਹੈ', mr: 'तुझी आठवण येते', ta: 'உன்னை நினைக்கிறேன்', te: 'నువ్వు గుర్తొస్తున్నావు', sa: 'त्वां स्मरामि', ar: 'أشتاق إليك', fr: 'Tu me manques', es: 'Te extraño', it: 'Mi manchi', de: 'Ich vermisse dich', pt: 'Sinto sua falta', ru: 'Скучаю по тебе', ja: '会いたい', ko: '보고 싶어', zh: '想你' },
  star: { en: 'Star', hi: 'तारा', ur: 'ستارہ', bn: 'তারা', pa: 'ਤਾਰਾ', mr: 'तारा', ta: 'நட்சத்திரம்', te: 'నక్షత్రం', sa: 'तारका', ar: 'نجم', fr: 'Étoile', es: 'Estrella', it: 'Stella', de: 'Stern', pt: 'Estrela', ru: 'Звезда', ja: '星', ko: '별', zh: '星' },
  moon: { en: 'Moon', hi: 'चाँद', ur: 'چاند', bn: 'চাঁদ', pa: 'ਚੰਨ', mr: 'चंद्र', ta: 'நிலா', te: 'చంద్రుడు', sa: 'चन्द्रः', ar: 'قمر', fr: 'Lune', es: 'Luna', it: 'Luna', de: 'Mond', pt: 'Lua', ru: 'Луна', ja: '月', ko: '달', zh: '月' },
  sun: { en: 'Sun', hi: 'सूरज', ur: 'سورج', bn: 'সূর্য', pa: 'ਸੂਰਜ', mr: 'सूर्य', ta: 'சூரியன்', te: 'సూర్యుడు', sa: 'सूर्यः', ar: 'شمس', fr: 'Soleil', es: 'Sol', it: 'Sole', de: 'Sonne', pt: 'Sol', ru: 'Солнце', ja: '太陽', ko: '태양', zh: '太阳' },
  sister: { en: 'Sister', hi: 'बहन', ur: 'بہن', bn: 'বোন', pa: 'ਭੈਣ', mr: 'बहीण', ta: 'சகோதரி', te: 'సోదరి', sa: 'भगिनी', ar: 'أخت', fr: 'Sœur', es: 'Hermana', it: 'Sorella', de: 'Schwester', pt: 'Irmã', ru: 'Сестра', ja: '姉妹', ko: '자매', zh: '姐妹' },
  brother: { en: 'Brother', hi: 'भाई', ur: 'بھائی', bn: 'ভাই', pa: 'ਭਰਾ', mr: 'भाऊ', ta: 'சகோதரன்', te: 'సోదరుడు', sa: 'भ्राता', ar: 'أخ', fr: 'Frère', es: 'Hermano', it: 'Fratello', de: 'Bruder', pt: 'Irmão', ru: 'Брат', ja: '兄弟', ko: '형제', zh: '兄弟' },
}

export interface AutoTranslateResult {
  matched: 'pack' | 'glossary' | 'custom'
  packId?: string
  translations: Record<string, string>
}

export function autoTranslateOffline(input: string): AutoTranslateResult {
  const clean = input.trim().toLowerCase().replace(/[.!,?।]+$/g, '')
  if (!clean) {
    return { matched: 'pack', packId: 'love', translations: { ...PHRASE_PACKS[0].translations } }
  }

  // 1. Check exact / keyword phrase pack matches
  for (const pack of PHRASE_PACKS) {
    if (
      pack.label.toLowerCase() === clean ||
      pack.keywords.some(k => clean === k || (k.length >= 5 && clean.includes(k)))
    ) {
      return { matched: 'pack', packId: pack.id, translations: { ...pack.translations } }
    }
  }

  // 2. Word-level glossary fallback (single or combined known words)
  const tokens = clean.split(/\s+/).filter(Boolean)
  const hits = tokens.map(tok => WORD_GLOSSARY[tok]).filter(Boolean)
  if (hits.length > 0 && hits.length === tokens.length) {
    const out: Record<string, string> = {}
    for (const lang of MULTILINGUAL_SCRIPTS) {
      out[lang.code] = hits.map(h => h[lang.code] ?? h.en).join(' ')
    }
    return { matched: 'glossary', translations: out }
  }
  for (const tok of tokens) {
    if (WORD_GLOSSARY[tok]) {
      return { matched: 'glossary', translations: { ...WORD_GLOSSARY[tok] } }
    }
  }

  // 3. Honest fallback: keep user's exact phrase in English / custom slot without faking translations
  const fallback: Record<string, string> = {}
  for (const lang of MULTILINGUAL_SCRIPTS) {
    fallback[lang.code] = lang.code === 'en' ? input.trim() : ''
  }
  return { matched: 'custom', translations: fallback }
}

export function getLanguageMeta(code: string): LanguageMeta {
  return MULTILINGUAL_SCRIPTS.find(l => l.code === code) ?? MULTILINGUAL_SCRIPTS[0]
}
