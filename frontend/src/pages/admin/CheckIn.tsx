import jsQR from 'jsqr';
import { Camera, CameraOff, CheckCircle2, CircleAlert, CircleX, ScanLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { useCheckIn } from '../../hooks/admin';
import { formatEventDate, formatTime, pluralize } from '../../lib/format';
import type { CheckInResult } from '../../lib/types';
import { EventPicker, useSelectedEvent } from './EventPicker';

const RESULT_COPY: Record<CheckInResult['result'], { title: string; tone: 'success' | 'warn' | 'danger'; body: (r: CheckInResult) => string }> = {
  VALID_CHECKED_IN: { title: 'Check-in successful', tone: 'success', body: (r) => `${r.booking?.name} · ${pluralize(r.booking?.tickets ?? 1, 'ticket')} — let them in.` },
  VALID: { title: 'Valid ticket', tone: 'success', body: (r) => `${r.booking?.name} is ready to check in.` },
  ALREADY_CHECKED_IN: { title: 'Already checked in', tone: 'warn', body: (r) => `First entry recorded at ${r.checkedInAt ? formatTime(r.checkedInAt) : '—'}. Do not admit twice.` },
  CANCELLED: { title: 'Ticket cancelled', tone: 'danger', body: () => 'This booking was cancelled and is not valid for entry.' },
  NOT_FOUND: { title: 'Invalid ticket', tone: 'danger', body: () => 'No booking matches this code. Try again or search manually.' },
  WRONG_EVENT: { title: 'Wrong event', tone: 'danger', body: (r) => `This ticket is for ${r.booking?.event.name}.` },
};

const TONE = {
  success: { icon: CheckCircle2, cls: 'border-success/40 bg-success-soft text-success' },
  warn: { icon: CircleAlert, cls: 'border-warn/40 bg-warn-soft text-warn' },
  danger: { icon: CircleX, cls: 'border-danger/40 bg-danger-soft text-danger' },
};

/** Ticket codes look like EVT-260613-A7K2. */
const looksLikeTicket = (text: string) => /^EVT-\d{6}-[A-Z0-9]{3,6}$/i.test(text.trim());

export function CheckIn() {
  const { events, event, select } = useSelectedEvent();
  const checkIn = useCheckIn();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [camera, setCamera] = useState<'off' | 'starting' | 'on' | 'denied'>('off');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScan = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const submit = useCallback(
    (raw: string) => {
      const value = raw.trim();
      if (!value) return;
      checkIn.mutate({ code: value, eventId: event?.id }, { onSuccess: setResult, onError: (err) => toast.error(err.message) });
    },
    [checkIn, event?.id, toast],
  );

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamera('off');
  }, []);

  const startCamera = async () => {
    setCamera('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamera('on');
    } catch {
      setCamera('denied');
    }
  };

  // Scan video frames for a QR code while the camera is on.
  useEffect(() => {
    if (camera !== 'on') return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let raf = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        const found = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        const now = Date.now();
        // Ignore the same code for 4 s so one ticket isn't submitted repeatedly.
        if (found?.data && looksLikeTicket(found.data) && (found.data !== lastScan.current.code || now - lastScan.current.at > 4000)) {
          lastScan.current = { code: found.data, at: now };
          setCode(found.data);
          submit(found.data);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [camera, submit]);

  useEffect(() => stopCamera, [stopCamera]);

  const onManual = (e: FormEvent) => {
    e.preventDefault();
    submit(code);
  };

  const copy = result ? RESULT_COPY[result.result] : null;
  const tone = copy ? TONE[copy.tone] : null;

  return (
    <>
      <AdminHeader crumb="QR check-in" title="QR check-in" subtitle={event ? `Verify tickets and confirm entry for ${event.name}.` : 'Verify tickets and confirm entry.'} />
      <Card className="p-5">
        <EventPicker events={events} value={event?.id} onChange={(id) => { select(id); setResult(null); }} />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="relative aspect-[4/3] bg-night">
            <video ref={videoRef} muted playsInline className={`size-full object-cover ${camera === 'on' ? '' : 'hidden'}`} />
            {camera !== 'on' && (
              <div className="absolute inset-0 grid place-items-center p-6 text-center text-indigo-100">
                <div>
                  <ScanLine className="mx-auto size-10 text-indigo-300" />
                  <p className="mt-3 font-semibold">{camera === 'denied' ? 'Camera unavailable' : 'Camera preview'}</p>
                  <p className="mt-1 text-sm text-indigo-200/80">
                    {camera === 'denied' ? 'Allow camera access in your browser, or enter the booking ID below.' : 'Align the ticket QR code inside the frame.'}
                  </p>
                </div>
              </div>
            )}
            <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-dashed border-white/50" />
          </div>
          <div className="space-y-4 p-5">
            {camera === 'on' ? (
              <Button variant="secondary" onClick={stopCamera}><CameraOff className="size-4" /> Stop camera</Button>
            ) : (
              <Button onClick={startCamera} loading={camera === 'starting'}><Camera className="size-4" /> Start camera scanner</Button>
            )}
            <form onSubmit={onManual} className="flex items-end gap-2">
              <Input label="Enter booking ID manually" placeholder="EVT-260613-A7K2" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} wrapperClassName="flex-1" />
              <Button type="submit" loading={checkIn.isPending} disabled={!code.trim()}>Check in</Button>
            </form>
          </div>
        </Card>

        <div aria-live="assertive">
          {!result || !copy || !tone ? (
            <Card className="grid h-full min-h-64 place-items-center p-8 text-center">
              <div>
                <p className="text-lg font-bold">Ready to scan</p>
                <p className="mt-1 text-muted">Results appear here — valid, already used, cancelled or invalid.</p>
              </div>
            </Card>
          ) : (
            <div className={`rounded-2xl border-2 p-6 ${tone.cls}`}>
              <tone.icon className="size-10" />
              <p className="mt-3 text-2xl font-extrabold">{copy.title}</p>
              <p className="mt-1 font-medium">{copy.body(result)}</p>
              {result.booking && (
                <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-surface p-4 text-sm text-ink">
                  <div><dt className="text-xs text-muted">Attendee</dt><dd className="font-bold">{result.booking.name}</dd></div>
                  <div><dt className="text-xs text-muted">Booking ID</dt><dd className="font-bold">{result.booking.ticketCode}</dd></div>
                  <div><dt className="text-xs text-muted">Tickets</dt><dd className="font-bold">{result.booking.tickets}</dd></div>
                  <div><dt className="text-xs text-muted">Event</dt><dd className="font-bold">{result.booking.event.name}</dd><dd className="text-xs text-muted">{formatEventDate(result.booking.event.startsAt)}</dd></div>
                </dl>
              )}
              <Button variant="secondary" className="mt-5" onClick={() => { setResult(null); setCode(''); }}>
                Scan next ticket
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
