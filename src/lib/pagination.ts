export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export function parsePaginationParams(
  searchParams: URLSearchParams,
  defaultLimit = DEFAULT_LIMIT,
): PaginationParams {
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? String(defaultLimit), 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const clampedDefault = Math.min(Math.max(1, defaultLimit), MAX_LIMIT);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, MAX_LIMIT) : clampedDefault;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}
