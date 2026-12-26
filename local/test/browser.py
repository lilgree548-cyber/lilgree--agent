import json, subprocess, os, tempfile, threading
from http.server import HTTPServer, BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect

requests=[]

class Mock(BaseHTTPRequestHandler):

    def do_GET(self):
        assert self.path == '/v1/models'
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"data":[{"id":"model-x"},{"id":"model-y"}]}')

    def do_POST(self):
        m = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        requests.append(m)
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.end_headers()

        def chunk(delta, end=None):
            self.wfile.write(('data: ' + json.dumps({'object': 'chat.completion.chunk', 'id': 'x', 'created': 42, 'model': m['model'], 'choices': [{'index': 0, 'delta': delta, 'finish_reason': end}]}) + '\n\n').encode())
        if m.get('tools') and m['messages'][-1]['role'] == 'user':
            chunk({'role': 'assistant', 'tool_calls': [{'type': 'function', 'index': 0, 'id': 'call_x', 'function': {'name': 'create_file', 'arguments': json.dumps({'name': 'task.md', 'content': 'test creation'})}}]})
            chunk({}, 'tool_calls')
        else:
            chunk({'role': 'assistant', 'content': 'OK ' + m['model']})
            chunk({}, 'stop')
        self.wfile.write(b'data: [DONE]\n\n')
with tempfile.TemporaryDirectory() as data, sync_playwright() as pw:
    mock = HTTPServer(('127.0.0.1', 0), Mock)
    threading.Thread(target=mock.serve_forever, daemon=True).start()
    proc = subprocess.Popen(['node', 'server.js'], env=dict(os.environ, LILGREE_HOME=data, PORT='0', LILGREE_TOKEN='local-test-token-only'), stdout=subprocess.PIPE)
    try:
        url = proc.stdout.readline().decode().strip().split()[-1]
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        p = browser.new_page(viewport={'width': 1320, 'height': 860})
        p.set_default_timeout(5000)
        p.on('pageerror', lambda err: print('Error', err))
        p.on('dialog', lambda d: d.accept())
        p.goto(url)
        p.wait_for_selector('#count:not(:empty)')
        p.locator('.cardOpen').first.click()
        p.click('#model')
        if p.locator('#menu').is_visible():
            p.locator('#menu button').last.click()
        p.select_option('#preset', label='自定义')
        p.fill('#url', f'http://127.0.0.1:{mock.server_port}/v1')
        p.fill('#key', 'example-secret')
        p.click('#discover')
        for id in ['model-x', 'model-y']:
            p.select_option('#available', value=id)
        p.click('#test')
        expect(p.locator('#feedback')).to_contain_text('OK model-x')
        p.click('#save')
        expect(p.locator('#model')).to_contain_text('model-x')
        p.click('#mode')
        p.locator('#menu button').last.click()
        p.fill('#question', '写入')
        p.click('#send')
        expect(p.locator('#preview')).to_have_text('test creation')
        p.click('#allow')
        p.wait_for_selector('.stats button')
        assert open(data + '/files/task.md').read() == 'test creation'
        p.click('#model')
        p.locator('#menu button').filter(has_text='model-y').click()
        p.click('#mode')
        p.locator('#menu button').first.click()
        p.fill('#question', '继续对话')
        p.click('#send')
        expect(p.locator('.stats button')).to_have_count(2)
        p.reload()
        p.locator('nav button').first.click()
        expect(p.locator('.answer').last).to_contain_text('OK model-y')
        assert 'example-secret' not in open(data + '/state.json').read()
        assert p.request.get(url + '/v1/models').status == 401
        auth = {'Authorization': 'Bearer local-test-token-only'}
        ids = p.request.get(url + '/v1/models', headers=auth).json()['data']
        ids = [m for m in ids if m['id'].endswith(('/model-x','/model-y'))]
        assert len(ids) == 2
        for stream in [False, True]:
            r = p.request.post(url + '/v1/chat/completions', headers=auth, data={'model': ids[0]['id'], 'messages': [{'role': 'user', 'content': 'hi'}], 'stream': stream})
            assert 'OK model-x' in r.text() and ('[DONE]' in r.text()) == stream, r.text()
        p.click('#home')
        p.click('#groupTop')
        p.fill('#groupName','渠道运营')
        p.click('#saveGroup')
        expect(p.locator('#hubTitle')).to_have_text('渠道运营')
        p.click('#createAgent')
        p.fill('#agentName','业务分析')
        p.select_option('#defaultModel',value=ids[0]['id'])
        p.fill('#instructions','project-project-test')
        p.fill('#memory','remember-my-markets')
        p.click('#saveAgent')
        p.locator('.cardOpen').first.click()
        expect(p.locator('#model')).to_contain_text('model-x')
        expect(p.locator('#messages')).to_be_empty()
        p.click('#workspace')
        expect(p.locator('#list')).to_be_empty()
        p.click('#close')
        p.fill('#question','你好')
        p.click('#send')
        p.wait_for_selector('.stats button')
        sent=json.dumps(requests[-1],ensure_ascii=False)
        assert 'remember-my-markets' in sent and 'project-project-test' in sent and '继续对话' not in sent
        p.click('#home')
        p.fill('#find','业务分析')
        p.click('.card > .icon')
        p.locator('#actions button').nth(1).click()
        p.locator('#destinations button').first.click()
        expect(p.locator('.collection h2')).to_have_text('日常生活')
        p.click('.card > .icon')
        p.locator('#actions button').last.click()
        p.click('#changeArchive')
        expect(p.locator('.card')).to_have_count(0)
        p.click('#archive')
        p.locator('.cardOpen').first.click()
        p.click('#changeArchive')
        p.click('#home')
        p.fill('#find','业务分析')
        p.click('.cardOpen')
        expect(p.locator('.answer')).to_contain_text('OK model-x')
        p.click('#profile')
        expect(p.locator('#memory')).to_have_value('remember-my-markets')
        p.click('#close')
        p.locator('.shortcut').first.click()
        expect(p.locator('.stats button')).to_have_count(2)
        p.fill('#question','再见')
        p.click('#send')
        expect(p.locator('.stats button')).to_have_count(3)
        assert 'remember-my-markets' not in json.dumps(requests[-1])
        print('PASS agent creation, model selection, profile and file isolation, moving, archiving and restoring agents.')
        print('PASS browser configuration, test, tools, approval, model switching, session persistence, local API authentication, JSON and SSE.')
    finally:
        proc.terminate()
        mock.shutdown()
