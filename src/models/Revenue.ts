import mongoose, { Schema, type Document } from 'mongoose';
import { REVENUE_CATEGORIES, type RevenueCategory } from '@/lib/domain-constants';

export { REVENUE_CATEGORIES, type RevenueCategory };

export interface IRevenue extends Document {
  title: string;
  amount: number;
  currency: string;
  category: RevenueCategory;
  client: string;
  project: string;
  status: 'received' | 'pending' | 'overdue';
  date: Date;
  notes: string;
}

const RevenueSchema = new Schema<IRevenue>(
  {
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    category: {
      type: String,
      enum: REVENUE_CATEGORIES,
      default: 'solutions',
    },
    client: { type: String, default: '' },
    project: { type: String, default: '' },
    status: {
      type: String,
      enum: ['received', 'pending', 'overdue'],
      default: 'pending',
    },
    date: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

RevenueSchema.index({ date: -1 });
RevenueSchema.index({ status: 1, date: -1 });
RevenueSchema.index({ category: 1, date: -1 });

const Revenue = mongoose.models.Revenue || mongoose.model<IRevenue>('Revenue', RevenueSchema);
export default Revenue;
