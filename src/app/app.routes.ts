import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { consentGuard } from './core/guards/consent.guard';
import { AuthService } from './core/services/auth.service';
import { ConsentService } from './core/services/consent.service';

/**
 * Rotas do BurnoutMind.
 * Públicas: inicio (apresentação), entrar, cadastro, sobre, privacidade.
 * Protegidas (exigem login): home, boas-vindas, check-in, formulario/:step, resultados (+ assistencia-proxima),
 * calendario, calendario/insights, perfis (+ modal /perfis/:slug), doencas (+ modal /doencas/:slug), chat, meus-dados.
 */
export const routes: Routes = [
  // Sem login → inicio (apresentação do serviço). Logado sem consentimento → boas-vindas; com consentimento → home.
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => {
      if (!inject(AuthService).isAuthenticated()) return 'inicio';
      return inject(ConsentService).hasConsent() ? 'home' : 'boas-vindas';
    },
  },

  // ---------- Públicas ----------
  {
    path: 'inicio',
    title: 'Conheça o BurnoutMind',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/intro/intro-page.component').then((m) => m.IntroPageComponent),
  },
  {
    path: 'entrar',
    title: 'Entrar · BurnoutMind',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'cadastro',
    title: 'Criar conta · BurnoutMind',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register-page.component').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'sobre',
    title: 'Sobre · BurnoutMind',
    loadComponent: () => import('./features/about/about-page.component').then((m) => m.AboutPageComponent),
  },
  {
    path: 'privacidade',
    title: 'Privacidade · BurnoutMind',
    loadComponent: () => import('./features/privacy/privacy-page.component').then((m) => m.PrivacyPageComponent),
  },

  // ---------- Protegidas ----------
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'boas-vindas',
        title: 'Boas-vindas · BurnoutMind',
        loadComponent: () => import('./features/welcome/welcome-page.component').then((m) => m.WelcomePageComponent),
      },
      {
        path: 'check-in',
        title: 'Check-in diário · BurnoutMind',
        loadComponent: () => import('./features/check-in/check-in-page.component').then((m) => m.CheckInPageComponent),
      },
      {
        path: 'home',
        title: 'Home · BurnoutMind',
        loadComponent: () => import('./features/home/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: 'formulario/:step',
        title: 'Questionário · BurnoutMind',
        canActivate: [consentGuard],
        loadComponent: () =>
          import('./features/questionnaire/question-step-page.component').then((m) => m.QuestionStepPageComponent),
      },
      {
        path: 'resultados',
        title: 'Resultados · BurnoutMind',
        loadComponent: () => import('./features/results/results-page.component').then((m) => m.ResultsPageComponent),
      },
      {
        path: 'calendario',
        title: 'Calendário · BurnoutMind',
        loadComponent: () => import('./features/calendar/calendar-page.component').then((m) => m.CalendarPageComponent),
      },
      {
        path: 'calendario/insights',
        title: 'Insights · BurnoutMind',
        loadComponent: () => import('./features/insights/insights-page.component').then((m) => m.InsightsPageComponent),
      },
      {
        path: 'perfis',
        title: 'Perfis · BurnoutMind',
        loadComponent: () => import('./features/profiles/profiles-page.component').then((m) => m.ProfilesPageComponent),
        children: [
          {
            path: ':slug',
            title: 'Perfil · BurnoutMind',
            loadComponent: () =>
              import('./features/profiles/components/profile-detail-modal/profile-detail-modal.component').then(
                (m) => m.ProfileDetailModalComponent,
              ),
          },
        ],
      },
      {
        path: 'resultados/assistencia-proxima',
        title: 'Assistência próxima · BurnoutMind',
        loadComponent: () => import('./features/nearby-care/nearby-care-page.component').then((m) => m.NearbyCarePageComponent),
      },
      {
        path: 'doencas',
        title: 'Doenças · BurnoutMind',
        loadComponent: () =>
          import('./features/education-library/education-library-page.component').then((m) => m.EducationLibraryPageComponent),
        children: [
          {
            path: ':slug',
            title: 'Tema · BurnoutMind',
            loadComponent: () =>
              import('./features/education-library/components/topic-detail-modal/topic-detail-modal.component').then(
                (m) => m.TopicDetailModalComponent,
              ),
          },
        ],
      },
      {
        path: 'chat',
        title: 'Chat · BurnoutMind',
        loadComponent: () => import('./features/chat/chat-page.component').then((m) => m.ChatPageComponent),
      },
      {
        path: 'meus-dados',
        title: 'Meus dados · BurnoutMind',
        loadComponent: () => import('./features/my-data/my-data-page.component').then((m) => m.MyDataPageComponent),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
