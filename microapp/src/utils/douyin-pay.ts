import Taro from '@tarojs/taro';

export interface PaymentIntent {
  mode: 'mock' | 'douyin';
  bookingId: number;
  amount: number;
  expiresAt: number;
  paymentRef?: string;
  orderInfo?: {
    order_id: string;
    order_token: string;
  };
}

const ttRuntime: DouyinMiniProgramRuntime | undefined =
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  typeof tt !== 'undefined' ? tt : undefined;

const callDouyinPay = (intent: PaymentIntent) => new Promise<void>((resolve, reject) => {
  if (!intent.orderInfo || !ttRuntime?.pay) {
    reject(new Error('当前环境不支持抖音支付'));
    return;
  }

  ttRuntime.pay({
    orderInfo: intent.orderInfo,
    service: 5,
    success: (result) => {
      if (result.code === undefined || result.code === 0) resolve();
      else reject(new Error(result.errMsg || `支付失败（${result.code}）`));
    },
    fail: (result) => reject(new Error(result.errMsg || '支付未完成')),
  });
});

export async function runPayment(intent: PaymentIntent): Promise<{ paymentRef?: string }> {
  if (intent.mode === 'mock') {
    const result = await Taro.showModal({
      title: '开发态模拟支付',
      content: `本地开发环境不会发起真实扣款。确认模拟支付 ¥${intent.amount}？`,
      confirmText: '确认支付',
    });
    if (!result.confirm) throw new Error('用户取消支付');
    return { paymentRef: intent.paymentRef };
  }

  await callDouyinPay(intent);
  return {};
}
