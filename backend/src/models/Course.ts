import mongoose, { Schema, Document } from 'mongoose';

export interface ILesson {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'pdf';
  resourceUrl: string;
}

export interface IModule {
  id: string;
  title: string;
  lessons: ILesson[];
}

export interface ICourse extends Document {
  id: string; // Identifier matching route params (e.g., 'mdcat-biology')
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  totalLessons: number;
  modules: IModule[];
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  duration: { type: String, required: true },
  type: { type: String, enum: ['video', 'pdf'], required: true },
  resourceUrl: { type: String, required: true }
});

const ModuleSchema = new Schema<IModule>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  lessons: [LessonSchema]
});

const CourseSchema = new Schema<ICourse>({
  id: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  thumbnail: { type: String, required: true },
  category: { type: String, required: true, index: true },
  totalLessons: { type: Number, required: true },
  modules: [ModuleSchema]
}, {
  timestamps: true
});

export default mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
