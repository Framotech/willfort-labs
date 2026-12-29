import { describe, expect, it } from 'vitest';
import { parsePaginationParams } from '@/lib/pagination';

describe('parsePaginationParams', () => {
  it('applies safe defaults for missing or invalid query params', () => {
    expect(parsePaginationParams(new URLSearchParams())).toEqual({
      page: 1,
      limit: 50,
      skip: 0,
    });
    expect(parsePaginationParams(new URLSearchParams('page=-3&limit=abc'))).toEqual({
      page: 1,
      limit: 50,
      skip: 0,
    });
  });

  it('clamps oversized limits to 100 and computes skip offset accurately', () => {
    expect(parsePaginationParams(new URLSearchParams('page=3&limit=25'))).toEqual({
      page: 3,
      limit: 25,
      skip: 50,
    });
    expect(parsePaginationParams(new URLSearchParams('page=2&limit=5000'))).toEqual({
      page: 2,
      limit: 100,
      skip: 100,
    });
  });
});
