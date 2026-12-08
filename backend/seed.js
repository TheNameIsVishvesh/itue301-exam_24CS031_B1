require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Mumbai Western Express Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Bengaluru Tech Park Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  for (const hubData of SEED_HUBS) {
    await Hub.findOneAndUpdate(
      { name: hubData.name, pincode: hubData.pincode },
      { $setOnInsert: hubData },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`Verified ${SEED_HUBS.length} hubs (idempotent upsert).`);

  // Ensure a default agent account exists for testing AgentPanel and agent routes
  const agentEmail = 'agent@swiftparcel.in';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'SwiftParcel Field Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Created default agent account: agent@swiftparcel.in');
  } else {
    console.log('Default agent account already exists.');
  }

  await mongoose.disconnect();
  console.log('Seeding completed cleanly.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
