import { spawn } from 'node:child_process';
import { copyFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { build as viteBuild } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const require = createRequire(import.meta.url);

function emitDeclarations() {
  return new Promise((done, reject) => {
    const args = [require.resolve('vue-tsc/bin/vue-tsc.js'), '-p', 'tsconfig.build.json', '--emitDeclarationOnly'];
    const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit', shell: false });
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (code === 0) done();
      else reject(new Error(`타입 선언 생성 실패 (종료 코드 ${code}, 신호 ${signal ?? '없음'})`));
    });
  });
}

async function main() {
  const startedAt = performance.now();
  // 삭제 대상이 이 저장소의 dist 인지 확인한 뒤 정리한다.
  if (!dist.startsWith(root + sep)) throw new Error(`dist 경로가 저장소 밖입니다: ${dist}`);
  rmSync(dist, { recursive: true, force: true });

  // 번들(JS·CSS)과 선언(.d.ts)은 파일명이 겹치지 않으므로 병렬로 실행한다.
  // vite 가 dist 를 비우면 선언 파일이 지워지므로 emptyOutDir 는 끈다.
  const results = await Promise.allSettled([
    viteBuild({ root, build: { emptyOutDir: false } }),
    emitDeclarations(),
  ]);
  const errors = results.filter((result) => result.status === 'rejected').map((result) => result.reason);
  if (errors.length) throw new AggregateError(errors, errors.map((error) => error.message).join('\n'));
  // grid CSS 를 뺀 컴포넌트 전용 CSS. grid CSS 를 앱에서 직접 불러올 때 쓴다(grid 를 한 벌만 쓰기 위함)
  copyFileSync(resolve(root, 'src/styles/grid-vue.css'), resolve(dist, 'grid-vue.core.css'));
  console.log(`전체 빌드 완료: ${((performance.now() - startedAt) / 1000).toFixed(2)}초`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
