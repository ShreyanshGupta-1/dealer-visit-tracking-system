const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");
// ========================
// Add Employee
// ========================
router.post("/", async (req, res) => {

    try {

        const {
            name,
            mobile,
            email,
            password,
            designation,
            route_id,
            status
        } = req.body;

        const result = await pool.query(
            `
            INSERT INTO employees
            (
                name,
                mobile,
                email,
                password,
                designation,
                route_id,
                status,
                role
            )
            VALUES($1,$2,$3,$4,$5,$6,$7,'EMPLOYEE')
            RETURNING *
            `,
            [
                name,
                mobile,
                email,
                password,
                designation,
                route_id,
                status
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


// ========================
// Get Employees
// ========================
router.get("/", auth, async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT

                employees.id,

                employees.name,

                employees.mobile,

                employees.email,

                employees.designation,

                employees.route_id,

                employees.status,

                employees.role,

                routes.route_name

            FROM employees

            LEFT JOIN routes
            ON employees.route_id = routes.id

            WHERE employees.role = 'EMPLOYEE'

            ORDER BY employees.id;
            `
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
// ========================
// Update Employee
// ========================
router.put("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            mobile,
            email,
            password,
            designation,
            route_id,
            status
        } = req.body;

        let query;
        let values;

        if (password) {

            query = `
                UPDATE employees
                SET
                    name = $1,
                    mobile = $2,
                    email = $3,
                    password = $4,
                    designation = $5,
                    route_id = $6,
                    status = $7
                WHERE id = $8
                RETURNING *
            `;

            values = [
                name,
                mobile,
                email,
                password,
                designation,
                route_id,
                status,
                id
            ];

        } else {

            query = `
                UPDATE employees
                SET
                    name = $1,
                    mobile = $2,
                    email = $3,
                    designation = $4,
                    route_id = $5,
                    status = $6
                WHERE id = $7
                RETURNING *
            `;

            values = [
                name,
                mobile,
                email,
                designation,
                route_id,
                status,
                id
            ];

        }

        const result = await pool.query(query, values);

        res.json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
// ========================
// Delete Employee
// ========================
router.delete("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            "DELETE FROM employees WHERE id = $1",
            [id]
        );

        res.json({
            message: "Employee Deleted Successfully"
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
module.exports = router;