import { Injectable } from '@nestjs/common';
import { type ExampleFilter, ExampleRepository } from '../domain/example.repository.js';

@Injectable()
export class ListExamples {
  constructor(private readonly examples: ExampleRepository) {}

  execute(filter: ExampleFilter) {
    return this.examples.list(filter);
  }
}
