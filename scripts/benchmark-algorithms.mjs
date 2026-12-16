import { performance } from 'node:perf_hooks';
import { binarySearch } from '../algorithms/binarySearch.js';
import { HashTable } from '../algorithms/hashTable.js';
import { mergeSort } from '../algorithms/mergeSort.js';

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function measure(run, rounds = 5) {
  run();
  const samples = [];
  for (let round = 0; round < rounds; round += 1) {
    const start = performance.now();
    run();
    samples.push(performance.now() - start);
  }
  return Number(median(samples).toFixed(3));
}

let seed = 20261216;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
}

const sortResults = [];
for (const size of [1000, 5000, 10000]) {
  const data = Array.from({ length: size }, (_, index) => ({ id: index, score: Math.floor(random() * 10001) }));
  const compare = (a, b) => a.score - b.score || a.id - b.id;
  sortResults.push({
    size,
    mergeSortMs: measure(() => mergeSort(data, compare), 5),
    nativeSortMs: measure(() => [...data].sort(compare), 5),
  });
}

const lookupSize = 30000;
const keys = Array.from({ length: lookupSize }, (_, index) => `STU-${String(index).padStart(6, '0')}`);
const queries = Array.from({ length: 1000 }, (_, index) => keys[(index * 29) % lookupSize]);
const idSorted = keys.map((studentId) => ({ studentId }));
const searchResults = {
  records: lookupSize,
  queries: queries.length,
  binarySearchMs: measure(() => {
    for (const id of queries) binarySearch(idSorted, id);
  }, 5),
  linearSearchMs: measure(() => {
    for (const id of queries) idSorted.find((record) => record.studentId === id);
  }, 5),
};

const hashTable = new HashTable();
const map = new Map();
for (const key of keys) {
  hashTable.set(key, 1);
  map.set(key, 1);
}
const hashResults = {
  entries: lookupSize,
  hashTableSetMs: measure(() => {
    const table = new HashTable();
    for (const key of keys) table.set(key, 1);
  }, 5),
  mapSetMs: measure(() => {
    const values = new Map();
    for (const key of keys) values.set(key, 1);
  }, 5),
  hashTableGetMs: measure(() => {
    for (const key of queries) hashTable.get(key);
  }, 5),
  mapGetMs: measure(() => {
    for (const key of queries) map.get(key);
  }, 5),
};

console.log(
  JSON.stringify(
    {
      environment: `${process.version} · ${process.platform} · ${process.arch}`,
      method: 'Median of five measured runs after one warm-up run; times are milliseconds.',
      mergeSortVsNativeSort: sortResults,
      binarySearchVsLinearSearch: searchResults,
      hashTableVsMap: hashResults,
      asymptoticCosts: {
        mergeSort: 'O(n log n) time, O(n) extra space',
        hashTable: 'Expected amortized O(1) set/get with resizing; O(n) worst case under collisions; O(n) storage',
        binarySearch: 'O(log n) time on sorted input, O(1) extra space',
      },
    },
    null,
    2,
  ),
);
