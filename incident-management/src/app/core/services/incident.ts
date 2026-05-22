import { Injectable, signal } from '@angular/core';
import { Incident, IncidentStatus } from '../models/incident.model';
import { delay, Observable, of, throwError } from 'rxjs';

const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'INC-001',
    title: 'Sample Incident',
    description: 'Enterprise SSO users are unable to authenticate.',
    status: 'OPEN',
    severity: 'MEDIUM',
    service:'Auth',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'INC-002',
    title: 'Sample Incident 2',
    description: 'Latency issues observed in the application.',
    status: 'IN_PROGRESS',
    service:'Payment',
    severity: 'HIGH',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'INC-003',
    title: 'Sample Incident 3',
    description: 'Transaction processing is failing.',
    status: 'RESOLVED',
    service:'Notification',
    severity: 'MEDIUM',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'INC-004',
    title: 'Sample Incident 4',
    description: 'Cache is not being cleared properly.',
    status: 'OPEN',
    service:'Storage',
    severity: 'LOW',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'INC-005',
    title: 'Sample Incident 5',
    description: 'All file uploads are failing with a 500 error.',
    status: 'IN_PROGRESS',
    service:'Payment',
    severity: 'HIGH',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
]

@Injectable({
  providedIn: 'root',
})
export class IncidentService {

  private readonly store = signal<Incident[]>(structuredClone(MOCK_INCIDENTS));


  get services(): string[] {
    return [...new Set(this.store().map(incident => incident.service))].sort();
  }

  getIncidents() {
    return of(this.store()).pipe(delay(500));
  }

  getById(id: string): Observable<Incident> {
    const incident = this.store().find(incident => incident.id === id);
    if (!incident) {
      return throwError(() => new Error(`Incident not found: ${id}`));
    }
    return of({...incident}).pipe(delay(500));
  }

  updateStatus(id: string, status: IncidentStatus): Observable<Incident> {
    const updated = this.store().map(incident => incident.id === id ? {...incident, status} : incident);
    if (!updated) {
      throw new Error('Incident not found');
    }

    this.store.set(updated);
    const incident = this.store().find(incident => incident.id === id);
    return of({...incident!}).pipe(delay(500));
  }
  
}
