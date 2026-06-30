import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, BeforeInsert } from 'typeorm';
import { Recruiter } from './recruiter.entity';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 255 })
  company: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  requirements: string;

  @Column({ type: 'vector', length: 1024, nullable: true })
  embedding: string;

  @Column({ name: 'recruiter_id', type: 'uuid', nullable: true })
  recruiterId: string;

  @ManyToOne(() => Recruiter, (recruiter) => recruiter.jobs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recruiter_id' })
  recruiter: Recruiter;

  @Column({
    name: 'created_at',
    type: 'bigint',
    nullable: false
  })
  createdAt: number;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string;

  @BeforeInsert()
  setDefaults() {
    if (!this.createdAt) {
      this.createdAt = Math.floor(Date.now() / 1000);
    }
  }
}

