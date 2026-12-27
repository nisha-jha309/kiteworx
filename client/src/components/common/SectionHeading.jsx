export default function SectionHeading({ eyebrow, title, subtitle, light = false, center = false }) {
    return (
        <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
            {eyebrow && (
                <p className="text-xs font-bold uppercase tracking-widest text-orange mb-2">{eyebrow}</p>
            )}
            <h2 className={`text-3xl sm:text-4xl font-bold tracking-tight ${light ? 'text-white' : 'text-navy'}`}>
                {title}
            </h2>
            {subtitle && (
                <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? 'text-slate-300' : 'text-slate-600'}`}>
                    {subtitle}
                </p>
            )}
        </div>
    );
}