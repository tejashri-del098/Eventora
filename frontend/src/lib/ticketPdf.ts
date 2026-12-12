import QRCode from 'qrcode';
import { formatLongDate, formatMoney, formatTime } from './format';
import type { Booking, User } from './types';

/** Generates and downloads a printable PDF ticket with the booking QR code. */
export async function downloadTicketPdf(booking: Booking, holder: Pick<User, 'name'>): Promise<void> {
  const [{ jsPDF }, qr] = await Promise.all([
    import('jspdf'),
    QRCode.toDataURL(booking.ticketCode, { margin: 1, width: 360, errorCorrectionLevel: 'M' }),
  ]);
  const doc = new jsPDF({ unit: 'pt', format: [420, 640] });
  const { event } = booking;

  doc.setFillColor(30, 27, 75);
  doc.rect(0, 0, 420, 200, 'F');
  doc.setTextColor(199, 195, 255);
  doc.setFontSize(10);
  doc.text('EVENTORA  ·  DIGITAL TICKET', 32, 44);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(doc.splitTextToSize(event.name, 356), 32, 84);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`${formatLongDate(event.startsAt)} · ${formatTime(event.startsAt)}`, 32, 160);
  doc.text(`${event.venue}, ${event.city}`, 32, 178);

  doc.setTextColor(21, 18, 46);
  const rows: [string, string][] = [
    ['Attendee', holder.name],
    ['Booking ID', booking.ticketCode],
    ['Quantity', `${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''}`],
    ['Total paid', formatMoney(booking.totalPrice)],
    ['Status', booking.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'],
  ];
  rows.forEach(([label, value], i) => {
    const y = 236 + i * 30;
    doc.setFontSize(9);
    doc.setTextColor(91, 88, 118);
    doc.text(label, 32, y);
    doc.setFontSize(12);
    doc.setTextColor(21, 18, 46);
    doc.text(value, 140, y);
  });

  doc.setLineDashPattern([4, 4], 0);
  doc.setDrawColor(200, 198, 220);
  doc.line(24, 400, 396, 400);
  doc.addImage(qr, 'PNG', 130, 420, 160, 160);
  doc.setFontSize(10);
  doc.setTextColor(91, 88, 118);
  doc.text('Show this code at the entrance.', 210, 604, { align: 'center' });

  doc.save(`eventora-ticket-${booking.ticketCode}.pdf`);
}
