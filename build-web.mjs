import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('www', { recursive: true });
await build({ entryPoints: ['src/native.js'], bundle: true, minify: true, format: 'iife', target: 'es2019', outfile: 'www/native.js' });
let html = readFileSync('src/app.html', 'utf8');
html = html.replace('<script>\n/*PARSER-START*/', '<script src="native.js"></script>\n<script>\n/*PARSER-START*/');
writeFileSync('www/index.html', html);
console.log('web bundle written');
