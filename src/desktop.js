'use strict'
const { app, BrowserWindow, dialog, ipcMain, shell, session } = require('electron')
const { join } = require('node:path')
const { pathToFileURL } = require('node:url')
const { existsSync, writeFileSync } = require('node:fs')
const { once } = require('node:events')
let win, server, origin, offline
const smoke = process.env.LILGREE_SMOKE
function report(text, code) {
  writeFileSync(smoke,text)
  app.exit(code)
}
async function openWindow() {
  win = new BrowserWindow({
    width:1310,height:850,minWidth:850,minHeight:620,title:'LilGree',
    backgroundColor:'#f8f9fc',autoHideMenuBar:true,
    webPreferences:{preload:join(__dirname,'bridge.js'),sandbox:true,contextIsolation:true,nodeIntegration:false},
  })
  win.webContents.setWindowOpenHandler(({url})=>{
    if (/^https:\/\//.test(url)) shell.openExternal(url)
    return {action:'deny'}
  })
  win.webContents.on('will-navigate',(e,url)=>{if(url!==origin+'/')e.preventDefault()})
  await win.loadURL(origin + '/')
  if(smoke) {
    for(let i=0;i<60;i++){
      const ok=await win.webContents.executeJavaScript("!!window.lilgree && document.querySelectorAll('.cardOpen').length >= 8 && !!document.querySelector('#settings')")
      if(ok) {
        const engine=join(process.resourcesPath,'runtime','offline',process.platform==='win32'?'llama-server.exe':'llama-server')
        require('node:child_process').execFileSync(engine,['--version'],{timeout:30000})
        return report('PASS',0)
      }
      await new Promise(r=>setTimeout(r,250))
    }
    report('Missing agent cards',1)
  }
}
async function launch(){
  const root=app.isPackaged ? join(process.resourcesPath,'local') : join(__dirname,'..','local')
  const home=process.platform==='win32' ? join(process.env.LOCALAPPDATA,'LilGree','data') : join(app.getPath('appData'),'LilGree')
  const legacy=join(app.getPath('appData'),'Lattice')
  process.env.LILGREE_HOME ||= process.platform==='darwin' && !existsSync(join(home,'state.json')) && existsSync(join(legacy,'state.json')) ? legacy : home
  process.env.LILGREE_MODELS_DIR=join(home,'models')
  process.env.LILGREE_OPEN='0'
  delete process.env.CODEX_PREVIEW_HOST
  process.env.PORT='0'
  const installer=require(join(root,'model-install.cjs'))
  const prior=join(process.resourcesPath,'..','runtime','offline','model.gguf')
  if(process.platform==='win32' && existsSync(prior) && !installer.path()) void installer.install(prior)
  offline=require(join(root,'offline.cjs'))
  ;({server}=await import(pathToFileURL(join(root,'server.js')).href))
  if(!server.listening)await once(server,'listening')
  origin='http://127.0.0.1:'+server.address().port
  session.defaultSession.setPermissionRequestHandler((_contents,_permission,done)=>done(false))
  ipcMain.handle('choose-model',async (event)=>{
    if(event.senderFrame.url!==origin+'/')throw Error('无权访问')
    const selection=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Qwen3-1.7B Q4_K_M',extensions:['gguf']}]})
    if(!selection.canceled) await installer.install(selection.filePaths[0])
  })
  await openWindow()
  app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)openWindow()})
}
if(!app.requestSingleInstanceLock())app.quit()
else {
  app.on('second-instance',()=>{if(win&&!win.isDestroyed()){win.show();win.focus()}})
  app.whenReady().then(launch).catch(err=>{
    if(smoke)return report(err.stack || err.message,1)
    dialog.showErrorBox('LilGree 启动失败',err.message)
    app.quit()
  })
}
app.on('before-quit',()=>{offline?.stop();server?.close()})
app.on('window-all-closed',()=>app.quit())
