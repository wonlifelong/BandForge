# IELTSForge 中文说明

IELTSForge 是一个独立、开源、本地优先的雅思学习工作台。支持资料库、听说读写练习、词汇复习、错题本、学习计划、学习分析和 AI 导师。

安装 Node.js 24 或以上版本，在目录运行 npm ci、npm run build、npm start，访问 http://127.0.0.1:8787。默认离线使用，无需 API 密钥。可复制 .env.example 为 .env，在本地服务器配置 OpenAI、DeepSeek 或兼容接口。密钥仅保存在本地服务端环境变量中。具体配置见 AI_PROVIDERS.md。

学习记录和导入资料保存在浏览器 IndexedDB；可以在资料库导出和恢复备份。外部 AI 音频、文本或图片处理需要授权。AI 评分属于非官方估计；不保证考试结果。当前完整中文界面、真实语音服务验证和高级发音评估仍有限。
## Windows 启动

双击 start-ieltsforge.cmd，首次运行会安装依赖并构建项目。保持启动窗口运行，在浏览器打开 http://127.0.0.1:8787 。关闭服务后，本地网页将无法连接。若已经构建，可直接运行 npm start。生产环境浏览器测试命令为 npm run e2e:production。
## 在线版

访问 https://wonlifelong.github.io/IELTSForge/ 。公开网页默认提供离线学习和 Mock AI，资料与学习记录保存在访问者当前浏览器的 IndexedDB。GitHub Pages 采用独立 HTTPS 来源，与本地版本的数据隔离；如需迁移，在原版本导出备份并于目标版本恢复。

可选真实 AI：从仓库下载本地后端，复制 .env.example 为 .env，配置 AI_PROVIDER、AI_API_KEY 及随机 IELTSFORGE_PAIRING_TOKEN（至少 24 字符），启动 npm start。打开网页 Settings，输入本机 http://127.0.0.1:8787 与配对令牌，连接后选择 Configured backend。配对令牌只保留在本次网页内存中，刷新需重新连接。API 密钥始终在本地服务端。浏览器可能要求允许本地网络访问；若浏览器阻止连接，可使用本地网页。公开 Pages 不存储共享 API 密钥或提供共享付费服务。
## 在线版实际验证

GitHub Pages 在线浏览器测试可运行 npm exec playwright test -- --config playwright.pages.config.ts。真实断网测试通过浏览器 Service Worker 缓存，检查离线写作与词汇复习。可选的本地后端配对验证使用 node tests/pages-pairing-smoke.mjs，它在隔离浏览器中显式授权本地网络权限，并使用 Mock 服务测试完整请求链路。真实付费 AI 服务仍需用户自己的 API 密钥。
## 改名与数据兼容

IELTSForge 原名 BandForge。新网址为 https://wonlifelong.github.io/IELTSForge/ 。与旧网页共用浏览器来源及原有 IndexedDB 数据库、数据结构和备份格式；在同一浏览器配置中打开新网址即可读取已有学习记录。原 localhost 数据和旧备份文件仍兼容，原有 BANDFORGE_PAIRING_TOKEN / BANDFORGE_ORIGINS 配置继续有效。此前安装的 PWA 快捷方式若指向旧网址，可在新网址重新安装。
