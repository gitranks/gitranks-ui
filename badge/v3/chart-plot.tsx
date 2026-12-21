import type { ReactElement } from 'react';

import { axisTicks } from './card-frame';
import { formatCompact } from './format';
import type { CardPalette } from './schemes';

const CHART_BOTTOM = 22;

/** The y axis of a chart: round ticks from 0 to above `max`, and the y of a value in a plot `height` tall. */
function yAxis(max: number, height: number) {
  const ticks = axisTicks(Math.max(max, 1));
  const top = ticks[ticks.length - 1];
  const plotHeight = height - CHART_BOTTOM;
  const y = (value: number) => Math.round(((1 - value / top) * (plotHeight - 4) + 4) * 10) / 10;
  return { ticks, y, plotHeight };
}

export type AxisLabel = { key: string; left: number; width: number; label: string; align: 'flex-start' | 'center' };

/**
 * A chart's frame: gridlines with their values on the left, labels under the plot, and the plot's own shapes drawn
 * over the gridlines.
 */
export function Plot({
  width,
  height,
  axis,
  max,
  palette,
  labels,
  shapes,
}: Readonly<{
  width: number;
  height: number;
  axis: number;
  max: number;
  palette: CardPalette;
  labels: AxisLabel[];
  shapes: (y: (value: number) => number, plotHeight: number) => ReactElement;
}>) {
  const { ticks, y, plotHeight } = yAxis(max, height);
  return (
    <div style={{ display: 'flex', position: 'relative', width, height, marginTop: 10 }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', top: 0, left: 0 }}
        aria-hidden="true"
      >
        {ticks.map((tick) => (
          <path key={tick} d={`M${axis} ${y(tick)} H${width}`} stroke={palette.track} strokeWidth="1" />
        ))}
        {shapes(y, plotHeight)}
      </svg>
      {ticks.map((tick) => (
        <div
          key={tick}
          style={{
            position: 'absolute',
            left: 0,
            top: y(tick) - 8,
            width: axis - 8,
            display: 'flex',
            justifyContent: 'flex-end',
            fontFamily: 'JetBrains Mono',
            fontWeight: 700,
            fontSize: 11,
            color: palette.muted,
          }}
        >
          {formatCompact(tick)}
        </div>
      ))}
      {labels.map(({ key, left, width: labelWidth, label, align }) => (
        <div
          key={key}
          style={{
            position: 'absolute',
            left,
            top: plotHeight + 6,
            width: labelWidth,
            display: 'flex',
            justifyContent: align,
            fontSize: 12,
            color: palette.muted,
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}
