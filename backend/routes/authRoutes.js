const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
// ========================
// Login
// ========================

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                message: "Email and Password are required."
            });

        }

        const result = await pool.query(

            "SELECT * FROM employees WHERE email = $1",

            [email]

        );

        if (result.rows.length === 0) {

            return res.status(401).json({
                message: "Invalid Email"
            });

        }

        const employee = result.rows[0];
                // Compare Password

        if (employee.password !== password) {

            return res.status(401).json({
                message: "Invalid Password"
            });

        }

        // Generate JWT Token

        const token = jwt.sign(

            {
                id: employee.id,
                email: employee.email
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );

        res.json({

            message: "Login Successful",

            token,

            employee: {

                id: employee.id,
                name: employee.name,
                email: employee.email,
                designation: employee.designation,
                route_id: employee.route_id,
                status: employee.status,
                role: employee.role

            }

        });

    }

    catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

module.exports = router;