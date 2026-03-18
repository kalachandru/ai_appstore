import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { RecommendationService, RecommendationRequest } from './recommendation.service';
import { AiTool } from '../catalog/tools/tools.service';
import { Public } from '../../common/decorators/public.decorator';

@Public()
@Controller('recommendations')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get('featured')
  getFeatured(@Query('limit') limit?: number): Promise<AiTool[]> {
    return this.recommendationService.getFeaturedTools(limit ? Number(limit) : 6);
  }

  @Get('trending')
  getTrending(@Query('limit') limit?: number): Promise<AiTool[]> {
    return this.recommendationService.getTrendingTools(limit ? Number(limit) : 10);
  }

  @Post()
  getRecommendations(@Body() request: RecommendationRequest): Promise<AiTool[]> {
    return this.recommendationService.getRecommendations(request);
  }
}
