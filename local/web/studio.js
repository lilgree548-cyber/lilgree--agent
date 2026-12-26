const descriptions={
  home:'回到工作台，查看所有分组',groupTop:'创建新的用途分组',addGroup:'为智能体新建分组',
  createAgent:'自定义头像、模型、指令与长期记忆', desktop:'获取 macOS 或 Windows 桌面应用',
  grid:'按卡片排列智能体',listView:'使用紧凑的列表布局',account:'注册、登录或切换当前工作区',
  integrations:'连接 GitHub、Notion、Slack 和 Google Drive',settings:'设置主题、字体和发送快捷键',
  channels:'查看模型与连接方式',archive:'查看或恢复已归档的智能体',find:'搜索名称、简介、模型或分组',
  fresh:'新对话 · ⌘ / Ctrl + K',new:'保留当前聊天并开始新对话 · ⌘ / Ctrl + K',
  profile:'编辑当前智能体的头像、模型和指令',workspace:'浏览或导入当前智能体的文本文件',
  attach:'选择文本或图片，也可粘贴或拖入输入框',plug:'将插件返回的条目加入本次提问',
  question:'输入任务，Shift + Enter 换行',demo:'运行预设的时间工具演示',summarize:'让智能体读取工作区文件并整理摘要',
  plan:'插入计划模板，补充你的目标后发送',instructions:'只作用于这个智能体',memory:'每次请求都会包含这些长期偏好',
  faceUpload:'从电脑或手机选择图片，自动裁剪成正方形',model:'为本次对话选择模型',
}
export function help(){
  const tip=document.createElement('div')
  tip.id='explainer'
  tip.role='tooltip'
  tip.hidden=true
  let timer, target
  const hide=()=>{clearTimeout(timer);tip.hidden=true;target=null}
  const prepare=node=>{
    if(!node.hasAttribute('title'))return
    const text=node.getAttribute('title')
    node.removeAttribute('title')
    node.dataset.hint=text
    if(!node.textContent.trim())node.setAttribute('aria-label',text)
  }
  document.querySelectorAll('[title]').forEach(prepare)
  new MutationObserver(changes=>{
    for(const change of changes) {
      if(change.type==='attributes')prepare(change.target)
      for(const n of change.addedNodes) if(n.nodeType===1){
        prepare(n)
        n.querySelectorAll('[title]').forEach(prepare)
      }
    }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['title']})
  function begin(e) {
    if(e.pointerType==='touch')return
    const n=e.target.closest('button, a, input, select, textarea, summary, [data-tip]')
    if(!tip.hidden && n===target)return
    hide()
    if(!n)return
    target=n
    const text=n.dataset.tip||descriptions[n.id]||n.dataset.hint||n.getAttribute('aria-label')||
      n.labels?.[0]?.textContent||n.textContent.trim()
    if(!text || n.matches('input[type=password]'))return
    timer=setTimeout(()=>{
      if(!n.isConnected || !n.getClientRects().length)return
      const rect=n.getBoundingClientRect()
      const parent=n.closest('dialog')||document.body
      parent.append(tip)
      tip.textContent=text.slice(0,120)
      tip.hidden=false
      const x=e.clientX || rect.left+rect.width/2
      tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x-tip.offsetWidth/2))+'px'
      tip.style.top=Math.max(6,rect.bottom+tip.offsetHeight+14>innerHeight?rect.top-tip.offsetHeight-7:rect.bottom+7)+'px'
    },1000)
  }
  document.addEventListener('pointermove',begin)
  document.addEventListener('focusin',e=>{if(e.target.matches('button:focus-visible,a:focus-visible'))begin(e)})
  for(const event of ['pointerdown','pointerleave','keydown','focusout','scroll','wheel'])document.addEventListener(event,hide,event!=='pointerleave')
  window.addEventListener('blur',hide)
}
export async function jpeg(file,limit,crop=false){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024)throw Error('请选择 12 MB 内的 JPG、PNG 或 WebP')
  const bitmap=await createImageBitmap(file)
  const {width:w,height:h}=bitmap
  const width=crop?Math.min(w,h):w, height=crop?width:h, scale=Math.min(1,limit/Math.max(width,height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(width*scale))
  canvas.height=Math.max(1,Math.round(height*scale))
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,(w-width)/2,(h-height)/2,width,height,0,0,canvas.width,canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg',0.84)
}
const release='https://github.com/lilgree548-cyber/lilgree--agent/releases/'
const plugins={
  github:['GitHub','仓库','公开仓库可免登录搜索，私有仓库需只读令牌。','https://github.com/settings/personal-access-tokens'],
  notion:['Notion','页面','使用有读取权限的集成令牌，需事先将页面分享给该集成。','https://www.notion.so/my-integrations'],
  slack:['Slack','消息','使用具有 search:read 权限的用户令牌。','https://api.slack.com/apps'],
  drive:['Google Drive','文件','使用具有 drive.metadata.readonly 权限的 OAuth 访问令牌。','https://developers.google.com/drive/api/guides/api-specific-auth'],
}
export function studio({$,el,api,icon,action,panel,toast,option,feedback,update,channels,resize,get,bot,openBot}){
  let queue=[],busy=0,revision=0,who='',prefs={}
  function apply(){
    const root=document.documentElement
    root.dataset.theme=prefs.theme||'system'
    root.dataset.accent=prefs.accent||'blue'
    root.dataset.font=prefs.font||'regular'
    $('question').dataset.tip=(prefs.mod?'⌘ / Ctrl + Enter':'Enter')+' 发送，Shift + Enter 换行'
  }
  function sync(data){
    const id=data.user?.id||'guest'
    if(id!==who){
      who=id
      prefs={...data.preferences,...JSON.parse(localStorage.getItem('preferences:'+who)||'{}')}
      apply()
    }
    $('who').textContent=data.user?.name||'登录或注册'
    $('desktop').hidden=!!window.lilgree
    $('desktop').title='下载桌面版'
    $('location').dataset.tip=data.preview?'当前使用个人云端工作区':'当前工作区保存在本机'
  }
  action('settings',()=>{
    panel('偏好设置',`
      <div class="pref"><label for="theme">外观</label><select id="theme"><option value="system">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option></select></div>
      <div class="pref"><label for="accent">强调色</label><select id="accent"><option value="blue">海蓝</option><option value="mint">松绿</option><option value="purple">鸢尾紫</option><option value="graphite">石墨</option></select></div>
      <div class="pref"><label for="font">对话字号</label><select id="font"><option value="regular">标准</option><option value="large">较大</option><option value="small">紧凑</option></select></div>
      <div class="pref"><label for="mod">发送快捷键</label><select id="mod"><option value="">Enter</option><option value="yes">⌘ / Ctrl + Enter</option></select></div>
      <div class="row actions"><button id="resetPrefs">恢复默认</button><button class="primary" id="savePrefs">完成</button></div>`)
    function init(){
      for(const key of ['theme','font','accent','mod']){
        const field=$(key)
        field.value=prefs[key]||field.options[0].value
        field.onchange=()=>{prefs[key]=field.value;store()}
      }
    }
    const store=()=>{localStorage.setItem('preferences:'+who,JSON.stringify(prefs));apply()}
    init()
    action('resetPrefs',()=>{prefs={};store();init()})
    action('savePrefs',async()=>{
      await api('preferences',Object.fromEntries(['theme','accent','font','mod'].map(k=>[k,$(k).value])))
      $('panel').close()
    })
  })
  function login(create=false) {
    const env=get().preview?'当前云端环境':'这台电脑'
    if(get().user){
      panel('我的账号','<h3 id="identity"></h3><p class="note">该账号仅适用于'+env+'。退出后回到原工作区。</p><div class="row actions"><button id="logout" class="danger">退出登录</button></div>')
      $('identity').textContent=get().user.name
      action('logout',async()=>{await api('logout',{});location.reload()})
      return
    }
    const title=create?'注册':'登录'
    panel(title+' LilGree',`<p class="note">账号仅适用于${env}，每个账号均有独立工作区。退出登录即可回到访客记录。</p>
      <form id="auth"><label for="username">账号</label><input id="username" required maxlength="36" autocomplete="username" placeholder="2–36 位中文、字母或数字">
      <label for="password">密码</label><input id="password" required type="password" minlength="10" maxlength="128" autocomplete="${create?'new':'current'}-password" placeholder="至少 10 位，请使用独立密码">
      <div class="row actions"><button type="button" id="switchAuth">${create?'已有账号，去登录':'注册账号'}</button><button class="primary" id="signIn">${title}</button></div></form>`)
    action('switchAuth',()=>login(!create))
    $('auth').onsubmit=async e=>{
      e.preventDefault()
      $('signIn').disabled=true
      try{await api(create?'register':'login',{name:$('username').value,password:$('password').value});location.reload()}
      catch(e){feedback(e.message);$('signIn').disabled=false}
    }
  }
  action('account',()=>login())
  action('desktop',()=>{
    panel('下载 LilGree 桌面版',`<p class="note">轻量版可直接连接模型 API。离线使用时再下载 Qwen3 权重（约 1.1 GB），或选择已有模型文件。</p>
    <a class="download" href="${release}download/v0.4.0/LilGree-0.4.0-macOS-arm64.zip">${icon('download')}<div>macOS <small>Apple 芯片 · ZIP</small></div></a>
    <a class="download" href="${release}download/v0.4.0/LilGree-0.4.0-Windows-x64-Setup.exe">${icon('download')}<div>Windows <small>Windows 10 / 11 · x64</small></div></a>
    <p class="note">应用未经开发者证书签名或公证，系统可能提示安全确认。</p>
    <a href="${release}tag/v0.4.0" target="_blank" rel="noopener">版本说明与校验值 ↗</a>`)
  })
  function models(edit){
    if(get().preview){
      panel('模型连接','<h3>Qwen3-1.7B</h3><p>个人云端体验已就绪。进入任一智能体即可提问。</p><p class="note">桌面版支持 OpenAI、Claude、Gemini 等 API 和本机离线模型。</p><button class="primary" id="getApp">下载桌面版</button>')
      return action('getApp',()=>$('desktop').click())
    }
    panel('模型连接',`<h3>Qwen3-1.7B</h3><p class="note">首次安装需下载约 1.1 GB，完成后无需联网。也可选择 0.3 版 runtime/offline 目录中的 model.gguf。</p>
      <progress id="progress" max="100" value="0"></progress>
      <div class="row actions"><button id="choose">选择模型文件</button><button class="primary" id="install">下载免费模型</button></div>
      <div id="connections"></div><button id="addApi" class="outline">添加 API 连接</button>`)
    for(const c of get().channels)option('connections',c.name,c.models.join(', '),()=>edit(c))
    action('addApi',()=>edit())
    $('choose').hidden=!window.lilgree
    action('choose',async()=>{await window.lilgree.chooseModel();await poll()})
    let downloading=false,timeout
    action('install',async()=>{await api('install',{cancel:downloading});await poll()})
    async function poll(){
      clearTimeout(timeout)
      const s=await api('install-status')
      if(!$('panel').open||!$('install'))return
      if(s.progress===100){update(await api('state'));$('panel').close();toast('免费模型已就绪');return}
      downloading=s.progress!==null
      $('progress').hidden=!downloading
      $('progress').value=s.progress||0
      $('choose').disabled=downloading
      $('install').textContent=downloading?'取消 · '+s.progress+'%':'下载免费模型'
      feedback(s.failure||'')
      timeout=setTimeout(poll,1200)
    }
    return poll()
  }
  async function center(){
    const connected=await api('plugins')
    panel('插件中心','<p class="note">只读连接。选择结果后可将摘要和链接插入对话。令牌仅在本次登录期间保留。</p><div id="sources"></div>')
    for(const [id,[name,kind]] of Object.entries(plugins)) {
      const btn=option('sources',name,connected.includes(id)?'已连接':'搜索'+kind,()=>source(id,connected.includes(id)))
      btn.prepend(el('span','service '+id,name[0]))
    }
  }
  function source(id,connected){
    const [name,kind,note,link]=plugins[id]
    panel(name,`<p class="note">${note}</p>
      ${connected?'<button id="unlink" class="danger">断开连接</button>':'<label for="credential">访问令牌</label><input type="password" id="credential" autocomplete="off" placeholder="登录后可连接个人服务"><a target="_blank" rel="noopener" href="'+link+'">查看权限说明 ↗</a>'}
      <label for="term">搜索${kind}</label><div class="row"><input id="term" placeholder="输入关键词"><button id="lookup" class="primary">搜索</button></div>
      <div id="results"></div><button id="backPlugins">返回插件中心</button>`)
    if($('credential'))$('credential').disabled=!get().user
    if(connected)action('unlink',async()=>{await api('plugin',{provider:id,disconnect:true});await center()})
    action('backPlugins',center)
    $('term').onkeydown=e=>{if(e.key==='Enter')$('lookup').click()}
    action('lookup',async()=>{
      if(!get().user&&id!=='github')return login()
      const results=$('results')
      results.replaceChildren()
      feedback('正在查询…',true)
      const items=await api('plugin',{provider:id,query:$('term').value,token:$('credential')?.value||''})
      if(!results.isConnected)return
      if($('credential'))$('credential').value=''
      feedback(items.length?'选择条目以预览内容':'没有匹配结果',true)
      for(const item of items)option('results',item.title,'',()=>{
        panel(name,'<pre id="excerpt"></pre><div class="row actions"><button id="again">返回</button><button id="import" class="primary">插入对话</button></div>')
        $('excerpt').textContent=item.text
        action('again',center)
        action('import',async()=>{
          if(!bot()){
            const card=document.querySelector('.cardOpen')
            if(!card||document.querySelector('#archive.selected'))throw Error('请先打开一个智能体')
            await openBot(card.dataset.agent)
          }
          $('question').value+='\n'+item.text+'\n'
          $('panel').close();resize();$('question').focus()
        })
      })
    })
  }
  action('integrations',center)
  action('plug',center)
  function display(){
    const node=$('attachments')
    node.replaceChildren()
    node.hidden=!queue.length && !busy
    for(const f of queue){
      const btn=el('div','attachment')
      if(f.image){const img=el('img');img.src=f.image;btn.append(img)}
      const open=el('button','truncate',f.name)
      open.dataset.tip='预览附件与提取的文字'
      open.onclick=()=>{
        panel(f.name,'<div id="visual"></div><pre id="extracted"></pre>')
        if(f.image){const img=el('img');img.src=f.image;$('visual').append(img)}
        $('extracted').textContent=f.text||'未识别到文字。内置模型只支持读取图片文字。'
      }
      const remove=el('button','','×')
      remove.dataset.tip='移除 '+f.name
      remove.setAttribute('aria-label','移除 '+f.name)
      remove.onclick=()=>{queue=queue.filter(x=>x!==f);display()}
      btn.append(open,remove)
      node.append(btn)
    }
    if(busy)node.append(el('span','note','正在处理附件…'))
  }
  async function addFiles(files){
    const turn=revision
    if(busy)return toast('请等待当前附件处理完成')
    busy++
    display()
    try{
      for(const f of files){
        if(queue.length>=4)throw Error('一次最多 4 个附件')
        const item={name:f.name,text:''}
        if(f.type.startsWith('image/')){
          item.image=await jpeg(f,1280)
          const worker=await Tesseract.createWorker(['chi_sim','eng'],1,{
            workerPath:'/worker.min.js',workerBlobURL:false,corePath:'/core.wasm.js',langPath:location.origin,
          })
          try{item.text=(await worker.recognize(item.image)).data.text.trim().slice(0,8000)}
          finally{await worker.terminate()}
          if(!item.text)toast('未识别出文字。图片理解需要视觉模型。')
        }else{
          if(!/\.(txt|md|json|csv|log|ya?ml|ts|js|py|html|css)$/i.test(f.name)||f.size>100000)throw Error('支持 100 KB 内的文本、代码、CSV 和图片')
          item.text=await f.text()
          if(!item.text.trim())throw Error('文件没有可读取的文字')
        }
        if(turn!==revision)return
        queue.push(item)
      }
    }catch(e){toast(e.message)}finally{busy--;display()}
  }
  action('attach',()=>$('attachInput').click())
  $('attachInput').onchange=e=>{addFiles([...e.target.files]);e.target.value=''}
  $('question').onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();addFiles([...e.clipboardData.files])}}
  $('composer').ondragover=e=>e.preventDefault()
  $('composer').ondrop=e=>{e.preventDefault();if(!$('attach').disabled)addFiles([...e.dataTransfer.files])}
  return {sync,models,modifier:()=>!!prefs.mod,clear(){revision++;queue=[];display()},reading:()=>busy,
    files(chosen){
      if(chosen?.builtin && queue.some(f=>f.image&&!f.text))throw Error('内置模型只能读取图片文字。这张图片未识别出文字，请换用视觉模型。')
      if(queue.some(f=>f.image)&&chosen?.builtin)toast('使用图片中识别到的文字')
      return queue
    }}
}
