import { Component, computed, signal } from '@angular/core';
import { Incident, IncidentFilterInterface } from '../../core/models/incident.model';
import { IncidentService } from '../../core/services/incident';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Loading } from '../../shared/loading/loading';
import { IncidentFilter } from '../incident-filter/incident-filter';

type LoadState = 'loading' | 'loaded' | 'error';

@Component({
  selector: 'app-incident-list',
  imports: [DatePipe, Loading, IncidentFilter],
  templateUrl: './incident-list.html',
  styleUrl: './incident-list.scss',
})
export class IncidentList {

  readonly loadState = signal<LoadState>('loading');
  readonly allIncidents = signal<Incident[]>([]);
  readonly activeFilter = signal<IncidentFilterInterface>({
    search: '',
    status: '',
    severity: '',
    service: '',
  });

  readonly errorMessage = signal<string>('');

  readonly filteredIncidents = computed(() => {
    const { search, status, severity, service } = this.activeFilter();
    const term = search.toLowerCase().trim();

    return this.allIncidents().filter((incident) => {
      const matchesSearch =
        !term ||
        incident.title.toLowerCase().includes(term) ||
        incident.description.toLowerCase().includes(term);  
      const matchesStatus = !status || incident.status === status;
      const matchesSeverity = !severity || incident.severity === severity;
      const matchesService = !service || incident.service === service;

      return matchesSearch && matchesStatus && matchesSeverity && matchesService;
    });
  });

  readonly services = computed(() => 
    [...new Set(this.allIncidents().map((incident) => incident.service))].sort()
  );

  readonly isLoading = computed(() => this.loadState() === 'loading');
  readonly hasError = computed(() => this.loadState() === 'error');
  readonly isLoaded = computed(() => this.loadState() === 'loaded');

  constructor(
    private readonly incidentService: IncidentService,
    private readonly router: Router,
  ) { 
  }

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.loadState.set('loading');
    this.incidentService.getIncidents().subscribe({
      next: (data) => {
        this.allIncidents.set(data);
        this.loadState.set('loaded');
      },
      error: (err) => {
        console.error('Error loading incidents:', err);
        this.errorMessage.set('Failed to load incidents. Please try again later.'); 
        this.loadState.set('error');
      },
    });
  }

  applyFilter(filter: IncidentFilterInterface): void {
    this.activeFilter.set(filter);
  }

  openIncident(incident: Incident): void {
    this.router.navigate(['/incident', incident.id]);
  }

  statusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace('_', '-');
  }

  severityClass(severity: string): string {
    return 'severity-' + severity.toLowerCase();
  }

  formatLabel(value: string): string {
    return value     
       .toLowerCase()
      .replace('/_/g', ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

}
