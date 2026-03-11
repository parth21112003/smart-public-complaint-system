const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pscrm_officer_dashboard_secret';

exports.registerOfficer = async (req, res) => {
    try {
        const { name, department, location, email, phone, password } = req.body;

        // Check if officer with email already exists
        const checkUser = await db.query('SELECT * FROM officers WHERE email = $1', [email]);
        if (checkUser.rows.length > 0) {
            return res.status(400).json({ error: 'Officer with this email already exists' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert new officer
        const result = await db.query(
            `INSERT INTO officers (name, department, location, email, phone, password)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING officer_id, name, department, email`,
            [name, department, location, email, phone, passwordHash]
        );

        res.status(201).json({
            success: true,
            message: 'Officer registered successfully',
            officer: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during registration' });
    }
};

exports.loginOfficer = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find officer
        const result = await db.query('SELECT * FROM officers WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const officer = result.rows[0];

        // Check password
        const validPassword = await bcrypt.compare(password, officer.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { officer_id: officer.officer_id, department: officer.department },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            officer: {
                officer_id: officer.officer_id,
                name: officer.name,
                department: officer.department,
                email: officer.email
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during login' });
    }
};
