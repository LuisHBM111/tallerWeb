import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  BusinessError,
  BusinessLogicException,
} from '../shared/errors/business-errors';
import { MuseumQueryDto } from './dto/museum-query.dto';
import { MuseumEntity } from './museum.entity/museum.entity';

export type MuseumPaginatedResult = {
  data: MuseumEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

@Injectable()
export class MuseumService {
  constructor(
    @InjectRepository(MuseumEntity)
    private readonly museumRepository: Repository<MuseumEntity>,
  ) {}

  async findAll(
    filters: MuseumQueryDto = new MuseumQueryDto(),
  ): Promise<MuseumPaginatedResult> {
    const query = this.museumRepository
      .createQueryBuilder('museum')
      .leftJoinAndSelect('museum.exhibitions', 'exhibitions')
      .leftJoinAndSelect('museum.artworks', 'artworks');

    if (filters.city) {
      query.andWhere('LOWER(museum.city) LIKE :city', {
        city: `%${filters.city.toLowerCase()}%`,
      });
    }

    if (filters.name) {
      query.andWhere('LOWER(museum.name) LIKE :name', {
        name: `%${filters.name.toLowerCase()}%`,
      });
    }

    if (filters.foundedBefore) {
      query.andWhere('museum.foundedBefore < :foundedBefore', {
        foundedBefore: filters.foundedBefore,
      });
    }

    const [data, total] = await query
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit)
      .getManyAndCount();

    return {
      data,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    };
  }

  async findOne(id: string): Promise<MuseumEntity> {
    const museum = await this.museumRepository.findOne({
      where: { id },
      relations: ['exhibitions', 'artworks'],
    });
    if (!museum) {
      throw new BusinessLogicException(
        'The museum with the given id was not found',
        BusinessError.NOT_FOUND,
      );
    }

    return museum;
  }

  async create(museum: MuseumEntity): Promise<MuseumEntity> {
    return await this.museumRepository.save(museum);
  }

  async update(id: string, museum: MuseumEntity): Promise<MuseumEntity> {
    const persistedMuseum = await this.museumRepository.findOne({
      where: { id },
    });
    if (!persistedMuseum) {
      throw new BusinessLogicException(
        'The museum with the given id was not found',
        BusinessError.NOT_FOUND,
      );
    }

    return await this.museumRepository.save({ ...persistedMuseum, ...museum });
  }

  async delete(id: string): Promise<void> {
    const museum = await this.museumRepository.findOne({ where: { id } });
    if (!museum) {
      throw new BusinessLogicException(
        'The museum with the given id was not found',
        BusinessError.NOT_FOUND,
      );
    }

    await this.museumRepository.remove(museum);
  }
}
