import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import { ExampleRepository } from '../domain/example.repository.js';

@Injectable()
export class DeleteExample {
  constructor(private readonly examples: ExampleRepository) {}

  async execute(id: string) {
    const deleted = await this.examples.delete(id);
    if (!deleted) throw new NotFoundError('Example not found.');
  }
}
