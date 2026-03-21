import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ToolsService } from './tools/tools.service';
import { ToolsController } from './tools/tools.controller';
import { CategoriesService } from './categories/categories.service';
import { CategoriesController } from './categories/categories.controller';
import { TagsService } from './tags/tags.service';
import { TagsController } from './tags/tags.controller';
import { ComparisonsController } from './comparisons/comparisons.controller';
import { ComparisonsService } from './comparisons/comparisons.service';
import { EditorPicksController } from './editor-picks/editor-picks.controller';
import { EditorPicksService } from './editor-picks/editor-picks.service';
import { ScoringService } from './scoring/scoring.service';

@Module({
  imports: [DatabaseModule],
  controllers: [
    ToolsController,
    CategoriesController,
    TagsController,
    ComparisonsController,
    EditorPicksController,
  ],
  providers: [
    ToolsService,
    CategoriesService,
    TagsService,
    ComparisonsService,
    EditorPicksService,
    ScoringService,
  ],
  exports: [ToolsService, CategoriesService, TagsService, ScoringService],
})
export class CatalogModule {}
