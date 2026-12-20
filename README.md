# 🚂 3D 极速火车 (Infinite Rail)

这是一个基于 Web 的 3D 贪吃蛇风格火车游戏。玩家驾驶一列火车在悬浮平台上行驶，通过收集金色能量块来增加车厢长度。

![Game Preview](https://via.placeholder.com/800x400?text=3D+Train+Game+Preview)

## 🎮 游戏玩法

### 目标
驾驶火车在平台上穿梭，尽可能多地收集 **金色能量块**。每收集一个能量块，火车就会增加一节车厢，分数也会相应增加。

### 失败条件
- 💥 **撞墙**：不要驶出平台边界。
- 💥 **撞车**：不要撞到自己的车身（贪吃蛇规则）。

### 🕹️ 操作指南
游戏支持键盘操作：

| 动作 | 按键 1 | 按键 2 |
|------|--------|--------|
| **向上转向** | `↑` (上箭头) | `W` |
| **向下转向** | `↓` (下箭头) | `S` |
| **向左转向** | `←` (左箭头) | `A` |
| **向右转向** | `→` (右箭头) | `D` |

*火车会自动前进，你只需要控制方向。*

## ✨ 特性

- **3D 视觉体验**：使用 Three.js 构建的 Low Poly 风格 3D 场景。
- **平滑操控**：经过优化的转向机制，响应迅速且流畅。
- **视觉特效**：
  - 实时动态阴影
  - 火车头烟雾粒子系统
  - 收集能量块时的爆炸粒子特效
  - 智能相机跟随系统
- **自适应布局**：支持窗口大小调整。

## 🚀 如何运行

### 方法 1: 直接打开
直接双击文件夹中的 `index.html` 文件，使用任意现代浏览器（Chrome, Edge, Firefox, Safari）打开即可。

### 方法 2: 本地服务器 (推荐)
为了获得最佳的资源加载体验，建议使用本地服务器运行：
1. 如果你使用 VS Code，安装 **Live Server** 扩展。
2. 右键点击 `index.html`，选择 "Open with Live Server"。

## 🛠️ 技术栈

- **HTML5 / CSS3**: 游戏界面与 UI 布局。
- **JavaScript (ES6+)**: 核心游戏逻辑。
- **[Three.js](https://threejs.org/)**: 强大的 WebGL 3D 渲染库。

## 📝 更新日志

- **v1.1**: 
  - 修复了收集能量块后立即判定撞车的 Bug（优化了碰撞检测的安全区算法）。
  - 调整了游戏参数：降低了基础车速，大幅提升了转向灵敏度，使操控更加顺手。
- **v1.0**: 
  - 游戏发布，包含基础玩法和 3D 场景。

---
*祝你游戏愉快！*

---

> **License notice (2026-12-20):** this repository is licensed under the **MIT + NO CLAUDE License (MITNC-1.0)** — see [LICENSE](LICENSE). It supersedes earlier license statements in this README. Third-party components keep their original licenses. Upstream license: https://github.com/the-shop/mitnc
