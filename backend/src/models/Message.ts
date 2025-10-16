import mongoose, { Schema, Document } from 'mongoose';

interface Attachment {
  url: string;
  type: string;
  name: string;
}

export interface IMessage extends Document {
  conversationId: string;
  fromUserId: mongoose.Types.ObjectId;
  toUserId: mongoose.Types.ObjectId;
  content: string;
  attachments?: Attachment[];
  read: boolean;
  timestamp: Date;
  createdAt: Date;
}

const attachmentSchema = new Schema<Attachment>({
  url: { type: String, required: true },
  type: { type: String, required: true },
  name: { type: String, required: true }
}, { _id: false });

const messageSchema = new Schema<IMessage>(
  {
    conversationId: { type: String, required: true, index: true },
    fromUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    toUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true },
    attachments: [attachmentSchema],
    read: { type: Boolean, default: false, index: true },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Compound indexes for efficient querying
messageSchema.index({ conversationId: 1, timestamp: -1 });
messageSchema.index({ toUserId: 1, read: 1 });

// TTL index for message retention (optional - set to 90 days)
// messageSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

export default mongoose.model<IMessage>('Message', messageSchema);
