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
import { VenuePolicy } from './venue.policy';
import { VenueService } from './venue.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { FilterVenueDto } from './dto/filter-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';

@Controller('venues')
export class VenueController {
  constructor(private readonly venueService: VenueService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Can(VenuePolicy, 'create')
  create(@Body() dto: CreateVenueDto) {
    return this.venueService.create(dto);
  }

  @Get()
  @Can(VenuePolicy, 'view')
  findAll(@CurrentUser() user: User, @Query() filter: FilterVenueDto) {
    return this.venueService.findAll(user, filter);
  }

  @Get(':id')
  @Can(VenuePolicy, 'view')
  findOne(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.venueService.findOne(user, id);
  }

  @Patch(':id')
  @Can(VenuePolicy, 'update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateVenueDto,
  ) {
    return this.venueService.update(id, dto);
  }

  @Patch(':id/activate')
  @Can(VenuePolicy, 'update')
  activate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.venueService.activate(id);
  }

  @Patch(':id/deactivate')
  @Can(VenuePolicy, 'update')
  deactivate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.venueService.deactivate(id);
  }

  @Delete(':id')
  @Can(VenuePolicy, 'remove')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.venueService.remove(id);
  }
}
