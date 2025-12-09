import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('coupons')
export class Coupon {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  id!: string

  @Column({ type: 'varchar', length: 50, unique: true })
  code!: string

  @Column({ type: 'varchar', length: 255 })
  title!: string

  @Column({ type: 'int' })
  percent!: number

  @Column({ type: 'boolean', default: true, name: 'is_enabled' })
  is_enabled!: boolean

  @Column({ type: 'timestamp', nullable: true, name: 'due_date' })
  due_date?: Date

  @CreateDateColumn({ type: 'timestamp', name: 'createdAt' })
  createdAt!: Date

  @UpdateDateColumn({ type: 'timestamp', name: 'updatedAt' })
  updatedAt!: Date
}
