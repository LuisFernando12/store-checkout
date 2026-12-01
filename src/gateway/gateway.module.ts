import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JuntosSeFazGateway } from './justos-se-faz.gateway.js';
import { MockGateway } from './mock.gatway.js';
@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
    }),
  ],
  providers: [JuntosSeFazGateway, MockGateway],
  exports: [JuntosSeFazGateway, MockGateway],
})
export class GatewayModule {}
