# H5 Demo Kit（统一入口 · 单套源码）

跨项目可复用的移动端 H5 Demo 工作包。**可运行代码只有一份：`starter/`。**  
定位：AI 辅助 H5 Demo 的方法论 + 可运行轻量模板。适合指导 AI；不是无改即可上线的生产工程底座。

**PROJECT_LEVEL（先定级再装载文档）**

| 等级 | 含义 | 文档负担 |
|---|---|---|
| `STATIC_MOCK_DEMO` | 纯前端 Mock | Level 0：README / 范围 / 路由 / Mock 边界 / 最小测试 |
| `CONTROLLED_INTEGRATION_DEMO` | 受控联调 | Level 0 + Adapter / 代理密钥 / E2E |
| `PRODUCTION_PRODUCT` | 生产产品 | 完整 docs-01/02/03 |

---

## 按任务装载（不要每次读全库）

先读本 README，再按场景取文件。

| 场景 | 必须 | 按需 |
|---|---|---|
| A. 从零搭原生 HTML Demo | AI playbook、general handbook、**starter/**、用户需求 | core-kit（对照）、docs-01/02/03 |
| B. 改现有 H5 | AI playbook、项目 README/源码/测试 | handbook 相关章、core-kit 对应片段 |
| C. 写产品需求文档 | **docs-01** + 需求资料 | docs-02/03 |
| D. 写技术交付文档 | **docs-02** + 源码/部署/接口 | docs-01/03 |
| E. 写测试/发布/追踪 | **docs-03** + Req ID / API 名 | docs-01/02 |
| F. 真实 AI 接入 | **real-ai-…** + docs-02 安全/接口 | docs-01/03 |
| G. 纯主题/交互修复 | 现有 UI 规范 + 相关源码 | 不必强装完整 docs |

docs-01/02/03 是**正式交付元规范**，不是每个 UI 小改都要加载。

---

## 复制运行

```bash
cp -R h5-demo-kit/starter your-project/
open your-project/index.html
```

改 `DEMO_CONFIG`（`app.js`）、CSS Token、`demoApi`。示例领域（资产/分类/发现）可替换，不是通用产品功能。

---

## Starter ↔ Core Kit 映射（禁止机械双粘贴）

| 能力 | Starter（真相） | Core Kit 文档 |
|---|---|---|
| 根节点 | `#app` / `.app` | 历史示例曾写 `#app`；以 starter 为准 |
| 主区 | `#app-main` | `#main` → 映射为 `#app-main` |
| Tab | `#tabbar` / `data-route` | `data-tab` → 用 `data-route` |
| Token | `--page --text --muted --accent` | `--bg --ink --ink-2 --brand` → 勿两套并行 |
| 路由 | Hash + 内部栈（`app.js`） | `DemoRouter` = **可选备选**，勿与 Hash 双开 |
| 存储 | `DemoStore`（`store.js`） | 同名概念；实现以 starter 为准 |
| 主题 | `DemoTheme`（已含深浅色） | 文档片段；运行用 starter |
| 图标 | `DemoIcons` key only | 同；禁止任意 `<svg` 字符串 |
| 片段成熟度 | 见 starter README | 标注 READY / ADAPTABLE / PSEUDOCODE |

**规则：** Core Kit = 说明与可选片段；Starter = 唯一可运行基线。冲突以 starter 为准。

---

## 三组状态标签（勿混用）

**A. 事实与证据**（docs-01/02）：`SOURCE-VERIFIED` · `DEMO-VERIFIED` · `TARGET-NEW` · `NEEDS-CONFIRM`  
（`SOURCE-VERIFIED` = 源码存在 ≠ 生产已上线；上线需 Deploy/Runtime evidence）

**B. 实现完整度：** `IMPLEMENTED` · `PARTIAL` · `NOT-STARTED` · `BLOCKED`

**C. 测试执行**（docs-03）：`PASS` · `FAIL` · `BLOCKED` · `NOT RUN` · `N/A` · `WAIVED`

旧标签映射：`CODE-VERIFIED`→证据路径+`SOURCE-VERIFIED`或`DEMO-VERIFIED`；`PARTIAL`→实现完整度；`NEEDS-VERIFY`/`DECISION-REQUIRED`→`NEEDS-CONFIRM`；`DEMO-ONLY`→事实 `DEMO-VERIFIED` + 文案标明演示。

---

## `starter/` 能力一览

| 能力 | 文件 | 状态 |
|---|---|---|
| 壳 / Tab / 安全区 | `index.html` `base.css` | READY-TO-RUN |
| 深浅色主题 | `theme.js` | READY-TO-RUN |
| Hash 路由 | `app.js` | READY-TO-RUN |
| SVG 图标字典 | `icons.js` | READY-TO-RUN |
| 表单 / 上传预检 / Modal / Toast | `app.js` | READY-TO-RUN |
| 版本化 storage + schema | `store.js` | READY-TO-RUN |
| 展示脱敏 | `mask.js` | ADAPTABLE（示例词表） |
| 相机 seq / 超时作废 / 快门就绪 | `camera.js` | READY-TO-RUN（需 HTTPS） |
| 会话菜单 | `chat-menu.js` | ADAPTABLE |
| Mock API | `app.js` | READY-TO-RUN（非生产） |
| 订单入口 | UI only | PLACEHOLDER |

---

## 目录

```text
h5-demo-kit/
├── README.md                 ← 装载入口（本文件）
├── CHANGELOG.md
├── starter/                  ← 唯一可运行源码
├── h5-demo-ai-…playbook.md   ← AI 工作流与易错
├── h5-demo-general-reuse-handbook.md
├── h5-demo-core-html-css-js-kit.md  ← 对照说明，非第二套代码
├── real-ai-integration-end-to-end.md
└── docs-01 / docs-02 / docs-03
```

仓库根目录其它 HTML 为历史演示页，与本包无关。
