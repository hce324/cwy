// ECharts 配置构造器 — v5 专业版
// 匹配 Swiss Modernism × IBM Plex 排版设计系统。纯色、干净、专业。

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
        color: '#101827',
        fontWeight: 700,
        fontFamily: "'IBM Plex Sans','PingFang SC','Microsoft YaHei',sans-serif",
      },
      subtextStyle: {
        fontSize: 10,
        color: '#647289',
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
      axisLine: { lineStyle: { color: '#e4e8ef' } },
      axisTick: { show: false },
      axisLabel: { color: '#647289', fontSize: 10 },
    },
    yAxis: {
      type: 'value' as const,
      scale: true,
      splitLine: { lineStyle: { color: '#f2f4f8' } },
      axisLabel: {
        color: '#647289',
        fontSize: 9,
        formatter: '{value}万' as any,
      },
    },
    tooltip: {
      show: true,
      trigger: 'axis' as const,
      backgroundColor: '#fff',
      borderColor: '#e4e8ef',
      borderWidth: 1,
      padding: [10, 14] as any,
      textStyle: {
        color: '#101827',
        fontSize: 12,
        fontFamily: "'IBM Plex Sans','PingFang SC',sans-serif",
      },
      extraCssText: 'border-radius:8px;box-shadow:0 4px 16px rgba(12,28,51,0.1);',
      axisPointer: {
        type: 'line' as const,
        lineStyle: { color: 'rgba(41,104,232,.25)', width: 1.5 },
      },
      formatter: (p: any) => `${p[0].axisValue}<br/><span style="font-family:'IBM Plex Mono',monospace;font-weight:600;">${p[0].value} 万</span>`,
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
              { offset: 0, color: 'rgba(13,148,136,.12)' },
              { offset: 1, color: 'rgba(13,148,136,0)' },
            ],
          },
        },
        data: points.map((p) => p.value),
        label: {
          show: true,
          position: 'top' as const,
          color: '#364153',
          fontSize: 10,
          fontWeight: 600,
          fontFamily: "'IBM Plex Mono','SF Mono',monospace",
          formatter: '{c}万' as any,
        },
      },
    ],
  };
}

// 柱状图：用于「现金流结构」等场景
export function buildBarChart(data: { labels: string[]; series: { name: string; data: number[]; color: string }[] }) {
  return {
    grid: { left: 44, right: 20, top: 10, bottom: 28 },
    animationDuration: 400,
    animationEasing: 'cubicOut' as const,
    xAxis: {
      type: 'category' as const,
      data: data.labels,
      axisLine: { lineStyle: { color: '#e4e8ef' } },
      axisTick: { show: false },
      axisLabel: { color: '#647289', fontSize: 10 },
    },
    yAxis: {
      type: 'value' as const,
      splitLine: { lineStyle: { color: '#f2f4f8' } },
      axisLabel: { color: '#647289', fontSize: 9 },
    },
    tooltip: {
      backgroundColor: '#fff',
      borderColor: '#e4e8ef',
      borderWidth: 1,
      padding: [10, 14],
      textStyle: { color: '#101827', fontSize: 12 },
      extraCssText: 'border-radius:8px;box-shadow:0 4px 16px rgba(12,28,51,0.1);',
    },
    series: data.series.map((s) => ({
      name: s.name,
      type: 'bar' as const,
      data: s.data,
      itemStyle: {
        color: s.color,
        borderRadius: [4, 4, 0, 0] as any,
        shadowBlur: 0,
      },
      barMaxWidth: 36,
      emphasis: {
        itemStyle: { color: s.color },
      },
    })),
  };
}
