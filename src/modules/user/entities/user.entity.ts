import { BaseEntity } from '../../../common/entities/base.entity';
import { BeforeInsert, BeforeUpdate, Column, Entity } from 'typeorm';
import { PasswordHelper } from '../../../utils/password.helper';

@Entity({ name: 'users' })
export class User extends BaseEntity {
    @Column({ type: 'varchar', length: 150, unique: true })
    email: string;

    @Column({ type: 'varchar', length: 100 })
    username: string;

    @Column({ type: 'varchar', length: 255 })
    password: string;

    @Column({ type: 'varchar', length: 50, default: 'cashier' })
    role: string;

    @BeforeInsert()
    @BeforeUpdate()
    async hashPassword() {
        if (this.password && !this.isPasswordHashed()) {
            this.password = await PasswordHelper.hashPassword(this.password);
        }
    }

    private isPasswordHashed(): boolean {
        return /^\$2[aby]\$\d+\$/.test(this.password);
    }
}
