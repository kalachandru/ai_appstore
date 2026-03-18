import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ToolsService } from './tools/tools.service';
import { ToolsController } from './tools/tools.controller';
import { CategoriesService } from './categories/categories.service';
import { CategoriesController } from './categories/categories.controller';
import { TagsService } from './tags/tags.service';
import { TagsController } from './tags/tags.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [ToolsController, CategoriesController, TagsController],
  providers: [ToolsService, CategoriesService, TagsService],
  exports: [ToolsService, CategoriesService, TagsService],
})
export class CatalogModule {}
