import mongoose, { Schema, type Document } from 'mongoose';
import {
  DEAL_STAGES,
  INQUIRY_TYPES,
  type DealStage,
  type InquiryType,
} from '@/lib/domain-constants';

export { DEAL_STAGES, INQUIRY_TYPES, type DealStage, type InquiryType };

export interface ILead extends Document {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  source?: string;
  inquiryType?: InquiryType;
  stage?: DealStage;
  assignedTo?: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    organization: { type: String, default: '', trim: true },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    source: { type: String, default: 'website', trim: true },
    inquiryType: { type: String, enum: INQUIRY_TYPES, default: 'general' },
    stage: { type: String, enum: DEAL_STAGES, default: 'new' },
    assignedTo: { type: String, default: '' },
    status: { type: String, enum: ['new', 'read', 'replied', 'archived'], default: 'new' },
  },
  { timestamps: true },
);

LeadSchema.index({ status: 1, createdAt: -1 });
LeadSchema.index({ inquiryType: 1, stage: 1, createdAt: -1 });

const Lead = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
export default Lead;
