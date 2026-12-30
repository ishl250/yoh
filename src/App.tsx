import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoadingState } from './components/common/UI';
import type { UserRole } from './types';

import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { OpportunitiesPage } from './pages/public/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/public/OpportunityDetailPage';
import { MentorshipPage, TrainingsPage } from './pages/public/ProgramsPages';
import {
  BecomePartnerPage,
  ContactPage,
  EntrepreneurshipPage,
  RequestEmployeesPage,
} from './pages/public/PublicRequestPages';
import { AdvertisePage } from './pages/public/AdvertisePage';
import { OfflineIndicator } from './components/common/PWAComponents';
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';

import { MemberDashboard } from './pages/member/MemberDashboard';
import { MemberProfilePage } from './pages/member/MemberProfilePage';
import { CvBuilderPage, MyCvsPage } from './pages/member/CvBuilderPage';
import { CoverLetterPage } from './pages/member/CoverLetterPage';
import {
  AccountSettingsPage,
  MemberMentorshipPage,
  MemberTrainingsPage,
  MyApplicationsPage,
  NotificationsPage,
} from './pages/member/MemberSecondaryPages';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import {
  AdminApplicationsPage,
  AdminOpportunitiesPage,
  AdminRequestsPage,
  AdministratorsPage,
  MembersManagementPage,
  PermissionsMatrixPage,
  SectorsPage,
} from './pages/admin/AdminManagementPages';
import {
  AdminAnnouncementsPage,
  AdminAuditLogsPage,
  AdminCmsPage,
  AdminMentorshipPage,
  AdminPartnersPage,
  AdminReportsPage,
  AdminTrainingsPage,
} from './pages/admin/AdminOperationsPages';
import { AdminAdvertisementsPage } from './pages/admin/AdminAdvertisementsPage';

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState label="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    const target =
      user.role === 'DISTRICT_SUPER_ADMIN'
        ? '/district-admin'
        : user.role === 'SECTOR_ADMIN'
        ? '/sector-admin'
        : '/member';
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <OfflineIndicator />
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/opportunities" element={<OpportunitiesPage />} />
              <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
              <Route path="/cv-builder" element={<CvBuilderPage standalone />} />
              <Route path="/training" element={<TrainingsPage />} />
              <Route path="/mentorship" element={<MentorshipPage />} />
              <Route path="/entrepreneurship" element={<EntrepreneurshipPage />} />
              <Route path="/request-employees" element={<RequestEmployeesPage />} />
              <Route path="/become-partner" element={<BecomePartnerPage />} />
              <Route path="/advertise" element={<AdvertisePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Member Dashboard */}
            <Route
              path="/member"
              element={
                <ProtectedRoute allowedRoles={['MEMBER', 'SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN']}>
                  <DashboardLayout mode="member" />
                </ProtectedRoute>
              }
            >
              <Route index element={<MemberDashboard />} />
              <Route path="profile" element={<MemberProfilePage />} />
              <Route path="cv-builder" element={<CvBuilderPage />} />
              <Route path="my-cvs" element={<MyCvsPage />} />
              <Route path="cover-letters" element={<CoverLetterPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
              <Route path="trainings" element={<MemberTrainingsPage />} />
              <Route path="mentorship" element={<MemberMentorshipPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>

            {/* Sector Admin Dashboard */}
            <Route
              path="/sector-admin"
              element={
                <ProtectedRoute allowedRoles={['SECTOR_ADMIN', 'DISTRICT_SUPER_ADMIN']}>
                  <DashboardLayout mode="sector" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard mode="sector" />} />
              <Route path="members" element={<MembersManagementPage />} />
              <Route path="opportunities" element={<AdminOpportunitiesPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="requests" element={<AdminRequestsPage mode="sector" />} />
              <Route path="trainings" element={<AdminTrainingsPage />} />
              <Route path="mentorship" element={<AdminMentorshipPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>

            {/* District Super Admin Dashboard */}
            <Route
              path="/district-admin"
              element={
                <ProtectedRoute allowedRoles={['DISTRICT_SUPER_ADMIN']}>
                  <DashboardLayout mode="district" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard mode="district" />} />
              <Route path="sectors" element={<SectorsPage />} />
              <Route path="administrators" element={<AdministratorsPage />} />
              <Route path="permissions" element={<PermissionsMatrixPage />} />
              <Route path="members" element={<MembersManagementPage />} />
              <Route path="opportunities" element={<AdminOpportunitiesPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="requests" element={<AdminRequestsPage mode="district" />} />
              <Route path="advertisements" element={<AdminAdvertisementsPage />} />
              <Route path="partners" element={<AdminPartnersPage />} />
              <Route path="trainings" element={<AdminTrainingsPage />} />
              <Route path="mentorship" element={<AdminMentorshipPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="cms" element={<AdminCmsPage />} />
              <Route path="audit-logs" element={<AdminAuditLogsPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
