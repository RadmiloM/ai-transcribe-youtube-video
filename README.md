# Sonora Transcript Studio

Create an English plain-text transcript from a video or audio file, then copy it or download it as `.txt` for NotebookLM.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.
4. Run `npm run dev` and open the local URL printed by Vite.

The server extracts audio with FFmpeg, splits long recordings into 15-minute chunks, and sends those chunks to OpenAI's Whisper transcription API. Uploaded media and temporary audio chunks are removed after the request finishes. Transcription requires an internet connection and incurs OpenAI API usage charges.

## Input boundary

Upload a video or audio file you are authorized to process. This app does not fetch or download media from YouTube URLs. Direct URL processing needs an authorized media source and is not included in this local MVP. Uploads are limited to 2 GB by default; change `MAX_UPLOAD_BYTES` in `.env` to adjust the limit.

The server binds to `127.0.0.1` by default. This MVP has no user authentication or usage quotas and should not be exposed as a public service without adding them.
