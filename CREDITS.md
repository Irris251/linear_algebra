# 开源声明、资料来源与致谢（CREDITS）

本仓库基于 [**Lingfengalg/linear-algebra-workbench**](https://github.com/Lingfengalg/linear-algebra-workbench) 制作「精简直觉版（Linear Algebra Lite）」，在保留完整先修依赖真题训练与双许可署名基础上，对讲义正文做分层折叠减负、WebP 图片压缩并新增 3Blue1Brown / MIT 18.06 视频直觉导学批注。在此向所有上游作者、开源编撰者、社区维护者与课程创作者致以诚挚感谢。

---

## 零、上游工作台项目致谢（MIT + CC BY-NC-SA 4.0）

- **上游工作台作者**：`Lingfengalg`
- **上游仓库**：<https://github.com/Lingfengalg/linear-algebra-workbench>
- **本精简版改动**：
  1. 在编译脚本 `workbench/scripts/build_content.py` 中新增 PNG → WebP 压缩与讲义正文分层折叠（`精简主干 / 全部展开` 双模式），主干默认阅读量缩减约 46%，图片体积缩减约 75%；
  2. 新增 `workbench/data_source/video_guides.json` 与 `VideoGuideCard` 组件，为 20 个关键章节挂接 3Blue1Brown《线性代数的本质》与 MIT 18.06 导学批注、看前问题与观看打卡；
  3. 修复夜间模式四色批注对比度，增强全局搜索按概念术语检索与真题自动定位高亮。

---

## 一、真题汇编与详解来源致谢（CC BY-NC-SA 4.0）

工作台融合收录的 **353 道历年真题、353 份速查答案与 353 份详细解析** 提取自以下社区开源项目，并在此基础上严格按教材先修依赖图重新编排分类：

### 1. 《大邮分类集·线性代数》（Demo 1.3.1）
- **项目归属**：巴普特自习室（BuptStudyRoom）
- **整理与维护**：`R.P.` aka `"Aegleseeker"`
- **开源仓库**：<https://github.com/AuroraRubbish/BuptStudyRoom/tree/main/bupt-classified>
- **许可协议**：[CC BY-NC-SA 4.0（署名—非商业性使用—相同方式共享 4.0 国际版）](https://creativecommons.org/licenses/by-nc-sa/4.0/)
- **本工作台改动说明**：
  1. 提取原 PDF Demo 1.3.1 中的全部 353 道题目、速查答案与完整详解，并修复 PDF 数学符号栅格抽取转换；
  2. 保持原卷出处与考点标签同时，将涉及跨章前置知识（如行列式、特征值、正交基）的 101 道综合题严格后置至对应最后一项前置讲义末尾，并为学前第 2.5 节 4 道矩阵求逆题标注先修替代理法提示；
  3. 对原书第 8 章未被讲义覆盖的《旋转曲面》与《空间曲线/立体投影》，撰写了补充讲义 [3.0.2_讲义补全_一般空间曲面_旋转曲面与空间曲线投影.md](./workbench/supplement_chapters/3.0.2_讲义补全_一般空间曲面_旋转曲面与空间曲线投影.md)。
  4. 本衍生整理与编排仅作学习辅助，相关署名不代表原整理者为二次编排内容背书，且**不用于任何商业用途**，继续以 **CC BY-NC-SA 4.0** 协议共享。

### 2. 《大邮数学集》（Release 1.5.0，上游题源）
- **原编者**：[`fa_555`](https://github.com/FA555)
- **开源仓库**：<https://github.com/ArtveFlinaInBupt/bump-archive>
- **贡献者与赞助者致谢**（引自原作致谢页）：
  - **贡献者**：`fa_555`、`Tanpinsary`、桓衍、`angrychow`、无机盐、泰勒展不開（國內）、`Rikka`、云边孤雁水上浮萍、`Topology2333`、印花布、牧心Kouun、`xbei` 以及其他 6 位匿名贡献者。
  - **赞助者**：`BYRDocs`、`fa_555`、曾缘浩、金谷园矮子饭店群、突破随化联合体群、`SmileHYS`、尿酸仙人、西瓜太郎、海洋。

---

## 二、讲义理论主干参考来源

- **英文经典教材框架**：Gilbert Strang，《*Introduction to Linear Algebra*》（第 5 版中译本）第 1–6 章核心概念、几何直觉与补充材料；
- **中文课堂体系对照**：北京邮电大学《线性代数与矩阵论》（张劼、胡越、苏晓羽、朱萍 编著，2026年9月23日版）第 1–7 章及 10.1.2 节定义、定理体系与课后习题；
- **权利边界**：原始教材文字、原版配图及原始考题本身的著作权归各自原权利人（作者、出版社及学校命题组）所有。若权利人认为存在不当之处，欢迎通过 GitHub Issues 联系移除或调整。

---

## 三、前端与工具开源技术栈致谢

工作台程序源码基于 **MIT License** 开源，使用了以下优秀开源项目：
- [React](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/) & [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [KaTeX](https://katex.org/)（数学公式实时排版引擎）
- [Mermaid](https://mermaid.js.org/)（知识结构流程图渲染）
- [Marked](https://marked.js.org/)（Markdown 解析器）
- [Lucide Icons](https://lucide.dev/)（线性矢量图标）
- [pdfplumber](https://github.com/jsvine/pdfplumber)（PDF 版面坐标与符号抽取）
