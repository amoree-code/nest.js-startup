import { Injectable, NotFoundException } from '@nestjs/common';
import { type ExampleFilter, ExampleRepository } from './example.repository.js';

/** The rules of the feature. It knows the repository's contract, not Prisma. */
@Injectable()
export class ExampleService {
  constructor(private readonly examples: ExampleRepository) {}

  list(filter: ExampleFilter) {
    return this.examples.list(filter);
  }

  create(name: string) {
    return this.examples.create(name);
  }

  async rename(id: string, name: string) {
    const example = await this.examples.rename(id, name);
    if (!example) throw new NotFoundException('Example not found.');
    return example;
  }

  async delete(id: string) {
    const deleted = await this.examples.delete(id);
    if (!deleted) throw new NotFoundException('Example not found.');
  }
}
