import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ToolsService, AiTool, ToolReview, PaginatedResult } from './tools.service';
import { ListToolsQueryDto } from './dto/list-tools-query.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';

@Controller('tools')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  @Public()
  @Get()
  list(@Query() query: ListToolsQueryDto): Promise<PaginatedResult<AiTool>> {
    return this.toolsService.findAll(query);
  }

  @Public()
  @Get(':slug')
  getOne(@Param('slug') slug: string): Promise<AiTool> {
    return this.toolsService.findBySlug(slug);
  }

  @Public()
  @Get(':slug/reviews')
  getReviews(
    @Param('slug') slug: string,
    @Query('sort') sort?: 'newest' | 'highest' | 'lowest',
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<PaginatedResult<ToolReview>> {
    return this.toolsService.findReviews(
      slug,
      sort || 'newest',
      limit ? Number(limit) : 20,
      offset ? Number(offset) : 0,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/reviews')
  @HttpCode(HttpStatus.CREATED)
  submitReview(
    @Param('slug') slug: string,
    @Body() dto: CreateReviewDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ToolReview> {
    return this.toolsService.submitReview(slug, user.id, dto);
  }

  @Public()
  @Post(':slug/reviews/:reviewId/helpful')
  @HttpCode(HttpStatus.OK)
  markReviewHelpful(
    @Param('reviewId') reviewId: string,
  ): Promise<{ helpful_count: number }> {
    return this.toolsService.markReviewHelpful(reviewId);
  }

  @Public()
  @Get(':slug/alternatives')
  getAlternatives(@Param('slug') slug: string): Promise<AiTool[]> {
    return this.toolsService.findAlternatives(slug);
  }
}
