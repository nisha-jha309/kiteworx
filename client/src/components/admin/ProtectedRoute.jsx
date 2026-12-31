import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { admin, checking } = useAuth();
    const location = useLocation();

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-3 text-slate-600">
                    <Loader2 className="animate-spin text-orange" size={32} />
                    <p className="text-sm font-medium">Verifying admin session…</p>
                </div>
            </div>
        );
    }

    if (!admin) {
        return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
    }

    return children;
}
