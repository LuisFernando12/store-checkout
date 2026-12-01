import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CreateProductDTO } from './dto/create-product.dto.js';
import { ResponseProductDTO } from './dto/response-product.dto.js';
import { type IProductService, ProductService } from './product.service.js';

@Controller('product')
export class ProductController {
  constructor(
    @Inject(ProductService) private readonly productService: IProductService,
  ) {}

  @Post()
  @ApiBody({ type: CreateProductDTO })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product created successfully',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Interal Server Error',
  })
  async createProduct(
    @Body() product: CreateProductDTO,
  ): Promise<ResponseProductDTO> {
    return await this.productService.createProduct(product);
  }
  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products found successfully',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Interal Server Error',
  })
  async findAllProducts(): Promise<ResponseProductDTO[]> {
    return await this.productService.findAllProducts();
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products found successfully',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Interal Server Error',
  })
  async findProductById(@Param('id') id: string): Promise<ResponseProductDTO> {
    return await this.productService.findProductById(id);
  }
}
