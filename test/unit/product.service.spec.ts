import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { IProductRepository } from '../../src/product/db/product.respository.js';
import { CreateProductDTO } from '../../src/product/dto/create-product.dto.js';
import { ProductService } from '../../src/product/product.service.js';
import { ProductRepositoryFake } from './mock/product-repository.fake.js';

describe('ProductService', () => {
  let service: ProductService;
  let productRepository: IProductRepository;
  beforeEach(async () => {
    productRepository = new ProductRepositoryFake();
    service = new ProductService(productRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe('createProduct', () => {
    const product: CreateProductDTO = {
      name: 'Product',
      description: 'Description',
      price: 10,
    };
    it('should create product', async () => {
      const result = await service.createProduct(product);
      expect(result.id).toBe('fake-product-id');
      expect(result.name).toBe(product.name);
    });
    it('should throw error to create product', async () => {
      vi.spyOn(productRepository, 'createProduct').mockRejectedValueOnce(
        new InternalServerErrorException('Error creating product.'),
      );
      const promise = service.createProduct(product);
      await expect(promise).rejects.toThrow(InternalServerErrorException);
      await expect(promise).rejects.toThrow('Error creating product.');
    });
  });
  describe('findAllProducts', () => {
    it('should return all products', async () => {
      expect(await service.findAllProducts()).toHaveLength(1);
    });
    it('should throw error', async () => {
      vi.spyOn(productRepository, 'findAll').mockRejectedValueOnce(
        new InternalServerErrorException('Error fetching products.'),
      );
      const promise = service.findAllProducts();
      await expect(promise).rejects.toThrow('Error fetching products.');
      await expect(promise).rejects.toThrow(InternalServerErrorException);
    });
  });
  describe('findProductById', () => {
    it('should return product by id', async () => {
      expect((await service.findProductById('product-id')).id).toBe(
        'product-id',
      );
    });
    it('should throw error not found', async () => {
      vi.spyOn(productRepository, 'findById').mockRejectedValueOnce(
        new NotFoundException('Product not found'),
      );
      const promise = service.findProductById('id');
      await expect(promise).rejects.toThrow(NotFoundException);
      await expect(promise).rejects.toThrow('Product not found');
    });
    it('should throws error', async () => {
      vi.spyOn(productRepository, 'findById').mockRejectedValueOnce(
        new InternalServerErrorException('Error fetching product.'),
      );
      const promise = service.findProductById('id');
      await expect(promise).rejects.toThrow(InternalServerErrorException);
      await expect(promise).rejects.toThrow('Error fetching product.');
    });
  });
});
