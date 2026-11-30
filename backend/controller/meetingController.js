import Meeting from "../model/Meeting.js";
import { notifyUsers } from "../services/pushNotifications.js";

const finalReminderMs = 30 * 60 * 1000;
const defaultMeetingPageSize = 20;

function parseMeetingDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getMeetingMessage(meeting) {
  return [
    "Client: " + meeting.client,
    "When: " + new Date(meeting.scheduledAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    "Where: " + meeting.location,
    "Purpose: " + meeting.purpose,
  ].join(" · ");
}

export async function listMeetings(req, res) {
  const now = new Date();
  const history = req.query.view === "history";
  const filter = {
    createdBy: req.user.id,
    scheduledAt: history ? { $lt: now } : { $gte: now },
  };
  const requestedPage = Number.parseInt(req.query.page, 10);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(req.query.pageSize, 10) || defaultMeetingPageSize));
  const pageRequested = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const total = await Meeting.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageRequested, pages);
  const meetings = await Meeting.find(filter)
    .sort({ scheduledAt: history ? -1 : 1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize);
  res.json({ meetings, page, pages, total, pageSize });
}

export async function createMeeting(req, res) {
  const client = String(req.body.client || "").trim();
  const location = String(req.body.location || "").trim();
  const purpose = String(req.body.purpose || "").trim();
  const scheduledAt = parseMeetingDate(req.body.scheduledAt);

  if (!client || !location || !purpose || !scheduledAt) {
    return res.status(400).json({
      message: "Enter a valid meeting date, time, client, location, and purpose.",
    });
  }
  if (scheduledAt <= new Date()) {
    return res.status(400).json({ message: "Choose a future meeting date and time." });
  }

  const meeting = await Meeting.create({
    scheduledAt,
    client,
    location,
    purpose,
    createdBy: req.user.id,
    notifyUsers: [req.user.id],
  });

  if (scheduledAt.getTime() - Date.now() <= finalReminderMs) {
    meeting.remindersSent.push("30m");
    await meeting.save();
    await notifyUsers([req.user.id], {
      kind: "meeting-reminder",
      title: "Final meeting reminder",
      message: getMeetingMessage(meeting),
      meeting: meeting._id,
      pushBody: "Final reminder: " + client + " meeting starts soon.",
      tag: "meeting-final-" + meeting._id,
    });
  }

  res.status(201).json(meeting);
}

export async function updateMeeting(req, res) {
  const meeting = await Meeting.findOne({ _id: req.params.id, createdBy: req.user.id });
  if (!meeting) return res.status(404).json({ message: "Meeting not found." });

  const client = String(req.body.client || "").trim();
  const location = String(req.body.location || "").trim();
  const purpose = String(req.body.purpose || "").trim();
  const scheduledAt = parseMeetingDate(req.body.scheduledAt);
  if (!client || !location || !purpose || !scheduledAt) {
    return res.status(400).json({
      message: "Enter a valid meeting date, time, client, location, and purpose.",
    });
  }
  if (scheduledAt <= new Date()) {
    return res.status(400).json({ message: "Choose a future meeting date and time." });
  }

  const scheduleChanged = meeting.scheduledAt.getTime() !== scheduledAt.getTime();
  meeting.client = client;
  meeting.location = location;
  meeting.purpose = purpose;
  meeting.scheduledAt = scheduledAt;
  meeting.notifyUsers = [meeting.createdBy];
  if (scheduleChanged) {
    meeting.remindersSent = [];
    meeting.remindersStartAt = new Date();
  }
  await meeting.save();

  if (scheduleChanged && scheduledAt.getTime() - Date.now() <= finalReminderMs) {
    meeting.remindersSent.push("30m");
    await meeting.save();
    await notifyUsers([req.user.id], {
      kind: "meeting-reminder",
      title: "Final meeting reminder",
      message: getMeetingMessage(meeting),
      meeting: meeting._id,
      pushBody: "Final reminder: " + client + " meeting starts soon.",
      tag: "meeting-final-" + meeting._id,
    });
  }
  res.json(meeting);
}

export async function deleteMeeting(req, res) {
  const meeting = await Meeting.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
  if (!meeting) return res.status(404).json({ message: "Meeting not found." });
  res.json({ ok: true });
}
