const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = require('./app');

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
 console.log(`Database Service running on port ${PORT}`);
});