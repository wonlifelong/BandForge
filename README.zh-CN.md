# BandForge 中文说明

BandForge 是一个独立、开源、本地优先的雅思学习工作台。支持资料库、听说读写练习、词汇复习、错题本、学习计划、学习分析和 AI 导师。

安装 Node.js 24 或以上版本，在目录运行 npm ci、npm run build、npm start，访问 http://127.0.0.1:8787。默认离线使用，无需 API 密钥。可复制 .env.example 为 .env，在本地服务器配置 OpenAI、DeepSeek 或兼容接口。密钥仅保存在本地服务端环境变量中。具体配置见 AI_PROVIDERS.md。

学习记录和导入资料保存在浏览器 IndexedDB；可以在资料库导出和恢复备份。外部 AI 音频、文本或图片处理需要授权。AI 评分属于非官方估计；不保证考试结果。当前完整中文界面、真实语音服务验证和高级发音评估仍有限。
## Windows 启动

双击 start-bandforge.cmd，首次运行会安装依赖并构建项目。保持启动窗口运行，在浏览器打开 http://127.0.0.1:8787 。关闭服务后，本地网页将无法连接。若已经构建，可直接运行 npm start。生产环境浏览器测试命令为 npm run e2e:production。
