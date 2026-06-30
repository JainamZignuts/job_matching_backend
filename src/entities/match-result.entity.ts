import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, BeforeInsert } from 'typeorm';
import { Job } from '../entities/job.entity';
import { Candidate } from '../entities/candidate.entity';

@Entity('match_results')
export class MatchResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'candidate_id', type: 'uuid' })
  candidateId: string;

  @ManyToOne(() => Candidate, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'candidate_id' })
  candidate: Candidate;

  @Column({ name: 'job_id', type: 'uuid' })
  jobId: string;

  @ManyToOne(() => Job, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_id' })
  job: Job;

  @Column({ name: 'similarity_score', type: 'float' })
  similarityScore: number;

  @Column({ type: 'text' })
  explanation: string;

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
