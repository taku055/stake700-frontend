import { useEffect } from "react";
import { useLocation } from "@/router";
import { userState } from "@/state/userState";
import { routes } from "@/config/routes";

const DASHBOARD_BY_ROLE: Record<string, string> = {
  AGENT: routes.agent(),
};

/**
 * Agents don't use the player lobby: send them to their dashboard.
 * Returns true while a redirect is pending.
 */
export function useAgentRedirect(): boolean {
  const location = useLocation();
  const role = userState.value?.role;
  const target = role ? DASHBOARD_BY_ROLE[role] : undefined;

  useEffect(() => {
    if (target) location.route(target, true);
  }, [target, location]);

  return !!target;
}
