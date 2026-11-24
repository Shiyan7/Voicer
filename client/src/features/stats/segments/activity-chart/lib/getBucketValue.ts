import { ActivityBucket } from '../types/ActivityBucket';
import { ActivityMetric } from '../types/ActivityMetric';

export const getBucketValue = (
  bucket: ActivityBucket,
  metric: ActivityMetric,
) => (metric === 'count' ? bucket.count : bucket.durationSec);
