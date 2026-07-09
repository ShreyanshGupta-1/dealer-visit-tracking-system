const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.post("/", async (req, res) => {
    try {

        const {
            dealer_name,
            address,
            phone,
            latitude,
            longitude,
            route_id
        } = req.body;

        const result = await pool.query(
            `INSERT INTO dealers
            (dealer_name, address, phone, latitude, longitude)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [dealer_name, address, phone, latitude, longitude]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
router.put("/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const {
            dealer_name,
            address,
            phone,
            latitude,
            longitude,
            route_id
        } = req.body;

        const result = await pool.query(
            `
            UPDATE dealers
            SET
                dealer_name = $1,
                address = $2,
                phone = $3,
                latitude = $4,
                longitude = $5
            WHERE id = $6
            RETURNING *
            `,
            [
                dealer_name,
                address,
                phone,
                latitude,
                longitude,
                id
            ]
        );
        await pool.query(
            `
            UPDATE route_dealers
            SET route_id = $1
            WHERE dealer_id = $2
            `,
            [
                route_id,
                id
            ]
        );
        res.json(result.rows[0]);

    } catch (error) {

        console.error("===== DEALER UPDATE ERROR =====");
        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }
});
router.delete("/:id", async (req, res) => {

    try {

        const id = req.params.id;

        await pool.query(
            "DELETE FROM dealers WHERE id = $1",
            [id]
        );

        res.json({
            message: "Dealer Deleted Successfully"
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
router.get("/", async (req, res) => {
    try {

        const result = await pool.query(`

        SELECT

            d.id,

            d.dealer_name,

            d.phone,

            d.address,

            d.latitude,

            d.longitude,

            rd.route_id,

            r.route_name

        FROM dealers d

        LEFT JOIN route_dealers rd
        ON d.id = rd.dealer_id

        LEFT JOIN routes r
        ON rd.route_id = r.id

        ORDER BY d.id;

        `);

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});
module.exports = router;