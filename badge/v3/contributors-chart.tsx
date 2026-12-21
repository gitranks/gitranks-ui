import { CardFrame, Line, Num, Words } from './card-frame';
import { dot } from './card-parts';
import type { BadgeParams } from './catalogue.types';
import { Plot } from './chart-plot';
import type { Drawing } from './drawing';
import type { OrgFacts, RepoFacts } from './facts';
import { formatFull } from './format';
import { monthLabelOf } from './month';
import type { CardPalette } from './schemes';

type BarPoint = { label: string; value: number };

/** Bars over a y axis with gridlines; the last bar is the latest month. */
function BarsChart({
  points,
  palette,
  width,
  height,
}: Readonly<{ points: BarPoint[]; palette: CardPalette; width: number; height: number }>) {
  const axis = 44;
  const slot = (width - axis) / points.length;
  const bar = slot * 0.7;
  return (
    <Plot
      width={width}
      height={height}
      axis={axis}
      max={Math.max(...points.map(({ value }) => value))}
      palette={palette}
      labels={points.map(({ label }, index) => ({
        key: String(index),
        left: axis + index * slot,
        width: slot,
        label,
        align: 'center',
      }))}
      shapes={(y, plotHeight) => (
        <>
          {points.map(({ value }, index) => {
            const h = Math.max(0, plotHeight - y(value));
            return (
              <rect
                key={index}
                x={axis + index * slot + (slot - bar) / 2}
                y={plotHeight - h}
                width={bar}
                height={h}
                rx="3"
                fill={palette.accent}
              />
            );
          })}
        </>
      )}
    />
  );
}

export function contributorsChart(entity: RepoFacts | OrgFacts, params: BadgeParams): Drawing | null {
  const series = entity.pulseSeries;
  if (!entity.pulse || !series?.months.length) return null;
  const from = Math.max(0, series.months.length - 12);
  const points = series.months.slice(from).map((month, offset) => ({
    label: monthLabelOf(month).slice(0, 3),
    value: (series.activeLinked[from + offset] ?? 0) + (series.activeAnonymous[from + offset] ?? 0),
  }));
  const latest = points[points.length - 1];
  const name = entity.kind === 'repo' ? entity.nameWithOwner : entity.login;
  return {
    width: 800,
    height: 300,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={params.logo}
        title="active contributors per month"
        name={name}
        width={800}
        height={300}
        scale={1.5}
      >
        <Line color={palette.muted} size={15} style={{ marginTop: 10 }}>
          <Num size={24} color={palette.text}>
            {formatFull(latest.value)}
          </Num>
          <Words>{` in ${latest.label}${dot}${formatFull(entity.pulse?.active12 ?? 0)} in 12 months`}</Words>
        </Line>
        <BarsChart points={points} palette={palette} width={752} height={182} />
      </CardFrame>
    ),
  };
}
