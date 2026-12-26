**Windows 和 Mac 完整包都已内置 Qwen3-1.7B（Q4_K_M）、llama.cpp 和 Node.js。** 下载一次即可断网聊天，无需注册、共享密钥或单独下载模型。推荐 8 GB 以上内存及 3 GB 可用磁盘空间。

LilGree 本机网页版是在自己电脑上运行的中文智能体工作台。支持按用途分组、为各个智能体指定模型、维护独立的指令、记忆、工作区和对话记录。

## 下载与启动

- **Windows 10 / 11 x64**　下载 `LilGree-0.3.0-Windows-x64-Setup.exe`，双击安装后从桌面或开始菜单打开。
- **macOS 13.5 及以上，Apple 芯片**　下载 `LilGree-0.3.0-macOS-arm64.zip`，完整解压后双击 `Start.command`。
- **其他平台**　使用下方 Source code 包，安装 Node.js 24 后在源码包的 `local/` 目录执行 `npm ci --ignore-scripts` 和 `npm start`。

Windows 与 Mac 完整包内置 Node.js。安装程序未签名，Mac 启动脚本未公证。下载前请确认仓库来源，校验值见 SHA256SUMS.txt。

## 首次使用

启动后打开 http://127.0.0.1:4317 。点任一智能体，直接输入问题。首次加载模型可能需要一点时间。已有用户可从输入框下方选择「本机免费/Qwen3-1.7B」。小模型可能答错，请核对重要信息。

请下载 EXE 或 macOS-arm64.zip。GitHub 自动生成的 Source code 包仅含源码，首次启动需联网获取依赖和模型。模型按 Apache 2.0 许可分发，详见随包 licenses 文件夹。

个人设置和对话存储在本机。远程推理会向所选服务商发送任务上下文。请勿公开本机管理端口。发布包不含任何用户的 API Key 或模型额度。
