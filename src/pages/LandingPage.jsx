import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../data/translations';

export function LandingPage() {
  const { language, toggleLanguage, canInstall, promptInstall } = useApp();
  const t = UI_TEXT[language];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background overflow-x-clip">
      {/* Public Top Navigation */}
      <header className="h-16 bg-surface border-b border-outline-variant sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto h-full px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
            <img
              src="/images/agrismart-logo.jpg"
              alt="AgriSmart logo"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded object-cover border border-outline-variant bg-surface shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-on-surface leading-none truncate">AgriSmart</span>
              <span className="hidden xs:inline font-label text-label-sm text-on-surface-variant truncate">{t.brandSub}</span>
            </div>
          </Link>

          <nav aria-label="Landing Navigation" className="hidden md:flex items-center gap-6">
            <a href="#how-it-works" className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change">How It Works</a>
            <a href="#features" className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change">Features</a>
            <a href="#benefits" className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change">Benefits</a>
            <a href="#technology" className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change">AI &amp; Tech</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">translate</span>
              <span className="font-label text-label-md">{t.langToggle}</span>
            </button>
            <Link
              to="/signin"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-md sm:text-label-lg transition-colors duration-state-change"
            >
              <span>Sign In</span>
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md sm:text-label-lg transition-colors duration-state-change"
            >
              <span className="sm:hidden">Dashboard</span>
              <span className="hidden sm:inline">{t.landing.exploreBtn}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-primary text-on-primary">
          <img
            src="/images/hero_agri_fields.jpg"
            alt="Lush terraced farmland in Karnataka at sunrise"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/80" />

          <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 py-16 lg:py-24 flex flex-col gap-8">
            <div className="max-w-3xl flex flex-col gap-5">
              <span className="inline-flex self-start items-center gap-2 px-3 py-1.5 rounded-full bg-surface text-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
                {t.landing.heroBadge}
              </span>
              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-primary text-balance">
                {t.landing.heroTitle}
              </h1>
              <p className="font-body text-body-lg text-primary-container max-w-2xl text-pretty">
                {t.landing.heroDesc}
              </p>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 min-h-[48px] rounded bg-surface text-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                  <span>{t.landing.exploreBtn}</span>
                </Link>
                <Link
                  to="/recommendation"
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 min-h-[48px] rounded bg-secondary text-on-secondary border border-on-primary/30 hover:bg-primary font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>{t.landing.getStartedBtn}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
                {canInstall && (
                  <button
                    type="button"
                    onClick={promptInstall}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded bg-on-primary/15 text-on-primary border border-on-primary/40 hover:bg-on-primary/25 font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">install_mobile</span>
                    <span>Install App</span>
                  </button>
                )}
              </div>
            </div>

            {/* Key Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 items-stretch">
              <article className="bg-surface text-on-surface rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">APMC Mandis Monitored</span>
                  <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">storefront</span>
                </div>
                <p className="font-headline text-headline-lg text-primary tabular-nums">48+ Yards</p>
                <p className="font-body text-body-sm text-on-surface-variant">Daily modal prices &amp; arrivals</p>
              </article>

              <article className="bg-surface text-on-surface rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Forecast Error Reduction</span>
                  <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">trending_up</span>
                </div>
                <p className="font-headline text-headline-lg text-primary tabular-nums">34.2% Lower</p>
                <p className="font-body text-body-sm text-on-surface-variant">XGBoost vs Moving Average</p>
              </article>

              <article className="bg-surface text-on-surface rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Net Revenue Uplift</span>
                  <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">currency_rupee</span>
                </div>
                <p className="font-headline text-headline-lg text-primary tabular-nums">+14.8% Avg</p>
                <p className="font-body text-body-sm text-on-surface-variant">After transport &amp; mandi cess</p>
              </article>

              <article className="bg-surface text-on-surface rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Post-Harvest Spoilage Cut</span>
                  <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">inventory_2</span>
                </div>
                <p className="font-headline text-headline-lg text-primary tabular-nums">38% Less Waste</p>
                <p className="font-body text-body-sm text-on-surface-variant">Via surplus-to-deficit routing</p>
              </article>
            </div>
          </div>
        </section>

        {/* How AgriSmart Works */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto w-full px-4 lg:px-8 py-16 flex flex-col gap-10">
          <div className="max-w-2xl flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-on-surface">How AgriSmart Works</h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              Turn daily mandi arrivals, weather shifts, and freight rates into a clear selling decision in three steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">database</span>
              </span>
              <h3 className="font-headline text-title-lg text-on-surface">Ingest Live Mandi &amp; Weather Data</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                AgriSmart aggregates daily APMC arrivals, modal prices, cold-storage utilization, and regional rainfall indicators across Karnataka.
              </p>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <span className="w-11 h-11 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">psychology</span>
              </span>
              <h3 className="font-headline text-title-lg text-on-surface">Predict Prices &amp; Detect Imbalances</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Our forecasting models generate 7-to-30-day price ranges with confidence bands and flag surplus gluts or sudden shortages early.
              </p>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-3">
              <span className="w-11 h-11 rounded bg-success-container text-on-success-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">local_shipping</span>
              </span>
              <h3 className="font-headline text-title-lg text-on-surface">Route to Highest Net Revenue</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Compare every regional market after transport, loading, and APMC cess to pick the yard that maximizes your take-home profit.
              </p>
            </article>
          </div>
        </section>

        {/* Core Platform Features */}
        <section id="features" className="bg-surface border-y border-outline-variant py-16">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 flex flex-col gap-10">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg text-on-surface">Core Platform Features</h2>
              <p className="font-body text-body-lg text-on-surface-variant">
                Purpose-built decision modules for farmers, FPO coordinators, and agricultural traders.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {[
                { to: '/predictions', icon: 'trending_up', title: 'Crop Price Prediction', desc: '7, 14, and 30-day simulated forecasts with 95% confidence intervals and XGBoost vs ARIMA benchmarks.', cta: 'Open Forecaster' },
                { to: '/supply-demand', icon: 'balance', title: 'Supply & Demand Analysis', desc: 'Spot price-crash risks, cold-storage bottlenecks, and wastage alerts with transparent root-cause metrics.', cta: 'Inspect Markets' },
                { to: '/recommendation', icon: 'recommend', title: 'Best Market Recommendation', desc: 'Rank mandis by net take-home profit after freight, loading charges, and mandi fees.', cta: 'Rank Markets' },
                { to: '/simulator', icon: 'tune', title: 'What-If Market Simulator', desc: 'Simulate +30% harvest arrivals, demand shocks, or diesel freight hikes before dispatching trucks.', cta: 'Launch Simulator' },
                { to: '/redistribution', icon: 'local_shipping', title: 'Redistribution Planner', desc: 'Cost-constrained corridor routing that moves surplus produce to deficit yards before spoilage hits.', cta: 'Plan Routes' },
                { to: '/assistant', icon: 'translate', title: 'Bilingual AI & Price Alerts', desc: 'English and ಕನ್ನಡ support with target-price alerts and plain-language profit explanations.', cta: 'Open AI Assistant' },
              ].map((card) => (
                <Link
                  key={card.to}
                  to={card.to}
                  className="bg-background border border-outline-variant rounded-md p-6 hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">{card.icon}</span>
                    <h3 className="font-headline text-title-md text-on-surface">{card.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">{card.desc}</p>
                  </div>
                  <span className="font-label text-label-md text-primary inline-flex items-center gap-1">
                    {card.cta} <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="benefits" className="max-w-[1280px] mx-auto w-full px-4 lg:px-8 py-16 flex flex-col gap-10">
          <div className="max-w-2xl flex flex-col gap-2">
            <h2 className="font-headline text-headline-lg text-on-surface">Built for Every Participant in the Agri Value Chain</h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              Whether you harvest 20 quintals or coordinate 500-tonne wholesale procurement, AgriSmart surfaces actionable margins.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">agriculture</span>
                </span>
                <h3 className="font-headline text-headline-md text-on-surface">For Farmers &amp; FPOs</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Know which mandi pays the highest net profit after transport—not just the highest headline price.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Receive early warnings when local arrivals spike so you can hold, store, or divert loads.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Access insights in English and ಕನ್ನಡ with simple, readable profit breakdowns.</span>
                </li>
              </ul>
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">store</span>
                </span>
                <h3 className="font-headline text-headline-md text-on-surface">For Traders, Wholesalers &amp; Processors</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Source directly from surplus mandis at lower procurement costs before gluts spoil.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Stress-test procurement budgets with the What-If Simulator under weather or fuel shocks.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                  <span className="font-body text-body-md text-on-surface">Plan multi-truck interstate or inter-district transfers with transparent freight ceilings.</span>
                </li>
              </ul>
            </article>
          </div>
        </section>

        {/* Technology & AI */}
        <section id="technology" className="bg-primary text-on-primary py-16">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-primary font-label text-label-md">
                Transparent Forecasting Architecture
              </span>
              <h2 className="font-headline text-headline-lg text-on-primary">
                Rigorous Time-Series ML, Never Mistaken for Observed Data
              </h2>
              <p className="font-body text-body-lg text-primary-container text-pretty">
                AgriSmart benchmarks XGBoost, Prophet, ARIMA, and Moving Average baselines across 90-day rolling windows. Every forecast displays 95% prediction intervals and clearly separates observed APMC records from simulated projections.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2">
                <div className="p-4 rounded bg-secondary/40 border border-on-primary/20">
                  <p className="font-headline text-title-lg text-on-primary tabular-nums">₹94.20</p>
                  <p className="font-body text-body-sm text-primary-container">XGBoost MAE/qtl</p>
                </div>
                <div className="p-4 rounded bg-secondary/40 border border-on-primary/20">
                  <p className="font-headline text-title-lg text-on-primary tabular-nums">95% CI</p>
                  <p className="font-body text-body-sm text-primary-container">Uncertainty Bands</p>
                </div>
                <div className="p-4 rounded bg-secondary/40 border border-on-primary/20">
                  <p className="font-headline text-title-lg text-on-primary tabular-nums">4 Models</p>
                  <p className="font-body text-body-sm text-primary-container">Live Backtesting</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-surface text-on-surface rounded-md p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-headline text-title-md text-on-surface">Model Benchmark Snapshot</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm">Simulated Eval</span>
              </div>
              <div className="divide-y divide-outline-variant">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">XGBoost Ensemble</span>
                  <span className="font-mono text-mono-md text-success tabular-nums">MAE ₹94.20 (-34%)</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface-variant">Prophet Seasonality</span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">MAE ₹112.40 (-22%)</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface-variant">ARIMA (2,1,2)</span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">MAE ₹126.80 (-11%)</span>
                </div>
              </div>
              <Link
                to="/predictions"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change"
              >
                <span>Explore Price Forecaster</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/agrismart-logo.jpg"
                alt="AgriSmart logo"
                className="w-8 h-8 rounded object-cover border border-outline-variant bg-surface shrink-0"
              />
              <span className="font-headline text-title-md text-on-surface">AgriSmart</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant max-w-md">
              AI-powered agricultural market intelligence helping farmers, FPOs, and traders make profitable crop-selling decisions and reduce post-harvest wastage.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-on-surface">Platform</h3>
            <Link to="/dashboard" className="font-body text-body-sm text-on-surface-variant hover:text-primary">Overview Dashboard</Link>
            <Link to="/predictions" className="font-body text-body-sm text-on-surface-variant hover:text-primary">Crop Price Prediction</Link>
            <Link to="/recommendation" className="font-body text-body-sm text-on-surface-variant hover:text-primary">Market Recommendation</Link>
            <Link to="/redistribution" className="font-body text-body-sm text-on-surface-variant hover:text-primary">Redistribution Planner</Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-label text-label-lg text-on-surface">Contact &amp; Regional Hubs</h3>
            <p className="font-body text-body-sm text-on-surface-variant">Bengaluru Yeshwanthpur Agri-Hub</p>
            <p className="font-body text-body-sm text-on-surface-variant">Hubballi Amargol FPO Desk</p>
            <p className="font-mono text-mono-md text-primary">support@agrismart.in</p>
          </div>
        </div>
        <div className="border-t border-outline-variant py-4 px-4 lg:px-8 max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-body-sm text-on-surface-variant">© 2026 AgriSmart Market Intelligence. Sample demonstration data &amp; simulated forecasts.</span>
          <span className="font-label text-label-sm text-on-surface-variant">English &amp; ಕನ್ನಡ Supported</span>
        </div>
      </footer>
    </div>
  );
}
