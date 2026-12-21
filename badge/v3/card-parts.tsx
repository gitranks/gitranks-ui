import { Num } from './card-frame';
import type { CardPalette } from './schemes';

export const dot = ' · ';

export function Bar({
  share,
  palette,
  height = 5,
}: Readonly<{ share: number; palette: CardPalette; height?: number }>) {
  const width = `${Math.round(Math.min(1, Math.max(0.03, share)) * 100)}%`;
  return (
    <div style={{ display: 'flex', height, borderRadius: height, backgroundColor: palette.track, overflow: 'hidden' }}>
      <div style={{ display: 'flex', width, height, backgroundColor: palette.accent }} />
    </div>
  );
}

export function Stat({
  value,
  label,
  palette,
  size = 17,
}: Readonly<{ value: string; label: string; palette: CardPalette; size?: number }>) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, color: palette.muted }}>
      <Num size={size} color={palette.text}>
        {value}
      </Num>
      <div style={{ display: 'flex' }}>{label}</div>
    </div>
  );
}
