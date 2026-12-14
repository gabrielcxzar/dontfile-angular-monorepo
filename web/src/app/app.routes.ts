import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';

const loadNotFound = () =>
  import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent);

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'sobre',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/about/about-page.component').then((m) => m.AboutPageComponent)
      },
      { path: '**', loadComponent: loadNotFound }
    ]
  },
  {
    path: 'privacidade',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/privacy/privacy-page.component').then((m) => m.PrivacyPageComponent)
      },
      { path: '**', loadComponent: loadNotFound }
    ]
  },
  {
    path: 'guias',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/guides/guides-index.component').then((m) => m.GuidesIndexComponent)
      },
      {
        path: ':slug',
        loadComponent: () =>
          import('./pages/guide-detail/guide-detail.component').then((m) => m.GuideDetailComponent)
      },
      { path: '**', loadComponent: loadNotFound }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./room/room.component').then((m) => m.RoomComponent)
  }
];
