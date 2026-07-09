const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const { route_id, dealer_id } = req.body;

        // Check if this assignment already exists
        const existing = await pool.query(
            `SELECT * FROM route_dealers
             WHERE route_id = $1
             AND dealer_id = $2`,
            [route_id, dealer_id]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({
                message: "Dealer is already assigned to this route."
            });
        }

        // Insert new assignment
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
// ========================
// Get Route Dealer Assignments
// ========================

router.get("/", async (req, res) => {

    try {

        const result = await pool.query(

            `
            SELECT

                route_dealers.id,

                routes.route_name,

                dealers.dealer_name,

                routes.id AS route_id,

                dealers.id AS dealer_id

            FROM route_dealers

            INNER JOIN routes
            ON route_dealers.route_id = routes.id

            INNER JOIN dealers
            ON route_dealers.dealer_id = dealers.id

            ORDER BY routes.route_name

            `

        );

        res.json(result.rows);

    }

    catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
// ========================
// Delete Route Assignment
// ========================

router.delete("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(

            "DELETE FROM route_dealers WHERE id = $1",

            [id]

        );

        res.json({
            message: "Assignment Deleted Successfully"
        });

    }

    catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
module.exports = router;