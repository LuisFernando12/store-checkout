import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { PaymentEntity } from '../../payment/db/payment.entity.js';
import { ProductEntity } from '../../product/db/product.entity.js';
import { UserEntity } from '../../user/db/user.entity.js';
export enum OrderStatus {
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
  PAID = 'PAID',
}
@Entity({ name: 'orders' })
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  orderStatus: OrderStatus;
  @ManyToOne(() => ProductEntity, (product) => product.id, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id' })
  product: ProductEntity;
  @Column({ name: 'quantity_product', nullable: false })
  quantityProduct: number;
  @Column({ nullable: false, type: 'decimal' })
  amount: number;
  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;
  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
  @ManyToOne(() => UserEntity, (user) => user.email, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_email', referencedColumnName: 'email' })
  user: Relation<UserEntity>;
  @OneToMany(() => PaymentEntity, (payment) => payment.order, {
    onDelete: 'CASCADE',
  })
  payment: Relation<PaymentEntity>[];
}
