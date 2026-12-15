---
num: 22
title: Weighted Shortest Path (DAG Relaxation)
cat: graphs
summary: الحواف بقى ليها أوزان، والهدف أقصر مسار. ليه الـ DAG حالة خاصة بتتحل بمرور واحد، وإيه هي الـ relaxation.
keywords: weighted graph, shortest path, relaxation, dag, topological order, negative weights
minutes: 11
---

@@lead
لحد دلوقتي الحواف كانت موجودة أو لأ. في الجراف الموزون كل حافة ليها **تكلفة**، والسؤال بقى: إيه أرخص طريق من نقطة لنقطة؟ الفكرة الأساسية اللي كل خوارزميات أقصر طريق مبنية عليها اسمها **relaxation**.

## الجراف الموزون

```js
// الحافة من u لـ v وزنها w
const edge = { to: "v", weight: 5 };

// مسار A -> B -> C -> D
// تكلفته = w(A,B) + w(B,C) + w(C,D)
```

**أقصر مسار** (shortest path) = المسار اللي مجموع أوزانه أقل. مش بالضرورة أقل عدد حواف! مسار بحافتين وزنهم 2+2 = 4 أرخص من حافة واحدة وزنها 10.

:::warn
الوزن السالب بيغيّر كل حاجة. لو فيه حافة سالبة، ممكن مسار أطول (حواف أكتر) يبقى أرخص. وأسوأ: لو فيه **negative cycle** (دورة مجموع أوزانها سالب)، أقصر مسار بيبقى **−∞** لأنك تقدر تلف فيها للأبد وتنقص التكلفة.
:::

## الـ Relaxation

ده أهم سطر في الدرس:

```js
if (dist[u] + weight(u, v) < dist[v]) {
  dist[v] = dist[u] + weight(u, v); // لقينا طريق أرخص لـ v
  parent[v] = u;
}
```

**المعنى:** لو عندنا تقدير مبدئي للمسافة لـ `u`، وأوزن حافة بين `u` و `v`، يبقى عندنا طريق مرشح لـ `v` طوله `dist[u] + w`. لو أحسن من اللي عندنا، بنحدّثه. بنكرر العملية دي لحد ما مفيش تحسين.

**التهيئة:**

```js
dist[source] = 0;          // المسافة لنفسك صفر
dist[كل الباقي] = Infinity; // لسه مش عارف نوصلهم
```

## ليه الـ DAG حالة خاصة؟

الجراف **DAG** مفيش فيه دورات، يعني فيه **ترتيب طوبولوجي**: ترتيب للنقط بحيث كل حافة رايحة من الأقدم للأحدث.

ده معناه إن لو مشيت على النقط بالترتيب ده:

- لما توصل لـ node، **كل** الطرق اللي ممكن توصلها اتفحصت خلاص.
- كل حافة بتتراخى **مرة واحدة بس**.
- النتيجة النهائية صح، من غير أي تكرار.

**التعقيد: O(V + E)** — خطي. وده أسرع من أي خوارزمية عامة.

:::note
الـ DAG relaxation بتشتغل مع **الأوزان السالبة** كمان، لأن مفيش دورات أصلًا، فمفيش negative cycles. المشكلة الوحيدة في الجرافات اللي فيها دورات.
:::

## الجراف اللي هنشتغل عليه

[[diagram:dag-topo]]

```js
// s -> a (2)   s -> b (5)
// a -> b (1)   a -> c (6)
// b -> c (3)   b -> d (8)
// c -> d (1)
```

**الترتيب الطوبولوجي:** `s, a, b, c, d`

**الترتيب:**

@@table
| الخطوة | Node | dist بعد التحديث |
|---|---|---|
| 0 | التهيئة | s=0, a=∞, b=∞, c=∞, d=∞ |
| 1 | s | a=2, b=5 |
| 2 | a | b=min(5, 2+1)=**3**، c=2+6=**8** |
| 3 | b | c=min(8, 3+3)=**6**، d=3+8=**11** |
| 4 | c | d=min(11, 6+1)=**7** |
| 5 | d | مفيش حواف خارجة |

**النتيجة:** `s=0, a=2, b=3, c=6, d=7` — والمسار الأرخص لـ d هو `s → a → b → c → d` بتكلفة `2+1+3+1 = 7`.

:::exercise احسب المسافات بنفسك
على نفس الجراف، لو أضفنا حافة `a → d` بوزن 9، هتتغير المسافة لـ d؟ ولو وزنها 3؟

---solution
بنمشي بنفس الترتيب الطوبولوجي `s, a, b, c, d`:

**الحالة 1: `a → d` بوزن 9**

عند معالجة `a`: `dist[d] = min(∞, 2 + 9) = 11`.
بعدها `b` بيحسّنها لـ 11 (3+8=11، مش أقل، فمفيش تغيير)، و`c` بيحسّنها لـ `min(11, 6+1) = 7`.

**النتيجة: 7 — مفيش تغيير.** المسار عبر `a → d` مش أرخص.

**الحالة 2: `a → d` بوزن 3**

عند معالجة `a`: `dist[d] = 2 + 3 = 5`.
عند `b`: `3 + 8 = 11` مش أقل من 5.
عند `c`: `6 + 1 = 7` مش أقل من 5.

**النتيجة: 5** — المسار `s → a → d` بتكلفة 5، أقصر من المسار الطويل.

**الدرس:** أقصر مسار مش بالضرورة الأقصر في عدد الحواف. المسار اللي بحافتين (s→a→d) كسب على المسار اللي بأربع حواف.

**ملاحظة عن الترتيب:** الحافة `a → d` بتيجي من `a` لـ `d`، والاتنين في ترتيب صح (`a` قبل `d`)، فالمرور الواحد كفاية.
:::

:::exercise ليه الترتيب مهم؟
على نفس الجراف، إيه اللي يحصل لو مشيت على النقط بالترتيب `d, c, b, a, s` (عكس الترتيب الطوبولوجي)؟

---solution
لو مشيت بالترتيب العكسي، كل الحواف هتتفحص **قبل** ما تكون المسافات معروفة، فالـ relaxation مش هتفيد:

@@table
| الخطوة | Node | dist | ليه |
|---|---|---|---|
| 1 | d | ∞ | مفيش حواف خارجة، ومفيش حد وصله |
| 2 | c | ∞ | نفس السبب |
| 3 | b | ∞ | نفس السبب |
| 4 | a | ∞ | نفس السبب |
| 5 | s | a=2, b=5 | أول مرة حد بيتحرك |

بعد لفة واحدة، المسافات اللي عندنا هي `s=0, a=2, b=5` بس — والباقي `∞`. غلط تمامًا.

**عشان نصحح، محتاجين نعيد اللفة عدة مرات:** لفة تانية تخلّي `b=3`، وتالتة تخلّي `c=6`، ورابعة `d=7`. يعني **V-1 لفات** في أسوأ حالة — وده بالظبط اللي **Bellman-Ford** بيعمله.

**الخلاصة:** الترتيب الطوبولوجي بيضمن إن كل حافة تتفحص بعد ما كل اللي بيوصلها يكون اتعالج. عشان كده DAG relaxation محتاج مرور واحد، وBellman-Ford (اللي مبيشترطش ترتيب) محتاج V-1.
:::

===LESSON===
---
num: 23
title: Topological Sort (JS)
cat: graphs
summary: ترتيب المهام حسب الاعتماديات: خوارزمية Kahn بالـ indegree، ونسخة الـ DFS بالـ postorder، وكشف الدورات.
keywords: topological sort, kahn, indegree, dag, dfs, postorder, cycle detection
minutes: 13
---

@@lead
الـ Topological Sort بيرتّب نقط الجراف بحيث كل حافة تروح من الأقدم للأحدث. استخدامه الأساسي: ترتيب مهام ليها اعتماديات (كورسات، build steps، migrations).

## التعريف

ترتيب خطي للنقط بحيث لكل حافة `u → v`، الـ `u` بييجي **قبل** `v`.

**شرط أساسي:** الجراف لازم يكون **DAG**. لو فيه cycle، مستحيل تحقق الشرط (A قبل B، B قبل A — مفيش حل).

:::note
الترتيب مش وحيد. جراف فيه `A → B` و `A → C` ممكن يطلع `A B C` أو `A C B`. الاتنين صح. الخوارزمية بتطلع واحد منهم حسب ترتيب المعالجة.
:::

## طريقة 1: Kahn's Algorithm (بـ indegree)

الفكرة: أي node عندها **in-degree = 0** (مفيش حاجة بتعتمد عليها... يعني مفيش حد بيوصلها) جاهزة للتنفيذ. ننفذها، ونشيل حوافها، وده بيقلل indegree بتاع جيرانها. لما indegree تنزل صفر، النود جاهزة.

```js title="kahn.js" hl=6,7,8,9,14,15,16
function topologicalSort(adj, n) {
  // 1) احسب indegree لكل node
  const indegree = new Array(n).fill(0);
  for (let u = 0; u < n; u++) {
    for (const { to } of adj[u] || []) indegree[to]++;
  }

  // 2) ابدأ بكل node indegree = 0
  const queue = [];
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i);

  // 3) نفّذ وشيل الحواف
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    order.push(u);

    for (const { to } of adj[u] || []) {
      indegree[to]--;
      if (indegree[to] === 0) queue.push(to);
    }
  }

  // 4) لو مطلعناش كل النقط -> فيه cycle
  if (order.length !== n) throw new Error("الجراف فيه cycle");
  return order;
}
```

**التعقيد: O(V + E)** — كل node بتدخل الـ queue مرة، وكل حافة بتتفحص مرة.

## طريقة 2: DFS بـ postorder

الفكرة: في DFS، الـ node بتخلص بعد كل جيرانها. فلو ضفناها لقائمة **بعد** ما نرجع من كل جيرانها (postorder)، القائمة بتبقى بالترتيب **المعكوس**. نقلبها في الآخر.

```js title="topo-dfs.js" hl=6,9
function topoSortDFS(adj, n) {
  const visited = new Set();
  const stack = []; // postorder

  function dfs(u) {
    visited.add(u);
    for (const { to } of adj[u] || []) {
      if (!visited.has(to)) dfs(to);
    }
    stack.push(u); // بعد كل الجيران
  }

  for (let i = 0; i < n; i++) {
    if (!visited.has(i)) dfs(i);
  }
  return stack.reverse(); // اقلب
}
```

:::warn
نسخة الـ DFS دي **مش بتكشف الـ cycle** لوحدها. لو الجراف فيه cycle، النتيجة هتبقى ترتيب غلط من غير أي error. عشان تكشف، محتاج 3 حالات لكل node: `unvisited` / `in-progress` / `done`. لو لقيت حافة لـ node `in-progress`، يبقى فيه cycle.
:::

## الجراف اللي هنشتغل عليه

[[diagram:dag-topo]]

@@table
| Node | indegree الأولي |
|---|---|
| s | 0 |
| a | 1 (من s) |
| b | 2 (من s و a) |
| c | 2 (من a و b) |
| d | 2 (من b و c) |

**تتبع Kahn:**

@@table
| الخطوة | الـ queue | طلّعنا | الـ order |
|---|---|---|---|
| 1 | [s] | s | s |
| 2 | [a] | a | s, a |
| 3 | [b] | b | s, a, b |
| 4 | [c] | c | s, a, b, c |
| 5 | [d] | d | s, a, b, c, d |

لما طلّعنا `s`، indegree الـ `a` نزلت 0 → دخلت. ولما طلّعنا `a`، `b` نزلت من 2 لـ 1... إلخ. الترتيب النهائي: **`s, a, b, c, d`**.

:::exercise ترتيب الكورسات
عندك 6 كورسات باعتماديات:

```js
// 0 -> 1  (كورس 0 قبل 1)
// 0 -> 2
// 1 -> 3
// 2 -> 3
// 3 -> 4
// 5 -> 4
```

1. اكتب ترتيب طوبولوجي صحيح.
2. لو أضفنا `4 -> 0`، إيه اللي يحصل؟

---solution
**1) الحساب بالـ indegree:**

@@table
| Node | indegree |
|---|---|
| 0 | 0 |
| 1 | 1 (من 0) |
| 2 | 1 (من 0) |
| 3 | 2 (من 1 و 2) |
| 4 | 2 (من 3 و 5) |
| 5 | 0 |

**التتبع:**

- الـ queue الأولية: `[0, 5]`
- طلّع 0 → indegree(1)=0، indegree(2)=0 → queue `[5, 1, 2]`
- طلّع 5 → indegree(4)=1 (لسه محتاج 3)
- طلّع 1 → indegree(3)=1
- طلّع 2 → indegree(3)=0 → queue `[3]`
- طلّع 3 → indegree(4)=0 → queue `[4]`
- طلّع 4

@@output
ترتيب صحيح: 0, 5, 1, 2, 3, 4

ترتيبات تانية صحيحة: 0, 1, 2, 5, 3, 4 — أو 5, 0, 2, 1, 3, 4
(المهم: 0 قبل 1 و 2، و1 و 2 قبل 3، و3 و 5 قبل 4)

**2) لو أضفنا `4 → 0`:**

يبقى عندنا مسار: `0 → 1 → 3 → 4 → 0`. **دورة كاملة.**

- الـ queue الأولية هتبقى `[5]` بس (لأن indegree(0) بقت 1).
- طلّع 5 → indegree(4) بقت 1.
- الـ queue فضيت، والـ order فيه عنصر واحد من 6.

`order.length (1) !== n (6)` → **cycle detected** ✓

**ده بالظبط معنى «مستحيل ترتيب كورسات ليها اعتماديات دائرية»** — ومشكلة الـ course schedule الشهيرة على LeetCode اتحلت بنفس المنطق.
:::

:::exercise كشف الـ Cycle بـ DFS
اكتب `hasCycleDirected(adj, n)` ترجّع `true` لو فيه cycle في جراف **موجه**، بوقت O(V + E).

---solution
في الجراف الموجه، الـ cycle معناها إنك تقدر ترجع لنقطة **لسه بتتزار دلوقتي** على نفس المسار. عشان كده محتاجين **3 حالات** لكل node، مش زائر/مش زائر بس:

- `0` = لسه مااتزارتش.
- `1` = بيتزار دلوقتي (في الـ recursion stack).
- `2` = خلصت خالص.

```js title="has-cycle-directed.js" hl=5,6,7,11
function hasCycleDirected(adj, n) {
  const state = new Array(n).fill(0);

  function dfs(u) {
    state[u] = 1;                       // بدأنا نزاره
    for (const { to } of adj[u] || []) {
      if (state[to] === 1) return true;  // رجعنا لنقطة شغالة -> cycle
      if (state[to] === 0 && dfs(to)) return true;
    }
    state[u] = 2;                        // خلصنا
    return false;
  }

  for (let i = 0; i < n; i++) {
    if (state[i] === 0 && dfs(i)) return true;
  }
  return false;
}
```

**مثال فيه cycle:** `0 → 1`، `1 → 2`، `2 → 0`

- `dfs(0)`: state[0]=1 → يروح 1 → state[1]=1 → يروح 2 → state[2]=1 → جارها 0، وstate[0] = **1** → `true` ✓

**مثال من غير cycle:** `0 → 1`، `1 → 2`

- `dfs(0)` → `dfs(1)` → `dfs(2)`: جيران 2 مفيش، state[2]=2 ونرجع. بعدها state[1]=2، state[0]=2 → `false` ✓

**ليه محتاجين 3 حالات؟** لو استخدمنا `visited` بس (true/false)، هنعتبر أي node اتزارت خلاص، وهنبلّغ عن cycle غلط في الحالة دي: `0 → 1`، `0 → 2`، `1 → 2`. هنا 2 متزارة مرتين لكن مفيش cycle، لأنها خلصت (`state = 2`) مش شغالة.

**التعقيد:** O(V + E)، وكل node بتتزار مرة واحدة.
:::

===LESSON===
---
num: 24
title: DAG Relaxation (JS)
cat: graphs
summary: تنفيذ أقصر مسار في DAG: ترتيب طوبولوجي + relaxation بمرور واحد، مع استرجاع المسار نفسه.
keywords: dag relaxation, shortest path, topological sort, parent array, path reconstruction, longest path
minutes: 12
---

@@lead
هنا بنجمع الدرسين اللي فاتوا: الترتيب الطوبولوجي + الـ relaxation. النتيجة: أقصر مسار في O(V + E)، ومع استرجاع المسار نفسه مش بس طوله.

## الكود الكامل

```js title="dag-shortest-path.js" hl=6,7,8,13,14,15
function dagShortestPath(adj, n, source) {
  const order = topologicalSort(adj, n); // من الدرس اللي فات

  const dist = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(null);
  dist[source] = 0;

  for (const u of order) {
    if (dist[u] === Infinity) continue; // مش موصول بالـ source

    for (const { to, weight } of adj[u] || []) {
      const candidate = dist[u] + weight;
      if (candidate < dist[to]) {
        dist[to] = candidate;
        parent[to] = u;
      }
    }
  }

  return { dist, parent };
}
```

**ملاحظة على `if (dist[u] === Infinity) continue`:** الـ node ممكن تكون في الترتيب لكن مش موصولة بالـ source. من غير السطر ده، `Infinity + weight = Infinity` والنتيجة صح بالصدفة، لكن الكود بيبقى أوضح وأسرع.

## استرجاع المسار

```js title="build-path.js"
function buildPath(parent, target) {
  const path = [];
  let cur = target;

  while (cur !== null) {
    path.push(cur);
    cur = parent[cur];
  }
  return path.reverse(); // من الـ source للهدف
}

const { dist, parent } = dagShortestPath(adj, 5, 0);
buildPath(parent, 4); // [0, 1, 2, 3, 4]
```

**الفكرة:** كل node عارفة «مين اللي وصّلها بأرخص طريق». نمشي بالعكس من الهدف لحد الـ source (اللي `parent` بتاعها `null`)، ونقلب.

## المثال الكامل

```js title="example.js"
const n = 5; // s=0, a=1, b=2, c=3, d=4
const adj = Array.from({ length: n }, () => []);

function addEdge(u, v, w) {
  adj[u].push({ to: v, weight: w });
}

addEdge(0, 1, 2); // s -> a
addEdge(0, 2, 5); // s -> b
addEdge(1, 2, 1); // a -> b
addEdge(1, 3, 6); // a -> c
addEdge(2, 3, 3); // b -> c
addEdge(2, 4, 8); // b -> d
addEdge(3, 4, 1); // c -> d

const { dist, parent } = dagShortestPath(adj, n, 0);
dist;              // [0, 2, 3, 6, 7]
buildPath(parent, 4); // [0, 1, 2, 3, 4]
```

@@table
| Node | dist | parent | المسار من s |
|---|---|---|---|
| s (0) | 0 | null | s |
| a (1) | 2 | 0 | s → a |
| b (2) | 3 | 1 | s → a → b |
| c (3) | 6 | 2 | s → a → b → c |
| d (4) | 7 | 3 | s → a → b → c → d |

## التعقيد

- **الوقت: O(V + E)** — الترتيب الطوبولوجي O(V+E)، والـ relaxation بتمر على كل حافة مرة.
- **المساحة: O(V)** — للـ dist و parent والـ order.
- **بيشتغل مع أوزان سالبة**، لأن مفيش دورات.

:::tip
**أطول مسار (longest path) في DAG** = نفس الكود بالظبط، بدّل `<` بـ `>`، وابدأ بـ `dist = -Infinity`. ده مش بيشتغل في جراف فيه دورات (أطول مسار بيبقى ∞)، لكن في DAG سهل. استخدامه: critical path في إدارة المشاريع، وأطول سلسلة اعتماديات.
:::

:::exercise استرجع المسار
على الجراف السابق، لو أضفنا حافة `s → c` بوزن 4:

1. إيه `dist` الجديدة؟
2. إيه المسار الجديد لـ d؟

---solution
الحافة `s → c (4)` بتتضاف للـ adjacency list. الترتيب الطوبولوجي لسه `s, a, b, c, d` (الحافة من 0 لـ 3، والـ 0 قبل الـ 3 أصلًا، فمفيش cycle جديد).

**التتبع:**

@@table
| Node | dist قبل | الحواف | dist بعد |
|---|---|---|---|
| s (0) | 0 | a=2, b=5, **c=4** | a=2, b=5, c=4 |
| a (1) | 2 | b=3، c=2+6=8 | b=**3**، c=4 (لا تغيير) |
| b (2) | 3 | c=6، d=11 | c=**4** (3+3=6 مش أقل)، d=11 |
| c (3) | 4 | d=4+1=5 | d=**5** |
| d (4) | 5 | — | — |

@@output
dist:  [0, 2, 3, 4, 5]
parent: [null, 0, 1, 0, 3]

**النتيجة:** المسافة لـ c بقت 4 بدل 6، والمسافة لـ d بقت **5** بدل 7.

**المسار الجديد لـ d:** `s → c → d` بتكلفة `4 + 1 = 5`.

**لاحظ:** المسار الجديد أقصر في التكلفة لكنه **أقل** في عدد الحواف (2 حواف بدل 4). ده مثال كويس إن «أقصر مسار» في الجراف الموزون معناه أرخص، مش أقل خطوات.

**نقطة مهمة:** لما عالجنا `b`، حاولنا تحديث `c` بـ `3+3=6`، لكن `c` كانت أصلًا 4 (أفضل)، فمفيش تحديث. الـ relaxation بتحتفظ بالأفضل دايمًا.
:::

:::exercise أطول مسار في DAG
اكتب `dagLongestPath(adj, n, source)` ترجّع أطول مسافة (أكبر مجموع أوزان) من `source` لكل node.

---solution
نفس فكرة الـ relaxation بالظبط، بس بالعكس: بدل `min` بنستخدم `max`، وبدل `Infinity` بنبدأ بـ `-Infinity` (عشان أي مسار يبقى أحسن من «مفيش»).

```js title="dag-longest-path.js" hl=3,4,9
function dagLongestPath(adj, n, source) {
  const order = topologicalSort(adj, n);
  const dist = new Array(n).fill(-Infinity);
  dist[source] = 0;

  for (const u of order) {
    if (dist[u] === -Infinity) continue;
    for (const { to, weight } of adj[u] || []) {
      if (dist[u] + weight > dist[to]) dist[to] = dist[u] + weight;
    }
  }
  return dist;
}
```

**على جراف الدرس** (`s→a 2`، `s→b 5`، `a→b 1`، `a→c 6`، `b→c 3`، `b→d 8`، `c→d 1`):

@@table
| Node | dist | المسار |
|---|---|---|
| s | 0 | s |
| a | 2 | s → a |
| b | 5 | s → b (مش s→a→b = 3) |
| c | 8 | s → a → c أو s → b → c (الاتنين 8) |
| d | 13 | s → b → d |

@@output
dagLongestPath(adj, 5, 0) -> [0, 2, 5, 8, 13]

**لاحظ الفرق:** في أقصر مسار كان `d = 7` (s→a→b→c→d)، وفي أطول مسار `d = 13` (s→b→d). نفس الكود، معيار مختلف.

**ليه مش بيشتغل في جراف فيه دورات؟** لأنك تقدر تلف في الدورة وتزوّد المسافة للأبد، فالإجابة تبقى ∞. الـ DAG بس هو اللي عنده «أطول مسار» محدود.

**استخدام عملي:** الـ critical path في إدارة المشاريع — أطول سلسلة مهام بتحدد أقصر وقت ممكن لإنهاء المشروع.
:::

