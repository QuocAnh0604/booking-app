import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/entities/user.entity';
import { CourtPolicy } from './court.policy';
import { CourtService } from './court.service';
import { CreateCourtDto } from './dto/create-court.dto';
import { FilterCourtDto } from './dto/filter-court.dto';
import { UpdateCourtDto } from './dto/update-court.dto';

@Controller('courts')
export class CourtController {
  constructor(private readonly courtService: CourtService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Can(CourtPolicy, 'create')
  create(@Body() dto: CreateCourtDto) {
    return this.courtService.create(dto);
  }

  @Get()
  @Can(CourtPolicy, 'view')
  findAll(@CurrentUser() user: User, @Query() filter: FilterCourtDto) {
    return this.courtService.findAll(user, filter);
  }

  @Get(':id')
  @Can(CourtPolicy, 'view')
  findOne(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.courtService.findOne(user, id);
  }

  @Patch(':id')
  @Can(CourtPolicy, 'update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCourtDto,
  ) {
    return this.courtService.update(id, dto);
  }

  @Patch(':id/activate')
  @Can(CourtPolicy, 'update')
  activate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.courtService.activate(id);
  }
  @Patch(':id/deactivate')
  @Can(CourtPolicy, 'update')
  deactivate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.courtService.deactivate(id);
  }
  @Patch(':id/maintenance')
  @Can(CourtPolicy, 'update')
  maintenance(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.courtService.maintenance(id);
  }

  @Delete(':id')
  @Can(CourtPolicy, 'remove')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.courtService.remove(id);
  }
}
