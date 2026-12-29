# 指尖练习 · GitHub Pages 发布包

这个文件夹里的内容**全部直接放在仓库根目录上传**即可，其中 `index.html` 只是用来把首页跳到 `typing.html`。当前版本 **v2.0.0**（新增扩展中心：游戏 / 自定义课程 / 数据报告 / 打字测试 / 小键盘 / 双拼；无账号、无社交、无比赛、无教师后台、无广告、无收费）。

| 文件 | 说明 |
|---|---|
| `index.html` | 入口跳转页（GitHub Pages 默认打开首页，靠它跳到 typing.html） |
| `typing.html` | 主程序（打字 + 零基础课堂 + 少儿编程 + 手机适配 + 系统更新 + 扩展中心入口），v2.0.0 |
| `extras.css` / `extras.js` | 扩展中心：游戏专区、自定义课程、数据报告、打字测试、数字小键盘、小鹤双拼 |
| `manifest.webmanifest` | 让浏览器识别为可安装应用 |
| `sw.js` | 离线缓存（Service Worker） |
| `version.json` | 版本号与更新说明（在线更新判断用） |
| `icon-192.png` / `icon-512.png` | 应用图标 |
| `使用说明.md` | 完整使用 + 发新版说明 |
| `如何发布到GitHubPages.md` | **上手就看这个**：从注册 GitHub 到上线网址的完整步骤 |
| `typing-v2.0.0.apk` / `typing-v1.8.0.apk` | 安卓离线安装包（可选；仓库根目录可直接下载） |
| `typing-pc-v2.0.0.zip` | Windows 电脑端（WebView2，绿色便携版；下载解压后运行 指尖练习.exe） |

👉 第一次发布：打开 `如何发布到GitHubPages.md`，照着第 0～4 步做，大约 10 分钟就能得到网址。

⚠️ 上传时请把这些文件（不含 APK 的站点文件共 12 个）**直接放到仓库根目录**，不要多套一层 `github-pages` 文件夹。
