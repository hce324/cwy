import React from 'react';

/**
 * 键盘跳过导航链接 — 让屏幕阅读器和键盘用户可以直接跳到主内容区域，
 * 无需 Tab 穿过整个侧边栏导航（~20 个链接）。
 * 视觉隐藏，聚焦时显示。
 */
export const SkipLink: React.FC = () => (
  <a
    href="#main-content"
    style={{
      position: 'fixed',
      top: 12,
      left: 12,
      zIndex: 9999,
      padding: '10px 18px',
      background: '#2563eb',
      color: '#fff',
      borderRadius: 6,
      fontSize: 13,
      fontWeight: 600,
      textDecoration: 'none',
      transform: 'translateY(-120px)',
      transition: 'transform 0.15s cubic-bezier(0.4,0,0.2,1)',
    }}
    onFocus={(e) => {
      (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
    }}
    onBlur={(e) => {
      (e.currentTarget as HTMLAnchorElement).style.transform =
        'translateY(-120px)';
    }}
  >
    跳到主内容
  </a>
);
