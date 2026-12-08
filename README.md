# 线性代数工作台 · 高分极简刷题版（Exam-First Lite v2）

> 本项目基于 [**Lingfengalg/linear-algebra-workbench**](https://github.com/Lingfengalg/linear-algebra-workbench) 深度重构，**完全以「短期高效拿高分」为唯一导向**：默认仅展示提炼后的「速查一张表 + 考场起手式 + 必避易错雷区」，32 讲默认阅读字数从 284 万字精简至 **17.3 万字（缩减 93.9%）**，有真题的 **20 讲高分主线速查合计仅约 2.1 小时**；完整教材与课后题拆分至按需懒加载分片，做题卡壳时一键调阅。

## 核心减负与提分设计

1. **Exam-First 极简速查视图（默认砍掉 93.9% 显然推导）**
   - 首屏默认只展示每讲的一张表总结、要点回顾、考场高频起手式与必避易错坑（例如 `1.1` 从 56 分钟压至 **4 分钟**，`2.5`、`5.1`、`6.1`、`6.5` 均压至 **4–5 分钟**）；
   - 完整 Strang × 北邮讲义与 167 道课后习题拆入 `chapters_full/*.json`，平时不加载，点击顶部 **「📖 完整教材」** 即时懒加载查阅。
2. **目录与作战地图围绕 353 真题重组**
   - 默认进入 **「高分作战地图」**，将 **20 个有真题章节**（覆盖 100% 353 题）置顶为主线，并为占 **83.3% 考题的 Top 10 高频讲**标注 `🔥 高频`；
   - **12 个零真题章节**（`00, 1.1–1.3, 2.1–2.2, 2.6, 3.1, 4.1–4.3, 6.3`）收进默认折叠区；
   - **353 真题库**新增年份筛选与 **「🔥 仅看近两年 (2023–2026 · 68 题)」** 一键冲刺按钮。
3. **3Blue1Brown & MIT 18.06 视频直觉急救**
   - 保留 20 个关键章节的 3b1b（B站 `BV1ys411472E` 精确分 P）与 MIT 18.06 导学批注卡与已看打卡，仅在概念卡壳时按需急救。

## 在线托管与本地运行

- **GitHub Pages 纯静态部署**：推送到 `main` 后由 [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml) 自动构建并发布 `workbench/dist/`。
- **本地开发 / 重新编译**：
  ```bash
  python3 workbench/scripts/build_content.py
  cd workbench
  npm ci
  npx tsc --noEmit
  npm run build
  ```
- **本地伴侣同步模式**（可选）：运行 `python workbench/sync_server/server.py --open` 实时落盘做题与错题记录。

## 开源协议与资料来源致谢

本项目严格遵循上游 **代码与文档双许可机制**（详见 [LICENSE](./LICENSE) 与 [CREDITS.md](./CREDITS.md)）：

- **程序代码（MIT License）**：`workbench/` 下的前端应用、编译脚本与本地同步服务端；
- **讲义编排、真题分类与详解（CC BY-NC-SA 4.0）**：衍生自 [Lingfengalg/linear-algebra-workbench](https://github.com/Lingfengalg/linear-algebra-workbench)、[**《大邮分类集·线性代数》（BuptStudyRoom）**](https://github.com/AuroraRubbish/BuptStudyRoom/tree/main/bupt-classified) 与 [**《大邮数学集》（bump-archive）**](https://github.com/ArtveFlinaInBupt/bump-archive)，**严禁商业用途**；
- **视频课程链接**：外部跳转至 [3Blue1Brown · Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra)（B站官方合集 `BV1ys411472E`）与 [MIT OCW 18.06](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)，视频著作权归原制作方所有。
