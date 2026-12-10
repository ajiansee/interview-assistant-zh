# 中文面试助手

基于 Cheating Daddy v0.8.0 的 Windows 桌面版。支持手动收题、英文语音转写、文字提问、截图分析和中英双语回答。窗口支持系统截图和普通窗口层级。

## 启动

安装 Node.js 22 与 npm。在仓库根目录执行：

```powershell
npm ci
npm start
```

打开首页选择服务，在软件里填写相应平台的 API 密钥。在帆软模式下，首次语音提问会准备 whisper.cpp 和 tiny.en；首次下载需要网络，后续在本机转写。平台接收识别文字、检索到的材料和会话上下文。选择官方 OpenAI 模式时，录音发给官方转写服务。模型可用性取决于平台授权。

## 使用

面试场景点「开始听题」，在对方问完后点「结束并回答」。读答案期间收音不会产生新题。也可手动输入并按 Enter。使用手机面试时，请开免提并选择电脑麦克风。

## 私人知识库

在仓库根目录建立「知识库/面试速查.md」，或将环境变量 INTERVIEW_REFERENCE_FILE 指向已有文件。保留原电脑资料时可在启动前运行：

```powershell
$env:INTERVIEW_REFERENCE_FILE = 'D:\AI\ai桌面自动回复\知识库\面试速查.md'
```

Markdown 的二级或三级标题用 F01、F02 等标记经历，用 Q01、Q02 等标记练习素材，编号后留一个空格。经历正文可写中英文事实，练习正文可用「记忆词」和「EN」开头。助手按现场问题检索相关片段并组织回答。

## 来源与许可

上游为 [sohzm/cheating-daddy](https://github.com/sohzm/cheating-daddy)。此版本增加中文界面、手动收题、知识库和云端回答适配。许可证见 [LICENSE](LICENSE)，上游说明见 [UPSTREAM.md](UPSTREAM.md)。
