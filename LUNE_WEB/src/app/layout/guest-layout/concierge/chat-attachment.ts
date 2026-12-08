import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArmchair,
  lucideCalendar,
  lucideCheck,
  lucideClock,
  lucideFileText,
  lucideInfo,
  lucidePartyPopper,
  lucideUtensils,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import type { ChatAttachment } from '@core/ai/ai.types';
import { RestaurantDatePipe } from '@core/time/restaurant-date';
import { PluralPipe } from '@shared/plural';

/** The card under one of Lune's messages: dishes, free times, a booking to confirm, sources. */
@Component({
  selector: 'app-chat-attachment',
  imports: [CurrencyPipe, RouterLink, NgIcon, HlmButton, RestaurantDatePipe, PluralPipe],
  providers: [
    provideIcons({
      lucideArmchair,
      lucideCalendar,
      lucideCheck,
      lucideClock,
      lucideFileText,
      lucideInfo,
      lucidePartyPopper,
      lucideUtensils,
    }),
  ],
  host: { class: 'block' },
  template: `
    @let item = attachment();
    @switch (item.type) {
      @case ('dishes') {
        <ul class="flex flex-col gap-2" aria-label="Dishes">
          @for (dish of item.dishes; track dish.id) {
            <li class="flex items-center gap-3 rounded-lg border bg-card p-2 pr-3">
              <span
                class="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-brass"
                aria-hidden="true"
              >
                <ng-icon name="lucideUtensils" size="16" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm leading-5 font-medium">{{ dish.name }}</span>
                <span class="block truncate text-xs leading-4 text-muted-foreground">
                  {{ dish.note }}
                </span>
              </span>
              <span class="text-sm leading-5 font-medium">
                {{ dish.price | currency: 'USD' : 'symbol' : '1.0-2' }}
              </span>
            </li>
          }
        </ul>
      }

      @case ('times') {
        <div class="flex flex-wrap gap-2" role="group" aria-label="Free times">
          @for (time of item.times; track time) {
            <button
              hlmBtn
              variant="outline"
              size="xs"
              class="rounded-full px-3"
              (click)="act.emit('time')"
            >
              {{ time }}
            </button>
          }
        </div>
      }

      @case ('rule') {
        <div class="flex flex-col gap-2">
          <div
            class="flex gap-2 rounded-lg border border-status-confirmed bg-card px-3 py-2.5 text-status-confirmed"
            role="note"
          >
            <ng-icon name="lucideInfo" size="16" class="mt-0.5 shrink-0" aria-hidden="true" />
            <div class="text-xs leading-4">
              <p class="font-semibold">{{ item.title }}</p>
              <p>{{ item.text }}</p>
            </div>
          </div>
          @if (item.times?.length) {
            <div class="flex flex-wrap gap-2" role="group" aria-label="Other times">
              @for (time of item.times; track time) {
                <button
                  hlmBtn
                  variant="outline"
                  size="xs"
                  class="rounded-full px-3"
                  (click)="act.emit('time')"
                >
                  {{ time }}
                </button>
              }
            </div>
          }
        </div>
      }

      @case ('proposal') {
        @let p = item.proposal;
        <section
          class="flex flex-col gap-3 rounded-lg border bg-card p-4"
          aria-label="Booking to confirm"
        >
          <div class="flex flex-col gap-1">
            <p
              class="text-[0.6875rem] leading-4 font-semibold tracking-[0.1em] text-muted-foreground uppercase"
            >
              Please confirm
            </p>
            <p class="font-serif text-lg leading-6">
              @if (p.kind === 'change') {
                Move {{ p.code }}
              } @else {
                Table for {{ p.guests }}
              }
            </p>
          </div>
          <ul class="flex flex-col gap-1.5 text-xs leading-4">
            <li class="flex items-center gap-2">
              <ng-icon
                name="lucideCalendar"
                size="14"
                class="text-muted-foreground"
                aria-hidden="true"
              />
              {{ p.startsAt | restaurantDate: 'EEEE, d MMMM' }}
            </li>
            <li class="flex items-center gap-2">
              <ng-icon
                name="lucideClock"
                size="14"
                class="text-muted-foreground"
                aria-hidden="true"
              />
              @if (p.previousStartsAt) {
                {{ p.previousStartsAt | restaurantDate: 'HH:mm' }}
                <span aria-label="to">→</span>
                {{ p.startsAt | restaurantDate: 'HH:mm' }}
              } @else {
                {{ p.startsAt | restaurantDate: 'HH:mm' }} –
                {{ p.endsAt | restaurantDate: 'HH:mm' }}
              }
            </li>
            <li class="flex items-center gap-2">
              <ng-icon
                name="lucideArmchair"
                size="14"
                class="text-muted-foreground"
                aria-hidden="true"
              />
              {{ p.table }}
            </li>
            @if (p.note) {
              <li class="flex items-center gap-2">
                <ng-icon
                  name="lucidePartyPopper"
                  size="14"
                  class="text-muted-foreground"
                  aria-hidden="true"
                />
                {{ p.note }}
              </li>
            }
          </ul>
          <div class="flex items-center gap-2">
            <button hlmBtn size="sm" (click)="act.emit('confirm')">Confirm booking</button>
            <button hlmBtn variant="ghost" size="sm" (click)="act.emit('change')">Change</button>
          </div>
        </section>
      }

      @case ('booked') {
        <section
          class="flex flex-col gap-2 rounded-lg border border-table-free-border bg-table-free p-4"
          aria-label="Booked"
        >
          <p class="flex items-center gap-1.5 text-xs leading-4 font-medium">
            <ng-icon
              name="lucideCheck"
              size="14"
              class="text-status-completed"
              aria-hidden="true"
            />
            Booked · {{ item.startsAt | restaurantDate: 'EEE d MMM, HH:mm' }} ·
            {{ item.guests | plural: 'guest' }}
          </p>
          <p
            class="text-[0.6875rem] leading-4 font-semibold tracking-[0.1em] text-muted-foreground uppercase"
          >
            Your booking code
          </p>
          <p class="font-serif text-2xl leading-8">{{ item.code }}</p>
          <p class="text-xs leading-4 text-muted-foreground">
            We also sent it to {{ item.email }}.
          </p>
          <a
            hlmBtn
            variant="outline"
            size="sm"
            class="self-start"
            routerLink="/my-booking"
            [queryParams]="{ code: item.code }"
          >
            Open my booking
          </a>
        </section>
      }

      @case ('cancel') {
        <section
          class="flex flex-col gap-3 rounded-lg border bg-card p-4"
          aria-label="Cancel booking"
        >
          <div class="flex flex-col gap-1">
            <p class="text-sm leading-5 font-medium">Cancel {{ item.code }}?</p>
            <p class="text-xs leading-4 text-muted-foreground">
              {{ item.startsAt | restaurantDate: 'EEE, d MMM · HH:mm' }} ·
              {{ item.guests | plural: 'guest' }}. This can’t be undone.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button hlmBtn variant="destructive" size="sm" (click)="act.emit('cancel')">
              Cancel booking
            </button>
            <button hlmBtn variant="ghost" size="sm" (click)="act.emit('keep')">Keep it</button>
          </div>
        </section>
      }

      @case ('sources') {
        <ul class="flex flex-wrap gap-1.5" aria-label="Sources">
          @for (source of item.sources; track $index) {
            <li
              class="inline-flex h-6 items-center gap-1 rounded-md border bg-muted px-2 text-xs leading-4 text-muted-foreground"
            >
              <ng-icon name="lucideFileText" size="12" aria-hidden="true" />
              {{ source.document }} · page {{ source.page }}
            </li>
          }
        </ul>
      }
    }
  `,
})
export class ChatAttachmentView {
  readonly attachment = input.required<ChatAttachment>();
  /** A button in the card was pressed. */
  readonly act = output<'time' | 'confirm' | 'change' | 'cancel' | 'keep'>();
}
