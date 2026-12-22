import mongoose, { Schema, model, models } from 'mongoose';

// 'sending' is written before the email leaves. One that stays 'sending' means the run died midway.
export type SendStatus = 'sending' | 'sent' | 'failed' | 'paid' | 'skipped';

export interface ISendLog {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  subscriberId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  status: SendStatus;
  subject?: string;
  body?: string; // exactly what was sent
  error?: string;
  createdAt: Date;
}

const SendLogSchema = new Schema<ISendLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subscriberId: { type: Schema.Types.ObjectId, ref: 'Subscriber', required: true },
    name: String,
    email: String,
    status: { type: String, enum: ['sending', 'sent', 'failed', 'paid', 'skipped'], required: true },
    subject: String,
    body: String,
    error: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

SendLogSchema.index({ userId: 1, createdAt: -1 });
SendLogSchema.index({ subscriberId: 1, createdAt: -1 });

export default models?.SendLog || model<ISendLog>('SendLog', SendLogSchema);
