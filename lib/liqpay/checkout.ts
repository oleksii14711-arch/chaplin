import { signLiqpay } from './sign';

export function buildLiqpayCheckout(input: {
  orderId: string;
  amountUah: number;
  description: string;
}) {
  const payload = {
    public_key: process.env.LIQPAY_PUBLIC_KEY!,
    version: 3,
    action: 'pay',
    amount: input.amountUah,
    currency: 'UAH',
    description: input.description,
    order_id: input.orderId,
    server_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/liqpay/callback`,
    result_url: `${process.env.NEXT_PUBLIC_SITE_URL}/account/orders/${input.orderId}`,
    sandbox: process.env.LIQPAY_SANDBOX === '1' ? 1 : 0,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64');
  const signature = signLiqpay(data, process.env.LIQPAY_PRIVATE_KEY!);
  return { data, signature, action_url: 'https://www.liqpay.ua/api/3/checkout' };
}
