// models/MeetLink.js
const mongoose = require("mongoose");

const ParticipantSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  name: String,
  joined: { type: Boolean, default: false },
  invitedSent: { type: Boolean, default: false },
  reminderSent: { type: Boolean, default: false },
});

const MeetLinkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  meetUrl: { type: String, required: true },
  scheduledAt: { type: Date, required: true },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  participants: [ParticipantSchema],
  createdAt: { type: Date, default: Date.now },
});

MeetLinkSchema.index({ scheduledAt: 1 });

module.exports = mongoose.model("MeetLink", MeetLinkSchema);
