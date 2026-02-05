import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { InvitesPage } from './pages/InvitesPage';
import { RepositoryPage } from './pages/RepositoryPage';
import { CreateOrganizationPage } from './pages/CreateOrganizationPage';
import { OrganizationDetailPage } from './pages/OrganizationDetailPage';
import { PullRequestsPage } from './pages/PullRequestsPage';
import { NewPullRequestPage } from './pages/NewPullRequestPage';
import { PullRequestDetailPage } from './pages/PullRequestDetailPage';
import { CreateProcessPage } from './pages/CreateProcessPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { HeuristicsOverviewPage } from './pages/HeuristicsOverviewPage';
import { HeuristicDetailPage } from './pages/HeuristicDetailPage';
import { ProcessListPage } from './pages/ProcessListPage';
import { OrganizationListPage } from './pages/OrganizationListPage';
import { useAuth } from './contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-github-link" />
    </div>
  );

  if (!user) return <Navigate to="/login" />;

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        className: 'dark:bg-[#161b22] dark:text-github-text-dark dark:border-github-border-dark',
        duration: 4000
      }} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify/:token" element={<VerifyEmailPage />} />
        <Route path="/invites" element={
          <ProtectedRoute>
            <Layout>
              <InvitesPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/process" element={
          <ProtectedRoute>
            <Layout>
              <ProcessListPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/org" element={
          <ProtectedRoute>
            <Layout>
              <OrganizationListPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/repo/:slug" element={
          <ProtectedRoute>
            <Layout>
              <RepositoryPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/org/:slug" element={
          <ProtectedRoute>
            <Layout>
              <OrganizationDetailPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/org/new" element={
          <ProtectedRoute>
            <Layout>
              <CreateOrganizationPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/repo/:slug/pulls" element={
          <ProtectedRoute>
            <Layout>
              <PullRequestsPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/repo/:slug/pulls/new" element={
          <ProtectedRoute>
            <Layout>
              <NewPullRequestPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/repo/:slug/pulls/:prId" element={
          <ProtectedRoute>
            <Layout>
              <PullRequestDetailPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Layout>
              <ProfilePage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/process/new" element={
          <ProtectedRoute>
            <Layout>
              <CreateProcessPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute>
            <Layout>
              <SettingsPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/search" element={
          <ProtectedRoute>
            <Layout>
              <SearchResultsPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/heuristics" element={
          <ProtectedRoute>
            <Layout>
              <HeuristicsOverviewPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/heuristics/:slug" element={
          <ProtectedRoute>
            <Layout>
              <HeuristicDetailPage />
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
