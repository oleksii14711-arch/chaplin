import * as React from 'react';

export function TicketEmail(p: {
  fullName?: string | null;
  movieTitle: string;
  cinema: string;
  hall: string;
  startsAt: string;
  seats: string[];
  orderId: string;
  qrDataUrl: string;
}) {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', color: '#111' }}>
      <h2>CHAPLIN — ваш квиток</h2>
      <p>
        Вітаємо{p.fullName ? `, ${p.fullName}` : ''}! Оплата пройшла успішно.
      </p>
      <p>
        <b>Фільм:</b> {p.movieTitle}
      </p>
      <p>
        <b>Кінотеатр:</b> {p.cinema}
      </p>
      <p>
        <b>Зал:</b> {p.hall}
      </p>
      <p>
        <b>Початок:</b> {p.startsAt}
      </p>
      <p>
        <b>Місця:</b> {p.seats.join(', ')}
      </p>
      <p>
        <b>Замовлення:</b> {p.orderId}
      </p>
      <img src={p.qrDataUrl} alt="QR" width={240} height={240} />
      <p>Показати QR на вході до залу.</p>
    </div>
  );
}
