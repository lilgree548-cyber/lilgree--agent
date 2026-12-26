import { cpSync, mkdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
const output=resolve('local/dist/desktop')
const server=join(output,'local')
mkdirSync(server,{recursive:true})
for(const f of ['web','accounts.js','server.js','models.js','plugins.js','roster.js','agent.js','offline.cjs','model-install.cjs','package.json','licenses','THIRD_PARTY_NOTICES.txt'])
  cpSync(join('local',f),join(server,f),{recursive:true})
cpSync('local/node_modules',join(server,'node_modules'),{recursive:true,filter:path=>{
  const p=path.replaceAll('\\','/')
  if(p.includes('/@tesseract.js-data/')&&p.endsWith('/4.0.0'))return false
  if(p.includes('/tesseract.js-core/tesseract-core-')&&!p.endsWith('/tesseract-core-lstm.wasm.js'))return false
  return !p.endsWith('/.bin') && !p.endsWith('.map') && !p.endsWith('.d.ts')
}})
const platform=process.argv[2]
const engine=join(output,'runtime','offline')
execFileSync(process.execPath,['local/packaging/prepare.mjs',platform,engine,process.env.WIN_ENGINE||''],{stdio:'inherit',env:{...process.env,LILGREE_LIGHT:'1'}})
if(existsSync(join(engine,'model.gguf')))throw Error('Desktop staging must not include weights')
