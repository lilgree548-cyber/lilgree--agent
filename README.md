# LilGree Agent 🤖

**你的专属桌面 AI Agent** — 多模型 API、分组管理多 Agent、真实工具调用 harness，Windows / macOS 双平台，任何人都可以免费下载使用。

*Your own desktop AI agent — multi-model APIs, grouped agents, a real tool-calling harness. Free for anyone to download (Windows & macOS). MIT licensed.*

## ⬇️ 下载安装 / Download

### 0.3.0 · 内置免费模型的本机网页版

**只需下载下表中的一个完整包。** 每个包约 1.2 GB，已包含 Qwen3-1.7B、llama.cpp 和 Node.js。第一次打开就能在本机聊天，无需联网、注册、填写密钥或另装 Ollama。推理使用你电脑的内存和算力，没有云端配额或到期日。

建议使用 8 GB 或更多内存，预留 3 GB 磁盘空间。首次发送时会加载模型。小模型适合问答、改写和整理，重要事实和工具结果请核对。

| 系统 | 下载 | 怎么打开 |
| --- | --- | --- |
| Windows 10 / 11 x64 | [下载安装程序（EXE）](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/LilGree-0.3.0-Windows-x64-Setup.exe) | 双击安装，从桌面或开始菜单打开 LilGree |
| macOS 13.5 及以上 · Apple 芯片 | [下载完整包（ZIP）](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/LilGree-0.3.0-macOS-arm64.zip) | 解压，双击 `Start.command` |

启动后在浏览器打开 [本机工作台](http://127.0.0.1:4317)，点任意智能体，输入问题并发送。新用户默认使用「本机免费/Qwen3-1.7B」。已有用户可从输入框下方切换模型。只有想添加其他服务时才需要「模型连接」。

Windows 安装包未签名，Mac 启动脚本未公证。请核对下载来源和 [校验值](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/local-0.3.0/SHA256SUMS.txt)。

本机网页版与 Electron 桌面版各自保存数据。网页版提供独立的智能体记忆和文件工作区，默认仅在进程内使用密钥，可选明文保存。下文的系统钥匙串、计算器和快捷键说明适用于 Electron 桌面版。

[本机网页版使用说明与源码](local/) · [版本详情](https://github.com/lilgree548-cyber/lilgree--agent/releases/tag/local-0.3.0) · [全部发行版本](https://github.com/lilgree548-cyber/lilgree--agent/releases)

![LilGree 本机网页版](local/docs/home.png)

### Electron 桌面版

桌面版的 Windows 文件名包含 `Windows-x64.exe`，macOS 通用安装包的文件名包含 `macOS-universal.dmg`。可在 [版本列表](https://github.com/lilgree548-cyber/lilgree--agent/releases) 查看已发布的附件。

仓库中的 Electron 源码也已接入本机模型。下载已内置模型的成品请使用上面的 0.3.0 两个链接。

## ✨ 功能

- **多模型 API**：🆓 免 Key 免费通道（下载直接用）+ 本地 Ollama（长期不限量）+ 免费领 Key 的 Google Gemini / Groq / OpenRouter，加上 OpenAI、DeepSeek、xAI Grok、Moonshot Kimi、Anthropic Claude 与任意自定义 OpenAI 兼容端点。流式输出、模型自由切换。
- **Agent Harness**：完整的 模型 ⇄ 工具 循环（function calling），内置工具：计算器、当前时间、网页抓取、工作区文件列/读/写（**写文件必须经你在界面上批准**）。可设工具调用上限、有停止按钮、显示 token 用量、错误直接呈现。
- **分组管理（借鉴 Grokbot 的组织方式）**：左侧「分组 → Agent → 对话」三级结构。每个 Agent 独立人设（系统提示词）、头像、颜色、供应商/模型、温度、工具开关。对话可新建/重命名/删除/搜索/导出 Markdown，设置可导入导出（不含 Key）。
- **UI**：借鉴 Apple 的清爽与 Google Material 的层级感——毛玻璃侧边栏、圆角卡片、明暗主题、Markdown + 代码块一键复制、快捷键（Ctrl/⌘+K 搜索、Ctrl/⌘+N 新对话）。
- **本地优先**：对话与设置只存本机；API Key 用系统钥匙串加密（Electron `safeStorage`），永不上传、永不进仓库。

## 🆓 免费模型（下载直接用，不用花钱）

两种前端共用 [本机推理代码](local/offline.cjs)。默认使用 [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B) 的 [Unsloth Q4_K_M 量化版](https://huggingface.co/unsloth/Qwen3-1.7B-GGUF)，由 [llama.cpp](https://github.com/ggml-org/llama.cpp) 在本机运行。许可证见 [licenses](local/licenses)。使用外部 API 时，对话内容会发送给相应服务。Electron 的网页工具会单独联网。

| 路线 | 怎么用 | 限制 |
|---|---|---|
| **内置 Qwen3（默认）** | 进入智能体直接提问 | 离线推理，无每日限额，速度随设备而异 |
| **Pollinations（可选）** | 在桌面版选择在线免费，模型 `openai-fast` | 匿名限流：同一时间 1 个请求、两次间隔至少约 45 秒、每天最多约 100 次、回复较短；排队时可能等较久；尽力而为服务、**无可用性保障**，哪天停了不奇怪；此通道不启用工具调用 |
| **Ollama 本地**（长期不限量） | [ollama.com](https://ollama.com) 装 Ollama → 终端 `ollama pull qwen2.5:1.5b` → 应用里选「Ollama 本地」（设置里有「🔍 检测本地 Ollama」按钮） | 完全免费、离线、不限量、数据不出本机；需下载模型，速度/智力取决于你的电脑 |
| **免费领 Key 升级** | 设置里点「免费领 Key」注册后粘贴保存 | 见下表，模型更强、限流更宽松 |

| 免费 Key 方案 | 特点 | 领 Key | 额度/注意 |
|---|---|---|---|
| **Google Gemini** ⭐推荐 | 免费档最强，`gemini-2.5-flash` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | Flash 模型每日免费额度；⚠️ 免费档数据会被 Google 用于改进产品，敏感内容慎用 |
| **Groq** | 速度最快，`openai/gpt-oss-120b` | [console.groq.com/keys](https://console.groq.com/keys) | 免费档有每分钟/每日请求上限，超限稍等即可 |
| **OpenRouter** | 免费模型最多，`openrouter/free` 路由 | [openrouter.ai/keys](https://openrouter.ai/keys) | 只用带 `:free` 的模型才不花钱，约 20 次/分钟、50 次/天；免费名单会轮换，失效去 [openrouter.ai/models](https://openrouter.ai/models) 筛 Free 换新模型 ID 填到顶部模型框 |

额度与模型名单以各官网为准、会变动；模型 ID 都能在应用顶部模型框里改。

## 🔑 配置真实模型

打开左下角「⚙️ 设置 / API Keys」，填入任意一家的 Key 保存，再在顶部切换供应商和模型即可：

| 供应商 | 申请地址 | 默认 Base URL |
|---|---|---|
| OpenAI | platform.openai.com | `https://api.openai.com/v1` |
| DeepSeek | platform.deepseek.com | `https://api.deepseek.com/v1` |
| xAI Grok | console.x.ai | `https://api.x.ai/v1` |
| Moonshot Kimi | platform.moonshot.cn | `https://api.moonshot.cn/v1` |
| Anthropic Claude | console.anthropic.com | `https://api.anthropic.com` |
| Google Gemini 🆓 | aistudio.google.com/apikey | `https://generativelanguage.googleapis.com/v1beta` |
| Groq 🆓 | console.groq.com/keys | `https://api.groq.com/openai/v1` |
| OpenRouter 🆓 | openrouter.ai/keys | `https://openrouter.ai/api/v1` |
| 免费通道（免 Key 🆓） | 无需注册 | `https://text.pollinations.ai` |
| Ollama（本地 🆓） | ollama.com | `http://localhost:11434` |

## 🏗️ 架构

```mermaid
flowchart LR
  UI[Renderer UI<br/>分组/Agent/对话] -- IPC --> Main[Electron 主进程]
  Main --> Harness[Agent Harness<br/>工具循环 · 上限 · 停止]
  Harness --> P1[OpenAI 兼容<br/>OpenAI/DeepSeek/Grok/Kimi/Groq/OpenRouter/自定义]
  Harness --> P2[Anthropic Claude]
  Harness --> P3[Google Gemini]
  Harness --> P4[Ollama 本地]
  Harness --> P6[本机免费 Qwen3 / llama.cpp]
  Harness --> P5[免费通道 Pollinations 免Key / 演示 Mock]
  Harness --> Tools[工具: 计算器/时间/网页/文件<br/>写文件需用户批准]
  Main --> Store[(本地 data.json<br/>Key 钥匙串加密)]
```

源码 ZIP 和 git clone 只包含代码、模型来源、校验值及许可证。Windows x64、Apple 芯片 Mac 和 Linux x64 从源码首次执行 npm start 时会联网获取并校验模型和引擎。完整安装包可直接离线运行。

## 🛠️ 本地开发

```bash
npm ci
npm test          # harness / 工具 / 供应商单元测试
npm run check     # 语法检查
npm start         # 启动桌面应用
npm run dist:win  # 打 Windows 安装包（需在 Windows 上）
npm run dist:mac  # 打 macOS 安装包（需在 macOS 上）
```

推送 `v*` 标签会触发 GitHub Actions 在 Windows + macOS 上自动构建并把安装包挂到 Release。

## 🔒 安全说明

- API Key 仅存本机并经系统钥匙串加密；无钥匙串的环境会明确提示降级存储。
- 文件工具被限制在应用工作区目录内，路径穿越会被拒绝；写入前必须经用户批准。
- 渲染进程开启 contextIsolation + sandbox，无 Node 权限。
- 请勿把自己的 Key 分享给任何人；本项目不会收集任何数据。

## 🙏 调研与致谢 / Research credits

设计思路参考了这些优秀开源项目（**未复制其代码或素材**，本仓库为原创实现，MIT 发布）：

- [Cherry Studio](https://github.com/CherryHQ/cherry-studio)（AGPL-3.0）— 多模型桌面客户端的组织方式
- [LobeHub / LobeChat](https://github.com/lobehub/lobehub)（社区许可）— Agent 工作区与分组管理
- [Open WebUI](https://github.com/open-webui/open-webui)（品牌条款许可）— 本地优先的聊天体验
- [AnythingLLM](https://github.com/Mintplex-Labs/anything-llm)（MIT）、[Jan](https://github.com/janhq/jan)（Apache-2.0）、[LibreChat](https://github.com/LibreChat-AI/LibreChat)（MIT）— 本地/自托管与多供应商模式
- Apple Human Interface Guidelines 与 Google Material Design — 视觉层级、毛玻璃、圆角与阴影的审美参考（未使用其 Logo 或素材）

详见 [docs/RESEARCH.md](docs/RESEARCH.md)。

## 📄 License

[MIT](LICENSE) © 2026 gree
