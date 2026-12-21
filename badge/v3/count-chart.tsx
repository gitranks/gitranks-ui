import { CardFrame, Line, Num } from './card-frame';
import { COUNT_CHART_MIN_POINTS, countSeries, rankPropOf } from './catalogue';
import type { BadgeParams } from './catalogue.types';
import { type AxisLabel, Plot } from './chart-plot';
import type { Drawing } from './drawing';
import type { UserFacts } from './facts';
import { formatCompact } from './format';
import { monthKeysOf, monthLabelOf } from './month';
import { toneColor } from './schemes';
import type { By } from './types';

const COUNT_TITLE: Record<By, string> = {
  stars: 'stars on own repos',
  contributions: 'contribution stars',
  followers: 'followers',
};

const countUnit = (by: By) => (by === 'followers' ? ' followers' : ' ★');

export function userCountChart(user: UserFacts, params: BadgeParams, now: Date): Drawing | null {
  const prop = rankPropOf(params.by);
  const snapshots = countSeries(user, params.by).slice(-24);
  if (snapshots.length < COUNT_CHART_MIN_POINTS) return null;
  const current = user[prop] ?? snapshots[snapshots.length - 1][1];
  const thisStart = user.snapshots?.[monthKeysOf(now).thisKey]?.[prop];
  const gain = typeof thisStart === 'number' ? current - thisStart : null;
  const values = [...snapshots.map(([, value]) => value), current];
  const keys = snapshots.map(([key]) => key);

  const width = 752;
  const height = 182;
  const axis = 52;
  const plotWidth = width - axis - 6;
  const x = (index: number) => Math.round((axis + (index / (values.length - 1)) * plotWidth) * 10) / 10;
  const labelEvery = Math.max(1, Math.ceil(keys.length / 5));
  const labels: AxisLabel[] = keys
    .map((key, index) => ({ key, index }))
    .filter(({ index }) => index % labelEvery === 0)
    .map(({ key, index }) => ({
      key,
      left: Math.min(x(index) - 40, width - 80),
      width: 80,
      label: monthLabelOf(key),
      align: index === 0 ? 'flex-start' : 'center',
    }));

  return {
    width: 800,
    height: 300,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={params.logo}
        title={`${COUNT_TITLE[params.by]} · last ${keys.length} months`}
        name={user.login}
        width={800}
        height={300}
        scale={1.5}
      >
        <Line color={palette.muted} size={15} style={{ marginTop: 10 }}>
          <Num size={24} color={palette.text}>{`${formatCompact(current)}${countUnit(params.by)}`}</Num>
          {gain !== null && gain > 0 ? (
            <Num size={15} color={toneColor('positive', palette.ground, palette.text)}>
              {`  +${formatCompact(gain)} this month`}
            </Num>
          ) : null}
        </Line>
        <Plot
          width={width}
          height={height}
          axis={axis}
          max={Math.max(...values)}
          palette={palette}
          labels={labels}
          shapes={(y, plotHeight) => {
            const line = `M${values.map((value, index) => `${x(index)} ${y(value)}`).join(' L')}`;
            const area = `${line} L${x(values.length - 1)} ${plotHeight} L${x(0)} ${plotHeight} Z`;
            return (
              <>
                <path d={area} fill={palette.accent} fillOpacity="0.1" />
                <path
                  d={line}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <circle cx={x(values.length - 1)} cy={y(current)} r="4" fill={palette.accent} />
              </>
            );
          }}
        />
      </CardFrame>
    ),
  };
}
