import { HttpClient } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleAlert,
  lucideLoaderCircle,
  lucidePencil,
  lucideRefreshCw,
  lucideSend,
  lucideSparkles,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { aiEndpoint } from '@core/ai/ai.config';
import type { ReviewReplyDraft } from '@core/ai/ai.types';
import { comingSoon } from '@core/ai/coming-soon';
import { AiLabel } from '@shared/ai/ai-label';

/** "Draft a reply" under a review: AI writes it, the manager reads, edits and sends it. */
@Component({
  selector: 'app-reply-draft',
  imports: [NgIcon, HlmButton, HlmTextarea, AiLabel],
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideLoaderCircle,
      lucidePencil,
      lucideRefreshCw,
      lucideSend,
      lucideSparkles,
    }),
  ],
  host: { class: 'block' },
  template: `
    @switch (state()) {
      @case ('idle') {
        <button hlmBtn variant="ghost" size="xs" type="button" (click)="draft()">
          <ng-icon name="lucideSparkles" class="text-brass" aria-hidden="true" />
          Draft a reply
        </button>
      }
      @case ('writing') {
        <p
          class="flex h-6 items-center gap-1.5 text-xs leading-4 text-muted-foreground"
          role="status"
        >
          <ng-icon name="lucideLoaderCircle" class="animate-spin" aria-hidden="true" />
          Writing a reply…
        </p>
      }
      @case ('error') {
        <p class="flex items-center gap-2 text-xs leading-4 text-destructive" role="alert">
          <ng-icon name="lucideCircleAlert" aria-hidden="true" />
          Couldn’t write a reply. Write your own, or
          <button
            hlmBtn
            variant="link"
            size="xs"
            class="h-auto p-0"
            type="button"
            (click)="draft()"
          >
            try again
          </button>
        </p>
      }
      @default {
        <div class="flex flex-col gap-3 rounded-lg bg-muted p-4">
          <div class="flex items-center gap-2">
            <p class="text-xs leading-4 font-medium">Reply to {{ guestName() }}</p>
            <app-ai-label />
          </div>
          @if (editing()) {
            <label class="sr-only" [for]="'reply-' + reviewId()">Reply to {{ guestName() }}</label>
            <textarea
              #box
              hlmTextarea
              rows="4"
              class="bg-card"
              [id]="'reply-' + reviewId()"
              [value]="text()"
              (input)="text.set(box.value)"
            ></textarea>
          } @else {
            <p class="text-sm leading-5 whitespace-pre-line">{{ text() }}</p>
          }
          <div class="flex flex-wrap items-center gap-2">
            <button hlmBtn size="sm" type="button" (click)="send()">
              <ng-icon name="lucideSend" aria-hidden="true" />
              Send by email
            </button>
            <button
              hlmBtn
              variant="ghost"
              size="sm"
              type="button"
              [attr.aria-pressed]="editing()"
              (click)="editing.set(!editing())"
            >
              <ng-icon name="lucidePencil" aria-hidden="true" />
              {{ editing() ? 'Done' : 'Edit' }}
            </button>
            <button hlmBtn variant="ghost" size="sm" type="button" (click)="draft()">
              <ng-icon name="lucideRefreshCw" aria-hidden="true" />
              Try again
            </button>
          </div>
        </div>
      }
    }
  `,
})
export class ReplyDraft {
  private readonly http = inject(HttpClient);

  readonly reviewId = input.required<string>();
  readonly guestName = input.required<string>();

  protected readonly state = signal<'idle' | 'writing' | 'ready' | 'error'>('idle');
  protected readonly text = signal('');
  protected readonly editing = signal(false);

  protected async draft(): Promise<void> {
    const url = aiEndpoint('reviewReply');
    if (!url) {
      comingSoon('Reply drafts');
      return;
    }
    this.state.set('writing');
    this.editing.set(false);
    try {
      const reply = await firstValueFrom(
        this.http.post<ReviewReplyDraft>(`${url}/${this.reviewId()}`, {}),
      );
      this.text.set(reply.text);
      this.state.set('ready');
    } catch {
      this.state.set('error');
    }
  }

  protected send(): void {
    // Sending the reply to the guest is a separate (non-AI) endpoint the API doesn't have yet.
    comingSoon('Sending replies by email');
  }
}
