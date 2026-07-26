
import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController, HealthController } from './app.controller';
import { AppService } from './app.service';
import { CardDataModule } from './card-data/card-data.module';
import { DatabaseModule } from './database/database.module';
import { LoggerMiddleware } from './logger.middleware';
import { AgentModule } from './agent/agent.module';
import { VenueModule } from './venue/venue.module';
import { ShoppingModule } from './shopping/shopping.module';
import { TournamentModule } from './tournament/tournament.module';
import { CoachingModule } from './coaching/coaching.module';
import { RankModule } from './rank/rank.module';
import { SearchModule } from './search/search.module';
import { AuthModule } from './auth/auth.module';
import { IdentityMiddleware } from './auth/identity.middleware';
import { OperationsModule } from './operations/operations.module';
import { CommunityModule } from './community/community.module';

@Module({
  imports: [DatabaseModule, AuthModule, OperationsModule, CardDataModule, AgentModule, VenueModule, ShoppingModule, TournamentModule, CoachingModule, RankModule, SearchModule, CommunityModule],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(IdentityMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
