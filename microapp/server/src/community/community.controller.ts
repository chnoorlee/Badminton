import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { PortalRequest } from '../auth/portal-identity';
import { requestIdentity } from '../auth/portal-identity';
import { CommunityService } from './community.service';

@Controller('api/community')
export class CommunityController {
  constructor(private readonly community: CommunityService) {}

  @Get('posts')
  @HttpCode(200)
  posts(
    @Query('section') section?: string,
    @Query('content_type') contentType?: string,
    @Query('level') level?: string,
    @Query('query') query?: string,
    @Query('scope') scope?: string,
    @Query('limit') limit?: number,
  ) {
    return this.community.listPosts({ section, contentType, level, query, scope, limit: Number(limit) });
  }

  @Get('posts/:id')
  @HttpCode(200)
  post(@Param('id') id: number) { return this.community.getPost(Number(id)); }

  @Post('posts')
  @HttpCode(201)
  createPost(@Req() request: PortalRequest, @Body() body: Record<string, string>) {
    return this.community.createPost({
      authorId: requestIdentity(request).userId,
      authorName: body.author_name,
      douyinId: body.douyin_id,
      section: body.section,
      contentType: body.content_type,
      title: body.title,
      body: body.body,
      mediaUrl: body.media_url,
      level: body.level,
      tags: body.tags,
      sourceRoute: body.source_route,
    });
  }

  @Post('posts/:id/like')
  @HttpCode(200)
  like(@Param('id') id: number) { return this.community.likePost(Number(id)); }

  @Get('posts/:id/comments')
  @HttpCode(200)
  comments(
    @Param('id') id: number,
    @Query('limit') limit?: number,
    @Query('before_id') beforeId?: number,
  ) {
    return this.community.comments(Number(id), { limit: Number(limit), beforeId: Number(beforeId) });
  }

  @Post('posts/:id/comments')
  @HttpCode(201)
  addComment(
    @Req() request: PortalRequest,
    @Param('id') id: number,
    @Body() body: { author_name?: string; body?: string },
  ) {
    return this.community.addComment(Number(id), requestIdentity(request).userId, body.author_name, body.body);
  }

  @Get('rewards')
  @HttpCode(200)
  rewards(@Req() request: PortalRequest) {
    return this.community.rewards(requestIdentity(request).userId);
  }

  @Get('messages/:peerId')
  @HttpCode(200)
  messages(
    @Req() request: PortalRequest,
    @Param('peerId') peerId: string,
    @Query('limit') limit?: number,
    @Query('before_id') beforeId?: number,
  ) {
    return this.community.messages(requestIdentity(request).userId, peerId, {
      limit: Number(limit),
      beforeId: Number(beforeId),
    });
  }

  @Post('messages/:peerId')
  @HttpCode(201)
  sendMessage(
    @Req() request: PortalRequest,
    @Param('peerId') peerId: string,
    @Body() body: { body?: string },
  ) {
    return this.community.sendMessage(requestIdentity(request).userId, peerId, body.body);
  }
}
