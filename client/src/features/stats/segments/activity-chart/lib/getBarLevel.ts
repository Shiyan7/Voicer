import { BAR_LEVELS } from '../config/BAR_LEVELS';
import { BarLevel } from '../types/BarLevel';

export const getBarLevel = (value: number, max: number): BarLevel =>
  Math.min(
    BAR_LEVELS,
    Math.max(1, Math.ceil((value / max) * BAR_LEVELS)),
  ) as BarLevel;
