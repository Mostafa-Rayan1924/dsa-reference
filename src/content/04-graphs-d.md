---
num: 25
title: Dijkstra's Algorithm (JS)
cat: graphs
summary: أقصر مسار في جراف بأوزان غير سالبة: اختار الأقرب، ثبّته، وحدّث جيرانه. مع تنفيذ بالـ min-heap.
keywords: dijkstra, shortest path, greedy, priority queue, non-negative, o((v+e) log v)
minutes: 14
---

@@lead
Dijkstra هو أشهر خوارزمية أقصر مسار، وهو اللي بتستخدمه Google Maps وكل أنظمة التوجيه. فكرته جشعة (greedy): في كل خطوة، خد الـ node الأقرب اللي لسه مااتظبطش، وثبّتها، وحدّث جيرانها.

## الفكرة

1. `dist[source] = 0`، والباقي `∞`.
2. حط الـ source في priority queue.
3. طلّع أقرب node مش متثبتة.
4. **ثبّتها** (خلاص، مسافتها نهائية).
5. حدّث مسافات جيرانها (relaxation)، وضيفهم للـ queue لو اتحسنوا.
6. كرر لحد ما الـ queue تفضى.

:::warn
**الشرط الأساسي: كل الأوزان غير سالبة (≥ 0).** السبب في الخطوة 4: لما نثبّت node، إحنا بنفترض إن مفيش طريق أرخص ليها ممكن يظهر بعد كده. الافتراض ده صح لو كل الأوزان موجبة (أي طريق جديد هيزيد)، لكنه غلط لو فيه وزن سالب.
:::

## الكود

```js title="min-heap.js"
class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.heap = [];
    this.compare = compare;
  }

  get size() { return this.heap.length; }

  push(v) {
    this.heap.push(v);
    this.up(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      this.heap[0] = last;
      this.down(0);
    }
    return top;
  }

  up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(this.heap[p], this.heap[i]) <= 0) break;
      [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]];
      i = p;
    }
  }

  down(i) {
    const n = this.heap.length;
    while (true) {
      let m = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.compare(this.heap[l], this.heap[m]) < 0) m = l;
      if (r < n && this.compare(this.heap[r], this.heap[m]) < 0) m = r;
      if (m === i) break;
      [this.heap[i], this.heap[m]] = [this.heap[m], this.heap[i]];
      i = m;
    }
  }
}
```

```js title="dijkstra.js" hl=9,10,11,15,16,17
function dijkstra(adj, n, source) {
  const dist = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(null);
  const done = new Array(n).fill(false);

  dist[source] = 0;
  const pq = new MinHeap((a, b) => a.d - b.d); // [distance, node]
  pq.push({ d: 0, node: source });

  while (pq.size > 0) {
    const { d, node: u } = pq.pop();
    if (done[u]) continue; // نسخة قديمة من الـ queue

    done[u] = true; // مسافة u نهائية

    for (const { to, weight } of adj[u] || []) {
      if (d + weight < dist[to]) {
        dist[to] = d + weight;
        parent[to] = u;
        pq.push({ d: dist[to], node: to });
      }
    }
  }

  return { dist, parent };
}
```

:::note
**ليه `if (done[u]) continue`؟** لأننا بنضيف نفس الـ node للـ heap أكتر من مرة كل ما مسافتها تتحسن. أول مرة تطلع فيها بتكون بأقل مسافة، وأي نسخة بعدها قديمة. السطر ده بيمنع معالجة النسخ القديمة.
:::

## المثال

[[diagram:dijkstra-graph]]

```js
// A=0, B=1, C=2, D=3, E=4
const adj = Array.from({ length: 5 }, () => []);
const addEdge = (u, v, w) => adj[u].push({ to: v, weight: w });

addEdge(0, 1, 4); // A -> B
addEdge(0, 2, 2); // A -> C
addEdge(2, 1, 1); // C -> B
addEdge(1, 3, 5); // B -> D
addEdge(2, 3, 8); // C -> D
addEdge(1, 4, 2); // B -> E
```

@@table
| الخطوة | طلّعنا | dist بعد التحديث | ملاحظة |
|---|---|---|---|
| 0 | — | A=0، الباقي ∞ | التهيئة |
| 1 | A (0) | B=4، C=2 | جيران A |
| 2 | C (2) | B=**3**، D=10 | 2+1=3 أحسن من 4 |
| 3 | B (3) | D=**8**، E=5 | 3+5=8 أحسن من 10 |
| 4 | E (5) | — | مفيش جيران |
| 5 | D (8) | — | خلصنا |

**النتيجة:** `A=0, C=2, B=3, E=5, D=8`

**أقصر مسار لـ D:** `A → C → B → D` بتكلفة `2 + 1 + 5 = 8`.

## التعقيد

- **بالـ min-heap: O((V + E) log V)**. كل حافة ممكن تضيف عنصر للـ heap، وكل pop بـ O(log V).
- **بـ array عادية (اختار الأقل بـ loop): O(V²)** — أفضل للجرافات الكثيفة جدًا (dense) لأن log V بيبقى كبير.
- **المساحة: O(V)**.

:::exercise ليه الوزن السالب بيكسر Dijkstra؟
على جراف فيه `A → B (1)`، `A → D (2)`، `D → B (−10)`، اشرح Dijkstra هيطلع إيه، وإيه الصح.

---solution
**اللي Dijkstra هيعمله:**

1. `A = 0`. نثبّت A، ونجيب جيرانها: `B = 1`، `D = 2`.
2. الـ queue فيه B (1) و D (2). نطلّع **B** لأنها الأقرب، و**نثبّتها** عند مسافة 1.
3. نطلّع D (2). جارها B بوزن −10: `2 + (−10) = −8`، وده **أقل** من 1.
4. لكن B **متثبتة خلاص**، والكود مش بيرجع لها (`if (done[u]) continue`). فالمسافة تفضل 1.

@@output
Dijkstra: dist[B] = 1     ← غلط
الصح:     dist[B] = -8    (المسار A -> D -> B)

**السبب:** Dijkstra بيثبّت الـ node لما يطلّعها من الـ queue، بناءً على افتراض إن أي طريق جديد ليها لازم يكون **أطول**، لأن كل الأوزان موجبة فمفيش حاجة هتقلل التكلفة. الوزن السالب بيكسر الافتراض ده.

**ملاحظة:** لو شلت التثبيت وخليت الـ relaxation تشتغل دايمًا، مش هتتحول لـ Bellman-Ford — ممكن تدخل في loop لا نهائي لو فيه negative cycle. عشان كده الحل الصح هو خوارزمية مصممة للأوزان السالبة من الأساس.

**القاعدة:** Dijkstra = أوزان ≥ 0. Bellman-Ford = أي أوزان + كشف negative cycle.
:::

:::exercise استرجع أقصر مسار
استخدم الكود السابق عشان تكتب `shortestPathTo(adj, n, source, target)` ترجّع المسار نفسه (مصفوفة nodes) مش الطول بس، أو `null` لو مفيش طريق.

---solution
`dijkstra` بيرجّع `parent` لكل node: مين اللي وصّلها بأرخص طريق. نمشي بالعكس من الهدف لحد الـ source (اللي `parent` بتاعها `null`) ونقلب.

```js title="shortest-path-to.js" hl=3,4,5,6
function shortestPathTo(adj, n, source, target) {
  const { dist, parent } = dijkstra(adj, n, source);
  if (dist[target] === Infinity) return null; // مش موصول

  const path = [];
  for (let cur = target; cur !== null; cur = parent[cur]) {
    path.push(cur);
  }
  return path.reverse();
}

shortestPathTo(adj, 5, 0, 3);
// [0, 2, 1, 3]  =  A -> C -> B -> D  (تكلفة 8)
```

**التتبع:** `parent[D] = B` (لأن 3+5=8 أحسن من 2+8=10)، و`parent[B] = C` (2+1=3)، و`parent[C] = A`، و`parent[A] = null`. فالمسار بالعكس `D ← B ← C ← A`، وبعد القلب `A → C → B → D`.

**التحقق:** `2 + 1 + 5 = 8` = `dist[D]` ✓

**التعقيد:** O(V) لبناء المسار فوق تكلفة Dijkstra نفسها.

**خد بالك:** لو الهدف مش موصول بالـ source، `parent[target]` هيفضل `null` و`dist` هيفضل `Infinity`، فالسطر `if (dist[target] === Infinity) return null` مهم جدًا — من غيره هترجع مسار من عنصر واحد وتوهم نفسك إن فيه طريق.
:::

===LESSON===
---
num: 26
title: Bellman Ford (JS) — The Last Lesson
cat: graphs
summary: أقصر مسار مع أوزان سالبة: راخي كل الحواف V-1 مرة، وكشف الـ negative cycle. آخر درس في الكورس.
keywords: bellman ford, negative weights, negative cycle, relaxation, edge list, o(ve), spfa
minutes: 13
---

@@lead
Bellman-Ford بيحل المشكلة اللي Dijkstra بيعجز عنها: أوزان سالبة. ومش بس بيحلها، ده بيكشف الـ **negative cycle** لو موجود. التكلفة إنه أبطأ: O(V × E).

## الفكرة

أقصر مسار في جراف من غير negative cycle بيتكون من **V-1 حافة على الأكثر** (لو فيه أكتر، يبقى فيه دورة، والدورة مش محتاجة في أقصر مسار).

فلو راخينا كل الحواف **V-1 مرة**، كل مسار ممكن اتحسب:

1. التهيئة: `dist[source] = 0`، والباقي `∞`.
2. كرر V-1 مرة: امر على **كل الحواف** وراخيها.
3. بعد كده امر على الحواف مرة كمان: لو في حافة لسه ممكن تتحسن، يبقى فيه **negative cycle**.

:::note
الخوارزمية مش محتاجة priority queue ولا adjacency list — بتشتغل على **قائمة حواف** بسيطة. وده اللي بيخليها سهلة التنفيذ.
:::

## الكود

```js title="bellman-ford.js" hl=7,8,9,10,11,18,19,20
function bellmanFord(n, edges, source) {
  const dist = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(null);
  dist[source] = 0;

  // 1) V-1 لفات
  for (let pass = 0; pass < n - 1; pass++) {
    let changed = false;

    for (const { u, v, w } of edges) {
      if (dist[u] === Infinity) continue; // مش موصول
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        parent[v] = u;
        changed = true;
      }
    }

    if (!changed) break; // مفيش تحسين -> خلصنا بدري
  }

  // 2) فحص negative cycle
  for (const { u, v, w } of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
      return { dist, parent, negativeCycle: true };
    }
  }

  return { dist, parent, negativeCycle: false };
}
```

:::tip
`if (!changed) break` تحسين مهم: لو لفة كاملة عدت من غير أي تحديث، يبقى وصلنا للحل النهائي ومفيش داعي نكمل. في المتوسط ده بيوقف الخوارزمية بدري بكتير.
:::

## مثال

```js
const n = 4; // 0, 1, 2, 3
const edges = [
  { u: 0, v: 1, w: 4 },
  { u: 0, v: 2, w: 5 },
  { u: 1, v: 2, w: -3 },
  { u: 2, v: 3, w: 2 },
];

bellmanFord(n, edges, 0);
// dist: [0, 4, 1, 3]
```

**التتبع:**

@@table
| اللفة | الحواف اللي غيّرت | dist |
|---|---|---|
| التهيئة | — | 0, ∞, ∞, ∞ |
| 1 | 0→1 (4)، 0→2 (5)، 1→2 (**1**)، 2→3 (**3**) | 0, 4, 1, 3 |
| 2 | مفيش تغيير → break | 0, 4, 1, 3 |

@@output
dist = [0, 4, 1, 3]
المسار لـ 3: 0 -> 1 -> 2 -> 3 = 4 + (-3) + 2 = 3 ✓

**لاحظ:** Dijkstra كان هيطلع `dist[2] = 5` (من 0→2 مباشرة) وماكانش هيرجع يحسّنها بالمسار السالب عبر 1، لأنه كان هيثبّت 2 الأول. Bellman-Ford مش بيثبّت حد، فبيصحح نفسه.

## كشف الـ Negative Cycle

```js
const edges2 = [
  { u: 0, v: 1, w: 1 },
  { u: 1, v: 2, w: -2 },
  { u: 2, v: 1, w: 1 }, // 1 -> 2 -> 1 = -1 (سالب!)
];

bellmanFord(3, edges2, 0);
// { negativeCycle: true }
```

بعد V-1 لفات، لو حافة لسه ممكن تقلل مسافة، معناها إن فيه دورة بتقلل باستمرار، وأقصر مسار **مالوش وجود** (بيبقى −∞).

## التعقيد

- **الوقت: O(V × E)** — أسوأ بكثير من Dijkstra.
- **المساحة: O(V)**.
- **بيشتغل مع الأوزان السالبة** ✅، وبيكشف الـ negative cycles ✅.

## مقارنة نهائية

@@table
| | DAG Relaxation | Dijkstra | Bellman-Ford |
|---|---|---|---|
| نوع الجراف | DAG فقط | أي جراف | أي جراف |
| أوزان سالبة | ✅ | ❌ | ✅ |
| كشف negative cycle | مش محتاج | ❌ | ✅ |
| التعقيد | O(V + E) | O((V+E) log V) | O(V × E) |
| الـ structure | topo + adjacency | min-heap + adjacency | edge list |
| الاستخدام | اعتماديات، scheduling | خرائط، توجيه | أسواق مالية، تحكّم، شبكات |

**إمتى تستخدم إيه:**

1. الجراف DAG؟ → **DAG relaxation** (الأسرع، وبيتحمل السالب).
2. أوزان كلها موجبة؟ → **Dijkstra**.
3. فيه أوزان سالبة أو محتاج تكشف negative cycle؟ → **Bellman-Ford**.

:::exercise ليه V-1 لفة بالظبط؟
اشرح ليه V-1 لفة كافية، وإيه اللي بيحصل لو عملنا V لفة على جراف سليم.

---solution
**السبب:** أقصر مسار بسيط في جراف من V node بيتكون من **V-1 حافة على الأكثر** (لأنك بتزور كل node مرة واحدة). كل لفة بتضمن إن كل المسارات اللي طولها ≤ عدد اللفات اتحسبت:

- بعد لفة 1: كل المسارات اللي حافتها واحدة صح.
- بعد لفة 2: كل المسارات اللي حافتين صح.
- بعد لفة k: كل المسارات اللي k حافة صح.

فبعد V-1 لفة، أطول مسار بسيط ممكن (V-1 حافة) اتحسب. ✓

**لو عملنا V لفة على جراف سليم:** مفيش تغيير في اللفة الأخيرة، لأن كل المسافات وصلت للحد الأدنى. الخوارزمية هتلف لفة زيادة على الفاضي (والـ `changed` flag هتوقفها بدري أصلًا).

**لكن لو فيه negative cycle:** كل لفة هتحسّن مسافة على الأقل واحدة، مهما كررت. عشان كده لفة زيادة بتكشفها: لو فيه تحسين بعد V-1 لفة، يبقى فيه دورة سالبة.

**مثال بسيط:** `A→B (1)`، `B→A (-2)` — دورة وزنها −1.
- لفة 1: B=1، A=−1.
- لفة 2: B=−1، A=−2.
- لفة 3: B=−2، A=−3.

كل لفة بتقلل، وده مش هيخلص أبدًا. لو جرّبت 3 لفات (V=2 يعني V-1=1 لفة) هتلاقي لسه فيه تحسين → negative cycle.
:::

:::exercise أقصر مسار بعدة مصادر
عندك جراف ومجموعة نقاط بداية. اكتب دالة ترجّع أقصر مسافة من **أي** نقطة بداية لأي node تانية.

---solution
الحيلة بسيطة: أضف **source وهمي** (super source) موصول بكل نقاط البداية بحافة وزنها 0، وشغّل الخوارزمية منه. أي مسار من الـ super source = مسار من أرخص نقطة بداية.

```js title="multi-source.js" hl=3,4,5,6
function multiSourceShortest(n, edges, sources) {
  const superSource = n; // node جديدة برقم n
  const allEdges = [...edges];

  for (const s of sources) {
    allEdges.push({ u: superSource, v: s, w: 0 });
  }

  const { dist } = bellmanFord(n + 1, allEdges, superSource);
  return dist.slice(0, n); // استبعد الـ super source
}

multiSourceShortest(4, [
  { u: 0, v: 2, w: 3 },
  { u: 1, v: 2, w: 1 },
  { u: 2, v: 3, w: 1 },
], [0, 1]);
// [0, 0, 1, 2]
```

**الشرح:** من الـ super source، المسافة لأي نقطة بداية = 0، فالمسافة لأي node = أرخص مسار من أي مصدر.

**النتيجة على المثال:**

- `dist[0] = 0` (مصدر)، `dist[1] = 0` (مصدر)
- `dist[2] = min(0+3, 0+1) = 1` (من المصدر 1)
- `dist[3] = 1 + 1 = 2`

**بديل في BFS:** حط كل المصادر في الـ queue في الأول (بمسافة 0)، والباقي زي BFS عادي. نفس الفكرة، من غير node زيادة.

**استخدام عملي:** أقرب مستشفى/مطار من أي نقطة في مدينة، أو انتشار عدوى من عدة بؤر.
:::
