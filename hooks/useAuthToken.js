import { useAuth } from "../auth/AuthContext";

/**
 * useAuthToken — use in any of your 42 services to get the current JWT.
 *
 * const { token, email, userId, authHeaders, isAuthenticated } = useAuthToken();
 * fetch('/api/data', { headers: authHeaders });
 */
function useAuthToken() {
  const auth = useAuth();

  return {
    token:           auth.user?.access_token || null,
    idToken:         auth.user?.id_token     || null,
    email:           auth.user?.profile?.email || null,
    userId:          auth.user?.profile?.sub   || null,
    isAuthenticated: auth.isAuthenticated,
    authHeaders: auth.isAuthenticated
      ? { Authorization: `Bearer ${auth.user?.access_token}` }
      : {},
  };
}

export default useAuthToken;
