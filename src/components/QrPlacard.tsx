import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { VehicleRecord } from '../types/vehicle';

interface QrPlacardProps {
  vehicle: VehicleRecord | null;
}

export const QrPlacard: React.FC<QrPlacardProps> = ({ vehicle }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [logoReady, setLogoReady] = useState(true);

  useEffect(() => {
    if (!vehicle || !canvasRef.current) return;

    const payload = JSON.stringify({
      app: 'saferide',
      id: vehicle.id,
      type: vehicle.type,
      number: vehicle.number,
      driver: vehicle.driver,
      phone: vehicle.phone,
      photo: vehicle.photo,
    });

    QRCode.toCanvas(canvasRef.current, payload, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    }).catch(() => {});
  }, [vehicle]);

  const handleDownloadPng = () => {
    if (!vehicle || !canvasRef.current) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 640;
    exportCanvas.height = 780;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, exportCanvas.width - 40, exportCanvas.height - 40);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(vehicle.number, 320, 96);

    ctx.fillStyle = '#0284c7';
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText(`${vehicle.type.toUpperCase()} • ${vehicle.driver}`, 320, 140);

    ctx.drawImage(canvasRef.current, 140, 185, 360, 360);

    ctx.fillStyle = '#334155';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('Scan with SafeRide before you ride', 320, 610);

    ctx.fillStyle = vehicle.verified ? '#059669' : '#d97706';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(
      vehicle.verified ? 'VERIFIED IN REGISTRY' : 'NOT VERIFIED (QR ONLY)',
      320,
      660,
    );

    const link = document.createElement('a');
    link.href = exportCanvas.toDataURL('image/png');
    link.download = `${vehicle.number.replace(/\s+/g, '_')}_SafeRide_QR.png`;
    link.click();
  };

  if (!vehicle) {
    return (
      <div className="flex min-h-[430px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700/80 bg-slate-900/50 p-8 text-center backdrop-blur">
        <img
          src="/logo.jpeg"
          alt="SafeRide logo"
          onError={() => setLogoReady(false)}
          className={`mb-4 h-16 w-16 rounded-2xl object-cover ring-2 ring-sky-400/40 animate-float-slow ${
            logoReady ? '' : 'hidden'
          }`}
        />
        <p className="text-base font-semibold text-slate-200">Live QR Placard Preview</p>
        <p className="mt-1 max-w-xs text-sm text-slate-400">
          Fill in the vehicle details on the left to generate a crisp, printable verification placard.
        </p>
      </div>
    );
  }

  return (
    <div className="print-only-card rounded-3xl border-4 border-slate-900 bg-white p-6 text-slate-900 shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          {logoReady && (
            <img
              src="/logo.jpeg"
              alt="SafeRide logo"
              onError={() => setLogoReady(false)}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200"
            />
          )}
          <div className="text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-600">
              SafeRide • {vehicle.type}
            </p>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              {vehicle.number}
            </h2>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            vehicle.verified
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {vehicle.verified ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5" />
          )}
          {vehicle.verified ? 'Verified' : 'Not verified'}
        </span>
      </div>

      <div className="my-5 flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200/80">
        <canvas ref={canvasRef} className="rounded-xl" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Scan with SafeRide before you ride
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-100/90 p-3.5 text-left text-xs">
        <div>
          <span className="block text-slate-500">Driver</span>
          <span className="font-semibold text-slate-900">{vehicle.driver}</span>
        </div>
        <div>
          <span className="block text-slate-500">Mobile</span>
          <span className="font-semibold text-slate-900">{vehicle.phone}</span>
        </div>
      </div>

      <div className="no-print mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 active:scale-[0.99]"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 active:scale-[0.99]"
        >
          <Printer className="h-4 w-4" />
          Print Placard
        </button>
      </div>
    </div>
  );
};
