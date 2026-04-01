"use client";

import { useEffect, useMemo, useRef } from "react";
import { ColorType, CrosshairMode, createChart, type Time, type UTCTimestamp } from "lightweight-charts";

import { formatCurrency, formatNumber, formatPercent, formatUtcDate } from "@/lib/format";

type LinePoint = {
  timestamp: string;
  value: number;
};

type LineChartProps = {
  points: LinePoint[];
  strokeColor?: string;
  fillTopColor?: string;
  fillBottomColor?: string;
  emptyLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
};

function toChartTime(timestamp: string): UTCTimestamp {
  return Math.floor(new Date(timestamp).getTime() / 1000) as UTCTimestamp;
}

function formatChartValue(value: number, prefix = "", suffix = ""): string {
  if (prefix === "$") {
    return formatCurrency(value, 2);
  }
  if (suffix === "%") {
    return formatPercent(value, 2);
  }
  return `${prefix}${formatNumber(value, 2)}${suffix}`;
}

export function LineChart({
  points,
  strokeColor = "#1ca97c",
  fillTopColor = "rgba(28,169,124,0.28)",
  fillBottomColor = "rgba(28,169,124,0.03)",
  emptyLabel = "No chart data yet",
  valuePrefix = "",
  valueSuffix = "",
}: LineChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const visiblePoints = useMemo(() => points.slice(-720), [points]);

  useEffect(() => {
    if (!containerRef.current || visiblePoints.length < 2) {
      return;
    }

    const container = containerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth || 640,
      height: 280,
      layout: {
        background: { type: ColorType.Solid, color: "#ffffff" },
        textColor: "rgba(23,24,22,0.72)",
      },
      grid: {
        vertLines: { color: "rgba(23,24,22,0.05)" },
        horzLines: { color: "rgba(23,24,22,0.07)" },
      },
      rightPriceScale: {
        borderColor: "rgba(23,24,22,0.08)",
      },
      timeScale: {
        borderColor: "rgba(23,24,22,0.08)",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      localization: {
        priceFormatter: (price: number) => formatChartValue(price, valuePrefix, valueSuffix),
      },
    });

    const series = valuePrefix === "$"
      ? chart.addAreaSeries({
          lineColor: strokeColor,
          topColor: fillTopColor,
          bottomColor: fillBottomColor,
          lineWidth: 2,
        })
      : chart.addLineSeries({
          color: strokeColor,
          lineWidth: 2,
          crosshairMarkerRadius: 4,
        });

    series.setData(
      visiblePoints.map((point) => ({
        time: toChartTime(point.timestamp) as Time,
        value: point.value,
      })),
    );
    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }
      chart.applyOptions({ width: entry.contentRect.width });
      chart.timeScale().fitContent();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [fillBottomColor, fillTopColor, strokeColor, valuePrefix, valueSuffix, visiblePoints]);

  if (visiblePoints.length < 2) {
    return (
      <div className="mt-4 flex h-[280px] items-center justify-center rounded-[1.25rem] border border-dashed border-graphite/15 bg-white text-sm text-graphite/45">
        {emptyLabel}
      </div>
    );
  }

  const firstPoint = visiblePoints[0];
  const lastPoint = visiblePoints[visiblePoints.length - 1];
  const values = visiblePoints.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 text-xs text-graphite/50">
        <div>
          <p>{formatUtcDate(firstPoint.timestamp)}</p>
          <p className="mt-1 font-semibold text-graphite/70">
            {formatChartValue(firstPoint.value, valuePrefix, valueSuffix)}
          </p>
        </div>
        <div className="text-right">
          <p>{formatUtcDate(lastPoint.timestamp)}</p>
          <p className="mt-1 font-semibold text-graphite/70">
            {formatChartValue(lastPoint.value, valuePrefix, valueSuffix)}
          </p>
        </div>
      </div>
      <div
        ref={containerRef}
        className="h-[280px] rounded-[1.25rem] border border-graphite/10 bg-white p-2"
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-graphite/45">
        <span>Low: {formatChartValue(min, valuePrefix, valueSuffix)}</span>
        <span>High: {formatChartValue(max, valuePrefix, valueSuffix)}</span>
        <span>Points: {visiblePoints.length}</span>
      </div>
    </div>
  );
}
