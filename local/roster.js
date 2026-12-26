import { randomUUID } from 'node:crypto'

const defaults = [
  [
    'personal',
    'daily',
    'LilGree',
    '统整待办、会议记录和日常安排',
    '整理事项时，优先说明待办、负责人、时间和未解决的问题。',
  ],
  [
    'planner',
    'daily',
    '行程规划师',
    '规划路线、时间和出行预算',
    '规划行程，核对时间冲突，注明预算假设和待确认信息。',
  ],
  [
    'coach',
    'daily',
    '学习搭档',
    '拆解知识点，设计练习与复习计划',
    '用例子讲解知识点，按学习目标设计难度递进的练习。',
  ],
  [
    'researcher',
    'lab',
    '资料研究员',
    '对比资料来源，梳理证据与结论',
    '分析提供的资料，区分事实、推断和不确定信息，不要虚构来源。',
  ],
  [
    'developer',
    'lab',
    '编程助手',
    '审阅代码，定位问题并提出修改建议',
    '审阅代码，给出最小修改和验证方法，不能声称已执行未运行的代码。',
  ],
  [
    'analyst',
    'lab',
    '数据分析师',
    '整理表格，发现趋势和异常值',
    '先核对指标定义、数据缺失和单位，再比较趋势并说明局限。',
  ],
  [
    'editor',
    'studio',
    '写作编辑',
    '起草和润色文章，调整表达与语气',
    '按受众和目标修改文稿，保留原意和可核实的细节。',
  ],
  [
    'creator',
    'studio',
    '创意策划',
    '构思选题、内容方向和活动方案',
    '给出有差异的创意方向，并说明适用人群、成本和落地步骤。',
  ],
]

export function initialize(db) {
  if (db.agents) {
    if (db.version >= 3) return false
    const primary = db.agents.find((a) => a.id === 'personal')
    if (primary?.name === '个人助理' && !db.agents.some((a) => a.name === 'LilGree')) primary.name = 'LilGree'
    db.version = 3
    return true
  }
  db.groups = [
    { id: 'daily', name: '日常生活' },
    { id: 'lab', name: '研究与开发' },
    { id: 'studio', name: '内容创作' },
  ]
  db.agents = defaults.map(([id, groupId, name, description, prompt], avatar) => ({
    id,
    groupId,
    name,
    description,
    avatar,
    model: '',
    archived: false,
    prompt: id === 'personal' && db.profile?.prompt ? db.profile.prompt : prompt,
    memory: id === 'personal' ? db.profile?.memory || '' : '',
  }))
  for (const s of db.sessions) s.agentId = 'personal'
  delete db.profile
  db.version = 3
  return true
}

export function byId(items, id) {
  const item = items.find((x) => x.id === id)
  if (!item) throw Error('记录不存在，请刷新页面')
  return item
}
function field(v, max, required = false) {
  if (typeof v !== 'string' || v.length > max || (required && !v.trim())) throw Error('请检查名称和内容长度')
  return v.trim()
}
function group(db, id) {
  return id === '' ? '' : byId(db.groups, id).id
}
export function configure(db, op, b, busy) {
  if (op === 'group') {
    const name = field(b.name, 32, true)
    if (db.groups.some((g) => g.name === name && g.id !== b.id) || name === '未分组')
      throw Error('分组名已存在')
    if (b.id) byId(db.groups, b.id).name = name
    else db.groups.push({ id: randomUUID(), name })
  } else if (op === 'remove-group') {
    const g = byId(db.groups, b.id)
    for (const a of db.agents) if (a.groupId === g.id) a.groupId = ''
    db.groups = db.groups.filter((x) => x !== g)
  } else {
    const existing = b.id ? byId(db.agents, b.id) : null
    if (existing && [...busy.values()].includes(existing.id)) throw Error('该智能体正在执行任务')
    if (op === 'pin' && existing) existing.pinned = b.pinned === true
    else if (op === 'archive' && existing) existing.archived = b.archived === true
    else if (op === 'move' && existing) existing.groupId = group(db, b.groupId)
    else if (op === 'agent') {
      const agent = {
        id: existing?.id || randomUUID(),
        archived: existing?.archived || false,
        name: field(b.name, 32, true),
        description: field(b.description, 100),
        groupId: group(db, b.groupId),
        avatar: b.avatar,
        pinned: !!existing?.pinned,
        model: field(b.model, 260),
        prompt: field(b.prompt, 8000),
        memory: field(b.memory, 8000),
      }
      if (agent.prompt.length + agent.memory.length > 8000) throw Error('指令与记忆合计最多 8000 字符')
      if (!(typeof b.avatar === 'string' && b.avatar.length <= 60000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(b.avatar))
          && (!Number.isInteger(agent.avatar) || agent.avatar < 0 || agent.avatar >= 8)) throw Error('请选择头像')
      if (db.agents.some((a) => a.name === agent.name && a.id !== agent.id))
        throw Error('名称已被使用，请检查归档列表或换一个名称')
      if (agent.model && !db.channels.some((c) => c.models.some((m) => c.name + '/' + m === agent.model)))
        throw Error('默认模型不存在，请重新选择')
      if (existing) Object.assign(existing, agent)
      else db.agents.push(agent)
    } else throw Error('未指定智能体')
  }
}

export function syncModels(db, oldChannel, replacement) {
  for (const a of db.agents) {
    if (!a.model.startsWith(oldChannel.name + '/')) continue
    const id = a.model.slice(oldChannel.name.length + 1)
    a.model = replacement?.models.includes(id) ? replacement.name + '/' + id : ''
  }
}
