/**
 * Seed script — populates the database with sample data for development/testing.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Category = require('../models/Category');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Message = require('../models/Message');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Event.deleteMany({}),
    Registration.deleteMany({}),
    Message.deleteMany({}),
  ]);

  console.log('Creating users...');
  // Passwords are hashed automatically via the User model's pre-save hook
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@eventpulse.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '01000000000',
  });

  const attendee1 = await User.create({
    name: 'Ahmed Hassan',
    email: 'ahmed@example.com',
    password: 'Attendee@123',
    role: 'attendee',
    phone: '01011111111',
  });

  const attendee2 = await User.create({
    name: 'Sara Mostafa',
    email: 'sara@example.com',
    password: 'Attendee@123',
    role: 'attendee',
    phone: '01022222222',
  });

  console.log('Creating categories...');
  const [tech, business, music] = await Category.insertMany([
    { name: 'Technology', description: 'Tech talks, workshops and hackathons' },
    { name: 'Business', description: 'Networking and business conferences' },
    { name: 'Music', description: 'Concerts and live performances' },
  ]);

  console.log('Creating events...');
  const event1 = await Event.create({
    title: 'Node.js & Express Bootcamp',
    description: 'A hands-on workshop covering REST API development with Node.js and Express.',
    category: tech._id,
    organizer: admin._id,
    city: 'Cairo',
    location: 'Smart Village, Building 12',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    capacity: 3,
    freeTime: { start: '10:00', end: '16:00' },
    status: 'upcoming',
  });

  const event2 = await Event.create({
    title: 'Startup Networking Night',
    description: 'Meet founders, investors and business leaders in an evening of networking.',
    category: business._id,
    organizer: admin._id,
    city: 'Alexandria',
    location: 'Bibliotheca Alexandrina Hall',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    capacity: 50,
    freeTime: { start: '18:00', end: '22:00' },
    status: 'upcoming',
  });

  const event3 = await Event.create({
    title: 'Summer Music Festival',
    description: 'Live performances from local and regional bands.',
    category: music._id,
    organizer: admin._id,
    city: 'Cairo',
    location: 'Cairo Festival City Grounds',
    date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    capacity: 200,
    status: 'upcoming',
  });

  console.log('Creating registrations...');
  await Registration.create({ user: attendee1._id, event: event1._id });
  await Registration.create({ user: attendee2._id, event: event1._id });
  await Event.findByIdAndUpdate(event1._id, { $inc: { registeredCount: 2 } });

  await Registration.create({ user: attendee1._id, event: event3._id });
  await Event.findByIdAndUpdate(event3._id, { $inc: { registeredCount: 1 } });

  console.log('Creating sample announcement...');
  await Message.create({
    event: event1._id,
    sender: admin._id,
    senderRole: 'admin',
    message: 'Welcome! Please arrive 15 minutes early for check-in.',
  });

  console.log('Seed data created successfully:');
  console.log(`  Users: admin@eventpulse.com / Admin@123 (admin)`);
  console.log(`         ahmed@example.com / Attendee@123 (attendee)`);
  console.log(`         sara@example.com / Attendee@123 (attendee)`);
  console.log(`  Categories: ${tech.name}, ${business.name}, ${music.name}`);
  console.log(`  Events: ${event1.title}, ${event2.title}, ${event3.title}`);

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
