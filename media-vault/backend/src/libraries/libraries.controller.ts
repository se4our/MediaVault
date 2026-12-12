import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LibrariesService } from './libraries.service';
import { CreateLibraryDto } from './dto/create-library.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';
import { AddLibraryItemDto } from './dto/add-library-item.dto';
import { UpdateLibraryItemDto } from './dto/update-library-item.dto';
import { AddLibraryMemberDto } from './dto/add-library-member.dto';

@ApiTags('libraries')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('libraries')
export class LibrariesController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Post()
  create(@Request() req: any, @Body() dto: CreateLibraryDto) {
    return this.librariesService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Request() req: any) {
    return this.librariesService.findAllByUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.librariesService.findOne(id, req.user.id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
    @Body() dto: UpdateLibraryDto,
  ) {
    return this.librariesService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.librariesService.remove(id, req.user.id);
  }

  @Post(':id/items')
  addItem(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
    @Body() dto: AddLibraryItemDto,
  ) {
    return this.librariesService.addItem(id, req.user.id, dto);
  }

  @Patch(':id/items/:itemId')
  updateItem(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Request() req: any,
    @Body() dto: UpdateLibraryItemDto,
  ) {
    return this.librariesService.updateItem(id, itemId, req.user.id, dto);
  }

  @Delete(':id/items/:itemId')
  removeItem(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Request() req: any,
  ) {
    return this.librariesService.removeItem(id, itemId, req.user.id);
  }

  @Post(':id/members')
  addMember(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
    @Body() dto: AddLibraryMemberDto,
  ) {
    return this.librariesService.addMember(id, req.user.id, dto);
  }

  @Delete(':id/members/:memberId')
  removeMember(
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
    @Request() req: any,
  ) {
    return this.librariesService.removeMember(id, memberId, req.user.id);
  }
}
