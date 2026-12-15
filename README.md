# Data Structures & Algorithms — مرجع المذاكرة

موقع ستاتيك (HTML/CSS/JS) فيه 26 درس في الـ Data Structures والـ Algorithms، شرح عربي، كود JavaScript، رسومات SVG، و49 تمرين محلول.

## تشغيل

افتح `dist/index.html` مباشرة في المتصفح (مفيش سيرفر ولا build مطلوب).
الموقع بيشتغل من `file://` بالكامل: كل الملفات نسبية، الخطوط مدمجة، ومفيش أي fetch.

## المميزات

- **Dark / Light**: زرار في الهيدر أو حرف `T`.
- **بحث وفلترة**: على الصفحة الرئيسية، وحرف `/` بيركز على البحث.
- **وسم الدروس**: زرار «وسم كمذاكرة» بيحفظ تقدمك في `localStorage` وبيبان في الفهرس.
- **الحلول**: كل تمرين ليه حل مخفي تحت «الحل بالتفصيل»، وفيه زرار «افتح كل الحلول».
- **كود**: تلوين syntax، أرقام سطور، زرار نسخ، اتجاه LTR جوه صفحة عربية.
- **شريط قراءة** في أعلى الصفحة + فهرس جانبي بيتابع مكانك.

## البنية

```
build.mjs              مولّد الموقع (Node 18+، بدون أي dependencies)
src/content/*.md       محتوى الدروس (26 درس) بصيغة ماركداون مبسطة
src/diagrams/*.svg     الرسومات (inline SVG، بتتلوّن مع الثيم)
src/assets/style.css   التصميم (design tokens للثيمين)
src/assets/app.js      سلوك الصفحة (ثيم، بحث، تقدم، نسخ، scroll spy)
src/assets/fonts/      IBM Plex Sans Arabic + JetBrains Mono (woff2 محلية)
dist/                  الموقع الجاهز (افتح dist/index.html)
```

## إعادة البناء

```bash
node build.mjs
```

بيقرأ `src/` ويكتب `dist/` من الأول. أي درس جديد: ملف `.md` في `src/content/` بـ frontmatter
(`num`, `title`, `cat`, `summary`, `keywords`, `minutes`) وبعده المحتوى.
