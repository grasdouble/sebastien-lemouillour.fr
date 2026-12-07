export const PORTFOLIO_HOME_PATH = '/';
export const PORTFOLIO_SECTIONS = ['experience', 'skills', 'projects', 'contact'] as const;
export type PortfolioSection = (typeof PORTFOLIO_SECTIONS)[number];

export function getPortfolioPath(section: PortfolioSection) {
  return `/${section}`;
}

export function getPortfolioSection(pathname: string) {
  const path = pathname.replace(/\/$/, '');
  return PORTFOLIO_SECTIONS.find((section) => getPortfolioPath(section) === path);
}

export function isPortfolioPath(pathname: string) {
  return pathname === PORTFOLIO_HOME_PATH || getPortfolioSection(pathname) !== undefined;
}
