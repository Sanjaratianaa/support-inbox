import { Injectable, ServiceUnavailableException } from '@nestjs/common';

interface Prediction {
  label: string;
  confidence: number;
}

export interface Ticket {
  id: number;
  subject: string;
  body: string;
  topic: Prediction;
  urgency: Prediction;
  autoRouted: boolean;
  createdAt: string;
}

@Injectable()
export class TicketsService {
  private tickets: Ticket[] = [];
  private nextId = 1;
  private readonly mlUrl = process.env.ML_URL ?? 'http://127.0.0.1:8000';

  async create(subject: string, body: string): Promise<Ticket> {
    let ml: any;
    try {
      const res = await fetch(`${this.mlUrl}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body }),
      });
      if (!res.ok) throw new Error(`ML service answered ${res.status}`);
      ml = await res.json();
    } catch {
      throw new ServiceUnavailableException('The ML service is not reachable');
    }

    const ticket: Ticket = {
      id: this.nextId++,
      subject,
      body,
      topic: ml.topic,
      urgency: ml.urgency,
      autoRouted: ml.auto_routed,
      createdAt: new Date().toISOString(),
    };
    this.tickets.push(ticket);
    return ticket;
  }

  findAll(): Ticket[] {
    return this.tickets;
  }
}