import { MeetingScreenshotEntity } from './meeting-screenshot.entity';

const nearestTo = (
  offsetMs: number,
  screenshots: MeetingScreenshotEntity[],
): MeetingScreenshotEntity =>
  screenshots.reduce((nearest, screenshot) =>
    Math.abs(screenshot.offsetMs - offsetMs) <
    Math.abs(nearest.offsetMs - offsetMs)
      ? screenshot
      : nearest,
  );

export function pickNearestScreenshots(
  screenshots: MeetingScreenshotEntity[],
  offsetsMs: number[],
): MeetingScreenshotEntity[] {
  if (!screenshots.length) return [];

  const picked = offsetsMs.map((offsetMs) => nearestTo(offsetMs, screenshots));
  return [...new Set(picked)].sort((a, b) => a.offsetMs - b.offsetMs);
}
