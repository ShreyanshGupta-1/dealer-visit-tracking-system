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

                (
                    SELECT SUM(collection_amount)

                    FROM visit_logs vl

                    WHERE
                        vl.employee_id = e.id
                        AND vl.status='COMPLETED'
                ),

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

            WHERE e.role = 'EMPLOYEE'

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
router.get("/dealers", async (req, res) => {
    try {

        const result = await pool.query(`
            SELECT

                d.id,

                d.dealer_name,

                COUNT(v.id) AS total_visits,

                COALESCE(
                    SUM(v.collection_amount),
                    0
                ) AS total_collection

            FROM dealers d

            LEFT JOIN visit_logs v
                ON d.id = v.dealer_id
                AND v.status = 'COMPLETED'

            GROUP BY
                d.id,
                d.dealer_name

            ORDER BY
                total_collection DESC;
        `);

        res.json(result.rows);

    }

    catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
router.get("/routes", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT

                r.id,

                r.route_name,

                r.city,

                COUNT(DISTINCT rd.dealer_id) AS total_dealers,

                COUNT(DISTINCT v.id) AS total_visits,

                COALESCE(
                    SUM(v.collection_amount),
                    0
                ) AS total_collection

            FROM routes r

            LEFT JOIN route_dealers rd
                ON r.id = rd.route_id

            LEFT JOIN visit_logs v
                ON rd.dealer_id = v.dealer_id
                AND v.status = 'COMPLETED'

            GROUP BY
                r.id,
                r.route_name,
                r.city

            ORDER BY
                total_collection DESC;
        `);

        res.json(result.rows);

    }

    catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
module.exports = router;