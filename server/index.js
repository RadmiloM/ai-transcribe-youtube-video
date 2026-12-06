import 'dotenv/config';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import ffmpegPath from 'ffmpeg-static';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);
const app = express();
const port = Number(process.env.PORT ?? 3001);
const uploadLimit = Number(process.env.MAX_UPLOAD_BYTES ?? 2 * 1024 * 1024 * 1024);
const upload = multer({
    dest: os.tmpdir(),
    limits: { fileSize: uploadLimit, files: 1 },
});
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

app.get('/api/health', (_request, response) => {
    response.json({ configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/transcribe', upload.single('media'), async (request, response, next) => {
    let workDirectory;

    try {
        if (!request.file) {
            return response.status(400).json({ error: 'Choose a video or audio file first.' });
        }
        if (!process.env.GEMINI_API_KEY) {
            return response.status(503).json({ error: 'Transcription is not configured. Add GEMINI_API_KEY to the server environment.' });
        }
        if (!ffmpegPath) {
            return response.status(500).json({ error: 'The media processor is unavailable on this system.' });
        }

        workDirectory = await mkdtemp(path.join(os.tmpdir(), 'sonora-'));
        const chunkPattern = path.join(workDirectory, 'chunk-%03d.mp3');
        await execFileAsync(ffmpegPath, [
            '-hide_banner',
            '-loglevel', 'error',
            '-i', request.file.path,
            '-map', '0:a:0',
            '-vn',
            '-ac', '1',
            '-ar', '16000',
            '-b:a', '64k',
            '-f', 'segment',
            '-segment_time', '900',
            '-reset_timestamps', '1',
            chunkPattern,
        ], { timeout: 30 * 60 * 1000 });

        const chunks = (await readdir(workDirectory))
            .filter((name) => name.endsWith('.mp3'))
            .sort();
        if (chunks.length === 0) {
            return response.status(422).json({ error: 'No audio track was found in that file.' });
        }

        const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const transcriptParts = [];
        for (const chunk of chunks) {
            const audio = await readFile(path.join(workDirectory, chunk));
            const result = await client.interactions.create({
                model: 'gemini-4-hydrogen',
                input: [
                    {
                        type: 'text',
                        text: 'Transcribe the speech in its original language. Do not translate it. Return only the transcript, with no introduction or commentary.',
                    },
                    {
                        type: 'audio',
                        data: audio.toString('base64'),
                        mime_type: 'audio/mp3',
                    },
                ],
            });
            transcriptParts.push(result.output_text ?? '');
        }

        return response.json({ transcript: transcriptParts.join('\n\n').trim() });
    } catch (error) {
        console.error('Transcription request failed:', error.message);
        return next(error);
    } finally {
        if (request.file?.path) {
            await rm(request.file.path, { force: true }).catch(() => { });
        }
        if (workDirectory) {
            await rm(workDirectory, { recursive: true, force: true }).catch(() => { });
        }
    }
});

app.use((error, _request, response, _next) => {
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return response.status(413).json({ error: 'That file is over the upload size limit.' });
    }
    if (error instanceof multer.MulterError) {
        return response.status(400).json({ error: 'The upload could not be accepted.' });
    }
    return response.status(500).json({ error: 'Transcription failed. Check the media file and server configuration.' });
});

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(projectRoot, 'dist')));
    app.get('*', (_request, response) => response.sendFile(path.join(projectRoot, 'dist', 'index.html')));
}

app.listen(port, '127.0.0.1', () => {
    console.log(`Sonora is listening at http://127.0.0.1:${port}`);
});