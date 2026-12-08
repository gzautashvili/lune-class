import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { aiEndpoint } from '@core/ai/ai.config';
import type { ChatMessage, ConciergeReply, ConciergeRequest } from '@core/ai/ai.types';
import { RestaurantService } from '@core/restaurant/restaurant.service';
import { demoReply } from './concierge-demo';

/** Delay between words while a reply "streams" in. */
const WORD_MS = 35;

/**
 * The guest concierge chat. Kept in a service so the conversation survives moving between
 * guest pages. Without `AI_ENDPOINTS.concierge` it answers from `concierge-demo.ts`.
 */
@Service()
export class ConciergeService {
  private readonly http = inject(HttpClient);
  private readonly restaurant = inject(RestaurantService);

  readonly isOpen = signal(false);
  readonly messages = signal<ChatMessage[]>([]);
  readonly isDemo = computed(() => !aiEndpoint('concierge'));

  /** True while Lune is thinking or writing; the guest can't send until it's done. */
  readonly busy = computed(() => {
    const last = this.messages().at(-1);
    return last?.role === 'lune' && last.state === 'streaming';
  });

  private nextId = 1;
  private generation = 0;

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  async send(text: string): Promise<void> {
    const question = text.trim();
    if (!question || this.busy()) return;
    this.messages.update((list) => [...list, { id: this.nextId++, role: 'guest', text: question }]);
    await this.answer();
  }

  /** Asks again after "Lune can't answer right now". */
  async retry(): Promise<void> {
    if (this.busy()) return;
    this.messages.update((list) =>
      list.filter((message) => !(message.role === 'lune' && message.state === 'error')),
    );
    await this.answer();
  }

  private async answer(): Promise<void> {
    const generation = ++this.generation;
    const id = this.nextId++;
    const history: ConciergeRequest['messages'] = this.messages()
      .filter((m) => m.role === 'guest' || m.state === 'done')
      .map((m) => ({ role: m.role, text: m.text }));

    this.messages.update((list) => [...list, { id, role: 'lune', text: '', state: 'streaming' }]);

    try {
      const reply = await this.ask(history);
      await this.stream(id, reply, generation);
    } catch {
      this.patch(id, { text: '', state: 'error' });
    }
  }

  private ask(messages: ConciergeRequest['messages']): Promise<ConciergeReply> {
    const url = aiEndpoint('concierge');
    if (url) return firstValueFrom(this.http.post<ConciergeReply>(url, { messages }));

    const question = messages.at(-1)?.text ?? '';
    const reply = demoReply(question, {
      timeZone: this.restaurant.timeZone(),
      openingHours: this.restaurant.openingHours(),
      phone: this.restaurant.displayPhone(),
    });
    return new Promise((resolve) => setTimeout(() => resolve(reply), 700));
  }

  /** Shows the reply word by word, then its card. */
  private async stream(id: number, reply: ConciergeReply, generation: number): Promise<void> {
    const words = reply.text.split(/(\s+)/);
    let shown = '';
    for (const word of words) {
      if (generation !== this.generation) return;
      shown += word;
      this.patch(id, { text: shown });
      if (word.trim()) await new Promise((resolve) => setTimeout(resolve, WORD_MS));
    }
    this.patch(id, { text: reply.text, attachment: reply.attachment ?? null, state: 'done' });
  }

  private patch(id: number, changes: Partial<Extract<ChatMessage, { role: 'lune' }>>): void {
    this.messages.update((list) =>
      list.map((message) =>
        message.id === id && message.role === 'lune' ? { ...message, ...changes } : message,
      ),
    );
  }
}
