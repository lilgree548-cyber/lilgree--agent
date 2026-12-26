import {
  createModels,
  createProvider,
  fauxProvider,
  fauxAssistantMessage,
  fauxToolCall,
} from '@earendil-works/pi-ai'
import { openAICompletionsApi } from '@earendil-works/pi-ai/api/openai-completions.lazy'
import { openAIResponsesApi } from '@earendil-works/pi-ai/api/openai-responses.lazy'
import { anthropicMessagesApi } from '@earendil-works/pi-ai/api/anthropic-messages.lazy'
import { googleGenerativeAIApi } from '@earendil-works/pi-ai/api/google-generative-ai.lazy'

const protocols = {
  chat: ['openai-completions', openAICompletionsApi],
  responses: ['openai-responses', openAIResponsesApi],
  anthropic: ['anthropic-messages', anthropicMessagesApi],
  gemini: ['google-generative-ai', googleGenerativeAIApi],
}

export function connection(input, saved) {
  const { protocol, baseUrl, models = [], name, id } = input
  if (!Object.hasOwn(protocols, protocol)) throw Error('未知协议')
  if (typeof name !== 'string' || !/^[\p{L}\p{N} ._()-]{1,48}$/u.test(name || ''))
    throw Error('请填写连接名称，不能含斜杠')
  let url
  try {
    url = new URL(baseUrl)
  } catch {
    throw Error('请填写完整的 Base URL')
  }
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
    throw Error('远程地址需要 HTTPS，本机可用 http://127.0.0.1')
  if (url.search || url.hash || url.username || url.password) throw Error('地址不能包含密钥、参数或锚点')
  const base = url.href.replace(/\/+$/, '')
  if (/\/(chat\/completions|responses|messages|models)$/i.test(base))
    throw Error('请填基础地址，去掉具体请求路径')
  if (protocol === 'anthropic' && base.endsWith('/v1'))
    throw Error('Anthropic 会自动追加 /v1，请去掉末尾的 /v1')
  const reuse = saved && saved.baseUrl === base && saved.protocol === protocol
  const key = input.key?.trim() || (reuse ? saved.key : '')
  if (!key && !local) throw Error('请填写 API Key。修改地址或协议后需重新输入')
  if (key.length > 4096 || /[^\x21-\x7e]/.test(key)) throw Error('密钥格式有误')
  if (
    !Array.isArray(models) ||
    models.length > 100 ||
    models.some(
      (m) => typeof m !== 'string' || !/^[a-zA-Z0-9_][a-zA-Z0-9_@.:+\/-]{0,199}$/.test(m) || m.includes('..'),
    )
  )
    throw Error('请核对模型 ID，支持最多 100 个')
  return {
    id,
    name: name.trim(),
    protocol,
    baseUrl: base,
    key,
    persist: input.persist === true,
    models: [...new Set(models)],
  }
}

export async function discover(c) {
  const native = c.protocol === 'anthropic'
  const google = c.protocol === 'gemini'
  const headers = native
    ? { 'x-api-key': c.key, 'anthropic-version': '2023-06-01' }
    : google
      ? { 'x-goog-api-key': c.key }
      : c.key
        ? { Authorization: 'Bearer ' + c.key }
        : {}
  const res = await fetch(c.baseUrl + (native ? '/v1/models' : '/models'), {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw Error('模型列表请求失败 HTTP ' + res.status + '，可以手动输入模型 ID')
  const data = await res.json()
  const ids = google
    ? data.models
        ?.filter(
          (m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent'),
        )
        .map((m) => m.name.replace(/^models\//, ''))
    : data.data?.map((m) => m.id)
  if (!ids?.length) throw Error('没有找到模型，请手动输入模型 ID')
  return ids.filter((x) => typeof x === 'string').sort()
}

// Use a new registry per run so that two channels can use the same model ID and different credentials.
export function runtime(c, modelId) {
  const registry = createModels()
  if (!c) {
    const demo = fauxProvider({ tokensPerSecond: 50 })
    registry.setProvider(demo.provider)
    demo.setResponses([
      fauxAssistantMessage(fauxToolCall('current_time', {}), { stopReason: 'toolUse' }),
      (ctx) =>
        fauxAssistantMessage(
          '**离线试跑完成**\n\n时间工具返回了 ' +
            ctx.messages.at(-1).content[0].text +
            '。\n\n这次使用预设脚本，未连接大模型。直接在输入框提问，即可使用选定的模型。',
        ),
    ])
    return { model: demo.getModel(), streamFn: registry.streamSimple.bind(registry) }
  }
  if (!c.models.includes(modelId)) throw Error('模型不在该连接中')
  if (!c.key && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(c.baseUrl).hostname))
    throw Error('请在模型连接中重新输入密钥')
  const [api, factory] = protocols[c.protocol]
  const model = {
    id: modelId,
    name: modelId,
    api,
    provider: c.id,
    baseUrl: c.baseUrl,
    reasoning: false,
    input: c.builtin ? ['text'] : ['text','image'],
    contextWindow: c.builtin ? 16384 : 32768,
    maxTokens: c.builtin ? 2048 : 4096,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  }
  if (c.protocol === 'chat' && new URL(c.baseUrl).hostname !== 'api.openai.com') {
    model.compat = { supportsStore: false, supportsDeveloperRole: false, maxTokensField: 'max_tokens' }
    if (['127.0.0.1', 'localhost', '[::1]'].includes(new URL(c.baseUrl).hostname))
      model.compat.supportsUsageInStreaming = !!c.builtin
    if (new URL(c.baseUrl).hostname === 'api.deepseek.com')
      Object.assign(model.compat, {
        requiresReasoningContentOnAssistantMessages: true,
        thinkingFormat: 'deepseek',
      })
  }
  registry.setProvider(
    createProvider({
      id: c.id,
      name: c.name,
      baseUrl: c.baseUrl,
      models: [model],
      api: factory(),
      auth: { apiKey: { name: c.name, resolve: async () => ({ auth: { apiKey: c.key || 'local' } }) } },
    }),
  )
  return {
    model: registry.getModel(c.id, modelId),
    streamFn: (m, ctx, opts) =>
      registry.streamSimple(m, ctx, {
        ...opts,
        ...(c.builtin ? {temperature: 0.2} : {}),
        maxTokens: c.builtin ? 2048 : 4096,
        maxRetries: 0,
        apiKey: c.key || 'local',
        fetch: (url, init) => fetch(url, { ...init, redirect: 'error' }),
      }),
  }
}
