require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

//middleware
app.use(cors());
app.use(express.json());

//routes
app.get('/api', (req, res) => {
    res.json({message: 'Todo api is running'});
});

//runsever
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
