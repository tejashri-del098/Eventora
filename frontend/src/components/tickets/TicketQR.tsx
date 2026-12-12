import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Skeleton } from '../ui/Skeleton';

/** QR code encoding the ticket code, scannable by the admin check-in screen. */
export function TicketQR({ code, size = 176, dimmed = false }: { code: string; size?: number; dimmed?: boolean }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(code, { margin: 1, width: size * 2, errorCorrectionLevel: 'M', color: { dark: '#15122e', light: '#ffffff' } })
      .then((url) => alive && setSrc(url))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [code, size]);

  if (!src) return <Skeleton className="rounded-xl" />;
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={`QR code for ticket ${code}`}
      className={`rounded-xl bg-white p-2 ${dimmed ? 'opacity-30 grayscale' : ''}`}
      style={{ width: size, height: size }}
    />
  );
}
