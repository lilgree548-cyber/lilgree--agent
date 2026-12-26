import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialize, configure, syncModels } from '../roster.js'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const legacy = () => ({
  channels: [],
  sessions: [{ id: 'old', title: 'old session', entries: [] }],
  profile: { prompt: 'old prompt', memory: 'old memory' },
})
test('legacy migration is idempotent, group removal and model rename keep profile data', () => {
  const db = legacy()
  assert.equal(initialize(db), true)
  assert.equal(initialize(db), false)
  const agent = db.agents[0]
  assert.equal(agent.memory, 'old memory')
  assert.equal(agent.prompt, 'old prompt')
  assert.equal(db.sessions[0].agentId, agent.id)
  assert.ok(db.agents.slice(1).every((a) => !a.memory))
  const busy = new Map()
  configure(db, 'remove-group', { id: 'daily' }, busy)
  assert.equal(agent.groupId, '')
  assert.equal(agent.memory, 'old memory')
  assert.throws(() => configure(db, 'move', { id: agent.id, groupId: 'invalid' }, busy))
  assert.throws(() => configure(db, 'agent', { ...agent, model: 'missing/model' }, busy))
  agent.model = 'provider/test'
  syncModels(db, { name: 'provider' }, { name: 'new', models: ['test'] })
  assert.equal(agent.model, 'new/test')
  assert.throws(() =>
    configure(db, 'archive', { id: agent.id, archived: true }, new Map([['run', agent.id]])),
  )
})
test('scoped endpoints refuse cross-agent access and persist after restart', async (t) => {
  const home = mkdtempSync(join(tmpdir(), 'lilgree-'))
  mkdirSync(join(home, 'files'))
  writeFileSync(join(home, 'files', 'old.txt'), 'old file')
  writeFileSync(join(home, 'state.json'), JSON.stringify(legacy()))
  let proc
  async function start() {
    proc = spawn(process.execPath, ['server.js'], {
      env: { ...process.env, LILGREE_HOME: home, PORT: '0', LILGREE_OPEN: '0' },
    })
    const base = (await once(proc.stdout, 'data'))[0].toString().trim().split(' ').at(-1)
    return async (route, body) =>
      fetch(base + '/api/' + route, {
        method: body ? 'POST' : 'GET',
        headers: { 'X-LilGree': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
  }
  t.after(() => {
    proc?.kill()
    rmSync(home, { recursive: true, force: true })
  })
  let api = await start()
  const other = { agentId: 'planner', id: 'old' }
  for (const op of ['session', 'delete', 'rename', 'chat'])
    assert.equal((await api(op, { ...other, demo: true, prompt: 'demo', title: 'wrong' })).status, 400)
  assert.equal((await api('file', { agentId: 'planner', name: 'old.txt' })).status, 400)
  assert.equal(
    (await api('upload', { agentId: 'planner', name: 'old.txt', content: 'planner file' })).status,
    200,
  )
  const moved = await api('move', { id: 'planner', groupId: 'studio' })
  assert.equal(moved.status, 200)
  proc.kill()
  await once(proc, 'exit')
  api = await start()
  const state = await (await api('state')).json()
  assert.equal(state.agents.find((a) => a.id === 'planner').groupId, 'studio')
  assert.equal(state.sessions[0].title, 'old session')
  for (const [agentId, text] of [
    ['personal', 'old file'],
    ['planner', 'planner file'],
  ])
    assert.equal((await (await api('file', { agentId, name: 'old.txt' })).json()).content, text)
  assert.equal(JSON.parse(readFileSync(join(home, 'state.json'))).version, 3)
})
test('rename only the original default agent, once, without changing its data', () => {
  for (const [name, expected] of [
    ['个人助理', 'LilGree'],
    ['我的助手', '我的助手'],
  ]) {
    const db = { version: 2, agents: [{ id: 'personal', name, memory: 'keep' }] }
    initialize(db)
    assert.deepEqual(db.agents, [{ id: 'personal', name: expected, memory: 'keep' }])
    db.agents[0].name = '个人助理'
    assert.equal(initialize(db), false)
    assert.equal(db.agents[0].name, '个人助理')
  }
})
