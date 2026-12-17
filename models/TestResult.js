import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  wpm: { type: Number, required: true },
  grossWpm: { type: Number, default: 0 },
  accuracy: { type: Number, required: true },
  errorCount: { type: Number, default: 0 },
  consistency: { type: Number, default: 0 },
  duration: { type: Number, required: true },   // seconds
  difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'expert'], default: 'medium' },
  language: { type: String, default: 'en' },
  createdAt: { type: Date, default: Date.now, index: true }
});

export default mongoose.model('TestResult', testResultSchema);
