import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { NotificationItem } from "../components/NotificationBell";
import {
  fetchRemediationUpdates,
  markRemediationUpdateRead,
  type RemediationUpdateItem,
} from "../lib/pointVerifications";
import {
  fetchOfficerPublicComplaintNotifications,
  markOfficerPublicComplaintNotificationRead,
  type OfficerPublicComplaintNotification,
} from "../lib/publicPortal";

/**
 * Single source of truth for the officer notification bell — used by both
 * the Officer Dashboard/Profile shell and the Map/Datasets/Analytics
 * workspace shell so the notification button behaves identically (same
 * data, same read/unread handling, same navigation) everywhere it appears.
 */
export function useWorkflowNotifications() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [workflowUpdates, setWorkflowUpdates] = useState<RemediationUpdateItem[]>([]);
  const [publicComplaintUpdates, setPublicComplaintUpdates] = useState<OfficerPublicComplaintNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const loadWorkflowNotifications = useCallback(async () => {
    if (!user) {
      setWorkflowUpdates([]);
      setPublicComplaintUpdates([]);
      return;
    }
    const controller = new AbortController();
    setNotificationsLoading(true);
    try {
      const canReceivePublicComplaints = ["ae", "aee", "commissioner"].includes(user.role);
      const [workflowResult, publicResult] = await Promise.allSettled([
        fetchRemediationUpdates(controller.signal),
        canReceivePublicComplaints
          ? fetchOfficerPublicComplaintNotifications(controller.signal)
          : Promise.resolve([] as OfficerPublicComplaintNotification[]),
      ]);

      // Preserve the existing remediation notification workflow even when the
      // optional public-complaint endpoint is unavailable or still bootstrapping.
      if (workflowResult.status === "fulfilled") {
        setWorkflowUpdates(workflowResult.value);
      } else if ((workflowResult.reason as Error).name !== "AbortError") {
        console.error("Unable to load workflow notifications", workflowResult.reason);
      }

      if (publicResult.status === "fulfilled") {
        setPublicComplaintUpdates(publicResult.value);
      } else if ((publicResult.reason as Error).name !== "AbortError") {
        console.error("Unable to load public complaint notifications", publicResult.reason);
      }
    } finally {
      setNotificationsLoading(false);
    }
  }, [user?.id, user?.role]);

  useEffect(() => {
    void loadWorkflowNotifications();
    const timer = window.setInterval(() => void loadWorkflowNotifications(), 30_000);
    const refresh = () => void loadWorkflowNotifications();
    window.addEventListener("remediation-notifications-changed", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("remediation-notifications-changed", refresh);
    };
  }, [loadWorkflowNotifications]);

  const notifications = useMemo<NotificationItem[]>(() => {
    const remediationItems = workflowUpdates.map((item) => {
      const title =
        item.source === "remediation_submitted"
          ? user?.role === "admin"
            ? "Architect remediation approval required"
            : "AEE approval required"
          : item.source === "remediation_returned"
            ? "Work returned for correction"
            : item.source === "remediation_commissioner_accepted"
              ? "Commissioner accepted work"
              : item.source === "remediation_approved"
                ? "Admin approved remediation"
                : item.source === "remediation_rejected"
                  ? "Admin returned remediation"
                  : item.source === "remediation_aee_approved" && user?.role === "commissioner"
                    ? "Commissioner acceptance required"
                    : "AEE approved work as Good";
      return {
        id: item.notification_id,
        title,
        body: item.message,
        timestamp: new Date(item.created_at).toLocaleString(),
        read: Boolean(item.read_at),
        workflowVerificationId: item.verification_id,
      } satisfies NotificationItem;
    });

    const publicItems = publicComplaintUpdates.map((item) => ({
      id: item.notification_id,
      title: item.title,
      body: item.message,
      timestamp: new Date(item.created_at).toLocaleString(),
      read: Boolean(item.read_at),
      publicComplaintId: item.complaint_id,
    } satisfies NotificationItem));

    return [...publicItems, ...remediationItems].sort((left, right) =>
      new Date(right.timestamp ?? 0).getTime() - new Date(left.timestamp ?? 0).getTime()
    );
  }, [workflowUpdates, publicComplaintUpdates, user?.role]);

  const unreadCount = useMemo(
    () =>
      workflowUpdates.filter((item) => !item.read_at).length +
      publicComplaintUpdates.filter((item) => !item.read_at).length,
    [workflowUpdates, publicComplaintUpdates],
  );

  const openNotification = useCallback(async (item: NotificationItem) => {
    if (item.publicComplaintId) {
      setPublicComplaintUpdates((current) => current.map((update) =>
        update.notification_id === item.id
          ? { ...update, read_at: update.read_at ?? new Date().toISOString() }
          : update
      ));
      try {
        await markOfficerPublicComplaintNotificationRead(item.id);
      } catch (reason) {
        console.error("Unable to mark public complaint notification as read", reason);
      }
      navigate(`/public-complaints/${encodeURIComponent(item.publicComplaintId)}`);
      return;
    }

    if (!item.workflowVerificationId) return;
    setWorkflowUpdates((current) => current.map((update) =>
      update.notification_id === item.id
        ? { ...update, read_at: update.read_at ?? new Date().toISOString() }
        : update
    ));
    try {
      await markRemediationUpdateRead(item.id);
    } catch (reason) {
      console.error("Unable to mark workflow notification as read", reason);
    }
    const query = new URLSearchParams({
      workflowVerification: item.workflowVerificationId,
      workflowNotification: item.id,
    });
    navigate(`/map?${query.toString()}`);
  }, [navigate]);

  return {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    reload: loadWorkflowNotifications,
    openNotification,
  };
}
