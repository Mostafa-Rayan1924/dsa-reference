---
num: 19
title: Heap Sort (JS, heapifyUp & heapifyDown & BuildHeap)
cat: sorting
summary: ابنِ max-heap، وبعدين بدّل الـ root بآخر عنصر وصغّر الـ heap. ترتيب in-place بضمان O(n log n).
keywords: heap sort, buildheap, heapifyup, heapifydown, in-place, max-heap, o(n log n)
minutes: 13
---

@@lead
Heap Sort بيستخدم الـ heap كأداة ترتيب: أكبر عنصر دايماً في الـ root، فنطلّعه ونحطه في الآخر، ونكرر. النتيجة: ترتيب **in-place** بضمان O(n log n) في كل الحالات.

## الفكرة

1. حوّل الـ array لـ **max-heap** (كل أب أكبر من أطفاله). دلوقتي أكبر عنصر في `arr[0]`.
2. بدّل `arr[0]` بـ `arr[n-1]`. أكبر عنصر بقى في مكانه النهائي في الآخر.
3. صغّر الـ heap (استبعد آخر عنصر) ونزّل الـ root الجديد لمكانه بـ `heapifyDown`.
4. كرر لحد ما الـ heap يبقى عنصر واحد.

## الكود

```js title="heapify-down.js" hl=5,6,7
function heapifyDown(arr, i, n) {
  while (true) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;

    if (largest === i) break; // الأب أكبر من أطفاله، خلاص

    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    i = largest; // كمّل من مكان الطفل
  }
}
```

```js title="build-heap.js" hl=3
function buildHeap(arr) {
  // نبدأ من آخر node عندها أطفال، ونطلع لفوق
  for (let i = (arr.length >> 1) - 1; i >= 0; i--) {
    heapifyDown(arr, i, arr.length);
  }
  return arr;
}
```

```js title="heap-sort.js" hl=3,4,5
function heapSort(arr) {
  buildHeap(arr);                     // 1) max-heap

  for (let end = arr.length - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]]; // 2) الأكبر للآخر
    heapifyDown(arr, 0, end);                // 3) صحّح الـ heap
  }
  return arr;
}

heapSort([4, 10, 3, 5, 1]);
// [1, 3, 4, 5, 10]
```

:::note
**`heapifyUp` مش مستخدمة في Heap Sort**، لأننا مش بنضيف عناصر واحد ورا التاني — إحنا بنبني الـ heap من array موجودة بـ `heapifyDown` بس. الـ `heapifyUp` بتستخدم في `push` على heap (الدرس اللي فات).
:::

## تتبع كامل

`[4, 10, 3, 5, 1]`

### المرحلة 1: BuildHeap

نبدأ من `i = (5 >> 1) - 1 = 1`.

@@table
| i | الـ node | أطفالها | الحالة | الـ array |
|---|---|---|---|---|
| 1 | 10 | 5 (idx 3)، 1 (idx 4) | 10 أكبر، مفيش تبديل | 4, 10, 3, 5, 1 |
| 0 | 4 | 10 (idx 1)، 3 (idx 2) | 10 أكبر → بدّل | 10, 4, 3, 5, 1 |
| (كمّل من idx 1) | 4 | 5 (idx 3)، 1 (idx 4) | 5 أكبر → بدّل | 10, 5, 3, 4, 1 |

الـ max-heap: `[10, 5, 3, 4, 1]` ✓ (كل أب أكبر من أطفاله)

### المرحلة 2: الاستخراج

@@table
| end | قبل التبديل | بعد التبديل + heapifyDown | الـ array |
|---|---|---|---|
| 4 | 10, 5, 3, 4, **1** | بدّل 10 و 1 → نزّل 1 | 5, 4, 3, 1, **10** |
| 3 | 5, 4, 3, **1**, 10 | بدّل 5 و 1 → نزّل 1 | 4, 1, 3, **5**, 10 |
| 2 | 4, 1, **3**, 5, 10 | بدّل 4 و 3 → مفيش نزول | 3, 1, **4**, 5, 10 |
| 1 | 3, **1**, 4, 5, 10 | بدّل 3 و 1 | **1**, **3**, 4, 5, 10 |

النتيجة: `[1, 3, 4, 5, 10]` ✓

## التحليل

- **BuildHeap: O(n)** مش O(n log n). النصف السفلي من الـ nodes بيعمل خطوة واحدة على الأكثر، والربع اللي فوقه خطوتين، ومجموع السلسلة بيطلع O(n).
- **الاستخراج: (n−1) × O(log n)** = O(n log n).
- **الإجمالي: O(n log n)** في كل الحالات (أسوأ ومتوسط وأحسن).
- **المساحة: O(1)** — الترتيب في نفس الـ array، مفيش recursion ولا arrays إضافية.
- **مستقر؟** ❌ لأ، التبديل بين الـ root والآخر بيخلط العناصر المتساوية.

@@table
| | Heap Sort | Merge Sort | Quick Sort |
|---|---|---|---|
| الأسوأ | O(n log n) | O(n log n) | O(n²) |
| المتوسط | O(n log n) | O(n log n) | O(n log n) |
| المساحة | **O(1)** | O(n) | O(log n) |
| مستقر | ❌ | ✅ | ❌ |
| عمليًا | أبطأ من quick بسبب الوصول غير المتصل للذاكرة | ممتاز للاستقرار | الأسرع في المتوسط |

:::tip
Heap Sort مش الأسرع عمليًا (الـ cache بيحب الـ quicksort أكتر)، لكنه **الوحيد** اللي بيجمع: ضمان O(n log n) + مساحة O(1). عشان كده بيستخدم في أنظمة الوقت الحقيقي (real-time systems) اللي مش بتقدر تتحمل أسوأ حالة.
:::

:::exercise تتبّع BuildHeap
عندك `[9, 4, 7, 1, 2, 6, 5]`. اكتب شكل الـ array بعد كل خطوة من `buildHeap` (max-heap).

---solution
`n = 7`، فبنبدأ من `i = (7 >> 1) - 1 = 2`، وننزل لـ 0.

**الحالة الابتدائية:** `[9, 4, 7, 1, 2, 6, 5]`

**i = 2** (القيمة 7): أطفالها `6` (idx 5) و `5` (idx 6). 7 أكبر من الاتنين → مفيش تبديل.

`[9, 4, 7, 1, 2, 6, 5]`

**i = 1** (القيمة 4): أطفالها `1` (idx 3) و `2` (idx 4). الأكبر بين (4, 1, 2) هو 4 → مفيش تبديل.

`[9, 4, 7, 1, 2, 6, 5]`

**i = 0** (القيمة 9): أطفالها `4` (idx 1) و `7` (idx 2). 9 أكبر → مفيش تبديل.

`[9, 4, 7, 1, 2, 6, 5]`

@@output
النتيجة: [9, 4, 7, 1, 2, 6, 5] — كانت max-heap من الأول.

التحقق: 9 > 4 و 7 ✓ · 4 > 1 و 2 ✓ · 7 > 6 و 5 ✓

**درس مهم:** الـ array مش لازم تكون مرتبة عشان تكون heap. `[9,4,7,1,2,6,5]` مش مرتبة، لكنها max-heap صحيحة. الترتيب بيجي في المرحلة التانية.
:::

:::exercise رتّب تنازليًا
عدّل الكود يرتّب من الكبير للصغير، واشرح التغييرات.

---solution
طريقتين:

**1) استخدم min-heap بدل max-heap** (أسهل وأوضح): الـ root بيبقى أصغر عنصر، فبدله مع الآخر — الناتج تصاعدي؟ لأ، هيطلع تصاعدي من الآخر... خلينا نفكر: لو حطينا الأصغر في الآخر كل مرة، الناتج في الآخر بيبقى أصغر عنصر، واللي قبله أصغر منه... يعني الـ array هتبقى **تنازلية**.

**2) الأسهل عمليًا:** نفس الكود بالظبط، وفي الآخر `reverse()`.

```js title="heap-sort-desc.js" hl=2,11,12
function heapSortDesc(arr) {
  // نفس الـ heapSort بالظبط
  buildHeap(arr);
  for (let end = arr.length - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    heapifyDown(arr, 0, end);
  }
  return arr.reverse(); // اقلب الناتج
}

heapSortDesc([4, 10, 3, 5, 1]);
// [10, 5, 4, 3, 1]
```

**الطريقة 1 بالتفصيل** (لو عايز تتجنب `reverse`): بدّل كل `>` في `heapifyDown` بـ `<`، عشان تبني min-heap. بعدين نفس الـ loop:

```js title="min-heap-variant.js"
// min-heapifyDown
if (l < n && arr[l] < arr[largest]) largest = l;
if (r < n && arr[r] < arr[largest]) largest = r;
```

@@output
[4, 10, 3, 5, 1]
min-heap: [1, 4, 3, 5, 10]
بعد الاستخراج: [10, 5, 4, 3, 1]  ✓ تنازلي

**ملاحظة:** `reverse()` بتاخد O(n) ومساحة O(1)، فمش بتأثر على التعقيد الكلي. لكن لو محتاج ترتيب تنازلي فعليًا في أنظمة حساسة للأداء، اعمل min-heap مباشرة.
:::
