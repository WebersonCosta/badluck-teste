// A mesa compartilhada rodando neste computador, no simulador do Cloudflare: testa o servidor sem publicar.
//   node tools/mesa-local.mjs      → http://localhost:8787
// Com ela ligada, dentro de server/:  MESA_URL=http://localhost:8787 npm run test:mesa
// Para testar a sala que se apaga sozinha:  node tools/mesa-local.mjs --var IDLE_SECONDS:3
//
// O simulador (workerd) precisa de um Visual C++ mais novo que o deste Windows, que é de 2017: sem ele, quebra
// ao abrir. Basta que os três arquivos da versão nova estejam na mesma pasta que ele, e o Firefox e o Edge os
// trazem. Este script monta essa pasta, no lugar dos arquivos temporários, sem instalar nada.
import { spawn, execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WRANGLER = 'wrangler@4.151.3';   // a mesma versão do server/package.json
const PARTS = ['msvcp140.dll', 'vcruntime140.dll', 'vcruntime140_1.dll'];
const server = fileURLToPath(new URL('../server/', import.meta.url)), box = join(tmpdir(), 'mesa-de-arkham');
const folders = path => (existsSync(path) ? readdirSync(path).map(name => join(path, name)) : []);
const env = { ...process.env };

if (process.platform === 'win32') {
  execSync(`npx --yes ${WRANGLER} --version`, { stdio: 'ignore' });   // baixa o simulador, se ainda não veio
  const cache = execSync('npm config get cache').toString().trim();
  const workerd = folders(join(cache, '_npx')).map(dir => join(dir, 'node_modules/@cloudflare/workerd-windows-64/bin/workerd.exe')).find(existsSync);
  const edge = folders('C:/Program Files (x86)/Microsoft/Edge/Application').reverse();
  const from = ['C:/Program Files/Mozilla Firefox', ...edge].find(dir => PARTS.every(name => existsSync(join(dir, name))));
  if (workerd && from) {
    mkdirSync(box, { recursive: true });
    for (const file of [workerd, ...PARTS.map(name => join(from, name))]) {
      const copy = join(box, file.split(/[\\/]/).pop());
      try { copyFileSync(file, copy); } catch (e) { if (!existsSync(copy)) throw e; }   // em uso por outro simulador ligado: serve o que está lá
    }
    env.MINIFLARE_WORKERD_PATH = join(box, 'workerd.exe');
  }
}

// o que as salas guardam fica nos temporários, fora do projeto
const args = ['--yes', WRANGLER, 'dev', '--env', 'teste', '--port', '8787', '--persist-to', join(box, 'salas'), ...process.argv.slice(2)];
spawn('npx', args, { cwd: server, env, stdio: ['ignore', 'inherit', 'inherit'], shell: process.platform === 'win32' })
  .on('exit', code => process.exit(code ?? 0));
