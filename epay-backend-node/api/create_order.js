const { PID, KEY, EPay_API, generateSign, saveOrder } = require('../utils');
const axios = require('axios');

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ code: 0, msg: 'Method not allowed' });
  }

  const { money, type, name, user_id } = req.body;
  if (!money || !type || !name || !user_id) {
    return res.status(400).json({ code: 0, msg: '缺少必要参数' });
  }

  const out_trade_no = Date.now() + '_' + Math.random().toString(36).substr(2, 8);
  const client_ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '0.0.0.0';

  const params = {
    pid: PID,
    type: type,
    out_trade_no: out_trade_no,
    notify_url: `https://${req.headers.host}/api/notify`,
    return_url: `https://${req.headers.host}/`,
    name: name,
    money: money,
    client_ip: client_ip,
    sign_type: 'MD5',
  };
  params.sign = generateSign(params, KEY);

  try {
    const response = await axios.post(EPay_API, new URLSearchParams(params), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 10000,
    });
    const data = response.data;
    if (data && data.code === 1) {
      const pay_url = data.qrcode || data.payurl;
      if (!pay_url) throw new Error('易支付未返回支付链接');
      saveOrder(out_trade_no, {
        user_id: user_id,
        money: money,
        name: name,
        type: type,
        status: 'pending',
        create_time: Date.now(),
      });
      return res.json({ code: 1, pay_url: pay_url, out_trade_no: out_trade_no });
    } else {
      return res.status(500).json({ code: 0, msg: data.msg || '创建订单失败' });
    }
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ code: 0, msg: '服务异常' });
  }
};

