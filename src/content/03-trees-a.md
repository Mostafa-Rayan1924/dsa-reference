---
num: 14
title: Binary Tree Part 1
cat: trees
summary: مصطلحات الشجرة، أنواعها (full / complete / perfect / degenerate)، وخصائصها الرياضية، وتمثيلها في array.
keywords: binary tree, root, leaf, height, depth, complete, perfect, full, degenerate, array representation
minutes: 11
---

@@lead
الشجرة هي أول structure هرمي في الكورس. قبل أي كود، لازم تعرف المصطلحات بالظبط، لأن أسئلة الشجر بتتلكك للمصطلح الغلط (خصوصًا height و depth و complete).

## الشجرة في سطر

**Tree** = مجموعة من الـ nodes مترابطة بحواف (edges)، من غير أي cycle، وليها node واحد اسمه **root** كل الباقي بيتفرع منه.

**Binary Tree** = شجرة كل node فيها **على الأكثر** طفلين: `left` و `right`.

[[diagram:binary-tree-anatomy]]

## المصطلحات

@@table
| المصطلح | المعنى |
|---|---|
| **Root** | أعلى node، مفيش parent ليها |
| **Parent** | الـ node اللي فوق |
| **Child** | الـ node اللي تحت (left / right) |
| **Leaf** | node ملهاش أطفال |
| **Internal node** | node عندها طفل واحد على الأقل |
| **Sibling** | nodes ليهم نفس الـ parent |
| **Subtree** | أي node مع كل اللي تحتها |
| **Degree** | عدد أطفال الـ node (في binary tree: 0 أو 1 أو 2) |
| **Depth** | عدد الحواف من الـ root للـ node |
| **Height** | أطول مسار من الـ node لحد leaf تحتها |
| **Level** | نفس الـ depth لكن بيبدأ من 0 للـ root |

:::warn
**أشهر لبس في الامتحانات:** الـ **depth** بتتقاس من فوق (من الـ root)، والـ **height** بتتقاس من تحت (لأبعد leaf). الـ root عندها depth = 0، لكن height الشجرة = height الـ root. وعشان كده الـ leaf height = 0.
:::

## الأنواع

- **Full (proper)**: كل node عندها **صفر أو اتنين** أطفال. مفيش node بطفل واحد.
- **Complete**: كل المستويات مليانة ما عدا الأخير، والأخير بيتfill من الشمال لليمين من غير فراغات. **دي الشكل اللي الـ heap بتستخدمه.**
- **Perfect**: full + كل الـ leaves في نفس المستوى. عدد الـ nodes = `2^(h+1) - 1`.
- **Degenerate (skewed)**: كل node ليها طفل واحد بس، فالشجرة بتبقى **linked list** فعليًا، والبحث بيبقى O(n).
- **Balanced**: ارتفاع الشجرة قريب من `log n`، فالعمليات تفضل O(log n).

[[diagram:tree-types]]

## خصائص مهمة

لشجرة ارتفاعها **h** (باعتبار الـ root في المستوى 0):

- أقصى عدد nodes في المستوى `l` = `2^l`.
- أقصى عدد nodes في الشجرة كلها = `2^(h+1) - 1` (شجرة perfect).
- أقل عدد nodes لشجرة ارتفاعها h = `h + 1` (شكل سلسلة).
- أقل ارتفاع ممكن لـ n node = `floor(log₂ n)`.
- في binary tree فيها n node، عدد الحواف = `n - 1` دايمًا.
- في **full** binary tree: عدد الـ leaves = عدد الـ internal nodes + 1.

```js title="quick-check.js"
// 15 node -> أقل ارتفاع ممكن؟
Math.floor(Math.log2(15)); // 3
// شجرة perfect ارتفاعها 3 -> كام node؟
2 ** (3 + 1) - 1; // 15
```

## التمثيل في Array

لو الشجرة **complete**، مش محتاج nodes ومؤشرات: تقدر تخزنها في array بترتيب المستويات، والعنوان بيتحسب بالمعادلات دي:

@@table
| المطلوب | المعادلة |
|---|---|
| أطفال الـ node `i` | `2i + 1` (left) و `2i + 2` (right) |
| parent الـ node `i` | `Math.floor((i - 1) / 2)` |
| الـ root | `i = 0` |

```js title="array-tree.js"
const tree = [10, 5, 20, 3, 7, 15, 30];
// index 0 = 10 (root)
// children of 0 = index 1 (5) and index 2 (20)
// children of 1 = index 3 (3) and index 4 (7)
```

:::note
التمثيل ده بيشتغل مع أي binary tree، بس لو الشجرة فيها فراغات كتير، الـ array هتبقى مليانة `null` ومساحة مهدورة. عشان كده الـ heap (وهي complete دايمًا) هي أشهر استخدام ليه.
:::

:::exercise احسب خصائص الشجرة
شجرة binary tree فيها 31 node ومرتبة بشكل perfect.

1. كام ارتفاعها؟
2. كام عدد الـ leaves؟
3. كام عدد الـ internal nodes؟

---solution
**1. الارتفاع:** شجرة perfect عدد nodes فيها = `2^(h+1) - 1`. عايزين نحل:

`2^(h+1) - 1 = 31` → `2^(h+1) = 32` → `h + 1 = 5` → **h = 4**

التحقق: `2^5 - 1 = 31` ✓ (المستويات من 0 لـ 4، يعني 5 مستويات).

**2. عدد الـ leaves:** في شجرة perfect، كل الـ leaves في آخر مستوى، وعددهم = `2^h` = `2^4` = **16**.

**3. عدد الـ internal nodes:** الباقي = `31 - 16` = **15**.

**التحقق بقاعدة الـ full tree:** `leaves = internal + 1` → `16 = 15 + 1` ✓

**ملاحظة:** القاعدة دي بتشتغل مع أي **full** binary tree (كل node عندها 0 أو 2 أطفال)، مش بس الـ perfect. والـ perfect هي حالة خاصة من الـ full.
:::

:::exercise حوّل الشجرة لـ Array
عندك شجرة complete بالشكل ده:

```js
//        1
//      /   \
//     2     3
//    / \   /
//   4   5 6
```

1. اكتب تمثيلها في array.
2. تحقق إن أطفال الـ node اللي قيمتها 2 موجودين في الأماكن الصح.

---solution
**1. الترتيب بالمستويات من الشمال لليمين:**

```js title="array.js"
const tree = [1, 2, 3, 4, 5, 6];
```

**2. التحقق بالمعادلات:**

- قيمة `2` في index 1.
- أطفالها: `2(1) + 1 = 3` → `tree[3] = 4` ✓، و `2(1) + 2 = 4` → `tree[4] = 5` ✓
- قيمة `3` في index 2.
- طفلها الشمال: `2(2) + 1 = 5` → `tree[5] = 6` ✓، واليمين: `2(2) + 2 = 6` → `undefined` (مفيش) ✓
- parent الـ node `5` (القيمة 6): `floor((5 - 1) / 2) = 2` → `tree[2] = 3` ✓

**ملاحظة مهمة:** الشجرة دي **complete** (المستوى الأخير مليان من الشمال) و**full** (كل node عندها 0 أو 2 أطفال) لكنها **مش perfect**، لأن المستوى الأخير مش مليان كله. لو كانت perfect كانت هتكون 7 nodes.

**لو الشجرة مش complete؟** التمثيل ده هيحتاج `null` في الأماكن الفاضية، وده هيدهور المساحة. ساعتها بنستخدم nodes ومؤشرات (الدرس الجاي).
:::
