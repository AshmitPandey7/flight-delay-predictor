import { useState, useEffect, useRef } from 'react';
import {
  Search, Sparkles, ShieldCheck,
  AlertTriangle, ExternalLink, Bookmark,
  BookmarkCheck, Filter, Plane, ChevronDown, ChevronUp, Grid, Users
} from 'lucide-react';
import { animate, stagger } from 'animejs';
import FlightSearchWidget from '../components/FlightSearchWidget';
import FlightCompareModal from '../components/FlightCompareModal';
import SeatMapPanel from '../components/SeatMapPanel';

interface FlightSearchProps {
  initialParams?: any;
  user?: any;
  onSaveFlight?: (flight: any) => void;
}

export default function FlightSearch({ initialParams, onSaveFlight }: FlightSearchProps) {
  const [searchParams, setSearchParams] = useState<any>(initialParams || {
    origin: 'MAA',
    destination: 'BOM',
    departure_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    trip_type: 'one-way',
    cabin_class: 'Economy',
    passengers: { adults: 1, children: 0, infants: 0 },
    special_fare: 'regular'
  });

  const [isModifyingSearch, setIsModifyingSearch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchResponse, setSearchResponse] = useState<any>(null);

  // Filters & Sorting
  const [sortBy, setSortBy] = useState<'smart' | 'price' | 'duration' | 'risk' | 'departure'>('smart');
  const [selectedStops, setSelectedStops] = useState<number[]>([]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [selectedRiskLevels, setSelectedRiskLevels] = useState<string[]>([]);
  const [onlyAvailableSeats, setOnlyAvailableSeats] = useState(false);
  const maxPrice = 45000;

  // Comparison Dock
  const [comparedFlightIds, setComparedFlightIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Per-flight toggles: Statistical Details, Seat Map Drawer, Active Selected Cabin Class
  const [expandedMathIds, setExpandedMathIds] = useState<Record<string, boolean>>({});
  const [expandedSeatMapIds, setExpandedSeatMapIds] = useState<Record<string, boolean>>({});
  const [selectedCabinByFlight, setSelectedCabinByFlight] = useState<Record<string, string>>({});

  // Saved flights state
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const executeSearch = async (params: any) => {
    setLoading(true);
    setError('');
    setExpandedSeatMapIds({});
    setSelectedCabinByFlight({});
    try {
      const res = await fetch('/api/flights/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResponse(data);
        setIsModifyingSearch(false);
        fetch('/api/user/save-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            origin: params.origin,
            origin_city: data.origin?.city || params.origin,
            destination: params.destination,
            destination_city: data.destination?.city || params.destination,
            date: params.departure_date
          })
        }).catch(() => {});
      } else {
        setError(data.detail || 'Failed to search flights');
      }
    } catch (err: any) {
      setError(err.message || 'Network error fetching flights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeSearch(searchParams);
  }, []);

  // Sync when initialParams changes externally
  useEffect(() => {
    if (initialParams) {
      setSearchParams(initialParams);
      executeSearch(initialParams);
    }
  }, [initialParams]);

  // Animate KPI cards & Flight Cards with Anime.js when results load
  useEffect(() => {
    if (!loading && searchResponse?.flights?.length > 0) {
      try {
        animate('.anime-kpi-card', {
          opacity: [0, 1],
          translateY: [14, 0],
          duration: 450,
          delay: stagger(55),
          ease: 'outExpo'
        });
        animate('.anime-flight-card', {
          opacity: [0, 1],
          translateY: [18, 0],
          duration: 520,
          delay: stagger(45, { start: 100 }),
          ease: 'outExpo'
        });
      } catch {
        // fallback cleanly
      }
    }
  }, [loading, searchResponse, sortBy]);

  const handleWidgetSearch = (newParams: any) => {
    setSearchParams(newParams);
    executeSearch(newParams);
  };

  const toggleCompare = (flightId: string) => {
    if (comparedFlightIds.includes(flightId)) {
      setComparedFlightIds(comparedFlightIds.filter(id => id !== flightId));
    } else {
      if (comparedFlightIds.length >= 4) {
        alert("You can compare up to 4 flights simultaneously.");
        return;
      }
      setComparedFlightIds([...comparedFlightIds, flightId]);
    }
  };

  const toggleMath = (flightId: string) => {
    setExpandedMathIds(prev => ({ ...prev, [flightId]: !prev[flightId] }));
  };

  const toggleSeatMap = (flightId: string) => {
    setExpandedSeatMapIds(prev => ({ ...prev, [flightId]: !prev[flightId] }));
  };

  const handleSaveToggle = (flight: any) => {
    const isSaved = !!savedIds[flight.id];
    setSavedIds(prev => ({ ...prev, [flight.id]: !isSaved }));
    if (!isSaved) {
      fetch('/api/user/save-flight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flight_id: flight.id, flight_data: flight })
      }).catch(() => {});
      if (onSaveFlight) onSaveFlight(flight);
    }
  };

  const defaultCabinCode =
    searchParams.cabin_class === 'Premium Economy' ? 'PE' :
    searchParams.cabin_class === 'Business' ? 'B' : 'E';

  // Filter & Sort Logic
  const rawFlights = searchResponse?.flights || [];

  const filteredFlights = rawFlights.filter((fl: any) => {
    if (selectedStops.length > 0 && !selectedStops.includes(fl.stops)) return false;
    if (selectedAirlines.length > 0 && !selectedAirlines.includes(fl.airline?.code)) return false;
    if (selectedRiskLevels.length > 0 && !selectedRiskLevels.includes(fl.prediction?.risk_level)) return false;
    if (onlyAvailableSeats && (fl.seats_left || 0) < 5) return false;
    if (fl.price_inr > maxPrice) return false;
    return true;
  });

  const sortedFlights = [...filteredFlights].sort((a: any, b: any) => {
    if (sortBy === 'smart') return (b.recommendation_score || 0) - (a.recommendation_score || 0);
    if (sortBy === 'price') return a.price_inr - b.price_inr;
    if (sortBy === 'duration') return a.duration_minutes - b.duration_minutes;
    if (sortBy === 'risk') return a.prediction.probabilities_raw.delayed - b.prediction.probabilities_raw.delayed;
    if (sortBy === 'departure') return a.dep_time.localeCompare(b.dep_time);
    return 0;
  });

  const comparedFlights = rawFlights.filter((f: any) => comparedFlightIds.includes(f.id));
  const totalOpenSeatsFiltered = sortedFlights.reduce((acc: number, f: any) => acc + (f.seats_left || 0), 0);

  return (
    <div className="w-full min-h-screen bg-[#09090b] text-zinc-100 text-left pb-28">
      
      {/* Top Search Bar & Summary Strip */}
      <div className="border-b border-zinc-800 bg-[#09090b]/95 backdrop-blur-md sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg text-black shrink-0">
                <Plane size={18} className="transform -rotate-45" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold text-white">
                    {searchResponse?.origin?.city || searchParams.origin} ({searchParams.origin})
                  </h1>
                  <span className="text-zinc-500 font-semibold">→</span>
                  <h1 className="text-base font-bold text-white">
                    {searchResponse?.destination?.city || searchParams.destination} ({searchParams.destination})
                  </h1>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-200 border border-zinc-700 font-medium">
                    {searchParams.cabin_class}
                  </span>
                  {searchResponse?.metadata?.schedule_source && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-950 text-zinc-400 border border-zinc-800 font-mono">
                      {searchResponse.metadata.schedule_source}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Departure: <strong className="text-zinc-200">{searchParams.departure_date}</strong>
                  {searchParams.trip_type === 'round-trip' && searchParams.return_date && (
                    <> • Return: <strong className="text-zinc-200">{searchParams.return_date}</strong></>
                  )}
                  {' '}• {searchParams.passengers?.adults || 1} Adult(s) • <strong className="text-white">{sortedFlights.length} Flights Found</strong> ({totalOpenSeatsFiltered} seats open)
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsModifyingSearch(!isModifyingSearch)}
              className="px-4 py-2 bg-zinc-900 hover:bg-white hover:text-black text-white text-xs font-semibold rounded-lg border border-zinc-700 transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Search size={13} />
              <span>{isModifyingSearch ? 'Close Search Bar' : 'Modify Search'}</span>
            </button>
          </div>

          {/* Expandable Search Widget */}
          {isModifyingSearch && (
            <div className="mt-4 pt-4 border-t border-zinc-800">
              <FlightSearchWidget
                defaultOrigin={searchParams.origin}
                defaultDestination={searchParams.destination}
                defaultCabinClass={searchParams.cabin_class}
                onSearch={handleWidgetSearch}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div ref={resultsRef} className="max-w-7xl mx-auto px-6 py-6">
        
        {/* 4 Monochrome KPI Summary Cards */}
        {searchResponse && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
            <div className="anime-kpi-card p-4 rounded-xl bg-[#121214] border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-400 block">Flights Available</span>
                <span className="text-xl font-bold text-white">
                  {sortedFlights.length} Flights
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-white text-black font-bold uppercase tracking-wider">
                Live Roster
              </span>
            </div>

            <div className="anime-kpi-card p-4 rounded-xl bg-[#121214] border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-400 block">Open Seats on Route</span>
                <span className="text-xl font-bold text-white">
                  {totalOpenSeatsFiltered} Seats Left
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-200 border border-zinc-700 font-semibold flex items-center gap-1">
                <Users size={11} />
                <span>Group Booking OK</span>
              </span>
            </div>

            <div className="anime-kpi-card p-4 rounded-xl bg-[#121214] border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-400 block">Lowest Fare</span>
                <span className="text-xl font-bold text-white">
                  ₹{searchResponse.metadata?.cheapest_price?.toLocaleString('en-IN')}
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-700 font-semibold">
                {Math.floor(searchResponse.metadata?.fastest_duration_minutes / 60)}h {searchResponse.metadata?.fastest_duration_minutes % 60}m Fast
              </span>
            </div>

            <div className="anime-kpi-card p-4 rounded-xl bg-[#121214] border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-400 block">Lowest Delay Risk</span>
                <span className="text-xl font-bold text-white">
                  {searchResponse.metadata?.lowest_delay_risk_pct}% Risk
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-700 font-semibold flex items-center gap-1">
                <ShieldCheck size={11} />
                <span>Calibrated ML</span>
              </span>
            </div>
          </div>
        )}

        {/* Loading & Error States */}
        {loading && (
          <div className="py-20 text-center space-y-3">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
            <p className="text-zinc-400 text-xs">Loading timetables, seat inventory &amp; calibrated delay probabilities...</p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-zinc-900 border border-white/40 text-white my-6">
            <div className="flex items-center gap-2 font-bold text-xs mb-1">
              <AlertTriangle size={16} />
              <span>Flight Search Error</span>
            </div>
            <p className="text-xs text-zinc-300">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* LEFT FILTERS SIDEBAR */}
            <div className="lg:col-span-1 space-y-4">
              <div className="p-4 rounded-xl bg-[#121214] border border-zinc-800 space-y-5 sticky top-36">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white uppercase tracking-wider">
                    <Filter size={14} className="text-zinc-400" />
                    <span>Filter Flights</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedStops([]);
                      setSelectedAirlines([]);
                      setSelectedRiskLevels([]);
                      setOnlyAvailableSeats(false);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-white hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                {/* Seat Availability Filter */}
                <div>
                  <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                    Seat Availability
                  </h4>
                  <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyAvailableSeats}
                      onChange={(e) => setOnlyAvailableSeats(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-950 text-white focus:ring-0 accent-white"
                    />
                    <span>5+ Seats Available Only</span>
                  </label>
                </div>

                {/* Stops Filter */}
                <div>
                  <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                    Stops
                  </h4>
                  <div className="space-y-1.5">
                    {[
                      { id: 0, label: 'Non-Stop Only' },
                      { id: 1, label: '1 Stop Connecting' }
                    ].map((st) => (
                      <label key={st.id} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedStops.includes(st.id)}
                          onChange={() => {
                            if (selectedStops.includes(st.id)) {
                              setSelectedStops(selectedStops.filter(s => s !== st.id));
                            } else {
                              setSelectedStops([...selectedStops, st.id]);
                            }
                          }}
                          className="rounded border-zinc-700 bg-zinc-950 text-white focus:ring-0 accent-white"
                        />
                        <span>{st.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Delay Risk Level Filter */}
                <div>
                  <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                    Disruption Risk Level
                  </h4>
                  <div className="space-y-1.5">
                    {[
                      { id: 'Low', label: 'Low Risk (<25% delay)' },
                      { id: 'Moderate', label: 'Moderate Risk (25-45%)' },
                      { id: 'High', label: 'High Risk (>45%)' }
                    ].map((risk) => (
                      <label key={risk.id} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedRiskLevels.includes(risk.id)}
                          onChange={() => {
                            if (selectedRiskLevels.includes(risk.id)) {
                              setSelectedRiskLevels(selectedRiskLevels.filter(r => r !== risk.id));
                            } else {
                              setSelectedRiskLevels([...selectedRiskLevels, risk.id]);
                            }
                          }}
                          className="rounded border-zinc-700 bg-zinc-950 text-white focus:ring-0 accent-white"
                        />
                        <span>{risk.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Airlines Filter */}
                <div>
                  <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                    Airlines
                  </h4>
                  <div className="space-y-1.5">
                    {[
                      { code: '6E', name: 'IndiGo' },
                      { code: 'AI', name: 'Air India' },
                      { code: 'QP', name: 'Akasa Air' },
                      { code: 'IX', name: 'Air India Express' },
                      { code: 'SG', name: 'SpiceJet' }
                    ].map((air) => (
                      <label key={air.code} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedAirlines.includes(air.code)}
                          onChange={() => {
                            if (selectedAirlines.includes(air.code)) {
                              setSelectedAirlines(selectedAirlines.filter(c => c !== air.code));
                            } else {
                              setSelectedAirlines([...selectedAirlines, air.code]);
                            }
                          }}
                          className="rounded border-zinc-700 bg-zinc-950 text-white focus:ring-0 accent-white"
                        />
                        <span>{air.name} ({air.code})</span>
                      </label>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* RIGHT FLIGHT RESULTS & SORTING */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* SORTING TAB BAR */}
              <div className="flex flex-wrap items-center gap-1.5 bg-[#121214] border border-zinc-800 p-1.5 rounded-xl text-xs">
                {[
                  { id: 'smart', label: 'Smart Choice' },
                  { id: 'price', label: 'Cheapest First' },
                  { id: 'duration', label: 'Fastest First' },
                  { id: 'risk', label: 'Lowest Delay Risk' },
                  { id: 'departure', label: 'Earliest Departure' }
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSortBy(s.id as any)}
                    className={`flex-1 min-w-[115px] py-1.5 px-3 rounded-lg transition text-center font-medium cursor-pointer ${
                      sortBy === s.id
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>

              {/* Flight Cards List */}
              {sortedFlights.length > 0 ? (
                sortedFlights.map((fl: any) => {
                  const isMathExpanded = !!expandedMathIds[fl.id];
                  const isSeatMapExpanded = !!expandedSeatMapIds[fl.id];
                  const isSaved = !!savedIds[fl.id];
                  const isCompared = comparedFlightIds.includes(fl.id);

                  const cabins: any[] = fl.cabin_inventory || [];
                  const activeCabinCode = selectedCabinByFlight[fl.id] || defaultCabinCode;
                  const activeCabin = cabins.find(c => c.code === activeCabinCode) || cabins[0] || {
                    code: 'E',
                    name: fl.cabin_class,
                    short_label: 'EC',
                    seats_available: fl.seats_left,
                    total_seats: fl.total_capacity || 180,
                    status: `AVL ${fl.seats_left}`,
                    availability_tag: fl.seats_left <= 5 ? 'Few Left' : 'Available',
                    price_inr: fl.price_inr,
                    makemytrip_url: fl.booking_links?.makemytrip
                  };

                  return (
                    <div
                      key={fl.id}
                      className={`anime-flight-card p-5 rounded-xl bg-[#121214] border transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-600 relative overflow-hidden ${
                        fl.is_smart_recommended
                          ? 'border-white/70 shadow-lg ring-1 ring-white/30'
                          : 'border-zinc-800'
                      }`}
                    >
                      {/* Smart Recommendation Banner */}
                      {fl.is_smart_recommended && (
                        <div className="mb-4 -mx-5 -mt-5 px-5 py-2 bg-white text-black flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                            <Sparkles size={13} />
                            <span>Recommended Optimal Flight</span>
                          </div>
                          <p className="text-[11px] font-medium">
                            {fl.recommendation_reason}
                          </p>
                        </div>
                      )}

                      {/* Flight Main Header & Schedule Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                        
                        {/* Airline & Flight Info (3 Cols) */}
                        <div className="md:col-span-3 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center font-bold text-xs shrink-0">
                            {fl.airline?.code}
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-sm">{fl.airline?.name}</h3>
                            <p className="text-xs text-zinc-400">
                              {fl.flight_number} • {fl.aircraft}
                            </p>
                            <span className="inline-block mt-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                              Capacity: {fl.total_capacity || 180} seats
                            </span>
                          </div>
                        </div>

                        {/* Timing & Route (5 Cols) */}
                        <div className="md:col-span-5 flex items-center justify-between px-2">
                          <div className="text-left">
                            <span className="text-xl font-bold text-white font-mono">{fl.dep_time}</span>
                            <span className="text-xs font-medium text-zinc-300 block">{fl.origin?.city}</span>
                            <span className="text-[11px] text-zinc-500">{fl.origin?.iata} • {fl.origin?.terminal}</span>
                          </div>

                          <div className="flex flex-col items-center px-3 flex-1">
                            <span className="text-xs text-zinc-300 font-medium mb-1">{fl.duration}</span>
                            <div className="w-full max-w-[110px] h-[1px] bg-zinc-700 relative flex items-center justify-center">
                              <span className="bg-[#121214] px-1.5 flex items-center justify-center">
                                <Plane size={12} className="text-white transform rotate-90" />
                              </span>
                            </div>
                            <span className="text-[10px] text-zinc-500 mt-1 text-center">{fl.stop_details}</span>
                          </div>

                          <div className="text-right">
                            <div className="flex items-baseline justify-end gap-1">
                              <span className="text-xl font-bold text-white font-mono">{fl.arr_time}</span>
                              {fl.arr_next_day && (
                                <span className="text-[10px] font-bold text-zinc-400">+1d</span>
                              )}
                            </div>
                            <span className="text-xs font-medium text-zinc-300 block">{fl.destination?.city}</span>
                            <span className="text-[11px] text-zinc-500">{fl.destination?.iata} • {fl.destination?.terminal}</span>
                          </div>
                        </div>

                        {/* Price, Available Seats & Primary CTA (4 Cols) */}
                        <div className="md:col-span-4 flex flex-col items-end justify-center border-t md:border-t-0 md:border-l border-zinc-800/80 pt-4 md:pt-0 md:pl-5">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                              activeCabin.seats_available <= 5
                                ? 'bg-white text-black border-white'
                                : 'bg-zinc-950 text-white border-zinc-700'
                            }`}>
                              {activeCabin.seats_available} seats left • {activeCabin.availability_tag}
                            </span>
                          </div>

                          <div className="text-right">
                            <div className="text-2xl font-bold text-white font-mono">
                              ₹{activeCabin.price_inr?.toLocaleString('en-IN')}
                            </div>
                            <span className="text-[11px] text-zinc-400">
                              {activeCabin.name} • Per Adult
                            </span>
                          </div>

                          <div className="flex items-center gap-2 mt-3 w-full justify-end">
                            <button
                              onClick={() => handleSaveToggle(fl)}
                              className={`p-2 rounded-lg border transition cursor-pointer ${
                                isSaved
                                  ? 'bg-white border-white text-black'
                                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600'
                              }`}
                              title={isSaved ? 'Saved to wishlist' : 'Save flight'}
                            >
                              {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                            </button>

                            <a
                              href={activeCabin.makemytrip_url || fl.booking_links?.makemytrip}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                              title="Open this exact route, date & cabin class on MakeMyTrip"
                            >
                              <span>Book on MakeMyTrip</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </div>

                      </div>

                      {/* CABIN CLASS & LIVE SEAT AVAILABILITY STRIP */}
                      {cabins.length > 0 && (
                        <div className="mt-4 pt-3.5 border-t border-zinc-800/80">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                              Choose Cabin Class &amp; Pick Multiple Seats
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleSeatMap(fl.id)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                                isSeatMapExpanded
                                  ? 'bg-white text-black border-white'
                                  : 'bg-zinc-950 text-zinc-200 border-zinc-700 hover:border-white'
                              }`}
                            >
                              <Grid size={12} />
                              <span>{isSeatMapExpanded ? 'Hide Seat Map' : `Pick Seats (${activeCabin.seats_available} left)`}</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {cabins.map((cb: any) => {
                              const isSelected = cb.code === activeCabin.code;
                              return (
                                <button
                                  key={cb.code}
                                  type="button"
                                  onClick={() => setSelectedCabinByFlight(prev => ({ ...prev, [fl.id]: cb.code }))}
                                  className={`p-2.5 rounded-lg border text-left transition flex items-center justify-between cursor-pointer ${
                                    isSelected
                                      ? 'bg-white text-black border-white shadow-sm'
                                      : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-zinc-600'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                                        isSelected ? 'bg-black text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                                      }`}>
                                        {cb.short_label}
                                      </span>
                                      <span className="text-xs font-semibold">{cb.name}</span>
                                    </div>
                                    <div className={`text-[11px] font-mono font-bold mt-1 ${
                                      isSelected ? 'text-black' : 'text-white'
                                    }`}>
                                      {cb.seats_available} seats left <span className={`font-normal text-[10px] ${isSelected ? 'text-zinc-700' : 'text-zinc-400'}`}>of {cb.total_seats}</span>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    <span className="text-xs font-bold font-mono block">
                                      ₹{cb.price_inr?.toLocaleString('en-IN')}
                                    </span>
                                    <span className={`text-[10px] font-medium ${
                                      isSelected ? 'text-zinc-700' : 'text-zinc-400'
                                    }`}>
                                      {cb.availability_tag}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Expandable Live Interactive Aircraft Seat Map */}
                          {isSeatMapExpanded && (
                            <SeatMapPanel
                              flightId={fl.id}
                              flightNumber={fl.flight_number}
                              aircraft={fl.aircraft}
                              passengerCount={(searchParams.passengers?.adults || 1) + (searchParams.passengers?.children || 0)}
                              activeCabin={activeCabin}
                              allCabins={cabins}
                              onSelectCabin={(code) =>
                                setSelectedCabinByFlight(prev => ({ ...prev, [fl.id]: code }))
                              }
                            />
                          )}
                        </div>
                      )}

                      {/* INTEGRATED DELAY PROBABILITY ENGINE FOOTER */}
                      <div className="mt-4 pt-3.5 border-t border-zinc-800 bg-zinc-950 -mx-5 -mb-5 p-4 rounded-b-xl">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-zinc-300">
                              Disruption Probability:
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              fl.prediction?.risk_level === 'High'
                                ? 'bg-white text-black border-white font-bold'
                                : fl.prediction?.risk_level === 'Moderate'
                                ? 'bg-zinc-800 text-zinc-200 border-zinc-600'
                                : 'bg-zinc-900 text-zinc-300 border-zinc-700'
                            }`}>
                              {fl.prediction?.risk_level} Risk
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-xs">
                            <a
                              href={fl.booking_links?.airline_direct}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-zinc-400 hover:text-white font-medium flex items-center gap-1 transition"
                            >
                              <span>{fl.airline?.name} Direct</span>
                              <ExternalLink size={11} />
                            </a>

                            <label className="flex items-center gap-2 cursor-pointer text-zinc-300 hover:text-white transition">
                              <input
                                type="checkbox"
                                checked={isCompared}
                                onChange={() => toggleCompare(fl.id)}
                                className="rounded border-zinc-700 bg-zinc-900 text-white focus:ring-0 accent-white"
                              />
                              <span className="font-medium">Compare</span>
                            </label>

                            <button
                              onClick={() => toggleMath(fl.id)}
                              className="text-zinc-400 hover:text-white font-medium flex items-center gap-1 cursor-pointer"
                            >
                              <span>Statistical Details</span>
                              {isMathExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                            </button>
                          </div>
                        </div>

                        {/* Monochrome Segmented 3-Way Probability Bar */}
                        <div className="mt-2.5 space-y-1">
                          <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden flex border border-zinc-800">
                            <div
                              style={{ width: `${fl.prediction?.probabilities?.ontime}%` }}
                              className="bg-white h-full transition-all duration-300"
                              title={`On-Time: ${fl.prediction?.probabilities?.ontime}%`}
                            ></div>
                            <div
                              style={{ width: `${fl.prediction?.probabilities?.delayed}%` }}
                              className="bg-zinc-400 h-full transition-all duration-300"
                              title={`Delayed (>15m): ${fl.prediction?.probabilities?.delayed}%`}
                            ></div>
                            <div
                              style={{ width: `${fl.prediction?.probabilities?.cancelled}%` }}
                              className="bg-zinc-700 h-full transition-all duration-300"
                              title={`Cancelled: ${fl.prediction?.probabilities?.cancelled}%`}
                            ></div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between text-xs pt-1 text-zinc-400">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-white"></span>
                              <span>On-Time: <strong className="text-white font-semibold">{fl.prediction?.probabilities?.ontime}%</strong></span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-zinc-400"></span>
                              <span>Delayed (&gt;15m): <strong className="text-zinc-200 font-semibold">{fl.prediction?.probabilities?.delayed}%</strong></span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-zinc-700 border border-zinc-600"></span>
                              <span>Cancelled: <strong className="text-zinc-400 font-semibold">{fl.prediction?.probabilities?.cancelled}%</strong></span>
                            </div>
                            <div className="text-zinc-400">
                              Expected Delay: <strong className="text-white font-semibold">+{fl.prediction?.expected_delay_minutes}m</strong>
                            </div>
                          </div>
                        </div>

                        {/* Primary Risk Driver */}
                        <div className="mt-2 text-xs text-zinc-400 flex items-center gap-2">
                          <span className="font-medium text-zinc-300">Main Reason:</span>
                          <span className="text-zinc-300">{fl.prediction?.major_risk_factor}</span>
                        </div>

                        {/* Expandable Mathematical Breakdown */}
                        {isMathExpanded && (
                          <div className="mt-3 pt-3 border-t border-zinc-800 text-xs space-y-2 bg-[#121214] p-3 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-white">Bayes' Theorem &amp; Inference Breakdown</span>
                              <span className="text-[10px] text-zinc-400">Calibrated Logistic Regression &amp; DGCA Priors</span>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <div className="p-2 rounded bg-zinc-950 border border-zinc-800">
                                <span className="text-[10px] text-zinc-500 block">On-Time 95% Wilson CI</span>
                                <span className="font-semibold text-white font-mono">
                                  {fl.prediction?.confidence_intervals?.ontime ? `[${(fl.prediction.confidence_intervals.ontime[0] * 100).toFixed(1)}%, ${(fl.prediction.confidence_intervals.ontime[1] * 100).toFixed(1)}%]` : 'N/A'}
                                </span>
                              </div>
                              <div className="p-2 rounded bg-zinc-950 border border-zinc-800">
                                <span className="text-[10px] text-zinc-500 block">Delay 95% Wilson CI</span>
                                <span className="font-semibold text-zinc-200 font-mono">
                                  {fl.prediction?.confidence_intervals?.delayed ? `[${(fl.prediction.confidence_intervals.delayed[0] * 100).toFixed(1)}%, ${(fl.prediction.confidence_intervals.delayed[1] * 100).toFixed(1)}%]` : 'N/A'}
                                </span>
                              </div>
                              <div className="p-2 rounded bg-zinc-950 border border-zinc-800">
                                <span className="text-[10px] text-zinc-500 block">Live Origin Weather</span>
                                <span className="font-semibold text-zinc-200">
                                  {fl.prediction?.weather_summary?.temp_c}°C, Wind {fl.prediction?.weather_summary?.wind_kmh} km/h
                                </span>
                              </div>
                            </div>

                            <p className="text-[11px] text-zinc-400">
                              {fl.prediction?.confidence_badge}
                            </p>
                          </div>
                        )}

                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="p-10 text-center bg-[#121214] border border-zinc-800 rounded-xl space-y-2">
                  <Plane size={32} className="mx-auto text-zinc-600 transform -rotate-45" />
                  <h3 className="text-sm font-semibold text-white">No Flights Match Your Filters</h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Try adjusting the seat availability, stop count, airlines, or disruption risk thresholds in the filter sidebar.
                  </p>
                </div>
              )}

            </div>

          </div>
        )}

      </div>

      {/* FLOATING COMPARISON DOCK */}
      {comparedFlightIds.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-900/95 border-t border-zinc-800 p-3.5 backdrop-blur-md shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-xs text-white">
                Comparing {comparedFlightIds.length} Flight{comparedFlightIds.length > 1 ? 's' : ''}
              </span>
              <div className="flex items-center gap-1.5">
                {comparedFlights.map((f: any) => (
                  <span key={f.id} className="text-xs px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1">
                    <strong>{f.flight_number}</strong>
                    <button
                      onClick={() => toggleCompare(f.id)}
                      className="text-zinc-400 hover:text-white cursor-pointer ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setComparedFlightIds([])}
                className="text-xs text-zinc-400 hover:text-white font-medium px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="px-4 py-1.5 bg-white hover:bg-zinc-200 text-black text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer"
              >
                View Comparison
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      <FlightCompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        flights={comparedFlights}
        onRemoveFlight={(id) => setComparedFlightIds(comparedFlightIds.filter(x => x !== id))}
      />

    </div>
  );
}
