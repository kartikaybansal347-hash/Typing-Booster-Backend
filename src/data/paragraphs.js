// Curated rich paragraphs across English and Hindi (for standard English keyboards),
// categorized across 4 difficulty tiers: easy, medium, hard, and expert.

export const LANGUAGES = {
  en: {
    id: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    badge: 'EN',
    tagline: 'Standard English vocabulary and literature'
  },
  hi: {
    id: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी (Devanagari Script)',
    flag: '🇮🇳',
    badge: 'HI',
    tagline: 'Type in Hindi Devanagari using your standard English keyboard'
  }
};

export const DIFFICULTY_CONFIGS = {
  easy: {
    id: 'easy',
    name: 'Beginner',
    label: 'Easy / Beginner',
    tagline: 'Simple words, gentle rhythm, clean flow',
    targetWpm: '20 - 45 WPM',
    description: 'Everyday common words with gentle punctuation. Ideal for beginners building hand placement, muscle memory, and confidence.',
    badgeColor: '#4ade80',
    badgeBg: 'rgba(74, 222, 128, 0.15)',
    icon: 'seedling',
    complexity: 'Low',
    punctuation: 'Basic (. ,)',
    vocabulary: 'Common 3-6 letter words',
    preview: {
      en: 'Learning how to type is like learning to play an instrument. You start slow, keep your hands on the home row, and let muscle memory guide your fingers...',
      hi: 'सुबह का समय बहुत शांत और सुहावना होता है। सूरज की किरण आते ही पेड़ों पर बैठे पंछी मीठी आवाज़ में गाने लगते हैं...'
    }
  },
  medium: {
    id: 'medium',
    name: 'Intermediate',
    label: 'Medium / Intermediate',
    tagline: 'Natural conversational prose & standard punctuation',
    targetWpm: '45 - 75 WPM',
    description: 'Realistic paragraphs covering technology, daily life, and wisdom with natural sentences, contractions, and standard punctuation.',
    badgeColor: '#e2b714',
    badgeBg: 'rgba(226, 183, 20, 0.15)',
    icon: 'zap',
    complexity: 'Standard',
    punctuation: 'Standard (. , ? \')',
    vocabulary: 'Everyday vocabulary',
    preview: {
      en: 'The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life...',
      hi: 'समय किसी का इंतज़ार नहीं करता, जो व्यक्ति समय की कद्र करता है, समय उसे सफल बनाता है...'
    }
  },
  hard: {
    id: 'hard',
    name: 'Advanced',
    label: 'Hard / Advanced',
    tagline: 'Rich vocabulary, complex syntax & literature',
    targetWpm: '75 - 100+ WPM',
    description: 'Challenging intellectual, scientific, philosophical, and poetic texts featuring sophisticated vocabulary, semicolons, and quotes.',
    badgeColor: '#f97316',
    badgeBg: 'rgba(249, 115, 22, 0.15)',
    icon: 'flame',
    complexity: 'High',
    punctuation: 'Advanced (; : — " \')',
    vocabulary: 'Rich & academic / poetic',
    preview: {
      en: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit; when confronted with relentless adversity, the stoic mind recognizes an immutable truth...',
      hi: 'लहरों से डरकर नौका पार नहीं होती, कोशिश करने वालों की कभी हार नहीं होती। नन्हीं चींटी जब दाना लेकर चलती है...'
    }
  },
  expert: {
    id: 'expert',
    name: 'Master / Pro',
    label: 'Expert / Code & Symbols',
    tagline: 'Programming syntax, numbers, symbols & braces',
    targetWpm: '90+ WPM',
    description: 'High-intensity keyboard workout with code syntax, numbers, brackets, camelCase, tongue-twisters, and special characters.',
    badgeColor: '#a855f7',
    badgeBg: 'rgba(168, 85, 247, 0.15)',
    icon: 'crown',
    complexity: 'Extreme',
    punctuation: 'Code & Special ({ } [ ] $ # = >)',
    vocabulary: 'Syntax & alphanumeric',
    preview: {
      en: 'const fetchMetrics = async (userId, options = { cache: true, retries: 3 }) => { const res = await fetch(`/api/v2/users/${userId}/stats`)...',
      hi: 'खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ, खिड़कियों के खड़कने से खड़कता है खड़क सिंह...'
    }
  }
};

export const ENGLISH_PARAGRAPHS = [
  // EASY
  {
    id: 101,
    language: 'en',
    difficulty: 'easy',
    title: 'Small Steps Every Day',
    text: "Small daily habits create big results over time. When you show up every day and do your best, you build momentum and trust in yourself. Never rush the process, because true progress happens one quiet step at a time. Stay patient and enjoy the journey."
  },
  {
    id: 102,
    language: 'en',
    difficulty: 'easy',
    title: 'The Flow of the Keys',
    text: "Learning how to type is like learning to play an instrument. You start slow, keep your hands on the home row, and let muscle memory guide your fingers. With each short practice session, words begin to flow with ease across the screen."
  },
  {
    id: 103,
    language: 'en',
    difficulty: 'easy',
    title: 'A Walk in the Woods',
    text: "Walking along a quiet path in the woods brings peace to a tired mind. The tall green trees stand like gentle guardians, and the sound of leaves underfoot creates a steady rhythm. Nature reminds us to slow down and enjoy the simple things."
  },
  {
    id: 104,
    language: 'en',
    difficulty: 'easy',
    title: 'The Magic of Books',
    text: "Reading books opens doors to new worlds and quiet places. A good story can make you smile, teach you something new, or help you understand people better. All you need is a comfortable chair, an open heart, and a curious mind."
  },
  {
    id: 105,
    language: 'en',
    difficulty: 'easy',
    title: 'The Power of Kindness',
    text: "Being a good friend means listening with care and being there when it matters most. Kind words and simple gestures can brighten someone's entire day. In a busy world, genuine connection is one of the greatest gifts we can share."
  },
  {
    id: 106,
    language: 'en',
    difficulty: 'easy',
    title: 'A Fresh Morning',
    text: "The morning sun brought a gentle warmth to the quiet room. A soft breeze moved through the open window while birds sang sweet songs outside. Taking a few deep breaths and starting your day with calm focus helps you feel ready for any challenge."
  },

  // MEDIUM
  {
    id: 201,
    language: 'en',
    difficulty: 'medium',
    title: 'Ambient Computing',
    text: "The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life. Any sufficiently advanced technology is indistinguishable from magic, opening up horizons that once seemed completely impossible to humanity. As processors grow smaller, digital tools blend effortlessly into our surroundings."
  },
  {
    id: 202,
    language: 'en',
    difficulty: 'medium',
    title: 'Clean Code',
    text: "Programs must be written for people to read, and only incidentally for machines to execute. Simplicity is prerequisite for reliability, and true craftsmanship comes from understanding how small, elegant modules compose into powerful, enduring software architectures. Clear variable names save future engineers countless hours of cognitive burden."
  },
  {
    id: 203,
    language: 'en',
    difficulty: 'medium',
    title: 'Distraction-Free Focus',
    text: "Deep work is the ability to focus without distraction on a cognitively demanding task. It is a superpower in our increasingly competitive knowledge economy, allowing those who cultivate it to quickly master hard things and produce elite results. To produce at your peak level you need to work for extended periods with full concentration."
  },
  {
    id: 204,
    language: 'en',
    difficulty: 'medium',
    title: 'Playful Experimentation',
    text: "Creativity is intelligence having fun. The most exciting breakthroughs happen at the intersection of discipline and curiosity, where rigid rules dissolve and innovative solutions emerge from playful experimentation. By cross-pollinating ideas from disparate fields, visionary thinkers discover unexpected synergies."
  },
  {
    id: 205,
    language: 'en',
    difficulty: 'medium',
    title: 'The Present Moment',
    text: "In the rush of contemporary life, we often forget that the present moment is the only time we truly possess. Focus on the gentle cadence of your breathing, the tactile sensation under your fingers, and the clarity that comes from single-minded attention. When you let go of future anxieties, genuine presence illuminates every action."
  },
  {
    id: 206,
    language: 'en',
    difficulty: 'medium',
    title: 'Courage to Continue',
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts. The road to genuine mastery is paved with countless mistakes, small adjustments, and the relentless willingness to begin again with renewed clarity and strength. Those who dare to fail miserably can achieve greatly."
  },

  // HARD
  {
    id: 301,
    language: 'en',
    difficulty: 'hard',
    title: 'The Stoic Mindset',
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit; when confronted with relentless adversity, the stoic disposition recognizes an immutable truth: we cannot dictate external circumstances, but only our cognitive appraisal and deliberate response to them; therein lies our sole sovereignty."
  },
  {
    id: 302,
    language: 'en',
    difficulty: 'hard',
    title: 'Cosmic Origins',
    text: "Somewhere, something incredible is waiting to be known. Over billions of years, ancient nuclear furnaces forged the carbon in our DNA, the iron in our blood, and the oxygen we breathe; we are a way for the universe to know itself, standing upon this pale blue dot gazing out into the boundless expanse of darkness and light."
  },
  {
    id: 303,
    language: 'en',
    difficulty: 'hard',
    title: 'The Scaffolding of Thought',
    text: "Language is not merely a passive conduit for pre-formed concepts; it is an active scaffolding that delineates our perceptual horizon, crystallizing transient impressions into structured epistemic frameworks across centuries of human discourse, philosophical contemplation, and artistic endeavor."
  },
  {
    id: 304,
    language: 'en',
    difficulty: 'hard',
    title: 'Structural Equilibrium',
    text: "Enduring architectural monuments—from classical stone cathedrals to contemporary cantilevers—demonstrate that aesthetic grace and structural integrity are not antagonistic ideals; rather, authentic beauty is the visible manifestation of equilibrium, tension, and mathematical proportion."
  },
  {
    id: 305,
    language: 'en',
    difficulty: 'hard',
    title: 'Civilization and Memory',
    text: "Words carry weight across generations, capturing the fragile joys, sorrows, triumphs, and aspirations of civilization. In every book lies an opportunity to travel across time, fathom the human condition, and decipher the quiet poetry of existence against the backdrop of transient historical epochs."
  },
  {
    id: 306,
    language: 'en',
    difficulty: 'hard',
    title: 'Silicon and Current',
    text: "With each keystroke, millions of transistors switch in harmony, translating human thought into binary currents that dance across silicon gates at the breathtaking speed of light; modern compilers optimize control flow and register allocation with mathematical rigor, transforming abstract logic into microscopic electric pulses."
  },

  // EXPERT
  {
    id: 401,
    language: 'en',
    difficulty: 'expert',
    title: 'Async API Gateway',
    text: "const fetchMetrics = async (userId, options = { cache: true, retries: 3 }) => { const res = await fetch(`/api/v2/users/${userId}/stats`, { headers: { 'Authorization': 'Bearer token_99x' } }); if (!res.ok) throw new Error(`HTTP 500: Failed [status=${res.status}]`); return await res.json(); };"
  },
  {
    id: 402,
    language: 'en',
    difficulty: 'expert',
    title: 'Kubernetes Cluster Deployment',
    text: "kubectl apply -f ./k8s/deployment.yaml --namespace=production && docker build -t service:v2.4.1 --build-arg PORT=8080 -f Dockerfile . && curl -sSL https://api.cluster.internal:9443/healthz | grep 'status: 200 OK' --line-buffered"
  },
  {
    id: 403,
    language: 'en',
    difficulty: 'expert',
    title: 'Data Pipeline Optimization',
    text: "def optimize_weights(layers: list[int], alpha: float = 0.001, epochs: int = 100) -> dict[str, float]: return {f'layer_{i}': round((w * 1.05) ** 2 - 0.02, 4) for i, w in enumerate(layers) if w > 0.0};"
  },
  {
    id: 404,
    language: 'en',
    difficulty: 'expert',
    title: 'Aggregated Revenue Schema',
    text: "SELECT u.id, u.email, COUNT(o.id) AS total_orders, ROUND(SUM(o.amount * 1.18), 2) AS gross_revenue FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE o.created_at >= '2026-01-01' AND o.status != 'CANCELLED' GROUP BY u.id HAVING total_orders >= 5 ORDER BY gross_revenue DESC;"
  },
  {
    id: 405,
    language: 'en',
    difficulty: 'expert',
    title: 'State Dispatch Reducer',
    text: "const [state, dispatch] = useReducer((prev, action) => ({ ...prev, [action.type]: action.payload, updatedAt: Date.now() }), { count: 0, isActive: false, errors: [] }); useEffect(() => { return () => clearTimeout(timerId); }, [state.count]);"
  },
  {
    id: 406,
    language: 'en',
    difficulty: 'expert',
    title: 'AVL Tree Rotation Math',
    text: "AVLTree.prototype.balance = function(node) { const balanceFactor = this.height(node.left) - this.height(node.right); if (balanceFactor > 1) { return balanceFactor.left < 0 ? this.rotateLeftRight(node) : this.rotateRight(node); } return node; };"
  }
];

export const HINDI_PARAGRAPHS = [
  // EASY
  {
    id: 1101,
    language: 'hi',
    difficulty: 'easy',
    title: 'Subah Ka Samay (सुबह का समय)',
    devanagari: "सुबह का समय बहुत शांत और सुहावना होता है। सूरज की किरण आते ही पेड़ों पर बैठे पंछी मीठी आवाज़ में गाने लगते हैं। हर दिन नए उत्साह के साथ शुरू करो और मन लगा कर काम करो।",
    text: "सुबह का समय बहुत शांत और सुहावना होता है। सूरज की किरण आते ही पेड़ों पर बैठे पंछी मीठी आवाज़ में गाने लगते हैं। हर दिन नए उत्साह के साथ शुरू करो और मन लगा कर काम करो।",
    romanText: "Subah ka samay bahut shant aur suhavana hota hai. Suraj ki kiran aate hi pedon par baithe panchi meethi aawaz me gane lagte hain. Har din naye utsah ke sath shuru karo aur man laga kar kaam karo."
  },
  {
    id: 1102,
    language: 'hi',
    difficulty: 'easy',
    title: 'Sachha Dost (सच्चा दोस्त)',
    devanagari: "एक अच्छा दोस्त जीवन का सबसे अनमोल उपहार होता है। मुश्किल समय में जो साथ निभाए वही सच्चा मित्र है। मीठी वाणी और प्रेम से हम सभी लोगों का दिल आसानी से जीत सकते हैं।",
    text: "एक अच्छा दोस्त जीवन का सबसे अनमोल उपहार होता है। मुश्किल समय में जो साथ निभाए वही सच्चा मित्र है। मीठी वाणी और प्रेम से हम सभी लोगों का दिल आसानी से जीत सकते हैं।",
    romanText: "Ek achha dost jeevan ka sabse anmol uphar hota hai. Mushkil samay me jo sath nibhaye wahi sachha mitra hai. Meethi vani aur prem se hum sabhi logon ka dil aasaani se jeet sakte hain."
  },
  {
    id: 1103,
    language: 'hi',
    difficulty: 'easy',
    title: 'Chhote Kadam (छोटे कदम)',
    devanagari: "छोटे छोटे नियमित कदम ही आगे चलकर बड़ी सफलता का रास्ता बनाते हैं। रोज़ थोड़ा थोड़ा अभ्यास करने से टाइपिंग की गति और शुद्धता दोनों में बहुत तेज़ी से सुधार आता है।",
    text: "छोटे छोटे नियमित कदम ही आगे चलकर बड़ी सफलता का रास्ता बनाते हैं। रोज़ थोड़ा थोड़ा अभ्यास करने से टाइपिंग की गति और शुद्धता दोनों में बहुत तेज़ी से सुधार आता है।",
    romanText: "Chhote chhote niyamit kadam hi aage chalkar badi safalta ka rasta banate hain. Roz thoda thoda abhyas karne se typing ki gati aur shuddhata dono me bahut tezi se sudhar aata hai."
  },
  {
    id: 1104,
    language: 'hi',
    difficulty: 'easy',
    title: 'Kitabon Ka Gyan (किताबों का ज्ञान)',
    devanagari: "किताबें पढ़ना हमारे मन को नए विचार और नयी सीख देता है। एक अच्छी पुस्तक हज़ारों दोस्तों के बराबर होती है जो हमें सही और गलत का रास्ता दिखाती है।",
    text: "किताबें पढ़ना हमारे मन को नए विचार और नयी सीख देता है। एक अच्छी पुस्तक हज़ारों दोस्तों के बराबर होती है जो हमें सही और गलत का रास्ता दिखाती है।",
    romanText: "Kitaben padhna hamare man ko naye vichar aur nayi sikh deta hai. Ek achhi pustak hazaron dosto ke barabar hoti hai jo hame sahi aur galat ka rasta dikhati hai."
  },
  {
    id: 1105,
    language: 'hi',
    difficulty: 'easy',
    title: 'Prakriti Aur Shanti (प्रकृति और शांति)',
    devanagari: "नदियों का कल कल बहता पानी और ऊंचे पहाड़ हमें शांति का अनुभव करवाते हैं। प्रकृति के साथ बिताया हुआ हर एक पल हमारे तन और मन को ताज़गी से भर देता है।",
    text: "नदियों का कल कल बहता पानी और ऊंचे पहाड़ हमें शांति का अनुभव करवाते हैं। प्रकृति के साथ बिताया हुआ हर एक पल हमारे तन और मन को ताज़गी से भर देता है।",
    romanText: "Nadiyon ka kal kal behta pani aur unche pahaad hume shanti ka anubhav karwate hain. Prakriti ke sath bitaya hua har ek pal hamare tan aur man ko taazgi se bhar deta hai."
  },
  {
    id: 1106,
    language: 'hi',
    difficulty: 'easy',
    title: 'Muskaan Ki Taqat (मुस्कान की ताक़त)',
    devanagari: "चेहरे पर एक प्यारी सी मुस्कान रखने से मुश्किल से मुश्किल काम भी आसान लगने लगता है। खुशी बांटने से बढ़ती है और दुःख बताने से कम होता है।",
    text: "चेहरे पर एक प्यारी सी मुस्कान रखने से मुश्किल से मुश्किल काम भी आसान लगने लगता है। खुशी बांटने से बढ़ती है और दुःख बताने से कम होता है।",
    romanText: "Chehre par ek pyari si muskaan rakhne se mushkil se mushkil kaam bhi aasan lagne lagta hai. Khushi bantne se badhti hai aur dukh batane se kam hota hai."
  },

  // MEDIUM
  {
    id: 1201,
    language: 'hi',
    difficulty: 'medium',
    title: 'Samay Ka Mahatva (समय का महत्व)',
    devanagari: "समय किसी का इंतज़ार नहीं करता, जो व्यक्ति समय की कद्र करता है, समय उसे सफल बनाता है। बीत गया समय कभी वापस नहीं आता, इसलिए प्रत्येक पल का सदुपयोग करना चाहिए। अनुशासन और लगन से कोई भी लक्ष्य प्राप्त किया जा सकता है।",
    text: "समय किसी का इंतज़ार नहीं करता, जो व्यक्ति समय की कद्र करता है, समय उसे सफल बनाता है। बीत गया समय कभी वापस नहीं आता, इसलिए प्रत्येक पल का सदुपयोग करना चाहिए। अनुशासन और लगन से कोई भी लक्ष्य प्राप्त किया जा सकता है।",
    romanText: "Samay kisi ka intezar nahi karta, jo vyakti samay ki kadr karta hai, samay use safal banata hai. Beet gaya samay kabhi wapas nahi aata, isliye pratyek pal ka sadupyog karna chahiye. Anushasan aur lagan se koi bhi lakshya prapt kiya ja sakta hai."
  },
  {
    id: 1202,
    language: 'hi',
    difficulty: 'medium',
    title: 'Kadi Mehnat (कड़ी मेहनत और सफलता)',
    devanagari: "सफलता का कोई छोटा रास्ता नहीं होता, परिश्रम ही इसकी सच्ची कुंजी है। किस्मत के भरोसे बैठने वाले हमेशा पीछे रह जाते हैं, जबकि निरंतर मेहनत करने वाले लोग हर मुश्किल पर विजय पाते हैं। विश्वास और धैर्य से सब संभव है।",
    text: "सफलता का कोई छोटा रास्ता नहीं होता, परिश्रम ही इसकी सच्ची कुंजी है। किस्मत के भरोसे बैठने वाले हमेशा पीछे रह जाते हैं, जबकि निरंतर मेहनत करने वाले लोग हर मुश्किल पर विजय पाते हैं। विश्वास और धैर्य से सब संभव है।",
    romanText: "Safalta ka koi chhota rasta nahi hota, parishram hi iski sachhi kunji hai. Kismat ke bharose baithne wale hamesha pichhe reh jate hain, jabki nirantar mehnat karne wale log har mushkil par vijay paate hain. Vishwas aur dhairya se sab sambhav hai."
  },
  {
    id: 1203,
    language: 'hi',
    difficulty: 'medium',
    title: 'Bharat Ki Dharohar (भारत की धरोहर)',
    devanagari: "भारत एक अनोखा और गौरवशाली देश है जहाँ विभिन्न धर्मों, भाषाओं और संस्कृतियों के लोग आपसी सद्भाव के साथ रहते हैं। यहाँ की प्राचीन संस्कृति, योग, और आध्यात्मिक ज्ञान पूरे विश्व में आदर की दृष्टि से देखे जाते हैं।",
    text: "भारत एक अनोखा और गौरवशाली देश है जहाँ विभिन्न धर्मों, भाषाओं और संस्कृतियों के लोग आपसी सद्भाव के साथ रहते हैं। यहाँ की प्राचीन संस्कृति, योग, और आध्यात्मिक ज्ञान पूरे विश्व में आदर की दृष्टि से देखे जाते हैं।",
    romanText: "Bharat ek anokha aur gauravshali desh hai jahan vibhinn dharmo, bhashao aur sanskritiyo ke log aapsi sadbhav ke sath rehte hain. Yahan ki pracheen sanskriti, yoga, aur adhyatmik gyan pure vishwa me aadar ki drishti se dekhe jaate hain."
  },
  {
    id: 1204,
    language: 'hi',
    difficulty: 'medium',
    title: 'Dhairya Aur Sahas (धैर्य और साहस)',
    devanagari: "कठिन परिस्थितियों में घबराना नहीं बल्कि साहस के साथ समाधान खोजना ही सच्ची समझदारी है। जब रास्ते बंद होते दिखें, तभी नयी दिशा का जन्म होता है। अपनी शक्तियों पर भरोसा रखें और आगे बढ़ें।",
    text: "कठिन परिस्थितियों में घबराना नहीं बल्कि साहस के साथ समाधान खोजना ही सच्ची समझदारी है। जब रास्ते बंद होते दिखें, तभी नयी दिशा का जन्म होता है। अपनी शक्तियों पर भरोसा रखें और आगे बढ़ें।",
    romanText: "Kathin paristhitiyon me ghabrana nahi balki sahas ke sath samadhan khojna hi sachhi samajhdari hai. Jab raste band hote dikhein, tabhi nayi disha ka janm hota hai. Apni shaktiyon par bharosa rakhein aur aage badhein."
  },
  {
    id: 1205,
    language: 'hi',
    difficulty: 'medium',
    title: 'Digital Bharat (डिजिटल भारत)',
    devanagari: "तकनीक ने मानव जीवन को बेहद आसान और तेज़ बना दिया है। घर बैठे इंटरनेट की मदद से ज्ञान प्राप्त करना और दूर बैठे अपनों से जुड़ना अब आम बात हो गयी है। हमें तकनीक का उपयोग सामाजिक विकास के लिए करना चाहिए।",
    text: "तकनीक ने मानव जीवन को बेहद आसान और तेज़ बना दिया है। घर बैठे इंटरनेट की मदद से ज्ञान प्राप्त करना और दूर बैठे अपनों से जुड़ना अब आम बात हो गयी है। हमें तकनीक का उपयोग सामाजिक विकास के लिए करना चाहिए।",
    romanText: "Takneek ne manav jeevan ko behad aasan aur tej bana diya hai. Ghar baithe internet ki madad se gyan prapt karna aur door baithe apno se judna ab aam baat ho gayi hai. Hamen takneek ka upyog samajik vikas ke liye karna chahiye."
  },
  {
    id: 1206,
    language: 'hi',
    difficulty: 'medium',
    title: 'Sikhte Rehna (सीखते रहना)',
    devanagari: "ज़िंदगी में सीखने की कोई उम्र नहीं होती। जो व्यक्ति हमेशा नयी चीज़ें सीखने के लिए उत्सुक रहता है, उसका दिमाग हमेशा सक्रिय और युवा बना रहता है। गलतियों से सीखना ही सबसे बड़ा अनुभव है।",
    text: "ज़िंदगी में सीखने की कोई उम्र नहीं होती। जो व्यक्ति हमेशा नयी चीज़ें सीखने के लिए उत्सुक रहता है, उसका दिमाग हमेशा सक्रिय और युवा बना रहता है। गलतियों से सीखना ही सबसे बड़ा अनुभव है।",
    romanText: "Zindagi me seekhne ki koi umar nahi hoti. Jo vyakti hamesha nayi cheezein seekhne ke liye utsuk rehta hai, uska dimag hamesha sakriya aur yuva bana rehta hai. Galtiyon se sikhna hi sabse bada anubhav hai."
  },

  // HARD
  {
    id: 1301,
    language: 'hi',
    difficulty: 'hard',
    title: 'Harivansh Rai Bachchan (कोशिश करने वालों की हार नहीं होती)',
    devanagari: "लहरों से डरकर नौका पार नहीं होती, कोशिश करने वालों की कभी हार नहीं होती। नन्हीं चींटी जब दाना लेकर चलती है, चढ़ती दीवारों पर सौ बार फिसलती है; मन का विश्वास रगों में साहस भरता है, चढ़कर गिरना, गिरकर चढ़ना न अखरता है; आखिर उसकी मेहनत बेकार नहीं होती।",
    text: "लहरों से डरकर नौका पार नहीं होती, कोशिश करने वालों की कभी हार नहीं होती। नन्हीं चींटी जब दाना लेकर चलती है, चढ़ती दीवारों पर सौ बार फिसलती है; मन का विश्वास रगों में साहस भरता है, चढ़कर गिरना, गिरकर चढ़ना न अखरता है; आखिर उसकी मेहनत बेकार नहीं होती।",
    romanText: "Lehron se darkar nauka paar nahi hoti, koshish karne walon ki kabhi haar nahi hoti. Nanhi cheenti jab dana lekar chalti hai, chadhti deewaron par sau baar fisalti hai; man ka vishwas ragon me sahas bharta hai, chadhkar girna, girkar chadhna na akharta hai; aakhir uski mehnat bekar nahi hoti."
  },
  {
    id: 1302,
    language: 'hi',
    difficulty: 'hard',
    title: 'Man Ke Jeete Jeet (मन के जीते जीत)',
    devanagari: "मन के हारे हार है, मन के जीते जीत; जब तक मनुष्य आत्मविश्वास से परिपूर्ण है, विश्व की कोई भी चुनौती उसे पराजित नहीं कर सकती। दृढ़ संकल्प और श्रम से असंभव को भी संभव में बदला जा सकता है; यही महान व्यक्तियों के जीवन का मूल मंत्र रहा है।",
    text: "मन के हारे हार है, मन के जीते जीत; जब तक मनुष्य आत्मविश्वास से परिपूर्ण है, विश्व की कोई भी चुनौती उसे पराजित नहीं कर सकती। दृढ़ संकल्प और श्रम से असंभव को भी संभव में बदला जा सकता है; यही महान व्यक्तियों के जीवन का मूल मंत्र रहा है।",
    romanText: "Man ke hare haar hai, man ke jeete jeet; jab tak manushya aatmavishwas se paripurna hai, vishwa ki koi bhi chunauti use parajit nahi kar sakti. Dridh sankalp aur shram se asambhav ko bhi sambhav me badla ja sakta hai; yahi mahan vyaktiyon ke jivan ka mool mantra raha hai."
  },
  {
    id: 1303,
    language: 'hi',
    difficulty: 'hard',
    title: 'Prakriti Ka Shashwat Niyam (प्रकृति का शाश्वत नियम)',
    devanagari: "प्रकृति का नियम परिवर्तन है; ऋतुओं का चक्र, सूर्योदय और सूर्यास्त हमें यह सिखाते हैं कि अंधकार चाहे कितना भी सघन हो, उजाले का आगमन निश्चित है। धैर्य, संयम और संतुलन ही समस्त सृष्टि के अस्तित्व का आधार हैं।",
    text: "प्रकृति का नियम परिवर्तन है; ऋतुओं का चक्र, सूर्योदय और सूर्यास्त हमें यह सिखाते हैं कि अंधकार चाहे कितना भी सघन हो, उजाले का आगमन निश्चित है। धैर्य, संयम और संतुलन ही समस्त सृष्टि के अस्तित्व का आधार हैं।",
    romanText: "Prakriti ka niyam parivartan hai; rituo ka chakra, suryoday aur suryast hamen yah sikhate hain ki andhkar chahe kitna bhi saghan ho, ujaale ka aagman nishchit hai. Dhairya, sanyam aur santulan hi samast srishti ke astitva ka aadhar hain."
  },
  {
    id: 1304,
    language: 'hi',
    difficulty: 'hard',
    title: 'Sahitya Aur Chetna (साहित्य और चेतना)',
    devanagari: "साहित्य समाज का दर्पण होता है; प्रत्येक युग की वेदना, आशा और आकांक्षा साहित्य के माध्यम से ही अनंतकाल तक जीवित रहती हैं। शब्दों की शक्ति किसी भी अस्त्र से तीव्र होती है, जो मानव चेतना में क्रांति ला सकती है।",
    text: "साहित्य समाज का दर्पण होता है; प्रत्येक युग की वेदना, आशा और आकांक्षा साहित्य के माध्यम से ही अनंतकाल तक जीवित रहती हैं। शब्दों की शक्ति किसी भी अस्त्र से तीव्र होती है, जो मानव चेतना में क्रांति ला सकती है।",
    romanText: "Sahitya samaj ka darpan hota hai; pratyek yug ki vedna, aasha aur aakanksha sahitya ke madhyam se hi anantkaal tak jeevit rehti hain. Shabdon ki shakti kisi bhi astra se teevra hoti hai, jo manav chetna me kranti la sakti hai."
  },
  {
    id: 1305,
    language: 'hi',
    difficulty: 'hard',
    title: 'Nishkam Karma (निष्काम कर्म)',
    devanagari: "कर्मण्ये वाधिकारस्ते मा फलेषु कदाचन; कर्म करो और फल की चिंता मत करो। निष्काम कर्म ही मनुष्य को बंधनों से मुक्त करके आत्मिक शांति प्रदान करता है; जब संकल्प शुद्ध हो, तो हर प्रयास सार्थक सिद्ध होता है।",
    text: "कर्मण्ये वाधिकारस्ते मा फलेषु कदाचन; कर्म करो और फल की चिंता मत करो। निष्काम कर्म ही मनुष्य को बंधनों से मुक्त करके आत्मिक शांति प्रदान करता है; जब संकल्प शुद्ध हो, तो हर प्रयास सार्थक सिद्ध होता है।",
    romanText: "Karmanye vadhikaraste ma phaleshu kadachana; karma karo aur fal ki chinta mat karo. Nishkam karm hi manushya ko bandhano se mukt karke aatmik shanti pradan karta hai; jab sankalp shuddh ho, to har prayaas sarthak siddha hota hai."
  },
  {
    id: 1306,
    language: 'hi',
    difficulty: 'hard',
    title: 'Aatmanirikshan (आत्मनिरीक्षण)',
    devanagari: "आत्म-चिंतन ही ज्ञानार्जन की चरम सीमा है। बाहरी आकर्षण क्षणिक होते हैं, किंतु आंतरिक शांति चिर-स्थायी होती है; विवेकशील व्यक्ति वही है जो सत्य और मिथ्या के भेद को पहचान कर आत्मनिरीक्षण करे।",
    text: "आत्म-चिंतन ही ज्ञानार्जन की चरम सीमा है। बाहरी आकर्षण क्षणिक होते हैं, किंतु आंतरिक शांति चिर-स्थायी होती है; विवेकशील व्यक्ति वही है जो सत्य और मिथ्या के भेद को पहचान कर आत्मनिरीक्षण करे।",
    romanText: "Aatm-chintan hi gyanaarjan ki charam seema hai. Bahari aakarshan kshanik hote hain, kintu aantarik shanti chir-sthayi hoti hai; vivekshiil vyakti wahi hai jo satya aur mithya ke bhed ko pehchan kar aatmanirikshan kare."
  },

  // EXPERT
  {
    id: 1401,
    language: 'hi',
    difficulty: 'expert',
    title: 'Khadak Singh Tongue Twister (खड़क सिंह)',
    devanagari: "खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ, खिड़कियों के खड़कने से खड़कता है खड़क सिंह; चंदू के चाचा ने चंदू की चाची को चाँदनी चौक में चाँदी की चम्मच से चटनी चटाई; पक्के पेड़ पर पका पपीता, पका पेड़ या पका पपीता।",
    text: "खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ, खिड़कियों के खड़कने से खड़कता है खड़क सिंह; चंदू के चाचा ने चंदू की चाची को चाँदनी चौक में चाँदी की चम्मच से चटनी चटाई; पक्के पेड़ पर पका पपीता, पका पेड़ या पका पपीता।",
    romanText: "Khadak Singh ke khadakne se khadakti hain khidkiyan, khidkiyo ke khadakne se khadakta hai Khadak Singh; Chandu ke chacha ne Chandu ki chachi ko Chandni Chowk me chandi ki chammach se chatni chatai; pakke ped par paka papita, paka ped ya paka papita."
  },
  {
    id: 1402,
    language: 'hi',
    difficulty: 'expert',
    title: 'Digital Bharat 2026 (डिजिटल भारत 2026)',
    devanagari: "आधुनिक भारत में Digital India, UPI payments और AI technology ने 100% क्रांति ला दी है; year 2026 तक हर गाँव high-speed 5G network से जुड़ जाएगा: 'Vasudhaiva Kutumbakam' ki dharana ab global digital network me sakar ho rahi hai!",
    text: "आधुनिक भारत में Digital India, UPI payments और AI technology ने 100% क्रांति ला दी है; year 2026 तक हर गाँव high-speed 5G network से जुड़ जाएगा: 'Vasudhaiva Kutumbakam' ki dharana ab global digital network me sakar ho rahi hai!",
    romanText: "Adhunik Bharat me Digital India, UPI payments aur AI technology ne 100% kranti la di hai; year 2026 tak har gaon high-speed 5G network se jud jayega: 'Vasudhaiva Kutumbakam' ki dharana ab global digital network me sakar ho rahi hai!"
  },
  {
    id: 1403,
    language: 'hi',
    difficulty: 'expert',
    title: 'Sanskritik Vaidik Sprint (वैदिक परंपरा)',
    devanagari: "प्राचीन वैदिक परंपरा में सूर्य-नमस्कार, प्राणायाम और ध्यान द्वारा शारीरिक-मानसिक शुद्धि की जाती थी; 'Aum Shanti Shanti Shanti' ke uccharan se sakaratmak tarangein utpanna hoti hain jo hriday ko urjavan banati hain.",
    text: "प्राचीन वैदिक परंपरा में सूर्य-नमस्कार, प्राणायाम और ध्यान द्वारा शारीरिक-मानसिक शुद्धि की जाती थी; 'Aum Shanti Shanti Shanti' ke uccharan se sakaratmak tarangein utpanna hoti hain jo hriday ko urjavan banati hain.",
    romanText: "Pracheen Vaidik parampara me Surya-namaskar, Pranayama aur Dhyana dwara sharirik-manasik shuddhi ki jati thi; 'Aum Shanti Shanti Shanti' ke uccharan se sakaratmak tarangein utpanna hoti hain jo hriday ko urjavan banati hain."
  },
  {
    id: 1404,
    language: 'hi',
    difficulty: 'expert',
    title: 'Satyamev Jayate (सत्यमेव जयते 100%)',
    devanagari: "सत्यमेव जयते नानृतम्: सत्य की ही विजय होती है, असत्य की नहीं; 24 घंटे में हर व्यक्ति को 86,400 seconds मिलते हैं, जो इनका 100% सदुपयोग करता है वही इतिहास रचता है: 'Utthishthata Jagrata Prapya Varan Nibodhata'!",
    text: "सत्यमेव जयते नानृतम्: सत्य की ही विजय होती है, असत्य की नहीं; 24 घंटे में हर व्यक्ति को 86,400 seconds मिलते हैं, जो इनका 100% सदुपयोग करता है वही इतिहास रचता है: 'Utthishthata Jagrata Prapya Varan Nibodhata'!",
    romanText: "Satyamev Jayate Nanritam: satya ki hi vijay hoti hai, asatya ki nahi; 24 ghante me har vyakti ko 86,400 seconds milte hain, jo inka 100% sadupyog karta hai wahi itihas rachata hai: 'Utthishthata Jagrata Prapya Varan Nibodhata'!"
  },
  {
    id: 1405,
    language: 'hi',
    difficulty: 'expert',
    title: 'Titli Udi Rapid Rhyme (तितली उड़ी)',
    devanagari: "तितली उड़ी बस पर चढ़ी, सीट न मिली तो रोने लगी; ड्राइवर ने कहा 'आजा मेरे पास', तितली बोली 'ना बाबा ना, मेरा घर है पास'! 99.9% mushkilon ka samna muskurahat ke sath karna hi shreshth manushya ki pehchan hai.",
    text: "तितली उड़ी बस पर चढ़ी, सीट न मिली तो रोने लगी; ड्राइवर ने कहा 'आजा मेरे पास', तितली बोली 'ना बाबा ना, मेरा घर है पास'! 99.9% mushkilon ka samna muskurahat ke sath karna hi shreshth manushya ki pehchan hai.",
    romanText: "Titli udi bus par chadhi, seat na mili to rone lagi; driver ne kaha 'aaja mere paas', titli boli 'na baba na, mera ghar hai paas'! 99.9% mushkilon ka samna muskurahat ke sath karna hi shreshth manushya ki pehchan hai."
  },
  {
    id: 1406,
    language: 'hi',
    difficulty: 'expert',
    title: 'Sankalp Formula (संकल्प फॉर्मूला)',
    devanagari: "जो रास्ते कठिन होते हैं, उन्हीं की मंज़िल सबसे खूबसूरत होती है; fail hona asafalta nahi, balki prayaas na karna asafalta hai. 99% mehnat + 1% kismat = 100% safalta: hamesha apne prayason par vishwas rakhein.",
    text: "जो रास्ते कठिन होते हैं, उन्हीं की मंज़िल सबसे खूबसूरत होती है; fail hona asafalta nahi, balki prayaas na karna asafalta hai. 99% mehnat + 1% kismat = 100% safalta: hamesha apne prayason par vishwas rakhein.",
    romanText: "Jo raste kathin hote hain, unhi ki manzil sabse khubsurat hoti hai; fail hona asafalta nahi, balki prayaas na karna asafalta hai. 99% mehnat + 1% kismat = 100% safalta: hamesha apne prayason par vishwas rakhein."
  }
];

export function getParagraphsByDifficulty(difficulty = 'medium', language = 'en') {
  const pool = language === 'hi' ? HINDI_PARAGRAPHS : ENGLISH_PARAGRAPHS;
  const filtered = pool.filter(p => p.difficulty === difficulty);
  return filtered.length > 0 ? filtered : pool;
}

export function getRandomParagraph(difficulty = 'medium', language = 'en', excludeId = null) {
  // Support if someone calls (difficulty, excludeId)
  let lang = language;
  let exc = excludeId;
  if (typeof language === 'number') {
    exc = language;
    lang = 'en';
  }

  const pool = getParagraphsByDifficulty(difficulty, lang);
  let candidates = pool;
  if (exc) {
    const withoutExclude = pool.filter(p => p.id !== exc);
    if (withoutExclude.length > 0) {
      candidates = withoutExclude;
    }
  }
  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex] || pool[0];
}
