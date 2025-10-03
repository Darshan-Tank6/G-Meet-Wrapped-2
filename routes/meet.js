// routes/meet.js
const express = require("express");
const router = express.Router();
const MeetLink = require("../models/MeetLink");

// API: Create
router.post("/create", async (req, res) => {
  const {
    title,
    meetUrl,
    scheduledAt,
    participants = [],
    createdBy,
  } = req.body;
  if (!title || !meetUrl || !scheduledAt) {
    return res.status(400).json({ error: "Missing fields" });
  }
  const meeting = new MeetLink({
    title,
    meetUrl,
    scheduledAt: new Date(scheduledAt),
    createdBy,
    participants,
  });
  await meeting.save();
  res.json(meeting);
});

// API: Upcoming
router.get("/upcoming", async (req, res) => {
  const now = new Date();
  const meetings = await MeetLink.find({ scheduledAt: { $gte: now } }).sort({
    scheduledAt: 1,
  });
  res.json(meetings);
});

// API: Mark joined
router.post("/:id/join", async (req, res) => {
  const { email } = req.body;
  const meeting = await MeetLink.findById(req.params.id);
  if (!meeting) return res.status(404).json({ error: "Not found" });
  const p = meeting.participants.find((x) => x.email === email);
  if (p) p.joined = true;
  await meeting.save();
  res.json({ ok: true });
});

module.exports = router;
