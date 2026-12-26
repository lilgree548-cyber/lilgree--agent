'use strict'
// Shared by Electron and the local web app. Never use a user-provided endpoint for this provider.
const { spawn } = require('node:child_process')
const { randomBytes } = require('node:crypto')
const { existsSync, statSync } = require('node:fs')
const { createServer } = require('node:net')
const { join } = require('node:path')
const { setTimeout: delay } = require('node:timers/promises')
const model = 'Qwen3-1.7B'
const folder = join(process.versions.electron && !process.defaultApp ? process.resourcesPath : __dirname,
  'runtime', 'offline')
const binary = join(folder, process.platform === 'win32' ? 'llama-server.exe' : 'llama-server')
const installer = require('./model-install.cjs')
const weights = () => existsSync(join(folder, 'model.gguf')) ? join(folder, 'model.gguf') : installer.path()
const available = () => !!(existsSync(binary) && weights()) && statSync(weights(), { throwIfNoEntry: false })?.size === 1107409472

function freePort() {
  return new Promise((resolve, reject) => {
    const socket = createServer()
    socket.once('error', reject)
    socket.listen(0, '127.0.0.1', () => {
      const port = socket.address().port
      socket.close(() => resolve(port))
    })
  })
}

let child, starting
function stop() {
  child?.kill()
  child = starting = undefined
}

async function launch() {
  if (!available()) throw Error('缺少完整的离线模型，请重新解压 LilGree 离线完整版。源码用户请运行 npm start。')
  const port = await freePort()
  const baseUrl = 'http://127.0.0.1:' + port + '/v1'
  const key = randomBytes(32).toString('hex')
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    /^(PATH|HOME|USERPROFILE|LOCALAPPDATA|SYSTEMROOT|WINDIR|TEMP|TMP|TMPDIR|LANG|LC_ALL|APPDATA|PROGRAMDATA)$/i.test(k)))

  const worker = child = spawn(binary, [
    '--model', weights(), '--alias', model, '--host', '127.0.0.1', '--port', String(port),
    '--offline', '--no-webui', '--no-slots', '--no-warmup', '--jinja', '--reasoning', 'off',
    '--ctx-size', '16384', '--parallel', '1', '--sleep-idle-seconds', '120', '--log-disable',
  ], { cwd: folder, windowsHide: true, stdio: 'ignore', env: { ...env, LLAMA_API_KEY: key } })
  let failure
  worker.once('error', e => { failure = e.code })
  worker.once('exit', code => {
    failure = String(code)
    if (worker === child) child = starting = undefined
  })
  try {
    const deadline = Date.now() + 120000
    while (Date.now() < deadline) {
      if (failure || child !== worker) throw Error('本机模型启动失败，请检查系统兼容性和剩余内存。错误码 ' + (failure || 'STOP'))
      try {
        const r = await fetch(baseUrl + '/models', {
          headers: { authorization: 'Bearer ' + key }, redirect: 'error', signal: AbortSignal.timeout(1500),
        })
        if (r.ok && (await r.json()).data?.some(m => m.id === model)) return { baseUrl, key, model }
        await r.body?.cancel()
      } catch {}
      await delay(200)
    }
    throw Error('本机模型加载超时，请释放内存后重试。')
  } catch (e) {
    if (worker === child) stop()
    throw e
  }
}

async function connect(signal) {
  signal?.throwIfAborted()
  const pending = starting ??= launch()
  const cancel = () => rejectAbort(signal.reason)
  let rejectAbort
  const abort = new Promise((_, reject) => { rejectAbort = reject })
  signal?.addEventListener('abort', cancel, { once: true })
  try {
    return await Promise.race([pending, abort])
  } catch (e) {
    if (!signal?.aborted && starting === pending) starting = undefined
    throw e
  } finally {
    signal?.removeEventListener('abort', cancel)
  }
}
process.once('exit', stop)
module.exports = { available, model, connect, stop }
