import React, { useEffect, useState } from 'react';
import {
  Github,
  History,
  Instagram,
  LogOut,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

import { QrPlacard } from './components/QrPlacard';
import type { VehicleRecord, VehicleType } from './types/vehicle';

const BASE_URL = import.meta.env.BASE_URL;

const STORAGE_KEY = 'saferide_placards_editorial_v1';
const AUTH_KEY = 'saferide_auth_session_v1';

const ALLOWED_EMAIL = 'sampada@gmail.com';
const ALLOWED_PASS = 'Admin@123';

const LOGO_URL = `${BASE_URL}logo.png`;

type PageTab = 'studio' | 'about' | 'team';

const TEAM_MEMBERS = [
  {
    name: 'ABC',
    role: 'Team Leader',
    photo: `${BASE_URL}team/team1.png`,
    bio: 'Leads planning, coordinates tasks, and keeps the SafeRide QR Studio release on track.',
    github: '#',
    instagram: '#',
  },
  {
    name: 'XYZ',
    role: 'Team Member',
    photo: `${BASE_URL}team/team2.png`,
    bio: 'Contributes to frontend UI, QR placard layout, and testing across devices.',
    github: '#',
  },
  {
    name: 'PQR',
    role: 'Team Member',
    photo: `${BASE_URL}team/team3.png`,
    bio: 'Supports documentation, print verification, and feature refinements.',
    github: '#',
  },
];

function createRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [email, setEmail] = useState(ALLOWED_EMAIL);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<PageTab>('studio');
  const [type, setType] = useState<VehicleType>('Cab');
  const [number, setNumber] = useState('');
  const [driver, setDriver] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState('');
  const [status, setStatus] = useState('');

  const [activeVehicle, setActiveVehicle] = useState<VehicleRecord | null>(null);
  const [history, setHistory] = useState<VehicleRecord[]>([]);
  const [idMap, setIdMap] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as VehicleRecord[];
      setHistory(parsed);

      const map: Record<string, string> = {};
      for (const item of parsed) {
        map[item.number] = item.id;
      }
      setIdMap(map);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      email.trim().toLowerCase() !== ALLOWED_EMAIL ||
      password !== ALLOWED_PASS
    ) {
      setAuthError('Invalid email or password.');
      return;
    }

    setAuthError('');
    setAuthed(true);

    try {
      sessionStorage.setItem(AUTH_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    setAuthed(false);
    setPassword('');
    setTab('studio');

    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateQr = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanNumber = number.toUpperCase().trim();
    if (!cleanNumber) return;

    const id = idMap[cleanNumber] ?? createRecordId();

    setIdMap((prev) => ({
      ...prev,
      [cleanNumber]: id,
    }));

    const record: VehicleRecord = {
      id,
      type,
      number: cleanNumber,
      driver: driver.trim() || 'Driver',
      phone: phone.trim(),
      photo: photo.trim(),
      createdAt: new Date().toISOString(),
      verified: false,
    };

    setActiveVehicle(record);

    const updated = [
      record,
      ...history.filter((x) => x.number !== record.number),
    ].slice(0, 8);

    setHistory(updated);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }

    setStatus('QR placard generated locally.');
  };

  const handleCardTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;

    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;

    e.currentTarget.style.transform = `translateY(-4px) rotateX(${(-dy * 8).toFixed(2)}deg) rotateY(${(dx * 8).toFixed(2)}deg)`;
  };

  const resetCardTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f4ee] px-4 text-[#123524]">
        <form
          onSubmit={handleLogin}
          className="animate-rise w-full max-w-md border border-[#d8d3c5] bg-white p-8"
        >
          <div className="mb-6 flex items-center gap-3 border-b border-[#d8d3c5] pb-4">
            <img
              src={LOGO_URL}
              alt="SafeRide"
              className="h-10 w-10 rounded border border-[#d8d3c5] object-cover"
            />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4b5563]">
                SafeRide · Operator Sign In
              </p>
              <h1 className="font-editorial text-2xl font-bold text-[#123524]">
                Welcome back
              </h1>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#123524] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1b4d35]"
            >
              Sign in to Studio
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#123524]">
      <header className="no-print sticky top-0 z-20 border-b border-[#d8d3c5] bg-[#f6f4ee]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('studio')}
            className="flex items-center gap-3 text-left"
          >
            <img
              src={LOGO_URL}
              alt="SafeRide"
              className="h-9 w-9 rounded border border-[#d8d3c5] object-cover"
            />
            <span className="font-editorial text-xl font-bold text-[#123524]">
              SafeRide QR
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-2 text-sm sm:gap-5">
            {(['studio', 'about', 'team'] as PageTab[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`capitalize transition ${
                  tab === item
                    ? 'border-b-2 border-[#123524] pb-0.5 font-semibold text-[#123524]'
                    : 'text-[#4b5563] hover:text-[#123524]'
                }`}
              >
                {item === 'studio' ? 'QR Studio' : item === 'about' ? 'About' : 'Team'}
              </button>
            ))}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#123524] bg-white px-3 py-1.5 text-xs font-semibold text-[#123524] transition hover:bg-[#123524] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {tab === 'studio' && (
          <section className="animate-rise">
            <div className="mb-8 border-b border-[#d8d3c5] pb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4b5563]">
                Passenger Safety · Vehicle Placard Generator
              </p>
              <h1 className="font-editorial mt-2 text-4xl font-bold tracking-tight text-[#123524] sm:text-5xl">
                A clearer way to verify <span className="italic">every ride.</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#4b5563]">
                Create high-contrast QR placards for cabs, autos, and buses with
                instant PNG export and print layout.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <form
                onSubmit={handleCreateQr}
                className="no-print space-y-4 border border-[#d8d3c5] bg-white p-6 lg:col-span-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                      Vehicle Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as VehicleType)}
                      className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
                    >
                      <option value="Cab">Cab</option>
                      <option value="Auto">Auto</option>
                      <option value="Bus">Bus</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                      Vehicle Number
                    </label>
                    <input
                      required
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="MH 26 BB 0249"
                      className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm uppercase text-[#123524] focus:border-[#123524] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                      Driver Name
                    </label>
                    <input
                      maxLength={60}
                      value={driver}
                      onChange={(e) => setDriver(e.target.value)}
                      placeholder="Driver full name"
                      className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                      Driver Mobile
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Any format (optional)"
                      className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
                    Driver Photo URL or Upload (optional)
                  </label>
                  <input
                    type="text"
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    placeholder="https://example.com/driver.jpg"
                    className="w-full border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2.5 text-sm text-[#123524] focus:border-[#123524] focus:outline-none"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFile}
                    className="block w-full text-xs text-[#4b5563]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#123524] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1b4d35]"
                >
                  <QrCode className="h-4 w-4" />
                  Create QR Placard
                </button>

                {status && (
                  <p
                    role="status"
                    className="border border-[#d8d3c5] bg-[#f6f4ee] px-3.5 py-2 text-xs text-[#123524]"
                  >
                    {status}
                  </p>
                )}

                {history.length > 0 && (
                  <div className="border-t border-[#d8d3c5] pt-4">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4b5563]">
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
                          className="border border-[#d8d3c5] bg-[#f6f4ee] px-3 py-1 text-xs font-medium text-[#123524] hover:border-[#123524]"
                        >
                          {item.number}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>

              <div className="lg:col-span-6">
                <QrPlacard vehicle={activeVehicle} />
              </div>
            </div>
          </section>
        )}

        {tab === 'about' && (
          <section className="animate-rise max-w-3xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4b5563]">
              Who We Are
            </p>
            <h1 className="font-editorial text-4xl font-bold text-[#123524]">
              Your SafeRide Verification Solution
            </h1>
            <p className="text-base leading-relaxed text-[#4b5563]">
              Built for daily commuters, schools, and local fleet operators,
              SafeRide QR Studio produces legible cabin placards so riders can
              check vehicle and driver details before boarding.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-[#d8d3c5] bg-white p-5">
                <ShieldCheck className="mb-2 h-5 w-5 text-[#123524]" />
                <h2 className="font-semibold text-[#123524]">Zero-Database Mode</h2>
                <p className="mt-1 text-sm text-[#4b5563]">
                  Works offline/locally without requiring external database setup
                  during dispatch.
                </p>
              </div>
              <div className="border border-[#d8d3c5] bg-white p-5">
                <QrCode className="mb-2 h-5 w-5 text-[#b45309]" />
                <h2 className="font-semibold text-[#123524]">Print-Ready Output</h2>
                <p className="mt-1 text-sm text-[#4b5563]">
                  Exports crisp PNG placards and clean print sheets for vehicle
                  windows.
                </p>
              </div>
            </div>
          </section>
        )}

        {tab === 'team' && (
          <section className="animate-rise">
            <div className="mb-8 border-b border-[#d8d3c5] pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4b5563]">
                The People Behind It
              </p>
              <h1 className="font-editorial mt-1 text-4xl font-bold text-[#123524]">
                Our Team
              </h1>
              <p className="mt-2 text-sm text-[#4b5563]">
                The builders behind SafeRide and student-focused software tools.
              </p>
            </div>

            <div className="team-grid grid gap-6 md:grid-cols-3">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.name}
                  onPointerMove={handleCardTilt}
                  onPointerLeave={resetCardTilt}
                  className="team-card border border-[#d8d3c5] bg-white p-6"
                >
                  <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-[#d8d3c5] bg-[#f6f4ee]">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="avatar-img h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <h2 className="font-editorial text-xl font-bold text-[#123524]">
                    {member.name}
                  </h2>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#b45309]">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
                    {member.bio}
                  </p>

                  <div className="mt-4 flex items-center gap-3 border-t border-[#d8d3c5] pt-3">
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GitHub for ${member.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#d8d3c5] text-[#123524] transition hover:border-[#123524] hover:bg-[#f6f4ee]"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    {member.instagram && (
                      <a
                        href={member.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Instagram for ${member.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center border border-[#d8d3c5] text-[#123524] transition hover:border-[#123524] hover:bg-[#f6f4ee]"
                      >
                        <Instagram className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}