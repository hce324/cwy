// 从原始 index_final.html 中提取 CSS 与 App 脚本，生成模块化源码骨架。
// 这是一个一次性的迁移辅助脚本，不会进入最终产物。
const fs = require('fs');
const path = require('path');

const SRC = 'C:\\Users\\800one\\Documents\\xwechat_files\\wxid_c910ebepu9ju22_d945\\temp\\RWTemp\\2026-07\\46b161cbaa90bf4f78d0aff9485ab509\\index_final.html';
const OUT_DIR = path.resolve(__dirname, '..', 'src');

const html = fs.readFileSync(SRC, 'utf8');

// 1) 提取全部 <style>...</style> 内容，拼接为 global.css（完全保留原样式，保证布局/视觉不变）
const styleBlocks = [];
const styleRe = /<style>([\s\S]*?)<\/style>/g;
let m;
while ((m = styleRe.exec(html)) !== null) styleBlocks.push(m[1]);
const globalCss = styleBlocks.join('\n\n/* ───────── 来自原始样式块 ───────── */\n\n');
fs.writeFileSync(path.join(OUT_DIR, 'global.css'), globalCss, 'utf8');
console.log('[extract] global.css written, bytes =', globalCss.length);

// 2) 提取主应用内联脚本（唯一一个无属性的 <script> ... </script>）
const appScriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!appScriptMatch) {
  console.error('[extract] 未找到主应用脚本');
  process.exit(1);
}
let script = appScriptMatch[1];

// 2a) 将 React 解构替换为 ES Module 导入（保留 React.createElement / React.Fragment 用法）
script = script.replace(
  'const { useState, useMemo } = React;',
  "import React, { useState, useMemo, useRef, useEffect, useCallback, Suspense } from 'react';\nimport ReactDOM from 'react-dom/client';"
);

// 2b) 移除原始自执行渲染（交给 main.tsx 的 createRoot 处理）
script = script.replace(
  /const root = ReactDOM\.createRoot\(document\.getElementById\("root"\)\);root\.render\(React\.createElement\(Home\)\);/,
  ''
);

// 2c) 导出 Home（其余视图/组件均在同一模块作用域内，由 Home 直接引用）
script += '\n\nexport { Home };\n';

fs.writeFileSync(path.join(OUT_DIR, 'legacy.tsx'), script, 'utf8');
console.log('[extract] legacy.tsx written, bytes =', script.length);
console.log('[extract] done.');
