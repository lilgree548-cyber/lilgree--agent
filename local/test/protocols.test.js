import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { run, read, create } from '../agent.js'
import { connection, discover } from '../models.js'

const seen = []
const dir = mkdtempSync(join(tmpdir(), 'lilgree-'))
const server = createServer(async (req, res) => {
  let body = ''
  for await (const b of req) body += b
  const m = JSON.parse(body || '{}')
  seen.push({ url: req.url, headers: req.headers, m })
  if (req.method === 'GET') return res.end(JSON.stringify({ data: [{ id: 'mock' }] }))
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  function event(data, named = false) {
    res.write((named ? 'event: ' + data.type + '\n' : '') + 'data: ' + JSON.stringify(data) + '\n\n')
  }
  const usage = { input_tokens: 3, output_tokens: 2 }
  if (req.url.endsWith('/chat/completions')) {
    const chunk = (delta, reason = null) =>
      event({
        id: 'c',
        created: 1,
        model: 'mock',
        object: 'chat.completion.chunk',
        choices: [{ index: 0, delta, finish_reason: reason }],
      })
    if (m.tools?.length && m.messages.at(-1).role === 'user') {
      const write = JSON.stringify(m.messages.at(-1).content).includes('write')
      const fn = write
        ? { name: 'create_file', arguments: '{"name":"new.md","content":"book"}' }
        : { name: 'list_files', arguments: '{}' }
      chunk({ role: 'assistant', tool_calls: [{ type: 'function', index: 0, id: 'call_x', function: fn }] })
      chunk({}, 'tool_calls')
    } else {
      chunk({ role: 'assistant', content: 'hello' })
      chunk({}, 'stop')
    }
    res.write('data: [DONE]\n\n')
  } else if (req.url.split('?')[0].endsWith('/messages')) {
    event(
      {
        type: 'message_start',
        message: { id: 'msg1', type: 'message', role: 'assistant', model: 'mock', content: [], usage },
      },
      true,
    )
    event({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, true)
    event({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'hello' } }, true)
    event({ type: 'content_block_stop', index: 0 }, true)
    event({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage }, true)
    event({ type: 'message_stop' }, true)
  } else if (req.url.endsWith('/responses')) {
    const item = { id: 'msg_1', type: 'message', role: 'assistant', content: [], status: 'in_progress' }
    const part = { type: 'output_text', text: '', annotations: [] }
    event({ type: 'response.created', response: { id: 'resp_1', model: 'mock' } })
    event({ type: 'response.output_item.added', output_index: 0, item })
    event({ type: 'response.content_part.added', output_index: 0, content_index: 0, part })
    event({ type: 'response.output_text.delta', output_index: 0, content_index: 0, delta: 'hello' })
    part.text = 'hello'
    item.content = [part]
    item.status = 'completed'
    event({ type: 'response.output_item.done', output_index: 0, item })
    event({
      type: 'response.completed',
      response: { id: 'resp_1', status: 'completed', model: 'mock', usage, output: [item] },
    })
  } else if (req.url.includes('streamGenerateContent')) {
    event({
      candidates: [
        { content: { role: 'model', parts: [{ text: 'hello' }] }, finishReason: 'STOP', index: 0 },
      ],
    })
  }
  res.end()
})
let base
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = 'http://127.0.0.1:' + server.address().port
})
after(() => {
  server.close()
  rmSync(dir, { recursive: true, force: true })
})
function channel(protocol) {
  return connection({
    id: protocol,
    protocol,
    baseUrl: base + ({ anthropic: '', gemini: '/v1beta' }[protocol] ?? '/v1'),
    name: 'Test',
    key: 'test-key',
    models: ['mock'],
  })
}
for (const protocol of ['chat', 'responses', 'anthropic', 'gemini'])
  test(protocol + ' streams against local HTTP endpoint', async () => {
    let text = ''
    const result = await run({
      channel: channel(protocol),
      modelId: 'mock',
      prompt: 'hi',
      emit: (e) => {
        if (e.type === 'delta') text += e.text
      },
    })
    const { headers, url } = seen.at(-1)
    assert.equal(text, 'hello')
    assert.equal(result.answer, 'hello')
    assert.ok(
      [headers['x-api-key'], headers['x-goog-api-key'], headers.authorization].some((x) =>
        x?.endsWith('test-key'),
      ),
      url,
    )
  })
test('user and assistant history crosses providers into a real second request after a tool call', async () => {
  const previous = await run({ channel: channel('anthropic'), modelId: 'mock', prompt: 'last' })
  create(dir, 'test.md', 'hello')
  const result = await run({
    channel: channel('chat'),
    modelId: 'mock',
    dir,
    mode: 'read',
    prompt: 'list',
    history: [{ model: 'anthropic/mock', time: 0, prompt: 'last', answer: previous.answer }],
  })
  assert.equal(result.turns, 2)
  const m = seen.at(-1).m.messages
  assert.match(JSON.stringify(m), /last/)
  assert.match(JSON.stringify(m), /hello/)
  assert.equal(m.at(-1).role, 'tool')
  assert.match(m.at(-1).content, /test.md/)
})
test('file write requires approval and cannot replace an existing file', async () => {
  for (const ok of [false, true]) {
    let checked = false
    await run({
      channel: channel('chat'),
      modelId: 'mock',
      dir,
      mode: 'agent',
      prompt: 'write',
      approve: async (args) => {
        checked = args.name === 'new.md'
        return ok
      },
    })
    assert.ok(checked)
    if (!ok) assert.throws(() => read(dir, 'new.md'))
  }
  assert.equal(read(dir, 'new.md'), 'book')
  assert.throws(() => create(dir, 'new.md', 'no'))
})
test('model list, credential isolation and file boundaries', async () => {
  const c = channel('chat')
  assert.deepEqual(await discover(c), ['mock'])
  assert.throws(() => connection({ ...c, baseUrl: 'https://example.org', key: '' }, c))
  assert.throws(() => read(dir, '../secret.md'))
  symlinkSync(join(dir, 'test.md'), join(dir, 'link.md'))
  assert.throws(() => read(dir, 'link.md'))
})
