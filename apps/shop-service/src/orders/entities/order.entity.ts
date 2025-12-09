import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'jsonb' })
  user!: {
    name: string
    email: string
    tel: string
    address: string
  }

  @Column({ type: 'text', nullable: true })
  message?: string

  @Column({ type: 'jsonb' })
  products!: Array<{
    product_id: string
    qty: number
    final_total: number
  }>

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total!: number

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'final_total' })
  final_total!: number

  @Column({ type: 'jsonb', nullable: true })
  coupon?: {
    id: string
    code: string
    title: string
    percent: number
  } | null

  @Column({ type: 'boolean', default: false, name: 'is_paid' })
  is_paid!: boolean

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  status!: string

  @CreateDateColumn({ type: 'timestamp', name: 'createdAt' })
  createdAt!: Date

  @UpdateDateColumn({ type: 'timestamp', name: 'updatedAt' })
  updatedAt!: Date
}
