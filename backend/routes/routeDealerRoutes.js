const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const { route_id, dealer_id } = req.body;

        const result = await pool.query(
            `INSERT INTO route_dealers(route_id, dealer_id)
             VALUES($1, $2)
             RETURNING *`,
            [route_id, dealer_id]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});

module.exports = router;