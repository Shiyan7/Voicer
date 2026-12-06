import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActionsModule } from '../actions/actions.module';
import { ApiTokensModule } from '../api-tokens/api-tokens.module';
import { MeetingsModule } from '../meetings/meetings.module';
import { SearchModule } from '../search/search.module';
import { UserEntity } from '../users/user.entity';
import { McpAuthGuard } from './mcp-auth.guard';
import { McpController } from './mcp.controller';
import { McpServerFactory } from './mcp-server.factory';
import { McpAgentSessionsService } from './mcp-agent-sessions.service';
import { McpSessionTokensService } from './mcp-session-tokens.service';
import { GetMeetingTool } from './tools/get-meeting.tool';
import { GetScreenshotsTool } from './tools/get-screenshots.tool';
import { GetTranscriptTool } from './tools/get-transcript.tool';
import { ListActionItemsTool } from './tools/list-action-items.tool';
import { ListMeetingsTool } from './tools/list-meetings.tool';
import { SearchMeetingsTool } from './tools/search-meetings.tool';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    ApiTokensModule,
    MeetingsModule,
    SearchModule,
    ActionsModule,
  ],
  controllers: [McpController],
  providers: [
    McpAuthGuard,
    McpServerFactory,
    McpSessionTokensService,
    McpAgentSessionsService,
    SearchMeetingsTool,
    ListMeetingsTool,
    GetMeetingTool,
    GetTranscriptTool,
    GetScreenshotsTool,
    ListActionItemsTool,
  ],
  exports: [McpAgentSessionsService],
})
export class McpModule {}
