const { createHash, randomUUID } = require('node:crypto')
const { mkdirSync, existsSync, createWriteStream, createReadStream, renameSync, unlinkSync, writeFileSync, readFileSync, statSync } = require('node:fs')
const { join } = require('node:path')
const { pipeline } = require('node:stream/promises')
const root = process.env.LILGREE_MODELS_DIR
const size = 1107409472
const expected = 'b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897'
const dest = root && join(root, 'Qwen3-1.7B-Q4_K_M.gguf')
const pointer = root && join(root, 'model-path.txt')
const url = 'https://huggingface.co/unsloth/Qwen3-1.7B-GGUF/resolve/d7f544eead698dbd1f15126ef60b45a1e1933222/Qwen3-1.7B-Q4_K_M.gguf'
let progress = null, failure = '', pending
function path() {
  if (!root) return
  if (existsSync(dest)) return dest
  if (existsSync(pointer)) return readFileSync(pointer,'utf8')
}
async function install(file) {
  if (!root || pending) throw Error('当前无法安装模型')
  mkdirSync(root, {recursive:true,mode:0o700})
  const tmp = join(root,randomUUID()+'.part')
  const controller = pending = new AbortController()
  failure = ''
  progress = 0
  try {
    if (file && statSync(file).size !== size) throw Error('请选择 Qwen3-1.7B-Q4_K_M.gguf 原文件')
    const sha = createHash('sha256')
    let received = 0
    const source = file ? createReadStream(file) : await fetch(url,{signal:controller.signal}).then(r=>{
      if (!r.ok) throw Error('模型下载失败 HTTP ' + r.status)
      return r.body
    })
    async function* validate() {
      for await (const chunk of source) {
        received += chunk.length
        if (received > size) throw Error('模型大小不匹配')
        sha.update(chunk)
        progress = Math.floor(received*99/size)
        yield chunk
      }
    }
    if (file) {
      for await (const chunk of validate()) controller.signal.throwIfAborted()
    } else await pipeline(validate(),createWriteStream(tmp,{flags:'wx',mode:0o600}),{signal:controller.signal})
    if (received !== size || sha.digest('hex') !== expected) throw Error('模型校验失败，请重试')
    if (file) writeFileSync(pointer,file,{mode:0o600})
    else renameSync(tmp,dest)
    progress=100
  } catch(e) {
    failure = controller.signal.aborted ? '已取消下载' : e.message
    progress=null
    if (existsSync(tmp)) unlinkSync(tmp)
  } finally { pending=null }
}
module.exports={ path, install, cancel:()=>pending?.abort(), status:()=>({progress,failure,enabled:!!root}) }
