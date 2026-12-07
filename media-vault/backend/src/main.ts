import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Включаем CORS, чтобы фронтенд мог делать запросы
  app.enableCors();

  // Включаем глобальную валидацию данных (DTO)
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Отсекает лишние поля, которых нет в DTO
    transform: true, // Автоматически преобразует типы (строку в число и т.д.)
  }));

  // Настройка Swagger (Документация)
  const config = new DocumentBuilder()
    .setTitle('MediaVault API')
    .setDescription('API для домашней библиотеки и фильмотеки')
    .setVersion('1.0')
    .addBearerAuth() // Для передачи JWT токена
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Доступно по адресу /api

  await app.listen(process.env.PORT || 3000);
  console.log(`🚀 Сервер запущен: http://localhost:${process.env.PORT || 3000}`);
  console.log(`📚 Swagger доступен: http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();