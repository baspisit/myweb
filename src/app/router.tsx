import { lazy } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { RouteErrorBoundary } from '@/app/ErrorBoundary';
import { ROUTE_PATTERNS, ROUTES } from '@/app/routes';

const HomePage = lazy(() => import('@/pages/home/HomePage'));
const SoftwarePage = lazy(() => import('@/pages/software/SoftwarePage'));
const SoftwareDetailPage = lazy(() => import('@/pages/software/SoftwareDetailPage'));
const CoursesPage = lazy(() => import('@/pages/courses/CoursesPage'));
const CourseDetailPage = lazy(() => import('@/pages/courses/CourseDetailPage'));
const VideoLibraryPage = lazy(() => import('@/pages/videos/VideoLibraryPage'));
const ResearchPage = lazy(() => import('@/pages/research/ResearchPage'));
const PublicationsPage = lazy(() => import('@/pages/publications/PublicationsPage'));
const DownloadsPage = lazy(() => import('@/pages/downloads/DownloadsPage'));
const DocumentationPage = lazy(() => import('@/pages/documentation/DocumentationPage'));
const NewsPage = lazy(() => import('@/pages/news/NewsPage'));
const NewsDetailPage = lazy(() => import('@/pages/news/NewsDetailPage'));
const AboutPage = lazy(() => import('@/pages/about/AboutPage'));
const LabPcsPage = lazy(() => import('@/pages/lab-pcs/LabPcsPage'));
const NotFoundPage = lazy(() => import('@/pages/system/NotFoundPage'));

export const appRoutes: RouteObject[] = [
  {
    path: ROUTES.home,
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTES.software, element: <SoftwarePage /> },
      { path: ROUTE_PATTERNS.softwareDetail, element: <SoftwareDetailPage /> },
      { path: ROUTES.courses, element: <CoursesPage /> },
      { path: ROUTE_PATTERNS.courseDetail, element: <CourseDetailPage /> },
      { path: ROUTES.videos, element: <VideoLibraryPage /> },
      { path: ROUTES.research, element: <ResearchPage /> },
      { path: ROUTES.publications, element: <PublicationsPage /> },
      { path: ROUTES.downloads, element: <DownloadsPage /> },
      { path: ROUTES.documentation, element: <DocumentationPage /> },
      { path: ROUTES.news, element: <NewsPage /> },
      { path: ROUTE_PATTERNS.newsDetail, element: <NewsDetailPage /> },
      { path: ROUTES.about, element: <AboutPage /> },
      { path: ROUTES.labPcs, element: <LabPcsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
