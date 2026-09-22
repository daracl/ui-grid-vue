// ui-grid 를 빌드하고 npm pack(files: dist, style) 결과를 ui-grid-vue 의 node_modules 에 복사 설치한다.
// file:../ui-grid (심볼릭 링크) 대신 배포본과 동일한 내용(dist, style)만 반영하기 위한 스크립트.
//
// 사용: npm run sync:grid                    (빌드 + pack + 설치)
//       npm run sync:grid -- --skip-build    (이미 빌드된 dist 를 그대로 pack + 설치)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const gridDir = resolve(root, '../ui-grid');
const packDir = join(root, '.grid-pack');
const skipBuild = process.argv.includes('--skip-build');

// 실패해도 임시 pack 폴더는 정리한다.
process.on('exit', () => rmSync(packDir, { recursive: true, force: true }));

function run(cmd, cwd) {
  console.log(`\n> [${cwd === gridDir ? 'ui-grid' : 'ui-grid-vue'}] ${cmd}`);
  const r = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true });
  if (r.status !== 0) {
    console.error(`\n실패: ${cmd}`);
    process.exit(r.status ?? 1);
  }
}

if (!existsSync(join(gridDir, 'package.json'))) {
  console.error(`ui-grid 를 찾을 수 없습니다: ${gridDir}`);
  process.exit(1);
}

if (!skipBuild) run('npm run build', gridDir);

rmSync(packDir, { recursive: true, force: true });
mkdirSync(packDir, { recursive: true });
run(`npm pack --pack-destination "${packDir}"`, gridDir);

const tgz = readdirSync(packDir).find((f) => f.endsWith('.tgz'));
if (!tgz) {
  console.error('npm pack 결과(.tgz)를 찾을 수 없습니다.');
  process.exit(1);
}

// 복사 설치하면 ui-grid 의 node_modules 를 더 이상 공유하지 않으므로, peerDependencies 도 함께 설치한다.
// 버전은 ui-grid 가 개발/빌드에 실제로 사용하는 devDependencies 값을 우선한다.
const gridPkg = JSON.parse(readFileSync(join(gridDir, 'package.json'), 'utf8'));
const peers = Object.entries(gridPkg.peerDependencies ?? {}).map(([name, range]) => `"${name}@${gridPkg.devDependencies?.[name] ?? range}"`);

// --legacy-peer-deps: peer 범위 충돌 우회.
// --no-save: package.json 의 의존성(file:../ui-grid)은 그대로 두고 node_modules 만 갱신한다.
run(`npm install --no-save --legacy-peer-deps --no-audit --no-fund "${join(packDir, tgz)}" ${peers.join(' ')}`, root);
console.log('\n@daracl/grid 의 dist/style 이 node_modules 에 반영되었습니다.');
