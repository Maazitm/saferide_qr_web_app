import React, { useEffect, useState } from 'react';
import { History, Lock, QrCode, Shield, Sparkles } from 'lucide-react';
import { QrPlacard } from './components/QrPlacard';
import { hasSupabaseConfig, supabaseClient } from './lib/supabase';
import type { VehicleRecord, VehicleType } from './types/vehicle';

const STORAGE_KEY = 'saferide_recent_vehicles_v1';

export default function App() {
  const [type, setType] = useState<VehicleType>('Cab');
  const [number, setNumber] = useState('');
  const [driver, setDriver] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeVehicle, setActiveVehicle] = useState<VehicleRecord | null>(null);
  const [history, setHistory] = useState<VehicleRecord[]>([]);
  const [idMap, setIdMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VehicleRecord[];
        setHistory(parsed);
        const nextIds: Record<string, string> = {};
        for (const item of parsed) {
          nextIds[item.number] = item.id;
        }
        setIdMap(nextIds);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistHistory = (records: VehicleRecord[]) => {
    setHistory(records);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 8)));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setIsError(false);
    setStatusMessage('Generating verification QR…');

    const normalizedNumber = number.toUpperCase().trim();
    const recordId = idMap[normalizedNumber] ?? crypto.randomUUID();
    setIdMap((prev) => ({ ...prev, [normalizedNumber]: recordId }));

    const row = {
      id: recordId,
      type,
      number: normalizedNumber,
      driver: driver.trim(),
      phone: phone.trim(),
      photo: photo.trim(),
    };

    try {
      let verified = false;

      if (hasSupabaseConfig && supabaseClient) {
        const authRes = await supabaseClient.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authRes.error) throw authRes.error;

        const upsertRes = await supabaseClient.from('vehicles').upsert(row);
        if (upsertRes.error) throw upsertRes.error;
        verified = true;
      }

      const record: VehicleRecord = {
        ...row,
        createdAt: new Date().toISOString(),
        verified,
      };

      setActiveVehicle(record);
      const deduped = [
        record,
        ...history.filter((item) => item.number !== record.number),
      ];
      persistHistory(deduped);

      setStatusMessage(
        verified
          ? 'Saved to Supabase and marked as verified.'
          : 'QR ready (not saved to a database — Not verified).',
      );
    } catch (err) {
      setIsError(true);
      const message = err instanceof Error ? err.message : 'Unexpected error';
      setStatusMessage(`Could not create QR: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="no-print mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800/90 bg-slate-900/70 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpeg"
              alt="SafeRide"
              className="h-12 w-12 rounded-2xl object-cover ring-2 ring-sky-400/50"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">
                  SafeRide QR Studio
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-medium text-sky-300 ring-1 ring-sky-500/30">
                  <Sparkles className="h-3 w-3" />
                  v2
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Vehicle verification placard generator &amp; registry sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/80 px-3.5 py-1.5 text-xs text-slate-300">
            <Shield className="h-3.5 w-3.5 text-sky-400" />
            {hasSupabaseConfig ? 'Supabase Connected' : 'Local QR Mode'}
          </div>
        </header>

        <main className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleSubmit}
            className="no-print space-y-4 rounded-3xl border border-slate-800/90 bg-slate-900/70 p-6 backdrop-blur-xl lg:col-span-6"
          >
            {hasSupabaseConfig && (
              <div className="space-y-3 rounded-2xl border border-sky-500/25 bg-sky-950/25 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                  <Lock className="h-3.5 w-3.5" />
                  Admin Sign-In
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Vehicle Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as VehicleType)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="Cab">Cab</option>
                  <option value="Auto">Auto</option>
                  <option value="Bus">Bus</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Vehicle Number
                </label>
                <input
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="MH 12 AB 1234"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm uppercase text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Driver Name
                </label>
                <input
                  required
                  maxLength={60}
                  value={driver}
                  onChange={(e) => setDriver(e.target.value)}
                  placeholder="Driver name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Driver Mobile
                </label>
                <input
                  type="tel"
                  required
                  pattern="\+?[0-9]{10,13}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Driver Photo URL (optional)
              </label>
              <input
                type="url"
                maxLength={200}
                value={photo}
                onChange={(e) => setPhoto(e.target.value)}
                placeholder="https://example.com/driver.jpg"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              <QrCode className="h-4 w-4" />
              {submitting ? 'Working…' : 'Create QR Placard'}
            </button>

            {statusMessage && (
              <p
                role="alert"
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  isError
                    ? 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                    : 'border-sky-500/30 bg-sky-950/30 text-sky-200'
                }`}
              >
                {statusMessage}
              </p>
            )}

            {history.length > 0 && (
              <div className="border-t border-slate-800 pt-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <History className="h-3.5 w-3.5" />
                  Recent Placards
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setType(item.type);
                        setNumber(item.number);
                        setDriver(item.driver);
                        setPhone(item.phone);
                        setPhoto(item.photo);
                        setActiveVehicle(item);
                      }}
                      className="rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/60"
                    >
                      {item.number}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          <section className="lg:col-span-6">
            <QrPlacard vehicle={activeVehicle} />
          </section>
        </main>
      </div>
    </div>
  );
}
