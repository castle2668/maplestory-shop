import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('carts')
export class Cart {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  userId!: string

  @Column({ type: 'jsonb', nullable: true })
  products?: Array<{
    product_id: string
    qty: number
  }>

  @Column({ type: 'jsonb', nullable: true })
  coupon?: {
    id: string
    code: string
    title: string
    percent: number
  } | null

  @CreateDateColumn({ type: 'timestamp', name: 'createdAt' })
  createdAt!: Date

  @UpdateDateColumn({ type: 'timestamp', name: 'updatedAt' })
  updatedAt!: Date
}
