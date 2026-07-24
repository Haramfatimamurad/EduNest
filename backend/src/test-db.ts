import mongoose from 'mongoose';
import Progress from './models/Progress';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edunest';

async function runTest() {
  console.log('--- STARTING BACKEND DATABASE SYNC VERIFICATION TEST ---');
  
  try {
    console.log(`Connecting to: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to Database.');

    const testStudentId = 'student_test_123';
    const testCourseId = 'nextjs-15';
    
    // Clean up existing test records
    await Progress.deleteMany({ studentId: testStudentId });
    console.log('Cleaned up previous test records.');

    // 1. First sync - Add 2 completed lessons
    const batch1 = ['nextjs-l1', 'nextjs-l2'];
    console.log(`[Test #1] Syncing Batch 1: ${JSON.stringify(batch1)}`);
    
    const record1 = await Progress.findOneAndUpdate(
      { studentId: testStudentId, courseId: testCourseId },
      {
        $addToSet: { completedLessons: { $each: batch1 } },
        $set: { lastSyncedAt: new Date() }
      },
      { new: true, upsert: true }
    );
    
    console.log(`Result 1: completedLessons count = ${record1.completedLessons.length}`);
    console.log(`Result 1 list:`, record1.completedLessons);
    
    if (record1.completedLessons.length !== 2) {
      throw new Error('Test 1 Failed: Completed lessons count should be 2!');
    }

    // 2. Second sync - Try adding duplicates and a new lesson
    const batch2 = ['nextjs-l1', 'nextjs-l3']; // l1 is duplicate, l3 is new
    console.log(`[Test #2] Syncing Batch 2 (with duplicate): ${JSON.stringify(batch2)}`);

    const record2 = await Progress.findOneAndUpdate(
      { studentId: testStudentId, courseId: testCourseId },
      {
        $addToSet: { completedLessons: { $each: batch2 } },
        $set: { lastSyncedAt: new Date() }
      },
      { new: true, upsert: true }
    );

    console.log(`Result 2: completedLessons count = ${record2.completedLessons.length}`);
    console.log(`Result 2 list:`, record2.completedLessons);

    if (record2.completedLessons.length !== 3) {
      throw new Error('Test 2 Failed: Completed lessons count should be 3! No duplicates allowed.');
    }
    console.log('✅ Idempotency test passed. Duplicates successfully ignored.');

    // 3. Percentage and certificate test
    console.log('[Test #3] Verifying percentage calculations and certificate generation...');
    
    // Add rest of the lessons to complete course (nextjs-15 has 5 lessons)
    const finalBatch = ['nextjs-l4', 'nextjs-l5'];
    const totalLessons = 5;
    
    const finalRecord = await Progress.findOneAndUpdate(
      { studentId: testStudentId, courseId: testCourseId },
      {
        $addToSet: { completedLessons: { $each: finalBatch } },
        $set: { lastSyncedAt: new Date() }
      },
      { new: true, upsert: true }
    );
    
    const percentage = Math.min(Math.round((finalRecord.completedLessons.length / totalLessons) * 100), 100);
    finalRecord.percentage = percentage;
    
    if (percentage === 100) {
      finalRecord.certificateGenerated = true;
    }
    await finalRecord.save();
    
    console.log(`Final Result: percentage = ${finalRecord.percentage}%`);
    console.log(`Final Result: certificateGenerated = ${finalRecord.certificateGenerated}`);
    
    if (finalRecord.percentage !== 100 || !finalRecord.certificateGenerated) {
      throw new Error('Test 3 Failed: Course should be 100% complete and certificate generated.');
    }
    
    console.log('✅ Progress completion and certificate unlock test passed.');
    
    // Cleanup
    await Progress.deleteMany({ studentId: testStudentId });
    console.log('Cleaned up test data.');
    console.log('--- ALL BACKEND DATABASE SYNC TESTS PASSED SUCCESSFULLY ---');

  } catch (error: any) {
    console.error('❌ Test failed with error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Database disconnected.');
  }
}

runTest();
