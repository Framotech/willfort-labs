import mongoose, { Schema, type Document } from 'mongoose';
import { RESEARCH_TYPES, type ResearchType } from '@/lib/domain-constants';

export { RESEARCH_TYPES, type ResearchType };

export interface IPost extends Document {
  title: string;
  slug: string;
  body: string;
  coverImage: string;
  category: 'Blog' | 'Event' | 'Hackathon' | 'Article';
  externalLink: string;
  published: boolean;
  tags: string[];
  readTime: number;
  researchType?: ResearchType;
  domain?: string;
  abstract?: string;
  authorId?: string;
  citations?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    body: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    category: { type: String, enum: ['Blog', 'Event', 'Hackathon', 'Article'], required: true },
    externalLink: { type: String, default: '' },
    published: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
    readTime: { type: Number, default: 0 },
    researchType: { type: String, enum: RESEARCH_TYPES, default: 'Technical Report' },
    domain: { type: String, default: 'Applied Systems', trim: true },
    abstract: { type: String, default: '' },
    authorId: { type: String, default: '' },
    citations: { type: [String], default: [] },
  },
  { timestamps: true },
);

PostSchema.index({ published: 1, createdAt: -1 });
PostSchema.index({ researchType: 1, published: 1, createdAt: -1 });

const Post = mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);
export default Post;
