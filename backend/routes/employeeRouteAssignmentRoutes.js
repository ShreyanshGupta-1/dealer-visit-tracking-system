const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const {
            employee_id,
            route_id,
            visit_day
        } = req.body;

        const result = await pool.query(
            `INSERT INTO employee_route_assignments
            (employee_id, route_id, visit_day)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [employee_id, route_id, visit_day]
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
            "SELECT * FROM employee_route_assignments ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});

module.exports = router;