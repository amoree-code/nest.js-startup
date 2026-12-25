import { Injectable } from '@nestjs/common';
import { ExampleRepository } from '../domain/example.repository.js';

@Injectable()
export class CreateExample {
  constructor(private readonly examples: ExampleRepository) {}

  execute(name: string) {
    return this.examples.create(name);
  }
}
