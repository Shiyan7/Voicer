import type { ApiTokenOutput } from '@schema';

import { ApiTokenView } from '../types/ApiTokenView';
import { toApiTokenView } from './toApiTokenView';

export const mapApiTokenViews = (
  apiTokens?: ApiTokenOutput[] | null,
): ApiTokenView[] => apiTokens?.map(toApiTokenView) ?? [];
