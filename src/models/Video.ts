import mongoose, { Schema, Document } from 'mongoose';

export interface IVideo extends Document {
  title: string;
  youtubeId: string;
  sourceType: 'youtube' | 'vimeo' | 'mp4' | 'external';
  sourceUrl: string;
  thumbnailUrl: string;
  category: string;
  description: string;
  duration: string;
  isFeatured: boolean;
  published: boolean;
  views: number;
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true },
    youtubeId: { type: String, default: '', index: true },
    sourceType: {
      type: String,
      enum: ['youtube', 'vimeo', 'mp4', 'external'],
      default: 'youtube',
    },
    sourceUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    category: { type: String, default: 'Tutorial' },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

VideoSchema.index({ published: 1, createdAt: -1 });
VideoSchema.index({ category: 1, published: 1 });

const Video = mongoose.models.Video || mongoose.model<IVideo>('Video', VideoSchema);
export default Video;
