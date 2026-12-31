import { Link } from 'react-router-dom';
import { useSiteContent } from '../context/SiteContentContext';

export default function NotFoundPage() {
    const { content } = useSiteContent();
    const copy = content.settings?.notFound || {
        eyebrow: '404 Error',
        title: 'Page Not Found',
        message: 'The workspace page you are looking for doesn’t exist or has been moved.',
        buttonLabel: 'Back to Kiteworx Home',
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange">{copy.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-bold text-navy">{copy.title}</h1>
            <p className="mt-3 text-slate-600 max-w-md">{copy.message}</p>
            <Link
                to="/"
                className="mt-6 rounded-lg bg-orange px-6 py-3 text-sm font-semibold text-white hover:bg-orange-hover transition"
            >
                {copy.buttonLabel}
            </Link>
        </div>
    );
}
