import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiRecord, asText, firstValue, PyroApi, ResourceKind } from '../../api/pyro-api';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class DashboardPage {
  private readonly api = inject(PyroApi);

  protected readonly shows = signal<ApiRecord[]>([]);
  protected readonly sounds = signal<ApiRecord[]>([]);
  protected readonly products = signal<ApiRecord[]>([]);
  protected readonly trucks = signal<ApiRecord[]>([]);
  protected readonly pending = signal(4);
  protected readonly successes = signal(0);
  protected readonly failures = signal(0);
  protected readonly connectionState = computed(() => {
    if (this.pending() > 0) return 'loading';
    return this.successes() > 0 ? 'connected' : 'offline';
  });
  protected readonly upcomingShows = computed(() => this.shows().slice(0, 4));
  constructor() {
    this.load('shows', this.shows);
    this.load('sounds', this.sounds);
    this.load('products', this.products);
    this.load('trucks', this.trucks);
  }

  protected count(kind: ResourceKind): number {
    switch (kind) {
      case 'shows': return this.shows().length;
      case 'sounds': return this.sounds().length;
      case 'products': return this.products().length;
      case 'trucks': return this.trucks().length;
    }
  }

  protected showName(show: ApiRecord): string {
    return asText(firstValue(show, ['name', 'title', 'showName']), 'Spectacle sans nom');
  }

  protected showDate(show: ApiRecord): string | null {
    const value = firstValue(show, ['date', 'showDate', 'startDate']);
    return typeof value === 'string' || typeof value === 'number' ? String(value) : null;
  }

  protected showLocation(show: ApiRecord): string {
    return asText(firstValue(show, ['location', 'city', 'place']), 'Lieu à préciser');
  }

  protected showStatus(show: ApiRecord): string {
    return asText(firstValue(show, ['statusName', 'status', 'statusLabel']), 'À planifier');
  }

  protected recordId(record: ApiRecord, index: number): string {
    return asText(firstValue(record, ['id', 'showId']), String(index));
  }

  private load(kind: ResourceKind, destination: WritableSignal<ApiRecord[]>): void {
    this.api.collection(kind).pipe(finalize(() => this.pending.update(count => count - 1))).subscribe({
      next: records => {
        destination.set(records);
        this.successes.update(count => count + 1);
      },
      error: () => this.failures.update(count => count + 1),
    });
  }
}