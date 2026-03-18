import { Controller, Get, Param, Query } from '@nestjs/common';
import { TagsService, Tag } from './tags.service';
import { ListToolsQueryDto } from '../tools/dto/list-tools-query.dto';
import { AiTool, PaginatedResult } from '../tools/tools.service';
import { Public } from '../../../common/decorators/public.decorator';

@Public()
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  getAllTags(): Promise<Tag[]> {
    return this.tagsService.findAll();
  }

  @Get(':slug/tools')
  getToolsByTag(
    @Param('slug') slug: string,
    @Query() query: ListToolsQueryDto,
  ): Promise<PaginatedResult<AiTool>> {
    return this.tagsService.findToolsByTag(slug, query);
  }
}
