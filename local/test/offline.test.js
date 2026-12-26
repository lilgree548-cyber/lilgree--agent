import assert from 'node:assert/strict'
import test from 'node:test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import offline from '../offline.cjs'

test('a fresh agent answers with the bundled model and persists no credentials', {
  skip: !offline.available(), timeout: 170000,
}, async (t) => {
  const home = mkdtempSync(join(tmpdir(), 'lilgree-offline-'))
  const proc = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: '0', LILGREE_HOME: home, LILGREE_OPEN: '0' },
  })
  t.after(() => {
    proc.kill()
    rmSync(home, { recursive: true, force: true })
  })
  const url = (await once(proc.stdout, 'data'))[0].toString().trim().split(' ').at(-1)
  const api = (op, body) => fetch(url + '/api/' + op, {
    method: body ? 'POST' : 'GET', headers: { 'X-LilGree':'1', 'Content-Type':'application/json' },
    body: JSON.stringify(body),
  })
  const { channels } = await (await api('state')).json()
  assert.equal(channels.length, 1)
  assert.equal(channels[0].id, 'builtin')
  assert.equal(channels[0].hasKey, false)
  for (const op of ['drop', 'save']) assert.equal((await api(op, {id:'builtin'})).status, 400)
  const r = await api('chat', { agentId:'personal', prompt:'请阅读“法国的首都是巴黎。”并提取其中的城市名，只写城市名。' })
  const events = (await r.text()).trim().split('\n').map(s => JSON.parse(s))
  assert.equal(events.at(-1).type, 'done', JSON.stringify(events).slice(-400))
  const entry = events.at(-1).session.entries.at(-1)
  assert.equal(entry.demo, false)
  assert.equal(entry.model, '本机免费/Qwen3-1.7B')
  assert.match(entry.answer, /巴黎/)
  assert.deepEqual(JSON.parse(readFileSync(join(home,'state.json'))).channels, [])
})
