import { join } from 'node:path'

if (!process.env.LOCALAPPDATA) throw Error('Windows LOCALAPPDATA is required.')
process.env.LILGREE_HOME ||= join(process.env.LOCALAPPDATA, 'LilGree', 'data')
process.env.LILGREE_OPEN = '1'
process.title = 'LilGree'
console.log('使用期间请保留此窗口。按 Ctrl+C 退出 LilGree。')
await import('./server.js')
