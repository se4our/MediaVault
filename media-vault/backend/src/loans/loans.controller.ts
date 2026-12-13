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
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateLoanDto } from './dto/create-loan.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Loans')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.loansService.findAllByUser(req.user.id);
  }

  @Get('all')
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  findAllGlobal() {
    return this.loansService.findAllGlobal();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.loansService.findOne(id, req.user.id);
  }

  @Post()
  create(@Request() req: any, @Body() dto: CreateLoanDto) {
    return this.loansService.create(req.user.id, dto);
  }

  @Patch(':id/return')
  returnLoan(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.loansService.returnLoan(id, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.loansService.remove(id, req.user.id);
  }
}
