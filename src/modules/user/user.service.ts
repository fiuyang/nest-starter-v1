import {
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { UserResponseDto } from './dto/user-response.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { PaginateHelper } from '../../utils/paginate.helper';
import { PaginationResult } from '../../common/interfaces/pagination.interface';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepo: Repository<User>,
    ) {}

    async create(createUserDto: CreateUserDto): Promise<void> {
        const user = this.userRepo.create(createUserDto);
        await this.userRepo.save(user);
    }

    async findAll(
        filter: UserFilterDto,
    ): Promise<PaginationResult<UserResponseDto>> {
        const qb = this.userRepo
            .createQueryBuilder('u')
            .select([
                'u.id',
                'u.username',
                'u.email',
                'u.role',
                'u.createdAt',
                'u.updatedAt',
            ]);

        if (filter.username) {
            qb.andWhere('u.username ILIKE :username', {
                username: `%${filter.username}%`,
            });
        }
        if (filter.email) {
            qb.andWhere('u.email ILIKE :email', { email: `%${filter.email}%` });
        }

        return await PaginateHelper.paginate(qb, filter, UserResponseDto);
    }

    async findOne(id: string): Promise<UserResponseDto> {
        const data = await this.userRepo.findOne({
            where: { id: id },
        });
        if (!data) {
            throw new NotFoundException('User not found');
        }
        return plainToInstance(UserResponseDto, data, {
            excludeExtraneousValues: true,
        });
    }

    async findByEmail(email: string): Promise<User> {
        const data = await this.userRepo.findOne({ where: { email } });
        if (!data) {
            throw new UnauthorizedException();
        }
        return data;
    }

    async update(id: string, updateUserDto: UpdateUserDto): Promise<void> {
        const existingUser = await this.userRepo.findOne({ where: { id: id } });
        if (!existingUser) {
            throw new NotFoundException('User not found');
        }

        if (updateUserDto.password) {
            existingUser.password = updateUserDto.password; // akan di-hash otomatis di @BeforeUpdate
        }

        Object.assign(existingUser, {
            ...updateUserDto,
            password: existingUser.password, // pastikan password tidak ter-override jika null
        });

        await this.userRepo.save(existingUser);
    }

    async remove(id: string): Promise<void> {
        const result = await this.userRepo.delete(id);
        if (!result.affected) {
            throw new NotFoundException('User not found');
        }
    }
}
