import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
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

// Public Pages (Route-level code splitting)
const HomePage = lazy(() => import('./pages/home/HomePage'));
const MoviesPage = lazy(() => import('./pages/movies/MoviesPage'));
const MovieDetailsPage = lazy(() => import('./pages/movies/MovieDetailsPage'));
const AnimePage = lazy(() => import('./pages/anime/AnimePage'));
const AnimeDetailsPage = lazy(() => import('./pages/anime/AnimeDetailsPage'));
const MusicPage = lazy(() => import('./pages/music/MusicPage'));
const SongDetailsPage = lazy(() => import('./pages/music/SongDetailsPage'));
const GamesPage = lazy(() => import('./pages/games/GamesPage'));
const GameDetailsPage = lazy(() => import('./pages/games/GameDetailsPage'));
const SearchResultsPage = lazy(() => import('./pages/search/SearchResultsPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const DockPreviewPage = lazy(() => import('./pages/preview/DockPreviewPage'));

// Auth Pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

// Admin Control Pages (All 12 Platform Sections)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminMovies = lazy(() => import('./pages/admin/AdminMovies'));
const AdminAnime = lazy(() => import('./pages/admin/AdminAnime'));
const AdminMusic = lazy(() => import('./pages/admin/AdminMusic'));
const AdminGames = lazy(() => import('./pages/admin/AdminGames'));
const AdminHomepage = lazy(() => import('./pages/admin/AdminHomepage'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminSources = lazy(() => import('./pages/admin/AdminSources'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));
const AdminRoles = lazy(() => import('./pages/admin/AdminRoles'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

const RouteLoadingFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-amber-400 animate-spin" />
  </div>
);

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
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <Routes location={location}>
                    {/* Protected Entertainment Sections (Sign In / Login Required) */}
                    <Route path="/" element={<ProtectedRoute><PageTransition><HomePage /></PageTransition></ProtectedRoute>} />
                    <Route path="/movies" element={<ProtectedRoute><PageTransition><MoviesPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/movies/:id" element={<ProtectedRoute><PageTransition><MovieDetailsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/anime" element={<ProtectedRoute><PageTransition><AnimePage /></PageTransition></ProtectedRoute>} />
                    <Route path="/anime/:id" element={<ProtectedRoute><PageTransition><AnimeDetailsPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/music" element={<ProtectedRoute><PageTransition><MusicPage /></PageTransition></ProtectedRoute>} />
                    <Route path="/music/:id" element={<ProtectedRoute><PageTransition><SongDetailsPage /></PageTransition></ProtectedRoute>} />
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
                      <Route path="movie-page" element={<Navigate to="/admin/movies?tab=page-control" replace />} />
                      <Route path="anime-page" element={<Navigate to="/admin/anime?tab=page-control" replace />} />
                      <Route path="game-page" element={<Navigate to="/admin/games?tab=page-control" replace />} />
                      <Route path="music-page" element={<Navigate to="/admin/music?tab=page-control" replace />} />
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
                  </Suspense>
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
