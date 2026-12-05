import { createPortfolioParcel } from '@grasdouble/slm_shared/portfolio';

import App from './App';

export const { bootstrap, mount, unmount } = createPortfolioParcel(App);
