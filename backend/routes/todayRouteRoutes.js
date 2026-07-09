const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/:id/today-route", async (req, res) => {
    try {

        const employeeId = req.params.id;

        const result = await pool.query(
            `
            SELECT
                e.name AS employee_name,
                r.route_name,
                era.visit_day,
                d.id AS dealer_id,
                d.dealer_name,
                (
                    SELECT id
                    FROM visit_logs v
                    WHERE v.dealer_id = d.id
                    AND v.employee_id = e.id
                    ORDER BY v.id DESC
                    LIMIT 1
                ) AS visit_id,
                COALESCE(
                    (
                        SELECT status
                        FROM visit_logs v
                        WHERE v.dealer_id = d.id
                        AND v.employee_id = e.id
                        ORDER BY v.id DESC
                        LIMIT 1
                    ),
                    'PENDING'
                ) AS status

            FROM employees e

            JOIN employee_route_assignments era
                ON e.id = era.employee_id

            JOIN routes r
                ON era.route_id = r.id

            JOIN route_dealers rd
                ON r.id = rd.route_id

            JOIN dealers d
                ON rd.dealer_id = d.id

            WHERE e.id = $1
            `,
            [employeeId]
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});

module.exports = router;