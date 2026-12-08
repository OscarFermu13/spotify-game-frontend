import { API_BASE } from '../config/env';

export const spotifyLoginUrl = (switchAccount = false) =>
  `${API_BASE}/auth/login${switchAccount ? '?switch_account=true' : ''}`;
