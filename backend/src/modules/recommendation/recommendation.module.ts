import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RecommendationService } from './recommendation.service';
import { RecommendationController } from './recommendation.controller';
import { RecommendController } from './recommend.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [RecommendationController, RecommendController],
  providers: [RecommendationService],
  exports: [RecommendationService],
})
export class RecommendationModule {}
