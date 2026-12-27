import SectionHeading from '../common/SectionHeading';
import { workspacesData } from '../../data/workspacesData';

export default function WorkspacesGrid() {
    return (
        <section id="workspaces" className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    eyebrow="Our Workspaces"
                    title="Different Teams. Different Needs. One Destination."
                />

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workspacesData.map((ws) => (
                        <div
                            key={ws.id}
                            className={`group relative overflow-hidden rounded-2xl bg-navy min-h-[300px] flex items-end ${ws.span}`}
                        >
                            <img
                                src={ws.image}
                                alt={ws.title}
                                className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/50 to-transparent" />
                            <div className="relative p-6 text-white">
                                <h3 className="text-xl font-bold">{ws.title}</h3>
                                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{ws.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}