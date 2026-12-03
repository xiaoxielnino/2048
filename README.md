# 2048 游戏

一个精美的 2048 数字益智游戏，使用 React + TypeScript + Vite 构建。

## 功能特点

- 🎮 经典 2048 游戏规则
- 🎨 精心设计的视觉效果和动画
- 📱 支持键盘方向键和触屏滑动操作
- 💾 自动保存最高分到本地存储
- ↩️ 支持撤销上一步操作
- 🎉 达成 2048 时会有庆祝动画
- 🌐 完整的中文界面

## 安装与运行

### 前置要求

- Node.js 18+ 
- npm 或 pnpm

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

然后在浏览器中打开 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录，可以部署到任何静态文件服务器。

## GitHub Pages 部署

本项目已配置 GitHub Actions 自动部署到 GitHub Pages。要启用部署：

1. 进入仓库的 **Settings** > **Pages**
2. 在 **Source** 下选择 **GitHub Actions**
3. 保存后，每次推送到 `main` 分支都会自动部署

部署完成后，游戏将可在 https://xiaoxielnino.github.io/2048/ 访问。

## 游戏规则

1. 使用 **方向键** 或 **滑动屏幕** 移动所有方块
2. 当两个相同数字的方块相撞时，它们会**合并**成一个更大的数字
3. 每次移动后，会在空位随机生成一个新的 2 或 4
4. 目标是合成 **2048**！
5. 达成 2048 后可以选择继续挑战更高分数
6. 当无法移动时，游戏结束

## 技术栈

- React 19
- TypeScript
- Vite
- canvas-confetti (庆祝动画)

## 许可证

MIT
