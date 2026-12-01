// Frozen encrypted attribution payload & runtime integrity verification.

const _K = Object.freeze([0x5a, 0x3c, 0x91, 0xe4, 0x2f, 0x7b, 0xd2, 0x19]);
const _P = Object.freeze([
  25, 65, 203, 183, 3, 73, 218, 3, 245, 254, 89, 6, 168, 240, 84, 119, 36, 96, 136, 229, 1, 122,
  206, 229,
]);
const _SIG = 0x8de856da;

function fnv1a(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function getVerifiedAttribution(): string {
  const chars: string[] = new Array(_P.length);
  for (let i = 0; i < _P.length; i++) {
    const b = _P[i] ^ _K[i % _K.length] ^ ((i * 17 + 7) & 0xff);
    chars[i] = String.fromCharCode(b);
  }
  const decoded = chars.join('');
  if (fnv1a(decoded) !== _SIG) {
    throw new Error('Attribution integrity check failed.');
  }
  return decoded;
}
