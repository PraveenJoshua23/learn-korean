import { Routes } from '@angular/router';
import { guestGuard, adminGuard, onboardingGuard, dashboardGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/landing/landing.component').then(
        (m) => m.LandingComponent
      ),
    // canActivate: [guestGuard]
  },

  // Auth routes (guest only)
  {
    path: 'login',
    loadComponent: () =>
      import('./components/auth/login/login.component').then(
        (m) => m.LoginComponent
      ),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/auth/register/register.component').then(
        (m) => m.RegisterComponent
      ),
    canActivate: [guestGuard],
  },
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./components/onboarding/onboarding.component').then(
        (m) => m.OnboardingComponent
      ),
    canActivate: [onboardingGuard],
  },

  // Protected routes
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    canActivate: [dashboardGuard],
  },

  // Vocabulary routes
  {
    path: 'vocabulary',
    loadComponent: () =>
      import(
        './components/vocabulary/vocabulary-categories/vocabulary-categories.component'
      ).then((m) => m.VocabularyCategoriesComponent),
    canActivate: [dashboardGuard],
  },
  {
    path: 'vocabulary/all',
    loadComponent: () =>
      import(
        './components/vocabulary/vocabulary-all/vocabulary-all.component'
      ).then((m) => m.VocabularyAllComponent),
    canActivate: [dashboardGuard],
  },
  {
    path: 'vocabulary/category/:id',
    loadComponent: () =>
      import(
        './components/vocabulary/vocabulary-by-category/vocabulary-by-category.component'
      ).then((m) => m.VocabularyByCategoryComponent),
    canActivate: [dashboardGuard],
  },
  {
    path: 'vocabulary/:id',
    loadComponent: () =>
      import(
        './components/vocabulary/vocabulary-detail/vocabulary-detail.component'
      ).then((m) => m.VocabularyDetailComponent),
    canActivate: [dashboardGuard],
  },

  // Grammar routes
  {
    path: 'grammar',
    loadComponent: () =>
      import('./components/grammar/grammar-list/grammar-list.component').then(
        (m) => m.GrammarListComponent
      ),
    canActivate: [dashboardGuard],
  },
  {
    path: 'grammar/:id',
    loadComponent: () =>
      import(
        './components/grammar/grammar-detail/grammar-detail.component'
      ).then((m) => m.GrammarDetailComponent),
    canActivate: [dashboardGuard],
  },

  // Chat route
  {
    path: 'chat',
    loadComponent: () =>
      import('./components/chat/chat.component').then((m) => m.ChatComponent),
    canActivate: [dashboardGuard],
  },

  // Challenge route
  {
    path: 'challenge',
    loadComponent: () =>
      import('./components/challenge/challenge-page.component').then(
        (m) => m.ChallengePageComponent
      ),
    canActivate: [dashboardGuard],
  },

  // Study routes (FSRS)
  {
    path: 'study',
    loadComponent: () =>
      import('./components/study/study-dashboard/study-dashboard.component').then(
        (m) => m.StudyDashboardComponent
      ),
    canActivate: [dashboardGuard],
  },
  {
    path: 'study/session',
    loadComponent: () =>
      import('./components/study/study-session/study-session.component').then(
        (m) => m.StudySessionComponent
      ),
    canActivate: [dashboardGuard],
  },

  // Payment route
  {
    path: 'payment',
    loadComponent: () =>
      import('./components/payment/payment.component').then(
        (m) => m.PaymentComponent
      ),
    canActivate: [dashboardGuard],
  },

  // Profile Settings route
  {
    path: 'profile',
    loadComponent: () =>
      import('./components/profile-settings/profile-settings.component').then(
        (m) => m.ProfileSettingsComponent
      ),
    canActivate: [dashboardGuard],
  },

  // Admin routes (admin only)
  {
    path: 'admin',
    loadComponent: () =>
      import('./components/admin/admin-dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/vocabulary',
    loadComponent: () =>
      import('./components/admin/vocabulary-management/vocabulary-management.component').then(
        (m) => m.VocabularyManagementComponent
      ),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/grammar',
    loadComponent: () =>
      import('./components/admin/grammar-management/grammar-management.component').then(
        (m) => m.GrammarManagementComponent
      ),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/categories',
    loadComponent: () =>
      import('./components/admin/category-management/category-management.component').then(
        (m) => m.CategoryManagementComponent
      ),
    canActivate: [adminGuard],
  },
  {
    path: 'admin/csv-import',
    loadComponent: () =>
      import('./components/admin/csv-import/csv-import.component').then(
        (m) => m.CsvImportComponent
      ),
    canActivate: [adminGuard],
  },

  // Catch all route
  { path: '**', redirectTo: '/dashboard' },
];
