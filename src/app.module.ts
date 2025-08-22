import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/database.config';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { UniqueValidator } from './common/validators/unique.validator';
import authConfig from './config/auth.config';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [authConfig],
        }),
        TypeOrmModule.forRootAsync(typeOrmConfig),
        UserModule,
        AuthModule,
    ],
    controllers: [],
    providers: [UniqueValidator],
})
export class AppModule {}
