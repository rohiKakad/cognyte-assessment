import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/incident-list/incident-list').then(m => m.IncidentList)
    },
    {
        path: 'incident/:id',
        loadComponent: () => import('./features/incident-details/incident-details').then(m => m.IncidentDetails)
    },
    {
        path: '**',
        redirectTo: '',
    }
];
