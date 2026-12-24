import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';

const options = {
    absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
    entryPoints: {
        functions: 'src/js/functions/legacy.js',
        editor: 'src/js/editor/main.js',
    },
    outdir: 'assets/js',
    format: 'iife',
    target: 'es2020',
    bundle: true,
    charset: 'utf8',
    logLevel: 'info',
};

if (process.argv.includes('--watch')) {
    const builder = await context(options);
    await builder.watch();
} else {
    await build(options);
}
