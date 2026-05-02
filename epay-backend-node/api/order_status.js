const { getOrder } = require('../utils');

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ code: 0, msg: 'Method not allowed' });
  }

  const { out_trade_no } = req.query;
  if (!out_trade_no) {
    return res.status(400).json({ code: 0, msg: '缺少订单号' });
  }

  const order = getOrder(out_trade_no);
  if (!order) {
    return res.json({ code: 0, msg: '订单不存在', status: 'not_found' });
  }
  return res.json({
    code: 1,
    out_trade_no: out_trade_no,
    status: order.status,
    money: order.money,
  });
};
};
