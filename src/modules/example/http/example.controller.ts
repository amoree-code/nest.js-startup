import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse } from '@nestjs/swagger';
import { CreateExample } from '../application/create-example.js';
import { DeleteExample } from '../application/delete-example.js';
import { EditExampleName } from '../application/edit-example-name.js';
import { ListExamples } from '../application/list-examples.js';
import {
  type ExampleBody,
  exampleBody,
  exampleId,
  examplePage,
  exampleResponse,
  type ListExamplesQuery,
  listExamplesQuery,
  toResponse,
} from './example.schema.js';

@Controller('example')
export class ExampleController {
  constructor(
    private readonly listExamples: ListExamples,
    private readonly createExample: CreateExample,
    private readonly editExampleName: EditExampleName,
    private readonly deleteExample: DeleteExample,
  ) {}

  @Get()
  @ApiOkResponse({ standardSchema: examplePage })
  async list(@Query({ schema: listExamplesQuery }) query: ListExamplesQuery) {
    const { items, ...page } = await this.listExamples.execute(query);
    return { items: items.map(toResponse), ...page };
  }

  @Post()
  @ApiCreatedResponse({ standardSchema: exampleResponse })
  async create(@Body({ schema: exampleBody }) { name }: ExampleBody) {
    return toResponse(await this.createExample.execute(name));
  }

  @Put(':id')
  @ApiOkResponse({ standardSchema: exampleResponse })
  @ApiNotFoundResponse()
  async editName(
    @Param('id', { schema: exampleId }) id: string,
    @Body({ schema: exampleBody }) { name }: ExampleBody,
  ) {
    return toResponse(await this.editExampleName.execute(id, name));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNotFoundResponse()
  async delete(@Param('id', { schema: exampleId }) id: string) {
    await this.deleteExample.execute(id);
  }
}
