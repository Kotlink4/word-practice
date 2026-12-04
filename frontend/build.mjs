import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

// Keep the WebView's existing page URL and load a classic script from file://.
const result = await build({
  configFile: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  esbuild: { jsx: 'automatic' },
  build: {
    write: false,
    target: 'chrome100',
    lib: {
      entry: fileURLToPath(new URL('./main.jsx', import.meta.url)),
      name: 'WordPractice',
      formats: ['iife'],
    },
  },
});
const output = Array.isArray(result) ? result.flatMap(item => item.output) : result.output;
if (output.length !== 1 || output[0].type !== 'chunk') {
  throw new Error('Expected one self-contained Android script');
}
await writeFile(new URL('../app/src/main/assets/app.js', import.meta.url), output[0].code);
const notices = await Promise.all(['react', 'react-dom'].map(async name => {
  const license = await readFile(new URL('../node_modules/' + name + '/LICENSE', import.meta.url), 'utf8');
  return name + '\n\n' + license.trim();
}));
await writeFile(new URL('../app/src/main/assets/react-LICENSE.txt', import.meta.url), notices.join('\n\n') + '\n');
