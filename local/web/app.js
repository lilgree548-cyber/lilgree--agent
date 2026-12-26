import { studio, jpeg, help } from '/studio.js'
import { marked } from '/marked.js'
import DOMPurify from '/purify.js'

const $ = (id) => document.getElementById(id)
const el = (tag, cls, text) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text != null) node.textContent = text
  return node
}
const paths = {
  pin: 'M14 3l7 7-3 1-4 5-1 4-9-9 4-1 5-4z M8 16l-5 5',
  clip: 'M20 11 11 20a5.7 5.7 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2.2 2.2 0 0 1-3-3l9-9',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  user: 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  plugins: 'M4 4h6V3a2 2 0 0 1 4 0v1h6v6h1a2 2 0 0 1 0 4h-1v6h-6v-1a2 2 0 0 0-4 0v1H4v-6h1a2 2 0 0 0 0-4H4Z',
  gear: 'M9 3h6l.5 3 2 .9 2.7-1 2.2 4-2.2 2.1v2l1.6 2.1-2.6 3.7-2.7-1-2 .9-.5 2.3H10l-.5-2.3-2-.9-2.7 1-2.6-3.7L4 14v-2L1.7 10l2.2-4 2.7 1 2-.9Z M8.5 12.5a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0',

  search: 'M4 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M16 15l5 6',
  grid: 'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z',
  rows: 'M3 5h18M3 12h18M3 19h18',
  archive: 'M3 4h18v5H3Z M5 9v11h14V9 M10 13h4',
  folderPlus: 'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z M12 10v7M8.5 13.5h7',
  more: 'M5 12h.2 M12 12h.2 M19 12h.2',
  right: 'M9 6l6 6-6 6',
  edit: 'M4 16 16 4l4 4-12 12H4Z M13 7l4 4',
  brand: 'M2 8 12 2l10 6-10 6z M2 12l10 6 10-6 M2 16l10 6 10-6 M7 11l10-6 M7 5l10 6',
  sidebar: 'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2Z M9 3v18',
  plus: 'M12 5v14 M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  boxes: 'M4 3h6v7H3V3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 17h7 M17.5 14v7',
  tune: 'M3 7h4m4 0h10M3 17h10m4 0h4 M7 7a2 2 0 1 1 4 0 2 2 0 1 1-4 0 M13 17a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
  folder: 'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z M2 10h20',
  cube: 'M12 2 3 7v10l9 5 9-5V7Z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  down: 'M6 9l6 6 6-6',
  arrow: 'M12 20V4 M5 11l7-7 7 7',
  chat: 'M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11Z M8 11h.2m3.8 0h.2m3.8 0h.2',
  play: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M10 8l6 4-6 4Z',
  file: 'M5 2h9l5 5v15H5Z M13 2v6h6M9 12h6m-6 4h6',
  plan: 'M9 5h12M9 12h12M9 19h12 M2 5l1 1 3-3M2 12l1 1 3-3M2 19l1 1 3-3',
  stop: 'M6 6H18V18H6Z',
  copy: 'M8 8h12v13H8Z M4 16V3h12',
}
const icon = (name) =>
  '<i data-icon="' +
  name +
  '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg></i>'
document.querySelectorAll('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)))
function landscape() {
  let svg =
    '<defs><linearGradient id="ink"><stop stop-color="#328266" stop-opacity="0"/><stop offset=".3" stop-color="#39886a"/><stop offset=".68" stop-color="#14664d"/><stop offset="1" stop-color="#217456" stop-opacity="0"/></linearGradient></defs><circle cx="363" cy="42" r="21" fill="#edb86d"/>'
  const peak = (x) => Math.exp(-Math.pow(x, 2))
  for (let i = 0; i < 37; i++) {
    const t = i / 36
    let d = ''
    for (let x = 0; x <= 560; x += 2) {
      const h =
        (75 - 58 * t) * peak((x - 242 - 94 * t) / 69) +
        (27 + 8 * t) * peak((x - 143 + 46 * t) / 49) +
        (13 + 25 * t) * peak((x - 418 + 67 * t) / 52)
      const y = 101 + 16 * t - h + Math.sin(x / 27 - 4 * t) * 6 + Math.sin(x / 11 - 2 * t) * 1.4
      d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1)
    }
    svg +=
      '<path d="' +
      d +
      '" fill="none" stroke="url(#ink)" stroke-width=".85" opacity="' +
      (0.77 - 0.28 * t) +
      '"/>'
  }
  $('ridge').innerHTML = svg
}
landscape()
let state,
  session,
  active,
  mode = 'chat',
  current,
  botId,
  filter = '*',
  timer
const modes = {
  chat: ['聊天', '仅对话，不使用工具', 'chat'],
  read: ['只读', '允许读取工作区文本和时间', 'folder'],
  agent: ['智能体', '允许读取，逐次确认新建文件', 'cube'],
}
async function api(path, body) {
  const res = await fetch('/api/' + path, {
    headers: { ...(state ? {'X-Workspace':state.user?.id || 'guest'} : {}), 'X-LilGree': '1', 'Content-Type': 'application/json' },
    method: body ? 'POST' : 'GET',
    body: body && JSON.stringify({ ...body, agentId: botId }),
  })
  const data = await res.json()
  if (!res.ok) throw Error(data.error)
  return data
}
function toast(text) {
  clearTimeout(timer)
  $('toast').textContent = text
  $('toast').hidden = false
  timer = setTimeout(() => ($('toast').hidden = true), 3600)
}
function feedback(message = '', success = false) {
  $('feedback').className = success ? 'success' : ''
  $('feedback').textContent = message
}
function action(id, fn) {
  $(id).onclick = async (event) => {
    try {
      await fn(event)
    } catch (e) {
      if ($('panel').open) feedback(e.message)
      else toast(e.message)
    }
  }
}
function option(target, title, hint, fn, cls = 'option') {
  const btn = el('button', cls)
  const label = el('div', '', title)
  if (hint) label.append(el('small', '', hint))
  btn.append(label)
  btn.onclick = async () => {
    try {
      await fn()
    } catch (e) {
      if ($('panel').open) feedback(e.message)
      else toast(e.message)
    }
  }
  $(target).append(btn)
  return btn
}
function panel(title, html) {
  $('caption').textContent = title
  $('body').innerHTML = html
  feedback()
  if (!$('panel').open) $('panel').showModal()
}
action('close', () => $('panel').close())
function sidebar(close) {
  document.body.classList.toggle('closed', close)
}
const mobile = matchMedia('(max-width:800px)')
sidebar(mobile.matches)
action('expand', () => sidebar(false))
for (const id of ['collapse', 'shade']) action(id, () => sidebar(true))
const allModels = () => state.channels.flatMap((c) => c.models.map((id) => c.name + '/' + id))
const bot = () => state.agents.find((a) => a.id === botId)
const botFiles = () => state.files[botId] || []
const sessionsFor = (id) => state.sessions.filter((s) => s.agentId === id)
function defaultModel(a) {
  const saved =
    localStorage.getItem((state.user?.id || '') + 'model:' + a.id) || (a.id === 'personal' && localStorage.getItem('model'))
  return [a.model, saved].find((ref) => allModels().includes(ref)) || allModels()[0]
}
function pick(ref) {
  current = ref
  if (botId && ref) localStorage.setItem((state.user?.id || '') + 'model:' + botId, ref)
  $('model').querySelector('span').textContent = ref || '连接模型'
  $('model').title = ref || '连接模型'
  $('hint').textContent = state.channels.some(c => c.builtin && ref?.startsWith(c.name + '/'))
    ? (state.preview ? '个人云端体验 · 请勿上传敏感资料' : '本机推理 · 无需密钥 · 无每日额度限制')
    : '对话保存在当前工作区'
}
function update(data) {
  uiExtras.sync(data)
  state = data
  $('count').textContent = state.channels.length || '添加'
  if (botId && (!bot() || bot().archived)) {
    openHub()
    return
  }
  renderRoster()
  if (!botId) return
  $('fileCount').textContent = botFiles().length || ''
  if (!allModels().includes(current)) pick(defaultModel(bot()))
  $('location').textContent = bot().name
  $('crumbs').firstElementChild.replaceWith(avatar(bot().avatar))
  $('greeting').textContent = bot().name
  $('intro').textContent = bot().description || '今天想完成什么？'
  $('history').replaceChildren()
  const own = sessionsFor(botId)
  if (!own.length) $('history').append(el('small', 'note', '暂无对话'))
  for (const s of own) {
    const row = el('div', s.id === session?.id ? 'selected' : '')
    const open = el('button', '', s.title)
    open.onclick = () => loadConversation(s.id)
    const more = button('more', '管理对话', () => {
      if (active) return
      panel(
        '管理对话',
        '<label for="sessionName">标题</label><input id="sessionName" maxlength="80"><div class="row actions"><button class="danger" id="delSession">删除</button><button class="primary" id="saveSession">保存</button></div>',
      )
      $('sessionName').value = s.title
      action('delSession', async () => {
        if (!confirm('删除这段对话？')) return
        const next = await api('delete', { id: s.id })
        $('panel').close()
        if (session?.id === s.id) show(null)
        update(next)
      })
      action('saveSession', async () => {
        const title = $('sessionName').value.trim()
        update(await api('rename', { id: s.id, title }))
        if (session?.id === s.id) session.title = $('title').textContent = title
        $('panel').close()
      })
    })
    row.append(open, more)
    $('history').append(row)
  }
}
const presets = [
  ['OpenAI', 'responses', 'https://api.openai.com/v1'],
  ['DeepSeek', 'chat', 'https://api.deepseek.com'],
  ['Anthropic', 'anthropic', 'https://api.anthropic.com'],
  ['Gemini', 'gemini', 'https://generativelanguage.googleapis.com/v1beta'],
  ['通义千问', 'chat', 'https://dashscope.aliyuncs.com/compatible-mode/v1'],
  ['月之暗面', 'chat', 'https://api.moonshot.cn/v1'],
  ['智谱', 'chat', 'https://open.bigmodel.cn/api/paas/v4'],
  ['硅基流动', 'chat', 'https://api.siliconflow.cn/v1'],
  ['OpenRouter', 'chat', 'https://openrouter.ai/api/v1'],
  ['Ollama', 'chat', 'http://127.0.0.1:11434/v1'],
  ['LM Studio', 'chat', 'http://127.0.0.1:1234/v1'],
  ['自定义', 'chat', ''],
]
function channels() {
  if (state.preview || (state.installer?.enabled && !state.installer.installed)) return uiExtras.models(edit)
  if (!state.channels.length) return edit()
  panel(
    '模型连接',
    '<p class="note">点击连接编辑配置。同一连接可添加多个模型。</p><div id="list"></div><button class="primary" id="add">添加连接</button>',
  )
  for (const c of state.channels) {
    if (c.builtin) {
      option('list', c.name + ' · ' + c.models[0], botId ? '已内置，点击选为当前对话模型。' : '已内置，进入任一智能体即可离线使用。', () => {
        if (botId) pick(c.name + '/' + c.models[0])
        $('panel').close()
      })
      continue
    }
    const missing = !c.hasKey && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(c.baseUrl).hostname)
    option(
      'list',
      c.name + ' · ' + c.models.length + ' 个模型' + (missing ? ' · 需补填密钥' : ''),
      c.baseUrl,
      () => edit(c),
    )
  }
  action('add', () => edit())
}
function edit(c) {
  panel(
    c ? '编辑连接' : '添加模型连接',
    `
    <div class="row"><div><label for="preset">供应商模板</label><select id="preset"></select></div>
    <div><label for="name">连接名称</label><input id="name" maxlength="48"></div></div>
    <label for="protocol">接口协议</label>
    <select id="protocol"><option value="chat">OpenAI Chat Completions 兼容</option><option value="responses">OpenAI Responses</option><option value="anthropic">Anthropic Messages</option><option value="gemini">Gemini GenerateContent</option></select>
    <label for="url">Base URL</label><input id="url" placeholder="https://example.com/v1">
    <label for="key">API Key</label><input type="password" id="key" autocomplete="off" placeholder="本机无鉴权服务可留空">
    <label><input id="persist" type="checkbox"> 将密钥以明文保存在本机，默认仅在服务运行期间保留</label>
    <div class="row"><label for="ids">模型 ID，多个用逗号分隔</label><button class="end" id="discover">获取模型列表</button></div>
    <select id="available" hidden></select>
    <textarea id="ids" rows="2" placeholder="填写供应商控制台中的准确模型名"></textarea>
    <small>连接测试会向第一个模型发送简短请求，可能产生费用。</small>
    <div class="row actions">${c ? '<button id="drop" class="danger">删除</button>' : ''}<button id="test">测试连接</button><button id="save" class="primary">保存并使用</button></div>`,
  )
  presets.forEach(([name], index) => $('preset').add(new Option(name, index)))
  function fill(name, protocol, baseUrl) {
    $('name').value = name
    $('url').value = baseUrl
    $('protocol').value = protocol
    $('available').hidden = true
    $('ids').value = ''
    $('key').value = ''
    feedback()
  }
  $('preset').onchange = () => fill(...presets[$('preset').value])
  if (c) {
    fill(c.name, c.protocol, c.baseUrl)
    const index = presets.findIndex((p) => p[2] === c.baseUrl)
    $('preset').value = index < 0 ? presets.length - 1 : index
    $('persist').checked = c.persist
    $('ids').value = c.models.join(', ')
    if (c.hasKey) $('key').placeholder = '留空沿用密钥，修改地址或协议需重填'
    action('drop', async () => {
      if (!confirm('删除该连接和保存的密钥？')) return
      update(await api('drop', { id: c.id }))
      $('panel').close()
    })
  } else fill(...presets[0])
  for (const id of ['url', 'protocol'])
    $(id).oninput = () => {
      $('key').value = ''
      $('available').hidden = true
      $('key').placeholder = '地址已更改，请重新填写密钥'
    }
  const models = () =>
    $('ids')
      .value.trim()
      .split(/[，,\s]+/)
      .filter(Boolean)
  function form() {
    return {
      id: c?.id,
      name: $('name').value.trim(),
      protocol: $('protocol').value,
      baseUrl: $('url').value.trim(),
      key: $('key').value.trim(),
      persist: $('persist').checked,
      models: models(),
    }
  }
  const request = async (id) => {
    const btn = $(id)
    const data = form()
    btn.disabled = true
    feedback('正在请求…', true)
    try {
      const result = await api(id, data)
      if (!btn.isConnected) return
      if (id === 'discover') {
        const list = $('available')
        list.replaceChildren(new Option('选择模型添加到下方列表（' + result.ids.length + '）', ''))
        result.ids.forEach((m) => list.add(new Option(m, m)))
        list.hidden = false
        list.onchange = () => {
          if (list.value) $('ids').value = [...new Set([...models(), list.value])].join(', ')
          list.value = ''
        }
        feedback()
      } else if (id === 'test') feedback('已收到回复 · ' + result.answer, true)
      else {
        update(result)
        pick(data.name + '/' + data.models[0])
        $('panel').close()
        toast('已选择 ' + current)
      }
    } finally {
      btn.disabled = false
    }
  }
  for (const id of ['discover', 'test', 'save']) action(id, () => request(id))
}
action('channels', channels)
action('profile', () => agentPanel(bot()))
function workspace() {
  panel(
    '工作区',
    `<p class="note">仅支持 100 KB 以内的 UTF-8 文本文件。使用远程模型时，工具读取的内容会发送给供应商。</p>
  <button class="primary" id="upload">导入文件</button><input type="file" id="uploadfile" hidden><div id="list"></div>`,
  )
  action('upload', () => $('uploadfile').click())
  $('uploadfile').onchange = async () => {
    const file = $('uploadfile').files[0]
    if (!file) return
    try {
      if (file.size > 100000) throw Error('文件超过 100 KB')
      update(await api('upload', { name: file.name, content: await file.text() }))
      workspace()
    } catch (e) {
      feedback(e.message)
    }
  }
  for (const name of botFiles())
    option('list', name, '', async () => {
      const { content } = await api('file', { name })
      panel(
        name,
        '<pre id="view"></pre><div class="row actions"><button id="back">返回</button><button id="download" class="primary">下载</button></div>',
      )
      $('view').textContent = content
      action('back', workspace)
      action('download', () => {
        const a = el('a')
        a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }))
        a.download = name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      })
    })
}
action('workspace', workspace)
function setMode(key) {
  mode = key
  const [title, hint, image] = modes[key]
  $('mode').innerHTML = icon(image) + '<span>' + title + '</span>' + icon('down')
  $('mode').title = hint
}
function menu(type) {
  const node = $('menu')
  if (!node.hidden && node.dataset.type === type) {
    node.hidden = true
    return
  }
  node.dataset.type = type
  node.replaceChildren()
  node.hidden = false
  if (type === 'model') {
    if (!state.channels.length) {
      node.hidden = true
      return channels()
    }
    for (const ref of allModels()) option('menu', ref, '', () => pick(ref), current === ref ? 'selected' : '')
    option('menu', state.preview ? '关于云端模型' : '＋ 添加连接', '', () => state.preview || state.installer?.enabled ? channels() : edit(), '')
  } else
    for (const [key, [name, hint]] of Object.entries(modes))
      option('menu', name, hint, () => setMode(key), mode === key ? 'selected' : '')
}
action('model', () => menu('model'))
action('mode', () => menu('mode'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('#model,#mode')) $('menu').hidden = true
})
function scroll() {
  $('scroll').scrollTop = $('scroll').scrollHeight
}
function markdown(node, text) {
  node.innerHTML = DOMPurify.sanitize(marked.parse(text, { breaks: true }), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      'img',
      'video',
      'audio',
      'source',
      'form',
      'input',
      'style',
      'button',
      'textarea',
      'select',
      'dialog',
    ],
    FORBID_ATTR: ['style', 'id', 'name', 'class', 'autofocus'],
  })
  node.querySelectorAll('a').forEach((a) => {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  })
}
function toolEvent(node, e) {
  const entry = el('details')
  entry.append(
    el('summary', e.ok ? '' : 'error', (e.ok ? '完成' : '失败') + ' · ' + e.name),
    el('pre', '', e.text),
  )
  node.append(entry)
}
function entry(item) {
  const author = el('div', 'author')
  author.append(avatar(bot().avatar))
  author.append(el('span', '', item.model))
  const answer = el('div', 'answer')
  const events = el('div')
  const stats = el('div', 'stats')
  const question = el('div','user',item.prompt)
  for (const file of item.attachments || []) question.append(el('small','filetag',file.name))
  $('messages').append(question, author, events, answer, stats)
  if (item.answer) {
    markdown(answer, item.answer)
    for (const e of item.events) toolEvent(events, e)
    const copy = el('button', 'icon')
    copy.innerHTML = icon('copy')
    copy.title = '复制回复'
    copy.onclick = async () => {
      await navigator.clipboard.writeText(item.answer)
      toast('已复制')
    }
    stats.append(
      copy,
      el(
        'span',
        '',
        item.demo
          ? '预设脚本 · 未联网'
          : item.turns +
              ' 轮请求 · ' +
              (item.tokens ? item.tokens + ' tokens' : '用量未返回') +
              (item.truncated ? ' · 输出已截断' : ''),
      ),
    )
  }
  return { answer, events, stats }
}
function show(s) {
  uiExtras.clear()
  session = s
  $('messages').replaceChildren()
  $('title').textContent = s?.title || '新对话'
  document.body.classList.toggle('empty', !s)
  if (s) {
    for (const item of s.entries) entry(item)
    const last = s.entries.at(-1)?.model
    if (!bot().model && allModels().includes(last)) pick(last)
  }
  $('question').value = ''
  if (!s) {
    setMode('chat')
    pick(defaultModel(bot()))
  }
  resize()
  if (mobile.matches) sidebar(true)
  update(state)
  scroll()
}
action('new', () => {
  if (!active && botId) show(null)
})
function permission(e) {
  $('dest').textContent = e.name
  $('preview').textContent = e.content
  $('permit').showModal()
  const decide = async (ok) => {
    $('permit').close()
    await api('approve', { id: e.id, ok })
  }
  action('allow', () => decide(true))
  action('deny', () => decide(false))
  $('permit').oncancel = (event) => {
    event.preventDefault()
    $('deny').click()
  }
}
function lock(disabled) {
  for (const id of [
    'model','attach','plug','account','integrations',
    'mode',
    'new',
    'channels',
    'profile',
    'workspace',
    'question',
    'fresh',
    'home',
    'addGroup',
    'archive',
  ])
    $(id).disabled = disabled
  $('send').innerHTML = icon(disabled ? 'stop' : 'arrow')
  $('send').title = disabled ? '停止' : '发送'
}
async function send(demo = false) {
  if (!botId) return
  if (active) {
    active.abort()
    return
  }
  if (!demo && !current) return channels()
  const chosen = state.channels.find((c) => current?.startsWith(c.name + '/'))
  if (
    !demo &&
    chosen &&
    !chosen.builtin &&
    !chosen.hasKey &&
    !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(chosen.baseUrl).hostname)
  ) {
    edit(chosen)
    feedback('上次的密钥未保存，请重新输入。')
    return
  }
  if (uiExtras.reading()) return toast('附件处理中，请稍候')
  const attachments = demo ? [] : uiExtras.files(chosen)
  const prompt = demo ? '试跑本机时间工具' : $('question').value.trim() || (attachments.length ? '请总结附件中的内容。' : '')
  if (!prompt) return $('question').focus()
  const model = demo ? '离线试跑' : current
  const previous = session?.entries.findLast((x) => !x.demo)
  if (
    !demo &&
    previous &&
    previous.model !== model &&
    !confirm('切换至 ' + model + ' 后，近期对话内容会发送给新模型。是否继续？')
  )
    return
  active = new AbortController()
  lock(true)
  $('question').value = ''
  resize()
  document.body.classList.remove('empty')
  $('title').textContent = session?.title || prompt.slice(0, 30)
  const ui = entry({ prompt, model, attachments })
  ui.stats.textContent = !demo && chosen?.builtin ? '正在准备模型，首次加载可能需要一点时间…' : '正在连接…'
  scroll()
  let done = false
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      signal: active.signal,
      headers: { 'Content-Type': 'application/json', 'X-Workspace':state.user?.id || 'guest', 'X-LilGree': '1' },
      body: JSON.stringify({ agentId: botId, id: session?.id, model, prompt, mode, demo, attachments }),
    })
    if (!res.ok) throw Error((await res.json()).error)
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    let buffer = ''
    while (true) {
      const part = await reader.read()
      if (part.done) break
      buffer += part.value
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        const e = JSON.parse(line)
        if (e.type === 'error') throw Error(e.message)
        if (e.type === 'approval') permission(e)
        if (e.type === 'delta') {
          ui.stats.textContent = '生成中…'
          ui.answer.append(document.createTextNode(e.text))
        }
        if (e.type === 'tool') ui.stats.textContent = '正在调用 ' + e.name
        if (e.type === 'result') {
          if ($('permit').open) $('permit').close()
          toolEvent(ui.events, e)
          ui.stats.textContent = '等待模型回复…'
        }
        if (e.type === 'done') {
          done = true
          show(e.session)
          update(await api('state'))
        }
        scroll()
      }
    }
    if (!done) throw Error('连接中断')
  } catch (e) {
    ui.stats.classList.add('error')
    ui.stats.textContent = active.signal.aborted ? '已停止' : e.message
    if (!demo) $('question').value = prompt
    resize()
    scroll()
  } finally {
    $('permit').close()
    active = null
    lock(false)
    if (!mobile.matches) $('question').focus()
  }
}
function resize() {
  const q = $('question')
  q.style.height = 'auto'
  q.style.height = q.scrollHeight + 'px'
}
$('question').oninput = resize
action('demo', () => send(true))
action('send', () => send())
action('summarize', () => {
  setMode('read')
  $('question').value = '请列出工作区的文件，阅读相关内容，按主题整理摘要和下一步行动。'
  if (!botFiles().length) workspace()
  resize()
})
action('plan', () => {
  $('question').value = '帮我制定一份可执行的计划，列出里程碑、预计耗时和风险。目标是：'
  $('question').focus()
  resize()
})
document.addEventListener('keydown', (e) => {
  if (e.isComposing || $('panel').open || $('permit').open) return
  if (e.key === 'Escape') $('menu').hidden = true
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    $('new').click()
  }
  if (botId && e.target === $('question') && e.key === 'Enter' && !e.shiftKey && (uiExtras.modifier() ? (e.ctrlKey || e.metaKey) : !mobile.matches)) {
    e.preventDefault()
    $('send').click()
  }
})
$('hint').textContent = '对话保存在本机 · Enter 发送，Shift + Enter 换行'
const groups = () => [...state.groups, { id: '', name: '未分组' }]
const pinsFirst = (a,b) => Number(!!b.pinned)-Number(!!a.pinned)
const members = (id) => state.agents.filter((a) => a.groupId === id && !a.archived).sort(pinsFirst)
const folds = new Set(JSON.parse(localStorage.getItem('folds') || '[]'))
let listMode = localStorage.getItem('view') === 'list'
const portraits = [
  [
    '#d7eee2',
    '#20795f',
    'M24 17Q13 9 17 6Q25 6 24 17Q26 6 34 8Q35 15 24 17',
    'M10 28Q10 16 24 16Q38 16 38 28Q38 39 24 39Q10 39 10 28Z',
  ],
  ['#fde8cc', '#d87931', 'M11 18L36 10L30 21Z', 'M9 31Q10 15 24 15Q38 15 39 31L36 37Q24 41 12 37Z'],
  [
    '#e7dffa',
    '#805ebf',
    'M6 15L24 7L42 15L24 23Z M39 16V25',
    'M10 16L19 20H29L38 16V29Q38 40 24 40Q10 40 10 29Z',
  ],
  [
    '#d9eafc',
    '#417cb7',
    'M24 18V10M21 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M7 28Q7 15 24 15Q41 15 41 28Q41 39 24 39Q7 39 7 28Z',
  ],
  [
    '#e2e4fc',
    '#535cb1',
    'M6 23H42V32H6Z M24 18V9H30',
    'M10 20Q10 15 15 15H33Q38 15 38 20V34Q38 39 33 39H15Q10 39 10 34Z',
  ],
  [
    '#fbe2df',
    '#c35c55',
    'M14 20V13H18V20M22 19V7H26V19M30 20V10H34V20',
    'M10 16H38V30Q38 39 24 39Q10 39 10 30Z',
  ],
  [
    '#fae3ec',
    '#bb5281',
    'M12 21Q7 13 10 10Q16 7 21 17M27 17Q32 7 38 10Q41 13 36 21',
    'M9 28Q10 16 24 16Q38 16 39 28Q39 39 24 39Q9 39 9 28Z',
  ],
  [
    '#fbefc9',
    '#ae7a21',
    'M24 5V9M8 10L12 14M40 10L36 14',
    'M23 12Q38 12 38 26L34 36H14L10 26Q10 12 23 12M19 40H29',
  ],
]
function avatar(index) {
  if (typeof index === 'string') {
    const image = el('img','face custom')
    image.src = index
    image.alt = ''
    return image
  }
  const [bg, ink, top, head] = portraits[index]
  const item = el('span', 'face face'+index)
  item.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 48 48" fill="' +
    ink +
    '" stroke="' +
    ink +
    '" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><rect width="48" height="48" rx="15" stroke="none" fill="' +
    bg +
    '"/><path d="' +
    top +
    '"/><path d="' +
    head +
    '"/><rect x="13" y="21" width="22" height="13" rx="6" stroke="none" fill="#fff"/><path d="M19 26v3M29 26v3"/><path d="M22.5 29q1.5 2 3 0" fill="none" stroke-width="1.3"/></svg>'
  return item
}
function button(image, title, fn, label = '') {
  const node = el('button', label ? '' : 'icon')
  node.title = title
  node.setAttribute('aria-label', title)
  node.innerHTML = icon(image)
  if (label) node.append(document.createTextNode(label))
  node.onclick = async () => {
    try {
      await fn()
    } catch (e) {
      toast(e.message)
    }
  }
  return node
}
function openHub(id = '*') {
  if (active) return toast('请先停止当前任务')
  uiExtras.clear()
  botId = null
  session = null
  current = null
  filter = id
  $('find').value = ''
  $('location').textContent = state.preview ? '在线工作台' : '智能体工作台'
  $('crumbs').firstElementChild.outerHTML = icon('brand')
  $('messages').replaceChildren()
  $('question').value = ''
  $('menu').hidden = true
  document.body.classList.add('overview')
  localStorage.removeItem((state.user?.id || '')+'openBot')
  if (mobile.matches) sidebar(true)
  update(state)
  $('hub').scrollTop = 0
}
async function loadConversation(id) {
  if (active) return toast('请先停止当前任务')
  const who = botId
  try {
    const data = id ? await api('session', { id }) : null
    if (botId === who && !active) show(data)
  } catch (e) {
    toast(e.message)
  }
}
async function openBot(id) {
  if (active) return toast('请先停止当前任务')
  botId = id
  localStorage.setItem((state.user?.id || '')+'openBot', id)
  document.body.classList.remove('overview')
  $('menu').hidden = true
  show(null)
  const latest = sessionsFor(id)[0]
  if (latest) await loadConversation(latest.id)
  $('tree').querySelector('.shortcut.selected')?.scrollIntoView({ block: 'nearest' })
}
function dropZone(node, id) {
  node.ondragover = (e) => {
    if (!e.dataTransfer.types.includes('application/lilgree')) return
    e.preventDefault()
    node.classList.add('target')
  }
  node.ondragleave = () => node.classList.remove('target')
  node.ondrop = async (e) => {
    e.preventDefault()
    node.classList.remove('target')
    const who = e.dataTransfer.getData('application/lilgree')
    if (!who || active) return
    try {
      update(await api('move', { id: who, groupId: id }))
      toast('已移至' + groups().find((g) => g.id === id).name)
    } catch (err) {
      toast(err.message)
    }
  }
}
function drag(node, id) {
  node.draggable = true
  node.ondragstart = (e) => {
    e.dataTransfer.setData('application/lilgree', id)
    e.dataTransfer.effectAllowed = 'move'
  }
}
function renderRoster() {
  if (!groups().some((g) => g.id === filter) && filter !== 'archived') filter = '*'
  $('home').classList.toggle('selected', !botId && filter === '*')
  $('archive').classList.toggle('selected', !botId && filter === 'archived')
  $('total').textContent = state.agents.filter((a) => !a.archived).length
  $('archivedCount').textContent = state.agents.filter((a) => a.archived).length || ''
  $('tree').replaceChildren()
  for (const g of groups()) {
    const people = members(g.id)
    if (!g.id && !people.length && filter !== '') continue
    const section = el('div', 'branch')
    const row = el('div', 'groupRow' + (!botId && filter === g.id ? ' selected' : ''))
    const folded = folds.has(g.id)
    const toggle = button(folded ? 'right' : 'down', folded ? '展开分组' : '折叠分组', () => {
      if (folded) folds.delete(g.id)
      else folds.add(g.id)
      localStorage.setItem('folds', JSON.stringify([...folds]))
      renderRoster()
    })
    toggle.setAttribute('aria-expanded', String(!folded))
    const name = el('button', 'groupName', g.name)
    name.onclick = () => openHub(g.id)
    row.append(toggle, name, el('span', 'num', people.length))
    if (g.id) row.append(button('more', '管理' + g.name, () => groupPanel(g)))
    dropZone(row, g.id)
    section.append(row)
    if (!folded)
      for (const a of people) {
        const shortcut = el('button', 'shortcut' + (a.id === botId ? ' selected' : ''))
        shortcut.append(avatar(a.avatar), el('span', 'truncate', a.name))
        if (a.pinned) shortcut.insertAdjacentHTML('beforeend',icon('pin'))
        shortcut.dataset.tip = a.description || '打开智能体'
        shortcut.onclick = () => openBot(a.id)
        drag(shortcut, a.id)
        section.append(shortcut)
      }
    $('tree').append(section)
  }
  if (!botId) renderBoard()
}
function renderBoard() {
  const archive = filter === 'archived'
  const group = groups().find((g) => g.id === filter)
  $('hubTitle').textContent = archive ? '已归档' : group?.name || '全部智能体'
  $('grid').classList.toggle('selected', !listMode)
  $('listView').classList.toggle('selected', listMode)
  $('board').classList.toggle('compact', listMode)
  $('board').replaceChildren()
  const search = $('find').value.trim().toLowerCase()
  for (const g of group ? [group] : groups()) {
    const people = state.agents.filter(
      (a) =>
        a.archived === archive &&
        a.groupId === g.id &&
        [a.name, a.model, a.description, g.name].join(' ').toLowerCase().includes(search),
    )
    people.sort(pinsFirst)
    if (!people.length && (archive || search || (!g.id && !group))) continue
    const block = el('section', 'collection')
    const head = el('div', 'sectionTitle')
    head.innerHTML = icon('folder')
    head.append(el('h2', '', g.name), el('span', 'num', people.length))
    head.append(el('span','divider'))
    if (!archive) {
      head.append(button('plus', '在此分组新建智能体', () => agentPanel(null, g.id)))
      if (g.id) head.append(button('more', '分组设置', () => groupPanel(g)))
      dropZone(block, g.id)
    }
    const grid = el('div', 'cards')
    for (const a of people) {
      const card = el('article', 'card')
      const start = el('button', 'cardOpen')
      start.dataset.agent = a.id
      start.title = archive ? '恢复 ' + a.name : '与' + a.name + '对话'
      const info = el('div', 'cardInfo')
      info.append(el('strong','truncate',a.name))
      start.dataset.tip = a.description || '进入对话'
      start.setAttribute('aria-label',a.name+'，'+start.dataset.tip)
      const meta = el('div', 'meta')
      meta.innerHTML = icon('cube')
      const model = el('span', 'truncate', defaultModel(a) || '待连接模型')
      model.title = model.textContent
      meta.append(model, el('span', 'sessionCount', sessionsFor(a.id).length + ' 个对话'))
      start.append(avatar(a.avatar), info, meta)
      start.onclick = () => (archive ? archivePanel(a) : openBot(a.id))
      const more = button(archive ? 'archive' : 'more', archive ? '恢复智能体' : '管理' + a.name, () =>
        archive ? archivePanel(a) : agentActions(a),
      )
      card.append(start, more)
      if (!archive) {
        drag(card, a.id)
        const pin = button('pin',a.pinned ? '取消置顶' : '在分组内置顶',async()=>{
          update(await api('pin',{id:a.id,pinned:!a.pinned}))
        })
        pin.classList.add('pin')
        pin.setAttribute('aria-pressed',String(!!a.pinned))
        card.append(pin)
      }
      grid.append(card)
    }
    if (!people.length)
      grid.append(button('plus', '新建智能体', () => agentPanel(null, g.id), '添加第一个智能体'))
    block.append(head, grid)
    $('board').append(block)
  }
  if (!$('board').children.length)
    $('board').append(
      el(
        'div',
        'emptyBoard',
        search ? '没有匹配的智能体' : archive ? '暂无已归档的智能体' : '点击「新建智能体」添加你的第一个助手',
      ),
    )
}
function closePanel(data, text) {
  $('panel').close()
  update(data)
  if (text) toast(text)
}
function groupPanel(group) {
  if (active) return
  panel(
    group ? '管理分组' : '新建分组',
    '<label for="groupName">分组名称</label><input id="groupName" placeholder="例如：产品研发" maxlength="32">' +
      (group ? '<p class="note">删除分组后，组内的智能体将移入「未分组」，对话和设置均保留。</p>' : '') +
      '<div class="row actions">' +
      (group ? '<button class="danger" id="removeGroup">删除分组</button>' : '') +
      '<button id="saveGroup" class="primary">保存分组</button></div>',
  )
  $('groupName').value = group?.name || ''
  $('groupName').focus()
  $('groupName').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) $('saveGroup').click()
  }
  if (group)
    action('removeGroup', async () => {
      if (!confirm('删除分组「' + group.name + '」并保留所有智能体？')) return
      closePanel(await api('remove-group', { id: group.id }), '已删除分组')
    })
  action('saveGroup', async () => {
    const data = await api('group', { id: group?.id, name: $('groupName').value })
    if (!group && !botId) openHubAfter(data, data.groups.at(-1).id)
    else closePanel(data, '分组已保存')
  })
}
function openHubAfter(data, id) {
  $('panel').close()
  state = data
  openHub(id)
}
function agentActions(a) {
  panel(a.name, '<div id="actions"></div>')
  option('actions', '编辑智能体', '名称、分组、模型、指令和记忆', () => agentPanel(a))
  option('actions', '移动到分组', '保留所有对话与文件', () => {
    panel('移动到分组', '<div id="destinations"></div>')
    for (const g of groups())
      option('destinations', g.name, a.groupId === g.id ? '当前分组' : '', async () => {
        const data = await api('move', { id: a.id, groupId: g.id })
        closePanel(data, '已移至' + g.name)
      })
  })
  option('actions', '复制智能体', '仅复制角色、指令和模型，记忆、对话与文件留空', () =>
    agentPanel({ ...a, id: undefined, name: a.name.slice(0, 27) + ' 副本', memory: '' }),
  )
  option('actions', '归档', '从工作台移除，随时可以恢复', () => archivePanel(a))
}
function archivePanel(a) {
  panel(
    a.archived ? '恢复智能体' : '归档智能体',
    '<p id="archiveNote"></p><div class="row actions"><button id="changeArchive" class="primary"></button></div>',
  )
  $('archiveNote').textContent =
    '「' + a.name + '」' + (a.archived ? '将回到工作台。' : '将移至「已归档」，保留指令、记忆、对话与文件。')
  $('changeArchive').textContent = a.archived ? '确认恢复' : '确认归档'
  action('changeArchive', async () =>
    closePanel(await api('archive', { id: a.id, archived: !a.archived }), a.archived ? '已恢复' : '已归档'),
  )
}
function agentPanel(a, groupId = '') {
  if (active) return
  panel(
    a?.id ? '编辑智能体' : '新建智能体',
    `
  <div class="portraits" id="portraits"></div>
  <input type="file" id="faceInput" accept="image/png,image/jpeg,image/webp" hidden>
  <button id="faceUpload" class="outline">上传本地头像</button>
  <div class="row"><div><label for="agentName">智能体名称</label><input id="agentName" maxlength="32" placeholder="例如：产品经理"></div>
  <div><label for="owner">所属分组</label><select id="owner"></select></div></div>
  <label for="description">职责简介</label><input id="description" maxlength="100" placeholder="用一句话描述它负责的工作">
  <label for="defaultModel">默认模型</label><select id="defaultModel"></select>
  <small>默认使用所选模型，也可以在聊天时切换。</small>
  <label for="instructions">专属指令</label><textarea id="instructions" rows="3" placeholder="角色、工作流程和输出要求"></textarea>
  <label for="memory">长期记忆</label><textarea id="memory" rows="3" placeholder="仅提供给此智能体的偏好和背景，请勿填入密钥"></textarea>
  <small>指令和记忆将随每次请求发给所选模型。</small>
  <div class="row actions"><button class="primary" id="saveAgent">保存智能体</button></div>`,
  )
  let face = a?.avatar ?? state.agents.length % 8
  portraits.forEach((_, i) => {
    const b = el('button', i === face ? 'chosen' : '')
    b.append(avatar(i))
    b.title = '头像 ' + (i + 1)
    b.onclick = () => {
      face = i
      previewFace()
      for (const item of $('portraits').children) item.classList.toggle('chosen', item === b)
    }
    $('portraits').append(b)
  })
  function previewFace() {
    $('faceUpload').replaceChildren(avatar(face),document.createTextNode('上传本地头像'))
  }
  previewFace()
  $('faceUpload').onclick=()=>$('faceInput').click()
  $('faceInput').onchange=async()=>{
    const file=$('faceInput').files[0]
    if(!file) return
    try {
      face=await jpeg(file,144,true)
      for(const b of $('portraits').children) b.classList.remove('chosen')
      previewFace()
    } catch(e){feedback(e.message)}
  }
  $('agentName').value = a?.name || ''
  $('description').value = a?.description || ''
  for (const g of groups()) $('owner').add(new Option(g.name, g.id))
  $('owner').value = a?.groupId ?? groupId
  $('defaultModel').add(new Option('自动选择（上次使用或首个可用模型）', ''))
  for (const ref of allModels()) $('defaultModel').add(new Option(ref, ref))
  $('defaultModel').value = a?.model || ''
  $('instructions').value = a?.prompt || ''
  $('memory').value = a?.memory || ''
  action('saveAgent', async () => {
    const model = $('defaultModel').value
    const data = await api('agent', {
      id: a?.id,
      groupId: $('owner').value,
      name: $('agentName').value,
      description: $('description').value,
      avatar: face,
      model,
      prompt: $('instructions').value,
      memory: $('memory').value,
    })
    if (!a?.id) {
      openHubAfter(data, filter === '*' ? '*' : data.agents.at(-1).groupId)
      toast('已创建智能体')
      return
    }
    closePanel(data, '智能体设置已保存')
    if (botId === a.id && model !== a.model) pick(defaultModel(bot()))
  })
}
action('home', () => openHub())
action('fresh', () => $('new').click())
action('archive', () => openHub('archived'))
action('createAgent', () => agentPanel(null, groups().some((g) => g.id === filter) ? filter : ''))
for (const id of ['groupTop', 'addGroup']) action(id, () => groupPanel())
$('find').oninput = renderBoard
for (const id of ['listView', 'grid'])
  action(id, () => {
    listMode = id === 'listView'
    localStorage.setItem('view', listMode ? 'list' : 'grid')
    renderBoard()
  })
const uiExtras = studio({$,el,api,icon,action,panel,toast,option,feedback,update,channels,resize,get:()=>state,bot:()=>botId,openBot})
help()
document.body.classList.add('empty')
try {
  state = await api('state')
  uiExtras.sync(state)
  const previous = localStorage.getItem((state.user?.id || '')+'openBot')
  if (state.agents.some((a) => a.id === previous && !a.archived)) await openBot(previous)
  else openHub()
} catch (e) {
  toast(e.message)
}
