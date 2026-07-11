require('dotenv').config();
const express = require('express');
const cors = require('cors');

const uploadRoute = require('./routes/upload');
const transactionsRoute = require('./routes/transactions');
const dashboardRoute = require('./routes/dashboard');
const insightsRoute = require('./routes/insights');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/upload', uploadRoute);
app.use('/api/transactions', transactionsRoute);
app.use('/api/dashboard', dashboardRoute);
app.use('/api/insights', insightsRoute);

app.listen(PORT, () => {
  console.log(`Finance Tracker API running at http://localhost:${PORT}`);
});
