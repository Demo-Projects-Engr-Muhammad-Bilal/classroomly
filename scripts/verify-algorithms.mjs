import assert from 'node:assert/strict';
import { binarySearch } from '../algorithms/binarySearch.js';
import { HashTable } from '../algorithms/hashTable.js';
import { mergeSort } from '../algorithms/mergeSort.js';

assert.deepEqual(
  mergeSort([], (a, b) => a - b),
  [],
);
assert.deepEqual(
  mergeSort([3], (a, b) => a - b),
  [3],
);
const stable = mergeSort(
  [
    { key: 1, id: 'first' },
    { key: 1, id: 'second' },
  ],
  (a, b) => a.key - b.key,
);
assert.deepEqual(
  stable.map((item) => item.id),
  ['first', 'second'],
);

const ranked = mergeSort(
  [
    { studentId: 'S-03', attendancePercent: 75 },
    { studentId: 'S-02', attendancePercent: 100 },
    { studentId: 'S-01', attendancePercent: 75 },
  ],
  (a, b) => b.attendancePercent - a.attendancePercent || a.studentId.localeCompare(b.studentId),
);
assert.deepEqual(
  ranked.map((student) => student.studentId),
  ['S-02', 'S-01', 'S-03'],
);

const index = new HashTable(2);
index.set('S-01', 'Amina').set('S-03', 'Bilal'); // Both keys collide in this two-bucket table.
assert.equal(index.get('S-01'), 'Amina');
assert.equal(index.get('S-03'), 'Bilal');
index.set('S-01', 'Amina Khan');
assert.equal(index.get('S-01'), 'Amina Khan');
assert.equal(index.delete('S-03'), true);
assert.equal(index.has('S-03'), false);
for (let i = 0; i < 500; i += 1) index.set(`GROW-${i}`, i);
assert.ok(index.buckets.length > 2, 'The hash table grows to keep its load factor bounded.');
assert.equal(index.get('GROW-499'), 499);
assert.equal(index.entries().length, index.size);

const byId = mergeSort(ranked, (a, b) => a.studentId.localeCompare(b.studentId));
assert.equal(binarySearch(byId, 's-03')?.attendancePercent, 75);
assert.equal(binarySearch(byId, 'S-99'), null);
const caseInsensitive = mergeSort([{ studentId: 'stu-z' }, { studentId: 'STU-a' }], (a, b) =>
  a.studentId.toLowerCase().localeCompare(b.studentId.toLowerCase()),
);
assert.equal(binarySearch(caseInsensitive, ' STU-Z ')?.studentId, 'stu-z');
assert.equal(binarySearch([], 'STU-01'), null);

console.log(
  'Algorithm sample checks passed: Merge Sort ranking, Hash Table collision/update/delete, and Binary Search exact/missing ID.',
);
