# Design and Evaluation of a Student Attendance Analytics System

## Abstract

This paper describes a full-stack student attendance system built with Next.js, MongoDB, and JavaScript. Teachers maintain a class roster, record daily attendance, inspect aggregate trends, and export a ranked CSV report. Students can review their own attendance summary and position among active students. Three manually implemented data structures and algorithms—Merge Sort, a resizing separate-chaining Hash Table, and Binary Search—support ranking, lookup, and record validation. Functional sample checks passed. A local benchmark illustrates the expected trade-offs: Binary Search greatly reduced the time for repeated exact-ID searches compared with a linear scan, while the native JavaScript sort and Map were faster than the teaching implementations in several tested workloads.

## 1. Introduction

Attendance records are useful when they are quick to enter and easy to review. The project combines a teacher-managed register with a student portal, and uses the same data to produce class-level summaries and individual attendance rates. The academic objective is to connect familiar attendance operations to algorithm analysis and measurable implementations.

## 2. System design

The system uses the Next.js App Router for pages, middleware, and server-side API handlers. MongoDB Atlas stores students, users, and dated attendance records through Mongoose. Role-protected routes separate teacher management pages from the student's personal portal. Passwords are stored as bcrypt hashes; authenticated sessions use signed HTTP-only cookies.

The analytics endpoint aggregates stored marks for active students. It returns an all-time ranking, daily rates for a chosen month, an attendance breakdown, and class-level rates. A CSV export includes student identifiers, class, ranking, all-time marks, and selected-month totals. Student ranking is calculated from the same overall percentage and tie-breaks by student ID.

## 3. Algorithms

### 3.1 Merge Sort

Merge Sort orders students by descending attendance rate and then by student ID. Its recurrence is T(n) = 2T(n/2) + O(n), giving O(n log n) time and O(n) auxiliary storage. The implementation is stable and returns a new array.

### 3.2 Separate-chaining Hash Table

The custom Hash Table indexes string keys into buckets and resolves collisions using separate chaining. It resizes and rehashes its entries when its load factor exceeds 0.75. Under a sufficiently distributed key set, set/get operations are expected amortized O(1); a collision-heavy worst case is O(n). Storage is O(n). The implementation supports entries enumeration for aggregate report generation.

### 3.3 Binary Search

Binary Search performs exact student-ID lookup on a case-folded, ID-sorted array. Each comparison halves the remaining search interval, so lookup is O(log n) time and O(1) extra space. Sorting and searching must use the same normalization and ordering rule.

## 4. Method

The functional script checks empty and singleton input, stable and ranked ordering, collisions, updates, deletion, resizing, enumeration, and exact/missing/case-insensitive searches. The benchmark uses deterministic generated identifiers and records. Each timing is measured after one warm-up run; the reported value is the median of five runs. Project algorithms are compared with native JavaScript references: `Array.sort`, `Map`, and a linear scan. Runtime was Node v24.18.0 on Windows x64.

## 5. Results

| Workload | Custom algorithm | Reference | Custom time | Reference time |
|---|---|---|---:|---:|
| Sort 1,000 records | Merge Sort | `Array.sort` | 1.461 ms | 0.598 ms |
| Sort 5,000 records | Merge Sort | `Array.sort` | 2.363 ms | 2.833 ms |
| Sort 10,000 records | Merge Sort | `Array.sort` | 13.674 ms | 9.892 ms |
| 1,000 searches over 30,000 IDs | Binary Search | Linear scan | 2.200 ms | 207.032 ms |
| Insert 30,000 IDs | Hash Table | `Map` | 47.386 ms | 4.169 ms |
| 1,000 hash lookups | Hash Table | `Map` | 0.401 ms | 0.222 ms |

Binary Search showed a large advantage over linear scans for repeated exact lookups. The custom Hash Table had higher measured insertion and lookup times than native `Map`, reflecting JavaScript runtime optimizations and the overhead of the educational implementation. Merge Sort timings were close to native sort at the 5,000-record workload but slower at the other reported sizes. These results support the importance of empirical measurement alongside asymptotic analysis.

## 6. Limitations

These measurements are local microbenchmarks on one runtime and machine. They do not measure peak memory, database latency, concurrent requests, or browser rendering. Native `Map` and sort implementations are optimized runtime primitives, so this project uses custom algorithms for demonstration and transparency rather than as a claim of superior performance. Attendance-rate calculations use recorded marks as the denominator; days without a stored Present/Absent mark are excluded from a student's rate.

The final Vercel production deployment and end-to-end production checks remain pending because this workspace does not have a Git remote configured. A Windows `EPERM` error also prevented a clean local production build while the Next.js output directory was in use.

## 7. Conclusion

The project demonstrates how core DAA structures can power practical attendance workflows. Analytics, downloadable reports, and student ranking are integrated with role-based access. Functional checks passed, and the measured results distinguish algorithmic complexity from real implementation speed. A production release still requires a configured Git/Vercel connection and a clean production build.

## References

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., and Stein, C. *Introduction to Algorithms*, 4th ed., MIT Press, 2022.
2. Sedgewick, R., and Wayne, K. *Algorithms*, 4th ed., Addison-Wesley, 2011.
