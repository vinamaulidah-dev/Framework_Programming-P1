import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersController } from './customers.controller.js';
import { CustomersService } from './customers.service.js';
import { Customer } from './entities/customers.entity.js';
import { CustomerAddress } from '../customer_addresses/entities/customer_addresses.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Customer,CustomerAddress])],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService, TypeOrmModule],
})
export class CustomersModule {}