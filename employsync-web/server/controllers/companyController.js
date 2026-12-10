import Holiday from '../models/Holiday.js';
import Announcement from '../models/Announcement.js';

export const getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find().sort({ date: 1 });
    return res.json(holidays);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createHoliday = async (req, res) => {
  try {
    const { title, date, type = 'public' } = req.body;
    if (!title || !date) {
      return res.status(400).json({ message: 'Title and date are required' });
    }
    const holiday = await Holiday.create({ title, date: new Date(date), type });
    return res.status(201).json(holiday);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteHoliday = async (req, res) => {
  try {
    const deleted = await Holiday.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Holiday not found' });
    }
    return res.json({ message: 'Holiday deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(20);
    return res.json(announcements);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, priority = 'normal' } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const announcement = await Announcement.create({
      title,
      content,
      priority,
      createdBy: req.session.userId,
    });
    return res.status(201).json(announcement);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    return res.json({ message: 'Announcement deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

