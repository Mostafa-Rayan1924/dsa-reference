---
num: 21
title: Adjacency List Vs. Matrix + BFS & DFS (JS)
cat: graphs
summary: طريقتين لتخزين الجراف في الكود، وتكلفة كل واحدة، مع تنفيذ BFS و DFS على الاتنين.
keywords: adjacency list, adjacency matrix, bfs, dfs, sparse, dense, visited, cycle detection
minutes: 14
---

@@lead
قبل أي خوارزمية على الجراف، لازم تقرر إزاي هتخزنه. الاختيار بين **adjacency list** و **adjacency matrix** بيحدد التعقيد كله بعد كده.

## Adjacency Matrix

مصفوفة `V × V`، والخانة `m[u][v] = 1` لو فيه حافة بين `u` و `v`.

```js title="matrix.js"
const n = 4;
const m = Array.from({ length: n }, () => new Array(n).fill(0));

function addEdge(u, v) {
  m[u][v] = 1;
  m[v][u] = 1; // undirected
}

addEdge(0, 1);
addEdge(0, 2);
addEdge(1, 3);

//   0 1 2 3
// 0 0 1 1 0
// 1 1 0 0 1
// 2 1 0 0 0
// 3 0 1 0 0
```

[[diagram:adjacency-matrix]]

- **المساحة: O(V²)** مهما كان عدد الحواف.
- **فحص وجود حافة: O(1)** — `m[u][v]`.
- **المرور على جيران node: O(V)** — لازم تلف على الصف كله، حتى لو الجيران قليلين.
- **موزون؟** بنخزن الوزن بدل 1، و`0` أو `Infinity` معناها مفيش حافة.

## Adjacency List

لكل node، قائمة بجيرانها بس.

```js title="list.js"
const adj = new Map();

function addEdge(u, v) {
  if (!adj.has(u)) adj.set(u, []);
  if (!adj.has(v)) adj.set(v, []);
  adj.get(u).push(v);
  adj.get(v).push(u);
}

addEdge("A", "B");
addEdge("A", "C");
addEdge("B", "D");
```

- **المساحة: O(V + E)** — بتخزن الحواف الموجودة بس.
- **فحص وجود حافة: O(degree)** — لازم تدوّر في قائمة الجيران.
- **المرور على جيران node: O(degree)** — مثالي للخوارزميات اللي بتلف على الجيران.
- **موزون؟** بنخزن objects: `{ to: "B", weight: 5 }`.

## المقارنة

@@table
| | Adjacency Matrix | Adjacency List |
|---|---|---|
| المساحة | O(V²) | O(V + E) |
| وجود حافة | O(1) | O(degree) |
| المرور على الجيران | O(V) | O(degree) |
| إضافة حافة | O(1) | O(1) |
| حذف حافة | O(1) | O(degree) |
| الأفضل لـ | جراف كثيف (dense) | جراف متفرق (sparse) |
| BFS / DFS | O(V²) | O(V + E) |

:::tip
**كيف تقرر؟** احسب `E` مقابل `V²`. لو الجراف فيه مثلًا 1,000 node و 3,000 حافة، المصفوفة محتاجة مليون خانة عشان تخزن 3,000 حافة بس. القائمة هتاخد مساحة أقل بمراحل. لو الجراف كثيف (قريب من V² حافة)، المصفوفة بتبقى أسرع في الفحص ومش بتضيع مساحة زيادة.
:::

## BFS على Adjacency List

```js title="bfs.js" hl=4,5,11,12,13
function bfs(adj, start) {
  const visited = new Set([start]); // علّم من الأول
  const queue = [start];
  let head = 0;                     // مؤشر بدل shift
  const order = [];

  while (head < queue.length) {
    const node = queue[head++];
    order.push(node);

    for (const next of adj.get(node) || []) {
      if (!visited.has(next)) {
        visited.add(next);   // علّم وقت الإضافة
        queue.push(next);
      }
    }
  }
  return order;
}

bfs(adj, "A"); // ["A", "B", "C", "D"]
```

## DFS على Adjacency List

```js title="dfs.js"
// recursive
function dfs(adj, node, visited = new Set(), order = []) {
  visited.add(node);
  order.push(node);

  for (const next of adj.get(node) || []) {
    if (!visited.has(next)) dfs(adj, next, visited, order);
  }
  return order;
}

// iterative
function dfsIterative(adj, start) {
  const visited = new Set();
  const stack = [start];
  const order = [];

  while (stack.length) {
    const node = stack.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    order.push(node);

    const neighbors = adj.get(node) || [];
    for (let i = neighbors.length - 1; i >= 0; i--) {
      stack.push(neighbors[i]);
    }
  }
  return order;
}
```

:::note
في النسخة الـ iterative، بنضيف الجيران **بالمقلوب** (`for` من الآخر للأول) عشان نطلعهم من الـ stack بنفس ترتيبهم الأصلي. من غير العكس، هتطلع ترتيب معكوس عن النسخة الـ recursive.
:::

## BFS على Matrix

```js title="bfs-matrix.js"
function bfsMatrix(m, start) {
  const n = m.length;
  const visited = new Array(n).fill(false);
  visited[start] = true;
  const queue = [start];
  let head = 0;
  const order = [];

  while (head < queue.length) {
    const node = queue[head++];
    order.push(node);

    for (let v = 0; v < n; v++) { // O(V) لكل node
      if (m[node][v] === 1 && !visited[v]) {
        visited[v] = true;
        queue.push(v);
      }
    }
  }
  return order;
}
```

**التعقيد:** O(V²) لأن كل node بتلف على كل الأعمدة، بينما على القائمة كانت O(V + E).

:::exercise كشف الـ Cycle في جراف غير موجه
اكتب `hasCycle(adj)` ترجّع `true` لو فيه cycle في جراف **undirected** ممثل بـ adjacency list.

---solution
في جراف غير موجه، أي حافة بترجع لك **أبوك** مش cycle. فالشرط: لو وصلت لـ node **متزارة** ومش الأب، يبقى فيه cycle.

```js title="has-cycle.js" hl=6,7,8
function hasCycle(adj) {
  const visited = new Set();

  function dfs(node, parent) {
    visited.add(node);
    for (const next of adj.get(node) || []) {
      if (!visited.has(next)) {
        if (dfs(next, node)) return true; // كمّل البحث
      } else if (next !== parent) {
        return true; // وصلنا لمتزار مش الأب -> cycle
      }
    }
    return false;
  }

  for (const node of adj.keys()) {
    if (!visited.has(node) && dfs(node, null)) return true;
  }
  return false;
}
```

**مثال بسيط:** `A-B, B-C, C-A`

- نبدأ من A (parent = null). نجيب B، مش متزار → DFS(B, A).
- B → C، مش متزار → DFS(C, B).
- C → A، **متزار** و A ≠ B (الأب) → **cycle** ✓

**مثال تاني:** `A-B, B-C` (شجرة)

- A → B → C. C جيرانها B، متزار لكن B === parent → مفيش cycle. نرجع، كله تمام → `false` ✓

**التعقيد:** O(V + E) وقت، O(V) مساحة.

:::warn
لو الجراف فيه **self-loop** (`A-A`) أو حواف متكررة، الكود ده محتاج تعديل. للـ self-loop: لو `next === node` يبقى cycle فورًا. للـ multigraph: استخدم `edgeId` بدل الـ parent، أو احذف الحافة العكسية من الـ list.
:::

:::exercise الجيران المشتركة
اكتب `commonNeighbors(adj, u, v)` ترجّع مصفوفة بالجيران المشتركين بين `u` و `v` (بدون تكرار).

---solution
مفيش داعي لحلقات متداخلة. حوّل جيران واحد منهم لـ **Set**، وبعدين افحص جيران التاني — وده استخدام مباشر للـ hash set اللي درسناه.

```js title="common-neighbors.js" hl=3,4
function commonNeighbors(adj, u, v) {
  const setU = new Set(adj.get(u) || []);
  const result = [];

  for (const n of adj.get(v) || []) {
    if (setU.has(n)) result.push(n);
  }
  return result;
}
```

**التعقيد:** O(deg(u) + deg(v)) بدل O(deg(u) × deg(v)) في الحل الساذج. الـ `has` على Set متوسط O(1).

**في جراف موجه:** لو عايزين «الجيران المشتركين الخارجة» بس، مش محتاج أي تعديل. لو عايزين «الجيران الداخلة» (in-neighbors)، محتاجين تخزين الـ reverse graph كمان.
:::
