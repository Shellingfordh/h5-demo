# H5 Demo Starter

这是一个纯 HTML / CSS / JavaScript 的移动端 H5 原型骨架，无构建工具、无第三方依赖，可直接用浏览器打开 `index.html`。

本目录位于 `h5-demo-kit/starter/`，与下列同级文档配套使用（统一入口：`../README.md`）：

- `../h5-demo-general-reuse-handbook.md` — 通用制作/易错/验收手册  
- `../h5-demo-ai-development-maintenance-acceptance-playbook.md` — AI 接手与实战补录  
- `../h5-demo-core-html-css-js-kit.md` — 可复制代码骨架（主题/相机/菜单等）

## 文件结构

```text
starter/
├── index.html
├── README.md
└── assets/
    ├── css/base.css
    └── js/app.js
```

## 运行方式

1. 解压目录。
2. 直接浏览器打开 `index.html`。如浏览器限制本地文件行为，可在目录中启动任意静态文件服务器。
3. 在 `assets/js/app.js` 中修改 `PAGE_META`、页面渲染函数、示例数据和 `demoApi`。
4. 在 `assets/css/base.css` 中替换设计变量、字体、颜色、圆角和组件样式。

## 当前实现

- Hash 路由及浏览器前进/后退。
- 首页、创建、资产列表、内容发现、个人中心、设置六类示例页面。
- 事件委托，避免给大量动态按钮分别绑定监听器。
- 弹窗、Toast、表单校验、图片类型/大小前端检查。
- 本地状态持久化和异常保护。
- 移动端安全区、动态视口、底部导航和桌面预览宽度。

## 重要限制

本模板是前端 Demo，不提供真实登录、权限校验、文件上传、订单、支付、AI 生成或数据库能力。生产环境必须接入服务端，并由服务端重新执行鉴权、输入校验、文件检测、业务状态校验和数据持久化。不要把前端校验、隐藏按钮或 localStorage 当作安全边界。
