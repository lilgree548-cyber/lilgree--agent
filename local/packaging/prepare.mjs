// For source users and CI only. Release packages contain all runtime files.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, statSync, copyFileSync, linkSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = process.argv[2] || process.platform + '-' + process.arch
const engines = {
  'linux-x64': ['ubuntu-x64.tar.gz', '0aeb71e7a2227da4e52ce64b9af50a5eb7d232730f846cd3d586392cbd50e0ff'],
  'darwin-arm64': ['macos-arm64.tar.gz', '51e7cdb802fd2cf885bee0ef85ae0af97c4d39527b25d0cc19825ac86fbfd852'],
  'win32-x64': ['win-cpu-x64.zip', 'ca89c205048e38ec40f2408b8b9d1b5092db20c12e1ad4c71596c2c6f96a5c78'],
}
if (!Object.hasOwn(engines, target)) {
  console.warn('当前平台不支持内置模型，可自行连接 API 或 Ollama。')
  process.exit(process.argv[2] ? 1 : 0)
}
const cache = join(root, 'dist', 'downloads')
const out = resolve(process.argv[3] || join(root, 'runtime', 'offline'))
const win = target === 'win32-x64'
const executable = win ? 'llama-server.exe' : 'llama-server'
const model = join(out, 'model.gguf')
if (existsSync(join(out, executable)) && statSync(model, {throwIfNoEntry:false})?.size === 1107409472) process.exit(0)
mkdirSync(cache, { recursive: true })
mkdirSync(out, { recursive: true })

async function checked(name, url, sha) {
  const file = join(cache, name)
  async function valid(path) {
    const hash = createHash('sha256')
    for await (const chunk of createReadStream(path)) hash.update(chunk)
    return hash.digest('hex') === sha
  }
  if (existsSync(file) && await valid(file)) return file
  console.log('下载并校验', name)
  const part = file + '.part'
  execFileSync(process.platform === 'win32' ? 'curl.exe' : 'curl',
    ['-q','-fL','--proto','=https','--retry','3','-o',part,url], {stdio: 'inherit'})
  if (!await valid(part)) throw Error('SHA-256 校验失败 ' + name)
  renameSync(part, file)
  return file
}
const weights = process.env.LILGREE_LIGHT ? null : await checked('Qwen3-1.7B-Q4_K_M.gguf',
  'https://huggingface.co/unsloth/Qwen3-1.7B-GGUF/resolve/d7f544eead698dbd1f15126ef60b45a1e1933222/Qwen3-1.7B-Q4_K_M.gguf',
  'b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897')
if (win && process.argv[4]) {
  copyFileSync(process.argv[4], join(out, executable))
} else {
  const [suffix, digest] = engines[target]
  const name = 'llama-b13718-bin-' + suffix
  const archive = await checked(name, 'https://github.com/ggml-org/llama.cpp/releases/download/b13718/' + name, digest)
  const tmp = mkdtempSync(join(cache, 'engine-'))
  if (win && process.platform !== 'win32') execFileSync('unzip', ['-q',archive,'-d',tmp])
  else execFileSync('tar', ['-xf', archive, '-C', tmp, ...(win ? [] : ['--strip-components=1'])])
  for (const f of readdirSync(tmp)) {
    if (f === executable || /^(LICENSE|.*\.dll$|.*\.dylib$|.*\.so(\.|$))/.test(f))
      renameSync(join(tmp, f), join(out, f))
  }
}
if (!existsSync(join(out, executable))) throw Error('找不到推理引擎')
if (weights) { try { linkSync(weights, model) } catch { copyFileSync(weights, model) } }
console.log('本机模型已就绪', target)
