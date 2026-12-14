# H5 Demo Starter（唯一可运行源码）

纯 HTML / CSS / JavaScript，无构建、无第三方依赖。打开 `index.html` 即可。  
统一入口：[`../README.md`](../README.md)。变更见 [`../CHANGELOG.md`](../CHANGELOG.md)。

**定位：** `STATIC_MOCK_DEMO` 级可运行基线。不是生产工程；无 Playwright/CI（可选后续加 `starter-tests/`）。

## 结构

```text
starter/
├── index.html
├── README.md
└── assets/
    ├── css/base.css
    └── js/
        ├── icons.js · store.js · theme.js · mask.js
        ├── camera.js · chat-menu.js · app.js
```

## 功能状态

| 入口 | 状态 |
|---|---|
| 首页 / 资产 / 发现 / 创建 Mock | `ACTIVE-DEMO` |
| 主题设置（保存+刷新恢复） | `ACTIVE-DEMO` |
| 相机（HTTPS） | `ACTIVE-DEMO` |
| 会话脱敏 + ··· 菜单 | `ACTIVE-DEMO` |
| 订单 | `PLACEHOLDER` |
| 服务端上传 / 真实 AI | `SERVICE-REQUIRED` |

业务示例（衣物分类等）经 `DEMO_CONFIG`（`app.js`）替换，勿当成目标产品默认能力。

## 冒烟清单（静态改完后人工跑；未跑标 NOT RUN）

```text
[ ] Tab 切换；重复点当前 Tab 不堆历史
[ ] 返回键走应用内栈，不误离开站点
[ ] 非法 #hash 被纠正为 #home
[ ] 主题顶栏+设置页一致；刷新保持
[ ] 设置显示名保存后刷新仍在
[ ] 创建：校验 / reset 清预览 / 提交中切页不弹旧结果
[ ] 相机：权限等待可关闭；超时后相册可用且迟到流不抢占；快门需画面就绪
[ ] 会话：违禁词示例显示 ***；Esc/外侧关菜单；会话页无底 Tab
[ ] Modal：Esc、Tab 循环、关闭后焦点恢复
[ ] 无厂商 Key；清除本地数据可恢复默认
```

## 已知边界

- 敏感词表示例级；原文是否长期保存按合规配置。  
- 无 `visualViewport` 级软键盘精细适配。  
- `color-mix` / `backdrop-filter` 在极旧 WebView 需降级。  
- Mock 固定延时，非随机业务结果（可再扩展失败注入）。  
