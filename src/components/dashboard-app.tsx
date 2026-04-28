"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  startTransition,
} from "react";
import {
  Bell,
  Building2,
  CheckCheck,
  ClipboardList,
  FileText,
  ImagePlus,
  LogOut,
  Phone,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import type { SessionUser } from "@/lib/auth";
import type { CommunityItem, DashboardData, OpenOrderItem } from "@/lib/dashboard-types";

type DashboardAppProps = {
  initialData: DashboardData;
  currentUser: SessionUser;
};

type AsyncState = {
  isLoading: boolean;
  error: string;
  success: string;
};

const statusMeta = {
  OPEN: {
    label: "Nije urađeno",
    dot: "bg-emerald-500",
    button: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  ON_HOLD: {
    label: "Na čekanju",
    dot: "bg-amber-400",
    button: "border-amber-200 bg-amber-50 text-amber-800",
  },
  IMPOSSIBLE: {
    label: "Nemoguće uraditi",
    dot: "bg-rose-500",
    button: "border-rose-200 bg-rose-50 text-rose-800",
  },
} as const;

function formatDateTime(value: string | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("sr-RS", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function sanitizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function classNames(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function ModalShell({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-2 sm:items-center sm:p-6">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/65 bg-white p-5 shadow-[0_30px_90px_rgba(15,23,42,0.26)] sm:p-7">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CommunityHistorySection({
  community,
  historyQuery,
  setHistoryQuery,
}: {
  community: CommunityItem;
  historyQuery: string;
  setHistoryQuery: (value: string) => void;
}) {
  const deferredHistoryQuery = useDeferredValue(historyQuery);
  const filteredHistory = community.history.filter((item) => {
    const haystack =
      `${item.issue} ${item.contactPerson} ${item.phone} ${item.completion?.executorName || ""} ${item.completion?.material || ""} ${item.completion?.amountCharged || ""}`.toLowerCase();
    return haystack.includes(deferredHistoryQuery.toLowerCase());
  });

  return (
    <div className="mt-4">
      <label className="flex items-center gap-3 rounded-[1.4rem] border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          value={historyQuery}
          onChange={(event) => setHistoryQuery(event.target.value)}
          placeholder="Pretraga istorije po izvršiocu, materijalu ili opisu"
          className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </label>

      <div className="mt-4 space-y-3">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item) => (
            <div key={item.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className={classNames("h-3 w-3 rounded-full", statusMeta[item.status].dot)} />
                <p className="font-semibold text-slate-900">{item.issue}</p>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  {formatDateTime(item.completedAt)}
                </span>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-slate-600">
                <p>
                  <span className="font-medium text-slate-800">Izvršilac:</span>{" "}
                  {item.completion?.executorName || "-"}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Materijal:</span>{" "}
                  {item.completion?.material || "-"}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Naplaćeno:</span>{" "}
                  {item.completion?.amountCharged || "-"}
                </p>
                <p>
                  <span className="font-medium text-slate-800">
                    Urađeno na adresi i vreme završetka:
                  </span>{" "}
                  {item.completion?.completionSummary || "-"}
                </p>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {item.completion?.attachments.length ? (
                  item.completion.attachments.map((photo) => (
                    <a
                      key={photo.id}
                      href={photo.dataUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="overflow-hidden rounded-2xl bg-slate-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.dataUrl}
                        alt={photo.fileName}
                        className="h-20 w-full object-cover"
                      />
                    </a>
                  ))
                ) : (
                  <div className="col-span-3 rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
                    Nema dodatih slika radova.
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            Nema istorije za zadatu pretragu.
          </div>
        )}
      </div>
    </div>
  );
}

export function DashboardApp({ initialData, currentUser }: DashboardAppProps) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState<"communities" | "orders">("communities");
  const [detailTab, setDetailTab] = useState<"active" | "history">("active");
  const [query, setQuery] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");
  const [selectedCommunityId, setSelectedCommunityId] = useState(
    initialData.communities[0]?.id || "",
  );
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [completionOrder, setCompletionOrder] = useState<OpenOrderItem | null>(null);
  const [asyncState, setAsyncState] = useState<AsyncState>({
    isLoading: false,
    error: "",
    success: "",
  });
  const previousOrderIdsRef = useRef(new Set(initialData.openOrders.map((order) => order.id)));
  const deferredQuery = useDeferredValue(query);
  const resolvedCommunityId =
    data.communities.some((community) => community.id === selectedCommunityId)
      ? selectedCommunityId
      : data.communities[0]?.id || "";

  const selectedCommunity =
    data.communities.find((community) => community.id === resolvedCommunityId) || null;

  const playAlertTone = useCallback(() => {
    const audioContext = new window.AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.03;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.18);
  }, []);

  const notifyAboutOrders = useCallback((orders: OpenOrderItem[]) => {
    playAlertTone();

    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    for (const order of orders) {
      new Notification("Novi nalog", {
        body: `${order.communityAddress} | ${order.contactPerson}`,
      });
    }
  }, [playAlertTone]);

  const syncDashboard = useCallback(async (triggerNotifications: boolean) => {
    const response = await fetch("/api/dashboard", { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Ne mogu da osvežim podatke.");
    }

    const nextData = (await response.json()) as DashboardData;
    const previousOrderIds = previousOrderIdsRef.current;
    const newOrders = nextData.openOrders.filter((order) => !previousOrderIds.has(order.id));

    startTransition(() => {
      setData(nextData);
    });

    previousOrderIdsRef.current = new Set(nextData.openOrders.map((order) => order.id));

    if (triggerNotifications && newOrders.length > 0) {
      notifyAboutOrders(newOrders);
    }
  }, [notifyAboutOrders]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void syncDashboard(true).catch(() => {
        return undefined;
      });
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [syncDashboard]);

  async function refreshDashboard(successMessage?: string) {
    setAsyncState((current) => ({
      ...current,
      isLoading: true,
      error: "",
      success: successMessage || "",
    }));

    try {
      await syncDashboard(false);
      setAsyncState((current) => ({
        ...current,
        isLoading: false,
        success: successMessage || current.success,
      }));
    } catch (error) {
      setAsyncState({
        isLoading: false,
        error: error instanceof Error ? error.message : "Došlo je do greške.",
        success: "",
      });
    }
  }

  async function handleCommunitySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setAsyncState({ isLoading: true, error: "", success: "" });

    const response = await fetch("/api/communities", {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setAsyncState({
        isLoading: false,
        error: payload.error || "Ne mogu da sačuvam stambenu zajednicu.",
        success: "",
      });
      return;
    }

    setShowCommunityModal(false);
    event.currentTarget.reset();
    await refreshDashboard("Stambena zajednica je sačuvana.");
  }

  async function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setAsyncState({ isLoading: true, error: "", success: "" });

    const response = await fetch("/api/work-orders", {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setAsyncState({
        isLoading: false,
        error: payload.error || "Ne mogu da sačuvam nalog.",
        success: "",
      });
      return;
    }

    setShowOrderModal(false);
    event.currentTarget.reset();
    await refreshDashboard("Novi nalog je dodat.");
  }

  async function handleStatusChange(orderId: string, status: OpenOrderItem["status"]) {
    setAsyncState({ isLoading: true, error: "", success: "" });

    const response = await fetch(`/api/work-orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setAsyncState({
        isLoading: false,
        error: payload.error || "Ne mogu da promenim status.",
        success: "",
      });
      return;
    }

    await refreshDashboard("Status naloga je ažuriran.");
  }

  async function handleCompleteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!completionOrder) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    setAsyncState({ isLoading: true, error: "", success: "" });

    const response = await fetch(`/api/work-orders/${completionOrder.id}/complete`, {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setAsyncState({
        isLoading: false,
        error: payload.error || "Ne mogu da završim nalog.",
        success: "",
      });
      return;
    }

    setCompletionOrder(null);
    event.currentTarget.reset();
    await refreshDashboard("Nalog je prebačen u istoriju.");
  }

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setAsyncState({
        isLoading: false,
        error: "Browser ne podržava sistemske notifikacije.",
        success: "",
      });
      return;
    }

    const permission = await Notification.requestPermission();
    setAsyncState({
      isLoading: false,
      error: permission === "granted" ? "" : "Notifikacije nisu odobrene.",
      success:
        permission === "granted" ? "Notifikacije su uključene za nove naloge." : "",
    });
  }

  const filteredCommunities = data.communities.filter((community) => {
    const haystack = `${community.address} ${community.pib} ${community.mb}`.toLowerCase();
    return haystack.includes(deferredQuery.toLowerCase());
  });

  const filteredOrders = data.openOrders.filter((order) => {
    const haystack =
      `${order.communityAddress} ${order.pib} ${order.mb} ${order.contactPerson} ${order.phone} ${order.issue}`.toLowerCase();
    return haystack.includes(deferredQuery.toLowerCase());
  });

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#115e59,transparent_28%),linear-gradient(180deg,#f4efe5,#edf3ef_48%,#d9e8df)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-3 py-3 sm:px-5 sm:py-5">
        <header className="rounded-[2rem] border border-white/70 bg-white/85 p-4 shadow-[0_22px_80px_rgba(15,23,42,0.12)] backdrop-blur sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white">
                  UNI-TECH 021
                </span>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
                  Mrežno korišćenje
                </span>
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Stambene zajednice i nalozi u jednom radnom toku
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                Brz unos zajednica, prijava kvarova, statusi majstora, završetak
                naloga sa slikama i automatska istorija po adresi.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row xl:flex-col">
              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-950 px-4 py-3 text-sm text-white">
                <div className="flex items-center gap-2 text-slate-300">
                  <UserRound className="h-4 w-4" />
                  Prijavljen korisnik
                </div>
                <p className="mt-2 font-semibold">{currentUser.name}</p>
                <p className="text-xs text-slate-400">{currentUser.email}</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void enableNotifications()}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                >
                  <Bell className="h-4 w-4" />
                  Obaveštenja
                </button>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                  >
                    <LogOut className="h-4 w-4" />
                    Odjava
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 lg:grid-cols-[1.35fr_0.65fr]">
            <label className="flex items-center gap-3 rounded-[1.7rem] border border-slate-200 bg-white px-4 py-4 shadow-sm">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Pretraga po S.Z. adresi, PIB, MB, kontaktu ili opisu kvara"
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[1.4rem] bg-white px-4 py-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Otvoreni</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">
                  {data.statusCounts.OPEN}
                </p>
              </div>
              <div className="rounded-[1.4rem] bg-white px-4 py-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Čekanje</p>
                <p className="mt-2 text-3xl font-semibold text-amber-600">
                  {data.statusCounts.ON_HOLD}
                </p>
              </div>
              <div className="rounded-[1.4rem] bg-white px-4 py-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Nemoguće
                </p>
                <p className="mt-2 text-3xl font-semibold text-rose-600">
                  {data.statusCounts.IMPOSSIBLE}
                </p>
              </div>
            </div>
          </div>
        </header>

        {(asyncState.error || asyncState.success) && (
          <div
            className={classNames(
              "mt-4 rounded-[1.6rem] border px-4 py-3 text-sm shadow-sm",
              asyncState.error
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700",
            )}
          >
            {asyncState.error || asyncState.success}
          </div>
        )}

        <section className="mt-4 grid flex-1 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <div className="rounded-[2rem] border border-white/75 bg-white/85 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.1)] backdrop-blur sm:p-5">
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-[1.2rem] bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("communities")}
                  className={classNames(
                    "flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition",
                    activeTab === "communities"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600",
                  )}
                >
                  <Building2 className="h-4 w-4" />
                  Stambene zajednice
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={classNames(
                    "flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition",
                    activeTab === "orders"
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600",
                  )}
                >
                  <ClipboardList className="h-4 w-4" />
                  Nalozi
                  <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">
                    {data.openOrders.length}
                  </span>
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCommunityModal(true)}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                >
                  <Plus className="h-4 w-4" />
                  S.Z. Unos
                </button>
                <button
                  type="button"
                  onClick={() => setShowOrderModal(true)}
                  className="flex items-center gap-2 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" />
                  Novi nalog
                </button>
              </div>
            </div>

            {activeTab === "communities" ? (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {filteredCommunities.length > 0 ? (
                  filteredCommunities.map((community) => (
                    <button
                      key={community.id}
                      type="button"
                      onClick={() => {
                        setSelectedCommunityId(community.id);
                        setDetailTab("active");
                      }}
                      className={classNames(
                        "group rounded-[1.7rem] border p-4 text-left transition",
                        selectedCommunity?.id === community.id
                          ? "border-teal-300 bg-teal-50/85 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm",
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                            S.Z. Adresa
                          </p>
                          <h3 className="mt-2 text-lg font-semibold text-slate-950">
                            {community.address}
                          </h3>
                        </div>
                        <div className="rounded-full bg-slate-950 px-2.5 py-1 text-xs font-medium text-white">
                          {community.activeOrders.length} aktivno
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">PIB</p>
                          <p className="mt-1 font-medium text-slate-800">{community.pib}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-slate-400">MB</p>
                          <p className="mt-1 font-medium text-slate-800">{community.mb}</p>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-[1.7rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-500 md:col-span-2">
                    Nema rezultata za zadatu pretragu.
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <article
                      key={order.id}
                      className="rounded-[1.7rem] border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-2xl">
                          <div className="flex flex-wrap items-center gap-3">
                            <span
                              className={classNames("h-3 w-3 rounded-full", statusMeta[order.status].dot)}
                            />
                            <h3 className="text-lg font-semibold text-slate-950">
                              {order.communityAddress}
                            </h3>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                              {statusMeta[order.status].label}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                            <p>
                              <span className="font-medium text-slate-800">Kontakt:</span>{" "}
                              {order.contactPerson}
                            </p>
                            <p>
                              <span className="font-medium text-slate-800">PIB / MB:</span>{" "}
                              {order.pib} / {order.mb}
                            </p>
                            <p className="sm:col-span-2">
                              <span className="font-medium text-slate-800">Kvar:</span>{" "}
                              {order.issue}
                            </p>
                            <p>
                              <span className="font-medium text-slate-800">Telefon:</span>{" "}
                              <a
                                href={`tel:${sanitizePhone(order.phone)}`}
                                className="text-teal-700 underline decoration-teal-200 underline-offset-4"
                              >
                                {order.phone}
                              </a>
                            </p>
                            <p>
                              <span className="font-medium text-slate-800">Uneto:</span>{" "}
                              {formatDateTime(order.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 lg:min-w-[270px]">
                          <div className="grid grid-cols-3 gap-2">
                            {(
                              ["OPEN", "ON_HOLD", "IMPOSSIBLE"] as Array<OpenOrderItem["status"]>
                            ).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => void handleStatusChange(order.id, status)}
                                className={classNames(
                                  "rounded-2xl border px-3 py-2 text-xs font-semibold transition",
                                  statusMeta[status].button,
                                  order.status === status && "ring-2 ring-slate-900/10",
                                )}
                              >
                                {status === "OPEN"
                                  ? "Zeleno"
                                  : status === "ON_HOLD"
                                    ? "Žuto"
                                    : "Crveno"}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => setCompletionOrder(order)}
                            className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                          >
                            Završi nalog
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-[1.7rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-500">
                    Trenutno nema aktivnih naloga za prikaz.
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="rounded-[2rem] border border-white/75 bg-white/85 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.1)] backdrop-blur sm:p-5">
            {selectedCommunity ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-teal-700">
                      Detalj stambene zajednice
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                      {selectedCommunity.address}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      PIB {selectedCommunity.pib} | MB {selectedCommunity.mb}
                    </p>
                  </div>
                  <div className="rounded-[1.4rem] bg-slate-950 px-4 py-3 text-right text-white">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                      Istorija radova
                    </p>
                    <p className="mt-1 text-2xl font-semibold">{selectedCommunity.history.length}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-[1.5rem] bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Zaduženje</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedCommunity.chargeInfo}
                  </p>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-slate-200 p-4">
                    <div className="flex items-center gap-2">
                      <ImagePlus className="h-4 w-4 text-slate-500" />
                      <p className="text-sm font-semibold text-slate-800">Fotografije S.Z.</p>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {selectedCommunity.photos.length > 0 ? (
                        selectedCommunity.photos.map((photo) => (
                          <a
                            key={photo.id}
                            href={photo.dataUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="overflow-hidden rounded-2xl bg-slate-100"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.dataUrl}
                              alt={photo.fileName}
                              className="h-24 w-full object-cover"
                            />
                          </a>
                        ))
                      ) : (
                        <div className="col-span-2 rounded-2xl bg-slate-50 px-4 py-6 text-sm text-slate-500">
                          Nema dodatih slika.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 p-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-500" />
                      <p className="text-sm font-semibold text-slate-800">Ugovor</p>
                    </div>
                    {selectedCommunity.contract ? (
                      <a
                        href={selectedCommunity.contract.dataUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                      >
                        Otvori {selectedCommunity.contract.fileName}
                      </a>
                    ) : (
                      <p className="mt-4 text-sm text-slate-500">Ugovor nije dodat.</p>
                    )}
                  </div>
                </div>

                <div className="mt-5 inline-flex rounded-[1.2rem] bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setDetailTab("active")}
                    className={classNames(
                      "rounded-2xl px-4 py-2 text-sm font-medium transition",
                      detailTab === "active" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600",
                    )}
                  >
                    Aktivni nalozi
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("history")}
                    className={classNames(
                      "rounded-2xl px-4 py-2 text-sm font-medium transition",
                      detailTab === "history"
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600",
                    )}
                  >
                    Istorija
                  </button>
                </div>

                {detailTab === "active" ? (
                  <div className="mt-4 space-y-3">
                    {selectedCommunity.activeOrders.length > 0 ? (
                      selectedCommunity.activeOrders.map((order) => (
                        <div
                          key={order.id}
                          className="rounded-[1.5rem] border border-slate-200 bg-white p-4"
                        >
                          <div className="flex items-center gap-2">
                            <span className={classNames("h-3 w-3 rounded-full", statusMeta[order.status].dot)} />
                            <p className="font-semibold text-slate-900">{order.contactPerson}</p>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-slate-600">{order.issue}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                            <a
                              href={`tel:${sanitizePhone(order.phone)}`}
                              className="inline-flex items-center gap-1 text-teal-700 underline decoration-teal-200 underline-offset-4"
                            >
                              <Phone className="h-4 w-4" />
                              {order.phone}
                            </a>
                            <span>{formatDateTime(order.createdAt)}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                        Nema aktivnih naloga za ovu stambenu zajednicu.
                      </div>
                    )}
                  </div>
                ) : (
                  <CommunityHistorySection
                    community={selectedCommunity}
                    historyQuery={historyQuery}
                    setHistoryQuery={setHistoryQuery}
                  />
                )}
              </>
            ) : (
              <div className="flex h-full min-h-[320px] items-center justify-center rounded-[1.7rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                Dodajte prvu stambenu zajednicu da bi se ovde prikazao detalj.
              </div>
            )}
          </aside>
        </section>
      </div>

      {showCommunityModal ? (
        <ModalShell
          title="S.Z. Unos"
          description="Dodajte adresu, PIB, MB, zaduženje, slike i ugovor za novu stambenu zajednicu."
          onClose={() => setShowCommunityModal(false)}
        >
          <form onSubmit={(event) => void handleCommunitySubmit(event)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-700">S.Z. Adresa</span>
                <input required name="address" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">PIB</span>
                <input required name="pib" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">MB</span>
                <input required name="mb" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-700">Zaduženje</span>
                <textarea required name="chargeInfo" rows={4} placeholder="Održavanje, upravnik, spremanje i dodatne napomene" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Slike</span>
                <input multiple accept="image/*" name="photos" type="file" className="w-full rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Ugovor</span>
                <input accept="application/pdf,image/*" name="contract" type="file" className="w-full rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm" />
              </label>
            </div>

            <button type="submit" disabled={asyncState.isLoading} className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500">
              {asyncState.isLoading ? "Sačuvavanje..." : "Sačuvaj"}
            </button>
          </form>
        </ModalShell>
      ) : null}

      {showOrderModal ? (
        <ModalShell
          title="Novi nalog"
          description="Izaberite stambenu zajednicu i unesite prijavu kvara sa kontakt podacima."
          onClose={() => setShowOrderModal(false)}
        >
          <form onSubmit={(event) => void handleOrderSubmit(event)} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Stambena zajednica</span>
              <select required name="communityId" defaultValue={selectedCommunity?.id || ""} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100">
                <option value="" disabled>Izaberite adresu</option>
                {data.communities.map((community) => (
                  <option key={community.id} value={community.id}>
                    {community.address}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Kontakt osoba</span>
                <input required name="contactPerson" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Broj telefona</span>
                <input required name="phone" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Opis kvara</span>
              <textarea required name="issue" rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
            </label>

            <button type="submit" disabled={asyncState.isLoading} className="w-full rounded-2xl bg-teal-700 px-5 py-3 font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-500">
              {asyncState.isLoading ? "Sačuvavanje..." : "Sačuvaj nalog"}
            </button>
          </form>
        </ModalShell>
      ) : null}

      {completionOrder ? (
        <ModalShell
          title="Završetak naloga"
          description={`Upišite izvršenje i dodajte slike radova za adresu ${completionOrder.communityAddress}.`}
          onClose={() => setCompletionOrder(null)}
        >
          <form onSubmit={(event) => void handleCompleteSubmit(event)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Ime i Prezime izvršioca</span>
                <input required name="executorName" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Materijal</span>
                <input required name="material" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Naplaćeno</span>
                <input required name="amountCharged" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Vreme završetka</span>
                <input required name="finishedAt" type="datetime-local" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Urađeno na adresi i vreme završetka</span>
              <textarea required name="completionSummary" rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-100" />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Slike izvedenih radova</span>
              <input multiple accept="image/*" name="photos" type="file" className="w-full rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm" />
            </label>

            <button type="submit" disabled={asyncState.isLoading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500">
              <CheckCheck className="h-4 w-4" />
              {asyncState.isLoading ? "Završavanje..." : "Gotovo"}
            </button>
          </form>
        </ModalShell>
      ) : null}
    </main>
  );
}
