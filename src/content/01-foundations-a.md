---
num: 1
title: Algorithms & Data Structures
cat: foundations
summary: الفرق بين الـ algorithm والـ data structure، وليه اختيار الاتنين هو اللي بيحدد سرعة البرنامج.
keywords: algorithm, data structure, ADT, complexity, array, set, operations
minutes: 9
---

@@lead
البرنامج مش بس كود شغال. البرنامج الكويس = اختيار صح للـ **data structure** اللي تخزّن البيانات + **algorithm** اللي تشتغل عليها. الدرس ده بيحط الأساس قبل أي كود.

## يعني إيه Algorithm؟

الـ **algorithm** هو مجموعة خطوات محدودة وواضحة بتحوّل input لـ output. مش لازم يكون كود، ممكن يكون وصف بالكلام، بس لازم تتوفر فيه أربع شروط:

- **Finite**: بيخلص بعد عدد خطوات معروف، مش بيلف للأبد.
- **Definite**: كل خطوة محددة ومفيش فيها لبس.
- **Input / Output**: بياخد بيانات ويرجّع نتيجة.
- **Effective**: كل خطوة قابلة للتنفيذ فعليًا.

مثال بسيط: عندك array وفيها رقم، عايز تعرف مكانه. تقدر تمشي عليهم واحد واحد (linear search) أو تقسمهم نصين لو مرتبين (binary search). **نفس المشكلة، نفس اللغة، فرق في التكلفة ممكن يوصل لملايين الخطوات.**

## يعني إيه Data Structure؟

الـ **data structure** هي طريقة ترتيب وتخزين البيانات في الذاكرة، بحيث عمليات معينة تبقى رخيصة. مفيش structure «أحسن» في المطلق: كل واحدة قوية في حاجة وضعيفة في حاجة.

- **Array**: وصول سريع بالـ index، لكن الإدخال في النص بيلزق العناصر.
- **Linked List**: إدخال وحذف سريع، لكن الوصول بيمشي من الأول.
- **Hash Table / Set**: بحث فوري تقريبًا بمفتاح.
- **Stack / Queue**: بتنظّم ترتيب المعالجة.
- **Tree / Heap / Graph**: بتنظّم علاقات وترتيب أولويات.

### ADT مقابل Implementation

الـ **ADT** (Abstract Data Type) هو الوصف: البيانات المخزنة + العمليات المسموحة + سلوكها، من غير ما يقول إزاي. مثال: الـ **Stack** عنده `push` و `pop` و `peek`، وقاعدة إن آخر حاجة دخلت هي أول حاجة تطلع.

الـ **implementation** هو التنفيذ الفعلي. الـ Stack ممكن يتعمل بـ array أو بـ linked list. نفس الـ ADT بالظبط، لكن التكلفة والسلوك التفصيلي بيختلفوا. لما تسمع «Stack» في الامتحان أو الشغل، اسأل نفسك: ده الـ ADT ولا تنفيذ معيّن؟

:::note
الـ **Priority Queue** مثال واضح: هو ADT، والـ **Binary Heap** هو أشهر implementation ليه. الدرس 18 مخصص للفرق ده.
:::

## ليه الاتنين مرتبطين؟

الـ algorithm بيعتمد على الـ data structure اللي بيشتغل عليها. خد المثال ده: عندك array وعايز تعرف فيها رقم مكرر ولا لأ.

الحل المباشر: قارن كل عنصر بكل عنصر بعده.

```js title="naive-duplicate.js" hl=2,3
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (arr[i] === arr[j]) return true;
  return false;
}
```

ده O(n²). لو الـ array فيها 10,000 عنصر، ده حوالي 50 مليون مقارنة. نفس الفكرة بـ **Set** (data structure مختلفة) بتبقى O(n):

```js title="set-duplicate.js" hl=2,3
function hasDuplicate(arr) {
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x)) return true; // شفناه قبل كده
    seen.add(x);
  }
  return false;
}
```

نفس اللغة، نفس المنطق، بس الـ Set بتقولك «الرقم ده موجود؟» في خطوة واحدة تقريبًا. **ده معنى إن الـ data structure جزء من الـ algorithm.**

## العمليات اللي بنقيسها

قبل ما تختار structure، حدد إيه العمليات اللي هتحصل كتير:

- **Access** بالـ index أو بالمفتاح.
- **Search** عن قيمة.
- **Insert** و **Delete**.
- **Traverse** كل العناصر بالترتيب.

الجدول ده ملخص سريع للتكلفة المتوسطة (التفاصيل في الدروس الجاية):

@@table
| Structure | Access | Search | Insert | Delete |
|---|---|---|---|---|
| Array | O(1) بالـ index | O(n) | O(n) في النص · O(1) في الآخر | O(n) |
| Linked List | O(n) | O(n) | O(1) في الأول | O(1) لو ماسك الـ node |
| Hash Table / Set | — | O(1) متوسط | O(1) متوسط | O(1) متوسط |
| Binary Search Tree | O(log n) متوسط | O(log n) متوسط | O(log n) متوسط | O(log n) متوسط |
| Binary Heap | O(1) للـ min/max | O(n) | O(log n) | O(log n) للـ root |

:::tip
اختيار الـ structure الصح بيحل نص المشكلة قبل ما تكتب أي algorithm. ولو البيانات صغيرة (مثلًا 20 عنصر)، الـ array البسيط هيكسب دايمًا لأن التكلفة الإضافية مش مستاهلة.
:::

## خطوات حل أي مشكلة

1. اكتب العمليات اللي محتاجها وعددها المتوقع.
2. اختار الـ structure اللي بتعمل العمليات دي بأرخص تكلفة.
3. اكتب الـ algorithm، واحسب الـ Big O.
4. لو الأرقام كبيرة، فكّر لو في structure تانية تقلل مرتبة التعقيد.

:::exercise اختار الـ Data Structure المناسبة
عندك أربع حالات. اختار الـ structure الأنسب وعلّل في سطرين:

1. تطبيق بيستقبل كلمة من المستخدم كل ثانية، وعايز تعرف لو الكلمة اتقالت قبل كده.
2. محرر نصوص عايز ميزة Undo لآخر 50 عملية.
3. نظام طلبات مطعم: الطلبات بتتنفذ بترتيب وصولها.
4. عايز أرجع أعناصر array بالـ index بسرعة، والعدد ثابت تقريبًا.

---solution
الحل مبني على سؤال واحد: **إيه العملية اللي بتتكرر أكتر؟**

1. **Set**: العملية الأساسية هي «الكلمة دي موجودة؟» وده بالظبط شغل الـ hash، O(1) متوسط لكل كلمة. لو استخدمت array هتدوّر خطيًا كل مرة.
2. **Stack**: الـ Undo عايز آخر عملية، وده LIFO. لو عايز تحدد 50 عملية بس، تقدر تعمل `stack.length > 50` وتشيل الأقدم من القاع، أو تستخدم circular buffer.
3. **Queue**: الطلبات بتخرج بترتيب دخولها، FIFO. في JS متستخدمش `shift()` على array كبير، استخدم مؤشر `head` أو linked list.
4. **Array**: الوصول بالـ index هو أسرع عملية ممكنة O(1)، ومفيش داعي لأي تعقيد إضافي.

```js title="undo-stack.js"
const undoStack = [];
const LIMIT = 50;

function doAction(action) {
  undoStack.push(action);
  if (undoStack.length > LIMIT) undoStack.shift(); // سيب آخر 50 بس
}

function undo() {
  return undoStack.pop() || null; // آخر عملية دخلت
}
```
:::

:::exercise من O(n²) لـ O(n)
الكود ده بيرجّع أول عنصر متكرر في array، أو `null` لو مفيش. حوّله لـ O(n) واشرح ليه التحويل بيشتغل.

```js
function firstDuplicate(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (arr[i] === arr[j]) return arr[i];
  return null;
}
```

---solution
الحل القديم بيسأل سؤال «فيه حد قبله بيساويه؟» وكل سؤال بياخد لفة على باقي الـ array، فالنتيجة O(n²).

الحل الجديد بيحتفظ بكل عنصر شفناه في **Set**، ولما يلاقي عنصر موجود في الـ Set يبقى ده أول مكرر، لأننا ماشيين بالترتيب من الأول.

```js title="first-duplicate.js" hl=3,4
function firstDuplicate(arr) {
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x)) return x; // أول واحد يتكرر
    seen.add(x);
  }
  return null;
}
```

@@output
firstDuplicate([3, 7, 1, 7, 3])  ->  7
firstDuplicate([1, 2, 3])        ->  null

**التحليل:**
- الـ loop بتلف على العناصر مرة واحدة: O(n).
- كل `has` و `add` على Set متوسط O(1).
- الميموري الزيادة O(n) للـ Set.

يعني استبدلنا وقت بـ مساحة. ده مقايضة (trade-off) بتتكرر في كل الدروس الجاية.
:::

===LESSON===
---
num: 2
title: Big O Notation
cat: foundations
summary: إزاي تقيس سرعة الكود من غير ساعة: نمو الوقت مع كبر الـ input، وأشهر المراتب وقواعد الحساب.
keywords: big o, complexity, time complexity, space complexity, log n, growth
minutes: 11
---

@@lead
Big O مش بتقيس الثواني، بتقيس **إزاي** الوقت بيكبر لما الـ input يكبر. ده اللي بيفرق بين كود بيخلص في لحظة وكود بيقف الجهاز.

## الفكرة الأساسية

لو عندك دالة بتاخد array بحجم **n**، الـ Big O بتوصف نمو عدد العمليات مع نمو n، وتتجاهل:

- سرعة الجهاز.
- لغة البرمجة.
- الثوابت الصغيرة.

عشان كده بنكتب `O(n)` مش «حوالي 0.02 ثانية». الرقم بيتغير مع الجهاز، لكن النمو ثابت.

```js title="example.js"
function sum(arr) {
  let total = 0;
  for (const x of arr) total += x; // بتتنفذ n مرة
  return total;
}
// الوقت بيكبر خطيًا مع n  ->  O(n)
```

## O و Ω و Θ

الثلاثة بيوصفوا حدود مختلفة لنفس الدالة:

- **O (Big O)**: حد أعلى، يعني أسوأ حالة. «مش هيكون أبطأ من كده».
- **Ω (Big Omega)**: حد أدنى، أحسن حالة.
- **Θ (Big Theta)**: الحد الأعلى والأدنى نفس الشكل، يعني وصف مضبوط.

في الممارسة بنقول Big O وبنقصد **أسوأ حالة** إلا لو حددنا غير كده. مثال: البحث الخطي عن عنصر موجود في أول الـ array بيخلص في خطوة واحدة (أحسن حالة Ω(1))، لكن أسوأ حالة O(n) لما يكون في الآخر أو مش موجود.

## أشهر المراتب

@@table
| المرتبة | الاسم | مثال | n = 1,000,000 |
|---|---|---|---|
| O(1) | constant | الوصول لـ `arr[i]` | خطوة واحدة |
| O(log n) | logarithmic | binary search | ~20 خطوة |
| O(n) | linear | المرور على كل عنصر | 1,000,000 |
| O(n log n) | linearithmic | merge sort · heap sort | ~20,000,000 |
| O(n²) | quadratic | bubble · selection · insertion | 1,000,000,000,000 |
| O(2ⁿ) | exponential | كل الـ subsets | مستحيل عمليًا |
| O(n!) | factorial | كل الترتيبات | مستحيل عمليًا |

الفرق بين O(log n) و O(n) مش فرق صغير، ده فرق بين 20 خطوة ومليون. وده اللي بيخلي الـ binary search أهم فكرة في الكورس كله.

[[diagram:big-o-growth]]

## قواعد الحساب

### 1. شيل الثوابت

`O(2n)` = `O(n)` و `O(n/2)` = `O(n)`. اللي يهمنا شكل المنحنى، مش الارتفاع.

### 2. شيل الحدود الأصغر

`O(n² + n)` = `O(n²)`، لأن n² بيكبر أسرع بكتير ويغطي على الباقي.

### 3. Loops ورا بعض = جمع

```js title="sequential.js"
for (const x of a) {} // n
for (const y of b) {} // m
// O(n + m) مش O(n * m)
```

### 4. Loops جوّه بعض = ضرب

```js title="nested.js"
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) {} // O(n²)
```

### 5. الـ log بيظهر لما بنقسّم

لو كل خطوة بتقلل المشكلة للنص، عدد الخطوات = log₂(n). الـ binary search، والـ heap، والـ balanced tree كلهم على الفكرة دي.

### 6. الـ loop اللي بيتقسم

```js title="halving.js"
for (let i = 1; i < n; i *= 2) {} // O(log n)
```

## أمثلة محلولة

```js title="examples.js"
// 1) O(1): عدد الخطوات ثابت مهما كبر الـ array
function first(arr) {
  return arr[0];
}

// 2) O(n): loop واحدة
function max(arr) {
  let m = arr[0];
  for (const x of arr) if (x > m) m = x;
  return m;
}

// 3) O(n²): loop جوّه loop، الاتنين على نفس الـ n
function pairs(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = 0; j < arr.length; j++)
      console.log(arr[i], arr[j]);
}

// 4) O(n log n): loop خطية، وجواها loop بتقسم
function weird(n) {
  for (let i = 0; i < n; i++)
    for (let j = 1; j < n; j *= 2) {}
}
```

:::note
`for (let j = i; j < n; j++)` جوّه loop من 0 لـ n بتطلع `n(n+1)/2` خطوة، وده برضه O(n²) لأننا شيلنا الثوابت والحدود الأصغر.
:::

## Space Complexity

مش بس الوقت. في كود بياخد ميموري زيادة:

- **O(1)**: عدد متغيرات ثابت، زي bubble sort.
- **O(n)**: array جديدة بحجم الـ input، زي merge sort.
- **O(log n)**: عمق الـ recursion في quicksort المتوازن.

```js title="space.js"
function double(arr) {
  const out = [];              // O(n) مساحة
  for (const x of arr) out.push(x * 2);
  return out;
}
```

:::warn
الـ recursion نفسها بتاخد مساحة على الـ call stack. دالة بتستدعي نفسها n مرة = O(n) مساحة حتى لو مفيش arrays جديدة.
:::

:::exercise احسب الـ Big O
حدد تعقيد كل دالة واشرح السبب في سطر.

```js
function a(n) {
  let s = 0;
  for (let i = 0; i < n; i += 3) s += i;
  return s;
}

function b(arr) {
  let s = 0;
  for (let i = 0; i < arr.length; i++)
    for (let j = 0; j < 10; j++) s += arr[i];
  return s;
}

function c(n) {
  if (n <= 1) return 1;
  return c(n / 2) + 1;
}

function d(arr) {
  arr.sort((x, y) => x - y);
  return arr[0];
}
```

---solution
1. **a = O(n)**. الـ `i += 3` بتخلي عدد الخطوات n/3، والثوابت بتتشال.
2. **b = O(n)**. الـ loop الداخلية ثابتة (10 لفات) مهما كبر الـ input، فبتتشال زي أي ثابت. لو كانت `j < arr.length` كانت بقت O(n²).
3. **c = O(log n)**. كل استدعاء بيقسم n على 2، فعدد الاستدعاءات log₂(n) قبل ما توصل لـ 1.
4. **d = O(n log n)**. الـ `sort` في JS هو O(n log n)، وهو الأغلى في الدالة، والوصول لـ `arr[0]` بعديه O(1) فبيتشال.

**القاعدة اللي بنتعلمها:** الـ loop الثابتة مش بتخلي التعقيد أسوأ، بس البرومبت بيحب يلخبط بيها.
:::

:::exercise أسوأ حالة مقابل أحسن حالة
اكتب دالة `contains(arr, target)` ترجّع `true/false`، وحدد الـ Big O في الحالات التلاتة: أحسن حالة، أسوأ حالة، والحالة المتوسطة.

---solution
```js title="contains.js"
function contains(arr, target) {
  for (const x of arr) {
    if (x === target) return true; // خرجنا بدري
  }
  return false;
}
```

- **أحسن حالة Ω(1)**: الهدف في أول عنصر.
- **أسوأ حالة O(n)**: الهدف في آخر عنصر أو مش موجود خالص، فلازم نمشي على الكل.
- **متوسط O(n)**: لو الهدف موجود، في المتوسط بنلاقيه في نص الـ array، و n/2 = O(n).

عشان كده بنقول عن الدالة دي **O(n)**: أسوأ حالة هي اللي بتحدد الوعد اللي بنقوله للمستخدم.
:::

===LESSON===
---
num: 3
title: Search Algorithms
cat: foundations
summary: البحث الخطي والبحث الثنائي: إمتى تستخدم كل واحد، الكود، وأخطاء الـ off-by-one الشهيرة.
keywords: linear search, binary search, sorted, log n, off-by-one, lower bound
minutes: 10
---

@@lead
البحث هو أول خوارزمية حقيقية في الكورس، وفيه أهم فكرة: **لو البيانات مرتبة، تقدر تشيل نص الاحتمالات في كل خطوة**.

## Linear Search

أبسط طريقة: امشي على العناصر واحد واحد لحد ما تلاقي الهدف.

```js title="linear-search.js"
function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i; // رجّع المكان
  }
  return -1; // مش موجود
}

linearSearch([5, 2, 9, 1], 9); // 2
```

- **الوقت**: O(n) أسوأ حالة.
- **المساحة**: O(1).
- **شرط**: مفيش. بتشتغل على array مرتبة أو مش مرتبة.
- **مناسبة لـ**: بيانات صغيرة، أو بحث مرة واحدة على بيانات مش مرتبة.

## Binary Search

لو الـ array **مرتبة**، مش محتاج تدوّر من الأول. قارن بالعنصر اللي في النص:

- لو الهدف أكبر منه، الهدف (لو موجود) في النص التاني اليمين.
- لو أصغر، في النص التاني الشمال.
- كرر على النص اللي فيه احتمال.

كل مقارنة بتشيل نص الاحتمالات، فعدد الخطوات log₂(n).

[[diagram:binary-search-steps]]

```js title="binary-search.js" hl=4,5,6
function binarySearch(arr, target) {
  let lo = 0;
  let hi = arr.length - 1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;   // نفس Math.floor((lo + hi) / 2)
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; // ارمي النص الشمال
    else hi = mid - 1;                   // ارمي النص اليمين
  }
  return -1;
}

binarySearch([2, 5, 8, 12, 16, 23, 38, 56], 23); // 5
```

### النسخة الـ Recursive

```js title="binary-search-recursive.js"
function binarySearchRec(arr, target, lo = 0, hi = arr.length - 1) {
  if (lo > hi) return -1;              // خلصت المساحة
  const mid = Math.floor((lo + hi) / 2);
  if (arr[mid] === target) return mid;
  if (arr[mid] < target) return binarySearchRec(arr, target, mid + 1, hi);
  return binarySearchRec(arr, target, lo, mid - 1);
}
```

نفس المنطق، بس الـ recursion بتاخد O(log n) مساحة على الـ call stack، بينما النسخة الـ iterative O(1).

## ليه O(log n)؟

كل خطوة بتقسم الباقي على 2. عدد المرات اللي تقدر تقسم فيها n لحد ما توصل لـ 1 = log₂(n):

@@table
| حجم الـ array | عدد الخطوات (أسوأ حالة) |
|---|---|
| 10 | 4 |
| 1,000 | 10 |
| 1,000,000 | 20 |
| 1,000,000,000 | 30 |

مليار عنصر في 30 مقارنة. ده الفرق بين دقيقة وأجزاء من الثانية.

## الأخطاء الشائعة

:::warn
**1. تشغيل binary search على array مش مرتبة.** النتيجة غلط من غير أي error، والكود هيبان شغال.

**2. `while (lo < hi)` بدل `lo <= hi`.** بيخليك تفوت حالة إن العنصر الأخير هو الهدف.

**3. نسيان `+ 1` و `- 1`.** `lo = mid` أو `hi = mid` بتعمل loop لا نهائية لما `lo` و `hi` يبقوا متجاورين.

**4. حساب `mid` بشكل غلط في لغات تانية.** في JS مفيش overflow لأن الأرقام doubles، لكن في C/Java لازم `lo + (hi - lo) / 2`.
:::

## المقارنة

@@table
| | Linear Search | Binary Search |
|---|---|---|
| شرط البيانات | مفيش | لازم مرتبة |
| الوقت | O(n) | O(log n) |
| المساحة | O(1) | O(1) iterative · O(log n) recursive |
| إدخال عنصر جديد | O(1) في الآخر | O(n) للحفاظ على الترتيب |
| الأنسب | بيانات صغيرة أو غير مرتبة | بحث متكرر على بيانات ثابتة |

:::tip
لو هتبحث كتير على نفس البيانات، **الترتيب مرة واحدة (O(n log n))** وبعدها بحث O(log n) لكل استعلام أرخص من بحث خطي كل مرة.
:::

:::exercise أول مكان للعنصر (Lower Bound)
اكتب دالة `lowerBound(arr, target)` على array مرتبة فيها تكرار، ترجّع **أول index** فيه قيمة أكبر من أو تساوي `target`، أو `arr.length` لو مفيش. لازم تبقى O(log n).

مثال: `lowerBound([1, 2, 2, 2, 5, 9], 2)` = `1`، و `lowerBound([1, 2, 2, 2, 5, 9], 3)` = `4`.

---solution
الفكرة: الـ binary search العادي بيقف أول ما يلاقي الهدف. هنا إحنا مش عايزين نوقف، عايزين نفضل ندوّر على يسار أي عنصر مطابق، ونحتفظ بأحسن إجابة لقيناها لحد دلوقتي.

```js title="lower-bound.js" hl=7,8
function lowerBound(arr, target) {
  let lo = 0;
  let hi = arr.length; // لاحظ: مش length - 1

  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < target) lo = mid + 1; // النص الشمال كله أصغر
    else hi = mid;                       // mid ممكن يكون الإجابة
  }
  return lo; // أول مكان >= target
}
```

**الخطوات بالتفصيل:**

1. `hi = arr.length` مش `length - 1`، عشان نحتاج مكان «مفيش» بعد آخر عنصر.
2. الشرط `lo < hi` لأن `lo` هو الإجابة، ولما يتساووا بنقف.
3. لو `arr[mid] < target`، يبقى `mid` مستحيل يكون الإجابة، فنبدأ من `mid + 1`.
4. غير كده `mid` ممكن يكون الإجابة، فبنحتفظ بيه في `hi` من غير ما نشيله.

@@output
lowerBound([1, 2, 2, 2, 5, 9], 2)  ->  1
lowerBound([1, 2, 2, 2, 5, 9], 3)  ->  4
lowerBound([1, 2, 2, 2, 5, 9], 10) ->  6  (طول الـ array)

عدد التكرارات log₂(n) لأن المسافة بين `lo` و `hi` بتقسم على 2 كل مرة.
:::

:::exercise عدّ التكرارات في O(log n)
عندك array مرتبة. اكتب دالة `countOccurrences(arr, target)` ترجّع عدد مرات تكرار `target`، بوقت O(log n) مش O(n).

---solution
مش هنمشي على العناصر. بنستخدم `lowerBound` مرتين: مرة لأول مكان فيه `target`، ومرة لأول مكان فيه قيمة أكبر من `target`. الفرق بينهم هو العدد.

```js title="count-occurrences.js" hl=5,6
function countOccurrences(arr, target) {
  const first = lowerBound(arr, target);
  // أول عنصر أكبر من target = lowerBound(target + 1)
  // بس للأرقام الصحيحة. للحالة العامة نكتب upperBound.
  const after = upperBound(arr, target);
  return after - first;
}

function upperBound(arr, target) {
  let lo = 0, hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] <= target) lo = mid + 1; // ارمي المتساوي كمان
    else hi = mid;
  }
  return lo;
}
```

@@output
const a = [1, 2, 2, 2, 5, 9];
countOccurrences(a, 2); // upperBound=4 - lowerBound=1 = 3
countOccurrences(a, 7); // 4 - 4 = 0

**ليه مش `target + 1`؟** لأنها بتشتغل بس مع الأعداد الصحيحة. لو الـ array فيها أرقام عشرية، `2 + 1` ممكن يعدي عناصر تانية. `upperBound` بتحل نفس المشكلة مع أي نوع قابل للمقارنة.

**التعقيد:** استدعاءين binary search = 2 log n = **O(log n)** بعد شيل الثابت.
:::
