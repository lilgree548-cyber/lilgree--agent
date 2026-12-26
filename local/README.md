# LilGree · 本机网页版

一个在本机运行的中文 Agent Harness。可以把不同供应商、代理网关和本地推理服务放在同一张模型列表里，在一段对话中切换使用。底层使用 [Pi AI 与 Pi Agent Core](https://github.com/earendil-works/pi)，应用层负责连接管理、会话、权限、个人指令和工作区。

## 下载安装

| 系统 | 下载 | 启动方式 |
| --- | --- | --- |
| Windows 10 / 11 x64 | [Windows 安装程序](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/LilGree-0.3.0-Windows-x64-Setup.exe) | 双击安装，打开桌面上的 LilGree |
| macOS 13.5 及以上 · Apple 芯片 | [Mac 完整版](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/LilGree-0.3.0-macOS-arm64.zip) | 解压后双击 Start.command |
| Linux、Intel Mac 或开发者 | [源代码](https://github.com/lilgree548-cyber/lilgree--agent/releases/tag/local-0.3.0) | 安装 Node.js 24，按下文从源码运行 |

两个完整包均包含 Node.js、llama.cpp 和 Qwen3-1.7B 量化模型（约 1.1 GB），推荐 8 GB 内存和 3 GB 可用磁盘空间。Windows 安装包未进行代码签名，Mac 启动脚本未公证，系统可能提示安全确认。请核对下载来源和 [SHA-256 校验值](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/SHA256SUMS.txt)。

**第一次使用**　启动后浏览器会打开 [本机工作台](http://127.0.0.1:4317)。点击一个智能体直接提问。默认使用「本机免费/Qwen3-1.7B」，无需注册、联网或 API Key。首次请求会加载模型。已有模型偏好会保留，可手动切换。使用期间保留终端窗口，按 Ctrl+C 停止服务。

每位用户独立在自己的电脑上运行服务。对话和配置在本机保存。使用远程模型时，输入、近期对话、指令、记忆和工具读取到的内容会发送到选定的模型服务商。请勿把本机管理端口开放到互联网。

[查看模型配置界面](docs/provider.png) · [查看对话界面](docs/chat.png)

![首页](docs/home.png)

## Windows 安装版

适用于 x64 版本的 Windows 10 和 Windows 11。安装前请关闭旧版及其终端窗口。安装程序仅为当前用户安装，默认目录为 `%LOCALAPPDATA%\Programs\LilGree`，并创建桌面和开始菜单快捷方式。默认用户数据位于 `%LOCALAPPDATA%\LilGree\data`。可从系统「设置 → 应用」卸载。卸载会保留用户数据。

## Apple 芯片 Mac 便携版

适用于 macOS 13.5 或更新的 M 系列 Mac。下载完整包，解压后双击 `Start.command`，启动器使用随包附带的 Node.js 24.22.3 和依赖打开默认浏览器。使用期间保留终端窗口，结束时按 Control+C。脚本未经过 Apple 公证，系统可能提示安全确认。详见 [使用说明](使用说明.txt)。

旧版 Lattice 用户请先关闭旧服务。若新版数据目录尚未使用，启动器会自动沿用原来的 `~/Library/Application Support/Lattice/`，也支持启动器同级的旧 `.lattice` 目录。

通过便携版启动器运行时，数据保存到 `~/Library/Application Support/LilGree/`。当启动器同级已有 `.lilgree/state.json` 时会优先使用该旧目录。自定义环境变量 `LILGREE_HOME` 的优先级最高。旧版用户请先关停旧服务并备份原有数据，将原 `.lattice` 文件夹复制到新启动器旁，避免覆盖已有文件。首次读取旧版数据时，LilGree 将继承原有指令、记忆、历史和文件。其他角色从空白记忆与对话开始。

## 分组管理

- 首次运行提供日常生活、研究与开发、内容创作三个示例分组和八个可编辑的角色。点击分组名筛选，箭头可收起。支持按名称、职责、分组或指定的默认模型搜索。右上角可在列表与卡片之间切换。
- 点击「新建分组」，再点击该组右侧的「＋」创建智能体。已创建的角色可直接拖到目标分组，也可以通过卡片菜单移动。删除分组只把成员移至「未分组」。
- 每个智能体可设置自己的头像、职责简介、默认模型、专属指令和手工记忆。职责简介用于显示，行为要求应写在指令中。供应商连接和密钥全局复用。自动选择模式使用该智能体在当前浏览器上次选择的模型或列表中首个模型。指定默认模型后，新开或重新打开对话会优先使用它，聊天中仍可临时切换。
- 卡片菜单可复制、归档、恢复。复制时不携带记忆、文件和对话。点击智能体会打开它最近的一段对话，左侧可重命名、删除、切换对话。点击「＋」或按 Command+K 开新对话。
- 移组不会改变记忆和文件的归属。各智能体独立调用模型，不自动互发任务。归档会保留所有内容。分组服务于同一用户，不属于多用户权限控制。

![智能体编辑界面](docs/edit.png)

## 从源码启动

1. 本机网页版源码位于仓库的 `local/` 目录。安装 [Node.js](https://nodejs.org/) 24 LTS（含 npm），解压整个目录。
2. Windows 双击 `Start.cmd`。macOS 在 local 目录运行 `sh Start.command`，Linux 同样适用。源码首次运行需联网下载依赖。Windows x64、macOS arm64 与 Linux x64 会自动下载并校验引擎和模型，需有 curl 和 tar。Windows 源码模式使用上游引擎，可能需要 VC++ 运行库。其他平台请自行连接 API。仅使用自配服务时可跳过模型下载，安装依赖后直接运行 node server.js。也可在 local 目录手动执行以下命令。

   ```sh
   npm ci --ignore-scripts
   npm start
   ```

3. 打开 <http://127.0.0.1:4317>。停止服务按 Ctrl+C。端口被占用时，设置环境变量 `PORT` 后运行 `npm start`，以终端实际打印的地址为准。

进入任一智能体后点击「工具演示」可验证 Agent 调用时间工具并回填结果。这个演示使用固定脚本，不调用真实模型，不会把示例对话带入真实模型。使用内置模型时直接输入问题即可。

## 内置模型

[Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B) 采用 Apache 2.0 许可。内置 Unsloth 的 Q4_K_M 量化版，由 llama.cpp b13718 执行。来源和许可详见 [licenses](licenses/NOTICE.txt)。模型在首次提问时启动，仅监听本机随机端口，使用随机临时凭证，空闲十分钟后休眠。离线推理无云端费用和每日限额，性能受设备限制，复杂推理、事实和工具选择可能出错。不会自动切换到外部服务。

## 可选配置其他模型

1. 在工作台左下角打开「模型连接」，选供应商模板。自建或中转服务可选「自定义」，手动指定协议和 Base URL。请核对域名，密钥仅用于你信任的端点。模型订阅未必包含 API 额度。
2. 输入 API Key，点「获取模型列表」并从下拉框添加模型。也可以手填模型 ID，用英文逗号分隔。要填供应商控制台中的精确标识。列表仅取接口返回的第一页，可能包含无权限或无法对话的模型。
3. 点「测试连接」，会给第一个模型发送简短文本请求，可能产生费用。收到回复后点「保存并使用」。重复此步骤可添加不同连接，同一平台的不同账号请使用不同连接名。
4. 点击输入框左下角的模型名即可切换。切换后首次发送前会提示近期对话将发给新模型。要隔开两个任务，请新建对话。

| 接口或模板 | Base URL 示例 | 协议 |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` | 默认 Responses，也可选 Chat Completions |
| DeepSeek | `https://api.deepseek.com` | Chat Completions |
| Anthropic | `https://api.anthropic.com` | Messages，自动追加 /v1/messages |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta` | GenerateContent |
| 通义千问（中国内地） | `https://dashscope.aliyuncs.com/compatible-mode/v1` | Chat Completions |
| 月之暗面、智谱、硅基流动、OpenRouter | 选择对应模板后核对地区和账号的地址 | Chat Completions |
| Ollama | `http://127.0.0.1:11434/v1` | Chat Completions，需先启动服务并安装模型 |
| LM Studio | `http://127.0.0.1:1234/v1` | Chat Completions，需先启动本地服务器并加载模型 |
| 自定义网关、vLLM 或 LiteLLM | 按服务文档填写，通常以 /v1 结尾 | 以服务实际支持的协议为准 |

本机回环地址支持 HTTP 和空密钥，推理时无密钥会发送占位值 `local`。其他地址必须使用 HTTPS 和密钥。连接地址无需带 `/chat/completions`、`/responses` 或 `/messages`。更改地址或协议后需重新输入密钥。

## 让它处理文件

点击「工作区」导入一份不含敏感信息的 UTF-8 文本，单个文件上限 100 KB。可用 md、txt、json、csv、log、yaml、yml、ts、js、py、html、css。仅支持单层文件名，推荐使用字母、数字、中文和下划线。

| 模式 | 权限 | 建议测试 |
|---|---|---|
| 聊天 | 默认关闭工具 | 要求模型给出项目计划 |
| 只读 | 查询时间、列出和阅读工作区文件 | 让模型读会议记录，按负责人整理待办 |
| 智能体 | 只读权限加新建文件，每次弹窗确认，超时 120 秒自动拒绝 | 要求把待办写入一个新文件，检查预览后批准 |

LilGree 使用数据目录的 `files/`，其他智能体分别使用 `agents/<ID>/files/`。只有同一智能体的对话会共用其文件。模型不能覆盖已有文件。点击文件名预览、下载。打开只读或智能体模式后，工具读取的内容会发送给当前供应商。文件内容可能包含不可信指令，请检查写入预览。停止生成不会回滚已批准的写入。

「指令与记忆」可以手工维护角色、长期偏好和工作背景，合计最多 8000 字符，每轮发送给模型。近期上下文最多保留最近 20 轮、约 18000 字符的完整问答，更早内容仍可在本地查看。跨轮保留最终文本，模型内部推理和原始工具结果不会重新发送。需要精确复用文件内容时请让模型重新读取。

## 可选的本机 API

若希望其他本机程序使用已配置的模型，启动前设置至少 16 字符的随机 `LILGREE_TOKEN`，它独立于供应商密钥。此接口默认关闭。下例适合 macOS 或 Linux，在同一终端运行。把生成的令牌仅提供给受信任的本机客户端。

```sh
export LILGREE_TOKEN="$(node -p "require('node:crypto').randomBytes(32).toString('hex')")"
npm start
```

在有相同环境变量的终端查询模型，再把下例的 `连接名称/模型ID` 替换为返回的完整 id。

```sh
curl -H "Authorization: Bearer $LILGREE_TOKEN" http://127.0.0.1:4317/v1/models

curl http://127.0.0.1:4317/v1/chat/completions \
  -H "Authorization: Bearer $LILGREE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model":"连接名称/模型ID","messages":[{"role":"user","content":"你好"}],"stream":false}'
```

提供 OpenAI 风格的文本子集，支持可选首条 system、交替的 user 和 assistant 文本、流式 SSE 及普通 JSON。此入口不加载网页会话、个人指令、记忆和工作区，不接受外部工具。其他生成参数如 temperature、max_tokens 尚未透传，内置模型的上下文窗口为 16384 tokens，输出上限为 2048 tokens，其他模型的输出上限为 4096 tokens。使用该令牌的程序能调用所有已配置模型并产生费用。

## 隐私和使用边界

- 服务只监听本机回环地址。网页管理界面适用于可信的单用户电脑，同机其他进程也可能访问管理接口。不要暴露到公网、共享主机或反向代理。
- 默认只将供应商密钥保存在运行进程中，关闭服务后需补填。勾选保存后密钥会以明文写入数据目录的 `state.json`。连接信息、对话、工具结果摘要和手工记忆也保存在该文件。不要上传或共享任何本地数据目录。可用 `LILGREE_HOME` 指向独立的私有目录，避免多进程共用。
- 当前版本面向文本任务，要求上游支持流式响应。使用文件工具还要求模型支持函数调用。每次最多 8 轮模型调用、16 次工具执行，任务超时 5 分钟。用量取自供应商回传，以供应商账单为准。
- 仅提供受限的本地文件工具和时间工具。未实现终端执行、浏览器控制、MCP 扩展、自动长期记忆、后台定时任务或多用户隔离。

## 排错和验证

- **401 或 403** 请核对密钥、项目、地区和模型权限。网页会员登录凭证通常无法用作 API Key。
- **404** 核对协议和地址，检查是否重复填写 /v1。若只有模型列表报错，尝试手动填写模型 ID。
- **聊天成功、工具失败** 切换回聊天模式，检查该模型和中转服务是否同时支持流式输出和工具调用。连接测试只验证文本。
- **上下文超限** 用新对话并缩短输入。对小上下文模型应分段处理文件。
- `npm test` 用本机模拟供应商验证四类流式协议、跨模型历史、工具回填、文件审批、凭证复用边界及路径限制。可选的 `python test/browser.py` 需要 Python Playwright 和 Chromium，可通过 `CHROMIUM_PATH` 指定浏览器可执行文件。测试会自动启动独立临时服务，无需真实密钥。
- 在 Linux、Node.js 24 和 Chromium 上验证了本机模型对话和模拟 API。0.3.0 的公开成品通过了 GitHub Actions 原生测试。[Windows Server 2022](https://github.com/lilgree548-cyber/lilgree--agent/actions/runs/51899788310) 静默安装 EXE，[macOS 15](https://github.com/lilgree548-cyber/lilgree--agent/actions/runs/51899791144) 解压 ZIP。两者均校验下载文件并使用包内运行环境完成了无需密钥的中文对话。测试未覆盖桌面双击、安全提示和付费 API。

## 扩展入口

- `models.js` 注册协议、处理密钥与模型发现。新增兼容网关通常只需在界面配置。要加入模板，编辑 `web/app.js` 中的 presets。
- `agent.js` 使用 Pi Agent Core 执行多轮工具循环，维护工具定义、历史裁剪和调用次数上限。
- `roster.js` 处理分组、角色配置、旧版迁移和连接变更。
- `server.js` 处理本机 API、会话、文件和审批。网页源码在 `web/`，无需前端构建。


## 构建 Windows 安装程序

在 Linux 安装 Node.js 24、npm、NSIS 3.11 或更新版、curl、unzip 与 coreutils，在 `local/` 目录执行 `sh packaging/build-windows.sh`。脚本从 Node.js 官方站点下载并校验 x64 运行环境，按锁文件安装依赖并在 `dist/` 生成安装程序。构建不复制开发者的用户数据。

## 使用与第三方组件

LilGree 可公开下载并在本机运行。依赖库和 Node.js 运行环境受各自许可条款约束，详见 [第三方声明](THIRD_PARTY_NOTICES.txt) 和发布包随附的许可证文件。
