import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileUpload } from '../file/file-upload';
import { FileStorageService } from '../file/file-storage.service';
import { readScreenshot, SCREENSHOT_EXTENSION } from '../file/read-screenshot';
import { MeetingContentService } from './meeting-content.service';
import { MeetingScreenshotImage } from './meeting-screenshot-image';
import { MeetingScreenshotEntity } from './meeting-screenshot.entity';
import { MeetingScreenshotOutput } from './meeting-screenshot.output';
import { pickNearestScreenshots } from './pick-nearest-screenshots';

const THUMBNAIL_WIDTH = 480;
const SCREENSHOT_MIME_TYPE = 'image/jpeg';

@Injectable()
export class MeetingScreenshotsService {
  constructor(
    @InjectRepository(MeetingScreenshotEntity)
    private readonly screenshotsRepository: Repository<MeetingScreenshotEntity>,
    private readonly content: MeetingContentService,
    private readonly fileStorage: FileStorageService,
  ) {}

  async list(
    userId: string,
    meetingId: string,
  ): Promise<MeetingScreenshotOutput[]> {
    await this.content.findOwned(userId, meetingId);
    const screenshots = await this.screenshotsRepository.find({
      where: { meetingId },
      order: { offsetMs: 'ASC' },
    });
    return screenshots.map((screenshot) => this.toOutput(screenshot));
  }

  async add(
    userId: string,
    meetingId: string,
    upload: FileUpload,
    offsetMs: number,
  ): Promise<MeetingScreenshotOutput> {
    await this.content.findOwned(userId, meetingId);
    const image = await readScreenshot(upload);
    const url = await this.fileStorage.saveBuffer(
      userId,
      image,
      SCREENSHOT_EXTENSION,
    );
    const thumbUrl = await this.fileStorage.saveThumbnail(
      userId,
      url,
      THUMBNAIL_WIDTH,
    );
    const screenshot = await this.screenshotsRepository.save(
      this.screenshotsRepository.create({
        meetingId,
        offsetMs: Math.max(0, Math.round(offsetMs)),
        url,
        thumbUrl,
      }),
    );
    return this.toOutput(screenshot);
  }

  async listOffsets(meetingId: string): Promise<number[]> {
    const screenshots = await this.screenshotsRepository.find({
      where: { meetingId },
      select: { offsetMs: true },
      order: { offsetMs: 'ASC' },
    });
    return screenshots.map(({ offsetMs }) => offsetMs);
  }

  async readNearest(
    userId: string,
    meetingId: string,
    offsetsMs: number[],
  ): Promise<MeetingScreenshotImage[]> {
    const screenshots = await this.screenshotsRepository.findBy({ meetingId });
    const picked = pickNearestScreenshots(screenshots, offsetsMs);
    return Promise.all(
      picked.map(async ({ offsetMs, url }) => {
        const file = await this.fileStorage.read(userId, url);
        return {
          offsetMs,
          image: {
            mimeType: SCREENSHOT_MIME_TYPE,
            data: file.toString('base64'),
          },
        };
      }),
    );
  }

  async removeFiles(userId: string, meetingId: string): Promise<void> {
    const screenshots = await this.screenshotsRepository.findBy({ meetingId });
    await Promise.all(
      screenshots.flatMap(({ url, thumbUrl }) => [
        this.fileStorage.remove(userId, url),
        this.fileStorage.remove(userId, thumbUrl),
      ]),
    );
  }

  private toOutput(
    screenshot: MeetingScreenshotEntity,
  ): MeetingScreenshotOutput {
    return {
      id: screenshot.id,
      offsetMs: screenshot.offsetMs,
      url: this.fileStorage.signUrl(screenshot.url),
      thumbUrl: this.fileStorage.signUrl(screenshot.thumbUrl),
    };
  }
}
