import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class FileValidationPipe implements PipeTransform {
  transform(value: any) {
    if (!value) return value; // Если файла нет, пропускаем
    
    // 1. Проверка размера (макс 5 МБ)
    const maxSize = 5 * 1024 * 1024; 
    if (value.size > maxSize) {
      throw new BadRequestException('Файл слишком большой. Максимум 5 МБ.');
    }

    // 2. Проверка типа (MIME-тип)
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedMimeTypes.includes(value.mimetype)) {
      throw new BadRequestException('Разрешены только изображения (JPEG, PNG).');
    }

    return value;
  }
}