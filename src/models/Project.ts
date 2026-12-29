import mongoose, { Schema, type Document } from 'mongoose';
import {
  LIFECYCLE_STAGES,
  SOLUTION_DOMAINS,
  type LifecycleStage,
  type SolutionDomain,
} from '@/lib/domain-constants';

export { LIFECYCLE_STAGES, SOLUTION_DOMAINS, type LifecycleStage, type SolutionDomain };

export interface IProject extends Document {
  name: string;
  slug: string;
  image: string;
  description: string;
  caseStudy: string;
  githubLink: string;
  liveLink: string;
  techStack: string[];
  status: 'running' | 'exited' | 'paused';
  port: string;
  published: boolean;
  featured: boolean;
  order: number;
  division?: string;
  domain?: SolutionDomain;
  lifecycleStage?: LifecycleStage;
  ownerId?: string;
  assigneeIds?: string[];
  partnerName?: string;
  architectureSummary?: string;
  metrics?: string[];
  docsUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    caseStudy: { type: String, default: '' },
    githubLink: { type: String, default: '' },
    liveLink: { type: String, default: '' },
    techStack: { type: [String], default: [] },
    status: { type: String, enum: ['running', 'exited', 'paused'], default: 'running' },
    port: { type: String, default: '80:80' },
    published: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    division: { type: String, default: 'Applied Systems', trim: true },
    domain: { type: String, enum: SOLUTION_DOMAINS, default: 'Enterprise Systems' },
    lifecycleStage: { type: String, enum: LIFECYCLE_STAGES, default: 'production' },
    ownerId: { type: String, default: '' },
    assigneeIds: { type: [String], default: [] },
    partnerName: { type: String, default: '' },
    architectureSummary: { type: String, default: '' },
    metrics: { type: [String], default: [] },
    docsUrl: { type: String, default: '' },
  },
  { timestamps: true },
);

ProjectSchema.index({ published: 1, order: 1 });
ProjectSchema.index({ published: 1, featured: 1, order: 1 });
ProjectSchema.index({ domain: 1, published: 1 });

const Project = mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
export default Project;
