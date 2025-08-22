import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import {
    PaginationFilter,
    PaginationResult,
    PaginationMeta,
} from '../common/interfaces/pagination.interface';
import { ClassConstructor, plainToInstance } from 'class-transformer';

export class PaginateHelper {
    static async paginate<T extends ObjectLiteral, R>(
        queryBuilder: SelectQueryBuilder<T>,
        filter: PaginationFilter,
        dtoClass?: ClassConstructor<R>,
    ): Promise<PaginationResult<R>> {
        const { page = 1, limit = 10 } = filter;
        const countQuery = queryBuilder.clone();
        const totalData = await countQuery.orderBy().getCount();
        const totalPage = Math.ceil(totalData / limit);
        const offset = (page - 1) * limit;

        const data = await queryBuilder.skip(offset).take(limit).getMany();
        const transformedData: R[] = dtoClass
            ? plainToInstance(dtoClass, data)
            : (data as unknown as R[]);

        const paging: PaginationMeta = {
            limit: filter.limit,
            page: filter.page,
            totalData,
            totalPage,
            hasNext: filter.page < totalPage,
            hasPrev: filter.page > 1,
        };

        return { data: transformedData, paging };
    }
}
