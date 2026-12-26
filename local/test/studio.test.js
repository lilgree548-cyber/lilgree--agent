import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { browse } from '../plugins.js'

test('login isolates pins, preferences, files, settings and rejected stale tabs', async t => {
  const home=mkdtempSync(join(tmpdir(),'lilgree-studio-'))
  const proc=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0',LILGREE_OPEN:'0',LILGREE_HOME:home}})
  t.after(()=>{proc.kill();rmSync(home,{recursive:true,force:true})})
  const url=(await once(proc.stdout,'data'))[0].toString().trim().split(' ').at(-1)
  let cookie=''
  const call=async (route,body,headers={})=>{
    const r=await fetch(url+'/api/'+route,{method:body?'POST':'GET',
      headers:{'X-LilGree':'1','Content-Type':'application/json',cookie,...headers},body:JSON.stringify(body)})
    const set=r.headers.get('set-cookie')
    if(set){assert.match(set,/HttpOnly; SameSite=Strict/);cookie=set.split(';')[0]}
    return {status:r.status,data:await r.json()}
  }
  const credentials={name:'orange',password:'testing-only-password'}
  assert.equal((await call('register',credentials)).status,200)
  const first=(await call('state')).data.user
  assert.equal(first.name,'orange')
  assert.equal((await call('pin',{id:'coach',pinned:true})).status,200)
  assert.equal((await call('upload',{agentId:'personal',name:'private.txt',content:'only me'})).status,200)
  assert.equal((await call('preferences',{theme:'dark',font:'large',mod:'',accent:'mint'})).status,200)
  const token=cookie
  await call('logout',{})
  assert.equal((await call('state',undefined,{cookie:token})).data.user,null)
  assert.equal((await call('register',{...credentials,name:'green'})).status,200)
  assert.equal((await call('file',{agentId:'personal',name:'private.txt'})).status,400)
  assert.equal((await call('pin',{id:'coach',pinned:false},{'X-Workspace':first.id})).status,409)
  assert.ok(!(await call('state')).data.agents.find(a=>a.id==='coach').pinned)
  assert.equal((await call('login',{...credentials,password:'different-password'})).status,400)
  assert.equal((await call('login',credentials)).status,200)
  const state=(await call('state')).data
  assert.ok(state.agents.find(a=>a.id==='coach').pinned)
  assert.equal(state.preferences.theme,'dark')
  assert.equal((await call('file',{agentId:'personal',name:'private.txt'})).data.content,'only me')
  assert.ok(!readFileSync(join(home,'accounts.json'),'utf8').includes(credentials.password))
})
test('plugin lookups are confined to supported APIs, with no token in imported text', async()=>{
  const fixtures={
    github:['api.github.com',{items:[{full_name:'test/repo'}]}],
    notion:['api.notion.com',{results:[{title:[{plain_text:'sample'}]}]}],
    slack:['slack.com',{ok:true,messages:{matches:[{channel:{name:'general'},username:'team',text:'sample'}]}}],
    drive:['www.googleapis.com',{files:[{name:'sample.txt'}]}],
  }
  for(const [provider,[host,data]] of Object.entries(fixtures)) {
    const result=await browse(provider,'sample-token','a & query',async (url,opts)=>{
      assert.equal(new URL(url).hostname,host)
      assert.equal(opts.redirect,'error')
      assert.equal(opts.headers.Authorization,'Bearer sample-token')
      return Response.json(data)
    })
    assert.equal(result.length,1)
    assert.ok(!JSON.stringify(result).includes('sample-token'))
  }
  await assert.rejects(browse('other','sample-token','x'))
  await assert.rejects(browse('drive','','x'))
})
