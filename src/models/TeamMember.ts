import mongoose, { Schema, type Document } from 'mongoose';
import { APP_ROLES, type AppRole } from '@/lib/rbac';

export interface ITeamMember extends Document {
  clerkUserId: string;
  name: string;
  role: AppRole;
  title: string;
  bio: string;
  specialties: string[];
  avatar: string;
  linkedin: string;
  github: string;
  showOnAbout: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    clerkUserId: { type: String, default: '', trim: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: APP_ROLES, default: 'team_member' },
    title: { type: String, required: true, trim: true },
    bio: { type: String, default: '' },
    specialties: { type: [String], default: [] },
    avatar: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    showOnAbout: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

TeamMemberSchema.index({ showOnAbout: 1, order: 1 });
TeamMemberSchema.index({ clerkUserId: 1 });

const TeamMember =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);
export default TeamMember;
