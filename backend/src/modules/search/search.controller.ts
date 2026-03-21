import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { SearchService, SearchQuery } from './search.service';
import { AiTool, PaginatedResult } from '../catalog/tools/tools.service';
import { Public } from '../../common/decorators/public.decorator';
import { OptionalJwtGuard } from '../../common/guards/optional-jwt.guard';

@Public()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @UseGuards(OptionalJwtGuard)
  search(
    @Query('q') q: string,
    @Query('category') category?: string,
    @Query('pricing') pricing?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Request() req?: any,
  ): Promise<PaginatedResult<AiTool>> {
    const query: SearchQuery = {
      q: q || '',
      category,
      pricing,
      limit: limit ? Number(limit) : 20,
      offset: offset ? Number(offset) : 0,
      userId: req?.user?.id,
    };
    return this.searchService.search(query);
  }

  @Get('trending')
  trending(@Query('limit') limit?: number): Promise<Array<{ query: string; count: number }>> {
    return this.searchService.getTrending(limit ? Number(limit) : 10);
  }

  @Get('autocomplete')
  autocomplete(
    @Query('q') q: string,
    @Query('limit') limit?: number,
  ): Promise<Array<{ id: string; name: string; slug: string; logo_url: string | null }>> {
    return this.searchService.autocomplete(q || '', limit ? Number(limit) : 5);
  }
}
