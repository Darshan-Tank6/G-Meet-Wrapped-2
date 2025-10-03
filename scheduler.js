// scheduler.js
const cron = require("node-cron");
const MeetLink = require("./models/MeetLink");
const sendMail = require("./mailer");

function fmt(d) {
  return new Date(d).toLocaleString();
}

async function sendInvite(meeting, p) {
  const subject = `[Invite] ${meeting.title} — ${fmt(meeting.scheduledAt)}`;
  const text = `Hello ${p.name || ""},\n\nYou are invited to "${
    meeting.title
  }" at ${fmt(meeting.scheduledAt)}.\nJoin: ${meeting.meetUrl}\n\nThank you.`;
  await sendMail({ to: p.email, subject, text });
}

async function sendReminder(meeting, p) {
  const subject = `[Reminder] ${meeting.title} started at ${fmt(
    meeting.scheduledAt
  )}`;
  const text = `Hello ${p.name || ""},\n\nYou haven't joined "${
    meeting.title
  }" which started at ${fmt(meeting.scheduledAt)}.\nJoin now: ${
    meeting.meetUrl
  }\n\nThis is an automated reminder.`;
  await sendMail({ to: p.email, subject, text });
}

async function runChecks() {
  try {
    const now = new Date();

    // 1) Send invites ~10 minutes before scheduled start (window +/- 45s)
    const inviteWindowStart = new Date(now.getTime() + 10 * 60 * 1000 - 45000);
    const inviteWindowEnd = new Date(now.getTime() + 10 * 60 * 1000 + 45000);

    const toInvite = await MeetLink.find({
      scheduledAt: { $gte: inviteWindowStart, $lte: inviteWindowEnd },
    });

    for (const meeting of toInvite) {
      let mutated = false;
      for (const p of meeting.participants) {
        if (!p.invitedSent) {
          try {
            await sendInvite(meeting, p);
            p.invitedSent = true;
            mutated = true;
          } catch (err) {
            console.error("Invite send error", p.email, err);
          }
        }
      }
      if (mutated) await meeting.save();
    }

    // 2) Send reminders ~5 minutes after scheduled start (window +/- 45s)
    const reminderWindowStart = new Date(now.getTime() - 5 * 60 * 1000 - 45000);
    const reminderWindowEnd = new Date(now.getTime() - 5 * 60 * 1000 + 45000);

    const toRemind = await MeetLink.find({
      scheduledAt: { $gte: reminderWindowStart, $lte: reminderWindowEnd },
    });

    for (const meeting of toRemind) {
      let mutated = false;
      for (const p of meeting.participants) {
        if (!p.joined && !p.reminderSent) {
          try {
            await sendReminder(meeting, p);
            p.reminderSent = true;
            mutated = true;
          } catch (err) {
            console.error("Reminder send error", p.email, err);
          }
        }
      }
      if (mutated) await meeting.save();
    }
  } catch (err) {
    console.error("scheduler run error", err);
  }
}

function startScheduler() {
  // run every minute
  cron.schedule("* * * * *", runChecks, {
    timezone: process.env.SCHEDULER_TZ || "UTC",
  });
  console.log("Scheduler started (every minute)");
}

module.exports = { startScheduler };
