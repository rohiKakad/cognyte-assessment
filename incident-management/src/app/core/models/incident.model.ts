export type IncidentStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type IncidentServerity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Incident {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentServerity;
  service: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IncidentFilterInterface {
    search: string;
    status: IncidentStatus | '';
    severity: IncidentServerity | '';
    service: string;
}

export const INCIDENTS_STATUS: IncidentStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
export const INCIDENTS_SEVERITY: IncidentServerity[] = ['LOW', 'MEDIUM', 'HIGH'];