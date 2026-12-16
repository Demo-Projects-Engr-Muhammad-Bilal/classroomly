# Sprint 3 results

## Delivered

- Teacher analytics page at `/analytics`, protected by teacher-role middleware.
- Monthly daily attendance-rate trend, monthly Present/Absent/Unmarked distribution, overall class comparison, and an all-time student ranking.
- CSV export with all ranked students and the selected month's totals. Cells are quoted and formula-leading values are escaped.
- Student portal now shows the student's overall rank among active students.
- Attendance report aggregation reuses the project Merge Sort and Hash Table implementations.
- Hash table grows when its load factor exceeds 0.75; identifier search now sorts with the same case-folded ordering used by Binary Search.
- Algorithm correctness checks and a repeatable benchmark command.

## Algorithm checks

Run `npm run verify:algorithms`. It checks Merge Sort empty/singleton/stable ordering, ranking ties, Hash Table collisions/update/delete/growth/entries, and Binary Search exact/missing/case-insensitive lookup.

## Local benchmark

Command: `npm run benchmark:algorithms`  
Runtime: Node v24.18.0, Windows x64.  
Method: one warm-up, then median of five runs; times are milliseconds. This is a local microbenchmark, not a production performance guarantee.

| Workload | Project algorithm | Native/reference | Project time | Reference time |
|---|---|---|---:|---:|
| Sort 1,000 records | Merge Sort | `Array.sort` | 1.461 ms | 0.598 ms |
| Sort 5,000 records | Merge Sort | `Array.sort` | 2.363 ms | 2.833 ms |
| Sort 10,000 records | Merge Sort | `Array.sort` | 13.674 ms | 9.892 ms |
| 1,000 ID lookups in 30,000 sorted records | Binary Search | Linear scan | 2.200 ms | 207.032 ms |
| Insert 30,000 IDs | Resizing Hash Table | `Map` | 47.386 ms | 4.169 ms |
| 1,000 ID retrievals | Resizing Hash Table | `Map` | 0.401 ms | 0.222 ms |

The measured results show why asymptotic complexity and constant factors both matter: Binary Search reduced repeated lookup time substantially, while JavaScript's built-in sort and `Map` are faster in several measured workloads. The custom implementations are included to demonstrate the required DAA algorithms, not to claim they outperform the runtime's native structures.

## Complexity

| Algorithm | Time | Extra space | Conditions |
|---|---|---|---|
| Merge Sort | O(n log n) | O(n) | Stable; recursive depth O(log n) |
| Separate-chaining Hash Table | Expected amortized O(1) set/get; O(n) worst case | O(n) | Resizing rehashes above 0.75 load factor; worst case occurs when keys collide |
| Binary Search | O(log n) | O(1) | Input must be sorted with the same case-folded key order |

## Release status

The production build succeeded into the isolated `.next-sprint3` output directory. The default `.next` build path hit a Windows `EPERM` error while another Next.js process was using that output directory. A read-only local HTTP integration check could not connect to `localhost:3001` in this execution environment. Production deployment remains pending: this workspace is not a Git repository and has no Git remote configured for a Vercel release.
