import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// node film.mjs <music file> [--tall] [--scale 2] [--blur 4]   the whole film: page, frames, sound, mp4; --tall is the Bengali cut, 1080 x 1920
const tools = path.dirname(fileURLToPath(import.meta.url)), video = path.resolve(tools, '..'), out = path.join(video, 'out');
const music = process.argv[2], at = process.argv.indexOf('--scale'), scale = at < 0 ? '1' : process.argv[at + 1], blurAt = process.argv.indexOf('--blur'), blur = blurAt < 0 ? '4' : process.argv[blurAt + 1];
if (!music || !fs.existsSync(music)) throw new Error('Give the music file: node film.mjs "path/to/Taking Flight.mp3"');
const tall = process.argv.includes('--tall'), cut = tall ? 'bn-vertical' : 'en';
const FRAMES = 3945, PARTS = 3, cues = path.join(video, `build/cues-${cut}.json`), FILM = path.join(video, `pathshala-8-launch-${cut}${scale === '2' ? '-4k' : ''}.mp4`), frames = `frames-${cut}-${scale}x`, mix = path.join(out, `mix-${cut}.wav`);
const run = (command, args) => new Promise((ok, no) => {
  spawn(command, args, { cwd: video, stdio: 'inherit' }).once('error', no).once('exit', (code) => (code ? no(new Error(`${command} stopped with code ${code}`)) : ok()));
});

await run('node', [path.join(tools, 'make.mjs'), '--figures']);
fs.mkdirSync(out, { recursive: true });
const size = FRAMES / PARTS;
await Promise.all(Array.from({ length: PARTS }, (_, i) => run('node', [path.join(tools, 'render.mjs'), String(i * size), String((i + 1) * size), '--dir', frames, '--scale', scale, '--quality', '96', '--blur', blur, ...(tall ? ['--tall'] : []), ...(i === PARTS - 1 ? ['--cues', cues] : [])])));
await run('py', ['-3.12', path.join(tools, 'sound.py'), music, cues, mix]);
await run('ffmpeg', [
  '-v', 'error', '-y', '-framerate', '60', '-i', path.join(out, frames, '%05d.jpg'), '-i', mix, '-frames:v', String(FRAMES),
  '-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '20M', '-bufsize', '40M', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', FILM,
]);
console.log('done', FILM);
