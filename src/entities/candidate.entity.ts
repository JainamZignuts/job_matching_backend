import { Entity, PrimaryGeneratedColumn, Column, BeforeInsert } from 'typeorm';

@Entity('candidates')
export class Candidate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'cv_text', type: 'text' })
  cvText: string;

  @Column({ type: 'vector', length: 1024, nullable: true })
  embedding: string;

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
