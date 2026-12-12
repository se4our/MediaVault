import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Раздача загруженных файлов по адресу /uploads/...
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // 1. Разрешаем CORS (чтобы фронтенд на Vue мог делать запросы к серверу)
  app.enableCors();

  // 2. Глобальная валидация данных (DTO)
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Отсекает лишние поля, которых нет в DTO
    transform: true, // Автоматически преобразует типы
  }));

  // 3. Глобальный фильтр ошибок
  // Теперь при любой ошибке клиент получит JSON, а не стек вызовов
  app.useGlobalFilters(new HttpExceptionFilter());

  // 4. Настройка Swagger (Документация API)
  const config = new DocumentBuilder()
    .setTitle('MediaVault API')
    .setDescription('API для домашней библиотеки и фильмотеки')
    .setVersion('1.0')
    .addBearerAuth() // Добавляет кнопку "Authorize" (замочек) для JWT токена
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // 5. Запуск сервера
  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 Сервер запущен: http://localhost:${port}`);
  console.log(`📚 Swagger доступен: http://localhost:${port}/api`);
}

bootstrap();
