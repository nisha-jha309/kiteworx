import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange">404 Error</p>
            <h1 className="mt-2 text-4xl font-bold text-navy">Page Not Found</h1>
            <p className="mt-3 text-slate-600 max-w-md">
                The workspace page you are looking for doesn’t exist or has been moved.
            </p>
            <Link
                to="/"
                className="mt-6 rounded-lg bg-orange px-6 py-3 text-sm font-semibold text-white hover:bg-orange-hover transition"
            >
                Back to Kiteworx Home
            </Link>
        </div>
    );
}