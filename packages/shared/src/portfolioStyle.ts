export const PORTFOLIO_PATHS = {
  studio: '/',
  signal: '/signal',
} as const;

export type PortfolioStyle = keyof typeof PORTFOLIO_PATHS;
export const PORTFOLIO_STYLES = Object.keys(PORTFOLIO_PATHS) as PortfolioStyle[];
export const SIGNAL_SECTIONS = ['profile', 'experience', 'kitia', 'grasdouble', 'contact'] as const;

export function getPortfolioStyle(pathname: string): PortfolioStyle | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  const direct = PORTFOLIO_STYLES.find((style) => PORTFOLIO_PATHS[style] === path);
  if (direct) return direct;
  if (SIGNAL_SECTIONS.some((section) => path === `${PORTFOLIO_PATHS.signal}/${section}`)) return 'signal';
  return undefined;
}
