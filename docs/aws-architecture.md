# JP-Norm++ AWS Reference Architecture

![JP-Norm++ AWS Architecture](images/aws-architecture.svg)

## Overview

JP-Norm++ is a hybrid Japanese text normalization platform combining a **React 19 / TypeScript** web interface, a **Node/Express + Vercel serverless API**, a **Python FastAPI & Hugging Face training suite**, **Gemini 3 Flash** inference, and **Firebase Auth + Cloud Firestore** persistence.

## Component Reference

| AWS Component | Repository Implementation | Responsibility |
| --- | --- | --- |
| **Client Layer** | `src/app/App.tsx`, `src/features/*` | 6 feature views (`normalize`, `batch`, `url-extractor`, `library`, `history`, `about`) with Recharts visualizations. |
| **Amazon CloudFront + S3** | `vercel.json`, `dist/` | Static Vite bundle delivery and SPA route rewrites. |
| **Amazon Cognito + Google OAuth** | `src/config/firebase.ts` | User authentication for personal library persistence. |
| **Amazon API Gateway** | `/api/health`, `/api/extract` | REST API routing (`vercel.json` → `api/index.ts`). |
| **AWS Lambda** | `server/app.ts`, `server/services/urlExtractor.service.ts` | Serverless Express API and `axios` + `cheerio` URL text extraction. |
| **Amazon Bedrock** | `src/services/geminiService.ts`, `python/services/normalization_service.py` | Japanese normalization, XAI explanations, and dual English translations. |
| **Amazon SageMaker** | `python/training/train.py` | Fine-tuning `cl-tohoku/bert-base-japanese-v3` (noise classifier) and `google/mt5-small` (Seq2Seq normalizer). |
| **Amazon DynamoDB** | Cloud Firestore (`library`, `users`) | Stores user profiles and saved normalization results. |
| **AWS IAM & Data Rules** | `firestore.rules` | Enforces owner-scoped access and field validation. |
| **Amazon CloudWatch** | `src/lib/metrics.ts` & logs | Evaluates `BLEU`, `ROUGE-L`, Levenshtein edit distance, and operational errors. |

## Request & Training Flow

1. **Web UI → CloudFront** — Serves the React 19 SPA bundle.
2. **CloudFront → S3** — Fetches built static assets (`dist/`).
3. **Web UI → Authentication** — Signs in via Google OAuth.
4. **Web UI → API Gateway** — Sends `/api/extract` and `/api/health` requests.
5. **Authentication → API Gateway** — Verifies user identity tokens.
6. **API Gateway → AWS Lambda** — Runs Express handlers and URL extraction.
7. **AWS Lambda → Amazon Bedrock** — Executes normalization, XAI reasoning, and English translation.
8. **AWS Lambda → Amazon DynamoDB** — Reads/writes `library` and `users` records.
9. **Amazon SageMaker → Hybrid NLP Pipeline** — Trains and supplies BERT noise detection and mT5 normalization models.
10. **Hybrid NLP Pipeline → Amazon CloudWatch** — Emits `BLEU`, `ROUGE-L`, edit distance metrics, and logs.

## Data Model (`firebase-blueprint.json` & `firestore.rules`)

| Collection | Required Fields | Access Control |
| --- | --- | --- |
| `users/{userId}` | `uid`, `email` | Owner read/create/update; role fixed to `'user'` on create |
| `library/{itemId}` | `uid`, `label`, `originalText`, `createdAt` | Owner-only (`request.auth.uid == resource.data.uid`) |

## Model Configuration (`python/training/train.py`)

- **Noise Classifier:** `cl-tohoku/bert-base-japanese-v3` (`num_labels=2`: `0 = Clean`, `1 = Noisy`, `max_length=128`).
- **Seq2Seq Normalizer:** `google/mt5-small` (`normalize: <noisy>` → formal Japanese, evaluated by `bleu` and `rougeL`).
- **Synthetic Noise Generator:** `python/nlp/noise_gen.py` and `src/lib/advancedNoiseGenerator.ts`.
