import { Controller, Get, Query } from '@nestjs/common';
import { EditorPicksService } from './editor-picks.service';
import { Public } from '../../../common/decorators/public.decorator';

@Public()
@Controller('editor-picks')
export class EditorPicksController {
  constructor(private readonly editorPicks: EditorPicksService) {}

  @Get()
  findAll(
    @Query('pick_type') pickType = 'featured',
    @Query('limit') limit = '6',
  ) {
    return this.editorPicks.findAll(pickType, parseInt(limit, 10));
  }
}
