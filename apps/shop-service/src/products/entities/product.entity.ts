import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'varchar', length: 255 })
  title!: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column({ type: 'varchar', length: 100, nullable: true })
  category?: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl?: string

  @Column({ type: 'varchar', length: 50 })
  price!: string

  @Column({ type: 'varchar', length: 50, nullable: true })
  origin_price?: string

  @Column({ type: 'text', nullable: true })
  content?: string

  @Column({ type: 'int', default: 0 })
  num!: number

  @Column({ type: 'varchar', length: 20, default: '個' })
  unit!: string

  @Column({ type: 'int', default: 1 })
  is_enabled!: number

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date
}
