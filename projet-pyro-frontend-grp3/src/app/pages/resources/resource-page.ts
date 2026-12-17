import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiRecord, asText, errorMessage, firstValue, PyroApi, ResourceKind } from '../../api/pyro-api';

interface ResourceConfig {
  title: string;
  eyebrow: string;
  description: string;
  endpoint: string;
  noun: string;
  creatable: boolean;
  icon: string;
}

const resourceConfigs: Record<ResourceKind, ResourceConfig> = {
  shows: { title: 'Spectacles', eyebrow: 'PROGRAMMATION', description: 'Planifiez vos événements, suivez leur préparation et retrouvez leurs ressources.', endpoint: '/shows', noun: 'spectacle', creatable: true, icon: '✦' },
  sounds: { title: 'Bibliothèque sonore', eyebrow: 'BANDE-SON', description: 'Centralisez les pistes audio utilisées pour vos spectacles et vos timelines.', endpoint: '/sounds', noun: 'son', creatable: true, icon: '♫' },
  products: { title: 'Catalogue produits', eyebrow: 'SHOW DESIGNER', description: 'Explorez les produits pyrotechniques disponibles pour composer vos spectacles.', endpoint: '/products', noun: 'produit', creatable: false, icon: '▧' },
  trucks: { title: 'Camions & logistique', eyebrow: 'TRANSPORT', description: 'Suivez la flotte, les capacités et les disponibilités de transport.', endpoint: '/trucks', noun: 'camion', creatable: true, icon: '▰' },
};

@Component({
  imports: [FormsModule],
  selector: 'app-resource-page',
  templateUrl: './resource-page.html',
})
export class ResourcePage {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PyroApi);
  protected readonly kind = this.route.snapshot.data['resource'] as ResourceKind;
  protected readonly config = resourceConfigs[this.kind];
  protected readonly records = signal<ApiRecord[]>([]);
  protected readonly search = signal('');
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly toast = signal('');
  protected readonly filteredRecords = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.records();
    return this.records().filter(record => Object.values(record).some(value => asText(value, '').toLowerCase().includes(term)));
  });

  protected name = signal('');
  protected date = signal('');
  protected location = signal('');
  protected statusId = signal('');
  protected customerId = signal('');
  protected durationMinutes = signal('30');
  protected artist = signal('');
  protected durationMs = signal('');
  protected format = signal('mp3');
  protected plate = signal('');
  protected capacityKg = signal('');
  protected size = signal('');

  constructor() {
    this.loadRecords();
  }

  protected primary(record: ApiRecord): string {
    const keys = this.kind === 'trucks' ? ['plate', 'licensePlate', 'registration'] : ['name', 'title', 'productName', 'soundName'];
    return asText(firstValue(record, keys), 'Sans nom');
  }

  protected secondary(record: ApiRecord): string {
    if (this.kind === 'shows') return asText(firstValue(record, ['location', 'city', 'place']), 'Lieu à préciser');
    if (this.kind === 'sounds') return asText(firstValue(record, ['artist', 'format']), 'Piste audio');
    if (this.kind === 'products') return asText(firstValue(record, ['familyName', 'family', 'brandName', 'category']), 'Produit pyrotechnique');
    return `${asText(firstValue(record, ['capacityKg', 'capacity', 'capacityInKg']), 'Capacité non renseignée')} kg`;
  }

  protected detail(record: ApiRecord): string {
    if (this.kind === 'shows') return asText(firstValue(record, ['date', 'showDate', 'startDate']), 'Date à planifier');
    if (this.kind === 'sounds') {
      const duration = firstValue(record, ['durationMs', 'lengthMs']);
      const format = asText(firstValue(record, ['format']), '').toUpperCase();
      return [typeof duration === 'number' ? `${Math.floor(duration / 60000)} min` : '', format].filter(Boolean).join(' · ') || 'Durée à préciser';
    }
    if (this.kind === 'products') return asText(firstValue(record, ['price', 'pricePerUnit', 'unitPrice']), 'Prix non renseigné');
    return asText(firstValue(record, ['size', 'truckSize']), 'Taille non renseignée');
  }

  protected status(record: ApiRecord): string {
    if (this.kind === 'shows') return asText(firstValue(record, ['statusName', 'status', 'statusLabel']), 'À planifier');
    if (this.kind === 'trucks' && firstValue(record, ['inMaintenance', 'in_maintenance']) === true) return 'Maintenance';
    if (this.kind === 'products') return asText(firstValue(record, ['effectName', 'effect', 'brandName']), 'Catalogue');
    return asText(firstValue(record, ['format']), this.kind === 'sounds' ? 'Audio' : 'Disponible');
  }

  protected recordId(record: ApiRecord, index: number): string {
    return asText(firstValue(record, ['id', 'showId', 'productId', 'soundId', 'truckId']), String(index));
  }

  protected openCreate(): void {
    this.saveError.set('');
    this.modalOpen.set(true);
  }

  protected closeCreate(): void {
    if (!this.saving()) this.modalOpen.set(false);
  }

  protected createRecord(): void {
    this.saveError.set('');
    const payload = this.createPayload();
    if (!payload) return;

    this.saving.set(true);
    this.api.post(this.config.endpoint, payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.resetForm();
        this.toast.set(`${this.config.noun[0].toUpperCase()}${this.config.noun.slice(1)} créé avec succès.`);
        window.setTimeout(() => this.toast.set(''), 3500);
        this.loadRecords();
      },
      error: error => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
      },
    });
  }

  protected loadRecords(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.collection(this.kind).subscribe({
      next: records => {
        this.records.set(records);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }

  private createPayload(): ApiRecord | null {
    if (this.kind === 'shows') {
      if (!this.name().trim() || !this.date() || !this.location().trim() || !this.statusId() || !this.customerId()) {
        this.saveError.set('Renseignez le nom, la date, le lieu, le statut et le client.');
        return null;
      }
      return { name: this.name().trim(), date: this.date(), location: this.location().trim(), statusId: Number(this.statusId()), customerId: Number(this.customerId()), duration: Number(this.durationMinutes()) };
    }
    if (this.kind === 'sounds') {
      if (!this.name().trim() || !this.artist().trim() || !this.durationMs() || Number(this.durationMs()) <= 0) {
        this.saveError.set('Renseignez le titre, l’artiste et une durée valide en millisecondes.');
        return null;
      }
      return { name: this.name().trim(), artist: this.artist().trim(), durationMs: Number(this.durationMs()), format: this.format() };
    }
    if (this.kind === 'trucks') {
      if (!this.plate().trim() || !this.capacityKg() || Number(this.capacityKg()) <= 0 || !this.size().trim()) {
        this.saveError.set('Renseignez la plaque, une capacité positive et la taille du camion.');
        return null;
      }
      return { plate: this.plate().trim(), capacityKg: Number(this.capacityKg()), size: this.size().trim(), inMaintenance: false };
    }
    return null;
  }

  private resetForm(): void {
    this.name.set('');
    this.date.set('');
    this.location.set('');
    this.statusId.set('');
    this.customerId.set('');
    this.durationMinutes.set('30');
    this.artist.set('');
    this.durationMs.set('');
    this.format.set('mp3');
    this.plate.set('');
    this.capacityKg.set('');
    this.size.set('');
  }
}