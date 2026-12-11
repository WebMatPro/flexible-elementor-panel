import { copyFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

mkdirSync(join(root, 'assets/js'), { recursive: true });

copyFileSync(join(root, 'src/js/editor/main.js'), join(root, 'assets/js/editor.js'));
copyFileSync(join(root, 'assets/js/functions.js'), join(root, 'src/js/functions/legacy.js'));

console.log('FEP assets synced from src/ to assets/.');
