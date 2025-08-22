import { TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const typeOrmConfig: TypeOrmModuleAsyncOptions = {
    inject: [ConfigService],
    useFactory: (config: ConfigService) => {
        return {
            type: 'postgres',
            host: config.getOrThrow<string>('DB_HOST'),
            port: config.getOrThrow<number>('DB_PORT'),
            username: config.getOrThrow<string>('DB_USER'),
            password: config.get<string>('DB_PASS'),
            database: config.getOrThrow<string>('DB_NAME'),
            entities: [__dirname + '/../modules/**/*.entity{.ts,.js}'],
            migrations: [__dirname + '/migrations/*.{ts,.js}'],
            migrationsRun: true,
            dropSchema:
                config.getOrThrow<string>('DROP_SCHEMA', 'false') === 'true',
            logging: true,
            synchronize: config.getOrThrow<boolean>('DB_SYNC', false),
            extra: {
                max: config.getOrThrow<number>('DB_MAX_CONNECTIONS'),
                idleTimeoutMillis: config.getOrThrow<number>('DB_IDLE_TIMEOUT'),
                connectionTimeoutMillis: config.getOrThrow<number>(
                    'DB_CONNECTION_TIMEOUT',
                    2000,
                ),
            },
        };
    },
};
