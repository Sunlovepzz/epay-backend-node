const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 挂载路由
app.post('/api/create_order', (req, res) => {
  require('./api/create_order')(req, res);
});
app.get('/api/order_status', (req, res) => {
  require('./api/order_status')(req, res);
});
app.post('/api/notify', (req, res) => {
  require('./api/notify')(req, res);
});

app.listen(port, () => console.log(`Server running on port ${port}`));