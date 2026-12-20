import React, { useEffect } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Loader2 } from "lucide-react";
import "./App.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { GrindMapProvider } from "./context/GrindMapContext";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import PlatformsPage from "./pages/PlatformsPage";
import ActivityCalendarPage from "./pages/ActivityCalendarPage";
import GoalsPage from "./pages/GoalsPage";
import MentorPage from "./pages/MentorPage";
import CommunityPage from "./pages/CommunityPage";
import FriendsPage from "./pages/FriendsPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import NeuralNetworkPage from "./pages/NeuralNetworkPage";
import DsaPatternsPage from "./pages/DsaPatternsPage";

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#09090b]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Restoring session...
        </p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isPasswordRecovery, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function RecoveryWatcher() {
  const { isPasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isPasswordRecovery && location.pathname !== "/reset-password") {
      navigate("/reset-password", { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  return null;
}

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <GrindMapProvider>
          <Router>
            <RecoveryWatcher />
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnlyRoute>
                    <SignupPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicOnlyRoute>
                    <ForgotPasswordPage />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedLayout>
                    <DashboardPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/analytics"
                element={
                  <ProtectedLayout>
                    <AnalyticsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/dsa-patterns"
                element={
                  <ProtectedLayout>
                    <DsaPatternsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/neural-network"
                element={
                  <ProtectedLayout>
                    <NeuralNetworkPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/platforms"
                element={
                  <ProtectedLayout>
                    <PlatformsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/activity"
                element={
                  <ProtectedLayout>
                    <ActivityCalendarPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedLayout>
                    <ActivityCalendarPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/goals"
                element={
                  <ProtectedLayout>
                    <GoalsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/mentor"
                element={
                  <ProtectedLayout>
                    <MentorPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/community"
                element={
                  <ProtectedLayout>
                    <CommunityPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/friends"
                element={
                  <ProtectedLayout>
                    <FriendsPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <ProtectedLayout>
                    <LeaderboardPage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedLayout>
                    <ProfilePage />
                  </ProtectedLayout>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedLayout>
                    <SettingsPage />
                  </ProtectedLayout>
                }
              />

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Router>
        </GrindMapProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
