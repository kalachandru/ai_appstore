import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  IsUUID,
  IsIn,
  IsBoolean,
  IsNumber,
  IsArray,
  IsObject,
  Min,
  Max,
} from 'class-validator';

export class CreateToolDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsUUID()
  category_id: string;

  @IsUrl()
  website_url: string;

  @IsOptional()
  @IsUrl()
  logo_url?: string;

  @IsIn(['free', 'freemium', 'paid', 'open_source', 'enterprise', 'contact_sales'])
  pricing_model: string;

  @IsOptional()
  @IsObject()
  pricing_details?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  platforms?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  integrations?: string[];

  @IsOptional()
  @IsBoolean()
  api_available?: boolean;

  @IsOptional()
  @IsString()
  company_name?: string;

  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(2100)
  founded_year?: number;
}
