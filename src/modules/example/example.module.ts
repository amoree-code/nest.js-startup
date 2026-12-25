import { Module } from '@nestjs/common';
import { ExampleController } from './example.controller.js';
import { PrismaExampleRepository } from './example.prisma.repository.js';
import { ExampleRepository } from './example.repository.js';
import { ExampleService } from './example.service.js';

@Module({
  controllers: [ExampleController],
  providers: [
    ExampleService,
    // Another storage is another class here; nothing else in the feature changes.
    { provide: ExampleRepository, useClass: PrismaExampleRepository },
  ],
})
export class ExampleModule {}
