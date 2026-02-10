import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Setup Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('Mini E-Commerce API')
    .setDescription('The Mini E-Commerce API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  // Create the Document
  const document = SwaggerModule.createDocument(app, config);

  // Setup the route (http://localhost:3000/api)
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
}
bootstrap();
