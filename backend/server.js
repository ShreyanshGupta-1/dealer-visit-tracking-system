const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");
const dealerRoutes = require("./routes/dealerRoutes");
const routeRoutes = require("./routes/routeRoutes");
const routeDealerRoutes = require("./routes/routeDealerRoutes");
const employeeRouteAssignmentRoutes = require("./routes/employeeRouteAssignmentRoutes");
const todayRouteRoutes = require("./routes/todayRouteRoutes");
const visitRoutes = require("./routes/visitRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "Database Connected",
            time: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.use("/employees", employeeRoutes);
app.use("/dealers", dealerRoutes);
app.use("/routes", routeRoutes);
app.use("/route-dealers", routeDealerRoutes);
app.use("/employee-route-assignments", employeeRouteAssignmentRoutes);
app.use("/employees", todayRouteRoutes);
app.use("/visits", visitRoutes);
app.use("/reports", reportRoutes);

app.listen(5000, () => {
    console.log("Server running on port 5000");
});