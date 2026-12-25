import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../shared/errors/domain.error.js';
import { ExampleRepository } from '../domain/example.repository.js';

@Injectable()
export class EditExampleName {
  constructor(private readonly examples: ExampleRepository) {}

  async execute(id: string, name: string) {
    const example = await this.examples.rename(id, name);
    if (!example) throw new NotFoundError('Example not found.');
    return example;
  }
}
