import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideMoon, lucideSendHorizontal, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { comingSoon } from '@core/ai/coming-soon';
import { RestaurantService } from '@core/restaurant/restaurant.service';
import { MoonAvatar } from '@shared/ai/moon-avatar';
import { ChatAttachmentView } from './chat-attachment';
import { SUGGESTIONS } from './concierge-demo';
import { ConciergeService } from './concierge.service';

/** "Ask Lune": the launcher and the chat panel shown on every guest page. */
@Component({
  selector: 'app-concierge',
  imports: [NgIcon, HlmButton, MoonAvatar, ChatAttachmentView],
  providers: [provideIcons({ lucideCircleAlert, lucideMoon, lucideSendHorizontal, lucideX })],
  templateUrl: './concierge.html',
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class Concierge {
  protected readonly chat = inject(ConciergeService);
  protected readonly restaurant = inject(RestaurantService);
  protected readonly suggestions = SUGGESTIONS;

  protected readonly draft = signal('');

  protected readonly retryHint = computed(() => {
    const phone = this.restaurant.displayPhone();
    return phone ? `Try again in a minute, or call us on ${phone}.` : 'Try again in a minute.';
  });

  private readonly launcher = viewChild<ElementRef<HTMLButtonElement>>('launcher');
  private readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  constructor() {
    // Keep the newest message in view while Lune writes.
    afterRenderEffect(() => {
      this.chat.messages();
      const log = this.log()?.nativeElement;
      if (log) log.scrollTop = log.scrollHeight;
    });
  }

  protected open(): void {
    this.chat.open();
    setTimeout(() => this.input()?.nativeElement.focus());
  }

  protected close(): void {
    this.chat.close();
    setTimeout(() => this.launcher()?.nativeElement.focus());
  }

  protected onEscape(): void {
    if (this.chat.isOpen()) this.close();
  }

  protected submit(event?: Event): void {
    event?.preventDefault();
    const text = this.draft();
    if (!text.trim() || this.chat.busy()) return;
    this.draft.set('');
    void this.chat.send(text);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) this.submit(event);
  }

  protected ask(text: string): void {
    void this.chat.send(text);
  }

  protected onAction(action: 'time' | 'confirm' | 'change' | 'cancel' | 'keep'): void {
    if (action === 'keep') return;
    comingSoon('Booking in the chat');
  }
}
