import { useAuth } from "../auth/AuthContext";

function useSignOut() {
  const { signOut } = useAuth();
  return signOut;
}

export default useSignOut;
