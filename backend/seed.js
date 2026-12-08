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

async function upsertDemoAccount({ name, email, role, plainPassword }) {
  if (!plainPassword) {
    console.log(`Skipping ${email}: password env var not set.`);
    return;
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);
  await Customer.findOneAndUpdate(
    { email },
    {
      $set: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
  console.log(`Verified demo account: ${email} (role: ${role})`);
}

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

  await upsertDemoAccount({
    name: 'SwiftParcel Demo Customer',
    email: 'customer@swiftparcel.in',
    role: 'customer',
    plainPassword: process.env.DEMO_CUSTOMER_PASSWORD,
  });

  await upsertDemoAccount({
    name: 'SwiftParcel Demo Agent',
    email: 'agent@swiftparcel.in',
    role: 'agent',
    plainPassword: process.env.DEMO_AGENT_PASSWORD,
  });

  await mongoose.disconnect();
  console.log('Seeding completed cleanly.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
