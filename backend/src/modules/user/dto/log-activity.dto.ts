import {
  IsIn,
  IsOptional,
  IsObject,
  IsUUID,
  IsString,
} from 'class-validator';

export class LogActivityDto {
  @IsIn([
    'search',
    'view_tool',
    'click_outbound',
    'bookmark',
    'compare',
    'workflow_view',
  ])
  event_type: string;

  @IsOptional()
  @IsObject()
  event_data?: Record<string, unknown>;

  @IsOptional()
  @IsUUID()
  tool_id?: string;

  @IsOptional()
  @IsUUID()
  workflow_id?: string;

  @IsString()
  session_id: string;

  @IsOptional()
  @IsString()
  source_page?: string;
}
