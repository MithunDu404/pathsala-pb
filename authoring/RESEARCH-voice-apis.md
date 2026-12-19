# Voice APIs Research: Live Bengali + English Tutor

Official documentation findings for a React browser app (no SDKs; direct REST/WebSocket via local Node proxy when keys must stay off the page). Checked December 2026 against [docs.sarvam.ai](https://docs.sarvam.ai) and [developers.deepgram.com](https://developers.deepgram.com) (exact sub-paths were surfaced via search redirects, so root doc domains are cited alongside exact endpoints).

---

## A. Sarvam Streaming STT (WebSocket)

* **Endpoint (`https://docs.sarvam.ai`):** `wss://api.sarvam.ai/speech-to-text-realtime/ws` (recommended for live partial transcripts and VAD); legacy endpoint is `wss://api.sarvam.ai/speech-to-text/ws`.
* **Models & Code-Mixing (`https://docs.sarvam.ai`):** `saaras:v4` (default; legacy `saaras:v3-realtime`). Supports `language_code=bn-IN` (note: legacy `/speech-to-text/ws` uses `language-code=bn-IN`) and Bengali+English code-mixing via `mode=codemix`.
* **Auth & Browser Constraint (`https://docs.sarvam.ai`):** Header `Api-Subscription-Key: <key>`. Browsers cannot set custom WS headers; Sarvam supports subprotocol `api-subscription-key.<key>`, **but offers no short-lived token** for browser WebSockets. A local Node WS proxy is therefore required to keep the key off the page.
* **Audio Format & Chunking (`https://docs.sarvam.ai`):** Raw PCM (`linear16`, `linear32`, `mulaw`, `alaw`) at `8000` or `16000` Hz (legacy `/speech-to-text/ws` also accepts `wav`, `pcm_s16le`, `pcm_l16`, `pcm_raw`). Recommended ~100 ms chunks (3,200 bytes at 16 kHz mono 16-bit); chunks >500 ms trigger a non-fatal `chunk_too_large` error.
* **Message Format (`https://docs.sarvam.ai`):** Client sends **Base64 JSON** (not raw binary): `{"event": "audio_input", "audio": "<base64_pcm>"}`. Server returns `{"event": "transcript.partial", "text": "...", "language_code": "..."}` and `{"event": "transcript.final", "text": "...", "language_code": "...", "language_probability": ..., "metrics": {"audio_duration": ...}}`.
* **End-of-Speech / VAD (`https://docs.sarvam.ai`):** With `vad_signals=true`, server emits `{"event": "events", "data": {"signal_type": "START_SPEECH" | "END_SPEECH", "timestamp": ...}}`. Tunable via `threshold`, `silence_duration_ms`, and `min_speech_duration_ms`.
* **Max Session Length (`https://docs.sarvam.ai`):** Server closes after **60 seconds of inactivity** (close code `1008`, `inactivity_timeout`); send periodic audio/silence frames to keep alive. *Unclear:* No hard maximum session cap was stated in the searched docs.
* **Price (`https://docs.sarvam.ai`):** Billed per second at **₹0.49/min** (**₹29.40/hr**; also cited as ₹30/hr pay-as-you-go; Pro/Growth/Business plans ₹0.45–₹0.38/min).

---

## B. Sarvam REST STT

* **Model & Request (`https://docs.sarvam.ai`):** `saaras:v4` (default; legacy `saaras:v3`, `saarika`). `POST https://api.sarvam.ai/speech-to-text` as `multipart/form-data` (`file`, `model`, `language_code`, `mode`) with `Api-Subscription-Key` header.
* **Limits (`https://docs.sarvam.ai`):** **30 seconds** max per REST request (longer audio up to 2 hours requires Batch API or WebSocket streaming). Formats: WAV, MP3, AAC, FLAC, OGG/Opus, M4A/MP4, AIFF, AMR, WMA, WebM.
* **Price (`https://docs.sarvam.ai`):** **₹0.49/min** (~₹29.40–₹30/hr) pay-as-you-go, billed per second (₹0.59/min with batch diarization).

---

## C. Sarvam TTS (WebSocket Streaming & REST)

* **Streaming Endpoint (`https://docs.sarvam.ai`):** `wss://api.sarvam.ai/text-to-speech/ws?model=bulbul:v4-flash` (HTTP chunked streaming also exists at `https://api.sarvam.ai/text-to-speech/stream`).
* **Model & Speakers (`https://docs.sarvam.ai`):** `bulbul:v4-flash` is live and supports `bn-IN` and `en-IN`. Uses **200+ persona IDs** (`<name>_<language>_<style>`, default `shubh_enhi_ads`; v3 short names like `shubh` return HTTP 400). Any v4 persona works with any supported `language_code`. *Unclear:* The docs do not list all 200+ `bn-IN`/`en-IN` speaker strings inline; browse them at `https://indus.sarvam.ai` or send an invalid speaker string to read the 400 error's valid list.
* **WS Message & Audio Format (`https://docs.sarvam.ai`):** Must send config first: `{"type": "config", "data": {"language_code": "bn-IN", "speaker": "...", "output_audio_codec": "mp3", "speech_sample_rate": 22050}}`, then `{"type": "text", "data": "..."}` (≤2,500 chars/msg), then `{"type": "flush"}`. Server returns `{"type": "audio", "data": {"content_type": "audio/mpeg", "audio": "<base64>"}}`. Codecs: `mp3` (default), `wav`, `aac`, `flac`, `linear16`, `mulaw`, `alaw`, `opus`.
* **REST TTS (`https://docs.sarvam.ai`):** `POST https://api.sarvam.ai/text-to-speech`. Exact JSON language field is **`language_code`** (`"bn-IN"` or `"en-IN"` — `target_language_code` is used in Python SDK/WS wrappers, not raw REST). Max **2,500 characters** per REST request (3,500 on HTTP stream).

---

## D. Deepgram (Nova-3 Streaming)

* **Bengali & `language=multi` (`https://developers.deepgram.com`):** Nova-3 supports Bengali (`bn`) in streaming (`wss://api.deepgram.com/v1/listen?model=nova-3&language=bn`) and includes Bengali in **`language=multi`** (multilingual code-switching across up to 55 languages).
* **Browser Auth (`https://developers.deepgram.com`):** Backend calls `POST https://api.deepgram.com/v1/auth/grant` with `Authorization: Token <KEY>` to mint a short-lived JWT (`expires_in: 30`s default). Browser connects directly via `new WebSocket(url, ["token", jwt])` (`Sec-WebSocket-Protocol` `token` subprotocol).
* **Price per Minute (`https://developers.deepgram.com`):** Pay-As-You-Go list rate: **$0.0077/min** monolingual (`$0.0048/min` promo; Growth `$0.0065/min`), **$0.0092/min** multilingual (`$0.0058/min` promo; Growth `$0.0078/min`), billed per second.

---

## E. Sarvam vs Deepgram for Bengali + English Science Words

* **Published Benchmarks (`https://docs.sarvam.ai`):** On Common Voice, Fleurs, Gramvaani, IndicTTS, and Kathbath, Sarvam reports **8.64% WER** for Bengali on `saaras:v4`, outperforming Deepgram Nova-3 and 11Labs Scribe v2 (10.15%).
* **Recommendation:** **Sarvam `saaras:v4`** (`mode=codemix`) is likely better for a 13-year-old speaking Bengali mixed with English science terms because it is natively trained on Indian code-mixing and reports lower Bengali WER. *Caveat:* Deepgram did not publish an exact Bengali WER figure in the searched docs, and child-voice accuracy should be tested on real samples.
