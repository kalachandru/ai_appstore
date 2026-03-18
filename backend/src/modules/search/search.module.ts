import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { TypesenseService } from './typesense.service';

@Module({
  imports: [DatabaseModule],
  controllers: [SearchController],
  providers: [SearchService, TypesenseService],
  exports: [SearchService, TypesenseService],
})
export class SearchModule {}
