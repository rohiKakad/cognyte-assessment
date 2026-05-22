import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { IncidentFilterInterface, INCIDENTS_SEVERITY, INCIDENTS_STATUS, IncidentServerity, IncidentStatus } from '../../core/models/incident.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-incident-filter',
  imports: [FormsModule],
  templateUrl: './incident-filter.html',
  styleUrl: './incident-filter.scss',
})
export class IncidentFilter implements OnInit {

  @Input() services: string[] = [];
  @Output() filterChange = new EventEmitter<IncidentFilterInterface>();

  readonly statuses: IncidentStatus[] = INCIDENTS_STATUS;
  readonly severities: IncidentServerity[] = INCIDENTS_SEVERITY;

  filter: IncidentFilterInterface = {
    search: '',
    status: '',
    severity: '',
    service: '',
  }

  ngOnInit(): void {
    this.filterChange.emit({ ...this.filter });
  }

  onFilterChange(): void {
    this.filterChange.emit({ ...this.filter }); 
  }

  reset(): void {
    this.filter = {
      search: '',
      status: '',
      severity: '',
      service: '',
    };
    this.filterChange.emit({ ...this.filter });
  }

  get hasActiveFilters(): boolean {
    return !!this.filter.search || !!this.filter.status || !!this.filter.severity || !!this.filter.service;
  }

  formatLabel(value: string): string {
    return value
      .toLowerCase()
      .replace('/_/g', ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

}
