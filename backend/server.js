const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser middleware to accept JSON
app.use(express.json());

// Enable CORS for all routes. This allows the frontend (running on a different port)
// to communicate with this backend.
app.use(cors({
  origin: '*' // In a production environment, you should restrict this to your frontend's domain.
}));

// A simple route to check if the server is alive
app.get('/', (req, res) => {
  res.send('<h1>Smart Exam System Backend</h1><p>Server is running correctly. You can now use the frontend application.</p>');
});

// Define Routes
app.use('/api/auth', require('./routes/auth'));
// Note: Other routes for students, exams, questions will be added in future steps.

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Backend server started on port ${PORT}`));
