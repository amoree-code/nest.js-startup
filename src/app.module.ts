import { Module } from '@nestjs/common';
import { PrismaModule } from './lib/prisma/prisma.module.js';
import { ExampleModule } from './modules/example/example.module.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({
  imports: [PrismaModule, HealthModule, ExampleModule],
})
export class AppModule {}
