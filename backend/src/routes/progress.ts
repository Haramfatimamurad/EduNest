import { Router, Response } from 'express';
import { Progress } from '../models/db';
import { authenticateJWT, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/progress/complete
// JWT Protected, direct online progress update
router.post('/complete', authenticateJWT, async (req: AuthRequest, res: Response) => {
  const studentId = req.user?.id;
  if (!studentId) {
    return res.status(400).json({ error: 'Student ID not resolved from token' });
  }

  const { courseId, lessonId, totalLessons } = req.body;

  if (!courseId || !lessonId || typeof totalLessons !== 'number') {
    return res.status(400).json({ error: 'Missing required parameters: courseId, lessonId, totalLessons' });
  }

  try {
    // 1. Idempotently add the completed lesson ID using MongoDB's $addToSet
    const progressRecord = await Progress.findOneAndUpdate(
      { studentId, courseId },
      {
        $addToSet: { completedLessons: lessonId },
        $set: { lastSyncedAt: new Date() }
      },
      { new: true, upsert: true }
    );

    // 2. Recalculate percentage completion
    const lessonsCount = totalLessons > 0 ? totalLessons : 10;
    const completedCount = progressRecord.completedLessons.length;
    const percentage = Math.min(Math.round((completedCount / lessonsCount) * 100), 100);

    progressRecord.percentage = percentage;

    // 3. Generate Certificate if 100% completed
    let newCertificateGenerated = false;
    if (percentage === 100 && !progressRecord.certificateGenerated) {
      progressRecord.certificateGenerated = true;
      newCertificateGenerated = true;
    }

    // Save final state
    await progressRecord.save();

    return res.status(200).json({
      success: true,
      message: 'Progress updated successfully',
      progress: {
        courseId,
        completedLessons: progressRecord.completedLessons,
        percentage: progressRecord.percentage,
        certificateGenerated: progressRecord.certificateGenerated,
        newCertificateGenerated,
        certificateId: progressRecord.certificateGenerated 
          ? `CERT-${courseId.toUpperCase()}-${studentId.substring(0, 6)}-${Date.now().toString(36).toUpperCase()}`
          : null
      }
    });
  } catch (error: any) {
    console.error('Progress complete error:', error);
    return res.status(500).json({ error: 'Internal server error logging completion' });
  }
});

// GET /api/progress/status/:courseId
// Fetches the current progress of a specific course for the authenticated student
router.get('/status/:courseId', authenticateJWT, async (req: AuthRequest, res: Response) => {
  const studentId = req.user?.id;
  const { courseId } = req.params;

  if (!studentId || !courseId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  try {
    const progress = await Progress.findOne({ studentId, courseId });
    if (!progress) {
      return res.status(200).json({
        courseId,
        completedLessons: [],
        percentage: 0,
        certificateGenerated: false
      });
    }

    return res.status(200).json({
      courseId,
      completedLessons: progress.completedLessons,
      percentage: progress.percentage,
      certificateGenerated: progress.certificateGenerated,
      certificateId: progress.certificateGenerated 
        ? `CERT-${courseId.toUpperCase()}-${studentId.substring(0, 6)}` 
        : null
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'Internal server error fetching progress status' });
  }
});

export default router;
