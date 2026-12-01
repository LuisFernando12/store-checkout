import { Injectable, NotFoundException } from "@nestjs/common";
import { Repository } from "typeorm";
import { ProductEntity } from "./product.entity.js";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateProductDTO } from "../dto/create-product.dto.js";
export interface IProductRepository {
    createProduct(product: CreateProductDTO): Promise<ProductEntity>;
    findAll(): Promise<ProductEntity[]>;
    findById(id: string): Promise<ProductEntity >;
}
@Injectable()
export class ProductRepository implements IProductRepository {
    constructor(@InjectRepository(ProductEntity) private readonly repository: Repository<ProductEntity>) {}

    async createProduct(product: CreateProductDTO): Promise<ProductEntity> {
        return await this.repository.save(product);
    }

    async findAll(): Promise<ProductEntity[]> {
        return await this.repository.find();
    }

    async findById(id: string): Promise<ProductEntity> {
        const product = await this.repository.findOne({ where: { id } });
        if (!product) {
            throw new NotFoundException('Product not found');
        }
        return product;
    }
}