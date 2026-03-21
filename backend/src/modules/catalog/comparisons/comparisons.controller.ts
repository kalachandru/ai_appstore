import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Res,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { IsArray, IsUUID } from 'class-validator';
import { ComparisonsService } from './comparisons.service';
import { Public } from '../../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../../../common/guards/optional-jwt.guard';

class CreateComparisonDto {
  @IsArray()
  @IsUUID('4', { each: true })
  tool_ids: string[];
}

class ClaudeTakeDto {
  @IsArray()
  @IsUUID('4', { each: true })
  tool_ids: string[];
}

@Controller('comparisons')
export class ComparisonsController {
  constructor(private readonly comparisons: ComparisonsService) {}

  @Post()
  @UseGuards(OptionalJwtGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateComparisonDto, @Request() req: any) {
    const userId = req.user?.id ?? null;
    return this.comparisons.create(dto.tool_ids, userId);
  }

  @Get(':slug')
  @Public()
  async findOne(@Param('slug') slug: string) {
    return this.comparisons.findBySlug(slug);
  }

  @Post('claude-take')
  @Public()
  async claudeTake(@Body() dto: ClaudeTakeDto, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.flushHeaders();

    const tools = await this.comparisons.getToolSummaries(dto.tool_ids);
    const stream = this.comparisons.streamClaudeTake(tools);

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  }
}
