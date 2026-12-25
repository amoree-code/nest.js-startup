import { ConsoleLogger, StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { env } from './env.js';
import { DomainErrorFilter } from './shared/errors/domain-error.filter.js';

const isProduction = env.NODE_ENV === 'production';

const app = await NestFactory.create(AppModule, {
  logger: new ConsoleLogger({ json: isProduction }),
});

app.setGlobalPrefix('api');
app.use(helmet());
app.enableCors({ origin: env.CORS_ORIGINS });
// Checks every @Body, @Query and @Param against the zod schema given to it.
app.useGlobalPipes(new StandardSchemaValidationPipe());
app.useGlobalFilters(new DomainErrorFilter());
app.enableShutdownHooks();

if (!isProduction) {
  const config = new DocumentBuilder().setTitle('API').build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, config));
}

await app.listen(env.PORT);
