import { useEffect, useRef } from 'react';
import {
  Plane, ArrowRight, ShieldCheck, CloudRain,
  LogIn, ChevronRight, Compass, Activity
} from 'lucide-react';
import { animate, stagger } from 'animejs';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenAuth: () => void;
}

export default function LandingPage({
  onEnterApp,
  onOpenAuth
}: LandingPageProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      animate('.anime-hero-badge', {
        opacity: [0, 1],
        translateY: [-14, 0],
        duration: 650,
        ease: 'outExpo'
      });

      animate('.anime-hero-title', {
        opacity: [0, 1],
        translateY: [24, 0],
        duration: 750,
        ease: 'outExpo',
        delay: 120
      });

      animate('.anime-hero-desc', {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 750,
        ease: 'outExpo',
        delay: 220
      });

      animate('.anime-hero-btn', {
        opacity: [0, 1],
        scale: [0.96, 1],
        duration: 650,
        ease: 'outExpo',
        delay: 320
      });

      animate('.anime-feature-card', {
        opacity: [0, 1],
        translateY: [22, 0],
        duration: 680,
        ease: 'outExpo',
        delay: stagger(90, { start: 400 })
      });

      animate('.anime-floating-plane', {
        translateY: [-4, 4],
        duration: 3200,
        ease: 'inOutSine',
        alternate: true,
        loop: true
      });

      animate('.anime-route-dash', {
        strokeDashoffset: [24, 0],
        duration: 1800,
        ease: 'linear',
        loop: true
      });
    } catch {
      // ignore fallback
    }
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans overflow-x-hidden selection:bg-white selection:text-black">
      
      {/* Top Navigation Bar */}
      <nav className="w-full border-b border-zinc-800 bg-[#09090b]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={onEnterApp}>
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold shadow-sm shrink-0">
              <Plane size={18} className="transform -rotate-45" />
            </div>
            <div className="flex flex-col text-left justify-center">
              <span className="font-bold text-base tracking-tight text-white leading-tight">
                Flytics
              </span>
              <span className="text-[10px] text-zinc-400 font-medium tracking-wide uppercase leading-tight">
                Flight Disruption Predictor
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
            <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
            <a href="#data-sources" className="hover:text-white transition">Verified Datasets</a>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold transition shadow-sm cursor-pointer"
            >
              <LogIn size={14} />
              <span>Sign In / Enter</span>
            </button>
          </div>

        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative w-full overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center grayscale"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#09090b]/90 to-[#09090b]"></div>

        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-24 flex flex-col items-center text-center">
          
          {/* Top Badge */}
          <div className="anime-hero-badge inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            <span>Calibrated ML • Live Seat Availability • Bayes' Theorem</span>
          </div>

          {/* Headline */}
          <h1 className="anime-hero-title text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-5 max-w-4xl leading-[1.08]">
            Fly Smarter. <br />
            <span className="text-zinc-400">
              Travel with Confidence.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="anime-hero-desc text-sm sm:text-lg text-zinc-400 mb-8 max-w-2xl leading-relaxed">
            Search live MakeMyTrip-aligned flight timetables with real-time cabin seat availability, 
            live Open-Meteo weather telemetry, and calibrated On-Time, Delay, and Cancellation probabilities.
          </p>

          {/* Call-To-Action Buttons */}
          <div className="anime-hero-btn flex flex-wrap items-center justify-center gap-3.5 mb-14">
            <button
              onClick={onEnterApp}
              className="px-6 py-3 bg-white hover:bg-zinc-200 text-black font-semibold rounded-xl text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <span>Explore Flights &amp; Seat Availability</span>
              <ArrowRight size={15} />
            </button>

            <button
              onClick={onOpenAuth}
              className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-semibold rounded-xl text-xs transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <LogIn size={15} />
              <span>Sign In / Register</span>
            </button>

            <a
              href="#how-it-works"
              className="px-4 py-3 text-zinc-400 hover:text-white font-medium text-xs transition flex items-center gap-1"
            >
              <span>How It Works</span>
              <ChevronRight size={14} />
            </a>
          </div>

          {/* Decorative Floating Monochrome Flight Card with Animated Route Line */}
          <div className="anime-floating-plane w-full max-w-2xl p-5 rounded-2xl bg-[#121214] border border-zinc-800 shadow-2xl text-left">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold text-xs">
                  6E
                </div>
                <div>
                  <h4 className="font-semibold text-white text-xs">IndiGo 6E 5093 • 05:30 → 07:35</h4>
                  <p className="text-[11px] text-zinc-400">Chennai (MAA) → Mumbai (BOM) • Airbus A320neo</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-zinc-900 text-white border border-zinc-700">
                  AVL 28 Seats
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white text-black">
                  Low Risk
                </span>
                <span className="text-xs font-bold text-white ml-1">₹8,473</span>
              </div>
            </div>

            {/* Animated SVG Route Telemetry */}
            <div className="py-3 flex items-center justify-between gap-4 border-b border-zinc-800/60">
              <span className="text-xs font-mono font-bold text-white">MAA T1</span>
              <div className="flex-1 flex items-center">
                <svg className="w-full h-5" viewBox="0 0 240 20" fill="none">
                  <line
                    x1="4"
                    y1="10"
                    x2="236"
                    y2="10"
                    stroke="#3f3f46"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                    className="anime-route-dash"
                  />
                  <circle cx="4" cy="10" r="2.5" fill="#ffffff" />
                  <circle cx="236" cy="10" r="2.5" fill="#ffffff" />
                </svg>
              </div>
              <span className="text-xs font-mono font-bold text-white">BOM T2</span>
            </div>

            {/* Monochrome Segmented Probability Bar */}
            <div className="mt-3.5 space-y-1.5">
              <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden flex border border-zinc-800">
                <div style={{ width: '84.2%' }} className="bg-white h-full" title="84.2% On-Time"></div>
                <div style={{ width: '14.5%' }} className="bg-zinc-400 h-full" title="14.5% Delayed"></div>
                <div style={{ width: '1.3%' }} className="bg-zinc-700 h-full" title="1.3% Cancelled"></div>
              </div>
              <div className="flex flex-wrap justify-between text-xs text-zinc-400 pt-1">
                <span>On-Time: <strong className="text-white font-semibold">84.2%</strong> [95% CI: 83.1% – 85.3%]</span>
                <span>Delayed (&gt;15m): <strong className="text-zinc-200 font-semibold">14.5%</strong></span>
                <span>Cancelled: <strong className="text-zinc-400 font-semibold">1.3%</strong></span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Feature Section: How It Works */}
      <section id="how-it-works" className="py-20 px-6 border-b border-zinc-800 relative">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
              End-to-End Pipeline
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-2">
              How Flytics Solves Uncertainty
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Combining MakeMyTrip-aligned schedules, live cabin seat inventory, meteorological data,
              and official DGCA priors to compute true posterior probabilities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            
            <div className="anime-feature-card p-6 rounded-xl bg-[#121214] border border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white flex items-center justify-center mb-4 border border-zinc-800">
                  <Compass size={20} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">1. Timetable & Seat Inventory</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Search scheduled Indian metro corridors with live MakeMyTrip-matching departure times, cabin class seat inventory (`AVL`), interactive seat maps, and direct MakeMyTrip booking links.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-zinc-800/80 text-xs text-zinc-300 font-medium">
                MakeMyTrip-Aligned Timetables
              </div>
            </div>

            <div className="anime-feature-card p-6 rounded-xl bg-[#121214] border border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white flex items-center justify-center mb-4 border border-zinc-800">
                  <CloudRain size={20} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">2. Live Atmospheric Telemetry</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Queries Open-Meteo's weather API using exact airport coordinates for precipitation, wind gusts, and visibility. Supports CAT III winter fog simulations for forward bookings.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-zinc-800/80 text-xs text-zinc-300 font-medium">
                Real-Time Meteorological Input
              </div>
            </div>

            <div className="anime-feature-card p-6 rounded-xl bg-[#121214] border border-zinc-800 text-left flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white flex items-center justify-center mb-4 border border-zinc-800">
                  <Activity size={20} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">3. Calibrated ML & Bayes Updates</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Evaluates flight features with a leakage-free Calibrated Multinomial Logistic Regression model and updates priors using Bayes' Theorem, generating 95% Wilson confidence intervals.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-zinc-800/80 text-xs text-zinc-300 font-medium">
                Statistically Verified Probabilities
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Feature Section: Data Sources */}
      <section id="data-sources" className="py-20 px-6 bg-zinc-950 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          
          <div className="text-left space-y-5">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Integrity First
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white leading-tight">
              Strict Zero-Leakage Data Architecture
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Every probability, baseline prior, and hypothesis test stems from verifiable government aviation records:
            </p>
            
            <ul className="space-y-3.5 text-xs text-zinc-400">
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-white shrink-0 mt-0.5" />
                <span><strong className="text-zinc-200">US Bureau of Transportation Statistics (BTS):</strong> 538,000+ verified commercial flights used for feature training and holdout validation.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-white shrink-0 mt-0.5" />
                <span><strong className="text-zinc-200">Directorate General of Civil Aviation (DGCA) India:</strong> Official published airline OTP reports calibrating priors for IndiGo, Air India, Akasa Air, Air India Express, and SpiceJet.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-white shrink-0 mt-0.5" />
                <span><strong className="text-zinc-200">Open-Meteo High-Resolution APIs:</strong> Live observed meteorological data and forecast telemetry queried dynamically by airport coordinates.</span>
              </li>
            </ul>

            <div className="pt-2">
              <button
                onClick={onEnterApp}
                className="px-5 py-2.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer shadow-sm"
              >
                <span>Launch Flight Search</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Visual Data Metric Box */}
          <div className="grid grid-cols-2 gap-3.5 text-left">
            <div className="p-5 rounded-xl bg-[#121214] border border-zinc-800">
              <span className="text-2xl sm:text-3xl font-bold text-white block mb-0.5">538,837</span>
              <span className="text-xs font-semibold text-zinc-300 block mb-0.5">Verified Operations</span>
              <p className="text-[11px] text-zinc-500">BTS full population training & forward holdout testing</p>
            </div>

            <div className="p-5 rounded-xl bg-[#121214] border border-zinc-800">
              <span className="text-2xl sm:text-3xl font-bold text-white block mb-0.5">76.1%</span>
              <span className="text-xs font-semibold text-zinc-300 block mb-0.5">Calibrated Accuracy</span>
              <p className="text-[11px] text-zinc-500">Platt-scaled with 0.374 Brier reliability score</p>
            </div>

            <div className="p-5 rounded-xl bg-[#121214] border border-zinc-800">
              <span className="text-2xl sm:text-3xl font-bold text-white block mb-0.5">95%</span>
              <span className="text-xs font-semibold text-zinc-300 block mb-0.5">Wilson Confidence</span>
              <p className="text-[11px] text-zinc-500">Asymmetric confidence intervals on all probability outputs</p>
            </div>

            <div className="p-5 rounded-xl bg-[#121214] border border-zinc-800">
              <span className="text-2xl sm:text-3xl font-bold text-white block mb-0.5">5</span>
              <span className="text-xs font-semibold text-zinc-300 block mb-0.5">Hypothesis Tests</span>
              <p className="text-[11px] text-zinc-500">Welch's t-test, Chi-Square, ANOVA, z-test, and Pearson correlation</p>
            </div>
          </div>

        </div>
      </section>

      {/* Global Landing Footer */}
      <footer className="py-8 px-6 border-t border-zinc-800 bg-[#09090b] text-left">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-white text-black flex items-center justify-center font-bold">
              <Plane size={15} className="transform -rotate-45" />
            </div>
            <div>
              <p className="font-semibold text-zinc-300">Flytics Aviation Intelligence Platform</p>
              <p>Predicting flight delays & cancellations with calibrated statistics.</p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <a href="#how-it-works" className="hover:text-white transition font-medium">
              Architecture
            </a>
            <button onClick={onEnterApp} className="hover:text-white transition font-medium cursor-pointer">
              Flight Search
            </button>
            <button onClick={onOpenAuth} className="hover:text-white transition font-medium cursor-pointer">
              Sign In
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
