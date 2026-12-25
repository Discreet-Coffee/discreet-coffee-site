// The pages of the built site
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist');
export const PAGES = fs.readdirSync(dist).filter((f) => f.endsWith('.html')).map((f) => (f === 'index.html' ? '/' : '/' + f.replace('.html', '')));
