---
num: 4
title: Array Vs. Linked List
cat: foundations
summary: التخزين المتصل مقابل الـ nodes المترابطة بالمؤشرات، وتكلفة كل عملية في الاتنين.
keywords: array, linked list, node, pointer, contiguous, insert, delete, reverse
minutes: 11
---

@@lead
السؤال مش «مين أسرع؟»، السؤال **«أنا بعمل إيه أكتر: وصول عشوائي بالـ index ولا إدخال وحذف كتير؟»** الإجابة هي اللي تحدد تختار مين.

## Array: ذاكرة متصلة

الـ **array** بتحجز بلوك متصل من الذاكرة، وكل عنصر ليه نفس الحجم. عشان كده عنوان أي عنصر بيتحسب بمعادلة واحدة:

`address = start + index * size`

مفيش بحث، مفيش لفة. ده اللي بيخلي الوصول O(1).

[[diagram:array-vs-linked-list]]

**المشكلة:** العناصر ملزوقة في بعض. لو عايز تحشر عنصر في النص، لازم تزحزح كل اللي بعده مكان واحد. ولو الذاكرة مش فاضية ورا الـ array، ممكن تحتاج تتنقل كله لمكان تاني.

```js title="array-ops.js"
const arr = [10, 20, 30, 40];

arr[2];            // 30  -> O(1) وصول مباشر
arr.push(50);      // O(1) في المتوسط (نهاية الـ array)
arr.unshift(5);    // O(n) كل العناصر بتتزحزح
arr.splice(1, 1);  // O(n) حذف من النص
arr.includes(30);  // O(n) بحث
```

:::note
الـ array في JavaScript مش array ثابتة زي C. هي **dynamic array**: لما تتملى، المحرك بيعمل array أكبر (عادة الضعف) وينقل العناصر. عشان كده `push` O(1) في المتوسط، لكن ممكن تبقى O(n) في اللحظة اللي بتكبر فيها.
:::

## Linked List: nodes ومؤشرات

الـ **linked list** مش بتخزن العناصر جنب بعض. كل عنصر اسمه **node**، وبيحتوي على:

- **value**: القيمة.
- **next**: مؤشر (reference) على الـ node اللي بعده.

[[diagram:linked-list-node]]

آخر node بيكون `next = null`. ومفيش وصول بالـ index: عشان توصل للعنصر الخامس، لازم تعدي على الأربعة اللي قبله.

```js title="linked-list.js"
class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }

  // إدخال في الأول: O(1)
  prepend(value) {
    const node = new Node(value);
    node.next = this.head;
    this.head = node;
    this.size++;
  }

  // إدخال في الآخر: O(n) لأننا بنمشي للآخر
  append(value) {
    const node = new Node(value);
    if (!this.head) { this.head = node; this.size++; return; }
    let cur = this.head;
    while (cur.next) cur = cur.next;
    cur.next = node;
    this.size++;
  }

  // بحث: O(n)
  find(value) {
    let cur = this.head;
    while (cur) {
      if (cur.value === value) return cur;
      cur = cur.next;
    }
    return null;
  }
}
```

## المقارنة

@@table
| العملية | Array | Linked List |
|---|---|---|
| الوصول بالـ index | O(1) | O(n) |
| البحث عن قيمة | O(n) | O(n) |
| إدخال في الأول | O(n) | O(1) |
| إدخال في الآخر | O(1) متوسط | O(1) لو ماسك tail · O(n) غير كده |
| إدخال في النص | O(n) | O(1) لو ماسك الـ node |
| حذف من الأول | O(n) | O(1) |
| مساحة زيادة | قليلة | مؤشر لكل node |
| الوصول العشوائي (random access) | ✅ | ❌ |

**Doubly linked list** فيها كمان مؤشر `prev`، فتقدر تمشي ورا وقدام، والحذف بيبقى أسهل لأنك ماسك اللي قبله. التكلفة: مؤشر زيادة لكل node.

## إمتى تستخدم إيه؟

- **Array**: أغلب الحالات. الوصول بالـ index، اللف على العناصر، والبيانات اللي حجمها ثابت. في JS الـ array هي الاختيار الافتراضي.
- **Linked List**: لما الإدخال والحذف بيحصلوا كتير في أماكن معروفة (زي queue أو LRU cache)، أو لما الحجم كبير ومش عايز تعيد تخصيص ذاكرة متصلة.

:::warn
في JavaScript تحديدًا، الـ linked list نادرًا ما تكسب على الـ array في السرعة الفعلية، لأن الـ array مبنية على ذاكرة متصلة والـ CPU cache بيحبها، والـ nodes بتبقى متفرقة في الذاكرة. الـ linked list بتكسب في **الفكرة** والتكلفة النظرية، وفي لغات تانية زي C++ أو Java بتفرق أكتر.
:::

:::exercise اعكس Linked List
اكتب دالة `reverse(head)` بتعكس ترتيب الـ linked list في مكانها (in-place) وترجّع الـ head الجديد، بوقت O(n) ومساحة O(1).

---solution
الفكرة: إحنا محتاجين نقلب كل مؤشر `next` يبص على اللي قبله بدل اللي بعده. المشكلة إن لما نغيّر `next` بنفقد الطريق لباقي الليستة، فمحتاجين نحتفظ بثلاث مؤشرات:

- `prev`: الـ node اللي قبله (بيبدأ `null`).
- `cur`: الـ node الحالي.
- `next`: الـ node اللي بعده، بنحتفظ بيه قبل ما نغيّر.

```js title="reverse-list.js" hl=5,6,7
function reverse(head) {
  let prev = null;
  let cur = head;

  while (cur) {
    const next = cur.next; // 1) احفظ اللي بعده
    cur.next = prev;       // 2) اقلب المؤشر
    prev = cur;            // 3) قدّم prev
    cur = next;            // 4) قدّم cur
  }
  return prev; // آخر node بقت الـ head الجديد
}
```

**تتبع على `1 -> 2 -> 3`:**

@@table
| الدورة | prev | cur | next | الليستة بعد القلب |
|---|---|---|---|---|
| 1 | null | 1 | 2 | 1 -> null |
| 2 | 1 | 2 | 3 | 2 -> 1 -> null |
| 3 | 2 | 3 | null | 3 -> 2 -> 1 -> null |

بعد آخر دورة `cur` بيبقى `null`، و `prev` بيبقى آخر node، وهو الـ head الجديد.

**التعقيد:** كل node بتتزار مرة واحدة = O(n) وقت، وثلاث متغيرات بس = O(1) مساحة.
:::

:::exercise احذف node من النص
اكتب `deleteValue(head, value)` تحذف أول node قيمتها `value` من singly linked list، وترجّع الـ head (ممكن يتغير لو الحذف من الأول).

---solution
في الـ linked list الحذف محتاج **الـ node اللي قبل** المحذوف، عشان تعدّل `prev.next`. الحالة الخاصة هي حذف الـ head نفسه، لأن مفيش node قبله.

```js title="delete-value.js" hl=4,10,11
function deleteValue(head, value) {
  if (!head) return null;

  // حالة خاصة: الحذف من الأول
  if (head.value === value) return head.next;

  let prev = head;
  while (prev.next) {
    if (prev.next.value === value) {
      prev.next = prev.next.next; // تخطَّ الـ node
      return head;
    }
    prev = prev.next;
  }
  return head; // مش موجود
}
```

**ليه بنبص على `prev.next` مش على `prev`؟** لأننا محتاجين نقف على الـ node اللي **قبل** المحذوف. لو وقفنا على المحذوف نفسه، مش هنعرف نوصّل اللي قبله باللي بعده.

@@output
1 -> 2 -> 3 -> 4
deleteValue(head, 3)  ->  1 -> 2 -> 4
deleteValue(head, 1)  ->  2 -> 3 -> 4   (head اتغير)
deleteValue(head, 9)  ->  زي ما هي

**التعقيد:** O(n) وقت، O(1) مساحة.
:::

===LESSON===
---
num: 5
title: Queue Vs Stack
cat: foundations
summary: LIFO و FIFO، تنفيذهم في JavaScript من غير أخطاء الأداء، واستخدامات كل واحد في الكود الحقيقي.
keywords: stack, queue, lifo, fifo, push, pop, enqueue, dequeue, parentheses
minutes: 10
---

@@lead
الاتنين نفس الفكرة: بتخزن عناصر وترجّعها. الفرق الوحيد هو **مين يطلع الأول**. الفرق البسيط ده هو اللي بيحدد كل استخدام.

## Stack: آخر واحد يدخل أول واحد يطلع

الـ **Stack** شغال بقاعدة **LIFO** (Last In, First Out). زي رصة أطباق: بتحط فوق، وبتشيل من فوق.

العمليات:

- `push(x)`: ضيف فوق.
- `pop()`: شيل اللي فوق ورجّعه.
- `peek()`: بص على اللي فوق من غير ما تشيله.
- `isEmpty()`: فاضي ولا لأ.

[[diagram:stack-vs-queue]]

في JavaScript الـ array جاهزة للشغل ده، والعمليتين O(1):

```js title="stack.js"
const stack = [];

stack.push(1);   // [1]
stack.push(2);   // [1, 2]
stack.pop();     // 2  ->  [1]
stack.peek;      // مش موجودة، استخدم stack[stack.length - 1]
```

## Queue: أول واحد يدخل أول واحد يطلع

الـ **Queue** شغال بقاعدة **FIFO** (First In, First Out). زي طابور عيش: اللي واقف الأول بيتخدم الأول.

- `enqueue(x)`: ضيف في الآخر.
- `dequeue()`: شيل من الأول.
- `front()`: بص على الأول.

هنا بيظهر أول فخ حقيقي في JS:

```js title="queue-naive.js" hl=3
const q = [];
q.push(1);
q.shift(); // O(n) !!! كل العناصر بتتزحزح
```

`shift()` بتحذف من الأول وتزحزح كل العناصر، فبتبقى O(n). لو الـ queue فيها 100,000 عنصر وبتستدعي `shift` كل مرة، البرنامج هيبقى بطيء من غير ما تعرف ليه.

### الحل: مؤشر head

بدل ما نزحزح العناصر، بنسيبها ونحرك مؤشر. الـ `dequeue` بيبقى O(1):

```js title="queue.js" hl=6,11
class Queue {
  constructor() {
    this.items = [];
    this.head = 0; // مؤشر أول عنصر
  }

  enqueue(x) {
    this.items.push(x); // O(1)
  }

  dequeue() {
    if (this.head >= this.items.length) return undefined;
    const x = this.items[this.head];
    this.items[this.head] = undefined; // ساعد الـ garbage collector
    this.head++;
    return x; // O(1)
  }

  get size() {
    return this.items.length - this.head;
  }
}
```

:::note
لو الـ queue بتكبر باستمرار، الـ array الداخلية هتفضل تكبر والذاكرة مش بتتحرر. حل تاني: **circular queue** بحجم ثابت، أو linked list بـ `head` و `tail`.
:::

## الاستخدامات

@@table
| | Stack (LIFO) | Queue (FIFO) |
|---|---|---|
| المبدأ | آخر واحد يدخل يطلع الأول | أول واحد يدخل يطلع الأول |
| أمثلة حقيقية | الـ call stack · زرار Undo · رجوع في المتصفح · تحليل الأقواس | طابور الطباعة · معالجة الطلبات · BFS في الجراف · message queues |
| في الخوارزميات | DFS (الدرس 20) · backtracking | BFS (الدرس 20) · topological sort (الدرس 23) |
| العمليات | push / pop / peek | enqueue / dequeue / front |
| التعقيد | O(1) لكل عملية | O(1) لكل عملية (بمؤشر) |

:::tip
كل recursion ممكن تتحول لـ stack صريح. الـ call stack نفسه هو stack: كل استدعاء دالة بيتحط فوق، ويرجع لما يخلص.
:::

:::exercise تحقق من الأقواس
اكتب `isValid(s)` ترجّع `true` لو الأقواس في النص متوازنة، بشرط كل نوع يقفل بنوعه.

`"()[]{}"` ✅ · `"(]"` ❌ · `"([{}])"` ✅ · `"(()"` ❌

---solution
الـ stack هو الحل الطبيعي: كل قوس فتح بيتحفظ، وكل قوس قفل لازم يقابل **آخر** قوس فتح — وده بالظبط LIFO.

```js title="valid-parentheses.js" hl=9,10,11
function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];

  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);              // قوس فتح -> احفظه
    } else if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false; // لازم يطابق الأخير
    }
  }
  return stack.length === 0; // لازم مفيش فتح متبقي
}
```

**تتبع `"([{}])"`:**

@@table
| الحرف | الـ stack بعد الخطوة | النتيجة |
|---|---|---|
| ( | ( | كمل |
| [ | ( [ | كمل |
| { | ( [ { | كمل |
| } | ( [ | طابق { |
| ] | ( | طابق [ |
| ) | فاضي | طابق ( |

في الآخر الـ stack فاضي، يبقى `true`.

**ليه `stack.length === 0` في الآخر؟** لو النص `"(()"`، كل الأقواس اللي اتقفلت كانت صح، بس فضل قوس فتح في الـ stack، يبقى مش متوازن.

**التعقيد:** O(n) وقت و O(n) مساحة في أسوأ حالة (كل الأقواس فتح).
:::

:::exercise Queue باستخدام Stack-ين
نفّذ queue (FIFO) باستخدام stack-ين بس، بحيث `enqueue` و `dequeue` يبقوا O(1) في المتوسط.

---solution
الفكرة: stack واحد للدخول (`inbox`) وواحد للخروج (`outbox`). لما تحتاج تطلع عنصر والـ `outbox` فاضي، اقلب كل الـ `inbox` فيه، فيبقى أول عنصر دخل هو أول واحد في قمة الـ `outbox`.

```js title="queue-two-stacks.js" hl=8,9,10,15,16
class QueueTwoStacks {
  constructor() {
    this.inbox = [];
    this.outbox = [];
  }

  enqueue(x) {
    this.inbox.push(x); // دايماً O(1)
  }

  dequeue() {
    if (this.outbox.length === 0) {
      // انقل واقلب مرة واحدة
      while (this.inbox.length) this.outbox.push(this.inbox.pop());
    }
    return this.outbox.pop();
  }
}
```

**ليه متوسط O(1)؟** كل عنصر بيتنقل من `inbox` لـ `outbox` **مرة واحدة بس** في حياته. لو عملت n عملية، إجمالي النقل n، يعني متوسط O(1) لكل عملية.

**أسوأ حالة O(n)** لما يحصل dequeue والـ outbox فاضي وعنده n عنصر — لكن ده مش بيتكرر لكل عملية.
:::

===LESSON===
---
num: 6
title: Hash Table Vs Set
cat: foundations
summary: إزاي الـ hashing بيوصل لعنصر في خطوة واحدة، والفرق بين Map و Set و Object في JavaScript.
keywords: hash table, hash set, map, set, collision, bucket, o(1), two sum
minutes: 11
---

@@lead
الـ hash table هي الـ data structure اللي بتحوّل البحث من O(n) لـ O(1). من غيرها، معظم الحلول السريعة في المشاكل كانت هتبقى loops متداخلة.

## الفكرة: من المفتاح للمكان

الـ **hash function** بتاخد مفتاح (نص، رقم، أي حاجة) وترجّع رقم. الرقم ده بيحدد الـ **bucket** (الخانة) اللي القيمة بتتخزن فيها. عشان تجيب القيمة، بتحسب الـ hash تاني وتروح على نفس الخانة مباشرة.

[[diagram:hash-buckets]]

```js title="hash-idea.js"
// مثال مبسط للفكرة (مش تنفيذ حقيقي)
function hash(key, size) {
  let h = 0;
  for (const ch of String(key)) {
    h = (h * 31 + ch.charCodeAt(0)) % size;
  }
  return h;
}

hash("name", 8);  // 3
hash("age", 8);   // 6
```

## التصادم (Collision)

لازم يحصل إن مفتاحين مختلفين يطلعوا نفس الرقم. ده اسمه **collision**، ومفيش هروب منه لأن عدد المفاتيح الممكنة أكبر من عدد الخانات. الحلول الشهيرة:

- **Chaining**: كل خانة فيها list من العناصر اللي وقعت فيها.
- **Open addressing**: لو الخانة مشغولة، دوّر على الخانة اللي بعدها.

مع chaining، البحث بيبقى: احسب الـ hash (O(1)) + امشي على list الخانة. لو التوزيع كويس، طول الـ list ثابت تقريبًا، فالمتوسط O(1). لكن في أسوأ حالة (كل المفاتيح في نفس الخانة) بيبقى O(n).

:::note
الـ **load factor** = عدد العناصر ÷ عدد الخانات. لما يعدي حد معين (مثلًا 0.75)، الـ hash table بتكبر وتعيد توزيع العناصر (rehashing). ده اللي بيحافظ على O(1) المتوسط.
:::

## في JavaScript: Object و Map و Set

@@table
| | `Object` | `Map` | `Set` |
|---|---|---|---|
| إيه ده | مجموعة key/value | مجموعة key/value | مجموعة قيم فقط |
| نوع المفاتيح | نص أو symbol بس | أي نوع، حتى objects | — |
| الترتيب | مش مضمون للأرقام | ترتيب الإدخال مضمون | ترتيب الإدخال مضمون |
| الحجم | `Object.keys(o).length` | `map.size` | `set.size` |
| الأداء | جيد، لكن فيه وراثة | مصمم للاستخدام ده | مصمم للاستخدام ده |
| الاستخدام | كائن بيانات ثابت | قاموس بيتغير | إزالة التكرار والبحث |

```js title="map-set.js"
const m = new Map();
m.set("a", 1);
m.get("a");        // 1
m.has("a");        // true  -> O(1)
m.delete("a");

const s = new Set([1, 2, 2, 3]);
s.size;            // 3  (التكرار اتشال)
s.has(2);          // true  -> O(1)
[...s];            // [1, 2, 3]
```

:::warn
في `Object`، المفاتيح بتتحول لنصوص. `obj[1]` و `obj["1"]` نفس المفتاح. في `Map` لأ: `map.set(1, "num")` و `map.set("1", "str")` مفتاحين مختلفين.

وكمان: مفاتيح الـ `Object` و `Map` من نوع object بتتقارن **بالمرجع** مش بالمحتوى. `{} === {}` بتساوي `false`، فمفتاحين شكلهم واحد هيتحسبوا مختلفين.
:::

## Set: القيمة هي المفتاح

الـ **Set** هي hash table من غير values: المفتاح نفسه هو القيمة. استخداماتها:

- **إزالة التكرار**: `[...new Set(arr)]`.
- **اختبار العضوية** السريع: `seen.has(x)`.
- **عملية الفرق والتقاطع** بين مجموعتين.

## Map مقابل Set: امتى تستخدم مين

- محتاج تربط قيمة بقيمة (اسم → عمر)؟ **Map**.
- محتاج تعرف بس «موجود ولا لأ» أو تشيل التكرار؟ **Set**.
- محتاج تعدّ مرات التكرار؟ **Map** بـ value رقم.

:::exercise Two Sum
عندك array أرقام وهدف. ارجّع index أي عنصرين مجموعهم يساوي الهدف، أو `null`. لازم O(n).

`twoSum([2, 7, 11, 15], 9)` → `[0, 1]`

---solution
الحل البطيء: جرّب كل زوج = O(n²). الحل الصح: لكل عنصر `x`، السؤال هو «هل شفت قبل كده `target - x`؟» — وده سؤال الـ hash table بالظبط.

```js title="two-sum.js" hl=4,5,6,7
function twoSum(nums, target) {
  const seen = new Map(); // value -> index

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}
```

**تتبع `[2, 7, 11, 15]` والهدف 9:**

@@table
| i | nums[i] | need | موجود في seen؟ | seen بعد الخطوة |
|---|---|---|---|---|
| 0 | 2 | 7 | لأ | {2:0} |
| 1 | 7 | 2 | آه → index 0 | — |

النتيجة `[0, 1]`.

**ليه بنسأل قبل ما نضيف؟** عشان منستخدمش نفس العنصر مرتين. لو أضفنا الأول، `[3, 3]` والهدف 6 ممكن ترجّع نفس الـ index.

**التعقيد:** O(n) وقت، O(n) مساحة. استبدلنا O(n²) بـ O(n) عن طريق الـ Map.
:::

:::exercise أول حرف مش متكرر
اكتب `firstUniqueChar(s)` ترجّع أول حرف مش متكرر في النص، أو `null`.

`"aabbcdd"` → `"c"`

---solution
محتاجين نعرف كل حرف ظهر كام مرة، وبعدين نلف على النص بالترتيب ونشوف أول واحد عدّاده 1. الترتيب هنا مهم، ولهذا الـ Map بتخلي الأمر سهل.

```js title="first-unique-char.js" hl=4,5,8,9
function firstUniqueChar(s) {
  const count = new Map();

  // 1) عدّ كل حرف
  for (const ch of s) {
    count.set(ch, (count.get(ch) || 0) + 1);
  }

  // 2) أول حرف عدّاده 1 (بالترتيب الأصلي)
  for (const ch of s) {
    if (count.get(ch) === 1) return ch;
  }
  return null;
}
```

**ليه لفتين مش لفة واحدة؟** عشان «مش متكرر» معناها إننا لازم نعرف النص كله الأول. لو رجّعنا أول حرف شفناه مرة واحدة، ممكن يظهر تاني بعد كده.

**التعقيد:** O(n) وقت و O(k) مساحة حيث k عدد الحروف المختلفة (غالبًا صغير جدًا).

**بديل بـ array:** لو الحروف إنجليزي بس، `new Array(26).fill(0)` أسرع من Map لأن الوصول بالـ index مباشر.
:::
