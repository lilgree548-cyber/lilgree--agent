// Read-only imports. Only the user selects an item for a prompt. No credentials in model context.
export async function browse(provider, token, query = '', request = fetch) {
  if (typeof query !== 'string' || query.length > 160 || typeof token !== 'string' || !/^[!-~]{0,4096}$/.test(token))
    throw Error('请检查令牌和搜索词')
  const headers = { 'User-Agent': 'LilGree/0.4' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (provider !== 'github' && !token) throw Error('请输入访问令牌')
  async function read(url, body) {
    let response
    try {
      response = await request(url, {
        headers, method:body ? 'POST':'GET', body: body && JSON.stringify(body),
        redirect:'error', signal:AbortSignal.timeout(20000),
      })
    } catch { throw Error('无法连接服务，请检查网络') }
    if (!response.ok) throw Error('服务返回 HTTP ' + response.status + '，请检查令牌和访问权限')
    const data = await response.json()
    if (data.ok === false) throw Error('服务拒绝了请求，请检查访问范围')
    return data
  }
  const item = (title, text, url) => ({ title:String(title || '未命名').slice(0,140), text:[title,text,url].filter(Boolean).join('\n').slice(0,6000) })
  const q = encodeURIComponent(query.trim())
  switch(provider) {
    case 'github': {
      const base = 'https://api.github.com/'
      if (!q && token) return (await read(base+'user/repos?sort=updated&per_page=15')).map(x=>item(x.full_name,x.description,x.html_url))
      const data = await read(base+'search/repositories?per_page=12&q='+(q || 'lilgree'))
      return data.items.map(x=>item(x.full_name,x.description,x.html_url))
    }
    case 'notion': {
      headers['Notion-Version']='2022-06-28'
      headers['Content-Type']='application/json'
      const data = await read('https://api.notion.com/v1/search',{query, page_size:15})
      return data.results.map(x=>item((x.title || Object.values(x.properties || {}).find(p=>p.type==='title')?.title || []).map(t=>t.plain_text).join(''),x.last_edited_time,x.url))
    }
    case 'slack': {
      const data = await read('https://slack.com/api/search.messages?count=12&query='+(q || 'from%3Ame'))
      return data.messages.matches.map(x=>item('#'+x.channel.name+' · '+x.username,x.text,x.permalink))
    }
    case 'drive': {
      const search = 'trashed = false' + (q ? " and name contains '" + query.replace(/[\\']/g, c=>'\\'+c) + "'" : '')
      const data = await read('https://www.googleapis.com/drive/v3/files?pageSize=15&fields=files(id,name,description,webViewLink)&q='+encodeURIComponent(search))
      return data.files.map(x=>item(x.name,x.description,x.webViewLink))
    }
    default: throw Error('不支持的插件')
  }
}
