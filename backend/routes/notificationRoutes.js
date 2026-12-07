const express = require("express");
const pool = require("../db");

const {
  authenticateToken,
  requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// GET: Fetch published notifications
router.get("/", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, title, message, category, created_at
      FROM notifications
      WHERE published = TRUE
      ORDER BY created_at DESC
    `);

    res.json({
      notifications: result.rows
    });
  } catch (error) {
    console.error("Fetch notifications error:", error.message);

    res.status(500).json({
      message: "Unable to fetch notifications"
    });
  }
});

// POST: Admin creates a notification
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, message, category } = req.body;

    if (!title || !message || !category) {
      return res.status(400).json({
        message: "Title, message and category are required"
      });
    }

    const allowedCategories = ["Placement", "Result", "Event"];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid notification category"
      });
    }

    const result = await pool.query(
      `INSERT INTO notifications
       (title, message, category, published, created_by)
       VALUES ($1, $2, $3, TRUE, $4)
       RETURNING id, title, message, category, created_at`,
      [title.trim(), message.trim(), category, req.user.id]
    );

    res.status(201).json({
      message: "Notification published successfully",
      notification: result.rows[0]
    });
  } catch (error) {
    console.error("Create notification error:", error.message);

    res.status(500).json({
      message: "Unable to create notification"
    });
  }
});

module.exports = router;