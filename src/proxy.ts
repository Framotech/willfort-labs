import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isAdminRoute = createRouteMatcher(['/admin(.*)']);
const isStudentPortalRoute = createRouteMatcher(['/academy/portal(.*)']);
const isApiRoute = createRouteMatcher(['/api(.*)']);
const isProtectedApiRoute = createRouteMatcher([
  '/api/leads(.*)',
  '/api/revenue(.*)',
  '/api/work-items(.*)',
  '/api/enrollments(.*)',
  '/api/lectures(.*)',
  '/api/assignments(.*)',
  '/api/submissions(.*)',
]);
const isPublicApiReadRoute = createRouteMatcher([
  '/api/config',
  '/api/courses(.*)',
  '/api/events(.*)',
  '/api/experience(.*)',
  '/api/lab(.*)',
  '/api/posts(.*)',
  '/api/projects(.*)',
  '/api/skills(.*)',
  '/api/studio(.*)',
  '/api/team(.*)',
  '/api/testimonials(.*)',
  '/api/videos(.*)',
]);
const isPublicApiWriteRoute = createRouteMatcher(['/api/contact(.*)', '/api/testimonials']);
const isPublicRoute = createRouteMatcher([
  '/',
  '/solutions(.*)',
  '/research(.*)',
  '/partnerships(.*)',
  '/about(.*)',
  '/privacy',
  '/terms',
  '/projects(.*)',
  '/blog(.*)',
  '/academy',
  '/academy/((?!portal).*)',
  '/courses(.*)',
  '/contact(.*)',
  '/studio(.*)',
  '/community(.*)',
  '/cv(.*)',
  '/resume(.*)',
  '/videos(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/admin/sign-in(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (isApiRoute(req)) {
    if (isProtectedApiRoute(req)) {
      await auth.protect();
      return;
    }

    if (req.method === 'GET' && isPublicApiReadRoute(req)) {
      return;
    }

    if (req.method === 'POST' && isPublicApiWriteRoute(req)) {
      return;
    }

    await auth.protect();
    return;
  }

  if (isStudentPortalRoute(req)) {
    const signInUrl = new URL('/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', req.url);
    await auth.protect({ unauthenticatedUrl: signInUrl.toString() });
    return;
  }

  if (!isPublicRoute(req) && isAdminRoute(req)) {
    const signInUrl = new URL('/admin/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', req.url);
    await auth.protect({ unauthenticatedUrl: signInUrl.toString() });
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
