---
num: 18
title: Binary Heap Vs Priority Queue
cat: trees
summary: الفرق بين الـ ADT والتنفيذ: الـ Priority Queue فكرة، والـ Binary Heap أشهر طريقة تعملها. مع الكود الكامل.
keywords: heap, priority queue, min-heap, max-heap, heapify, complete tree, o(log n)
minutes: 12
---

@@lead
الاتنين بيتبص لهم كأنهم نفس الحاجة، وهما مش كذلك. الـ **Priority Queue** هي الفكرة (عايز أرجع دايماً الأهم)، والـ **Binary Heap** هي التنفيذ اللي بيخلي العملية دي رخيصة. الفرق ده بيتسأل عليه كتير.

## Priority Queue: الوصف (ADT)

الـ **Priority Queue** بنية بتخزن عناصر لكل واحد **أولوية**، وبتديك دايماً العنصر الأعلى أولوية. العمليات:

- `insert(value, priority)`: ضيف عنصر.
- `extractMin()` أو `extractMax()`: شيل العنصر الأعلى أولوية ورجّعه.
- `peek()`: بص على الأعلى أولوية من غير ما تشيله.

مفيش وعد بترتيب باقي العناصر. الـ PQ مش array مرتبة، ولا بتضمن إن العنصر التاني أعلى أولوية بعد الأول.

:::note
ممكن تنفّذ PQ بـ array مرتبة (إدخال O(n) واستخراج O(1))، أو بـ array غير مرتبة (إدخال O(1) واستخراج O(n))، أو بـ BST (الاتنين O(log n))، أو بـ **Heap** (الاتنين O(log n) بثوابت أصغر ومساحة أقل). كلهم PQ، لكن بأداء مختلف.
:::

## Binary Heap: التنفيذ

الـ **Binary Heap** هي شجرة ثنائية بشرطين:

1. **Complete**: كل المستويات مليانة ما عدا الأخير، والأخير من الشمال لليمين.
2. **Heap property**:
   - **Min-Heap**: كل node أصغر من أو تساوي أطفالها → الـ root هو الأصغر.
   - **Max-Heap**: كل node أكبر من أو تساوي أطفالها → الـ root هو الأكبر.

الشرط الأول هو اللي بيسمح بتخزينها في **array** من غير مؤشرات:

- أطفال `i`: `2i + 1` و `2i + 2`.
- parent `i`: `Math.floor((i - 1) / 2)`.

[[diagram:heap-array-tree]]

:::warn
الـ Heap **مش** شجرة بحث. مفيش أي ضمان إن الشمال أصغر من اليمين. اللي مضمون بس إن الأب أصغر من أطفاله. عشان كده البحث عن قيمة معيّنة في heap بياخد O(n)، لكن الوصول للأصغر O(1).
:::

## الكود

```js title="min-heap.js" hl=5,6,17,18,19
class MinHeap {
  constructor() {
    this.heap = [];
  }

  get size() { return this.heap.length; }

  peek() { return this.heap[0]; } // O(1)

  push(value) {
    this.heap.push(value);              // ضيف في الآخر
    this.heapifyUp(this.heap.length - 1); // وطلّعه لمكانه
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;   // آخر عنصر ياخد مكان الـ root
      this.heapifyDown(0);   // ونزّله لمكانه
    }
    return top;
  }

  heapifyUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent] <= this.heap[i]) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  heapifyDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.heap[l] < this.heap[smallest]) smallest = l;
      if (r < n && this.heap[r] < this.heap[smallest]) smallest = r;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }
}

const h = new MinHeap();
[5, 3, 8, 1, 9, 2].forEach((x) => h.push(x));
h.peek(); // 1
h.pop();  // 1
h.pop();  // 2
```

**ليه `heapifyUp` بتمشي لفوق؟** العنصر الجديد بيتحط في الآخر (آخر مستوى)، فالمشكلة الوحيدة الممكنة إنه أصغر من أبوه. بنبدّلهم ونطلع، لحد ما يبقى في مكانه. المسار طوله O(log n).

**ليه `heapifyDown` بتنزل لتحت؟** العنصر اللي اتحط في الـ root جاي من الآخر، فممكن يكون أكبر من أطفاله. بنبدّله بالأصغر من أطفاله وننزل. كمان O(log n).

## التعقيد

@@table
| العملية | Min-Heap |
|---|---|
| `peek` | O(1) |
| `push` | O(log n) |
| `pop` | O(log n) |
| بحث عن قيمة | O(n) |
| بناء heap من n عنصر | **O(n)** مش O(n log n) |

:::tip
**ليه بناء heap بـ O(n)؟** لو أضفت n عنصر واحد ورا التاني، التكلفة n × log n. لكن طريقة **bottom-up** (نبدأ من آخر node عندها أطفال ونعمل heapifyDown لكل واحدة) بتطلع O(n)، لأن معظم الـ nodes في المستويات السفلية وبتنزل مسافة قصيرة. التفصيل في الدرس الجاي.
:::

## مقارنة التنفيذات

@@table
| التنفيذ | insert | extract | peek | مساحة | ملاحظات |
|---|---|---|---|---|---|
| Array غير مرتبة | O(1) | O(n) | O(n) | O(n) | بسيطة، سيئة لو الاستخراج كتير |
| Array مرتبة | O(n) | O(1) | O(1) | O(n) | إدخال مكلف |
| BST متوازنة | O(log n) | O(log n) | O(log n) | O(n) | زيادة في التعقيد بلا داعي |
| **Binary Heap** | **O(log n)** | **O(log n)** | **O(1)** | **O(n)** | الأفضل عمليًا |

:::exercise تحقق من Min-Heap
اكتب `isMinHeap(arr)` ترجّع `true` لو الـ array بتحقق شرط min-heap.

`[1, 3, 2, 7, 4, 9]` → `true` · `[1, 5, 2, 0]` → `false`

---solution
الشرط: كل node لازم تكون أصغر من أو تساوي أطفالها. مش محتاج تفحص كل زوج في الشجرة، كفاية تفحص كل node مع أطفالها المباشرين — وبكده كل الأزواج بتتغطى مرة واحدة.

```js title="is-min-heap.js" hl=3,4
function isMinHeap(arr) {
  const n = arr.length;
  for (let i = 0; i <= (n - 2) >> 1; i++) { // نص الـ array عندها أطفال
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n && arr[i] > arr[l]) return false;
    if (r < n && arr[i] > arr[r]) return false;
  }
  return true;
}

isMinHeap([1, 3, 2, 7, 4, 9]); // true
isMinHeap([1, 5, 2, 0]);       // false
```

**ليه بنقف عند `(n-2) >> 1`؟** لأن الـ nodes من `(n/2)` وطالع كلها leaves، ملهاش أطفال، فمفيش حاجة نفحصها. لو كملت للآخر، الشروط `l < n` و `r < n` هتمنع الخطأ، لكن الفحص بيبقى شغل زيادة.

**التحقق على المثال التاني:** `[1,5,2,0]` — الـ node 1 عندها أطفال 5 و 2 (تمام)، لكن الـ node 5 عندها طفل 0 و `5 > 0` → false ✓

**التعقيد:** O(n) وقت و O(1) مساحة.
:::

:::exercise أكبر k عنصر
اكتب `topK(arr, k)` ترجّع أكبر k عنصر في الـ array، بوقت O(n log k) ومساحة O(k).

---solution
الحيلة: استخدم **min-heap** بحجم k. الـ heap بيحتفظ بأكبر k عنصر شفناهم، و**أصغرهم** موجود في الـ root — وده اللي بيخلينا نعرف إمتى نرمي عنصر.

```js title="top-k.js" hl=5,6,7,8
function topK(arr, k) {
  const heap = new MinHeap();

  for (const x of arr) {
    heap.push(x);
    if (heap.size > k) heap.pop(); // ارمي الأصغر من أكبر k
  }
  return heap.heap.sort((a, b) => b - a);
}

topK([5, 1, 9, 3, 7, 2, 8], 3); // [9, 8, 7]
```

**الخطوات على `[5,1,9,3,7,2,8]` و k = 3:**

@@table
| العنصر | الـ heap بعد الإضافة | بعد الحذف |
|---|---|---|
| 5 | [5] | — |
| 1 | [1, 5] | — |
| 9 | [1, 5, 9] | — |
| 3 | [1, 3, 9, 5] | [3, 5, 9] (شال 1) |
| 7 | [3, 5, 9, 7] | [5, 7, 9] (شال 3) |
| 2 | [2, 5, 9, 7] | [5, 7, 9] (شال 2) |
| 8 | [5, 7, 9, 8] | [7, 8, 9] (شال 5) |

النتيجة: `[9, 8, 7]` ✓

**التعقيد:** كل عنصر بيدخل مرة (O(log k)) وممكن يخرج مرة (O(log k))، فالإجمالي **O(n log k)**. لو k صغيرة، ده أسرع بكتير من ترتيب الـ array كلها O(n log n)، والمساحة O(k) بس.

**ليه min-heap مش max-heap؟** لأننا عايزين نعرف **أصغر** العناصر اللي في المجموعة المختارة، عشان نعرف مين يستاهل يخرج. الـ max-heap كان هيدينا أكبر واحد، وده مش اللي محتاجين نرميه.
:::
