export interface MorseCharToken {
  char: string;
  code: string;
  supported: boolean;
}

export interface MorseWord {
  tokens: MorseCharToken[];
}

export interface MorseLine {
  words: MorseWord[];
}

export interface EncodedMessage {
  lines: MorseLine[];
  letterCount: number;
  wordCount: number;
  unsupportedChars: string[];
  hasContent: boolean;
}

export const MORSE_MAP: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  '!': '-.-.--',
  "'": '.----.',
  '/': '-..-.',
  '(': '-.--.',
  ')': '-.--.-',
  '&': '.-...',
  ':': '---...',
  ';': '-.-.-.',
  '=': '-...-',
  '+': '.-.-.',
  '-': '-....-',
  _: '..--.-',
  '"': '.-..-.',
  $: '...-..-',
  '@': '.--.-.',
};

export const MORSE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((char) => ({
  char,
  code: MORSE_MAP[char],
}));

export const MORSE_DIGITS = '0123456789'.split('').map((char) => ({
  char,
  code: MORSE_MAP[char],
}));

export const MORSE_PUNCTUATION = ['.', ',', '?', '!', '-', '/'].map((char) => ({
  char,
  code: MORSE_MAP[char],
}));

export function encodeMessage(input: string): EncodedMessage {
  const unsupportedSet = new Set<string>();
  let letterCount = 0;
  let wordCount = 0;

  const rawLines = input.split(/\r?\n/);
  const lines: MorseLine[] = [];

  for (const rawLine of rawLines) {
    const trimmedLine = rawLine.trim();
    if (!trimmedLine) {
      if (lines.length > 0) {
        lines.push({ words: [] });
      }
      continue;
    }

    const rawWords = trimmedLine.split(/\s+/);
    const words: MorseWord[] = [];

    for (const rawWord of rawWords) {
      const tokens: MorseCharToken[] = [];
      for (const ch of rawWord) {
        const upper = ch.toUpperCase();
        const code = MORSE_MAP[upper];
        if (code) {
          tokens.push({ char: upper, code, supported: true });
          letterCount += 1;
        } else {
          unsupportedSet.add(ch);
          tokens.push({ char: ch, code: '', supported: false });
        }
      }
      if (tokens.some((t) => t.supported)) {
        words.push({
          tokens: tokens.filter((t) => t.supported),
        });
        wordCount += 1;
      }
    }

    if (words.length > 0) {
      lines.push({ words });
    }
  }

  // Trim trailing empty spacer lines
  while (lines.length > 0 && lines[lines.length - 1].words.length === 0) {
    lines.pop();
  }

  return {
    lines,
    letterCount,
    wordCount,
    unsupportedChars: Array.from(unsupportedSet),
    hasContent: letterCount > 0,
  };
}
