import { DatePipe } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Loading } from '../../shared/loading/loading';
import {
  Incident,
  INCIDENTS_STATUS,
  IncidentStatus,
} from '../../core/models/incident.model';
import { ActivatedRoute, Router } from '@angular/router';
import { IncidentService } from '../../core/services/incident';

type LoadState = 'loading' | 'loaded' | 'error';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-incident-details',
  imports: [FormsModule, DatePipe, Loading],
  templateUrl: './incident-details.html',
  styleUrl: './incident-details.scss',
})
export class IncidentDetails implements OnInit {
  readonly loadState = signal<LoadState>('loading');
  readonly incident = signal<Incident | null>(null);
  readonly selectedStatus = signal<string>('OPEN');
  readonly saveState = signal<SaveState>('idle');
  readonly errorMessage = signal<string>('');

  readonly isLoading = computed(() => this.loadState() === 'loading');
  readonly hasError = computed(() => this.loadState() === 'error');
  readonly isLoaded = computed(() => this.loadState() === 'loaded');
  readonly statusChanged = computed(
    () =>
      !!this.incident() && this.selectedStatus() !== this.incident()!.status,
  );

  readonly status: IncidentStatus[] = INCIDENTS_STATUS;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly insidentService: IncidentService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.loadIncident(id);
  }

  private loadIncident(id: string): void {
    this.loadState.set('loading');
    this.insidentService.getById(id).subscribe({
      next: (incident) => {
        this.incident.set(incident);
        this.selectedStatus.set(incident.status);
        this.loadState.set('loaded');
      },
      error: (err) => {
        console.error('Error loading incident:', err);
        this.errorMessage.set(
          'Failed to load incident. Please try again later.',
        );
        this.loadState.set('error');
      },
    });
  }

  retry(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.loadIncident(id);
  }

  updatedStatus(): void {
    const current = this.incident();
    if (!current || !this.statusChanged()) return;

    this.saveState.set('saving');
    this.insidentService
      .updateStatus(current.id, this.selectedStatus() as IncidentStatus)
      .subscribe({
        next: (updated) => {
          this.incident.set(updated);
          this.saveState.set('saved');
          setTimeout(() => {
            this.saveState.set('idle');
            this.goBack();
          }, 2000);
        },
        error: (err) => {
          console.error('Error updating status:', err);
          this.errorMessage.set(
            'Failed to update status. Please try again later.',
          );
          this.saveState.set('error');
          setTimeout(() => this.saveState.set('idle'), 2000);
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  statusClass(status: string): string {
    return `status-${status.toLowerCase().replace('_', '-')}`;
  }

  severityClass(severity: string): string {
    return `severity-${severity.toLowerCase()}`;
  }

  formatLabel(value: string): string {
    return value
      .toLowerCase()
      .replace('/_/g', ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
