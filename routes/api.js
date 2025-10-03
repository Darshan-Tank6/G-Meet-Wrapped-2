// routes/api.js
const express = require("express");
const router = express.Router();
const MeetLink = require("../models/MeetLink");

// Create meeting (user-specific)
router.post("/meetings", async (req, res) => {
  try {
    const { title, meetUrl, scheduledAt, participants = [] } = req.body;
    if (!title || !meetUrl || !scheduledAt)
      return res.status(400).json({ error: "Missing fields" });

    const meeting = new MeetLink({
      title,
      meetUrl,
      scheduledAt: new Date(scheduledAt),
      createdBy: req.user._id,
      participants: participants.map((p) => ({ email: p.email, name: p.name })),
    });

    await meeting.save();
    res.json(meeting);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Get meetings for current user (upcoming + past optionally)
router.get("/meetings", async (req, res) => {
  const meetings = await MeetLink.find({ createdBy: req.user._id }).sort({
    scheduledAt: 1,
  });
  res.json(meetings);
});

// Mark participant joined (any user can call but meeting must belong to creator)
router.post("/meetings/:id/join", async (req, res) => {
  try {
    const meeting = await MeetLink.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: "Not found" });

    // restrict: only creator of meeting or participant themselves can mark joined
    const userIsCreator =
      meeting.createdBy.toString() === req.user._id.toString();
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "email required" });
    const participant = meeting.participants.find(
      (p) => p.email.toLowerCase() === email.toLowerCase()
    );
    if (!participant)
      return res.status(404).json({ error: "participant not found" });

    // allow marking if creator or the same email user (best-effort)
    if (
      !userIsCreator &&
      req.user.email.toLowerCase() !== email.toLowerCase()
    ) {
      return res.status(403).json({ error: "forbidden" });
    }

    participant.joined = true;
    await meeting.save();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
