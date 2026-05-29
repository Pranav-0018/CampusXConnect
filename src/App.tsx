import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ToastContainer } from './components/ui/Toast';
import { db } from './lib/supabase';

// Layout Wrappers
import { MainLayout } from './components/layout/MainLayout';

// Auth pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ProfileSetupPage } from './pages/ProfileSetupPage';

// Main Pages
import { FeedPage } from './pages/FeedPage';
import { EventsPage } from './pages/EventsPage';
import { QueriesPage } from './pages/QueriesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Component to protect authenticated routes
const ProtectedRoute: React.FC<{ children: React.ReactNode; requiresSetupComplete?: boolean }> = ({ 
  children, 
  requiresSetupComplete = true 
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If user profile is not configured, force redirect to ProfileSetupPage
  if (requiresSetupComplete && !user.full_name) {
    return <Navigate to="/setup" replace />;
  }

  return <>{children}</>;
};

// Component to redirect logged-in users away from auth pages
const GuestRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/feed" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              
              {/* Guest Landing Routes */}
              <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />
              <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
              <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />

              {/* Profile Setup Wizard (Requires Auth, skips setup completed check) */}
              <Route 
                path="/setup" 
                element={
                  <ProtectedRoute requiresSetupComplete={false}>
                    <ProfileSetupPage />
                  </ProtectedRoute>
                } 
              />

              {/* Core Application Protected Pages */}
              <Route 
                path="/feed" 
                element={
                  <ProtectedRoute>
                    <MainLayout><FeedPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/events" 
                element={
                  <ProtectedRoute>
                    <MainLayout><EventsPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/queries" 
                element={
                  <ProtectedRoute>
                    <MainLayout><QueriesPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/projects" 
                element={
                  <ProtectedRoute>
                    <MainLayout><ProjectsPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/leaderboard" 
                element={
                  <ProtectedRoute>
                    <MainLayout><LeaderboardPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <MainLayout><ProfilePage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile/:id" 
                element={
                  <ProtectedRoute>
                    <MainLayout><ProfilePage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <MainLayout><NotificationsPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <MainLayout><SettingsPage /></MainLayout>
                  </ProtectedRoute>
                } 
              />

              {/* 404 Route */}
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<Navigate to="/404" replace />} />

            </Routes>
          </Router>
          
          {/* Database Connection Status Indicator */}
          <div className="fixed bottom-4 left-4 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/80 dark:bg-gray-950/85 border border-gray-150 dark:border-gray-800/40 backdrop-blur-md shadow-md">
            <span className={`w-2 h-2 rounded-full ${db.isMock ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className={db.isMock ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}>
              {db.isMock ? 'Mock Storage Mode' : 'Supabase Connected'}
            </span>
          </div>

          {/* Toast container popup */}
          <ToastContainer />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
