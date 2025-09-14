
import React from 'react';
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MediaGalleryPage from './pages/MediaGalleryPage';
import AboutUsPage from './pages/AboutUsPage';
import ContactUsPage from './pages/ContactUsPage';
import NotFoundPage from './pages/NotFoundPage';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import EventManagementPage from './pages/admin/EventManagementPage';
import AnnouncementsPage from './pages/admin/AnnouncementsPage';
import ReportsPage from './pages/admin/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import OrganizerLayout from './layouts/OrganizerLayout';
import OrganizerDashboardPage from './pages/organizer/OrganizerDashboardPage';
import MyEventsPage from './pages/organizer/MyEventsPage';
import CreateEventPage from './pages/organizer/CreateEventPage';
import EditEventPage from './pages/organizer/EditEventPage';
import ManageEventPage from './pages/organizer/ManageEventPage';
import MediaUploadPage from './pages/organizer/MediaUploadPage';
import ParticipantLayout from './layouts/ParticipantLayout';
import ParticipantDashboardPage from './pages/participant/ParticipantDashboardPage';
import MyRegistrationsPage from './pages/participant/MyRegistrationsPage';
import EventHistoryPage from './pages/participant/EventHistoryPage';
import MyCertificatesPage from './pages/participant/MyCertificatesPage';
import MyFavoritesPage from './pages/participant/MyFavoritesPage';
import FavoriteEventsPage from './pages/participant/FavoriteEventsPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* Public-facing routes with MainLayout (Header, Footer) */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/gallery" element={<MediaGalleryPage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          
          {/* Entry point for all dashboards, redirects based on role */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Dedicated Admin Portal Routes with AdminLayout */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="events" element={<EventManagementPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          
          {/* Dedicated Organizer Portal Routes with OrganizerLayout */}
          <Route path="/organizer" element={<OrganizerLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<OrganizerDashboardPage />} />
            <Route path="events" element={<MyEventsPage />} />
            <Route path="events/create" element={<CreateEventPage />} />
            <Route path="events/edit/:id" element={<EditEventPage />} />
            <Route path="events/manage/:id" element={<ManageEventPage />} />
            <Route path="media" element={<MediaUploadPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Dedicated Participant Portal Routes with ParticipantLayout */}
          <Route path="/participant" element={<ParticipantLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ParticipantDashboardPage />} />
            <Route path="registrations" element={<MyRegistrationsPage />} />
            <Route path="history" element={<EventHistoryPage />} />
            <Route path="certificates" element={<MyCertificatesPage />} />
            <Route path="favorites" element={<MyFavoritesPage />} />
            <Route path="favorite-events" element={<FavoriteEventsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* 404 Not Found */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;