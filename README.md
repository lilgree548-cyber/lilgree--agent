# LilGree

按用途管理你的 AI 智能体。桌面版和网页版共享工作台，支持为每个智能体单独设置模型、头像、指令、记忆和工作区。

## 下载 LilGree 0.4.0

| 系统 | 桌面安装包 | 启动方式 |
| --- | --- | --- |
| macOS · Apple 芯片 | [下载 Mac ZIP · 145 MB](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/v0.4.0/LilGree-0.4.0-macOS-arm64.zip) | 解压，将 LilGree.app 拖入「应用程序」并打开 |
| Windows 10 / 11 · x64 | [下载 Windows EXE · 116 MB](https://github.com/lilgree548-cyber/lilgree--agent/releases/download/v0.4.0/LilGree-0.4.0-Windows-x64-Setup.exe) | 双击安装，从桌面或开始菜单打开 |

相较 0.3.0，安装包体积在 Windows 上减少约 90%，Mac 上减少约 88%。这是安装文件大小的变化，实际内存和磁盘用量取决于所选模型。

安装前请关闭旧应用。两个版本均未使用开发者证书签名或公证，系统可能提示安全确认。请从[发行页](https://github.com/lilgree548-cyber/lilgree--agent/releases/tag/v0.4.0)下载并核对 SHA256SUMS.txt。网页版右上角也有下载入口。

**选择适合你的模型方式**

- **在线模型**　打开「模型连接」添加 API。支持 OpenAI 兼容接口、Responses、Claude、Gemini，以及 Ollama 和 LM Studio 的本机兼容接口。费用和数据政策由所选服务决定。
- **本机免费**　在「模型连接」中下载一次 Qwen3-1.7B Q4_K_M 权重（约 1.1 GB）。校验通过后可离线使用，无云端额度限制。模型空闲 2 分钟后休眠。可以选择原 0.3.0 完整包里的 `runtime/offline/model.gguf`，请保留被引用的文件。
- **离线安装**　[0.3.0 历史完整包](https://github.com/lilgree548-cyber/lilgree--agent/releases/tag/local-0.3.0)含模型，可供无法在应用内联网下载模型的用户提取旧版权重。旧版使用旧界面。

![LilGree 智能体工作台](local/docs/home.png)

## 使用工作台

- 按用途建立分组，拖动卡片改变分组。点击图钉将智能体置顶到所属分组。鼠标停留一秒即可查看职责、操作和快捷键说明。
- 在「… → 编辑智能体」上传本地头像。偏好设置支持深浅色、强调色、对话字号和发送快捷键。
- 在输入框旁点击回形针，支持拖放、多选和粘贴。每次最多 4 个附件，支持 UTF-8 文本、Markdown、CSV、JSON、代码及 JPG、PNG、WebP。文本文件最大 100 KB，图片最大 12 MB。发送前点击附件名可检查识别结果。
- Qwen3-1.7B 是文本模型。使用图片时，浏览器在本地用 Tesseract 识别中英文，内置模型只处理提取出的文字。对于照片、图表等视觉问题，请选择支持图片的外部模型。图片会在发送前压缩。历史只保存附件名称和回答，后续追问请按需重新附加。
- 从「插件中心」或对话输入框的插件按钮检索内容。结果须先预览并手动插入，再决定是否发送。应用不会自动代你发送消息或修改外部文件。

| 插件 | 可导入内容 | 访问方式 |
| --- | --- | --- |
| GitHub | 仓库名称、简介和链接 | 公开搜索免登录。访问自己的仓库时使用最小权限的访问令牌 |
| Notion | 页面标题、修改时间和链接 | 使用具有读取权限的集成令牌，将相关页面分享给该集成 |
| Slack | 消息片段、频道和链接 | 具有 `search:read` 权限的用户令牌 |
| Google Drive | 文件名、说明和链接 | 具有 `drive.metadata.readonly` 权限的 OAuth 访问令牌 |

## 账号与隐私

账号仅存在于当前安装或当前预览环境，不跨设备同步。访客工作区保留原有 0.3.0 数据。注册后进入独立的新工作区，退出后返回访客工作区。注册无需邮箱，不提供密码找回。密码经随机盐和 scrypt 处理，登录会话最长 12 小时。插件令牌仅在本次登录会话的内存中使用。

对话、偏好和文件存储在当前工作区。模型密钥默认不写入磁盘，若选择持久化则以明文保存。请勿上传数据目录。共享机器上的其他人可能读取访客资料和本机文件。服务适合个人使用，请勿把管理端口直接暴露在公网。使用外部模型会向相应供应商发送提问、上下文和选定附件。个人云预览只启用内置模型，避免在云端输入私人密钥或敏感数据。

## 从源码运行

需要 Node.js 24、npm、curl 和 tar。推荐使用上方桌面安装包。源码模式首次执行 `npm start` 会准备模型和运行引擎。

```sh
npm ci
npm ci --prefix local --ignore-scripts
npm run check
npm test
npm test --prefix local
npm start
```

只启动网页版时，在安装依赖后运行 `npm start --prefix local`，默认使用 http://127.0.0.1:4317 。如只连接自己的 API，可直接运行 `node local/server.js` 跳过模型下载。桌面原型的旧入口保留在 `npm run legacy`，数据与新工作台独立。更多信息见[本机工作台文档](local/)。

[0.4.0 构建与启动检查记录](https://github.com/lilgree548-cyber/lilgree--agent/actions/runs/51933851593) · [桌面打包脚本](.github/workflows/main.yml)会在 Windows 和 macOS 上构建并检查启动后的智能体卡片和推理引擎。模型和引擎许可见 [licenses](local/licenses/NOTICE.txt)。图片文字识别使用 [Tesseract.js](https://github.com/naptha/tesseract.js)。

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
