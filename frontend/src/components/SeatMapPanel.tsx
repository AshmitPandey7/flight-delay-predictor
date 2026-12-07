import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Grid, Check, Users } from 'lucide-react';
import { animate, stagger } from 'animejs';

interface CabinClassItem {
  code: string;
  name: string;
  short_label: string;
  seats_available: number;
  total_seats: number;
  status: string;
  availability_tag: string;
  price_inr: number;
  makemytrip_url: string;
}

interface SeatMapPanelProps {
  flightId: string;
  flightNumber: string;
  aircraft: string;
  passengerCount: number;
  activeCabin: CabinClassItem;
  allCabins: CabinClassItem[];
  onSelectCabin: (code: string) => void;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export default function SeatMapPanel({
  flightId,
  flightNumber,
  aircraft,
  passengerCount,
  activeCabin,
  allCabins,
  onSelectCabin,
}: SeatMapPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const maxSelectable = Math.min(activeCabin.seats_available, 9);

  // Build deterministic horizontal aircraft cabin layout where open count == activeCabin.seats_available
  const { rows, seatGrid } = useMemo(() => {
    const seatsPerRow = activeCabin.code === 'B' ? 4 : 6;
    const letters = activeCabin.code === 'B' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'E', 'F'];
    const totalSeats = Math.max(seatsPerRow, activeCabin.total_seats);
    const numRows = Math.ceil(totalSeats / seatsPerRow);
    const actualSlots = numRows * seatsPerRow;
    const targetAvail = Math.min(actualSlots, Math.max(0, activeCabin.seats_available));

    const indices = Array.from({ length: actualSlots }, (_, i) => i);
    let seed = hashSeed(`${flightId}-${activeCabin.code}-${targetAvail}`);
    for (let i = indices.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }

    const openSet = new Set(indices.slice(0, targetAvail));
    const generatedRows: {
      rowNum: number;
      topSeats: { id: string; available: boolean }[];
      bottomSeats: { id: string; available: boolean }[];
    }[] = [];

    const half = seatsPerRow / 2;
    let flatIdx = 0;
    for (let r = 1; r <= numRows; r++) {
      const topSeats = [];
      const bottomSeats = [];
      for (let s = 0; s < seatsPerRow; s++) {
        const seatLabel = `${r}${letters[s]}`;
        const seatObj = { id: seatLabel, available: openSet.has(flatIdx) };
        flatIdx++;
        if (s < half) {
          bottomSeats.push(seatObj);
        } else {
          topSeats.push(seatObj);
        }
      }
      generatedRows.push({ rowNum: r, topSeats, bottomSeats });
    }

    return { rows: generatedRows, seatGrid: actualSlots };
  }, [flightId, activeCabin.code, activeCabin.seats_available, activeCabin.total_seats]);

  useEffect(() => {
    setSelectedSeats([]);
    if (panelRef.current) {
      try {
        animate(panelRef.current, {
          opacity: [0, 1],
          translateY: [-8, 0],
          duration: 300,
          ease: 'outExpo',
        });
        animate(panelRef.current.querySelectorAll('.anime-seat-box'), {
          scale: [0.7, 1],
          opacity: [0, 1],
          duration: 240,
          delay: stagger(2, { from: 'first' }),
          ease: 'outQuad',
        });
      } catch {
        // fallback cleanly
      }
    }
  }, [activeCabin.code, flightId]);

  const toggleSeat = (seatId: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      }
      if (prev.length >= maxSelectable) {
        return prev;
      }
      return [...prev, seatId];
    });
  };

  const seatTypeTag = (seatId: string) => {
    const letter = seatId.slice(-1);
    if (letter === 'A' || letter === 'F') return 'Window';
    if (letter === 'C' || letter === 'D') return 'Aisle';
    return 'Middle';
  };

  const activeSeatCount = Math.max(passengerCount, selectedSeats.length, 1);
  const estimatedTotalFare = (activeCabin.price_inr || 0) * activeSeatCount;

  // Keep MakeMyTrip URL passenger count synced if user picks multiple seats together
  const bookingHref = useMemo(() => {
    const baseUrl = activeCabin.makemytrip_url || '#';
    if (selectedSeats.length > passengerCount) {
      return baseUrl.replace(/paxType=A-\d+/, `paxType=A-${selectedSeats.length}`);
    }
    return baseUrl;
  }, [activeCabin.makemytrip_url, selectedSeats.length, passengerCount]);

  return (
    <div
      ref={panelRef}
      className="mt-3 p-4 rounded-xl bg-black border border-zinc-800 space-y-3.5 text-left"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-white">
            <Grid size={14} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Choose Your Seats • {flightNumber} ({aircraft})
            </h4>
            <p className="text-[11px] text-zinc-400">
              <strong className="text-white">{activeCabin.seats_available} empty seats</strong> in {activeCabin.name} (out of {seatGrid}) • Click white boxes to pick multiple seats together
            </p>
          </div>
        </div>

        {/* Cabin Switcher Pills */}
        <div className="flex items-center gap-1.5">
          {allCabins.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => onSelectCabin(c.code)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition cursor-pointer ${
                c.code === activeCabin.code
                  ? 'bg-white text-black border-white'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white'
              }`}
            >
              {c.name} ({c.seats_available} left)
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Fuselage Seat Schematic */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 min-w-max">
          {/* Cockpit Nose Indicator */}
          <div className="pr-3 mr-1 border-r border-zinc-800 flex flex-col items-center justify-between text-[9px] text-zinc-500 font-mono uppercase tracking-widest h-full gap-2">
            <span>Front</span>
            <span className="text-zinc-400">◀</span>
            <span className="text-[8px] text-zinc-500">A–F</span>
          </div>

          <div className="flex items-center gap-1.5">
            {rows.map((r) => (
              <div key={r.rowNum} className="flex flex-col items-center gap-1">
                {/* Top bank (D, E, F) */}
                <div className="flex flex-col gap-1">
                  {r.topSeats.map((st) => {
                    const isPicked = selectedSeats.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={!st.available}
                        onClick={() => toggleSeat(st.id)}
                        title={
                          st.available
                            ? `${st.id} • Available (${seatTypeTag(st.id)}) — Click to select`
                            : `${st.id} • Already Taken`
                        }
                        className={`anime-seat-box w-4 h-4 rounded-[3px] text-[8px] font-mono flex items-center justify-center transition ${
                          isPicked
                            ? 'bg-white text-black ring-2 ring-white font-bold scale-110 cursor-pointer'
                            : st.available
                            ? 'bg-zinc-950 border border-white/80 text-white hover:bg-white hover:text-black cursor-pointer'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-700 cursor-not-allowed'
                        }`}
                      >
                        {isPicked ? <Check size={9} strokeWidth={3} /> : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Aisle with Row Number */}
                <span className="text-[8px] font-mono text-zinc-600 select-none py-0.5">
                  {r.rowNum}
                </span>

                {/* Bottom bank (A, B, C) */}
                <div className="flex flex-col gap-1">
                  {r.bottomSeats.map((st) => {
                    const isPicked = selectedSeats.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={!st.available}
                        onClick={() => toggleSeat(st.id)}
                        title={
                          st.available
                            ? `${st.id} • Available (${seatTypeTag(st.id)}) — Click to select`
                            : `${st.id} • Already Taken`
                        }
                        className={`anime-seat-box w-4 h-4 rounded-[3px] text-[8px] font-mono flex items-center justify-center transition ${
                          isPicked
                            ? 'bg-white text-black ring-2 ring-white font-bold scale-110 cursor-pointer'
                            : st.available
                            ? 'bg-zinc-950 border border-white/80 text-white hover:bg-white hover:text-black cursor-pointer'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-700 cursor-not-allowed'
                        }`}
                      >
                        {isPicked ? <Check size={9} strokeWidth={3} /> : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Rear Galley */}
          <div className="pl-3 ml-1 border-l border-zinc-800 flex flex-col items-center justify-center text-[9px] text-zinc-500 font-mono uppercase tracking-widest gap-2">
            <span>Rear</span>
            <span className="text-zinc-400">▶</span>
          </div>
        </div>
      </div>

      {/* Selected Seats Summary & Booking CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px]">
        <div className="flex flex-wrap items-center gap-4 text-zinc-400">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[2px] border border-white/80 bg-zinc-950 inline-block"></span>
            <span>Empty ({activeCabin.seats_available})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[2px] bg-zinc-900 border border-zinc-800 inline-block"></span>
            <span>Taken</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[2px] bg-white inline-block"></span>
            <span>Your Seats ({selectedSeats.length})</span>
          </div>
          <span className="text-zinc-500 flex items-center gap-1">
            <Users size={12} />
            <span>
              {passengerCount > 1
                ? `Group of ${passengerCount}: picked ${selectedSeats.length}/${passengerCount}`
                : `Pick up to ${maxSelectable} seats for group travel`}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedSeats.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedSeats.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSeat(s)}
                  title="Click to remove seat"
                  className="text-white font-mono font-semibold bg-zinc-900 border border-zinc-600 hover:border-white px-2 py-0.5 rounded cursor-pointer"
                >
                  {s} ({seatTypeTag(s)}) ×
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedSeats([])}
                className="text-zinc-400 hover:text-white underline px-1 cursor-pointer"
              >
                Clear
              </button>
            </div>
          ) : (
            <span className="text-zinc-400">Tap white seats above to select 1 or more</span>
          )}

          <a
            href={bookingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 bg-white hover:bg-zinc-200 text-black font-bold rounded-lg flex items-center gap-1.5 transition text-[11px]"
          >
            <span>
              {selectedSeats.length > 0
                ? `Book ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''} (₹${estimatedTotalFare.toLocaleString('en-IN')}) on MakeMyTrip`
                : `Book ${activeCabin.name} on MakeMyTrip`}
            </span>
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </div>
  );
}
