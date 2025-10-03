// routes/pages.js
const express = require("express");
const router = express.Router();
const MeetLink = require("../models/MeetLink");

// list meetings for logged-in user
router.get("/meetings", async (req, res) => {
  const meetings = await MeetLink.find({ createdBy: req.user._id }).sort({
    scheduledAt: 1,
  });
  res.render("meetings", { title: "Meetings", meetings, user: req.user });
});

// create meeting form
router.get("/meetings/create", (req, res) => {
  res.render("createMeeting", { title: "Create Meeting", user: req.user });
});

// handle create form
router.post("/meetings/create", async (req, res) => {
  const { title, meetUrl, scheduledAt, participants } = req.body;
  const participantsArr = participants ? Object.values(participants) : [];
  const meet = new (require("../models/MeetLink"))({
    title,
    meetUrl,
    scheduledAt: new Date(scheduledAt),
    createdBy: req.user._id,
    participants: participantsArr.map((p) => ({
      email: p.email,
      name: p.name,
    })),
  });
  await meet.save();
  res.redirect("/meetings");
});

// mark joined (form button)
router.post("/meetings/:id/join", async (req, res) => {
  const { id } = req.params;
  const { email } = req.body;
  const meeting = await MeetLink.findById(id);
  if (!meeting) return res.redirect("/meetings");
  // only creator or same email may mark
  if (
    meeting.createdBy.toString() !== req.user._id.toString() &&
    req.user.email.toLowerCase() !== email.toLowerCase()
  ) {
    return res.redirect("/meetings");
  }
  const p = meeting.participants.find(
    (x) => x.email.toLowerCase() === email.toLowerCase()
  );
  if (p) p.joined = true;
  await meeting.save();
  res.redirect("/meetings");
});

module.exports = router;
