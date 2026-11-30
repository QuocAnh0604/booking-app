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
  findAll(@Query() filter: FilterVenueDto) {
    return this.venueService.findAll(filter);
  }

  @Get(':id')
  @Can(VenuePolicy, 'view')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.venueService.findOne(id);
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

  @Delete(':id')
  @Can(VenuePolicy, 'remove')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.venueService.remove(id);
  }
}
