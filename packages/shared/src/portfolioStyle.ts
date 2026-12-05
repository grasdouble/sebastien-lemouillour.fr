export const STUDIO_HOME_PATH = '/';
export const STUDIO_SECTIONS = ['experience', 'skills', 'projects', 'contact'] as const;
export type StudioSection = (typeof STUDIO_SECTIONS)[number];

export function getStudioPath(section: StudioSection) {
  return `/studio/${section}`;
}

export function getStudioSection(pathname: string) {
  const path = pathname.replace(/\/$/, '');
  return STUDIO_SECTIONS.find((section) => getStudioPath(section) === path);
}

export function isStudioPath(pathname: string) {
  return pathname === STUDIO_HOME_PATH || getStudioSection(pathname) !== undefined;
}
