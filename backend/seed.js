require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const SEED_HUBS = [
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Rajkot Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hub of SEED_HUBS) {
      await Hub.updateOne(
        { name: hub.name, pincode: hub.pincode },
        { $setOnInsert: hub },
        { upsert: true }
      );
    }

    const total = await Hub.countDocuments();
    console.log(`Hub seed completed. Total hubs in database: ${total}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seedHubs();
