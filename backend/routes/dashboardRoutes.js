const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/stats", async (req, res) => {

    try {

        const totalEmployees = await pool.query(`
            SELECT COUNT(*) AS total
            FROM employees
            WHERE role = 'EMPLOYEE'
        `);

        const totalDealers = await pool.query(`
            SELECT COUNT(*) AS total
            FROM dealers
        `);

        const totalRoutes = await pool.query(`
            SELECT COUNT(*) AS total
            FROM routes
        `);

        const totalCollection = await pool.query(`
            SELECT
                COALESCE(SUM(collection_amount),0) AS total
            FROM visit_logs
            WHERE status = 'COMPLETED'
        `);

        const completedVisits = await pool.query(`
            SELECT COUNT(*) AS total
            FROM visit_logs
            WHERE status = 'COMPLETED'
        `);

        const uniqueDealersVisited = await pool.query(`
            SELECT COUNT(DISTINCT dealer_id) AS total
            FROM visit_logs
            WHERE status='COMPLETED'
        `);

        const pendingVisits = await pool.query(`
            SELECT COUNT(*) AS total
            FROM visit_logs
            WHERE status IN ('PENDING','IN_PROGRESS')
        `);
        const missedVisits = await pool.query(`
            SELECT COUNT(*) AS total
            FROM route_dealers rd
            WHERE rd.dealer_id NOT IN (
                SELECT DISTINCT dealer_id
                FROM visit_logs
                WHERE status = 'COMPLETED'
            )
        `);

        res.json({

            totalEmployees: Number(totalEmployees.rows[0].total),

            totalDealers: Number(totalDealers.rows[0].total),

            totalRoutes: Number(totalRoutes.rows[0].total),

            totalCollection: Number(totalCollection.rows[0].total),

            completedVisits: Number(completedVisits.rows[0].total),

            uniqueDealersVisited: Number(uniqueDealersVisited.rows[0].total),

            pendingVisits: Number(pendingVisits.rows[0].total),

            missedVisits: Number(missedVisits.rows[0].total)

        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
router.get("/employees", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT

                e.id,

                e.name AS employee_name,

                (
                    SELECT COUNT(DISTINCT rd.dealer_id)
                    FROM employee_route_assignments era
                    JOIN route_dealers rd
                        ON era.route_id = rd.route_id
                    WHERE era.employee_id = e.id
                ) AS assigned_dealers,

                (
                    SELECT COUNT(DISTINCT vl.dealer_id)
                    FROM visit_logs vl
                    WHERE vl.employee_id = e.id
                    AND vl.status = 'COMPLETED'
                ) AS completed_visits,

                (
                    SELECT COALESCE(SUM(vl.collection_amount),0)
                    FROM visit_logs vl
                    WHERE vl.employee_id = e.id
                    AND vl.status = 'COMPLETED'
                ) AS total_collection

            FROM employees e

            WHERE e.role = 'EMPLOYEE'

            ORDER BY total_collection DESC;
        `);

        res.json(result.rows);

    }

    catch(error){

        res.status(500).json({
            error:error.message
        });

    }

});
router.get("/employees/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(

            `
            SELECT

                e.id,

                e.name,

                e.email,

                e.designation,

                (
                    SELECT COUNT(DISTINCT rd.dealer_id)

                    FROM employee_route_assignments era

                    JOIN route_dealers rd

                    ON era.route_id = rd.route_id

                    WHERE era.employee_id = e.id

                ) AS assigned_dealers,

                (
                    SELECT COUNT(DISTINCT dealer_id)

                    FROM visit_logs

                    WHERE employee_id = e.id

                    AND status='COMPLETED'

                ) AS completed_visits,

                (
                    SELECT COUNT(DISTINCT dealer_id)

                    FROM visit_logs

                    WHERE employee_id = e.id

                    AND status!='COMPLETED'

                ) AS pending_visits,

                (
                    SELECT COALESCE(SUM(collection_amount),0)

                    FROM visit_logs

                    WHERE employee_id=e.id

                    AND status='COMPLETED'

                ) AS total_collection

            FROM employees e

            WHERE e.id=$1

            `,
            [id]

        );
        const dealers = await pool.query(

        `
        SELECT

            d.id,

            d.dealer_name,

            r.route_name

        FROM employee_route_assignments era

        JOIN routes r
        ON era.route_id = r.id

        JOIN route_dealers rd
        ON rd.route_id = r.id

        JOIN dealers d
        ON d.id = rd.dealer_id

        WHERE era.employee_id = $1

        ORDER BY d.dealer_name;

        `,
        [id]

        );
        const visitHistory = await pool.query(

        `
        SELECT

            d.dealer_name,

            vl.visit_date,

            vl.status,

            COALESCE(vl.collection_amount,0) AS collection_amount,

            vl.remarks

        FROM visit_logs vl

        JOIN dealers d
        ON d.id = vl.dealer_id

        WHERE vl.employee_id = $1

        ORDER BY vl.visit_date DESC,
                vl.start_time DESC;

        `,
        [id]

        );
        res.json({

            ...result.rows[0],

            dealers: dealers.rows,
            visitHistory: visitHistory.rows

        });

    }

    catch(error){

        res.status(500).json({
            error:error.message
        });

    }

});
module.exports = router;