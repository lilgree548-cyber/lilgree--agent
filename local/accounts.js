import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const random = () => randomBytes(32).toString('hex')
export function accounts(root, secure) {
  const file = join(root, 'accounts.json')
  const members = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
  const sessions = new Map()
  const attempts = []
  const cookieName = secure ? '__Host-lilgree' : 'lilgree'
  const token = req => (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(cookieName + '='))?.split('=')[1]
  const ttl = 12 * 3600
  function current(req) {
    const id = token(req)
    const session = sessions.get(id)
    if (session && session.expiry > Date.now()) return session
    if (id) sessions.delete(id)
    return null
  }
  async function change(op, req, res, input) {
    let id = ''
    if (op !== 'logout') {
      const name = String(input.name || '').normalize('NFKC').trim()
      const secret = input.password
      if (!/^[\p{L}\p{N}_.-]{2,36}$/u.test(name) || typeof secret !== 'string' || secret.length < 10 || secret.length > 128)
        throw Error('账号为 2–36 位文字、数字、点、下划线或短横线，密码需 10–128 位')
      while (attempts.length && attempts[0] < Date.now()-60000) attempts.shift()
      if (attempts.length >= 12) throw Error('操作过于频繁，请稍后重试')
      attempts.push(Date.now())
      const find = () => members.find(u => u.name.toLowerCase() === name.toLowerCase())
      let user = find()
      const salt = user?.salt || random()
      const digest = await derive(secret, salt, 64, { N:32768, r:8, p:1, maxmem:64*1024*1024 })
      if (op === 'register') {
        if (find()) throw Error('这个账号已经存在')
        user = { id:randomUUID(), name, salt, hash:digest.toString('hex') }
        const tmp = file + '.' + randomUUID()
        writeFileSync(tmp, JSON.stringify([...members, user]), { mode:0o600, flag:'wx' })
        renameSync(tmp, file)
        members.push(user)
      } else if (!user || !timingSafeEqual(digest, Buffer.from(user.hash, 'hex'))) {
        throw Error('账号或密码错误')
      }
      id = random()
      sessions.set(id, { id:user.id, name:user.name, expiry:Date.now()+ttl*1000, plugins:new Map() })
    }
    sessions.delete(token(req))
    res.setHeader('Set-Cookie', cookieName + '=' + id + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + (id ? ttl : 0) + (secure ? '; Secure' : ''))
  }
  setInterval(() => {
    for (const [id,s] of sessions) if (s.expiry <= Date.now()) sessions.delete(id)
  }, 60000).unref()
  return { current, change }
}
