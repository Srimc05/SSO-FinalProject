/**
 * AuthContext — wraps amazon-cognito-identity-js so no page ever leaves the app.
 * Replaces react-oidc-context. User shape is kept compatible so Dashboard,
 * useAuthToken, and useSignOut need only an import-path change.
 */
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
} from "amazon-cognito-identity-js";

const USER_POOL_ID =
  import.meta.env.VITE_COGNITO_USER_POOL_ID || "eu-central-1_74er6Yfnf";
const CLIENT_ID =
  import.meta.env.VITE_COGNITO_CLIENT_ID || "3t356v1nm5dq54kbthttjev21l";
const COGNITO_DOMAIN =
  import.meta.env.VITE_COGNITO_DOMAIN ||
  "https://eu-central-174er6yfnf.auth.eu-central-1.amazoncognito.com";

const userPool = new CognitoUserPool({
  UserPoolId: USER_POOL_ID,
  ClientId: CLIENT_ID,
});

function buildUserShape(session) {
  const payload = session.getIdToken().decodePayload();
  return {
    access_token: session.getAccessToken().getJwtToken(),
    id_token: session.getIdToken().getJwtToken(),
    profile: {
      email: payload.email,
      sub: payload.sub,
      ...payload,
    },
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restore existing session on mount
  useEffect(() => {
    const cognitoUser = userPool.getCurrentUser();
    if (!cognitoUser) {
      setIsLoading(false);
      return;
    }
    cognitoUser.getSession((err, session) => {
      if (err || !session?.isValid()) {
        setIsLoading(false);
        return;
      }
      setUser(buildUserShape(session));
      setIsLoading(false);
    });
  }, []);

  const signIn = useCallback((email, password) => {
    return new Promise((resolve, reject) => {
      const authDetails = new AuthenticationDetails({
        Username: email,
        Password: password,
      });
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool,
      });
      cognitoUser.authenticateUser(authDetails, {
        onSuccess(session) {
          const userData = buildUserShape(session);
          setUser(userData);
          setError(null);
          resolve(userData);
        },
        onFailure(err) {
          setError(err);
          reject(err);
        },
        newPasswordRequired() {
          const err = Object.assign(new Error("New password required. Contact your admin."), {
            code: "NewPasswordRequired",
          });
          setError(err);
          reject(err);
        },
      });
    });
  }, []);

  const signUp = useCallback(({ name, email, phone, birthdate, password }) => {
    const attrs = [
      new CognitoUserAttribute({ Name: "name",         Value: name }),
      new CognitoUserAttribute({ Name: "email",        Value: email }),
      new CognitoUserAttribute({ Name: "phone_number", Value: phone }),
      new CognitoUserAttribute({ Name: "birthdate",    Value: birthdate }),
    ];
    return new Promise((resolve, reject) => {
      userPool.signUp(email, password, attrs, null, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }, []);

  const confirmSignUp = useCallback((email, code) => {
    const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
    return new Promise((resolve, reject) => {
      cognitoUser.confirmRegistration(code, true, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }, []);

  const resendCode = useCallback((email) => {
    const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
    return new Promise((resolve, reject) => {
      cognitoUser.resendConfirmationCode((err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  }, []);

  const signOut = useCallback(() => {
    const cognitoUser = userPool.getCurrentUser();
    if (cognitoUser) cognitoUser.signOut(); // clears all tokens from localStorage
    setUser(null);
    // No redirect to Cognito hosted UI — we use direct SDK auth, not OIDC flow
    window.location.replace(window.location.origin);
  }, []);

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        user,
        isLoading,
        isAuthenticated: !!user,
        error,
        signIn,
        signOut,
        signUp,
        confirmSignUp,
        resendCode,
      },
    },
    children
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
