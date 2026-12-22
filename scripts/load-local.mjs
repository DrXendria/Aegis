import { build } from 'vite';

// Reuse the application's exact TypeScript modules without starting a server.
export async function loadLocal(entry) {
  const [bundle] = await build({
    configFile: false, logLevel: 'silent',
    build: { write: false, minify: false, lib: { entry, formats: ['es'] } }
  });
  const code = bundle.output.find(chunk => chunk.isEntry).code;
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}
