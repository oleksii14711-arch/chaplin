import QRCode from 'qrcode';

export const qrDataUrl = (payload: string) =>
  QRCode.toDataURL(payload, { width: 320, margin: 1 });
