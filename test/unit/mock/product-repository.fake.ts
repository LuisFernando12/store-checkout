import { ProductEntity } from '../../../src/product/db/product.entity.js';
import { IProductRepository } from '../../../src/product/db/product.respository.js';
import { CreateProductDTO } from '../../../src/product/dto/create-product.dto.js';

export class ProductRepositoryFake implements IProductRepository {
  async createProduct(product: CreateProductDTO): Promise<ProductEntity> {
    return await Promise.resolve({
      id: 'fake-product-id',
      name: product.name,
      description: product.description,
      price: product.price,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as ProductEntity);
  }
  async findAll(): Promise<ProductEntity[]> {
    return await Promise.resolve([
      {
        id: 'fake-produt-id',
        name: 'fake-product-name',
        description: 'fake-product-description',
        price: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ProductEntity,
    ]);
  }
  async findById(id: string): Promise<ProductEntity> {
    return await Promise.resolve({
      id: id,
      name: 'fake-product-name',
      description: 'fake-product-description',
      price: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as ProductEntity);
  }
}
