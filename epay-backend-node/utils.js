Const CryptoJS = require('crypto-js');

// 从环境变量读取配置（EdgeOne 控制台设置）
const PID = process.env.PID || '1030';
const KEY = process.env.KEY || 'your_key_here';
const EPay_API = process.env.EPAY_API_URL || 'https://api.sczcty.cn/mapi.php';
const GIFT_API_URL = process.env.GIFT_API_URL || '';
const GIFT_API_KEY = process.env.GIFT_API_KEY || '';

// 内存存储订单（注意：EdgeOne 函数无状态，生产请用 Redis）
const orders = new Map();

function generateSign(params, key) {
  const filtered = { ...params };
  delete filtered.sign;
  delete filtered.sign_type;
  const sortedKeys = Object.keys(filtered).sort();
  let signStr = '';
  for (const k of sortedKeys) {
    if (signStr !== '') signStr += '&';
    signStr += `${k}=${filtered[k]}`;
  }
  signStr += key;
  return CryptoJS.MD5(signStr).toString();
}

function saveOrder(outTradeNo, data) {
  orders.set(outTradeNo, data);
}

function getOrder(outTradeNo) {
  return orders.get(outTradeNo);
}

async function updateOrderPaid(outTradeNo, tradeNo, money) {
  const order = orders.get(outTradeNo);
  if (!order || order.status === 'paid') return true;
  order.status = 'paid';
  order.trade_no = tradeNo;
  order.paid_money = money;
  orders.set(outTradeNo, order);

  if (GIFT_API_URL) {
    try {
      const axios = require('axios');
      const payload = {
        user_id: order.user_id,
        product_name: order.name,
        amount: order.money,
        out_trade_no: outTradeNo,
        trade_no: tradeNo,
      };
      const headers = GIFT_API_KEY ? { 'Authorization': `Bearer ${GIFT_API_KEY}` } : {};
      await axios.post(GIFT_API_URL, payload, { headers, timeout: 5000 });
      console.log(`发货成功: ${outTradeNo}`);
    } catch (err) {
      console.error(`发货失败: ${outTradeNo}`, err.message);
    }
  }
  return true;
}

module.exports = {
  PID,
  KEY,
  EPay_API,
  generateSign,
  saveOrder,
  getOrder,
  updateOrderPaid,
};