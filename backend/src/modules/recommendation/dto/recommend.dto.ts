import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsObject,
  IsIn,
} from 'class-validator';

export class RecommendFiltersDto {
  @IsOptional()
  @IsIn(['free', 'freemium', 'paid', 'open_source', 'enterprise'])
  pricing?: string;

  @IsOptional()
  @IsString()
  platform?: string;

  @IsOptional()
  @IsIn(['beginner', 'intermediate', 'advanced'])
  complexity?: string;
}

export class RecommendDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  query: string;

  @IsOptional()
  @IsObject()
  filters?: RecommendFiltersDto;
}
