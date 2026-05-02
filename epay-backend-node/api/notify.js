const { generateSign, KEY, updateOrderPaid } = require('../utils');

module.exports = async (req, res) => {
  const params = req.method === 'GET' ? req.query : req.body;
  console.log('收到回调:', params);

  const { sign, ...rest } = params;
  const expectedSign = generateSign(rest, KEY);
  if (sign !== expectedSign) {
    console.error('签名验证失败');
    return res.status(400).send('fail');
  }

  if (params.trade_status === 'TRADE_SUCCESS') {
    const out_trade_no = params.out_trade_no;
    const trade_no = params.trade_no;
    const money = params.money;
    await updateOrderPaid(out_trade_no, trade_no, money);
    return res.send('success');
  } else {
    console.log('非成功状态，忽略');
    return res.send('success');
  }
};
