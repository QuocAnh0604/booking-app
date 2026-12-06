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
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ProvidersService } from './providers.service';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { ProvidersPolicy } from './providers.policy';

@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Can(ProvidersPolicy, 'create')
  create(@Body() createProviderDto: CreateProviderDto) {
    return this.providersService.create(createProviderDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  findAll() {
    return this.providersService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.providersService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Can(ProvidersPolicy, 'update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateProviderDto: UpdateProviderDto,
  ) {
    return this.providersService.update(id, updateProviderDto);
  }

  @Patch(':id/activate')
  @HttpCode(HttpStatus.OK)
  @Can(ProvidersPolicy, 'update')
  activate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.providersService.activate(id);
  }

  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @Can(ProvidersPolicy, 'update')
  deactivate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.providersService.deactivate(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Can(ProvidersPolicy, 'remove')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.providersService.remove(id);
  }
}
