/** Hash functions used by lessons 08 (hash buckets) and 09 (bloom filter). */

/** The naive hash: add up the character codes. Anagrams collide, similar keys cluster. */
export function charSum(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h += key.charCodeAt(i);
  return h;
}

/**
 * FNV-1a, 32-bit. For each character: XOR it into the hash, then multiply by the FNV prime.
 * Math.imul does a true 32-bit multiply; `>>> 0` keeps the result an unsigned integer.
 * `seed` changes the starting value, giving a family of independent-looking hash functions.
 */
export function fnv1a(key: string, seed = 0): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Keys that look like real-world IDs: user-1 … user-160. */
export const USER_KEYS = Array.from({ length: 160 }, (_, i) => `user-${i + 1}`);

/** Count how many keys land in each of `buckets` buckets. */
export function bucketCounts(keys: string[], hash: (k: string) => number, buckets: number) {
  const counts = new Array<number>(buckets).fill(0);
  for (const k of keys) counts[hash(k) % buckets]++;
  return counts;
}

/**
 * MurmurHash3's finalizer ("fmix32"). Taking a hash `mod 32` keeps only its lowest 5 bits, and
 * FNV-1a's low bits depend only on the low bits of its input — so seeded copies end up correlated.
 * This mix folds the high bits down so every output bit depends on every input bit.
 */
export function fmix32(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
