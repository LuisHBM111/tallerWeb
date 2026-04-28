import { Controller, Get, Query } from '@nestjs/common';
import { MuseumQueryDto } from './dto/museum-query.dto';
import type { MuseumQueryParams } from './dto/museum-query.dto';
import { MuseumService } from './museum.service';

@Controller('museums')
export class MuseumController {
  constructor(private readonly museumService: MuseumService) {}

  @Get()
  async findAll(@Query() query: MuseumQueryParams) {
    return await this.museumService.findAll(new MuseumQueryDto(query));
  }
}
