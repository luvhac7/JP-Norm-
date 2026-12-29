# JP-Norm++: Advanced Japanese NLP Normalization System

JP-Norm++ is a hybrid Japanese text normalization platform that transforms casual, noisy social media text into standard formal Japanese (*Desu/Masu* style) with explainable POS-based reasoning, dual English translations, style transfer, batch normalization, URL extraction, and real-time NLP evaluation metrics (`BLEU`, `ROUGE-L`, Levenshtein edit distance).

## AWS Architecture

![JP-Norm++ AWS Architecture](docs/images/aws-architecture.svg)

See [docs/aws-architecture.md](docs/aws-architecture.md) for the complete component reference, data flow, Firestore schema, and Python training architecture.

### Architecture Flow

| Step | Flow | Description |
| --- | --- | --- |
| **1** | JP-Norm++ Web UI → Amazon CloudFront | Delivers the React 19 / TypeScript SPA bundle globally via CDN (deployed with Vercel Vite rewrites in `vercel.json`). |
| **2** | Amazon CloudFront → Amazon S3 | Serves built static frontend assets (`dist/`). |
| **3** | JP-Norm++ Web UI → Authentication | Authenticates users with Amazon Cognito / Google OAuth federation. |
| **4** | JP-Norm++ Web UI → Amazon API Gateway | Sends REST requests (`/api/extract`, `/api/health`) to the serverless API layer. |
| **5** | Authentication → Amazon API Gateway | Validates user identity tokens for protected requests and user-scoped data. |
| **6** | Amazon API Gateway → AWS Lambda | Runs the Express API (`server/app.ts`, `api/index.ts`) and URL extraction service (`axios` + `cheerio`). |
| **7** | AWS Lambda → Amazon Bedrock | Executes the hybrid NLP normalization pipeline: noise detection, morphological analysis, formalization, XAI reasoning, and dual English translation. |
| **8** | AWS Lambda → Amazon DynamoDB | Persists and queries user profiles and saved normalization items (`library`, `users`). |
| **9** | Amazon SageMaker → Hybrid NLP Pipeline | Fine-tunes and feeds the Japanese noise classifier (`cl-tohoku/bert-base-japanese-v3`) and Seq2Seq normalizer (`google/mt5-small`) from `python/training/train.py`. |
| **10** | Hybrid NLP Pipeline → Amazon CloudWatch | Tracks evaluation metrics (`BLEU`, `ROUGE-L`, edit distance) and operational logs. |

### AWS Reference to Runtime Mapping

| AWS Reference Service | Repository Implementation |
| --- | --- |
| Amazon CloudFront + Amazon S3 | Vite 6 `dist/` bundle served via `vercel.json` |
| Amazon Cognito + Google OAuth | Firebase Authentication (`src/config/firebase.ts`) |
| Amazon API Gateway + AWS Lambda | Express 4 app (`server/app.ts`) & Vercel serverless handler (`api/index.ts`) |
| Amazon Bedrock | Google Gemini 3 Flash (`src/services/geminiService.ts`, `python/services/normalization_service.py`) |
| Amazon SageMaker | PyTorch / Hugging Face pipeline (`python/training/train.py`: `mt5-small`, `bert-base-japanese-v3`) |
| Amazon DynamoDB | Cloud Firestore (`library`, `users` collections via `firebase-blueprint.json`) |
| AWS IAM & Data Rules | `firestore.rules` (owner-scoped reads/writes & field validators) |
| Amazon CloudWatch | `src/lib/metrics.ts` (`BLEU`, `ROUGE-L`, Levenshtein) & runtime logs |

## Hybrid Normalization Pipeline

1. **Noise Detection** — Pre-filters casual/noisy Japanese vs. clean formal text.
2. **Input Preprocessing** — Sanitizes and normalizes character encodings.
3. **Morphological Analysis** — Tokenization and Part-of-Speech (POS) tagging.
4. **Transformer Normalization** — Seq2Seq conversion to standard *Desu/Masu* Japanese.
5. **Explainable AI (XAI)** — POS-based token-level rationale for every modification (`Keep`, `Change`, `Remove`).
6. **Multi-Metric Evaluation** — Real-time `BLEU`, `ROUGE-L`, and Levenshtein edit distance scoring.

## Key Features

- **Advanced Noise Generator** — Synthetic Japanese casual speech/slang noise (`src/lib/noiseGenerator.ts`, `src/lib/advancedNoiseGenerator.ts`, `python/nlp/noise_gen.py`).
- **Explainable AI (XAI)** — Token-level reasoning explaining every linguistic transformation.
- **Analytics & Metrics** — Performance vs. Complexity matrix, Linguistic Action matrix, Quality Radar, and POS distribution charts (Recharts).
- **Style Transfer Matrix** — Casual, Polite, and Honorific variants for input sentences.
- **Dual Translation Layer** — English translations for both original input and normalized output.
- **Personal Library** — Authenticated persistence for saved normalization pairs (`library` collection).
- **Batch Processing** — Simultaneous normalization of multiple sentences (`BatchView.tsx`).
- **URL Text Extraction** — Extracts and cleans Japanese text from URLs via Node (`server/services/urlExtractor.service.ts`) or FastAPI (`python/api/main.py`).

## API Endpoints

### Express / Vercel Serverless (`server/routes/`, `api/index.ts`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health status |
| `POST` | `/api/extract` | Extracts and cleans text from `{ url }` using `axios` + `cheerio` |

### Python FastAPI (`python/api/main.py`, port `8000`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/extract` | Extracts and cleans text from `{ url }` |
| `POST` | `/normalize-from-url` | Extracts text from `{ url }` and runs Gemini normalization |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Motion, Recharts |
| Node API | Node.js, Express 4, `axios`, `cheerio`, `tsx`, Vercel Serverless (`api/index.ts`) |
| Python NLP & API | FastAPI, Uvicorn, `google-generativeai`, PyTorch, Hugging Face `transformers`, `datasets`, `evaluate` |
| AI Models | Gemini 3 Flash, `google/mt5-small`, `cl-tohoku/bert-base-japanese-v3` |
| Auth & Database | Firebase Auth (Google OAuth) & Cloud Firestore (`library`, `users`) |

## Project Structure

```text
JP-Norm-/
├── api/
│   └── index.ts                       # Vercel serverless entry for /api/*
├── docs/
│   ├── aws-architecture.md            # AWS reference architecture documentation
│   └── images/
│       ├── aws-architecture.svg       # Vector AWS architecture diagram
│       └── aws-architecture.png       # High-resolution 2× PNG diagram
├── python/
│   ├── api/main.py                    # FastAPI server (/extract, /normalize-from-url)
│   ├── nlp/noise_gen.py               # Japanese synthetic noise generator
│   ├── services/
│   │   ├── normalization_service.py   # Gemini normalization helper
│   │   └── url_extractor.py           # Python URL scraper
│   └── training/train.py              # BERT noise classifier & mT5 normalizer training
├── server/
│   ├── config/env.ts                  # Port & environment config
│   ├── routes/                        # /api/health, /api/extract
│   ├── services/urlExtractor.service.ts
│   ├── app.ts                         # Shared Express app (local + Vercel)
│   └── index.ts                       # Local server entry point
├── src/
│   ├── app/App.tsx                    # Root shell & navigation
│   ├── components/common/             # MetricCard, PipelineStep
│   ├── config/                        # Firebase & Gemini client config
│   ├── constants/examples.ts          # Sample Japanese inputs
│   ├── features/                      # about, batch, history, library, normalize, url-extractor
│   ├── lib/                           # metrics, noise generators, utils
│   ├── services/                      # geminiService, nlpService
│   ├── styles/index.css
│   └── types/index.ts
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── package.json
└── vercel.json
```

## Getting Started

```bash
git clone https://github.com/luvhac7/JP-Norm-.git
cd JP-Norm-
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`, then start the dev server (`http://localhost:3000`):

```bash
npm run dev
```

### Scripts

```bash
npm run dev       # Start local Express + Vite server (tsx server/index.ts)
npm run build     # Build production SPA bundle into dist/
npm run preview   # Preview built dist/ bundle
npm run lint      # Type-check with tsc --noEmit
npm run clean     # Remove dist/
```

### Python FastAPI & Training (Optional)

```bash
# Run FastAPI backend on port 8000
python -m python.api.main

# Run BERT noise classifier / mT5 training pipeline
python python/training/train.py
```

## Example Pipeline Output

- **Input:** `すっごーい！今日わマジ暑い〜`
- **Normalized:** `すごいです。今日は本当に暑いです。`
- **XAI Reasoning:**
  - `すっごーい` (Adjective) → `すごい` (normalized intensifier)
  - `わ` (Particle) → `は` (corrected grammatical particle)
  - `マジ` (Slang) → `本当に` (formalized adverb)
- **Style Transfer:**
  - **Casual:** `すごーい！今日マジ暑いね。`
  - **Honorific:** `大変素晴らしゅうございます。本日は誠に暑うございます。`
