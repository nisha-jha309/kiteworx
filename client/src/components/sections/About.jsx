import SectionHeading from '../common/SectionHeading';

export default function AboutUs() {
    return (
        <section id="about" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <SectionHeading
                        eyebrow="About Kiteworx"
                        title="Your Ambition. Our Space."
                    />
                    <div className="mt-6 space-y-4 text-slate-600 leading-relaxed">
                        <p>
                            At Kiteworx, we believe a workspace should do more than accommodate your team. It
                            should inspire ideas, encourage collaboration and create an environment where
                            businesses can thrive.
                        </p>
                        <p>
                            Strategically located at Point Zero on the Delhi–Faridabad border, Kiteworx offers
                            thoughtfully designed, fully furnished office spaces with flexible seating
                            configurations and modern business amenities.
                        </p>
                        <p>
                            Whether you are launching a startup, establishing a regional office or expanding an
                            established business, Kiteworx gives you the space to work, connect and grow with
                            confidence.
                        </p>
                    </div>
                    <p className="mt-6 text-lg font-bold text-navy border-l-4 border-orange pl-4">
                        Move in. Get productive. Grow at your own pace.
                    </p>
                </div>

                <div className="relative">
                    <img
                        src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=80"
                        alt="Kiteworx interior workspace"
                        className="rounded-2xl shadow-xl object-cover w-full h-[420px]"
                    />
                    <div className="absolute -bottom-6 -left-6 hidden sm:block rounded-xl bg-navy text-white p-6 shadow-xl">
                        <p className="text-3xl font-extrabold text-orange">Point Zero</p>
                        <p className="text-sm text-slate-200 mt-1">Delhi–Faridabad Border, NH-19</p>
                    </div>
                </div>
            </div>
        </section>
    );
}