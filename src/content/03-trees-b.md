---
num: 15
title: Binary Tree Part 2 (JS)
cat: trees
summary: تنفيذ الشجرة في JavaScript: الإدخال والبحث في BST، الأربع طرق للطَوف (traversals)، والحذف بحالاته التلاتة.
keywords: binary search tree, bst, insert, search, traversal, inorder, preorder, postorder, level order, delete
minutes: 13
---

@@lead
هنا بنحوّل المفاهيم لكود. أهم حاجة في الدرس: **الـ traversal**. أربع طرق للمرور على الشجرة، كل واحدة ليها استخدام مختلف، وواحدة منهم بترتّب البيانات من غير ما ترتّبها.

## الـ Node والـ BST

```js title="tree-node.js"
class TreeNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}
```

الـ **BST** (Binary Search Tree) هي binary tree بقاعدة واحدة:

- كل حاجة في الشجرة الشمال **أصغر** من الـ node.
- كل حاجة في الشجرة اليمين **أكبر** منها.

القاعدة دي هي اللي بتخلي البحث O(log n) في المتوسط، لأن كل مقارنة بترمي نص الشجرة.

:::warn
الـ BST **خاصية ترتيب**، مش شكل. ممكن يكون عندك binary tree شكلها حلو ومش BST، وشجرة شكلها سلسلة وهي BST صحيحة. القاعدة بتتحقق على مستوى الشجرة كلها، مش على الأب والابن بس.
:::

## الإدخال والبحث

```js title="bst.js" hl=6,7,8,9
class BST {
  constructor() {
    this.root = null;
  }

  insert(value) {
    const node = new TreeNode(value);
    if (!this.root) { this.root = node; return; }

    let cur = this.root;
    while (true) {
      if (value < cur.value) {
        if (!cur.left) { cur.left = node; return; }
        cur = cur.left;
      } else if (value > cur.value) {
        if (!cur.right) { cur.right = node; return; }
        cur = cur.right;
      } else {
        return; // القيمة موجودة، مش بنضيف تكرار
      }
    }
  }

  search(value) {
    let cur = this.root;
    while (cur) {
      if (value === cur.value) return cur;
      cur = value < cur.value ? cur.left : cur.right;
    }
    return null;
  }
}
```

## الطَوف (Traversal)

أربع طرق، الفرق بينهم في **إمتى نزور الـ node** بالنسبة لأطفالها:

```js title="traversals.js"
// 1) Inorder: شمال ← الجذر ← يمين  (بيرتّب الـ BST)
function inorder(node, out = []) {
  if (!node) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}

// 2) Preorder: الجذر ← شمال ← يمين
function preorder(node, out = []) {
  if (!node) return out;
  out.push(node.value);
  preorder(node.left, out);
  preorder(node.right, out);
  return out;
}

// 3) Postorder: شمال ← يمين ← الجذر
function postorder(node, out = []) {
  if (!node) return out;
  postorder(node.left, out);
  postorder(node.right, out);
  out.push(node.value);
  return out;
}

// 4) Level order (BFS): مستوى مستوى باستخدام queue
function levelOrder(root) {
  if (!root) return [];
  const out = [];
  const queue = [root];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];
    out.push(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}
```

### مثال على شجرة واحدة

```js
//         8
//       /   \
//      3     10
//     / \      \
//    1   6      14
//       / \    /
//      4   7  13

inorder(bst.root);   // [1, 3, 4, 6, 7, 8, 10, 13, 14]  ← مرتب!
preorder(bst.root);  // [8, 3, 1, 6, 4, 7, 10, 14, 13]
postorder(bst.root); // [1, 4, 7, 6, 3, 13, 14, 10, 8]
levelOrder(bst.root);// [8, 3, 10, 1, 6, 14, 4, 7, 13]
```

@@table
| النوع | الترتيب | الاستخدام |
|---|---|---|
| **Inorder** | شمال ← جذر ← يمين | ترتيب بيانات BST، k-th smallest |
| **Preorder** | جذر ← شمال ← يمين | نسخ الشجرة، serialization، حفظ الشكل |
| **Postorder** | شمال ← يمين ← جذر | حذف الشجرة، حساب الحجم/الارتفاع |
| **Level order** | مستوى مستوى | BFS، طباعة الشجرة بشكلها، أقصر مسافة في مستوى |

## الطول والارتفاع

```js title="height.js"
function height(node) {
  if (!node) return -1; // عشان الـ leaf تبقى 0
  return 1 + Math.max(height(node.left), height(node.right));
}

function size(node) {
  if (!node) return 0;
  return 1 + size(node.left) + size(node.right);
}
```

:::note
`height(null) = -1` مش `0`. السبب: عايزين الـ leaf (اللي ملهاش أطفال) تبقى height = 0، والـ null متبقاش 0 عشان منحسبش الـ leaf مرتين. جرّب الحالتين على ورقة واحدة وهتشوف الفرق.
:::

## الحذف: ثلاث حالات

```js title="delete.js" hl=8,9,10,13,14
delete(value) {
  this.root = this._delete(this.root, value);
}

_delete(node, value) {
  if (!node) return null;

  if (value < node.value) {
    node.left = this._delete(node.left, value);
    return node;
  }
  if (value > node.value) {
    node.right = this._delete(node.right, value);
    return node;
  }

  // 1) مفيش طفل شمال -> ارفع اليمين
  if (!node.left) return node.right;
  // 2) مفيش طفل يمين -> ارفع الشمال
  if (!node.right) return node.left;

  // 3) طفلين -> خد أصغر قيمة في الشجرة اليمين (inorder successor)
  let min = node.right;
  while (min.left) min = min.left;
  node.value = min.value;
  node.right = this._delete(node.right, min.value);
  return node;
}
```

**الحالات التلاتة:**

1. **leaf**: بنشيلها وبس (`return null` من غير أطفال).
2. **طفل واحد**: الطفل بياخد مكانها.
3. **طفلين**: بنجيب **أصغر قيمة في الشجرة اليمين** (اللي بعدها مباشرة في الترتيب)، بنحط قيمتها في مكان المحذوف، وبنحذفها من مكانها الأصلي.

:::exercise أصغر عنصر رقم k
اكتب `kthSmallest(root, k)` ترجّع العنصر رقم k في ترتيب BST (k يبدأ من 1)، بوقت O(h) ومساحة O(h) على الأكثر.

---solution
الفكرة: ترتيب **inorder** في BST بيطلع القيم مرتبة. فمش محتاج ترتّب، ولا تعمل array كاملة — تقدر توقف عند العنصر رقم k. الـ recursion بتزور العناصر بالترتيب، وعدّاد بيوقف لما يوصل لـ k.

```js title="kth-smallest.js" hl=4,7,8,11
function kthSmallest(root, k) {
  let count = 0;
  let result = null;

  function walk(node) {
    if (!node || result !== null) return;
    walk(node.left);          // كل الأصغر الأول
    count++;
    if (count === k) { result = node.value; return; }
    walk(node.right);
  }

  walk(root);
  return result;
}

kthSmallest(bst.root, 3); // 4
```

**على الشجرة اللي فوق:** ترتيب الـ inorder هو `[1,3,4,6,7,8,10,13,14]`، فالعنصر الثالث = `4` ✓

**التعقيد:** بنزور k عنصر على الأكثر، والمسار في المتوسط O(h) = O(log n) لشجرة متوازنة، و O(n) لو الشجرة سلسلة.

**الفرق عن الترتيب الكامل:** لو عملت array بالـ inorder كلها هتاخد O(n) مساحة ووقت. هنا بنوقف بدري.
:::

:::exercise تحقق إن الشجرة BST صحيحة
اكتب `isValidBST(root)` ترجّع `true` لو الشجرة بتحقق شرط BST.

---solution
الغلطة الشهيرة: تقارن كل node بأطفالها بس. ده مش كافي! لازم كل node في الشجرة الشمال تكون أصغر من الجد، مش بس من الأب.

**مثال بيكشف الغلطة:**

```js
//       10
//      /  \
//     5    15
//         /  \
//        6    20
// 6 أصغر من 15 (أبوه) لكنه أكبر من 10 (الجد) -> مش BST
```

الحل الصح: نمرر **حدود** لكل node من فوق لتحت.

```js title="validate-bst.js" hl=2,4,5,6
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.value <= min || node.value >= max) return false;

  return (
    isValidBST(node.left, min, node.value) &&   // الشمال: أصغر من الأب
    isValidBST(node.right, node.value, max)     // اليمين: أكبر من الأب
  );
}
```

**ليه الحدود شغالة؟** كل node بترث الحدود من أجدادها: الـ node في الشمال لازم تكون أكبر من `min` (اللي جاي من جد أعلى) وأصغر من الأب. وده بيغطي كل الشجرة.

**التعقيد:** O(n) وقت و O(h) مساحة للـ recursion.

**بديل:** اعمل inorder وخزّن القيم، وتأكد إنها متزايدة. نفس التعقيد بس O(n) مساحة إضافية.
:::

===LESSON===
---
num: 16
title: AVL Tree Part 1
cat: trees
summary: ليه الـ BST العادية بتنهار، ومعامل التوازن، والدورانات الأربعة (LL / RR / LR / RL) بالرسم.
keywords: avl, balance factor, rotation, ll, rr, lr, rl, self-balancing, height
minutes: 12
---

@@lead
BST لوحدها مش كفاية. لو أدخلت بيانات مرتبة، الشجرة بتتحول لسلسلة والبحث بيرجع O(n). الـ **AVL Tree** بتحل المشكلة دي بإعادة توازن تلقائية بعد كل إدخال أو حذف.

## المشكلة

أدخل `[10, 20, 30, 40, 50]` في BST عادية بالترتيب:

```js
// 10
//   \
//    20
//      \
//       30
//         \
//          40
//            \
//             50
```

كل عنصر جديد أكبر من اللي قبله، فبيروح على اليمين دايمًا. الشجرة بقت **سلسلة** ارتفاعها n، والبحث O(n) — نفس أداء الـ array بالظبط، وخسرنا كل ميزة الشجرة.

:::note
الحالة دي مش نادرة. أدخل بيانات من قاعدة بيانات مرتبة بـ ID أو تاريخ، وهتلاقي نفسك فيها على طول. عشان كده الشجر المتوازن مش رفاهية.
:::

## معامل التوازن (Balance Factor)

**BF(node) = height(left) − height(right)**

- `BF = 0`: متوازن تمامًا.
- `BF > 0`: الشمال أطول.
- `BF < 0`: اليمين أطول.

قاعدة الـ **AVL**: كل node لازم يكون `BF` بتاعها **−1 أو 0 أو 1**. لو أي node خرجت عن النطاق ده، الشجرة مش AVL ولازم **دوران** (rotation).

النتيجة: ارتفاع الشجرة بيفضل O(log n)، وبالتالي البحث والإدخال والحذف كلهم O(log n) **في أسوأ حالة**، مش في المتوسط بس.

## الدورانات

الدوران عملية **O(1)**: بنغيّر 3 مؤشرات، من غير ما نلمس باقي الشجرة. وفيه أربع حالات:

### 1. LL — الشمال الشمال (دوران يمين واحد)

الـ node غير المتوازن `BF = +2`، والطفل الشمال `BF = +1`. بنعمل **right rotation** حوالين الابن الشمال.

### 2. RR — اليمين اليمين (دوران شمال واحد)

`BF = -2`، والطفل اليمين `BF = -1`. بنعمل **left rotation**.

### 3. LR — الشمال اليمين (دورانين)

`BF = +2`، لكن الطفل الشمال `BF = -1` (يعني الابن نفسه مايل يمين). بنعمل **left rotation** على الابن الشمال، وبعدها **right rotation** على الـ node.

### 4. RL — اليمين الشمال (دورانين)

`BF = -2`، والطفل اليمين `BF = +1`. بنعمل **right rotation** على الابن اليمين، وبعدها **left rotation** على الـ node.

[[diagram:avl-rotations]]

@@table
| الحالة | إشارة BF للـ node | إشارة BF للابن | الدوران |
|---|---|---|---|
| LL | +2 | +1 | يمين |
| RR | −2 | −1 | شمال |
| LR | +2 | −1 | شمال على الابن ثم يمين على الـ node |
| RL | −2 | +1 | يمين على الابن ثم شمال على الـ node |

:::tip
طريقة سهلة تحفظ بيها الحالة: بص على **مسار** أطول فرعين. لو نزلت شمال شمال → LL. شمال يمين → LR. الاتجاه الأول هو اللي بيتحرك، والتاني هو اللي بيحدد إذا كان دوران واحد ولا اتنين.
:::

## مثال محسوب

أدخل `10, 20, 30` بالترتيب:

1. `10` → الـ root.
2. `20` → يمين 10. `BF(10) = -1` ✓
3. `30` → يمين 20. `BF(20) = -1` ✓، لكن `BF(10) = height(null) − height(20) = (−1) − 1 = −2` ✗

الحالة **RR** (يمين يمين)، فنعمل **left rotation** على `10`:

```js
// قبل            بعد
//  10              20
//    \            /  \
//     20    ->   10   30
//       \
//        30
```

الشجرة بقت متوازنة: `BF(20) = 0`، وارتفاعها 1 بدل 2.

:::exercise احسب معامل التوازن
على الشجرة دي، احسب `BF` لكل node، وقول لو الشجرة AVL صحيحة ولا لأ، ولو مش صحيحة، إيه أول حالة دوران لازم تتعمل.

```js
//         50
//        /  \
//       30   70
//      /  \
//     20  40
//    /
//   10
```

---solution
بنحسب الارتفاع الأول (الـ leaf = 0):

- `10`: leaf → height 0
- `20`: طفل شمال واحد → height 1
- `40`: leaf → height 0
- `30`: أطفاله 20 (h=1) و 40 (h=0) → height 2
- `70`: leaf → height 0
- `50`: أطفاله 30 (h=2) و 70 (h=0) → height 3

**معاملات التوازن:**

@@table
| Node | height(left) | height(right) | BF | الحالة |
|---|---|---|---|---|
| 10 | -1 | -1 | 0 | ✓ |
| 20 | 0 | -1 | 1 | ✓ |
| 40 | -1 | -1 | 0 | ✓ |
| 30 | 1 | 0 | 1 | ✓ |
| 70 | -1 | -1 | 0 | ✓ |
| 50 | 2 | 0 | **2** | ✗ |

**النتيجة:** الشجرة **مش AVL**، لأن `50` عندها BF = +2.

**الحالة:** المسار من 50 لـ 10 هو **شمال شمال** (50 → 30 → 20)، والابن `30` عنده `BF = +1`. يبقى **LL**، والحل **right rotation** على `50`.

بعد الدوران: `30` بتبقى الـ root، `20` شمالها (و`10` شمال 20)، و`50` يمينها (و`40` شمال 50، و`70` يمينها). كل الـ BFs بتبقى في النطاق.

**ملاحظة:** استخدمت `height(null) = -1` في الحساب. لو استخدمت 0 للـ null، الأرقام هتختلف بـ 1 بس الحالة هتفضل LL — المهم تكون ثابت في اختيارك.
:::

:::exercise إمتى نحتاج دورانين؟
أدخل `30, 10, 20` في شجرة AVL واشرح كل خطوة، ووضّح ليه دوران واحد مش كافي.

---solution
**الخطوات:**

1. `30` → root.
2. `10` → شمال 30. `BF(30) = +1` ✓
3. `20` → يمين 10. `BF(10) = -1` ✓، لكن `BF(30) = 2 - 0 = +2` ✗

**الحالة:** `BF(30) = +2` (شمال)، والابن `10` عنده `BF = -1` (مايل يمين). يبقى **LR**.

**ليه دوران واحد مش كافي؟** لو عملنا right rotation على `30` مباشرة، `10` هيطلع مكانه، و`20` هيفضل في اليمين:

```js
// after one rotation (غلط):
//    10
//      \
//       30
//      /
//     20
```

`BF(10) = -1 - 2 = -2` — الشجرة لسه مش متوازنة، بس المشكلة اتنقلت من الـ 30 للـ 10.

**الحل الصح (دورانين):**

1. **left rotation** على `10` → `20` بيطلع فوق `10`.
2. **right rotation** على `30` → `20` بيطلع الـ root.

```js
// بعد الاتنين:
//      20
//     /  \
//    10   30
```

دلوقتي `BF(20) = 0`، والارتفاع 1. ✓

**القاعدة:** الدوران الأول بيحوّل الحالة من LR لـ LL، والتاني بيحلها. عشان كده LR و RL محتاجين اتنين.
:::
