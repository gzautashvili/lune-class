import { DecimalPipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleAlert,
  lucideFileText,
  lucideLoaderCircle,
  lucideSearchX,
  lucideSendHorizontal,
  lucideUpload,
  lucideX,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { aiEndpoint } from '@core/ai/ai.config';
import type { DocumentAnswer, HouseDocument } from '@core/ai/ai.types';
import { comingSoon } from '@core/ai/coming-soon';
import { problemMessage, toProblemDetails } from '@core/http/problem-details';
import { RestaurantDatePipe } from '@core/time/restaurant-date';
import { ERROR_TOAST } from '@core/toast/error-toast';
import { EmptyState } from '@shared/empty-state/empty-state';
import { PluralPipe } from '@shared/plural';

const MAX_BYTES = 10 * 1024 * 1024;

@Component({
  selector: 'app-documents',
  imports: [
    DecimalPipe,
    NgIcon,
    HlmButton,
    HlmInput,
    HlmSkeleton,
    HlmTooltip,
    EmptyState,
    PluralPipe,
    RestaurantDatePipe,
  ],
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideFileText,
      lucideLoaderCircle,
      lucideSearchX,
      lucideSendHorizontal,
      lucideUpload,
      lucideX,
    }),
  ],
  templateUrl: './documents.html',
})
export default class Documents {
  private readonly http = inject(HttpClient);

  protected readonly enabled = !!aiEndpoint('documents');

  protected readonly documents = httpResource<HouseDocument[]>(
    () => aiEndpoint('documents') ?? undefined,
  );

  protected readonly dragging = signal(false);
  protected readonly uploading = signal(false);
  /** The file that was refused, shown as "Menu photo.jpg wasn't uploaded". */
  protected readonly rejected = signal<{ name: string; reason: string } | null>(null);

  protected readonly question = signal('');
  protected readonly asking = signal(false);
  protected readonly answer = signal<DocumentAnswer | null>(null);
  protected readonly askFailed = signal(false);

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) void this.upload(file);
  }

  protected onPick(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (file) void this.upload(file);
  }

  private async upload(file: File): Promise<void> {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf || file.size > MAX_BYTES) {
      this.rejected.set({
        name: file.name,
        reason: 'Only PDF files up to 10 MB. Save it as PDF and try again.',
      });
      return;
    }
    this.rejected.set(null);

    const url = aiEndpoint('documents');
    if (!url) {
      comingSoon('Uploading house documents');
      return;
    }

    const body = new FormData();
    body.append('file', file);
    this.uploading.set(true);
    try {
      await firstValueFrom(this.http.post<HouseDocument>(url, body));
      toast.success(`${file.name} is uploaded. The concierge can use it once it’s read.`);
      this.documents.reload();
    } catch (error) {
      this.rejected.set({ name: file.name, reason: problemMessage(toProblemDetails(error)) });
    } finally {
      this.uploading.set(false);
    }
  }

  protected async remove(document: HouseDocument): Promise<void> {
    const url = aiEndpoint('documents');
    if (!url) return;
    try {
      await firstValueFrom(this.http.delete(`${url}/${document.id}`));
      toast.success(`${document.fileName} is removed.`);
      this.documents.reload();
    } catch (error) {
      toast.error(problemMessage(toProblemDetails(error)), ERROR_TOAST);
    }
  }

  protected async ask(event: Event): Promise<void> {
    event.preventDefault();
    const question = this.question().trim();
    if (!question || this.asking()) return;

    const url = aiEndpoint('documentsAsk');
    if (!url) {
      comingSoon('Asking the documents');
      return;
    }

    this.asking.set(true);
    this.askFailed.set(false);
    try {
      this.answer.set(await firstValueFrom(this.http.post<DocumentAnswer>(url, { question })));
    } catch {
      this.answer.set(null);
      this.askFailed.set(true);
    } finally {
      this.asking.set(false);
    }
  }
}
