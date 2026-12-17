import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type SectionKey = 'overview' | 'inventory' | 'articles' | 'shows' | 'orders' | 'customers';
type Tone = 'success' | 'warning' | 'neutral' | 'info';

interface DataRow {
  id: string;
  primary: string;
  secondary: string;
  reference: string;
  category: string;
  location: string;
  quantityText: string;
  status: string;
  tone: Tone;
}

interface Column {
  label: string;
  key: keyof DataRow;
}

interface Activity {
  title: string;
  detail: string;
  time: string;
  tone: Tone;
  marker: string;
}

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly selectedSection = signal<SectionKey>('overview');
  protected readonly search = signal('');
  protected readonly lowStockOnly = signal(false);
  protected readonly operationDialogOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly operationLabel = signal('');
  protected readonly operationType = signal('Entrée de stock');
  protected readonly operationQuantity = signal(1);

  protected readonly navigation: { key: SectionKey; label: string; icon: string }[] = [
    { key: 'overview', label: "Vue d'ensemble", icon: 'M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9 20v-6h6v6' },
    { key: 'inventory', label: 'Stocks & entrepôts', icon: 'M3 7.5 12 3l9 4.5-9 4.5-9-4.5ZM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5M12 12v9' },
    { key: 'articles', label: 'Catalogue articles', icon: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12ZM4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h6' },
    { key: 'shows', label: 'Spectacles', icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01M12 11h.01' },
    { key: 'orders', label: 'Commandes', icon: 'M6 3h12l2 4H4l2-4ZM4 7v14h16V7M9 11h6M9 15h6' },
    { key: 'customers', label: 'Clients', icon: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6' },
  ];

  protected readonly inventory: DataRow[] = [
    { id: 'a1', primary: 'Comète argent 30 mm', secondary: 'Pyrotechnie du Sud', reference: 'ART-0018', category: 'Effet aérien', location: 'Entrepôt A · Zone 2', quantityText: '42 unités', status: 'En stock', tone: 'success' },
    { id: 'a2', primary: 'Batterie 49 coups — or', secondary: 'Les artifices français', reference: 'ART-0042', category: 'Batterie', location: 'Entrepôt A · Zone 1', quantityText: '8 unités', status: 'Stock bas', tone: 'warning' },
    { id: 'a3', primary: 'Gâteau 100 coups rouge', secondary: 'Pyrostar Europe', reference: 'ART-0107', category: 'Batterie', location: 'Entrepôt B · Zone 3', quantityText: '16 unités', status: 'En stock', tone: 'success' },
    { id: 'a4', primary: 'Machine à fumée lourde', secondary: 'Location interne', reference: 'MAT-0006', category: 'Matériel', location: 'Entrepôt B · Zone 1', quantityText: '2 unités', status: 'À vérifier', tone: 'info' },
    { id: 'a5', primary: 'Fontaine étincelles 3 m', secondary: 'Pyrotechnie du Sud', reference: 'ART-0021', category: 'Effet scénique', location: 'Entrepôt A · Zone 4', quantityText: '5 unités', status: 'Stock bas', tone: 'warning' },
    { id: 'a6', primary: 'Câble DMX 20 m', secondary: 'Sono Pro', reference: 'MAT-0019', category: 'Matériel', location: 'Entrepôt B · Zone 2', quantityText: '24 unités', status: 'En stock', tone: 'success' },
  ];

  protected readonly articles: DataRow[] = [
    this.inventory[0], this.inventory[1], this.inventory[2], this.inventory[4],
    { id: 'a7', primary: 'Poudre noire — 500 g', secondary: 'Pyrotechnie du Sud', reference: 'CON-0034', category: 'Consommable', location: 'Unité : gramme', quantityText: '12 unités', status: 'En stock', tone: 'success' },
  ];

  protected readonly shows: DataRow[] = [
    { id: 's1', primary: 'Fête du lac — Annecy', secondary: 'Ville d’Annecy', reference: '18 juin 2027 · 22:30', category: 'Spectacle', location: 'Annecy, France', quantityText: '4 techniciens', status: 'En préparation', tone: 'info' },
    { id: 's2', primary: 'Les nuits de Versailles', secondary: 'Château de Versailles', reference: '24 juin 2027 · 23:00', category: 'Spectacle', location: 'Versailles, France', quantityText: '6 techniciens', status: 'Confirmé', tone: 'success' },
    { id: 's3', primary: 'Festival des lumières', secondary: 'Métropole de Lyon', reference: '02 juillet 2027 · 22:00', category: 'Spectacle', location: 'Lyon, France', quantityText: '5 techniciens', status: 'En préparation', tone: 'info' },
    { id: 's4', primary: '14 juillet — secteur Est', secondary: 'Mairie de Chambéry', reference: '14 juillet 2027 · 22:15', category: 'Spectacle', location: 'Chambéry, France', quantityText: '3 techniciens', status: 'À confirmer', tone: 'warning' },
  ];

  protected readonly orders: DataRow[] = [
    { id: 'o1', primary: 'Commande #CMD-2025-084', secondary: 'Pyrotechnie du Sud', reference: '12 juin 2025', category: 'Achat', location: 'Livraison prévue le 20 juin', quantityText: '2 840,00 €', status: 'En attente', tone: 'warning' },
    { id: 'o2', primary: 'Commande #CMD-2025-083', secondary: 'Les artifices français', reference: '10 juin 2025', category: 'Achat', location: 'Livrée le 16 juin', quantityText: '1 260,50 €', status: 'Réceptionnée', tone: 'success' },
    { id: 'o3', primary: 'Commande #CMD-2025-081', secondary: 'Sono Pro', reference: '08 juin 2025', category: 'Achat', location: 'Livraison prévue le 21 juin', quantityText: '486,00 €', status: 'Expédiée', tone: 'info' },
    { id: 'o4', primary: 'Commande #CMD-2025-079', secondary: 'Pyrostar Europe', reference: '02 juin 2025', category: 'Achat', location: 'Livrée le 11 juin', quantityText: '3 120,00 €', status: 'Réceptionnée', tone: 'success' },
  ];

  protected readonly customers: DataRow[] = [
    { id: 'c1', primary: 'Ville d’Annecy', secondary: 'contact@annecy.fr', reference: 'Client public', category: 'Collectivité', location: 'Annecy', quantityText: '', status: 'Actif', tone: 'success' },
    { id: 'c2', primary: 'Château de Versailles', secondary: 'evenements@chateau.fr', reference: 'Client public', category: 'Culture', location: 'Versailles', quantityText: '', status: 'Actif', tone: 'success' },
    { id: 'c3', primary: 'Métropole de Lyon', secondary: 'marches@grandlyon.com', reference: 'Client public', category: 'Collectivité', location: 'Lyon', quantityText: '', status: 'Actif', tone: 'success' },
    { id: 'c4', primary: 'Comité des fêtes de Voiron', secondary: 'contact@cdf-voiron.fr', reference: 'Client privé', category: 'Association', location: 'Voiron', quantityText: '', status: 'À relancer', tone: 'warning' },
  ];

  protected readonly activities = signal<Activity[]>([
    { title: 'Réception de commande', detail: 'CMD-2025-083 · Les artifices français', time: 'Il y a 18 min', tone: 'success', marker: '↓' },
    { title: 'Stock mis à jour', detail: 'Batterie 49 coups — or · −4 unités', time: 'Il y a 1 h', tone: 'warning', marker: '↗' },
    { title: 'Spectacle confirmé', detail: 'Les nuits de Versailles · 24 juin', time: 'Il y a 3 h', tone: 'info', marker: '✳' },
  ]);

  protected readonly activeMeta = computed(() => {
    const meta: Record<SectionKey, { title: string; subtitle: string; action: string }> = {
      overview: { title: "Vue d'ensemble", subtitle: 'Voici ce qui se passe dans votre activité.', action: 'Nouvelle opération' },
      inventory: { title: 'Stocks & entrepôts', subtitle: 'Suivez vos niveaux de stock et les mouvements de vos entrepôts.', action: 'Nouveau mouvement' },
      articles: { title: 'Catalogue articles', subtitle: 'Retrouvez vos produits, consommables et matériels.', action: 'Nouvel article' },
      shows: { title: 'Spectacles', subtitle: 'Préparez vos prochains événements et suivez leur avancement.', action: 'Nouveau spectacle' },
      orders: { title: 'Commandes', subtitle: 'Suivez vos approvisionnements et leurs réceptions.', action: 'Nouvelle commande' },
      customers: { title: 'Clients', subtitle: 'Gérez vos clients et leurs informations de contact.', action: 'Nouveau client' },
    };
    return meta[this.selectedSection()];
  });

  protected readonly columns = computed<Column[]>(() => {
    switch (this.selectedSection()) {
      case 'inventory': return [
        { label: 'Article', key: 'primary' }, { label: 'Référence', key: 'reference' },
        { label: 'Catégorie', key: 'category' }, { label: 'Emplacement', key: 'location' },
        { label: 'Quantité', key: 'quantityText' }, { label: 'État', key: 'status' },
      ];
      case 'articles': return [
        { label: 'Article', key: 'primary' }, { label: 'Référence', key: 'reference' },
        { label: 'Famille', key: 'category' }, { label: 'Type', key: 'location' },
        { label: 'Stock', key: 'quantityText' }, { label: 'État', key: 'status' },
      ];
      case 'shows': return [
        { label: 'Spectacle', key: 'primary' }, { label: 'Client', key: 'secondary' },
        { label: 'Date', key: 'reference' }, { label: 'Lieu', key: 'location' },
        { label: 'Équipe', key: 'quantityText' }, { label: 'Statut', key: 'status' },
      ];
      case 'orders': return [
        { label: 'Commande', key: 'primary' }, { label: 'Fournisseur', key: 'secondary' },
        { label: 'Date', key: 'reference' }, { label: 'Livraison', key: 'location' },
        { label: 'Montant', key: 'quantityText' }, { label: 'Statut', key: 'status' },
      ];
      case 'customers': return [
        { label: 'Client', key: 'primary' }, { label: 'Contact', key: 'secondary' },
        { label: 'Type', key: 'reference' }, { label: 'Catégorie', key: 'category' },
        { label: 'Ville', key: 'location' }, { label: 'Statut', key: 'status' },
      ];
      default: return [];
    }
  });

  protected readonly visibleRows = computed(() => {
    const section = this.selectedSection();
    const rows = section === 'inventory' ? this.inventory
      : section === 'articles' ? this.articles
        : section === 'shows' ? this.shows
          : section === 'orders' ? this.orders
            : section === 'customers' ? this.customers : [];
    const query = this.search().trim().toLowerCase();
    return rows.filter(row => {
      const matchesSearch = !query || Object.values(row).some(value => String(value).toLowerCase().includes(query));
      return matchesSearch && (!this.lowStockOnly() || row.tone === 'warning');
    });
  });

  protected readonly lowStockItems = computed(() => this.inventory.filter(row => row.tone === 'warning'));
  protected readonly pageDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  protected selectSection(section: SectionKey): void {
    this.selectedSection.set(section);
    this.search.set('');
    this.lowStockOnly.set(false);
  }

  protected showLowStock(): void {
    this.selectSection('inventory');
    this.lowStockOnly.set(true);
  }

  protected createOperation(): void {
    const label = this.operationLabel().trim();
    if (!label) return;

    this.activities.update(items => [
      {
        title: this.operationType(),
        detail: `${label} · ${this.operationQuantity()} unité${this.operationQuantity() > 1 ? 's' : ''}`,
        time: "À l'instant",
        tone: 'info',
        marker: '↗',
      },
      ...items,
    ]);
    this.operationDialogOpen.set(false);
    this.operationLabel.set('');
    this.operationQuantity.set(1);
    this.toast.set('Opération ajoutée au journal d’activité');
    window.setTimeout(() => this.toast.set(''), 3200);
  }
}
