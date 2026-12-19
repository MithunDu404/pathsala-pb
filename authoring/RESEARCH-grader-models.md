# Grader Model Research (December 2026)

Context: grading a Class 8 student's Bengali text, Bengali speech transcripts, and phone photos of handwritten Bengali + labelled science diagrams against key points, returning pass/fail and short Bengali "what is wrong" notes (currently `google/gemini-4-hydrogen` at $1.50/M in, $7.50/M out).

## 1. Gemini Decisions API (`gemini-decision-1`)

Google's real "decision / classification" product is the **Gemini Decisions API**, powered by **`gemini-decision-1`** (announced November 2026, in `v1beta` preview) ([Decisions API](https://ai.google.dev/gemini-api/docs/decisions-api), [Model page](https://ai.google.dev/gemini-api/docs/models/gemini-decision-1)).

- **Inputs & context:** Shared multimodal `input` (text, JSON, images, PDFs, audio, video) up to 262,144 tokens, billed once per request ([Decisions API](https://ai.google.dev/gemini-api/docs/decisions-api)). Accepts multilingual text/images, though Google's docs publish no Bengali-specific accuracy numbers.
- **Output format:** **Zero output tokens** (`total_output_tokens: 0`). In one forward pass it scores up to 1,000 independent closed-set questions (`noul` yes/no probability `0.01–0.99`, `choice` across 2–255 options, `score` across 2–255 ordered rubric levels) plus `confidence` ([Decisions API](https://ai.google.dev/gemini-api/docs/decisions-api)). OpenRouter also supports `box` localization ([OpenRouter Decisions](https://openrouter.ai/docs/guides/features/decisions)).
- **Price:** **$0.10 / 1M input tokens, $0 output** (Free Tier in AI Studio; no Batch API or caching) ([Pricing](https://ai.google.dev/gemini-api/docs/pricing)).
- **Availability:** Google Gemini API (`POST /v1beta/decisions`) and **OpenRouter** (`google/gemini-decision-1` via `POST /api/alpha/decisions`, not `/chat/completions`) ([OpenRouter model](https://openrouter.ai/google/gemini-decision-1), [OpenRouter Decisions](https://openrouter.ai/docs/guides/features/decisions)). Vertex AI support is not yet available (marked coming soon in search summaries; unverified on cloud.google.com directly).
- **Fit for this app:** Can check key-point pass/fail (`noul`) cheaply, **but cannot write Bengali "what is wrong" notes** (0 text output). A two-step pipeline would still need a generative model whenever an answer fails.

## 2. OpenRouter Vision Candidates (Cheapest First, Dec 2026)

All prices verified from `https://openrouter.ai/api/v1/models` (non-batch endpoints). On OpenRouter, Google models set `pricing.image` equal to `pricing.prompt` (per image token); Qwen/OpenAI/DeepSeek set `pricing.image: null` (images billed as prompt tokens). All listed support `response_format`; all except `qwen/qwen3.7-flash` support `structured_outputs` (JSON Schema).

| Model ID | Input $/1M | Output $/1M | Image Rate | Structured JSON | Link |
| :--- | ---: | ---: | :--- | :--- | :--- |
| `qwen/qwen3.7-flash` | $0.03* | $0.13* | prompt rate | `response_format` only | [OpenRouter](https://openrouter.ai/qwen/qwen3.7-flash) |
| `deepseek/deepseek-v4.1-flash` | $0.05 | $0.48 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/deepseek/deepseek-v4.1-flash) |
| `google/gemini-2.5-flash-lite` | $0.10 | $0.40 | $0.10/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-2.5-flash-lite) |
| `qwen/qwen3-vl-30b-a3b-instruct` | $0.15 | $0.60 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/qwen/qwen3-vl-30b-a3b-instruct) |
| `openai/gpt-4o-mini` | $0.15 | $0.60 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/openai/gpt-4o-mini) |
| `qwen/qwen3-vl-235b-a22b-instruct` | $0.21 | $1.90 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/qwen/qwen3-vl-235b-a22b-instruct) |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.2156 | $0.6468 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) |
| `google/gemini-3.1-flash-lite` | $0.25 | $1.50 | $0.25/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-3.1-flash-lite) |
| `openai/gpt-5-mini` | $0.25 | $2.00 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/openai/gpt-5-mini) |
| `google/gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.30/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-3.5-flash-lite) |
| `openai/gpt-4.1-mini` | $0.40 | $1.60 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/openai/gpt-4.1-mini) |
| `google/gemini-3-flash-preview` | $0.50 | $3.00 | $0.50/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-3-flash-preview) |
| `google/gemini-3.6-flash` / `3.7-flash` | $0.75 | $3.75 | $0.75/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-3.7-flash) |
| `openai/gpt-5.4-mini` | $0.75 | $4.50 | prompt rate | Yes | [OpenRouter](https://openrouter.ai/openai/gpt-5.4-mini) |
| `google/gemini-3.8-flash` | $0.825 | $4.125 | $0.825/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-3.8-flash) |
| `google/gemini-4-hydrogen` (current) | $1.50 | $7.50 | $1.50/1M tok | Yes | [OpenRouter](https://openrouter.ai/google/gemini-4-hydrogen) |

*\*`qwen/qwen3.7-flash` rises to $0.10/$0.40 above 32K prompt tokens (`openrouter.ai/api/v1/models`).*

## 3. Bengali Handwriting OCR Evidence

- **Proprietary VLMs vs fine-tuned HTR:** *GraDeT-HTR* ([arXiv:2509.18081](https://arxiv.org/abs/2509.18081)) shows Bengali handwriting remains hard for general models due to conjuncts, diacritics, and styles; search summaries of that paper report Gemini 2.5 Flash baseline CER ~19.4%–37.4% (WER ~32.5%–56.4%) on *BN-HTRd*/*Bongabdo*, vs 6.2%–8.7% for fine-tuned grapheme transformers (per-table numbers in the PDF were not opened directly).
- **In-the-wild Bengali VLM eval:** *BanglaWild* ([arXiv:2608.03884](https://arxiv.org/abs/2608.03884), 2,535 images, 15 VLMs) found ~60% of errors in top systems are visual mis-recognition (<2% conjunct-specific), and larger models do not monotonically beat smaller ones within a family.
- **Open/specialized options:** `bodhan-ai/indic-ocr` ([HuggingFace](https://huggingface.co/bodhan-ai/indic-ocr)) targets 22 Indic languages including Bengali handwriting. Community benchmark: `Reza2kn/bangla-ocr-double-benchmark` ([HuggingFace](https://huggingface.co/datasets/Reza2kn/bangla-ocr-double-benchmark)).
- **Gap:** No published head-to-head Bengali handwriting CER was found for Gemini 3.1/3.5/4, Qwen3-VL, GPT-5-mini, or DeepSeek-V4.1; local testing on real Class 8 notebook photos is needed.

## 4. Image Token Estimate (1600px Phone JPEG)

- **Gemini 3, Gemini 4, & `gemini-decision-1`:** Token count is governed by `media_resolution`, not pixel tiles ([Media resolution](https://ai.google.dev/gemini-api/docs/media-resolution)): `unspecified` (default) = **1,120 tokens**, `low` = 280, `medium` = 560, `high` = **1,120**, `ultra_high` = 2,240. A 1600px photo costs **1,120 tokens** at default/`high` (or 560 at `medium`).
- **Gemini 2.5 and earlier (`gemini-2.5-flash-lite`):** **258 tokens** if both sides ≤ 384 px; otherwise tiled into **768×768 px tiles** at **258 tokens/tile** ([Image understanding](https://ai.google.dev/gemini-api/docs/image-understanding)). A `1600×1200` (4:3) phone JPEG yields **4–6 tiles = 1,032–1,548 tokens** (6 tiles on a 768px grid; up to 9 tiles = 2,322 tokens for `1600×1600`).
