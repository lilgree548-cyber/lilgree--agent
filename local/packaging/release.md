LilGree 本机网页版是在自己电脑上运行的中文智能体工作台。支持按用途分组、为各个智能体指定模型、维护独立的指令、记忆、工作区和对话记录。

## 下载与启动

- **Windows 10 / 11 x64**　下载 `LilGree-0.2.0-Windows-x64-Setup.exe`，双击安装后从桌面或开始菜单打开。
- **macOS 13.5 及以上，Apple 芯片**　下载 `LilGree-0.2.0-macOS-arm64.zip`，完整解压后双击 `Start.command`。
- **其他平台**　使用下方 Source code 包，安装 Node.js 24 后在源码包的 `local/` 目录执行 `npm ci --ignore-scripts` 和 `npm start`。

Windows 与 Mac 完整包内置 Node.js。安装程序未签名，Mac 启动脚本未公证。下载前请确认仓库来源，校验值见 SHA256SUMS.txt。

## 首次使用

启动后打开 http://127.0.0.1:4317 。点击「模型连接」选择供应商、填写自己的 API Key、添加模型并测试。也可以使用本机的 Ollama 或 LM Studio。未配置模型时可先使用「离线试跑」。

个人设置和对话存储在本机。远程推理会向所选服务商发送任务上下文。请勿公开本机管理端口。发布包不含任何用户的 API Key 或模型额度。
