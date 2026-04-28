import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TypeOrmTestingConfig } from '../shared/testing-utils/typeorm-testing-config';
import { MuseumService } from './museum.service';

import { faker } from '@faker-js/faker';
import { MuseumEntity } from './museum.entity/museum.entity';
import { MuseumQueryDto } from './dto/museum-query.dto';

describe('MuseumService', () => {
  let service: MuseumService;
  let repository: Repository<MuseumEntity>;
  let museumsList: MuseumEntity[];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [...TypeOrmTestingConfig()],
      providers: [MuseumService],
    }).compile();

    service = module.get<MuseumService>(MuseumService);
    repository = module.get<Repository<MuseumEntity>>(
      getRepositoryToken(MuseumEntity),
    );
    await seedDatabase();
  });

  const seedDatabase = async () => {
    await repository.clear();
    museumsList = [];
    const museums = [
      { name: 'Museo del Oro', city: 'Bogota', foundedBefore: 1939 },
      {
        name: 'Museo Nacional de Colombia',
        city: 'Bogota',
        foundedBefore: 1823,
      },
      { name: 'Museo Botero', city: 'Bogota', foundedBefore: 2000 },
      { name: 'Museo Colonial', city: 'Bogota', foundedBefore: 1942 },
      { name: 'Museo de Antioquia', city: 'Medellin', foundedBefore: 1881 },
      { name: 'Museo El Castillo', city: 'Medellin', foundedBefore: 1971 },
      { name: 'Museo La Tertulia', city: 'Cali', foundedBefore: 1956 },
      { name: 'Museo del Caribe', city: 'Barranquilla', foundedBefore: 2009 },
      {
        name: 'Museo de Arte Moderno de Cartagena',
        city: 'Cartagena',
        foundedBefore: 1959,
      },
      {
        name: 'Museo Naval del Caribe',
        city: 'Cartagena',
        foundedBefore: 1992,
      },
      { name: 'Museo de Arte del Tolima', city: 'Ibague', foundedBefore: 2003 },
      { name: 'Museo de Oro Calima', city: 'Cali', foundedBefore: 1991 },
      {
        name: 'Museo Arqueologico La Merced',
        city: 'Cali',
        foundedBefore: 1978,
      },
      {
        name: 'Museo Casa de la Memoria',
        city: 'Medellin',
        foundedBefore: 2011,
      },
      { name: 'Museo del Oro Quimbaya', city: 'Armenia', foundedBefore: 1986 },
      {
        name: 'Museo de Arte Moderno de Bogota',
        city: 'Bogota',
        foundedBefore: 1963,
      },
      { name: 'Museo Rayo', city: 'Roldanillo', foundedBefore: 1981 },
      {
        name: 'Museo Juan del Corral',
        city: 'Santa Fe de Antioquia',
        foundedBefore: 1960,
      },
      {
        name: 'Museo de Arte de Pereira',
        city: 'Pereira',
        foundedBefore: 1974,
      },
      {
        name: 'Museo Universitario Universidad de Antioquia',
        city: 'Medellin',
        foundedBefore: 1942,
      },
    ];

    for (const museumData of museums) {
      const museum: MuseumEntity = await repository.save({
        name: museumData.name,
        description: faker.lorem.sentence(),
        address: faker.address.secondaryAddress(),
        city: museumData.city,
        image: faker.image.imageUrl(),
        foundedBefore: museumData.foundedBefore,
      });
      museumsList.push(museum);
    }
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('findAll should return paginated museums by default', async () => {
    const museums = await service.findAll();
    expect(museums).not.toBeNull();
    expect(museums.data).toHaveLength(10);
    expect(museums.total).toBe(museumsList.length);
    expect(museums.page).toBe(1);
    expect(museums.limit).toBe(10);
    expect(museums.totalPages).toBe(2);
  });

  it('findAll should filter museums by city', async () => {
    const museums = await service.findAll(
      new MuseumQueryDto({ city: 'bogota', limit: '20' }),
    );
    expect(museums.data).not.toBeNull();
    expect(museums.data).toHaveLength(5);
    museums.data.forEach((museum) => {
      expect(museum.city.toLowerCase()).toContain('bogota');
    });
  });

  it('findAll should filter museums by name', async () => {
    const museums = await service.findAll(
      new MuseumQueryDto({ name: 'oro', limit: '20' }),
    );
    expect(museums.data).not.toBeNull();
    expect(museums.data).toHaveLength(3);
    museums.data.forEach((museum) => {
      expect(museum.name.toLowerCase()).toContain('oro');
    });
  });

  it('findAll should filter museums by foundedBefore', async () => {
    const museums = await service.findAll(
      new MuseumQueryDto({ foundedBefore: '1900', limit: '20' }),
    );
    expect(museums.data).not.toBeNull();
    expect(museums.data).toHaveLength(2);
    museums.data.forEach((museum) => {
      expect(museum.foundedBefore).toBeLessThan(1900);
    });
  });

  it('findAll should combine filters', async () => {
    const museums = await service.findAll(
      new MuseumQueryDto({
        city: 'bogota',
        foundedBefore: '1900',
        limit: '20',
      }),
    );
    expect(museums.data).not.toBeNull();
    expect(museums.data).toHaveLength(1);
    expect(museums.data[0].name).toEqual('Museo Nacional de Colombia');
  });

  it('findAll should use page and limit', async () => {
    const museums = await service.findAll(
      new MuseumQueryDto({ page: '2', limit: '5' }),
    );
    expect(museums.data).not.toBeNull();
    expect(museums.data).toHaveLength(5);
    expect(museums.total).toBe(museumsList.length);
    expect(museums.page).toBe(2);
    expect(museums.limit).toBe(5);
    expect(museums.totalPages).toBe(4);
  });

  it('MuseumQueryDto should use default pagination values', () => {
    const filters = new MuseumQueryDto();
    expect(filters.page).toBe(1);
    expect(filters.limit).toBe(10);
  });

  it('MuseumQueryDto should validate pagination values', () => {
    expect(() => new MuseumQueryDto({ page: '0' })).toThrow();
    expect(() => new MuseumQueryDto({ limit: 'abc' })).toThrow();
    expect(() => new MuseumQueryDto({ foundedBefore: '-1900' })).toThrow();
  });

  it('findOne should return a museum by id', async () => {
    const storedMuseum: MuseumEntity = museumsList[0];
    const museum: MuseumEntity = await service.findOne(storedMuseum.id);
    expect(museum).not.toBeNull();
    expect(museum.name).toEqual(storedMuseum.name);
    expect(museum.description).toEqual(storedMuseum.description);
    expect(museum.address).toEqual(storedMuseum.address);
    expect(museum.city).toEqual(storedMuseum.city);
    expect(museum.image).toEqual(storedMuseum.image);
    expect(museum.foundedBefore).toEqual(storedMuseum.foundedBefore);
  });

  it('findOne should throw an exception for an invalid museum', async () => {
    await expect(() => service.findOne('0')).rejects.toHaveProperty(
      'message',
      'The museum with the given id was not found',
    );
  });

  it('create should return a new museum', async () => {
    const museum: MuseumEntity = {
      id: '',
      name: faker.company.name(),
      description: faker.lorem.sentence(),
      address: faker.address.secondaryAddress(),
      city: faker.address.city(),
      image: faker.image.imageUrl(),
      foundedBefore: 1970,
      exhibitions: [],
      artworks: [],
    };

    const newMuseum: MuseumEntity = await service.create(museum);
    expect(newMuseum).not.toBeNull();

    const storedMuseum: MuseumEntity = await repository.findOne({
      where: { id: newMuseum.id },
    });
    expect(storedMuseum).not.toBeNull();
    expect(storedMuseum.name).toEqual(newMuseum.name);
    expect(storedMuseum.description).toEqual(newMuseum.description);
    expect(storedMuseum.address).toEqual(newMuseum.address);
    expect(storedMuseum.city).toEqual(newMuseum.city);
    expect(storedMuseum.image).toEqual(newMuseum.image);
    expect(storedMuseum.foundedBefore).toEqual(newMuseum.foundedBefore);
  });

  it('update should modify a museum', async () => {
    const museum: MuseumEntity = museumsList[0];
    museum.name = 'New name';
    museum.address = 'New address';

    const updatedMuseum: MuseumEntity = await service.update(museum.id, museum);
    expect(updatedMuseum).not.toBeNull();

    const storedMuseum: MuseumEntity = await repository.findOne({
      where: { id: museum.id },
    });
    expect(storedMuseum).not.toBeNull();
    expect(storedMuseum.name).toEqual(museum.name);
    expect(storedMuseum.address).toEqual(museum.address);
  });

  it('update should throw an exception for an invalid museum', async () => {
    let museum: MuseumEntity = museumsList[0];
    museum = {
      ...museum,
      name: 'New name',
      address: 'New address',
    };
    await expect(() => service.update('0', museum)).rejects.toHaveProperty(
      'message',
      'The museum with the given id was not found',
    );
  });

  it('delete should remove a museum', async () => {
    const museum: MuseumEntity = museumsList[0];
    await service.delete(museum.id);

    const deletedMuseum: MuseumEntity = await repository.findOne({
      where: { id: museum.id },
    });
    expect(deletedMuseum).toBeNull();
  });

  it('delete should throw an exception for an invalid museum', async () => {
    const museum: MuseumEntity = museumsList[0];
    await service.delete(museum.id);
    await expect(() => service.delete('0')).rejects.toHaveProperty(
      'message',
      'The museum with the given id was not found',
    );
  });
});
