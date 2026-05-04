# 🚦 Traffic Sign Recognition System
**নির্মিত:** নইমুল ইসলাম জিশান | Port City International University  
**নির্ভুলতা:** 99.16% on GTSRB Dataset (43 Classes)

---

## 🗂️ Project Structure
```
tsr-project/
├── public/
│   └── model/              ← TF.js model (model.json + 5 shard files)
├── src/
│   ├── app/
│   │   ├── page.tsx        ← Main UI (বাংলা + English)
│   │   ├── layout.tsx
│   │   └── globals.css
│   └── lib/
│       ├── labels.ts       ← 43 class labels
│       └── model.ts        ← TF.js model loader
├── .env.local              ← Local config
├── vercel.json             ← Vercel config
└── package.json
```

---

## ⚙️ Local Setup (প্রথমবার)

```bash
# 1. Dependencies install
npm install

# 2. Run
npm run dev
```
Browser এ যান → **http://localhost:3000**

---

## 🚀 Vercel Deploy (Step by Step)

### Step 1 — GitHub এ Upload করুন

```bash
git init
git add .
git commit -m "Traffic Sign Recognition - Jishan"
```

GitHub এ নতুন repository তৈরি করুন, তারপর:
```bash
git remote add origin https://github.com/YOUR_USERNAME/tsr-project.git
git push -u origin main
```

### Step 2 — Model files আলাদা করুন

⚠️ Model মোট **213MB** — Vercel এর limit অতিক্রম করে।  
তাই model files আলাদা GitHub repo তে রাখুন:

1. নতুন GitHub repo তৈরি করুন: `tsr-model`
2. `public/model/` এর সব files সেই repo তে upload করুন
3. Raw URL পাবেন এরকম:
```
https://raw.githubusercontent.com/YOUR_USERNAME/tsr-model/main/model.json
```

### Step 3 — Vercel এ Deploy করুন

1. [vercel.com](https://vercel.com) → **New Project** → GitHub repo select করুন
2. **Environment Variables** এ যোগ করুন:
   - Key: `NEXT_PUBLIC_MODEL_URL`
   - Value: `https://raw.githubusercontent.com/YOUR_USERNAME/tsr-model/main/model.json`
3. **Deploy** click করুন ✅

---

## 🎯 Features
- ✅ ছবি upload (Drag & Drop সহ)
- ✅ 43 ধরনের traffic sign শনাক্তকরণ
- ✅ বাংলা + English dual language
- ✅ Voice Alert (Web Speech API)
- ✅ Confidence percentage bar
- ✅ Mobile responsive
