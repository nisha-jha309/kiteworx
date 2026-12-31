import { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { submitEnquiry } from '../../services/api';
import { useSiteContent } from '../../context/SiteContentContext';

export default function ContactSection({ selectedSeats, setSelectedSeats }) {
    const { content, getSection } = useSiteContent();
    const copy = getSection('contact');
    const location = content.settings?.location || {};
    const dropdownConfigs = (content.configurations || []).filter((c) => c.showInEnquiryForm !== false);
    const defaultSeat = String(
        dropdownConfigs.find((c) => c.isDefaultSelected)?.seats ||
        dropdownConfigs[0]?.seats ||
        '25'
    );

    const [formData, setFormData] = useState({
        fullName: '',
        companyName: '',
        mobileNumber: '',
        email: '',
        preferredMoveInDate: '',
        additionalRequirements: '',
        website: '', // Hidden anti-spam honeypot
    });
    const [status, setStatus] = useState({ loading: false, success: false, error: '' });

    const currentSeats =
        selectedSeats === 'Custom' ||
        dropdownConfigs.some((c) => String(c.seats) === String(selectedSeats))
            ? String(selectedSeats)
            : defaultSeat;

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'workstationsRequired') {
            setSelectedSeats(value);
            return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, success: false, error: '' });
        try {
            await submitEnquiry({ ...formData, workstationsRequired: currentSeats });
            setStatus({ loading: false, success: true, error: '' });
            setSelectedSeats(defaultSeat);
            setFormData({
                fullName: '',
                companyName: '',
                mobileNumber: '',
                email: '',
                preferredMoveInDate: '',
                additionalRequirements: '',
                website: '',
            });
        } catch (err) {
            setStatus({
                loading: false,
                success: false,
                error: err.response?.data?.message || 'Unable to submit request. Please try again.',
            });
        }
    };

    return (
        <section id="contact" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-5 gap-12">
                <div className="lg:col-span-2">
                    <SectionHeading
                        eyebrow={copy.eyebrow}
                        title={copy.title}
                        subtitle={copy.subtitle}
                    />

                    <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200 p-6 flex gap-4">
                        <MapPin className="text-orange shrink-0 mt-1" size={22} />
                        <div className="text-sm text-slate-600 leading-relaxed">
                            <p className="font-bold text-navy mb-1">{location.businessName || 'Kiteworx'}</p>
                            {location.addressLine}
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-3 rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-5"
                >
                    {/* Hidden anti-spam honeypot field */}
                    <input
                        type="text"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="hidden"
                    />

                    {status.success && (
                        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
                            <CheckCircle2 size={20} className="shrink-0" />
                            {copy.successMessage || 'Thank you! Your workspace tour request has been received. Our team will reach out shortly.'}
                        </div>
                    )}

                    {status.error && (
                        <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                            <AlertCircle size={20} className="shrink-0" />
                            {status.error}
                        </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Full Name *</label>
                            <input
                                required
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                                placeholder="Your full name"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Company Name</label>
                            <input
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                                placeholder="Your company"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Mobile Number *</label>
                            <input
                                required
                                type="tel"
                                name="mobileNumber"
                                value={formData.mobileNumber}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                                placeholder="+91 98XXXXXXXX"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Email Address *</label>
                            <input
                                required
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                                placeholder="you@company.com"
                            />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Workstations Required *</label>
                            <select
                                name="workstationsRequired"
                                value={currentSeats}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            >
                                {dropdownConfigs.map((cfg) => (
                                    <option key={cfg.id || cfg.seats} value={String(cfg.seats)}>
                                        {cfg.dropdownLabel || `${cfg.seats} Workstations (${cfg.label})`}
                                    </option>
                                ))}
                                <option value="Custom">{copy.customOptionLabel || 'Custom Requirement'}</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Preferred Move-in Date</label>
                            <input
                                type="date"
                                name="preferredMoveInDate"
                                value={formData.preferredMoveInDate}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-navy mb-1.5">Additional Requirements</label>
                        <textarea
                            rows={3}
                            name="additionalRequirements"
                            value={formData.additionalRequirements}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            placeholder="Tell us about cabin needs, parking, or preferred tour timing..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status.loading}
                        className="w-full rounded-lg bg-orange py-3.5 text-sm font-semibold text-white hover:bg-orange-hover transition disabled:opacity-60 cursor-pointer"
                    >
                        {status.loading ? 'Scheduling...' : (copy.submitButtonLabel || 'Schedule My Workspace Tour')}
                    </button>
                </form>
            </div>
        </section>
    );
}
