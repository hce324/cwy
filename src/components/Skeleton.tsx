import React from 'react';

/**
 * 仪表盘骨架屏 — 在视图懒加载时显示，避免内容闪烁。
 * 使用纯 CSS 脉冲动画，零 JS 开销。
 */
export const DashboardSkeleton: React.FC = () => (
  <div aria-busy="true" aria-label="加载中" style={{ padding: '24px 32px', maxWidth: 1440, margin: 'auto' }}>
    {/* 页面标题骨架 */}
    <div style={{ marginBottom: 20 }}>
      <div style={skeletonChip} />
      <div style={{ ...skeletonBar, width: '38%', height: 22, marginTop: 10 }} />
      <div style={{ ...skeletonBar, width: '52%', height: 13, marginTop: 8 }} />
    </div>
    {/* KPI 卡片骨架 */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 16 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} style={skeletonCard}>
          <div style={{ ...skeletonBar, width: '52%', height: 11 }} />
          <div style={{ ...skeletonBar, width: '74%', height: 24, marginTop: 10 }} />
          <div style={{ ...skeletonBar, width: '38%', height: 10, marginTop: 8 }} />
        </div>
      ))}
    </div>
    {/* 面板骨架 */}
    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, marginBottom: 16 }}>
      <div style={skeletonCard}>
        <div style={{ ...skeletonBar, width: '42%', height: 15, marginBottom: 14 }} />
        <div style={{ ...skeletonBar, width: '100%', height: 120 }} />
      </div>
      <div style={skeletonCard}>
        <div style={{ ...skeletonBar, width: '36%', height: 15, marginBottom: 14 }} />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} style={{ ...skeletonBar, width: '100%', height: 44, marginTop: 8 }} />
        ))}
      </div>
    </div>
  </div>
);

const skeletonCard: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  padding: '18px 20px',
  boxShadow: '0 1px 3px rgba(0,0,0,.06)',
};

const skeletonBar: React.CSSProperties = {
  background: '#e5e7eb',
  borderRadius: 4,
  animation: 'skPulse 1.5s ease-in-out infinite',
};

const skeletonChip: React.CSSProperties = {
  ...skeletonBar,
  width: 120,
  height: 11,
};

/* 骨架屏脉冲动画注入 */
if (typeof document !== 'undefined') {
  const styleId = 'sk-pulse-keyframes';
  if (!document.getElementById(styleId)) {
    const sheet = document.createElement('style');
    sheet.id = styleId;
    sheet.textContent = `
      @keyframes skPulse {
        0%,100% { opacity: 1; }
        50% { opacity: 0.4; }
      }
    `;
    document.head.appendChild(sheet);
  }
}
