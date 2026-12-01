import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AuthGuard, IUserRequest } from '../auth/guard/auth.guard.js';
import {
  CheckoutService,
  ISimulatePaymentResponse,
  type ICheckoutService,
} from './chekout.service.js';
import { CheckoutDTO } from './dto/checkout.dto.js';

@Controller('checkout')
export class CheckoutController {
  constructor(
    @Inject(CheckoutService) private readonly checkoutService: ICheckoutService,
  ) {}
  @UseGuards(AuthGuard)
  @Post()
  @ApiBody({ type: CheckoutDTO })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Checkout created successfully',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal Server Error',
  })
  async createCheckout(
    @Body() checkout: CheckoutDTO,
    @Req() request: Request & { user: IUserRequest },
  ) {
    return await this.checkoutService.createCheckout(
      checkout,
      request.user.email,
    );
  }
  @UseGuards(AuthGuard)
  @Post('simulate-approve/:paymentId')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'paymentId', type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment approved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Conflict when approving payment',
  })
  async simulateApprove(
    @Param('paymentId') paymentId: string,
    @Req() request: Request & { user: IUserRequest },
  ): Promise<ISimulatePaymentResponse> {
    return await this.checkoutService.simulateApproval(
      paymentId,
      request.user.sub,
    );
  }
  @UseGuards(AuthGuard)
  @Post('simulate-decline/:paymentId')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'paymentId', type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment declined successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Conflict when declining payment',
  })
  async simulateDecline(
    @Param('paymentId') paymentId: string,
    @Req() request: Request & { user: IUserRequest },
  ): Promise<ISimulatePaymentResponse> {
    return await this.checkoutService.simulateDecline(
      paymentId,
      request.user.sub,
    );
  }
}
