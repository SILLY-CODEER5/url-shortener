const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BASE  = 62;
const CODE_LENGTH = 7;

/**
 * Encode a positive integer to a Base62 string of length CODE_LENGTH.
 * 62^7 ≈ 3.5 trillion unique codes.
 */
export function encode(num: number): string {
  if (num === 0) return CHARS[0].repeat(CODE_LENGTH);
  let code = '';
  while (num > 0) {
    code = CHARS[num % BASE] + code;
    num  = Math.floor(num / BASE);
  }
  return code.padStart(CODE_LENGTH, CHARS[0]);
}

/**
 * Decode a Base62 string back to its original integer.
 */
export function decode(code: string): number {
  let num = 0;
  for (const char of code) {
    const idx = CHARS.indexOf(char);
    if (idx === -1) throw new Error(`Invalid Base62 character: ${char}`);
    num = num * BASE + idx;
  }
  return num;
}

/**
 * Generate a random 7-character Base62 code.
 * Used as fallback when no auto-increment ID is available.
 */
export function generateRandom(): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CHARS[Math.floor(Math.random() * BASE)];
  }
  return code;
}
