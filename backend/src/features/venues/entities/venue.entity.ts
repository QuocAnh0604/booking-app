import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Provider } from '../../providers/entities/provider.entity';
import { Court } from '../../courts/entities/court.entity';
import { StaffScope } from '../../staff-scopes/entities/staff-scope.entity';

export enum VenueStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity('venues')
@Index(['providerId', 'name'], { unique: true })
export class Venue {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  providerId!: string;

  @ManyToOne(() => Provider, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'providerId' })
  provider!: Provider;

  @Column({ length: 255 })
  name!: string;

  @Column({ length: 500 })
  address!: string;

  @Column({ type: 'time', default: '06:00' })
  openTime!: string;

  @Column({ type: 'time', default: '22:00' })
  closeTime!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phoneNumber!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl!: string | null;

  @Column({ type: 'enum', enum: VenueStatus, default: VenueStatus.ACTIVE })
  status!: VenueStatus;

  @OneToMany(() => Court, (court) => court.venue)
  courts!: Court[];

  @OneToMany(() => StaffScope, (staffScope) => staffScope.venue)
  staffScopes!: StaffScope[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}
