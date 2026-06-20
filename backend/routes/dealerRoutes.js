const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const {
            dealer_name,
            address,
            latitude,
            longitude
        } = req.body;

        const result = await pool.query(
            `INSERT INTO dealers
            (dealer_name, address, latitude, longitude)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [dealer_name, address, latitude, longitude]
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
            "SELECT * FROM dealers ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});
module.exports = router;