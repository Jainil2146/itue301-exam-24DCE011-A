require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Nair',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    const existingDoctorCount = await Doctor.countDocuments();
    if (existingDoctorCount === 0) {
      await Doctor.insertMany(SEED_DOCTORS);
      console.log(`Seeded ${SEED_DOCTORS.length} doctors`);
    } else {
      console.log(`Doctors already exist (${existingDoctorCount}), skipping doctor insert`);
    }

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const passwordHash = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: passwordHash,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor login user: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor login user already exists');
    }

    const patientEmail = 'patient@medislot.com';
    const existingPatientUser = await User.findOne({ email: patientEmail });
    if (!existingPatientUser) {
      const passwordHash = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Aarav Desai',
        email: patientEmail,
        password: passwordHash,
        phone: '9123456780',
        role: 'patient',
      });
      console.log('Seeded patient login user: patient@medislot.com / Patient@123');
    } else {
      console.log('Patient login user already exists');
    }

    await mongoose.disconnect();
    console.log('Seeding complete');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
