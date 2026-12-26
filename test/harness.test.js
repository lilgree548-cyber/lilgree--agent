'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { calculate, createTools, stripHtml } = require('../src/lib/tools');
const { runAgent } = require('../src/lib/harness');
const { createProvider, PRESETS, toOpenAI } = require('../src/lib/providers');

test('calculator: precedence, functions, rejects junk', () => {
  assert.strictEqual(calculate('(12+8)*3^2'), 180);
  assert.strictEqual(calculate('sqrt(144)+abs(-2)'), 14);
  assert.ok(Math.abs(calculate('pi*2') - Math.PI * 2) < 1e-9);
  assert.throws(() => calculate('1;process.exit()'));
  assert.throws(() => calculate('foo(1)'));
});

test('stripHtml removes tags/scripts', () => {
  assert.strictEqual(stripHtml('<p>hi<script>x()</script> <b>there</b></p>'), 'hi there');
});

test('file tools are workspace-scoped and writes need approval', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gree-'));
  let approved = false;
  const tools = createTools({ workspaceDir: dir, approve: async () => approved });
  const write = tools.find(t => t.name === 'file_write');
  await assert.rejects(() => write.run({ path: 'a.txt', content: 'x' }), /拒绝/);
  approved = true;
  await write.run({ path: 'sub/a.txt', content: 'hello' });
  assert.strictEqual(fs.readFileSync(path.join(dir, 'sub/a.txt'), 'utf8'), 'hello');
  await assert.rejects(() => write.run({ path: '../escape.txt', content: 'x' }), /超出工作区/);
  const read = tools.find(t => t.name === 'file_read');
  assert.strictEqual(await read.run({ path: 'sub/a.txt' }), 'hello');
});

test('harness loops tools until final answer (mock provider)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gree-'));
  const tools = createTools({ workspaceDir: dir, approve: async () => true });
  const provider = createProvider(PRESETS[0], {});
  const events = [];
  const res = await runAgent({ provider, tools,
    messages: [{ role: 'user', content: '计算 (12+8)*3' }],
    onEvent: e => events.push(e.type) });
  assert.match(res.content, /60/);
  assert.deepStrictEqual(events, ['tool_start', 'tool_end']);
  assert.strictEqual(res.usage.total_tokens, 42);
});

test('harness respects maxIterations', async () => {
  const looper = { async chat() { return { content: '', toolCalls: [{ id: 'x', name: 'calculator', args: { expression: '1+1' } }] }; } };
  const tools = createTools({ workspaceDir: os.tmpdir(), approve: async () => true });
  const res = await runAgent({ provider: looper, tools, maxIterations: 2, messages: [{ role: 'user', content: 'go' }] });
  assert.match(res.content, /工具调用上限/);
});

test('toOpenAI converts tool messages', () => {
  const out = toOpenAI([
    { role: 'assistant', content: '', toolCalls: [{ id: 'c1', name: 'calculator', args: { expression: '1+1' } }] },
    { role: 'tool', content: '2', toolCallId: 'c1', name: 'calculator' },
  ]);
  assert.strictEqual(out[0].tool_calls[0].function.name, 'calculator');
  assert.strictEqual(out[1].tool_call_id, 'c1');
});

test('presets cover required providers', () => {
  const ids = PRESETS.map(p => p.id);
  for (const id of ['demo', 'openai', 'deepseek', 'xai', 'moonshot', 'anthropic', 'gemini', 'groq', 'openrouter', 'ollama', 'custom'])
    assert.ok(ids.includes(id), id);
});

test('free providers are labelled with key links', () => {
  for (const id of ['gemini', 'groq', 'openrouter', 'ollama']) {
    const p = PRESETS.find(x => x.id === id);
    assert.ok(p && p.free && p.keyUrl && p.note, id);
  }
  assert.ok(PRESETS.find(p => p.id === 'groq').models.includes('openai/gpt-oss-120b'));
  assert.ok(PRESETS.find(p => p.id === 'openrouter').models.every(m => m.endsWith(':free') || m === 'openrouter/free'));
});
