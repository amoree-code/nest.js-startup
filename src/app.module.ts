import { Module } from '@nestjs/common';
import { ExampleModule } from './modules/example/example.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { PrismaModule } from './shared/database/prisma.module.js';

@Module({
  imports: [PrismaModule, HealthModule, ExampleModule],
})
export class AppModule {}
