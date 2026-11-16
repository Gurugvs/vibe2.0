import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './themes/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { MusicPlayerProvider } from './context/MusicPlayerContext';
import { LibraryProvider } from './context/LibraryContext';

// Navigation & Layout components
import Header from './components/navigation/Header';
import FloatingNavigation from './components/navigation/FloatingNavigation';
import FloatingMusicPlayer from './components/players/FloatingMusicPlayer';
import PageTransition from './components/common/PageTransition';
import RouteProgressBar from './components/common/RouteProgressBar';
import ErrorBoundary from './components/common/ErrorBoundary';
import { ProtectedRoute, GuestRoute } from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/home/HomePage';
import MoviesPage from './pages/movies/MoviesPage';
import MovieDetailsPage from './pages/movies/MovieDetailsPage';
import AnimePage from './pages/anime/AnimePage';
import AnimeDetailsPage from './pages/anime/AnimeDetailsPage';
import MusicPage from './pages/music/MusicPage';
import GamesPage from './pages/games/GamesPage';
import GameDetailsPage from './pages/games/GameDetailsPage';
import SearchResultsPage from './pages/search/SearchResultsPage';
import ProfilePage from './pages/profile/ProfilePage';
import DockPreviewPage from './pages/preview/DockPreviewPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Admin Control Pages (All 12 Platform Sections)
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMovies from './pages/admin/AdminMovies';
import AdminAnime from './pages/admin/AdminAnime';
import AdminMusic from './pages/admin/AdminMusic';
import AdminGames from './pages/admin/AdminGames';
import AdminHomepage from './pages/admin/AdminHomepage';
import AdminCategories from './pages/admin/AdminCategories';
import AdminSources from './pages/admin/AdminSources';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminRoles from './pages/admin/AdminRoles';
import AdminActivity from './pages/admin/AdminActivity';
import AdminSettings from './pages/admin/AdminSettings';

function App() {
  const location = useLocation();

  return (
    <ThemeProvider>
      <AuthProvider>
        <MusicPlayerProvider>
          <LibraryProvider>
            <div className="min-h-screen relative flex flex-col font-sans transition-colors duration-400">
              {/* Dynamic Route Progress Laser Bar */}
              <RouteProgressBar />

              {/* Global Floating Header */}
              <Header />

              {/* Main Routing Views with Animated Transitions */}
              <main className="flex-1 flex flex-col">
                <ErrorBoundary>
                  <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname.startsWith('/admin') ? '/admin' : location.pathname}>
                    {/* Protected Entertainment Sections (Sign In / Login Required) */}
                    <Route path="/" element={<ProtectedRoute><PageTransition><HomePage /></PageTransition></ProtectedRoute>} />
                    <Route path="/movies" element={<ProtectedRoute><PageTransition><MoviesPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/movies/:id" element={<ProtectedRoute><PageTransition><MovieDetailsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/anime" element={<ProtectedRoute><PageTransition><AnimePage /></PageTransition></ProtectedRoute>} />
                    <Route path="/anime/:id" element={<ProtectedRoute><PageTransition><AnimeDetailsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/music" element={<ProtectedRoute><PageTransition><MusicPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/games" element={<ProtectedRoute><PageTransition><GamesPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/games/:id" element={<ProtectedRoute><PageTransition><GameDetailsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/search" element={<ProtectedRoute><PageTransition><SearchResultsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><PageTransition><ProfilePage /></PageTransition></ProtectedRoute>} />
                    <Route path="/dock-preview" element={<DockPreviewPage />} />

                    {/* Authentication Routes (Guest Access Only) */}
                    <Route path="/login" element={<GuestRoute><PageTransition><LoginPage /></PageTransition></GuestRoute>} />
                    <Route path="/register" element={<GuestRoute><PageTransition><RegisterPage /></PageTransition></GuestRoute>} />
                    <Route path="/forgot-password" element={<GuestRoute><PageTransition><ForgotPasswordPage /></PageTransition></GuestRoute>} />
                    <Route path="/reset-password" element={<GuestRoute><PageTransition><ResetPasswordPage /></PageTransition></GuestRoute>} />

                    {/* Admin Control Dashboard (All 12 Platform Control Sections) */}
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminOverview />} />
                      <Route path="users" element={<AdminUsers />} />
                      <Route path="movies" element={<AdminMovies />} />
                      <Route path="anime" element={<AdminAnime />} />
                      <Route path="music" element={<AdminMusic />} />
                      <Route path="games" element={<AdminGames />} />
                      <Route path="homepage" element={<AdminHomepage />} />
                      <Route path="categories" element={<AdminCategories />} />
                      <Route path="sources" element={<AdminSources />} />
                      <Route path="analytics" element={<AdminAnalytics />} />
                      <Route path="roles" element={<AdminRoles />} />
                      <Route path="settings" element={<AdminSettings />} />
                      <Route path="activity" element={<AdminActivity />} />
                    </Route>

                    {/* 404 Fallback */}
                    <Route path="*" element={
                      <PageTransition>
                        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
                          <h1 className="text-4xl font-black text-white mb-2">404</h1>
                          <p className="text-sm text-white/50 mb-4">This frequency does not exist on VIBE.</p>
                          <a href="/" className="px-5 py-2.5 rounded-xl bg-amber-400 text-black font-bold text-xs">
                            Return Home
                          </a>
                        </div>
                      </PageTransition>
                    } />
                  </Routes>
                </AnimatePresence>
              </ErrorBoundary>
            </main>

              {/* Persistent Bottom Floating Navigation Dock */}
              <FloatingNavigation />

              {/* Persistent Floating Music Stream Player */}
              <FloatingMusicPlayer />
            </div>
          </LibraryProvider>
        </MusicPlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
