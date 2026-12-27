import { ArrowRight, Building2, Users, TrainFront } from 'lucide-react';

export default function HeroBanner() {
    return (
        <section id="home" className="relative bg-navy text-white overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center opacity-25"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80')" }}
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                <span className="inline-block rounded-full bg-orange/20 border border-orange/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-orange mb-6">
                    Give Your Business Room to Fly
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl leading-tight">
                    Great Work Begins with a Great Workspace.
                </h1>
                <p className="mt-6 text-lg sm:text-xl text-slate-200 max-w-2xl leading-relaxed">
                    Fully furnished, flexible and ready-to-move office spaces at the Delhi–Faridabad border.
                    Designed for ambitious businesses and teams that are ready to grow.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                    <a
                        href="#contact"
                        className="inline-flex items-center gap-2 rounded-lg bg-orange px-6 py-3.5 text-base font-semibold text-white hover:bg-orange-hover transition shadow-lg"
                    >
                        Book a Tour <ArrowRight size={18} />
                    </a>
                    <a
                        href="#workspaces"
                        className="inline-flex items-center rounded-lg border border-white/30 bg-white/10 backdrop-blur px-6 py-3.5 text-base font-semibold text-white hover:bg-white/20 transition"
                    >
                        Explore Workspaces
                    </a>
                </div>

                <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
                    {[
                        { icon: Building2, value: '6,200 sq. ft.', label: 'Modern Corporate Space' },
                        { icon: Users, value: '105 Workstations', label: 'Flexible Seating Capacity' },
                        { icon: TrainFront, value: '5-Minute Walk', label: 'From Badarpur Metro' },
                    ].map(({ icon: Icon, value, label }) => (
                        <div key={value} className="flex items-center gap-4 rounded-xl bg-white/10 backdrop-blur border border-white/15 p-4">
                            <div className="p-2.5 rounded-lg bg-orange/20 text-orange">
                                <Icon size={22} />
                            </div>
                            <div>
                                <p className="font-bold text-white">{value}</p>
                                <p className="text-xs text-slate-300">{label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}