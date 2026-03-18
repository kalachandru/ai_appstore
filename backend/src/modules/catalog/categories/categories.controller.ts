import { Controller, Get, Param, Query } from '@nestjs/common';
import { CategoriesService, Category } from './categories.service';
import { ListToolsQueryDto } from '../tools/dto/list-tools-query.dto';
import { AiTool, PaginatedResult } from '../tools/tools.service';
import { Public } from '../../../common/decorators/public.decorator';

@Public()
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  getAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  @Get(':slug')
  getOne(@Param('slug') slug: string): Promise<Category> {
    return this.categoriesService.findBySlug(slug);
  }

  @Get(':slug/tools')
  getTools(
    @Param('slug') slug: string,
    @Query() query: ListToolsQueryDto,
  ): Promise<PaginatedResult<AiTool>> {
    return this.categoriesService.findTools(slug, query);
  }
}
