import { BadRequestException } from '@nestjs/common';

type QueryValue = string | string[] | undefined;

export type MuseumQueryParams = {
  city?: QueryValue;
  name?: QueryValue;
  foundedBefore?: QueryValue;
  page?: QueryValue;
  limit?: QueryValue;
};

export class MuseumQueryDto {
  city?: string;
  name?: string;
  foundedBefore?: number;
  page: number;
  limit: number;

  constructor(query: MuseumQueryParams = {}) {
    this.city = this.parseText(query.city);
    this.name = this.parseText(query.name);
    this.foundedBefore = this.parseOptionalNumber(
      'foundedBefore',
      query.foundedBefore,
    );
    this.page = this.parseNumber('page', query.page, 1);
    this.limit = this.parseNumber('limit', query.limit, 10);
  }

  private parseText(value: QueryValue): string | undefined {
    const text = this.firstValue(value)?.trim();
    return text ? text : undefined;
  }

  private parseOptionalNumber(
    field: string,
    value: QueryValue,
  ): number | undefined {
    const text = this.firstValue(value);
    if (text === undefined || text.trim() === '') {
      return undefined;
    }
    return this.validateNumber(field, text);
  }

  private parseNumber(
    field: string,
    value: QueryValue,
    defaultValue: number,
  ): number {
    const text = this.firstValue(value);
    if (text === undefined || text.trim() === '') {
      return defaultValue;
    }
    return this.validateNumber(field, text);
  }

  private validateNumber(field: string, value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }

    const numberValue = Number(value);
    if (numberValue < 1) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }

    return numberValue;
  }

  private firstValue(value: QueryValue): string | undefined {
    return Array.isArray(value) ? value[0] : value;
  }
}
