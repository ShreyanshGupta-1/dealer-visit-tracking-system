// const express = require("express");
// const router = express.Router();
// const pool = require("../config/db");

// router.post("/checkin", async (req, res) => {
//     try {

//         const { employee_id, dealer_id } = req.body;

//         const result = await pool.query(
//             `INSERT INTO visit_logs
//             (
//                 employee_id,
//                 dealer_id,
//                 visit_date,
//                 start_time,
//                 status
//             )
//             VALUES
//             (
//                 $1,
//                 $2,
//                 CURRENT_DATE,
//                 NOW(),
//                 'IN_PROGRESS'
//             )
//             RETURNING *`,
//             [employee_id, dealer_id]
//         );

//         res.status(201).json(result.rows[0]);

//     } catch (error) {

//         res.status(500).json({
//             error: error.message
//         });

//     }
// });
// router.post("/checkout", async (req, res) => {
//     try {

//         const {
//             visit_id,
//             collection_amount,
//             remarks
//         } = req.body;

//         const visitResult = await pool.query(
//             `
//             SELECT *
//             FROM visit_logs
//             WHERE id = $1
//             `,
//             [visit_id]
//         );

//         if (visitResult.rows.length === 0) {
//             return res.status(404).json({
//                 message: "Visit not found"
//             });
//         }

//         const durationResult = await pool.query(
//             `
//             SELECT
//                 FLOOR(
//                     EXTRACT(EPOCH FROM (NOW() - start_time)) / 60
//                 ) AS duration_minutes
//             FROM visit_logs
//             WHERE id = $1
//             `,
//             [visit_id]
//         );
//         if (visitResult.rows[0].status === "COMPLETED") {
//             return res.status(400).json({
//                 message: "Visit already completed"
//             });
//         }
//         const duration =
//             parseInt(durationResult.rows[0].duration_minutes);

//         if (duration < 20) {
//             return res.status(400).json({
//                 message: "Minimum 20 minutes required",
//                 duration_minutes: duration
//             });
//         }
//         const updateResult = await pool.query(
//             `
//             UPDATE visit_logs
//             SET
//                 end_time = NOW(),
//                 collection_amount = $1,
//                 remarks = $2,
//                 duration_minutes = $3,
//                 status = 'COMPLETED'
//             WHERE id = $4
//             RETURNING *
//             `,
//             [
//                 collection_amount,
//                 remarks,
//                 duration,
//                 visit_id
//             ]
//         );

//         const updatedVisit = updateResult.rows[0];
//         res.json({
//             message: "Visit completed successfully",
//             duration_minutes:
//                 updatedVisit.duration_minutes,
//             visit: updatedVisit
//         });

//     } catch (error) {

//         res.status(500).json({
//             error: error.message
//         });

//     }
// });
// module.exports = router;
const express = require("express");
const router = express.Router();
const pool = require("../config/db");


// =========================
// CHECK-IN
// =========================

router.post("/checkin", async (req, res) => {
    try {

        const { employee_id, dealer_id } = req.body;

        // Validation
        if (!employee_id || !dealer_id) {
            return res.status(400).json({
                message: "employee_id and dealer_id are required"
            });
        }
        const alreadyVisitedToday = await pool.query(
            `
            SELECT *
            FROM visit_logs
            WHERE employee_id = $1
            AND dealer_id = $2
            AND visit_date = CURRENT_DATE
            `,
            [employee_id, dealer_id]
        );

        if (alreadyVisitedToday.rows.length > 0) {
            return res.status(400).json({
                message: "Dealer already visited today"
            });
        }
        // Prevent duplicate check-in
        const existingVisit = await pool.query(
            `
            SELECT *
            FROM visit_logs
            WHERE employee_id = $1
            AND dealer_id = $2
            AND status = 'IN_PROGRESS'
            `,
            [employee_id, dealer_id]
        );

        if (existingVisit.rows.length > 0) {
            return res.status(400).json({
                message: "Visit already in progress"
            });
        }

        const result = await pool.query(
            `
            INSERT INTO visit_logs
            (
                employee_id,
                dealer_id,
                visit_date,
                start_time,
                status
            )
            VALUES
            (
                $1,
                $2,
                CURRENT_DATE,
                NOW(),
                'IN_PROGRESS'
            )
            RETURNING *
            `,
            [employee_id, dealer_id]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});


// =========================
// CHECK-OUT
// =========================

router.post("/checkout", async (req, res) => {
    try {

        const {
            visit_id,
            collection_amount,
            remarks
        } = req.body;

        // Validation
        if (!visit_id) {
            return res.status(400).json({
                message: "visit_id is required"
            });
        }

        const visitResult = await pool.query(
            `
            SELECT *
            FROM visit_logs
            WHERE id = $1
            `,
            [visit_id]
        );

        if (visitResult.rows.length === 0) {
            return res.status(404).json({
                message: "Visit not found"
            });
        }

        const visit = visitResult.rows[0];

        // Prevent double checkout
        if (visit.status === "COMPLETED") {
            return res.status(400).json({
                message: "Visit already completed"
            });
        }

        // Calculate duration
        const durationResult = await pool.query(
            `
            SELECT
                FLOOR(
                    EXTRACT(EPOCH FROM (NOW() - start_time)) / 60
                ) AS duration_minutes
            FROM visit_logs
            WHERE id = $1
            `,
            [visit_id]
        );

        const duration =
            parseInt(durationResult.rows[0].duration_minutes);

        // 20-minute rule
        if (duration < 20) {
            return res.status(400).json({
                message: "Minimum 20 minutes required",
                duration_minutes: duration
            });
        }

        // Complete visit
        const updateResult = await pool.query(
            `
            UPDATE visit_logs
            SET
                end_time = NOW(),
                collection_amount = $1,
                remarks = $2,
                duration_minutes = $3,
                status = 'COMPLETED'
            WHERE id = $4
            RETURNING *
            `,
            [
                collection_amount,
                remarks,
                duration,
                visit_id
            ]
        );

        const updatedVisit = updateResult.rows[0];

        res.json({
            message: "Visit completed successfully",
            duration_minutes: updatedVisit.duration_minutes,
            visit: updatedVisit
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});
router.get("/", async (req, res) => {
    try {

        const result = await pool.query(
            `
            SELECT
                v.id,
                e.name AS employee_name,
                d.dealer_name,
                v.visit_date,
                v.start_time,
                v.end_time,
                v.duration_minutes,
                v.collection_amount,
                v.status
            FROM visit_logs v
            JOIN employees e
                ON v.employee_id = e.id
            JOIN dealers d
                ON v.dealer_id = d.id
            ORDER BY v.id DESC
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