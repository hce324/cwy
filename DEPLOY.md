# 部署说明（财务云 Web 前端）

本说明描述如何将「财务云」Web 前端构建为静态资源并部署。

## 1. 环境要求

- Node.js ≥ 18（推荐 20 LTS）
- npm ≥ 9

## 2. 安装依赖

```bash
npm install
```

> 若处于隔离环境，可在项目目录下使用本地 Node 运行时执行 `npm install`，依赖会安装到项目 `node_modules`。

## 3. 本地开发

```bash
npm run dev
# 默认监听 http://localhost:5173
```

开发服务器支持热更新（HMR），修改 `src/*` 后浏览器自动刷新。

## 4. 生产构建

```bash
npm run build
```

构建过程：

1. `tsc -b` —— 类型检查（新增模块严格检查，`legacy.tsx` 按迁移策略豁免）。
2. `vite build` —— 产出静态资源到 `dist/`。

构建产物结构：

```
dist/
├─ index.html
└─ assets/
   ├─ index-*.css        # 全局样式（含原页面全部样式 + antd 样式）
   ├─ react-*.js          # React / ReactDOM
   ├─ echarts-*.js        # ECharts
   ├─ antd-*.js           # Ant Design 相关
   └─ index-*.js          # 应用主包（含 legacy 视图与逻辑）
```

> 构建已通过 `manualChunks` 将 `react` / `echarts` / `antd` 拆分为独立 chunk，提升缓存命中与首屏加载效率。

## 5. 预览生产构建

```bash
npm run preview -- --port 4173
# 打开 http://localhost:4173
```

## 6. 部署到静态托管

`dist/` 为纯静态文件，可部署到任意静态服务器 / 对象存储 / CDN：

- **Nginx**：将 `dist/` 复制到站点根目录，配置 `try_files $uri /index.html;` 以支持 SPA 路由（虽然当前为单页 `#` 路由，仍建议如此配置）。
- **云厂商静态托管 / OSS+CDN**：上传 `dist/` 全部内容，绑定自定义域名，开启 HTTPS。
- **容器内部署**：以 `nginx:alpine` 为基础镜像，COPY `dist` 到 `/usr/share/nginx/html`。

最小化 Nginx 配置示例：

```nginx
server {
  listen 80;
  server_name your-domain.com;
  root /usr/share/nginx/html;
  index index.html;
  location / {
    try_files $uri /index.html;
  }
  gzip on;
  gzip_types text/css application/javascript application/json;
}
```

## 7. 环境变量与后端对接

当前为前端演示，数据均为前端内置 mock，AI 助手直连 DeepSeek（演示 Key 写于前端，仅供演示）。
正式上线前需：

1. 将 AI 调用收敛到后端代理，避免前端暴露密钥（参考原始 `ai_proxy.py` 模式）。
2. 通过构建期注入 `import.meta.env.VITE_API_BASE` 等变量对接真实后端 API。
3. 在 `src/store.ts` 之外补充数据层（如 `src/api/`）以替换 mock 数据。

## 8. 常见问题

- **构建报 chunk 体积警告**：属正常提示，已通过 `manualChunks` 拆分；如仍需进一步减小首屏体积，可对 `CaishuView` 等大模块做更细的路由级懒加载。
- **图表不显示**：确认 `echarts` 依赖已安装，且容器具备明确宽高（EChart 组件已通过 `style` 给定尺寸并带 `ResizeObserver` 自适应）。
- **样式与原页面不一致**：`global.css` 为原样式逐字保留；若发现差异，优先检查是否误改 `src/global.css`。
