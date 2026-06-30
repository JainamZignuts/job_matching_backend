import { Entity, PrimaryGeneratedColumn, Column, OneToMany, BeforeInsert } from 'typeorm';
import { Job } from './job.entity';

@Entity('recruiters')
export class Recruiter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @OneToMany(() => Job, (job) => job.recruiter)
  jobs: Job[];

  @Column({
    name: 'created_at',
    type: 'bigint',
    nullable: false
  })
  createdAt: number;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string;

  @BeforeInsert()
  setDefaults() {
    if (!this.createdAt) {
      this.createdAt = Math.floor(Date.now() / 1000);
    }
  }
}
