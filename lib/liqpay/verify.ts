import { signLiqpay } from './sign';

export function verifyLiqpaySignature(data: string, signature: string) {
  const expected = signLiqpay(data, process.env.LIQPAY_PRIVATE_KEY!);
  return expected === signature;
}

export function decodeLiqpayData(data: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(data, 'base64').toString('utf8'));
}
