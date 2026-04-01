"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  ColorType,
  CrosshairMode,
  type LineData,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
  createChart,
} from "lightweight-charts";

import { formatCurrency, formatUtcDateTime } from "@/lib/format";
import type { PriceChartType } from "@/types/preferences";

type PricePoint = {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

type TradeMarker = {
  timestamp: string;
  side: string;
  price: number;
  marker_type: string;
};

type PriceSnapshotChartProps = {
  prices: PricePoint[];
  markers: TradeMarker[];
  chartType?: PriceChartType;
};

function toChartTime(timestamp: string): UTCTimestamp {
  return Math.floor(new Date(timestamp).getTime() / 1000) as UTCTimestamp;
}

function buildMarkers(markers: TradeMarker[]): SeriesMarker<Time>[] {
  return markers.map((marker) => ({
    time: toChartTime(marker.timestamp),
    position: marker.marker_type === "entry" ? "belowBar" : "aboveBar",
    color: marker.marker_type === "entry" ? "#1ca97c" : "#a35f2b",
    shape: marker.marker_type === "entry" ? "arrowUp" : "arrowDown",
    text: `${marker.side} ${marker.marker_type}`,
  }));
}

export function PriceSnapshotChart({
  prices,
  markers,
  chartType = "candles",
}: PriceSnapshotChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const visiblePrices = useMemo(() => prices.slice(-720), [prices]);
  const visibleMarkers = useMemo(
    () =>
      markers.filter((marker) =>
        visiblePrices.some((price) => price.timestamp === marker.timestamp),
      ),
    [markers, visiblePrices],
  );

  useEffect(() => {
    if (!containerRef.current || visiblePrices.length < 2) {
      return;
    }

    const container = containerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth || 800,
      height: 360,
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
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
      localization: {
        priceFormatter: (price: number) => formatCurrency(price, 2),
      },
    });

    if (chartType === "candles") {
      const candleSeries = chart.addCandlestickSeries({
        upColor: "#1ca97c",
        downColor: "#b44a2d",
        borderVisible: false,
        wickUpColor: "#1ca97c",
        wickDownColor: "#b44a2d",
      });
      candleSeries.setData(
        visiblePrices.map((point) => ({
          time: toChartTime(point.timestamp),
          open: point.open,
          high: point.high,
          low: point.low,
          close: point.close,
        })),
      );
      candleSeries.setMarkers(buildMarkers(visibleMarkers));
    } else {
      const lineSeries = chart.addLineSeries({
        color: "#1b7f6f",
        lineWidth: 2,
        crosshairMarkerRadius: 4,
      });
      const data: LineData<Time>[] = visiblePrices.map((point) => ({
        time: toChartTime(point.timestamp),
        value: point.close,
      }));
      lineSeries.setData(data);
      lineSeries.setMarkers(buildMarkers(visibleMarkers));
    }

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
  }, [chartType, visibleMarkers, visiblePrices]);

  if (visiblePrices.length < 2) {
    return (
      <div className="mt-4 flex h-[360px] items-center justify-center rounded-[1.25rem] border border-dashed border-graphite/15 bg-white text-sm text-graphite/45">
        No market data available for this run
      </div>
    );
  }

  const firstPoint = visiblePrices[0];
  const lastPoint = visiblePrices[visiblePrices.length - 1];
  const low = Math.min(...visiblePrices.map((point) => point.low));
  const high = Math.max(...visiblePrices.map((point) => point.high));

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 text-xs text-graphite/50">
        <div>
          <p>First visible bar</p>
          <p className="mt-1 font-semibold text-graphite/70">
            {formatUtcDateTime(firstPoint.timestamp)}
          </p>
        </div>
        <div className="text-right">
          <p>Last close</p>
          <p className="mt-1 font-semibold text-graphite/70">
            {formatCurrency(lastPoint.close, 2)}
          </p>
        </div>
      </div>
      <div
        ref={containerRef}
        className="h-[360px] rounded-[1.25rem] border border-graphite/10 bg-white p-2"
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-graphite/45">
        <span>Low: {formatCurrency(low, 2)}</span>
        <span>High: {formatCurrency(high, 2)}</span>
        <span>Bars: {visiblePrices.length}</span>
        <span>Markers: {visibleMarkers.length}</span>
      </div>
    </div>
  );
}
