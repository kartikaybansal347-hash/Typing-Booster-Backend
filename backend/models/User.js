import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  id: String,
  name: String,
  description: String,
  icon: String,
  earnedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },   // stored in localStorage
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  displayName: { type: String, default: 'Typist' },
  username: { type: String, default: '' },
  avatarColor: { type: String, default: '#10b981' },
  following: { type: Number, default: 0 },
  followers: { type: Number, default: 0 },
  followingIds: { type: [String], default: [] },
  followerIds: { type: [String], default: [] },
  badges: [badgeSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model('User', userSchema);
