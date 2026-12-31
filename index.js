
import express from 'express';
import pool from './db.js';

const server = express();

server.use(express.json());

// Test database connection
server.get('/dbtest', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'Connected to PostgreSQL!',
            timestamp: result.rows[0].now
        });

    } catch (error) {
        console.error('Database error:', error);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});
// Insert a user
server.post('/users', async (req, res) => {
    try {
        const { name, email } = req.body;

        const result = await pool.query(
            'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
            [name, email]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).send('User insertion failed');
    }
});

// Fetch all users
server.get('/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users');

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).send('Fetching users failed');
    }
});

server.get('/', (req, res) => {
    res.send('Hello World!');
});

server.listen(3000, () => {
    console.log('Listening to port 3000');
});
