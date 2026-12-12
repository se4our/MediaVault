import { OmitType, PartialType } from '@nestjs/swagger';
import { AddLibraryItemDto } from './add-library-item.dto';

export class UpdateLibraryItemDto extends PartialType(
  OmitType(AddLibraryItemDto, ['item_id'] as const),
) {}
