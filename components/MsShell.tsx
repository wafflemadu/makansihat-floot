import React, { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../helpers/useAuth";
import { readLocal, ONBOARDED_KEY } from "../helpers/msLocal";
import styles from "./MsShell.module.css";

/**
 * The MakanSihat frame for every page: the Figma theme (MsShell.module.css), sign-in,
 * the first-run redirect to 01 Welcome, and scroll-to-top on each screen.
 * Every page except /login needs a signed-in person.
 */
export function MsShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { authState } = useAuth();
  const isLogin = location.pathname === "/login";

  useEffect(() => {
    if (authState.type === "authenticated" && location.pathname === "/" && !readLocal(ONBOARDED_KEY, false)) {
      navigate("/welcome", { replace: true });
    }
  }, [location.pathname, navigate, authState.type]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  let body: React.ReactNode = children;
  if (isLogin) {
    if (authState.type === "authenticated") body = <Navigate to="/" replace />;
  } else if (authState.type === "loading") {
    body = <div className={styles.loading} />;
  } else if (authState.type === "unauthenticated") {
    body = <Navigate to="/login" replace />;
  }
  return <div className={styles.root}>{body}</div>;
}

export default MsShell;
