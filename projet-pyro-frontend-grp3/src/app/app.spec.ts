import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL, asRecords } from './api/pyro-api';
import { App } from './shell';

describe('Pyrogest application shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: API_BASE_URL, useValue: 'http://localhost:5131/api' },
      ],
    }).compileComponents();
  });

  it('should create the application shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should provide navigation to the Pyro-Fêtes modules', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-name')?.textContent).toContain('pyrogest');
    expect(compiled.querySelectorAll('.primary-nav .nav-link').length).toBe(5);
    expect(compiled.textContent).toContain('Spectacles');
    expect(compiled.textContent).toContain('Bibliothèque sonore');
    expect(compiled.textContent).toContain('Camions & logistique');
  });
});

describe('API collection responses', () => {
  it('should normalize both direct arrays and paginated API envelopes', () => {
    const records = [{ id: 7, name: 'Fête du lac' }];

    expect(asRecords(records)).toEqual(records);
    expect(asRecords({ items: records, totalCount: 1 })).toEqual(records);
    expect(asRecords({ data: records })).toEqual(records);
    expect(asRecords({ items: 'invalid' })).toEqual([]);
  });
});
