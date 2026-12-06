export const ROUTES = {
  home: '/',
  software: '/software',
  courses: '/courses',
  videos: '/videos',
  research: '/research',
  publications: '/publications',
  downloads: '/downloads',
  documentation: '/documentation',
  news: '/news',
  about: '/about',
  labPcs: '/lab-pcs',
} as const;

export const routes = ROUTES;

export const ROUTE_PATTERNS = {
  softwareDetail: `${ROUTES.software}/:slug`,
  courseDetail: `${ROUTES.courses}/:slug`,
  newsDetail: `${ROUTES.news}/:slug`,
} as const;
