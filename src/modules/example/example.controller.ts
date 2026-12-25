import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse } from '@nestjs/swagger';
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
import { ExampleService } from './example.service.js';

@Controller('example')
export class ExampleController {
  constructor(private readonly examples: ExampleService) {}

  @Get()
  @ApiOkResponse({ standardSchema: examplePage })
  async list(@Query({ schema: listExamplesQuery }) query: ListExamplesQuery) {
    const { items, ...page } = await this.examples.list(query);
    return { items: items.map(toResponse), ...page };
  }

  @Post()
  @ApiCreatedResponse({ standardSchema: exampleResponse })
  async create(@Body({ schema: exampleBody }) { name }: ExampleBody) {
    return toResponse(await this.examples.create(name));
  }

  @Put(':id')
  @ApiOkResponse({ standardSchema: exampleResponse })
  @ApiNotFoundResponse()
  async rename(
    @Param('id', { schema: exampleId }) id: string,
    @Body({ schema: exampleBody }) { name }: ExampleBody,
  ) {
    return toResponse(await this.examples.rename(id, name));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNotFoundResponse()
  async delete(@Param('id', { schema: exampleId }) id: string) {
    await this.examples.delete(id);
  }
}
