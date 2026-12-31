import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { SiteContentProvider } from './context/SiteContentContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/admin/Toast';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

// Lazy-load the entire Admin CMS + Icon Picker so public visitors never download admin bundles!
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const EnquiriesPage = lazy(() => import('./pages/admin/EnquiriesPage'));
const SectionsPage = lazy(() => import('./pages/admin/SectionsPage'));
const MediaLibraryPage = lazy(() => import('./pages/admin/MediaLibraryPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const RevisionsPage = lazy(() => import('./pages/admin/RevisionsPage'));

const AdminFallback = () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-orange" size={32} />
    </div>
);

const withAdminProviders = (node) => (
    <AuthProvider>
        <ToastProvider>
            <Suspense fallback={<AdminFallback />}>{node}</Suspense>
        </ToastProvider>
    </AuthProvider>
);

const router = createBrowserRouter([
    {
        path: '/',
        element: (
            <SiteContentProvider>
                <HomePage />
            </SiteContentProvider>
        ),
    },
    {
        path: '/admin/login',
        element: withAdminProviders(<AdminLoginPage />),
    },
    {
        path: '/admin',
        element: withAdminProviders(
            <ProtectedRoute>
                <AdminLayout />
            </ProtectedRoute>
        ),
        children: [
            { index: true, element: <DashboardPage /> },
            { path: 'enquiries', element: <EnquiriesPage /> },
            { path: 'sections', element: <SectionsPage /> },
            { path: 'workspaces', element: <Navigate to="/admin/sections" replace /> },
            { path: 'configurations', element: <Navigate to="/admin/sections" replace /> },
            { path: 'amenities', element: <Navigate to="/admin/sections" replace /> },
            { path: 'gallery', element: <Navigate to="/admin/sections" replace /> },
            { path: 'faqs', element: <Navigate to="/admin/sections" replace /> },
            { path: 'media', element: <MediaLibraryPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'revisions', element: <RevisionsPage /> },
        ],
    },
    {
        path: '*',
        element: (
            <SiteContentProvider>
                <NotFoundPage />
            </SiteContentProvider>
        ),
    },
]);

export default function App() {
    return <RouterProvider router={router} />;
}
