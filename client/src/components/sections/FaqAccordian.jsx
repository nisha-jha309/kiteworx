import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '../common/SectionHeading';
import { faqData } from '../../data/faqData';

export default function FaqAccordion() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <section id="faq" className="py-20 bg-slate-50">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    center
                    eyebrow="Frequently Asked Questions"
                    title="Everything You Need to Know."
                />

                <div className="mt-10 space-y-3">
                    {faqData.map((faq, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <div key={faq.question} className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                                <button
                                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                                    className="w-full flex items-center justify-between p-5 text-left font-semibold text-navy"
                                >
                                    <span>{faq.question}</span>
                                    <ChevronDown
                                        size={20}
                                        className={`text-orange shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed">
                                        {faq.answer}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}