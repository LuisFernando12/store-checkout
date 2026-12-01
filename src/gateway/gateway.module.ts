import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JuntosSeFazGateway } from './justos-se-faz.gateway.js';
@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
    }),
  ],
  providers: [JuntosSeFazGateway],
  exports: [JuntosSeFazGateway],
})
export class GatewayModule {}
