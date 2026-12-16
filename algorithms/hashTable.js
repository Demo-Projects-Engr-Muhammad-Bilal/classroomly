/** Separate-chaining hash table for string keys, implemented without Map. */
export class HashTable {
  constructor(capacity = 53) {
    this.buckets = Array.from({ length: Math.max(1, Math.floor(capacity) || 53) }, () => []);
    this.size = 0;
  }

  hash(key) {
    const text = String(key);
    let value = 0;
    for (let i = 0; i < text.length; i += 1) value = (value * 31 + text.charCodeAt(i)) % this.buckets.length;
    return value;
  }

  set(key, value) {
    const bucket = this.buckets[this.hash(key)];
    const normalized = String(key);
    const entry = bucket.find((item) => item.key === normalized);
    if (entry) entry.value = value;
    else {
      bucket.push({ key: normalized, value });
      this.size += 1;
      if (this.size / this.buckets.length > 0.75) this.resize(this.buckets.length * 2 + 1);
    }
    return this;
  }

  resize(capacity) {
    const previousEntries = this.entries();
    this.buckets = Array.from({ length: capacity }, () => []);
    this.size = 0;
    for (const [key, value] of previousEntries) {
      const bucket = this.buckets[this.hash(key)];
      bucket.push({ key, value });
      this.size += 1;
    }
  }

  get(key) {
    const normalized = String(key);
    return this.buckets[this.hash(normalized)].find((item) => item.key === normalized)?.value;
  }

  has(key) {
    const normalized = String(key);
    return this.buckets[this.hash(normalized)].some((item) => item.key === normalized);
  }

  entries() {
    return this.buckets.flatMap((bucket) => bucket.map(({ key, value }) => [key, value]));
  }

  delete(key) {
    const bucket = this.buckets[this.hash(key)];
    const index = bucket.findIndex((item) => item.key === String(key));
    if (index < 0) return false;
    bucket.splice(index, 1);
    this.size -= 1;
    return true;
  }
}
