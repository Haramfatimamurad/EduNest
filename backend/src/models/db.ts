import fs from 'fs';
import path from 'path';

// Local storage path for JSON document database files
const DATA_DIR = path.join(__dirname, '../../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read JSON database file
function readJSON(file: string): any[] {
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// Helper to write JSON database file
function writeJSON(file: string, data: any[]) {
  const filePath = path.join(DATA_DIR, file);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Mongoose-compatible User database collection
export const User = {
  findOne: async (query: { email: string }) => {
    const list = readJSON('users.json');
    return list.find(u => u.email.toLowerCase() === query.email.toLowerCase()) || null;
  },
  create: async (userData: any) => {
    const list = readJSON('users.json');
    const newUser = {
      _id: `user_${Math.random().toString(36).substring(2, 9)}`,
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    list.push(newUser);
    writeJSON('users.json', list);
    return newUser;
  }
};

// Mongoose-compatible Course database collection
export const Course = {
  countDocuments: async () => {
    return readJSON('courses.json').length;
  },
  insertMany: async (courses: any[]) => {
    writeJSON('courses.json', courses);
    return courses;
  },
  find: async () => {
    return readJSON('courses.json');
  },
  findOne: async (query: { id: string }) => {
    const list = readJSON('courses.json');
    return list.find(c => c.id === query.id) || null;
  }
};

// Mongoose-compatible Progress database collection
export const Progress = {
  findOne: async (query: { studentId: string; courseId: string }) => {
    const list = readJSON('progress.json');
    const record = list.find(p => p.studentId === query.studentId && p.courseId === query.courseId);
    if (!record) return null;
    
    // Return record with save method to mimic mongoose document
    return {
      ...record,
      save: async function(this: any) {
        const currentList = readJSON('progress.json');
        const index = currentList.findIndex(p => p.studentId === this.studentId && p.courseId === this.courseId);
        if (index !== -1) {
          currentList[index] = {
            studentId: this.studentId,
            courseId: this.courseId,
            completedLessons: this.completedLessons,
            percentage: this.percentage,
            certificateGenerated: this.certificateGenerated,
            lastSyncedAt: new Date().toISOString(),
            createdAt: this.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          writeJSON('progress.json', currentList);
        }
      }
    };
  },
  findOneAndUpdate: async (
    query: { studentId: string; courseId: string }, 
    update: any, 
    options: { new: boolean; upsert: boolean }
  ) => {
    const list = readJSON('progress.json');
    let recordIndex = list.findIndex(p => p.studentId === query.studentId && p.courseId === query.courseId);
    
    let record;
    if (recordIndex === -1) {
      if (options.upsert) {
        record = {
          studentId: query.studentId,
          courseId: query.courseId,
          completedLessons: [],
          percentage: 0,
          certificateGenerated: false,
          lastSyncedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        list.push(record);
        writeJSON('progress.json', list);
        recordIndex = list.length - 1;
      } else {
        return null;
      }
    } else {
      record = list[recordIndex];
    }
    
    // Apply updates
    if (update.$addToSet && update.$addToSet.completedLessons) {
      const lessonToAdd = update.$addToSet.completedLessons;
      if (!record.completedLessons.includes(lessonToAdd)) {
        record.completedLessons.push(lessonToAdd);
      }
    }
    if (update.$set) {
      Object.assign(record, update.$set);
    }
    
    record.updatedAt = new Date().toISOString();
    list[recordIndex] = record;
    writeJSON('progress.json', list);

    // Return record with save method to mimic mongoose document
    return {
      ...record,
      save: async function(this: any) {
        const currentList = readJSON('progress.json');
        const index = currentList.findIndex(p => p.studentId === this.studentId && p.courseId === this.courseId);
        if (index !== -1) {
          currentList[index] = {
            studentId: this.studentId,
            courseId: this.courseId,
            completedLessons: this.completedLessons,
            percentage: this.percentage,
            certificateGenerated: this.certificateGenerated,
            lastSyncedAt: new Date().toISOString(),
            createdAt: this.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          writeJSON('progress.json', currentList);
        }
      }
    };
  }
};
