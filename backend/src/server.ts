import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

import { User, Course } from './models/db';
import progressRouter from './routes/progress';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edunest';
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-antigravity-token-key-12345';

// Middleware
app.use(cors());
app.use(compression());
app.use(express.json());

// Helper function to hash passwords securely using PBKDF2
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Initial seed courses data (inserted into MongoDB if empty)
const SEED_COURSES = [
  {
    id: 'mdcat-biology',
    title: 'MDCAT Biology Masterclass',
    description: 'Master Cell Biology, Genetics, and Human Physiology with structured practice questions for national medical entrance tests.',
    thumbnail: 'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?w=400&q=80',
    category: 'mdcat',
    totalLessons: 5,
    modules: [
      {
        id: 'bio-m1',
        title: 'Module 1: Cell Structure & Function',
        lessons: [
          { id: 'bio-l1', title: '1.1 Ultrastructure of a Generalized Cell', duration: '12 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
          { id: 'bio-l2', title: '1.2 Eukaryotic vs. Prokaryotic Cells', duration: '15 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
          { id: 'bio-l3', title: 'Reading: Organelles & Macromolecules Guide', duration: '12 pages', type: 'pdf', resourceUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
        ]
      },
      {
        id: 'bio-m2',
        title: 'Module 2: Cellular Genetics',
        lessons: [
          { id: 'bio-l4', title: '2.1 Chromosome Structure and DNA Packing', duration: '10 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' },
          { id: 'bio-l5', title: '2.2 Mendelism and Law of Segregation', duration: '18 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' }
        ]
      }
    ]
  },
  {
    id: 'fsc-physics',
    title: 'FSc Part-II Physics Prep',
    description: 'Comprehensive board exam guide covering Electromagnetism, Alternating Current, and Wave Optics with numerical solving techniques.',
    thumbnail: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=400&q=80',
    category: 'fsc',
    totalLessons: 4,
    modules: [
      {
        id: 'phy-m1',
        title: 'Module 1: Electromagnetism',
        lessons: [
          { id: 'phy-l1', title: '1.1 Magnetic Field due to Current in Solenoid', duration: '14 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
          { id: 'phy-l2', title: '1.2 Force on a Moving Charge in Magnetic Field', duration: '16 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
          { id: 'phy-l3', title: 'Reading: Electromagnetism Formulas & Notes', duration: '8 pages', type: 'pdf', resourceUrl: 'https://pdfobject.com/pdf/sample.pdf' }
        ]
      },
      {
        id: 'phy-m2',
        title: 'Module 2: Wave Optics',
        lessons: [
          { id: 'phy-l4', title: '2.1 Youngs Double Slit Experiment', duration: '20 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' }
        ]
      }
    ]
  },
  {
    id: 'css-essay',
    title: 'CSS English Essay & Precis Writing',
    description: 'Master structuring CSS essays, thesis statements, and precisely drafting precis arguments for the civil services competitive exam.',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&q=80',
    category: 'css',
    totalLessons: 4,
    modules: [
      {
        id: 'css-m1',
        title: 'Module 1: Essay Outline & Intro',
        lessons: [
          { id: 'css-l1', title: '1.1 Structuring a High-Scoring Outline', duration: '15 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
          { id: 'css-l2', title: '1.2 Writing a Compelling Thesis Statement', duration: '18 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
          { id: 'css-l3', title: 'Reading: Sample CSS Outlines & Essays', duration: '15 pages', type: 'pdf', resourceUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
        ]
      },
      {
        id: 'css-m2',
        title: 'Module 2: Precis Writing',
        lessons: [
          { id: 'css-l4', title: '2.1 Rules of One-Third Summarization', duration: '12 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' }
        ]
      }
    ]
  },
  {
    id: 'tech-freelancing',
    title: 'React & Next.js Freelancing Accelerator',
    description: 'Learn Next.js 15, build high-converting landing pages, and launch your global frontend development gig on Upwork and Fiverr from Pakistan.',
    thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80',
    category: 'tech',
    totalLessons: 4,
    modules: [
      {
        id: 'tech-m1',
        title: 'Module 1: Frontend Gig Launch',
        lessons: [
          { id: 'tech-l1', title: '1.1 Setting Up a React Project in Vite', duration: '10 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
          { id: 'tech-l2', title: '1.2 Next.js App Router Page Layouts', duration: '14 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
          { id: 'tech-l3', title: 'Reading: Freelancer Proposal Writing Guide', duration: '6 pages', type: 'pdf', resourceUrl: 'https://pdfobject.com/pdf/sample.pdf' }
        ]
      },
      {
        id: 'tech-m2',
        title: 'Module 2: Landing Page Creation',
        lessons: [
          { id: 'tech-l4', title: '2.1 Implementing Tailwind CSS layouts', duration: '15 mins', type: 'video', resourceUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' }
        ]
      }
    ]
  }
];

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Course List endpoint (MongoDB backed)
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve course catalog from database.' });
  }
});

// Course Details endpoint (MongoDB backed)
app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findOne({ id: req.params.id });
    if (!course) {
      return res.status(404).json({ error: 'Course not found in database.' });
    }
    return res.status(200).json(course);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve course details.' });
  }
});

// Register endpoint: Creates user credentials and signs JWT
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, category } = req.body;
  if (!name || !email || !password || !category) {
    return res.status(400).json({ error: 'All registration fields are required.' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: 'Email is already registered. Please log in.' });
    }

    // Encrypt password
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    // Save student to MongoDB
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      salt,
      category,
      role: 'student'
    });

    // Sign JWT
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    return res.status(200).json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role, category: user.category }
    });
  } catch (err) {
    console.error('Registration database error:', err);
    return res.status(500).json({ error: 'Database error creating student record.' });
  }
});

// Auth login endpoint: Authenticates user credentials in MongoDB
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const checkHash = hashPassword(password, user.salt);
    if (checkHash !== user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Issue JWT token
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(200).json({
      token,
      user: { 
        id: user._id, 
        email: user.email, 
        name: user.name, 
        role: user.role, 
        category: user.category
      }
    });
  } catch (err) {
    console.error('Login database error:', err);
    return res.status(500).json({ error: 'Database error processing login.' });
  }
});

// Bind routing
app.use('/api/progress', progressRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server!' });
});

// Seed Initial Course catalog into MongoDB if empty
const seedDatabase = async () => {
  try {
    const count = await Course.countDocuments();
    if (count === 0) {
      console.log('Seeding initial Pakistani exam preparation courses into MongoDB...');
      await Course.insertMany(SEED_COURSES);
      console.log('Successfully seeded database courses.');
    } else {
      console.log('Course catalog database is already populated.');
    }
  } catch (seedErr) {
    console.error('⚠️ Seeding database courses failed:', seedErr);
  }
};

// Local Database Setup and Express Bootstrapping
const startServer = async () => {
  console.log('Connecting to EduNest Local Database...');
  try {
    // Seed initial values into local files if needed
    await seedDatabase();
    console.log('Connected successfully to EduNest Local Database.');
  } catch (dbError) {
    console.error('⚠️ Local database initialization failed:', dbError);
  }

  app.listen(PORT, () => {
    console.log(`🚀 EduNest E-Learning API Server running on port ${PORT}`);
  });
};

startServer();
