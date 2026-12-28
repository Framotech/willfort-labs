import { NextResponse } from 'next/server';
import { apiError } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import Course from '@/models/Course';
import Experience from '@/models/Experience';
import Post from '@/models/Post';
import Project from '@/models/Project';
import SiteConfig from '@/models/SiteConfig';
import Skill from '@/models/Skill';
import Testimonial from '@/models/Testimonial';
import Video from '@/models/Video';

export async function GET() {
  try {
    await connectDB();

    const [projects, videos, courses, posts, testimonials, skills, experience, config] =
      await Promise.all([
        Project.find({ published: true }).sort({ order: 1 }).lean(),
        Video.find({ published: true }).sort({ createdAt: -1 }).lean(),
        Course.find({ published: true }).sort({ createdAt: -1 }).lean(),
        Post.find({ published: true }).sort({ createdAt: -1 }).lean(),
        Testimonial.find({ approved: true }).sort({ order: 1 }).lean(),
        Skill.find().sort({ order: 1 }).lean(),
        Experience.find().sort({ order: 1 }).lean(),
        SiteConfig.findOne().lean(),
      ]);

    return NextResponse.json({
      projects,
      videos,
      courses,
      posts,
      testimonials,
      skills,
      experience,
      config,
    });
  } catch (error) {
    return apiError('Failed to fetch lab data', 500, '/api/lab', error);
  }
}
