"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  useItems,
  getCurrentUser,
  clearCurrentUser,
} from "@/lib/useItems";
import { AuthUser, AppNotification, ItemWithDetail } from "@/lib/types";
import { HomeView } from "@/components/dashboard/HomeView";
import { ClaimsView } from "@/components/dashboard/ClaimsView";
import { ReportIssueView } from "@/components/dashboard/ReportIssueView";
import { ReportFormView } from "@/components/dashboard/ReportFormView";
import { ItemDetailView } from "@/components/dashboard/ItemDetailView";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { NotificationsPanel } from "@/components/dashboard/NotificationsPanel";
import { FilterModal } from "@/components/dashboard/FilterModal";
import { BottomNav } from "@/components/dashboard/BottomNav";

type View = "home" | "claims" | "report" | "profile" | "detail" | "reportForm";

export default function Dashboard() {
  const router = useRouter();
  const {
    items,
    loading,
    userItems,
    userItemsLoading,
    fetchUserItems,
    myReports,
    myReportsLoading,
    fetchMyReports,
    notifications,
    notificationsLoading,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    toggleClaim,
    submitReport,
  } = useItems();
  const [view, setView] = useState<View>("home");
  const [previousView, setPreviousView] = useState<
    "home" | "claims" | "report" | "profile"
  >("home");
  const [selectedItem, setSelectedItem] = useState<ItemWithDetail | null>(null);
  const [reportItem, setReportItem] = useState<ItemWithDetail | null>(null);
  const [reportBackTo, setReportBackTo] = useState<"detail" | "report">(
    "detail",
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Filter states for Browse
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedZone, setSelectedZone] = useState("All");
  const [claimStatusFilter, setClaimStatusFilter] = useState<
    "all" | "available" | "claimed"
  >("available");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadUser = async () => {
      await Promise.resolve();
      if (!cancelled) setCurrentUser(getCurrentUser());
    };

    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  // Derive categories and zones from data
  const categories = useMemo(() => {
    const set = new Set(
      items.map((item) => item.category?.name).filter(Boolean) as string[],
    );
    return ["All", ...Array.from(set)];
  }, [items]);

  const zones = useMemo(() => {
    const set = new Set(
      items.map((item) => item.zoneLabel).filter(Boolean) as string[],
    );
    return ["All", ...Array.from(set)];
  }, [items]);

  // Fetch user items when Claims tab opens
  useEffect(() => {
    if (view === "claims") {
      const user = getCurrentUser();
      if (user) fetchUserItems(user.userID);
    }
  }, [view, fetchUserItems]);

  // Fetch the student's own reports when the Reports tab opens
  useEffect(() => {
    if (view === "report") {
      const user = getCurrentUser();
      if (user) fetchMyReports(user.userID);
    }
  }, [view, fetchMyReports]);

  // Load notifications once the signed-in user is known
  useEffect(() => {
    if (currentUser) fetchNotifications(currentUser.userID);
  }, [currentUser, fetchNotifications]);

  // Refresh notifications when the tab regains focus (no realtime channel)
  useEffect(() => {
    const handleFocus = () => {
      const user = getCurrentUser();
      if (user) fetchNotifications(user.userID);
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications],
  );

  const handleSelectItem = (item: ItemWithDetail) => {
    setSelectedItem(item);
    if (view !== "detail" && view !== "reportForm") {
      setPreviousView(view);
    }
    setView("detail");
  };

  const handleOpenReportForm = (item: ItemWithDetail) => {
    setReportItem(item);
    setReportBackTo("detail");
    setView("reportForm");
  };

  const handleToggleClaim = async (itemID: number) => {
    try {
      const updated = await toggleClaim(itemID);
      if (updated) setSelectedItem(updated);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update your claim",
      );
    }
  };

  const handleSubmitReport = async (data: {
    itemID: number;
    reportType: string;
    description: string;
  }) => {
    await submitReport(data);

    const user = getCurrentUser();
    if (user) await fetchMyReports(user.userID);

    toast.success("Report submitted. Staff will review it.");
    setView("report");
  };

  const handleOpenReportedItem = (itemID: number) => {
    const item = items.find((entry) => entry.itemID === itemID);
    if (!item) {
      toast.error("That item is no longer available.");
      return;
    }

    setSelectedItem(item);
    setPreviousView("report");
    setView("detail");
  };

  const handleOpenNotifications = () => {
    setShowNotifications(true);
    if (currentUser) fetchNotifications(currentUser.userID);
  };

  const handleSelectNotification = async (notification: AppNotification) => {
    setShowNotifications(false);

    if (currentUser && !notification.isRead) {
      markNotificationRead(currentUser.userID, notification.id).catch(() => {
        // The list is refreshed on focus, so a failed write self-corrects.
      });
    }

    const match = notification.link?.match(/[?&]item=(\d+)/);
    if (!match) return;

    const itemID = Number(match[1]);
    const item = items.find((entry) => entry.itemID === itemID);

    if (item) {
      setSelectedItem(item);
      setPreviousView("home");
      setView("detail");
    } else {
      toast.error("That item is no longer available.");
    }
  };

  const handleMarkAllNotificationsRead = () => {
    if (!currentUser) return;
    markAllNotificationsRead(currentUser.userID).catch(() => {
      toast.error("Could not mark notifications as read.");
    });
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === "All") {
      setSelectedZone("All");
      setClaimStatusFilter("all");
    }
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedZone("All");
    setClaimStatusFilter("available");
    setSearchQuery("");
  };

  const handleLogout = () => {
    clearCurrentUser();
    setCurrentUser(null);
    router.replace("/");
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#121212] text-zinc-100 font-sans md:max-w-md md:mx-auto md:border-x md:border-zinc-900 overflow-hidden relative">
      {view === "home" && (
        <HomeView
          items={items}
          loading={loading}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={handleCategorySelect}
          selectedZone={selectedZone}
          claimStatusFilter={claimStatusFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectItem={handleSelectItem}
          onOpenFilter={() => setShowFilterModal(true)}
          onReport={() => setView("report")}
          unreadCount={unreadCount}
          onOpenNotifications={handleOpenNotifications}
          userName={currentUser?.fullName ?? null}
        />
      )}

      {view === "claims" && (
        <ClaimsView
          items={userItems}
          loading={userItemsLoading}
          onSelectItem={handleSelectItem}
          onBack={() => setView("home")}
        />
      )}

      {view === "report" && (
        <ReportIssueView
          reports={myReports}
          loading={myReportsLoading}
          onSelectItem={handleOpenReportedItem}
        />
      )}

      {view === "reportForm" && reportItem && (
        <ReportFormView
          item={reportItem}
          onBack={() => setView(reportBackTo)}
          onSubmit={handleSubmitReport}
        />
      )}

      {view === "profile" && (
        <ProfileView user={currentUser} onLogout={handleLogout} />
      )}

      {view === "detail" && selectedItem && (
        <ItemDetailView
          item={selectedItem}
          onBack={() => setView(previousView)}
          onToggleClaim={handleToggleClaim}
          onReport={() => handleOpenReportForm(selectedItem)}
        />
      )}

      {view !== "detail" && view !== "reportForm" && (
        <BottomNav view={view} setView={setView} />
      )}

      <FilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        categories={categories}
        zones={zones}
        filters={{
          category: selectedCategory,
          zone: selectedZone,
          claimStatus: claimStatusFilter,
        }}
        onFilterChange={(f) => {
          setSelectedCategory(f.category);
          setSelectedZone(f.zone);
          setClaimStatusFilter(f.claimStatus);
        }}
        onReset={resetFilters}
      />

      {showNotifications && (
        <NotificationsPanel
          notifications={notifications}
          loading={notificationsLoading}
          onClose={() => setShowNotifications(false)}
          onSelect={handleSelectNotification}
          onMarkAllRead={handleMarkAllNotificationsRead}
        />
      )}
    </div>
  );
}
