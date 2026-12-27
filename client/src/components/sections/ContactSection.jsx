import { useState, useEffect } from 'react';
import { MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { submitEnquiry } from '../../../services/api';

export default function ContactSection({ selectedSeats, setSelectedSeats }) {
    const [formData, setFormData] = useState({
        fullName: '',
        companyName: '',
        mobileNumber: '',
        email: '',
        workstationsRequired: selectedSeats || '25',
        preferredMoveInDate: '',
        additionalRequirements: '',
    });
    const [status, setStatus] = useState({ loading: false, success: false, error: '' });

    useEffect(() => {
        if (selectedSeats) {
            setFormData((prev) => ({ ...prev, workstationsRequired: selectedSeats }));
        }
    }, [selectedSeats]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (name === 'workstationsRequired') setSelectedSeats(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, success: false, error: '' });
        try {
            await submitEnquiry(formData);
            setStatus({ loading: false, success: true, error: '' });
            setFormData({
                fullName: '',
                companyName: '',
                mobileNumber: '',
                email: '',
                workstationsRequired: '25',
                preferredMoveInDate: '',
                additionalRequirements: '',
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
                        eyebrow="Contact Us"
                        title="Your Next Business Address Awaits."
                        subtitle="Discover a workspace that matches your ambition. Schedule a personalised tour of Kiteworx today."
                    />

                    <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200 p-6 flex gap-4">
                        <MapPin className="text-orange shrink-0 mt-1" size={22} />
                        <div className="text-sm text-slate-600 leading-relaxed">
                            <p className="font-bold text-navy mb-1">Kiteworx</p>
                            Unit No. 1001, 10th Floor, FBD One Corporate Park, Sector 37, Mathura Road, NH-19,
                            Point Zero, Delhi–Faridabad Border, Faridabad, Haryana – 121003.
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-3 rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-5"
                >
                    {status.success && (
                        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
                            <CheckCircle2 size={20} className="shrink-0" />
                            Thank you! Your workspace tour request has been received. Our team will reach out shortly.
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
                                value={formData.workstationsRequired}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-orange focus:outline-none"
                            >
                                <option value="19">19 Workstations (Compact Team)</option>
                                <option value="25">25 Workstations (Growing Business)</option>
                                <option value="50">50 Workstations (Expanding Team)</option>
                                <option value="105">105 Workstations (Full Corporate Floor)</option>
                                <option value="Custom">Custom Requirement</option>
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
                        {status.loading ? 'Scheduling...' : 'Schedule My Workspace Tour'}
                    </button>
                </form>
            </div>
        </section>
    );
}