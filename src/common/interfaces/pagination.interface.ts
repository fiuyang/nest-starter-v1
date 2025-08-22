export interface PaginationFilter {
    page: number;
    limit: number;
}

export interface PaginationMeta {
    limit: number;
    page: number;
    totalData: number;
    totalPage: number;
    hasNext: boolean;
    hasPrev: boolean;
}

export interface PaginationResult<T> {
    data: T[];
    paging: PaginationMeta;
}
