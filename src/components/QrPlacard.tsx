import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, ShieldAlert } from 'lucide-react';
import type { VehicleRecord } from '../types/vehicle';

interface QrPlacardProps {
  vehicle: VehicleRecord | null;
}

export const QrPlacard: React.FC<QrPlacardProps> = ({ vehicle }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [logoOk, setLogoOk] = useState(true);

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
      width: 260,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#123524',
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

    ctx.fillStyle = '#f6f4ee';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    ctx.strokeStyle = '#123524';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, exportCanvas.width - 48, exportCanvas.height - 48);

    ctx.fillStyle = '#123524';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(vehicle.number, 320, 98);

    ctx.fillStyle = '#4b5563';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(`${vehicle.type} · ${vehicle.driver}`, 320, 140);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(140, 178, 360, 360);
    ctx.drawImage(canvasRef.current, 150, 188, 340, 340);

    ctx.fillStyle = '#123524';
    ctx.font = '600 25px system-ui, sans-serif';
    ctx.fillText('Scan with SafeRide before you ride', 320, 605);

    ctx.fillStyle = '#b45309';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('LOCAL QR MODE · NOT VERIFIED', 320, 655);

    const link = document.createElement('a');
    link.href = exportCanvas.toDataURL('image/png');
    link.download = `${vehicle.number.replace(/\s+/g, '_')}_SafeRide_QR.png`;
    link.click();
  };

  if (!vehicle) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center border border-[#d8d3c5] bg-white p-8 text-center">
        {logoOk && (
          <img
            src="/logo.jpg"
            alt="SafeRide"
            onError={() => setLogoOk(false)}
            className="mb-4 h-16 w-16 rounded border border-[#d8d3c5] object-cover"
          />
        )}
        <p className="font-editorial text-2xl text-[#123524]">
          Placard preview
        </p>
        <p className="mt-2 max-w-xs text-sm text-[#4b5563]">
          Enter vehicle details on the left to generate a clean, printable safety placard.
        </p>
      </div>
    );
  }

  return (
    <div className="print-placard border-2 border-[#123524] bg-white p-6 text-[#123524]">
      <div className="flex items-start justify-between gap-3 border-b border-[#d8d3c5] pb-4">
        <div className="flex items-center gap-3">
          {logoOk && (
            <img
              src="/logo.jpg"
              alt="SafeRide"
              onError={() => setLogoOk(false)}
              className="h-11 w-11 rounded border border-[#d8d3c5] object-cover"
            />
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4b5563]">
              SafeRide · {vehicle.type}
            </p>
            <h2 className="font-editorial text-2xl font-bold text-[#123524]">
              {vehicle.number}
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 border border-amber-700/30 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">
          <ShieldAlert className="h-3.5 w-3.5" />
          Local QR
        </span>
      </div>

      <div className="my-5 flex flex-col items-center border border-[#d8d3c5] bg-[#f6f4ee] p-5">
        <canvas ref={canvasRef} className="bg-white p-2" />
        <p className="mt-3 text-sm font-medium text-[#123524]">
          Scan with SafeRide before you ride
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-[#d8d3c5] pt-4 text-xs">
        <div>
          <span className="uppercase tracking-wider text-[#4b5563]">Driver</span>
          <p className="mt-0.5 font-semibold text-[#123524]">{vehicle.driver}</p>
        </div>
        <div>
          <span className="uppercase tracking-wider text-[#4b5563]">Mobile</span>
          <p className="mt-0.5 font-semibold text-[#123524]">{vehicle.phone}</p>
        </div>
      </div>

      <div className="no-print mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center justify-center gap-2 bg-[#123524] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1b4d35]"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 border border-[#123524] bg-white px-4 py-2.5 text-sm font-medium text-[#123524] transition hover:bg-[#f6f4ee]"
        >
          <Printer className="h-4 w-4" />
          Print
        </button>
      </div>
    </div>
  );
};