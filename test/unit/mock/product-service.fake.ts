import { CreateProductDTO } from '../../../src/product/dto/create-product.dto.js';
import { ResponseProductDTO } from '../../../src/product/dto/response-product.dto.js';
import { IProductService } from '../../../src/product/product.service.js';

export class ProductServiceFake implements IProductService {
  async createProduct(product: CreateProductDTO): Promise<ResponseProductDTO> {
    return await Promise.resolve({
      id: 'fake-product-id',
      name: product.name,
      description: product.description,
      price: product.price,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  async findAllProducts(): Promise<ResponseProductDTO[]> {
    return await Promise.resolve([
      {
        id: 'fake-product-id',
        name: 'fake-product-name',
        description: 'fake-product-description',
        price: 12,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  }
  async findProductById(id: string): Promise<ResponseProductDTO> {
    return await Promise.resolve({
      id,
      name: 'fake-product-name',
      description: 'fake-product-description',
      price: 12,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}
