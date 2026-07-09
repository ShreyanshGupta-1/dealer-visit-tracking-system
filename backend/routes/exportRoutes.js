const express = require("express");
const ExcelJS = require("exceljs");

const router = express.Router();
const pool = require("../config/db");
function styleWorksheet(sheet) {

    const headerRow = sheet.getRow(1);

    headerRow.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
        size: 12
    };

    headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "1E40AF" }
    };

    headerRow.alignment = {
        horizontal: "center",
        vertical: "middle"
    };

    headerRow.height = 25;
    sheet.eachRow((row) => {

    row.eachCell((cell) => {

        cell.border = {

            top: { style: "thin" },

            left: { style: "thin" },

            bottom: { style: "thin" },

            right: { style: "thin" }

        };

    });

});
}

router.get("/excel", async (req, res) => {

    try {

        const workbook = new ExcelJS.Workbook();

        workbook.creator = "SNG Dealer Management System";
        workbook.created = new Date();

        // Dashboard Sheet
        styleWorksheet(dashboardSheet);
        const dashboardSheet = workbook.addWorksheet("Dashboard");

        dashboardSheet.columns = [
            { header: "Metric", key: "metric", width: 30 },
            { header: "Value", key: "value", width: 20 }
        ];

        const stats = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM employees WHERE role='EMPLOYEE') AS total_employees,
                (SELECT COUNT(*) FROM dealers) AS total_dealers,
                (SELECT COUNT(*) FROM routes) AS total_routes,
                (
                    SELECT COALESCE(SUM(collection_amount),0)
                    FROM visit_logs
                    WHERE status='COMPLETED'
                ) AS total_collection
        `);

        dashboardSheet.addRow({
            metric: "Total Employees",
            value: stats.rows[0].total_employees
        });

        dashboardSheet.addRow({
            metric: "Total Dealers",
            value: stats.rows[0].total_dealers
        });

        dashboardSheet.addRow({
            metric: "Total Routes",
            value: stats.rows[0].total_routes
        });

        dashboardSheet.addRow({
            metric: "Total Collection",
            value: stats.rows[0].total_collection
        });
        // Employee Report Sheet
        styleWorksheet(employeeSheet);
        const employeeSheet = workbook.addWorksheet("Employee Report");

        employeeSheet.columns = [
            { header: "Employee", key: "employee", width: 25 },
            { header: "Assigned Dealers", key: "assigned", width: 20 },
            { header: "Visited Dealers", key: "visited", width: 20 },
            { header: "Missed Dealers", key: "missed", width: 20 },
            { header: "Collection", key: "collection", width: 20 }
        ];

        const employeeReport = await pool.query(`
            SELECT
                e.name AS employee_name,

                COUNT(DISTINCT rd.dealer_id) AS assigned_dealers,

                COUNT(
                    DISTINCT CASE
                        WHEN v.status='COMPLETED'
                        THEN v.dealer_id
                    END
                ) AS visited_dealers,

                COUNT(DISTINCT rd.dealer_id)
                -
                COUNT(
                    DISTINCT CASE
                        WHEN v.status='COMPLETED'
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

            WHERE e.role='EMPLOYEE'

            GROUP BY e.id,e.name

            ORDER BY e.id
        `);

        employeeReport.rows.forEach((emp) => {

            employeeSheet.addRow({

                employee: emp.employee_name,

                assigned: emp.assigned_dealers,

                visited: emp.visited_dealers,

                missed: emp.missed_dealers,

                collection: emp.total_collection

            });

        });
        // Dealer Report Sheet
        styleWorksheet(dealerSheet);
        const dealerSheet = workbook.addWorksheet("Dealer Report");

        dealerSheet.columns = [
            { header: "Dealer", key: "dealer", width: 30 },
            { header: "Total Visits", key: "visits", width: 20 },
            { header: "Collection", key: "collection", width: 20 }
        ];

        const dealerReport = await pool.query(`
            SELECT

                d.dealer_name,

                COUNT(v.id) AS total_visits,

                COALESCE(SUM(v.collection_amount),0) AS total_collection

            FROM dealers d

            LEFT JOIN visit_logs v
                ON d.id = v.dealer_id
                AND v.status='COMPLETED'

            GROUP BY
                d.id,
                d.dealer_name

            ORDER BY
                total_collection DESC;
        `);

        dealerReport.rows.forEach((dealer) => {

            dealerSheet.addRow({

                dealer: dealer.dealer_name,

                visits: dealer.total_visits,

                collection: dealer.total_collection

            });

        });
        // Route Report Sheet
        styleWorksheet(routeSheet);
        const routeSheet = workbook.addWorksheet("Route Report");

        routeSheet.columns = [
            { header: "Route", key: "route", width: 20 },
            { header: "City", key: "city", width: 20 },
            { header: "Dealers", key: "dealers", width: 20 },
            { header: "Visits", key: "visits", width: 20 },
            { header: "Collection", key: "collection", width: 20 }
        ];

        const routeReport = await pool.query(`
            SELECT

                r.route_name,

                r.city,

                COUNT(DISTINCT rd.dealer_id) AS total_dealers,

                COUNT(DISTINCT v.id) AS total_visits,

                COALESCE(SUM(v.collection_amount),0) AS total_collection

            FROM routes r

            LEFT JOIN route_dealers rd
                ON r.id = rd.route_id

            LEFT JOIN visit_logs v
                ON rd.dealer_id = v.dealer_id
                AND v.status='COMPLETED'

            GROUP BY
                r.id,
                r.route_name,
                r.city

            ORDER BY
                total_collection DESC;
        `);

        routeReport.rows.forEach((route) => {

            routeSheet.addRow({

                route: route.route_name,

                city: route.city,

                dealers: route.total_dealers,

                visits: route.total_visits,

                collection: route.total_collection

            });

        });
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=Reports.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();

    }

    catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }

});

module.exports = router;