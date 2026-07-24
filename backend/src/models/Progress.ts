import mongoose, { Schema, Document } from 'mongoose';

export interface IProgress extends Document {
  studentId: string;
  courseId: string;
  completedLessons: string[]; // Flat array of lesson IDs for native MongoDB $addToSet
  percentage: number;
  lastSyncedAt: Date;
  certificateGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProgressSchema = new Schema<IProgress>({
  studentId: { type: String, required: true },
  courseId: { type: String, required: true },
  completedLessons: [{ type: String }],
  percentage: { type: Number, required: true, default: 0 },
  lastSyncedAt: { type: Date, required: true, default: Date.now },
  certificateGenerated: { type: Boolean, required: true, default: false }
}, {
  timestamps: true
});

// Compound index to ensure that a student has exactly one progress record per course
ProgressSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

export default mongoose.models.Progress || mongoose.model<IProgress>('Progress', ProgressSchema);

