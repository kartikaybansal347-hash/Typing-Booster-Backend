// Curated rich paragraphs across 4 difficulty tiers: easy, medium, hard, and expert.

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
    preview: 'Learning how to type is like learning to play an instrument. You start slow, keep your hands on the home row, and let muscle memory guide your fingers...'
  },
  medium: {
    id: 'medium',
    name: 'Intermediate',
    label: 'Medium / Intermediate',
    tagline: 'Natural conversational prose & standard punctuation',
    targetWpm: '45 - 75 WPM',
    description: 'Realistic paragraphs covering technology, daily life, and science with natural sentences, contractions, and standard punctuation.',
    badgeColor: '#e2b714',
    badgeBg: 'rgba(226, 183, 20, 0.15)',
    icon: 'zap',
    complexity: 'Standard',
    punctuation: 'Standard (. , ? \')',
    vocabulary: 'Everyday vocabulary',
    preview: 'The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life...'
  },
  hard: {
    id: 'hard',
    name: 'Advanced',
    label: 'Hard / Advanced',
    tagline: 'Rich vocabulary, complex syntax & literature',
    targetWpm: '75 - 100+ WPM',
    description: 'Challenging intellectual, scientific, and literary texts featuring sophisticated vocabulary, semicolons, dashes, and quotes.',
    badgeColor: '#f97316',
    badgeBg: 'rgba(249, 115, 22, 0.15)',
    icon: 'flame',
    complexity: 'High',
    punctuation: 'Advanced (; : — " \')',
    vocabulary: 'Rich & academic',
    preview: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit; when confronted with relentless adversity, the stoic mind recognizes an immutable truth...'
  },
  expert: {
    id: 'expert',
    name: 'Master / Pro',
    label: 'Expert / Code & Symbols',
    tagline: 'Programming syntax, numbers, symbols & braces',
    targetWpm: '90+ WPM',
    description: 'High-intensity keyboard workout with code syntax, numbers, brackets, camelCase, and special characters. For keyboard ninjas and developers.',
    badgeColor: '#a855f7',
    badgeBg: 'rgba(168, 85, 247, 0.15)',
    icon: 'crown',
    complexity: 'Extreme',
    punctuation: 'Code & Special ({ } [ ] $ # = >)',
    vocabulary: 'Syntax & alphanumeric',
    preview: 'const fetchMetrics = async (userId, options = { cache: true, retries: 3 }) => { const res = await fetch(`/api/v2/users/${userId}/stats`)...'
  }
};

export const PARAGRAPHS = [
  // ==========================================
  // EASY / BEGINNER PARAGRAPHS
  // ==========================================
  {
    id: 101,
    difficulty: 'easy',
    category: 'Habits',
    title: 'Small Steps Every Day',
    text: "Small daily habits create big results over time. When you show up every day and do your best, you build momentum and trust in yourself. Never rush the process, because true progress happens one quiet step at a time. Stay patient and enjoy the journey."
  },
  {
    id: 102,
    difficulty: 'easy',
    category: 'Typing',
    title: 'The Flow of the Keys',
    text: "Learning how to type is like learning to play an instrument. You start slow, keep your hands on the home row, and let muscle memory guide your fingers. With each short practice session, words begin to flow with ease across the screen."
  },
  {
    id: 103,
    difficulty: 'easy',
    category: 'Nature',
    title: 'A Walk in the Woods',
    text: "Walking along a quiet path in the woods brings peace to a tired mind. The tall green trees stand like gentle guardians, and the sound of leaves underfoot creates a steady rhythm. Nature reminds us to slow down and enjoy the simple things."
  },
  {
    id: 104,
    difficulty: 'easy',
    category: 'Reading',
    title: 'The Magic of Books',
    text: "Reading books opens doors to new worlds and quiet places. A good story can make you smile, teach you something new, or help you understand people better. All you need is a comfortable chair, an open heart, and a curious mind."
  },
  {
    id: 105,
    difficulty: 'easy',
    category: 'Kindness',
    title: 'The Power of Kindness',
    text: "Being a good friend means listening with care and being there when it matters most. Kind words and simple gestures can brighten someone's entire day. In a busy world, genuine connection is one of the greatest gifts we can share."
  },
  {
    id: 106,
    difficulty: 'easy',
    category: 'Morning',
    title: 'A Fresh Morning',
    text: "The morning sun brought a gentle warmth to the quiet room. A soft breeze moved through the open window while birds sang sweet songs outside. Taking a few deep breaths and starting your day with calm focus helps you feel ready for any challenge."
  },

  // ==========================================
  // MEDIUM / INTERMEDIATE PARAGRAPHS
  // ==========================================
  {
    id: 201,
    difficulty: 'medium',
    category: 'Technology',
    title: 'Ambient Computing',
    text: "The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life. Any sufficiently advanced technology is indistinguishable from magic, opening up horizons that once seemed completely impossible to humanity. As processors grow smaller, digital tools blend effortlessly into our surroundings."
  },
  {
    id: 202,
    difficulty: 'medium',
    category: 'Programming',
    title: 'Clean Code',
    text: "Programs must be written for people to read, and only incidentally for machines to execute. Simplicity is prerequisite for reliability, and true craftsmanship comes from understanding how small, elegant modules compose into powerful, enduring software architectures. Clear variable names save future engineers countless hours of cognitive burden."
  },
  {
    id: 203,
    difficulty: 'medium',
    category: 'Deep Work',
    title: 'Distraction-Free Focus',
    text: "Deep work is the ability to focus without distraction on a cognitively demanding task. It is a superpower in our increasingly competitive knowledge economy, allowing those who cultivate it to quickly master hard things and produce elite results. To produce at your peak level you need to work for extended periods with full concentration."
  },
  {
    id: 204,
    difficulty: 'medium',
    category: 'Creativity',
    title: 'Playful Experimentation',
    text: "Creativity is intelligence having fun. The most exciting breakthroughs happen at the intersection of discipline and curiosity, where rigid rules dissolve and innovative solutions emerge from playful experimentation. By cross-pollinating ideas from disparate fields, visionary thinkers discover unexpected synergies."
  },
  {
    id: 205,
    difficulty: 'medium',
    category: 'Mindfulness',
    title: 'The Present Moment',
    text: "In the rush of contemporary life, we often forget that the present moment is the only time we truly possess. Focus on the gentle cadence of your breathing, the tactile sensation under your fingers, and the clarity that comes from single-minded attention. When you let go of future anxieties, genuine presence illuminates every action."
  },
  {
    id: 206,
    difficulty: 'medium',
    category: 'Perseverance',
    title: 'Courage to Continue',
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts. The road to genuine mastery is paved with countless mistakes, small adjustments, and the relentless willingness to begin again with renewed clarity and strength. Those who dare to fail miserably can achieve greatly."
  },

  // ==========================================
  // HARD / ADVANCED PARAGRAPHS
  // ==========================================
  {
    id: 301,
    difficulty: 'hard',
    category: 'Philosophy',
    title: 'The Stoic Mindset',
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit; when confronted with relentless adversity, the stoic disposition recognizes an immutable truth: we cannot dictate external circumstances, but only our cognitive appraisal and deliberate response to them; therein lies our sole sovereignty."
  },
  {
    id: 302,
    difficulty: 'hard',
    category: 'Science',
    title: 'Cosmic Origins',
    text: "Somewhere, something incredible is waiting to be known. Over billions of years, ancient nuclear furnaces forged the carbon in our DNA, the iron in our blood, and the oxygen we breathe; we are a way for the universe to know itself, standing upon this pale blue dot gazing out into the boundless expanse of darkness and light."
  },
  {
    id: 303,
    difficulty: 'hard',
    category: 'Linguistics',
    title: 'The Scaffolding of Thought',
    text: "Language is not merely a passive conduit for pre-formed concepts; it is an active scaffolding that delineates our perceptual horizon, crystallizing transient impressions into structured epistemic frameworks across centuries of human discourse, philosophical contemplation, and artistic endeavor."
  },
  {
    id: 304,
    difficulty: 'hard',
    category: 'Architecture',
    title: 'Structural Equilibrium',
    text: "Enduring architectural monuments—from classical stone cathedrals to contemporary cantilevers—demonstrate that aesthetic grace and structural integrity are not antagonistic ideals; rather, authentic beauty is the visible manifestation of equilibrium, tension, and mathematical proportion."
  },
  {
    id: 305,
    difficulty: 'hard',
    category: 'Literature',
    title: 'Civilization and Memory',
    text: "Words carry weight across generations, capturing the fragile joys, sorrows, triumphs, and aspirations of civilization. In every book lies an opportunity to travel across time, fathom the human condition, and decipher the quiet poetry of existence against the backdrop of transient historical epochs."
  },
  {
    id: 306,
    difficulty: 'hard',
    category: 'Computing',
    title: 'Silicon and Current',
    text: "With each keystroke, millions of transistors switch in harmony, translating human thought into binary currents that dance across silicon gates at the breathtaking speed of light; modern compilers optimize control flow and register allocation with mathematical rigor, transforming abstract logic into microscopic electric pulses."
  },

  // ==========================================
  // EXPERT / CODE & SYMBOLS PARAGRAPHS
  // ==========================================
  {
    id: 401,
    difficulty: 'expert',
    category: 'JavaScript',
    title: 'Async API Gateway',
    text: "const fetchMetrics = async (userId, options = { cache: true, retries: 3 }) => { const res = await fetch(`/api/v2/users/${userId}/stats`, { headers: { 'Authorization': 'Bearer token_99x' } }); if (!res.ok) throw new Error(`HTTP 500: Failed [status=${res.status}]`); return await res.json(); };"
  },
  {
    id: 402,
    difficulty: 'expert',
    category: 'DevOps',
    title: 'Kubernetes Cluster Deployment',
    text: "kubectl apply -f ./k8s/deployment.yaml --namespace=production && docker build -t service:v2.4.1 --build-arg PORT=8080 -f Dockerfile . && curl -sSL https://api.cluster.internal:9443/healthz | grep 'status: 200 OK' --line-buffered"
  },
  {
    id: 403,
    difficulty: 'expert',
    category: 'Python',
    title: 'Data Pipeline Optimization',
    text: "def optimize_weights(layers: list[int], alpha: float = 0.001, epochs: int = 100) -> dict[str, float]: return {f'layer_{i}': round((w * 1.05) ** 2 - 0.02, 4) for i, w in enumerate(layers) if w > 0.0};"
  },
  {
    id: 404,
    difficulty: 'expert',
    category: 'SQL',
    title: 'Aggregated Revenue Schema',
    text: "SELECT u.id, u.email, COUNT(o.id) AS total_orders, ROUND(SUM(o.amount * 1.18), 2) AS gross_revenue FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE o.created_at >= '2026-01-01' AND o.status != 'CANCELLED' GROUP BY u.id HAVING total_orders >= 5 ORDER BY gross_revenue DESC;"
  },
  {
    id: 405,
    difficulty: 'expert',
    category: 'React',
    title: 'State Dispatch Reducer',
    text: "const [state, dispatch] = useReducer((prev, action) => ({ ...prev, [action.type]: action.payload, updatedAt: Date.now() }), { count: 0, isActive: false, errors: [] }); useEffect(() => { return () => clearTimeout(timerId); }, [state.count]);"
  },
  {
    id: 406,
    difficulty: 'expert',
    category: 'Algorithms',
    title: 'AVL Tree Rotation Math',
    text: "AVLTree.prototype.balance = function(node) { const balanceFactor = this.height(node.left) - this.height(node.right); if (balanceFactor > 1) { return balanceFactor.left < 0 ? this.rotateLeftRight(node) : this.rotateRight(node); } return node; };"
  }
];

export function getParagraphsByDifficulty(difficulty = 'medium') {
  const filtered = PARAGRAPHS.filter(p => p.difficulty === difficulty);
  return filtered.length > 0 ? filtered : PARAGRAPHS;
}

export function getRandomParagraph(difficulty = 'medium', excludeId = null) {
  let pool = getParagraphsByDifficulty(difficulty);
  if (excludeId) {
    const withoutExclude = pool.filter(p => p.id !== excludeId);
    if (withoutExclude.length > 0) {
      pool = withoutExclude;
    }
  }
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || PARAGRAPHS[0];
}
