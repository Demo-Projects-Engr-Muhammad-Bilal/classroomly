/** Finds an exact string key in a list sorted ascending by that key. */
export function binarySearch(items, target, getKey = (item) => item.studentId) {
  const needle = String(target).trim().toLowerCase();
  let low = 0;
  let high = items.length - 1;
  while (low <= high) {
    const middle = low + Math.floor((high - low) / 2);
    const key = String(getKey(items[middle])).trim().toLowerCase();
    if (key === needle) return items[middle];
    if (key < needle) low = middle + 1;
    else high = middle - 1;
  }
  return null;
}
