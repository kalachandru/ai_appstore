import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsIn,
  IsArray,
  IsNumber,
  IsBoolean,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ToolRecommendationDto {
  @IsUUID()
  tool_id: string;

  @IsOptional()
  @IsNumber()
  relevance_score?: number;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class WorkflowStepDto {
  @IsNumber()
  step_number: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsBoolean()
  is_optional?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToolRecommendationDto)
  tool_recommendations?: ToolRecommendationDto[];
}

export class CreateWorkflowDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  task_pattern: string;

  @IsUUID()
  category_id: string;

  @IsIn(['beginner', 'intermediate', 'advanced'])
  complexity: string;

  @IsOptional()
  @IsString()
  estimated_time?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => WorkflowStepDto)
  steps: WorkflowStepDto[];
}
