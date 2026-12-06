import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Venue } from '../../venues/entities/venue.entity';

export enum CourtStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
}

@Entity('courts')
@Index(['venueId', 'name'], { unique: true })
export class Court {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  venueId!: string;

  @ManyToOne(() => Venue, (venue) => venue.courts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'venueId' })
  venue!: Venue;

  @Column({ type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoryId' })
  category!: Category;

  @Column({ length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'int', default: 0 })
  basePrice!: number;

  @Column({ type: 'int', default: 1 })
  capacity!: number;

  // Null peakPrice or window: every hour costs basePrice.
  @Column({ type: 'int', nullable: true })
  peakPrice!: number | null;

  @Column({ type: 'time', nullable: true })
  peakStart!: string | null;

  @Column({ type: 'time', nullable: true })
  peakEnd!: string | null;

  @Column({ type: 'enum', enum: CourtStatus, default: CourtStatus.ACTIVE })
  status!: CourtStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}
