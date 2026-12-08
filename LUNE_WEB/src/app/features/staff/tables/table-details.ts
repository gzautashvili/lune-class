import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArmchair,
  lucideCircleCheck,
  lucidePencil,
  lucideUserPlus,
  lucideUserX,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { firstValueFrom } from 'rxjs';
import type { BookingResponse } from '@core/api/api.types';
import { problemMessage, toProblemDetails } from '@core/http/problem-details';
import { hhmm } from '@core/time/time-zone';
import { formatPhone } from '@shared/phone-input/format-phone';
import { PluralPipe } from '@shared/plural';
import { EditBookingForm } from '../edit-booking/edit-booking-form';
import { RoomNow, type TableNow, canSeat, minutesLabel } from '../room-now';
import { ERROR_TOAST } from '@core/toast/error-toast';

type Action = 'seat' | 'complete' | 'no-show';

const ACTION_DONE: Record<Action, string> = {
  seat: 'is seated',
  complete: 'has left — the visit is completed',
  'no-show': 'is marked as no-show',
};

@Component({
  selector: 'app-table-details',
  imports: [
    RouterLink,
    NgIcon,
    HlmBadge,
    HlmButton,
    HlmDialogImports,
    HlmSeparator,
    EditBookingForm,
    PluralPipe,
  ],
  providers: [
    provideIcons({ lucideArmchair, lucideCircleCheck, lucidePencil, lucideUserPlus, lucideUserX }),
  ],
  host: { class: 'block' },
  templateUrl: './table-details.html',
})
export class TableDetails {
  private readonly http = inject(HttpClient);
  private readonly room = inject(RoomNow);

  readonly row = input.required<TableNow | null>();
  readonly changed = output();

  protected readonly pending = signal(false);
  protected readonly editTarget = signal<BookingResponse | null>(null);

  protected readonly kind = computed(() => {
    const row = this.row();
    if (!row) return null;
    if (!row.table.isActive) return 'closed';
    if (row.seated) return 'seated';
    if (row.upcoming) return 'booked';
    return 'free';
  });

  protected readonly booking = computed(() => {
    const row = this.row();
    return row?.seated ?? row?.upcoming ?? null;
  });

  protected readonly badge = computed(() => {
    const row = this.row();
    const kind = this.kind();
    if (!row || !kind) return '';
    const label = { closed: 'Closed', seated: 'Seated', booked: 'Booked', free: 'Free' }[kind];
    return `${label} · ${row.table.seats} seats`;
  });

  protected readonly timeline = computed(() => {
    const row = this.row();
    const booking = this.booking();
    const now = this.room.now();
    if (!row) return '';
    switch (this.kind()) {
      case 'closed':
        return 'This table is not in use.';
      case 'seated': {
        const end = Date.parse(booking!.endsAt);
        const left =
          end > now ? `in ${minutesLabel(end - now)}` : `${minutesLabel(now - end)} over`;
        return `Seated at ${this.time(booking!.startsAt)} · ends ${this.time(booking!.endsAt)} (${left})`;
      }
      case 'booked': {
        const start = Date.parse(booking!.startsAt);
        const when =
          start > now ? `in ${minutesLabel(start - now)}` : `${minutesLabel(now - start)} late`;
        return `Booked for ${this.time(booking!.startsAt)} (${when}) · ends ${this.time(booking!.endsAt)}`;
      }
      default: {
        const next = row.next;
        if (!next) return 'Free for the rest of the day';
        const start = Date.parse(next.startsAt);
        return `Free until ${this.time(next.startsAt)} (in ${minutesLabel(start - now)})`;
      }
    }
  });

  protected readonly details = computed(() => {
    const b = this.booking();
    if (!b) return [];
    return [
      { label: 'Guest', value: b.guestName },
      { label: 'Guests', value: String(b.guests) },
      { label: 'Phone', value: formatPhone(b.guestPhone) },
      { label: 'Code', value: b.code },
      ...(b.occasion === 'None' ? [] : [{ label: 'Occasion', value: b.occasion }]),
      ...(b.note ? [{ label: 'Note', value: b.note }] : []),
    ];
  });

  protected readonly seatable = computed(() => {
    const b = this.booking();
    return !!b && canSeat(b, this.room.now(), this.room.earlySeatMinutes());
  });

  protected readonly seatFrom = computed(() => {
    const b = this.booking();
    const minutes = this.room.earlySeatMinutes();
    return b && minutes !== null
      ? this.time(new Date(Date.parse(b.startsAt) - minutes * 60_000).toISOString())
      : null;
  });

  protected readonly started = computed(() => {
    const b = this.booking();
    return !!b && Date.parse(b.startsAt) <= this.room.now();
  });

  protected readonly time = (moment: string): string => hhmm(moment, this.room.timeZone());

  protected async run(b: BookingResponse, action: Action): Promise<void> {
    this.pending.set(true);
    try {
      await firstValueFrom(this.http.post(`/api/bookings/${b.id}/${action}`, null));
      toast.success(`${b.guestName} ${ACTION_DONE[action]}.`);
    } catch (e) {
      toast.error(problemMessage(toProblemDetails(e)), ERROR_TOAST);
    } finally {
      this.pending.set(false);
      this.changed.emit();
    }
  }
}
