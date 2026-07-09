const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const multer = require("multer");
const path = require("path");

// =========================
// PHOTO UPLOAD CONFIGURATION
// =========================

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "uploads/visits");

    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);

    }

});

const upload = multer({
    storage: storage
});
// ========================================
// CALCULATE DISTANCE BETWEEN TWO LOCATIONS
// ========================================

function calculateDistance(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371000; // meters

  const toRadians = (degree) => {
    return degree * (Math.PI / 180);
  };

  const latitudeDifference = toRadians(lat2 - lat1);

  const longitudeDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latitudeDifference / 2) * Math.sin(latitudeDifference / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) *
      Math.sin(longitudeDifference / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

// =========================
// CHECK-IN
// =========================

router.post("/checkin", async (req, res) => {
  try {
    const { employee_id, dealer_id, employee_latitude, employee_longitude } =
      req.body;

    // =========================
    // VALIDATION
    // =========================

    if (
      !employee_id ||
      !dealer_id ||
      employee_latitude == null ||
      employee_longitude == null
    ) {
      return res.status(400).json({
        message:
          "employee_id, dealer_id, employee_latitude and employee_longitude are required",
      });
    }

    // =========================
    // GET DEALER LOCATION
    // =========================

    const dealerResult = await pool.query(
      `
            SELECT
                latitude,
                longitude

            FROM dealers

            WHERE id = $1
            `,

      [dealer_id],
    );

    if (dealerResult.rows.length === 0) {
      return res.status(404).json({
        message: "Dealer not found",
      });
    }

    const dealer = dealerResult.rows[0];

    // =========================
    // CONVERT COORDINATES
    // =========================

    const employeeLat = Number(employee_latitude);

    const employeeLng = Number(employee_longitude);

    const dealerLat = Number(dealer.latitude);

    const dealerLng = Number(dealer.longitude);
    console.log("employeeLat =", employeeLat);
    console.log("employeeLng =", employeeLng);
    console.log("dealerLat =", dealerLat);
    console.log("dealerLng =", dealerLng);
    // =========================
    // VALIDATE COORDINATES
    // =========================

    if (
      !Number.isFinite(employeeLat) ||
      !Number.isFinite(employeeLng) ||
      !Number.isFinite(dealerLat) ||
      !Number.isFinite(dealerLng)
    ) {
      return res.status(400).json({
        message: "Invalid latitude or longitude",
      });
    }

    // =========================
    // CALCULATE DISTANCE
    // =========================

    const distance = calculateDistance(
      employeeLat,

      employeeLng,

      dealerLat,

      dealerLng,
    );

    console.log("Employee distance from dealer:", distance);

    // =========================
    // CHECK ALLOWED DISTANCE
    // =========================

    const ALLOWED_DISTANCE = 30;

    if (distance > ALLOWED_DISTANCE) {
      return res.status(400).json({
        message: `You are ${Math.round(distance)} meters away from the dealer. Check-in allowed only within ${ALLOWED_DISTANCE} meters.`,

        distance_meters: Math.round(distance),
      });
    }

    // =========================
    // CHECK EXISTING VISIT
    // =========================

    const existingVisit = await pool.query(
      `
                SELECT *

                FROM visit_logs

                WHERE employee_id = $1

                AND status = 'IN_PROGRESS'
                `,

      [employee_id],
    );

    if (existingVisit.rows.length > 0) {
      return res.status(400).json({
        message: "You already have a visit in progress",
      });
    }

    // =========================
    // CHECK DEALER VISITED TODAY
    // =========================

    const alreadyVisitedToday = await pool.query(
      `
                SELECT *

                FROM visit_logs

                WHERE employee_id = $1

                AND dealer_id = $2

                AND visit_date = CURRENT_DATE

                AND status = 'COMPLETED'
                `,

      [employee_id, dealer_id],
    );

    if (alreadyVisitedToday.rows.length > 0) {
      return res.status(400).json({
        message: "Dealer already visited today",
      });
    }

    // =========================
    // CREATE VISIT
    // =========================
    const result = await pool.query(

        `
        INSERT INTO visit_logs
        (
            employee_id,
            dealer_id,
            visit_date,
            start_time,
            latitude,
            longitude,
            status
        )
        VALUES
        (
            $1,
            $2,
            CURRENT_DATE,
            NOW(),
            $3,
            $4,
            'IN_PROGRESS'
        )
        RETURNING *
        `,

        [
            employee_id,
            dealer_id,
            employeeLat,
            employeeLng
        ]

    );

    // =========================
    // SUCCESS RESPONSE
    // =========================

    res.status(201).json({
      message: "Check-in successful",

      distance_meters: Math.round(distance),

      visit: result.rows[0],
    });
  } catch (error) {
    console.error("Check-in Error:", error);

    res.status(500).json({
      error: error.message,
    });
  }
});
// =========================
// UPLOAD VISIT PHOTO
// =========================

router.post(
    "/upload-photo",
    upload.single("photo"),
    async (req, res) => {

        try {

            const { visit_id } = req.body;

            if (!visit_id) {

                return res.status(400).json({
                    message: "visit_id is required"
                });

            }

            if (!req.file) {

                return res.status(400).json({
                    message: "Photo is required"
                });

            }


            // Check visit exists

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


            // Photo allowed only for active visit

            if (visit.status !== "IN_PROGRESS") {

                return res.status(400).json({
                    message: "Photo can only be uploaded for an active visit"
                });

            }


            const photoPath =
                `/uploads/visits/${req.file.filename}`;


            // Save photo path

            const updateResult = await pool.query(
                `
                UPDATE visit_logs

                SET photo_path = $1

                WHERE id = $2

                RETURNING *
                `,
                [
                    photoPath,
                    visit_id
                ]
            );


            res.json({

                message: "Photo uploaded successfully",

                visit: updateResult.rows[0]

            });


        } catch (error) {

            console.error(
                "Photo Upload Error:",
                error
            );


            res.status(500).json({
                error: error.message
            });

        }

    }
);
// =========================
// CHECK-OUT
// =========================

router.post("/checkout", async (req, res) => {
  try {
    const {
      visit_id,

      collection_amount,

      remarks,
    } = req.body;

    // =========================
    // VALIDATION
    // =========================

    if (!visit_id) {
      return res.status(400).json({
        message: "visit_id is required",
      });
    }

    // =========================
    // GET VISIT
    // =========================

    const visitResult = await pool.query(
      `
                SELECT *

                FROM visit_logs

                WHERE id = $1
                `,

      [visit_id],
    );

    if (visitResult.rows.length === 0) {
      return res.status(404).json({
        message: "Visit not found",
      });
    }

    const visit = visitResult.rows[0];

    // =========================
    // PREVENT DOUBLE CHECKOUT
    // =========================

    if (visit.status === "COMPLETED") {
      return res.status(400).json({
        message: "Visit already completed",
      });
    }

    // =========================
    // VERIFY VISIT STATUS
    // =========================

    if (visit.status !== "IN_PROGRESS") {
      return res.status(400).json({
        message: "Visit is not currently in progress",
      });
    }

    // =========================
    // CALCULATE DURATION
    // =========================

    const durationResult = await pool.query(
      `
                SELECT

                    FLOOR(

                        EXTRACT(

                            EPOCH FROM
                            (NOW() - start_time)

                        ) / 60

                    ) AS duration_minutes

                FROM visit_logs

                WHERE id = $1
                `,

      [visit_id],
    );

    const duration = parseInt(durationResult.rows[0].duration_minutes);

    // =========================
    // MINIMUM 20 MINUTE RULE
    // =========================

    if (duration < 20) {
      return res.status(400).json({
        message: "Minimum 20 minutes required",

        duration_minutes: duration,

        remaining_minutes: 20 - duration,
      });
    }

    // =========================
    // COMPLETE VISIT
    // =========================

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

      [collection_amount || 0, remarks || "", duration, visit_id],
    );

    const updatedVisit = updateResult.rows[0];

    // =========================
    // SUCCESS RESPONSE
    // =========================

    res.json({
      message: "Visit completed successfully",

      duration_minutes: updatedVisit.duration_minutes,

      visit: updatedVisit,
    });
  } catch (error) {
    console.error("Checkout Error:", error);

    res.status(500).json({
      error: error.message,
    });
  }
});

// =========================
// GET ALL VISITS
// =========================

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `
                SELECT

                    v.id,

                    v.employee_id,

                    v.dealer_id,

                    e.name AS employee_name,

                    d.dealer_name,

                    v.visit_date,

                    v.start_time,

                    v.end_time,

                    v.duration_minutes,

                    v.collection_amount,

                    v.remarks,

                    v.status

                FROM visit_logs v

                JOIN employees e

                    ON v.employee_id = e.id

                JOIN dealers d

                    ON v.dealer_id = d.id

                ORDER BY v.id DESC
                `,
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get Visits Error:", error);

    res.status(500).json({
      error: error.message,
    });
  }
});

module.exports = router;
