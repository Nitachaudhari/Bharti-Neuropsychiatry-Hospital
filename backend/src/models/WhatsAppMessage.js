import mongoose from 'mongoose';

const whatsAppMessageSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    senderPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    senderRole: {
      type: String,
      enum: ['VISITOR', 'CLINIC'],
      default: 'VISITOR',
      index: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    deliveryStatus: {
      type: String,
      enum: ['SAVED_INBOX', 'SENT_TO_WHATSAPP', 'DELIVERY_FAILED'],
      default: 'SAVED_INBOX'
    },
    deliveryProvider: {
      type: String,
      default: 'INBOX_ONLY'
    },
    deliveryError: {
      type: String,
      default: null
    },
    externalMessageId: {
      type: String,
      default: null
    },
    repliedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    repliedByName: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

whatsAppMessageSchema.index({ sessionId: 1, createdAt: 1 });
whatsAppMessageSchema.index({ createdAt: -1 });

export const WhatsAppMessage = mongoose.model('WhatsAppMessage', whatsAppMessageSchema);
