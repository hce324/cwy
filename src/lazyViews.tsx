// 懒加载重量级视图（财枢 AI 助手含 DeepSeek 请求），配合 <Suspense> 使用，
// 让首屏与其它视图切换不被该模块阻塞，体现 React 18 并发能力。
import React from 'react';

export const CaishuViewLazy = React.lazy(() =>
  import('./legacy').then((m) => ({ default: m.CaishuView }))
);
