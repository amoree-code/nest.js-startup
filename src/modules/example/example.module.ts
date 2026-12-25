import { Module } from '@nestjs/common';
import { CreateExample } from './application/create-example.js';
import { DeleteExample } from './application/delete-example.js';
import { EditExampleName } from './application/edit-example-name.js';
import { ListExamples } from './application/list-examples.js';
import { ExampleRepository } from './domain/example.repository.js';
import { ExampleController } from './http/example.controller.js';
import { PrismaExampleRepository } from './infrastructure/prisma-example.repository.js';

@Module({
  controllers: [ExampleController],
  providers: [
    ListExamples,
    CreateExample,
    EditExampleName,
    DeleteExample,
    // Another storage is another class here; nothing else in the feature changes.
    { provide: ExampleRepository, useClass: PrismaExampleRepository },
  ],
})
export class ExampleModule {}
