import { Controller, Get, Query } from '@nestjs/common';
import { SearchService, SearchQuery } from './search.service';
import { AiTool, PaginatedResult } from '../catalog/tools/tools.service';
import { Public } from '../../common/decorators/public.decorator';

@Public()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  search(
    @Query('q') q: string,
    @Query('category') category?: string,
    @Query('pricing') pricing?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<PaginatedResult<AiTool>> {
    const query: SearchQuery = {
      q: q || '',
      category,
      pricing,
      limit: limit ? Number(limit) : 20,
      offset: offset ? Number(offset) : 0,
    };
    return this.searchService.search(query);
  }

  @Get('autocomplete')
  autocomplete(
    @Query('q') q: string,
    @Query('limit') limit?: number,
  ): Promise<Array<{ id: string; name: string; slug: string; logo_url: string | null }>> {
    return this.searchService.autocomplete(q || '', limit ? Number(limit) : 5);
  }
}
