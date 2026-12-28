# 如何把「指尖练习」发布到 GitHub Pages（零基础图文步骤）

> 目标：把 `typing.html` 变成一个手机、电脑都能打开的网址，例如
> `https://你的用户名.github.io/typing/`
> 上线后自带 HTTPS，所以「📲 安装到桌面（PWA）」和「在线检查更新」都会生效。

---

## 0. 先准备（3 分钟）

1. 打开 <https://github.com> ，点右上角 **Sign up** 注册账号（已有账号直接 **Sign in**）。
   - 用户名设短一点的英文/数字，比如 `xiaoming`，以后网址里会用到。
2. 记住你的用户名，下面写成 `<用户名>`。
3. 把 `typing-github-pages.zip` 解压出来，得到 `github-pages` 文件夹，里面有 9 个文件。

---

## 1. 新建仓库（Repository）

1. 登录后点右上角 **+** → **New repository**。
2. 填写：
   - **Repository name**：`typing`（可自定，英文小写，别用中文和空格）
   - **Public**：必须选 **Public**（免费账号的 GitHub Pages 只对公开仓库开放）
   - **Add a README file**：可以不勾
   - 其他保持默认
3. 点绿色按钮 **Create repository**。

---

## 2. 把 9 个文件上传到仓库根目录

### 方法 A：网页上传（推荐，最简单）

1. 在新建好的仓库页面，点 **Add file** → **Upload files**。
2. 打开电脑上解压出的 `github-pages` 文件夹，**全选里面 9 个文件**（注意：不要把文件夹本身拖进去，只拖文件），拖到网页的上传区域。
   - 如果浏览器不支持拖，点 **choose your files** 手动选。
   - 若某个 `.md` 文件没显示，把文件选择窗口右下角改成「所有文件」。
3. 等文件列表显示完 → 页面下方 **Commit changes** 区域保持默认 → 点绿色 **Commit changes**。
4. 上传完成后，仓库根目录应能看到：`index.html`、`typing.html`、`manifest.webmanifest`、`sw.js`、`version.json`、`icon-192.png`、`icon-512.png`、`使用说明.md`、`如何发布到GitHubPages.md`、`README.md`。

> ⚠️ 关键：文件必须在**仓库根目录**，不能多套一层 `github-pages` 文件夹。
> 如果你不小心建成了 `typing/github-pages/typing.html`，网页会 404。

### 方法 B：让 Git 命令行上传（会用 Git 的话更快）

在解压出来的 `github-pages` 文件夹里打开终端（Windows 可在地址栏输入 `cmd` 回车），执行：

```bash
git init
git add .
git commit -m "first release: typing trainer"
git branch -M main
git remote add origin https://github.com/<用户名>/typing.git
git push -u origin main
```

推送时会弹窗要 GitHub 账号密码 —— 现在必须用 **Personal Access Token** 当密码：
GitHub → 右上头像 → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token →
勾 `repo` → 生成后复制那串字符串，粘贴到密码位置。

---

## 3. 打开 GitHub Pages 开关

1. 在仓库页顶部点 **Settings**（设置）。
2. 左侧菜单点 **Pages**。
3. **Source** 选 **Deploy from a branch**。
4. **Branch** 选 **main**，文件夹选 **/ (root)** → 点 **Save**。
5. 等 1～2 分钟，刷新这个 Pages 页面，顶部会出现：
   `Your site is live at https://<用户名>.github.io/typing/`

---

## 4. 访问你的应用

- 电脑：打开 `https://<用户名>.github.io/typing/`
  → `index.html` 会自动跳到 `typing.html`，直接进主界面。
- 也可以直接开 `https://<用户名>.github.io/typing/typing.html`
- 手机：用浏览器打开同一个网址。

手机建议再「装成 App」：

| 系统 | 做法 |
|---|---|
| Android Chrome | 页面里点「📲 安装」，或菜单 → 安装应用 / 添加到主屏幕 |
| iPhone Safari | 底部「分享」→ 添加到主屏幕 |
| 电脑 Chrome / Edge | 地址栏右侧的安装图标，或页面里点「📲 安装」 |

---

## 5. 以后怎么更新（发新版）

改完内容后，三步走（也写在 `使用说明.md` 第 7 节）：

1. 在 `typing.html` 顶部找到 `var APP_VERSION = '1.5.0';` → 改成 `'1.5.1'`（或 `'1.6.0'`），
   并在紧邻的 `CHANGELOG` 数组最前面加一条这次的更新说明。
2. 打开 `version.json` → 把 `"version"` 改成同样的新版本号，`"date"` 填今天，`"notes"` 写上更新内容。
3. 打开 `sw.js` → 把 `const CACHE = 'typing-app-v3';` 改成 `'typing-app-v4'`（后面的数字加一即可）。

然后把改过的文件重新上传（方法 A：Add file → Upload files，选同名文件覆盖 → Commit）。
等 1 分钟左右，用户打开应用时底部会弹「✨ 发现新版本 v1.5.1」，点一下即可刷新到新版。

---

## 6. 常见问题

| 现象 | 原因 / 解决 |
|---|---|
| 打开网址 404 | ① 文件放进了子文件夹（见第 2 节 ⚠️）；② Pages 还没部署完，等 1～2 分钟刷新；③ 仓库是 Private |
| 页面版本很旧，改了没变化 | 浏览器缓存 → 手机上「设置→站点设置→清除数据」或换无痕窗口；并确认 `sw.js` 的 CACHE 数字已经加一 |
| 没有「📲 安装」按钮 | 安装必须走 https 或 localhost。用 `file://` 双击打开时这个按钮不出现，属正常 |
| 想换网址里的 `typing` | 在 GitHub 仓库页 Settings → General → Repository name 改名即可（Pages 地址同步变） |
| 想自定域名 | Settings → Pages → Custom domain 填自己的域名，并在域名服务商处加 CNAME 记录 |
| 上传 zip 里有中文文件名看起来乱码 | 不影响使用；建议直接用解压后的文件上传 |
| 建完仓库中国内访问慢 | 属于跨境网络问题，与代码无关；可稍后重试或用 Pages 自定域名 + CDN |

---

## 7. 附：如果不想用 GitHub Pages

同一个 `github-pages` 文件夹里的 9 个文件，也可以放到任何静态托管：

- **Vercel** / **Netlify**：拖进网页即可部署，自动给 https 链接
- **Cloudflare Pages**：连 GitHub 仓库一键部署
- 自己电脑的 IIS / Nginx / Python：`python -m http.server 8000`（在文件夹里执行，然后访问 `http://localhost:8000/typing.html`）

> 注意：因为服务器要能访问 `sw.js` 和 `manifest.webmanifest`，所以必须用**一个网站根目录**来托管，
> 不能只丢一个 `typing.html` 出去。单文件 `typing.html` 双击也能用，只是不含安装与在线更新。
