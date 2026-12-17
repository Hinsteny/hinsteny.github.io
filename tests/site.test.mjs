import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function read(file) {
  return readFileSync(resolve(root, file), 'utf8');
}

const pages = ['index.html', 'blog/index.html', 'blog/first-post.html', 'about/index.html'];

test('首页展示个人主页信息并提供博客列表与关于页导航', () => {
  const html = read('index.html');
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /<h1[^>]*>[^<]+<\/h1>/);
  assert.match(html, /href="\.\/blog\/"/);
  assert.match(html, /href="\.\/about\/"/);
});

test('博客列表页列出首篇文章并链接到文章页', () => {
  const html = read('blog/index.html');
  assert.match(html, /<h1[^>]*>[^<]*博客[^<]*<\/h1>/);
  assert.match(html, /搭建纯静态个人主页：第一篇博客/);
  assert.match(html, /href="\.\/first-post\.html"/);
});

test('文章页展示首篇文章内容并可返回博客列表和首页', () => {
  const html = read('blog/first-post.html');
  assert.match(html, /<h1[^>]*>搭建纯静态个人主页：第一篇博客<\/h1>/);
  assert.match(html, /<article[\s>]/);
  assert.match(html, /href="\.\/"/);
  assert.match(html, /href="\.\.\/"/);
});

test('关于页展示个人介绍并可返回首页', () => {
  const html = read('about/index.html');
  assert.match(html, /<h1[^>]*>[^<]*关于[^<]*<\/h1>/);
  assert.match(html, /href="\.\.\/"/);
});

test('所有页面都引用共享样式与脚本，且站内本地链接与资源均存在', () => {
  for (const page of pages) {
    const html = read(page);
    const pageDir = dirname(resolve(root, page));
    const refs = [...html.matchAll(/(?:href|src)="(?!https?:|mailto:|#)([^"]+)"/g)].map((m) => m[1]);
    assert.ok(refs.some((ref) => ref.replace(/^\.\//, '') === 'styles.css' || ref === '../styles.css'), `${page} 未引用 styles.css`);
    assert.ok(refs.some((ref) => ref.replace(/^\.\//, '') === 'main.js' || ref === '../main.js'), `${page} 未引用 main.js`);
    for (const ref of refs) {
      let target = resolve(pageDir, ref);
      if (ref.endsWith('/') || !existsSync(target)) {
        target = resolve(target, 'index.html');
      }
      assert.ok(existsSync(target), `${page} 引用缺失: ${ref}`);
    }
  }
});

test('发布工作流 staging 包含全部页面与共享静态资源', () => {
  const workflow = read('.github/workflows/pages.yml');
  for (const item of ['index.html', 'styles.css', 'main.js', 'blog', 'about']) {
    assert.match(workflow, new RegExp(`\\b${item.replace('.', '\\.')}\\b`), `pages.yml 未包含 ${item}`);
  }
});

test('静态检查脚本覆盖全部页面并通过', async () => {
  const { spawnSync } = await import('node:child_process');
  const result = spawnSync(process.execPath, ['scripts/check.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
