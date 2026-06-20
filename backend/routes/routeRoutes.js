const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const { route_name } = req.body;

        const result = await pool.query(
            `INSERT INTO routes(route_name)
             VALUES($1)
             RETURNING *`,
            [route_name]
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
            "SELECT * FROM routes ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});
module.exports = router;