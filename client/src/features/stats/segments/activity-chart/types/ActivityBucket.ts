export interface ActivityBucket {
  key: string;
  axisLabel: string;
  rangeLabel: string;
  count: number;
  durationSec: number;
  isFuture: boolean;
}
