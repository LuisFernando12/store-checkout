
import { IsEnum } from "class-validator";
import { OrderStatus } from "../db/order.entity.js";

export class UpdateOrderDTO {
    @IsEnum(OrderStatus)
    orderStatus: OrderStatus;
}