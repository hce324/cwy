// ECharts 配置构造器 — v4 专业版
// 移除渐变色系/柔和投影/圆角扇区等 AI 味装饰，使用干净纯色匹配 Swiss Modernism 设计系统。

export interface DonutItem {
  name: string;
  value: number;
  color: string;
}

// 圆环/饼图：中间显示主指标文字，扇区按数据占比与指定纯色渲染
export function buildDonut(center: [string, string], items: DonutItem[]) {
  return {
    tooltip: { show: false },
    animationDuration: 400,
    animationEasing: 'cubicOut' as const,
    series: [
      {
        type: 'pie' as const,
        radius: ['60%', '100%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        padAngle: 1,
        label: { show: false },
        labelLine: { show: false },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2,
          borderRadius: 3,
          shadowBlur: 0,
          shadowColor: 'transparent',
        },
        data: items.map((it) => ({
          name: it.name,
          value: it.value,
          itemStyle: {
            color: it.color,
            shadowBlur: 0,
            shadowColor: 'transparent',
            borderRadius: 3,
          },
        })),
      },
    ],
    title: {
      text: center[0],
      subtext: center[1],
      left: 'center',
      top: 'center',
      textAlign: 'center' as const,
      itemGap: 3,
      textStyle: {
        fontSize: 18,
        color: '#111827',
        fontWeight: 700,
        fontFamily: '"Microsoft YaHei","PingFang SC",sans-serif',
      },
      subtextStyle: {
        fontSize: 10,
        color: '#6b7280',
        fontWeight: 500,
      },
    },
  };
}

// 折线面积图：用于「资金余额历史趋势」等场景
export function buildLineArea(points: { label: string; value: number }[]) {
  return {
    grid: { left: 44, right: 20, top: 28, bottom: 28 },
    animationDuration: 400,
    animationEasing: 'cubicOut' as const,
    xAxis: {
      type: 'category' as const,
      boundaryGap: false,
      data: points.map((p) => p.label),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
      axisLabel: { color: '#6b7280', fontSize: 10 },
    },
    yAxis: {
      type: 'value' as const,
      scale: true,
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: {
        color: '#6b7280',
        fontSize: 9,
        formatter: '{value}万' as any,
      },
    },
    tooltip: {
      show: true,
      trigger: 'axis' as const,
      backgroundColor: '#1f2937',
      borderWidth: 0,
      padding: [8, 12] as any,
      textStyle: { color: '#fff', fontSize: 11 },
      axisPointer: {
        type: 'line' as const,
        lineStyle: { color: 'rgba(37,99,235,.35)', width: 1.5 },
      },
      formatter: (p: any) => `${p[0].axisValue}<br/>${p[0].value} 万`,
    },
    series: [
      {
        type: 'line' as const,
        smooth: true,
        symbol: 'circle' as const,
        symbolSize: 6,
        showSymbol: true,
        itemStyle: {
          color: '#0d9488',
          borderColor: '#fff',
          borderWidth: 2,
          shadowBlur: 0,
        },
        lineStyle: {
          width: 2.5,
          color: '#0d9488',
          shadowBlur: 0,
        },
        areaStyle: {
          color: {
            type: 'linear' as const,
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(13,148,136,.15)' },
              { offset: 1, color: 'rgba(13,148,136,0)' },
            ],
          },
        },
        data: points.map((p) => p.value),
        label: {
          show: true,
          position: 'top' as const,
          color: '#374151',
          fontSize: 10,
          fontWeight: 600,
          formatter: '{c}万' as any,
        },
      },
    ],
  };
}
