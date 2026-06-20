const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {
        const { name, mobile, email, password } = req.body;

        const result = await pool.query(
            `INSERT INTO employees(name,mobile,email,password)
             VALUES($1,$2,$3,$4)
             RETURNING *`,
            [name, mobile, email, password]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM employees ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

module.exports = router;