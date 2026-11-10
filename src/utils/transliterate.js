import { krutiDevToUnicode } from '@bharattype/hindi-transliteration/dist/krutidevToUnicode.js';

/**
 * English to Hindi Devanagari Transliteration Engine
 * Converts QWERTY English keystrokes into authentic Devanagari script in real-time.
 */

export const HINDI_INPUT_MODES = {
  PHONETIC: 'phonetic',
  KRUTI_DEV_010: 'krutidev010'
};

// Initialize grapheme segmenter for aksharas
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('hi', { granularity: 'grapheme' })
  : null;

/**
 * Split a word into visual grapheme clusters (aksharas / syllables).
 * In Hindi: 'नमस्ते' -> ['न', 'म', 'स्ते'], 'समय' -> ['स', 'म', 'य'], 'किसी' -> ['कि', 'सी'].
 * In English: 'hello' -> ['h', 'e', 'l', 'l', 'o'].
 */
export function splitGraphemes(text) {
  if (!text) return [];
  if (segmenter) {
    return [...segmenter.segment(text)].map(s => s.segment);
  }
  return text.split('');
}

/**
 * Check if a string contains Hindi Devanagari characters
 */
export function isDevanagari(text) {
  return /[\u0900-\u097F]/.test(text || '');
}

/**
 * Separate base word and trailing punctuation (।, ., ,, ?, !, ;, :)
 */
export function splitPunctuation(str) {
  const match = (str || '').match(/^(.*?)([।,?!;.:]*)$/);
  return {
    base: match ? match[1] : (str || ''),
    punct: match ? match[2] : ''
  };
}

// Phonetic consonant mappings
const CONSONANTS = [
  ['chh', 'छ'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'],
  ['Th', 'ठ'], ['Dh', 'ढ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'],
  ['bh', 'भ'], ['shh', 'ष'], ['sh', 'श'], ['gy', 'ज्ञ'], ['tr', 'त्र'],
  ['ksh', 'क्ष'], ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'],
  ['T', 'ट'], ['D', 'ड'], ['N', 'ण'], ['t', 'त'], ['d', 'द'],
  ['n', 'न'], ['p', 'प'], ['f', 'फ'], ['b', 'ब'], ['m', 'म'],
  ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'],
  ['s', 'स'], ['h', 'ह'], ['z', 'ज़'], ['q', 'क़'], ['x', 'क्स']
];

// Standalone vowel initials (at start of syllable or word)
const VOWEL_INITIALS = [
  ['aaa', 'आ'], ['aa', 'आ'], ['ai', 'ऐ'], ['au', 'औ'], ['ou', 'औ'],
  ['ee', 'ई'], ['oo', 'ऊ'], ['ae', 'ऐ'], ['a', 'अ'], ['A', 'आ'],
  ['i', 'इ'], ['I', 'ई'], ['u', 'उ'], ['U', 'ऊ'], ['e', 'ए'],
  ['E', 'ए'], ['o', 'ओ'], ['O', 'ओ'], ['ri', 'ऋ']
];

// Dependent vowel signs (matras attached to consonants)
const MATRAS = [
  ['aaa', 'ा'], ['aa', 'ा'], ['ai', 'ै'], ['au', 'ौ'], ['ou', 'ौ'],
  ['ee', 'ी'], ['oo', 'ू'], ['ae', 'ै'], ['A', 'ा'], ['i', 'ि'],
  ['I', 'ी'], ['u', 'ु'], ['U', 'ू'], ['e', 'े'], ['E', 'े'],
  ['o', 'ो'], ['O', 'ो'], ['ri', 'ृ'], ['a', '']
];

/**
 * General rule-based transliterator from Roman English letters to Devanagari.
 */
export function generalTransliterate(input) {
  if (!input) return '';
  let str = input;
  let out = '';
  let i = 0;
  const n = str.length;

  while (i < n) {
    // English period converts to Hindi purna viram
    if (str[i] === '.') {
      out += '।';
      i++;
      continue;
    }
    // Standard punctuation pass-through
    if (str[i] === ',' || str[i] === '?' || str[i] === '!' || str[i] === ';' || str[i] === ':' || str[i] === '-') {
      out += str[i];
      i++;
      continue;
    }

    // Numbers pass-through
    if (/\d/.test(str[i])) {
      out += str[i];
      i++;
      continue;
    }

    // Try consonants
    let matchedC = null;
    let cLen = 0;
    const sub = str.slice(i);
    for (const [rom, dev] of CONSONANTS) {
      if (sub.toLowerCase().startsWith(rom.toLowerCase())) {
        matchedC = dev;
        cLen = rom.length;
        break;
      }
    }

    if (matchedC) {
      i += cLen;
      // Check for attached matra
      let matchedM = null;
      let mLen = 0;
      const subMatra = str.slice(i);
      for (const [rom, matra] of MATRAS) {
        if (subMatra.toLowerCase().startsWith(rom.toLowerCase())) {
          matchedM = matra;
          mLen = rom.length;
          break;
        }
      }

      if (matchedM !== null) {
        out += matchedC + matchedM;
        i += mLen;
      } else {
        // If followed by another consonant and not at end: add halant
        let isNextC = false;
        const subNext = str.slice(i);
        for (const [rom] of CONSONANTS) {
          if (subNext.toLowerCase().startsWith(rom.toLowerCase())) {
            isNextC = true;
            break;
          }
        }
        if (isNextC) {
          out += matchedC + '्';
        } else {
          out += matchedC;
        }
      }
      continue;
    }

    // Try standalone vowels
    let matchedV = null;
    let vLen = 0;
    for (const [rom, dev] of VOWEL_INITIALS) {
      if (sub.toLowerCase().startsWith(rom.toLowerCase())) {
        matchedV = dev;
        vLen = rom.length;
        break;
      }
    }

    if (matchedV) {
      out += matchedV;
      i += vLen;
      continue;
    }

    // Fallback: character as is
    out += str[i];
    i++;
  }
  return out;
}

/**
 * Context-aware converter that translates English keystrokes into Devanagari.
 * If targetDevanagari and targetRoman are supplied, it maps keystrokes progressively
 * to the exact target Devanagari graphemes for flawless, intuitive typing.
 *
 * @param {string} rawInput - English keystrokes typed so far for the active word (e.g. "sam")
 * @param {string} targetDevanagari - The target word in Devanagari (e.g. "समय")
 * @param {string} targetRoman - The expected phonetic spelling (e.g. "samay")
 * @returns {string} - Converted Devanagari string (e.g. "सम")
 */
export function convertKeystrokesToHindi(rawInput, targetDevanagari = '', targetRoman = '') {
  if (!rawInput) return '';

  // 1. Direct Devanagari input (if user has a physical Hindi keyboard or OS IME)
  if (isDevanagari(rawInput)) {
    return rawInput;
  }

  const { base: targetDevBase, punct: targetDevPunct } = splitPunctuation(targetDevanagari);
  const { base: targetRomBase } = splitPunctuation(targetRoman);
  const { base: rawBase, punct: rawPunct } = splitPunctuation(rawInput);

  const cleanRaw = rawBase.toLowerCase();
  const cleanTargetRom = targetRomBase.toLowerCase().replace(/[^a-z0-9]/g, '');

  let punctToAppend = '';
  if (rawPunct === '.' || targetDevPunct === '।') {
    if (rawPunct === '.' || rawInput.endsWith('.')) {
      punctToAppend = '।';
    }
  } else if (rawPunct) {
    punctToAppend = rawPunct;
  }

  // 2. Exact match of base roman word
  if (cleanTargetRom && cleanRaw === cleanTargetRom) {
    return targetDevBase + punctToAppend;
  }

  // 3. Progressive prefix match of target roman word
  if (cleanTargetRom && cleanTargetRom.startsWith(cleanRaw)) {
    const devGraphemes = splitGraphemes(targetDevBase);
    const fraction = cleanRaw.length / cleanTargetRom.length;
    const targetCount = Math.min(devGraphemes.length, Math.max(1, Math.round(fraction * devGraphemes.length)));
    return devGraphemes.slice(0, targetCount).join('') + punctToAppend;
  }

  // 4. Fallback: general phonetic transliteration
  return generalTransliterate(rawInput);
}

export function convertKrutiDev010ToHindi(rawInput) {
  if (!rawInput || isDevanagari(rawInput)) return rawInput || '';
  return krutiDevToUnicode(rawInput).replace(/f+$/, '');
}
