const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/monthly", async (req, res) => {
    try {

        const result = await pool.query(
            `
            SELECT
                e.id,
                e.name AS employee_name,

                COUNT(DISTINCT rd.dealer_id) AS assigned_dealers,

                COUNT(
                    DISTINCT CASE
                        WHEN v.status = 'COMPLETED'
                        THEN v.dealer_id
                    END
                ) AS visited_dealers,

                COUNT(DISTINCT rd.dealer_id)
                -
                COUNT(
                    DISTINCT CASE
                        WHEN v.status = 'COMPLETED'
                        THEN v.dealer_id
                    END
                ) AS missed_dealers,

                COALESCE(
                    SUM(v.collection_amount),
                    0
                ) AS total_collection

            FROM employees e

            LEFT JOIN employee_route_assignments era
                ON e.id = era.employee_id

            LEFT JOIN routes r
                ON era.route_id = r.id

            LEFT JOIN route_dealers rd
                ON r.id = rd.route_id

            LEFT JOIN visit_logs v
                ON e.id = v.employee_id

            GROUP BY e.id, e.name

            ORDER BY e.id
            `
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});

module.exports = router;