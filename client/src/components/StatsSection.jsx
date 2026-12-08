const STATS = [
  { value: "120+", label: "Luxury Suites & Rooms" },
  { value: "15K+", label: "Happy Guests Hosted" },
  { value: "4.9★", label: "Average Guest Rating" },
  { value: "24/7", label: "Smart Concierge Care" },
];

const StatsSection = () => {
  return (
    <section className="py-5 bg-navy text-white">
      <div className="container py-2">
        <div className="row g-4 text-center">
          {STATS.map((stat) => (
            <div key={stat.label} className="col-6 col-lg-3">
              <div className="p-3">
                <div className="font-serif-luxury display-5 fw-bold text-gold mb-1">
                  {stat.value}
                </div>
                <div className="small text-white-50 text-uppercase" style={{ letterSpacing: "0.08em" }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
