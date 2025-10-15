const express = require('express');
require('dotenv').config();
const connectDB = require('./database/db');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(express.json());
app.use('/user', userRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, ()=> {
    connectDB();
    console.log(`Server is running on http://localhost:${PORT}`);
})