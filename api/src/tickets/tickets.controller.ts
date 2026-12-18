import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { TicketsService } from './tickets.service';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post()
  create(@Body() dto: { subject?: string; body?: string }) {
    if (!dto?.body?.trim()) {
      throw new BadRequestException('body is required');
    }
    return this.tickets.create(dto.subject ?? '', dto.body);
  }

  @Get()
  findAll() {
    return this.tickets.findAll();
  }
}