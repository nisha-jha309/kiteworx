import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
    const { admin, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from || '/admin';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        document.title = 'Admin Sign In — Kiteworx CMS';
        let meta = document.querySelector('meta[name="robots"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'robots');
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', 'noindex,nofollow');
    }, []);

    useEffect(() => {
        if (admin) navigate(redirectTo, { replace: true });
    }, [admin, navigate, redirectTo]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email.trim(), password);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Sign in failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="flex flex-col items-center mb-8">
                    <BrandLogo className="h-12 mb-4" />
                    <h1 className="text-2xl font-bold text-navy">Kiteworx CMS Admin</h1>
                    <p className="text-sm text-slate-500 mt-1">Sign in to manage website content and tour enquiries.</p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl bg-white border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5"
                >
                    {error && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div>
                        <label htmlFor="admin-email" className="block text-xs font-semibold text-navy mb-1.5">
                            Admin Email
                        </label>
                        <input
                            id="admin-email"
                            type="email"
                            required
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            placeholder="admin@kiteworx.com"
                        />
                    </div>

                    <div>
                        <label htmlFor="admin-password" className="block text-xs font-semibold text-navy mb-1.5">
                            Password
                        </label>
                        <input
                            id="admin-password"
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            placeholder="••••••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-orange py-3 text-sm font-semibold text-white hover:bg-orange-hover transition disabled:opacity-60 cursor-pointer"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-orange transition">
                        <ArrowLeft size={14} /> Back to Kiteworx Website
                    </Link>
                </div>
            </div>
        </div>
    );
}
