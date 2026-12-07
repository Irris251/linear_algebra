# 线性代数学习工作台 · 精简直觉版（Linear Algebra Lite）

> 本项目基于 [**Lingfengalg/linear-algebra-workbench**](https://github.com/Lingfengalg/linear-algebra-workbench) 衍生重构，专为**「对线性代数大部分概念知道但不熟悉」**的学习者打造：默认折叠繁琐细节拆解与教材课后题（主干默认阅读量减少 **46.2%**），全站 81 张插图压缩为 WebP（体积缩减 **75.0%**），并在关键几何节点嵌入 **3Blue1Brown《线性代数的本质》** 与 **MIT 18.06** 视频导学批注卡，保留完整的 **353 道历年真题按先修依赖重排** 与 **错题本闭环**。

## 相较上游原版的核心改进

1. **视觉与认知减负（「精简主干 / 全部展开」双模式）**
   - 默认处于 **精简主干** 模式：直接呈现 Gilbert Strang 几何直觉主干、开篇导语、红框易错点、绿框考点套路与核心一张表总结；
   - 自动将冗长的蓝色随堂细节拆解、紫色记号对接、教材同步补全（保留 `2.8 / 3.0 / 3.0+ / 6.0 / 6.5` 北邮核心专题直接展开）与文末课后习题详证收入分层折叠卡 `<details>`，点击即可按题/按段展开，或一键切换 **全部展开**；
   - 将 `00 前置工具箱`、`2.6 LU 分解`、`6.3 微分方程组` 标为选读，首次进入默认从 `1.1 向量与线性组合` 开始，并重新校准每讲主干真实阅读耗时。
2. **3Blue1Brown & MIT 18.06 视频直觉导学批注**
   - 在 **20 个关键章节**（对应 3b1b P1–P16 全部核心分 P 与 MIT 18.06 投影/最小二乘/对称正定课程）顶部嵌入导学批注卡，说明**什么时候看、为什么看、带着哪几个问题看**；
   - 提供 **B站中字分P直达** 与 **YouTube / MIT OCW 官方链接**，支持 **标记已看** 与学习地图打卡统计。
3. **体验与静态体积优化**
   - 81 张原始 PNG 插图在编译阶段无损感转换为 WebP（`5.29 MB → 1.32 MB`）；
   - 修复夜间模式下 `blockquote` 内四色文字偏暗问题；
   - 升级全局搜索（`Ctrl + K`）：支持按章节核心术语检索，点击真题结果自动展开右栏并滚动脉冲高亮定位。

## 在线托管与本地运行

- **GitHub Pages 纯静态部署**：仓库保留 [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml)。推送到 `main` 分支后，在仓库 **Settings → Pages → Build and deployment → Source** 选择 **`GitHub Actions`** 即可自动构建发布。
- **本地开发 / 重新编译讲义**：
  ```bash
  python3 workbench/scripts/build_content.py
  cd workbench
  npm ci
  npx tsc --noEmit
  npm run build
  ```
- **本地伴侣同步模式**（可选）：运行 `python workbench/sync_server/server.py --open`，做题进度、错题笔记与视频打卡将实时写入本地硬盘。

## 开源协议与资料来源致谢

本项目严格遵循上游 **代码与文档双许可机制**（详见 [LICENSE](./LICENSE) 与 [CREDITS.md](./CREDITS.md)）：

- **程序代码（MIT License）**：`workbench/` 下的前端应用（React + TypeScript + Vite + Tailwind + KaTeX + Mermaid）、编译脚本与本地同步服务端；
- **讲义编排、真题分类与详解（CC BY-NC-SA 4.0）**：衍生自 [Lingfengalg/linear-algebra-workbench](https://github.com/Lingfengalg/linear-algebra-workbench)、[**《大邮分类集·线性代数》（BuptStudyRoom）**](https://github.com/AuroraRubbish/BuptStudyRoom/tree/main/bupt-classified) 与 [**《大邮数学集》（bump-archive）**](https://github.com/ArtveFlinaInBupt/bump-archive)，**严禁商业用途**；
- **视频课程链接**：外部跳转至 [3Blue1Brown · Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra)（B站官方合集 `BV1ys411472E`）与 [MIT OCW 18.06](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)，视频著作权归原制作方所有。
