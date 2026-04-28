/*archivo src/museum-artwork/museum-artwork.module.ts*/
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MuseumController } from './museum.controller';
import { MuseumService } from './museum.service';
import { MuseumEntity } from './museum.entity/museum.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MuseumEntity])],
  controllers: [MuseumController],
  providers: [MuseumService],
})
export class MuseumModule {}
