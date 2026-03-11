const express = require('express');
const cors = require('cors');

const complaintRoutes = require('./routes/complaintRoutes');
const statsRoutes = require('./routes/statsRoutes');
const officerRoutes = require('./routes/officerRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/complaints', complaintRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/officers', officerRoutes);

module.exports = app;