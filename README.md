# 🚀 EnglishMaster — 英语记忆卡片

一款精美的英语词汇学习 Web 应用，帮助你用闪卡（Flashcard）的方式高效记忆单词和短语。

![flashcards](docs/screenshots/flashcards.png)

## ✨ 功能特色

### 🃏 记忆卡片
- **连续学习模式** — 卡片自动接续，无需手动开始新一轮
- **翻卡互动** — 点击/按键翻转卡片，查看中文释义与例句
- **自测打分** — 标记「认识」或「不认识」，系统自动追踪进度
- **难度筛选** — 按初级/中级/高级和单词/短语筛选练习内容
- **TTS 朗读** — 点击喇叭图标，听取单词发音
- **完成统计** — 每轮结束后展示正确率、答题详情

![flashcards-revealed](docs/screenshots/flashcards-revealed.png)

### 📝 词库管理
- **增删改查** — 添加、编辑、删除自定义词条
- **丰富字段** — 英文、中文释义、音标、例句、类型、难度
- **无限滚动** — 高效加载大量数据，流畅浏览
- **多维排序/筛选** — 按更新时间、难度、类型灵活筛选
- **时间戳显示** — 每条词汇显示创建与更新时间

![manage](docs/screenshots/manage.png)

### 📛 错题集
- **自动收录** — 练习中答错的词自动进入错题集
- **自动移除** — 答对的词自动移出
- **专项练习** — 一键开始错题专项训练
- **手动掌握** — 觉得已掌握可手动移出

![mistakes](docs/screenshots/mistakes.png)

### 📊 学习统计
- **总览仪表盘** — 总词库、已学、连续天数、已掌握
- **练习历史** — 每一次练习的详细记录
- **可展开详情** — 点击任意记录查看每题的对错明细
- **每日激励** — 随机展示学习名言

![dashboard](docs/screenshots/dashboard.png)

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **Vite** | 构建工具 & 开发服务器 |
| **Vanilla JS** | 应用逻辑（无框架依赖） |
| **CSS3** | 样式（Glassmorphism 风格、动画） |
| **JSON 文件** | 数据持久化（词库 + 进度） |
| **Web Speech API** | 单词朗读 |
| **Crypto API** | UUID 生成 |

## 📁 项目结构

```
├── index.html              # 入口页面（导航栏 + 内容容器）
├── vite.config.js           # Vite 配置 + 文件 API 插件
├── data/
│   ├── vocab.json           # 词库数据
│   └── progress.json        # 学习进度 & 错题记录
├── src/
│   ├── app.js               # 路由 & 页面切换
│   ├── storage.js            # 数据读写 API 层
│   ├── data.js               # 内置词库种子数据
│   ├── styles/
│   │   ├── index.css         # 主样式（设计系统）
│   │   ├── components.css    # 组件样式
│   │   └── animations.css    # 动画 & 过渡
│   └── pages/
│       ├── flashcards.js     # 记忆卡片页
│       ├── manage.js         # 词库管理页
│       ├── mistakes.js       # 错题集页
│       ├── dashboard.js      # 学习统计页
│       ├── vocabulary.js     # 词汇浏览
│       ├── grammar.js        # 语法练习
│       └── listening.js      # 听力练习
```

## 🚀 快速开始

### 环境要求

- **Node.js** ≥ 18
- **npm** ≥ 9

### 安装 & 运行

```bash
# 克隆项目
git clone <repo-url>
cd code-antigravity

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开浏览器访问 `http://localhost:5173` 即可使用。

### 构建产物

```bash
npm run build    # 生成 dist/ 目录
npm run preview  # 预览构建结果
```

## 💾 数据存储

应用使用 **JSON 文件** 存储数据，无需数据库：

- `data/vocab.json` — 所有词汇条目（UUID 主键）
- `data/progress.json` — 学习进度、错题记录、练习历史

Vite 自定义插件提供了 REST API 端点：

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/vocab` | GET | 获取词库 |
| `/api/vocab` | POST | 保存词库 |
| `/api/progress` | GET | 获取进度 |
| `/api/progress` | POST | 保存进度 |

> **注意**：文件 API 仅在开发模式（`npm run dev`）下提供，生产部署需自行实现后端接口。

## 📄 License

MIT
