const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const {
            route_name,
            city,
            description
        } = req.body;

        const result = await pool.query(

            `
            INSERT INTO routes
            (
                route_name,
                city,
                description
            )

            VALUES($1,$2,$3)

            RETURNING *
            `,

            [
                route_name,
                city,
                description
            ]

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
// Update Route
router.put("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const {
            route_name,
            city,
            description
        } = req.body;

        const result = await pool.query(
            `
            UPDATE routes
            SET
                route_name = $1,
                city = $2,
                description = $3
            WHERE id = $4
            RETURNING *
            `,
            [
                route_name,
                city,
                description,
                id
            ]
        );

        res.json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
// Delete Route
router.delete("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            "DELETE FROM routes WHERE id = $1",
            [id]
        );

        res.json({
            message: "Route Deleted Successfully"
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
module.exports = router;