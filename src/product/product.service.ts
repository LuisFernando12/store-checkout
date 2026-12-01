import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  ProductRepository,
  type IProductRepository,
} from './db/product.respository.js';
import { CreateProductDTO } from './dto/create-product.dto.js';
import { ResponseProductDTO } from './dto/response-product.dto.js';

export interface IProductService {
  createProduct(product: CreateProductDTO): Promise<ResponseProductDTO>;
  findAllProducts(): Promise<ResponseProductDTO[]>;
  findProductById(id: string): Promise<ResponseProductDTO>;
}
@Injectable()
export class ProductService implements IProductService {
  constructor(
    @Inject(ProductRepository)
    private readonly productRepository: IProductRepository,
  ) {}
  createProduct(product: CreateProductDTO): Promise<ResponseProductDTO> {
    try {
      return this.productRepository.createProduct(product);
    } catch {
      throw new InternalServerErrorException('Error creating product.');
    }
  }
  findAllProducts(): Promise<ResponseProductDTO[]> {
    try {
      return this.productRepository.findAll();
    } catch {
      throw new InternalServerErrorException('Error fetching products.');
    }
  }
  findProductById(id: string): Promise<ResponseProductDTO> {
    try {
      return this.productRepository.findById(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error fetching product.');
    }
  }
}
