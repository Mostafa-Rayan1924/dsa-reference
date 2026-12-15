---
num: 17
title: AVL Tree Part 2 (JS)
cat: trees
summary: تنفيذ AVL كامل: الارتفاعات، الدورانات الأربعة، الإدخال بإعادة التوازن، والحذف.
keywords: avl, implementation, rotation, balance factor, insert, delete, height
minutes: 12
---

@@lead
الدرس ده تنفيذ مباشر لنظريّة الدرس اللي فات. كل اللي محتاجه: دالة ارتفاع، دالة تحديث، دالتين دوران، وأربع حالات في الإدخال.

## الـ Node مع الارتفاع

```js title="avl-node.js"
class AVLNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1; // الـ leaf ارتفاعها 1 في التنفيذ ده
  }
}
```

:::note
في التنفيذ بنستخدم **height(leaf) = 1** و **height(null) = 0**، مش 0 و -1 زي الشرح النظري. الاتنين صح، المهم تختار واحد وتلتزم بيه. لو خلطت بينهم، معاملات التوازن هتطلع غلط.
:::

## المساعدات

```js title="avl-helpers.js"
const h = (node) => (node ? node.height : 0);

function updateHeight(node) {
  node.height = 1 + Math.max(h(node.left), h(node.right));
}

function balanceFactor(node) {
  return node ? h(node.left) - h(node.right) : 0;
}
```

## الدورانات

```js title="rotations.js" hl=3,4,5,7,8
function rotateRight(y) {
  const x = y.left;
  const t2 = x.right;

  x.right = y;   // x بيطلع فوق y
  y.left = t2;   // الشجرة الفرعية الوسطى تتنقل

  updateHeight(y); // y الأول لأنه بقى تحت
  updateHeight(x);
  return x;
}

function rotateLeft(x) {
  const y = x.right;
  const t2 = y.left;

  y.left = x;
  x.right = t2;

  updateHeight(x);
  updateHeight(y);
  return y;
}
```

:::warn
**ترتيب تحديث الارتفاعات مهم.** لازم تحدّث الـ node اللي بقى **تحت** الأول، لأنه ارتفاعه بيدخل في حساب ارتفاع اللي فوقه. لو عكست الترتيب، الارتفاعات هتطلع غلط والدورانات الجاية هتاخد قرارات غلط.
:::

## الإدخال

```js title="avl-insert.js" hl=12,13,14,15,16,17,18,19
function insert(node, value) {
  // 1) إدخال عادي زي BST
  if (!node) return new AVLNode(value);

  if (value < node.value) node.left = insert(node.left, value);
  else if (value > node.value) node.right = insert(node.right, value);
  else return node; // مفيش تكرار

  // 2) حدّث الارتفاع
  updateHeight(node);

  // 3) صحّح التوازن
  const bf = balanceFactor(node);

  // LL
  if (bf > 1 && value < node.left.value) return rotateRight(node);

  // RR
  if (bf < -1 && value > node.right.value) return rotateLeft(node);

  // LR
  if (bf > 1 && value > node.left.value) {
    node.left = rotateLeft(node.left);
    return rotateRight(node);
  }

  // RL
  if (bf < -1 && value < node.right.value) {
    node.right = rotateRight(node.right);
    return rotateLeft(node);
  }

  return node; // متوازنة
}
```

**الترتيب اللي مش بيتغيّر:** إدخال → تحديث ارتفاع → فحص توازن → دوران. أي خطوة تتأخر بتخلي الشجرة تخرج عن التوازن.

## الحذف

الحذف زي BST بالظبط (الحالات التلاتة)، وبعد الحذف بنعيد نفس فحص التوازن. الفرق إن الحذف ممكن يحتاج **أكتر من دوران** على طول المسار لفوق.

```js title="avl-delete.js"
function remove(node, value) {
  if (!node) return null;

  if (value < node.value) node.left = remove(node.left, value);
  else if (value > node.value) node.right = remove(node.right, value);
  else {
    if (!node.left) return node.right;
    if (!node.right) return node.left;

    let min = node.right;
    while (min.left) min = min.left;
    node.value = min.value;
    node.right = remove(node.right, min.value);
  }

  updateHeight(node);
  const bf = balanceFactor(node);

  if (bf > 1 && balanceFactor(node.left) >= 0) return rotateRight(node);
  if (bf > 1 && balanceFactor(node.left) < 0) {
    node.left = rotateLeft(node.left);
    return rotateRight(node);
  }
  if (bf < -1 && balanceFactor(node.right) <= 0) return rotateLeft(node);
  if (bf < -1 && balanceFactor(node.right) > 0) {
    node.right = rotateRight(node.right);
    return rotateLeft(node);
  }
  return node;
}
```

:::note
في الحذف بنفحص `balanceFactor` للابن مش القيمة الجديدة، لأن مفيش قيمة جديدة أصلًا. عشان كده الشروط هنا مختلفة عن الإدخال.
:::

## التحقق

```js title="is-avl.js"
function isAVL(node) {
  if (!node) return true;
  const bf = balanceFactor(node);
  if (Math.abs(bf) > 1) return false;
  return isAVL(node.left) && isAVL(node.right);
}
```

:::exercise تتبّع الإدخال
أدخل `[10, 20, 30, 40, 50, 25]` واحد ورا التاني في AVL فاضية. اكتب شكل الشجرة بعد كل إدخال، وحدد الدورانات اللي حصلت.

---solution
**1) 10** → root.

**2) 20** → يمين 10. `BF(10) = 0 − 1 = −1` ✓

```js
// 10
//   \
//    20
```

**3) 30** → يمين 20. `BF(20) = −1` ✓، لكن `BF(10) = 0 − 2 = −2` ✗ → الحالة **RR** → left rotation على 10.

```js
//    20
//   /  \
//  10   30
```

**4) 40** → يمين 30. `BF(30) = −1` ✓، و`BF(20) = 1 − 2 = −1` ✓. **مفيش دوران.**

```js
//    20
//   /  \
//  10   30
//          \
//           40
```

**5) 50** → يمين 40. `BF(40) = −1` ✓، لكن `BF(30) = 0 − 2 = −2` ✗ → **RR** → left rotation على 30.

```js
//      20
//     /  \
//    10   40
//         /  \
//        30   50
```

**6) 25** → المسار: 20 → 40 → 30، وبعدين شمال 30 (لأن 25 < 30).

- `BF(30) = 1 − 0 = +1` ✓
- `BF(40) = 2 − 1 = +1` ✓
- `BF(20) = 1 − 3 = −2` ✗

الـ node 20 عندها `BF = −2` (اليمين أطول)، والابن 40 عنده `BF = +1` (مايل شمال). دي الحالة **RL**: right rotation على الابن (40)، بعدها left rotation على الـ node (20).

**بعد الدوران الأول (right على 40):**

```js
//      20
//     /  \
//    10   30
//         /  \
//       25    40
//               \
//                50
```

**بعد الدوران التاني (left على 20):**

```js
//        30
//       /  \
//      20   40
//     /  \    \
//    10  25    50
```

@@output
الشجرة النهائية (6 nodes، ارتفاع 2):
        30
       /  \
      20   40
     /  \    \
    10  25    50

الدورانات: 4 إجمالًا — left على 10، left على 30، ثم RL (right على 40 + left على 20).

**لاحظ:** الإدخال الأول للتلاتة `10,20,30` احتاج دوران واحد. الإدخال الأخير `25` احتاج **دورانين** لأنه كان في وضع RL. وده اللي بيوضح ليه بنفرّق بين LL/RR (دوران واحد) و LR/RL (اتنين).
:::

:::exercise اطبع الشجرة بمستوياتها
اكتب `printLevels(root)` تطبع كل مستوى في سطر، عشان تقدر تتحقق من شكل الشجرة بعد الدورانات.

---solution
دي BFS بسيطة مع حاجة واحدة زيادة: لازم تعرف كل مستوى فيه كام node عشان تقطعه في سطر. الحل: خد طول الـ queue قبل ما تبدأ المستوى.

```js title="print-levels.js" hl=6,7,8,9,10
function printLevels(root) {
  if (!root) return;
  let queue = [root];

  while (queue.length) {
    const levelSize = queue.length; // عدد nodes المستوى الحالي
    const line = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      line.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    console.log(line.join(" "));
  }
}

printLevels(tree);
// 30
// 20 40
// 10 25 50
```

**السر في `levelSize`:** الـ queue بيتملى أثناء اللفة، فلو استخدمت `queue.length` في الشرط مباشرة، الـ loop هتاكل المستويات كلها في سطر واحد.

**ملاحظة أداء:** `shift()` على array في JS هي O(n). لو الشجرة كبيرة، استخدم مؤشر `head` بدلها، أو `queue = nextLevel` كل مرة.
:::
