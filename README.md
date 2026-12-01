# هَشّ HASHH Donuts | Hashh Sweets Website

**Live Demo:** [https://maged-sherif-portfolio.netlify.app/hashh/](https://maged-sherif-portfolio.netlify.app/hashh/)

موقع تعريفي وتفاعلي ثلاثي الأبعاد (3D) لعلامة **هَشّ (HASHH Donuts)** في دمياط، يعرض المنيو الكامل، الأسعار، النكهات، الأكثر مبيعاً، وسلة طلبات مرتبطة مباشرة بالواتساب.

## التشغيل محلياً (Local Usage)

1. افتح المجلد `hashh-sweets`.
2. اضغط مرتين على ملف `index.html` لفتحه مباشرة في المتصفح (يعمل بدون خادم وبدون خطوات Build).
3. أو شغّل خادم محلي بسيط إن أردت:
   ```bash
   python -m http.server 5500
   ```
   ثم افتح `http://localhost:5500`.

## النشر على الإنترنت (Deployment)

- **Netlify Drop:** اسحب مجلد `hashh-sweets` بالكامل وأفلته في [app.netlify.com/drop](https://app.netlify.com/drop) ليصبح متاحاً فوراً.
- **GitHub Pages:** ارفع محتويات المجلد إلى مستودع GitHub وفعّل GitHub Pages من الإعدادات (Branch `main` / root).

## التقنيات المستخدمة (Tech Stack)

- **HTML5 + CSS3** (مع تصميم متجاوب كامل ودعم RTL/LTR)
- **JavaScript** (Vanilla JS بدون تعقيد أو Build tools)
- **Three.js (WebGL)** للمجسم ثلاثي الأبعاد التفاعلي في الواجهة الرئيسية
- **GSAP + ScrollTrigger** لحركات التمرير وتبديل المنيو
- **JSON-LD (Schema.org Bakery)** و **PWA Manifest**

---

## English Overview

**Live Demo:** [https://maged-sherif-portfolio.netlify.app/hashh/](https://maged-sherif-portfolio.netlify.app/hashh/)

Interactive 3D bilingual (Arabic RTL / English LTR) website for **HASHH Donuts (Damietta, Egypt)**.

### How to Run
- Double-click `index.html` directly in any modern browser, or serve via any static HTTP server.
- Deploy effortlessly by dragging the folder onto Netlify Drop or pushing to GitHub Pages.
