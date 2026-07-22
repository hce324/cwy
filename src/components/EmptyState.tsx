import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/**
 * 通用空状态组件 — 在列表/表格无数据时显示引导性内容，
 * 避免空白区域让用户困惑。
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      textAlign: 'center',
      minHeight: 200,
    }}
  >
    {icon || (
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 8,
          background: '#f3f4f6',
          color: '#9ca3af',
          display: 'grid',
          placeItems: 'center',
          fontSize: 20,
          marginBottom: 14,
        }}
      >
        —
      </div>
    )}
    <h3 style={{ margin: '0 0 6px', fontSize: 15, color: '#111827', fontWeight: 600 }}>
      {title}
    </h3>
    {description && (
      <p
        style={{
          margin: '0 0 16px',
          fontSize: 13,
          color: '#6b7280',
          maxWidth: 320,
          lineHeight: 1.6,
        }}
      >
        {description}
      </p>
    )}
    {action}
  </div>
);
