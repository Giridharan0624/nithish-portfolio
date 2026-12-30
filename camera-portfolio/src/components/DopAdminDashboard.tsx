"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Aperture,
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  Database,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
  Video,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import {
  isCloudinaryConfigured,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import {
  fetchDopInquiries,
  fetchDopSnapshot,
  markDopInquiryRead,
  removeDopInquiry,
  removeDopWork,
  removeGearItem,
  reorderDopCollection,
  saveDopProfile,
  seedDopStarterData,
  upsertDopWork,
  upsertGearItem,
} from "@/lib/firebase/dop-service";
import { SEED_DOP_PROFILE } from "@/lib/seed-data";
import { formatShortDate } from "@/lib/media";
import type {
  DopInquiry,
  DopProfile,
  DopWork,
  GearCategory,
  GearItem,
  ShootCategory,
} from "@/types/dop";

type AdminTab =
  | "overview"
  | "profile"
  | "content"
  | "works"
  | "gear"
  | "inquiries";

const SHOOT_CATEGORIES: ShootCategory[] = [
  "Narrative",
  "Commercial",
  "Music Video",
  "Documentary",
  "Spec Reel",
];

const GEAR_CATEGORIES: GearCategory[] = [
  "Cameras",
  "Lenses & Optics",
  "Support & Movement",
  "Lighting & Grip",
  "Monitoring & Workflow",
];

export function DopAdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, configured, isAuthorizedAdmin, logout } = useAuth();
  const isPreviewMode = !configured;

  const [tab, setTab] = useState<AdminTab>("overview");
  const [dataLoading, setDataLoading] = useState(true);
  const [source, setSource] = useState<"firestore" | "seed">("seed");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadLabel, setUploadLabel] = useState<string>("");
  const cloudinaryReady = isCloudinaryConfigured();
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [profile, setProfile] = useState<DopProfile>(SEED_DOP_PROFILE);
  const [works, setWorks] = useState<DopWork[]>([]);
  const [gear, setGear] = useState<GearItem[]>([]);
  const [inquiries, setInquiries] = useState<DopInquiry[]>([]);

  const [editingWork, setEditingWork] = useState<DopWork | null>(null);
  const [creditsText, setCreditsText] = useState("");
  const [editingGear, setEditingGear] = useState<GearItem | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAll = useCallback(async () => {
    setDataLoading(true);
    try {
      const [snap, inbox] = await Promise.all([
        fetchDopSnapshot(),
        fetchDopInquiries().catch(() => []),
      ]);
      setProfile(snap.profile);
      setWorks(snap.works);
      setGear(snap.gear);
      setSource(snap.source);
      setInquiries(inbox);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to load data."
      );
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading && !isPreviewMode && (!user || !isAuthorizedAdmin)) {
      router.replace("/admin/login");
    }
  }, [authLoading, isPreviewMode, user, isAuthorizedAdmin, router]);

  useEffect(() => {
    if (!authLoading && (isPreviewMode || (user && isAuthorizedAdmin))) {
      loadAll();
    }
  }, [authLoading, isPreviewMode, user, isAuthorizedAdmin, loadAll]);

  async function handleSeed() {
    if (
      !window.confirm(
        "Seed Firestore (dop_profile, dop_works, dop_gear) with starter mock data?"
      )
    )
      return;
    setSaving(true);
    try {
      await seedDopStarterData();
      showToast("success", "DOP starter data seeded to Firestore.");
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Seed failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveDopProfile(profile);
      setSource("firestore");
      showToast("success", "DOP profile & reel saved.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(
    file: File,
    resourceType: "image" | "video",
    folder: string,
    cb: (url: string) => void
  ) {
    setUploading(true);
    setUploadProgress(0);
    setUploadLabel(
      resourceType === "video" ? "Uploading video..." : "Uploading image..."
    );
    try {
      const result = await uploadToCloudinary(file, {
        resourceType,
        folder,
        onProgress: (pct) => setUploadProgress(pct),
      });
      cb(result.secureUrl);
      showToast(
        "success",
        `${resourceType === "video" ? "Video" : "Image"} uploaded to Cloudinary.`
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Cloudinary upload failed."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadLabel("");
    }
  }

  function openNewWork() {
    setEditingWork({
      id: `new-${Date.now()}`,
      title: "",
      clientOrProduction: "",
      category: "Narrative",
      year: String(new Date().getFullYear()),
      runtime: "03:00",
      role: "Director of Photography",
      director: "",
      camera: "Sony FX6",
      lenses: "Sigma Cine Primes",
      aspectRatio: "2.39:1",
      fpsAndShutter: "24 FPS · 180°",
      colorPipeline: "S-Log3 → Custom LUT",
      logline: "",
      lightingNotes: "",
      stillUrl: "",
      videoUrl: "",
      galleryUrls: [],
      credits: [{ role: "DOP", name: profile.name }],
      featured: false,
      order: works.length,
    });
    setCreditsText(`DOP: ${profile.name}`);
  }

  async function handleSaveWork(e: React.FormEvent) {
    e.preventDefault();
    if (!editingWork) return;
    setSaving(true);
    try {
      const credits = creditsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [role, ...rest] = l.split(":");
          return {
            role: role?.trim() || "Crew",
            name: rest.join(":").trim(),
          };
        });
      await upsertDopWork({ ...editingWork, credits });
      setEditingWork(null);
      showToast("success", "Project saved.");
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveGear(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGear) return;
    setSaving(true);
    try {
      await upsertGearItem(editingGear);
      setEditingGear(null);
      showToast("success", "Gear item saved.");
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function moveRow<T extends { id: string; order: number }>(
    list: T[],
    idx: number,
    dir: -1 | 1,
    col: "dop_works" | "dop_gear"
  ) {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    try {
      await reorderDopCollection(
        col,
        copy.map((item, order) => ({ id: item.id, order }))
      );
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Reorder failed.");
    }
  }

  const unread = inquiries.filter((i) => !i.read).length;

  if (authLoading || (!isPreviewMode && !user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07080a] text-[#e8b95c]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Profile & Reel",
      icon: <User className="h-4 w-4" />,
    },
    {
      id: "content",
      label: "Services & Process",
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "works",
      label: "Frames / Reels",
      icon: <Camera className="h-4 w-4" />,
      badge: works.length,
    },
    {
      id: "gear",
      label: "Gear Locker",
      icon: <SlidersHorizontal className="h-4 w-4" />,
      badge: gear.length,
    },
    {
      id: "inquiries",
      label: "Bookings",
      icon: <Inbox className="h-4 w-4" />,
      badge: unread > 0 ? unread : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#07080a] text-[#f0f2f5] flex flex-col lg:flex-row">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-sm border px-5 py-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] shadow-2xl ${
            toast.type === "success"
              ? "border-[#e8b95c]/50 bg-[#0e1014] text-[#f0f2f5]"
              : "border-red-500/40 bg-red-950/90 text-red-100"
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 ${
              toast.type === "success" ? "text-[#e8b95c]" : "text-red-400"
            }`}
          />
          {toast.text}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#f0f2f5]/10 bg-[#0b0d11] p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-[#f0f2f5]/10">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#e8b95c]/50 bg-[#e8b95c]/10 text-[#e8b95c]">
              <Aperture className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e8b95c]">
                DOP Studio CMS
              </p>
              <p className="text-xs font-medium truncate max-w-[140px]">
                {profile.name}
              </p>
            </div>
          </div>

          <nav className="mt-6 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center justify-between gap-3 rounded-sm px-3.5 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? "bg-[#e8b95c] text-[#07080a] font-medium"
                    : "text-[#8b929e] hover:bg-[#13161c] hover:text-[#f0f2f5]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {t.icon} {t.label}
                </span>
                {t.badge !== undefined && (
                  <span
                    className={`rounded-sm px-1.5 py-0.5 text-[10px] ${
                      tab === t.id
                        ? "bg-black/20 text-[#07080a]"
                        : "bg-[#f0f2f5]/10 text-[#f0f2f5]/80"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-6 pt-6 border-t border-[#f0f2f5]/10 space-y-3">
          <p className="text-[11px] text-[#555c68] truncate">
            {isPreviewMode ? "UI Preview (No Firebase)" : user?.email}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#f0f2f5]/15 px-3 py-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] hover:border-[#e8b95c] hover:text-[#e8b95c]"
            >
              <ExternalLink className="h-3 w-3" /> Live Site
            </Link>
            {!isPreviewMode && (
              <button
                onClick={async () => {
                  await logout();
                  router.replace("/admin/login");
                }}
                className="rounded-sm border border-[#f0f2f5]/15 p-2 text-[#8b929e] hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        {dataLoading ? (
          <div className="flex items-center justify-center py-28 text-[#e8b95c]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-8">
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0f2f5]/10 pb-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                      Dashboard
                    </p>
                    <h1 className="mt-1 text-3xl font-medium">
                      Camera Department Overview
                    </h1>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.18em] ${
                      source === "firestore"
                        ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                        : "border-[#e8b95c]/40 bg-[#e8b95c]/10 text-[#e8b95c]"
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    {source === "firestore"
                      ? "Firestore Connected"
                      : "Preview Mock Data"}
                  </span>
                </div>

                {isPreviewMode && (
                  <div className="rounded-sm border border-[#e8b95c]/45 bg-[#e8b95c]/10 p-4 text-xs text-[#f0f2f5]/90">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#e8b95c] mr-2">
                      UI Preview Mode
                    </span>
                    You&apos;re viewing the Admin Studio without login because Firebase keys aren&apos;t configured in <code>.env.local</code> yet. Once Firebase is connected, this route requires Firebase Auth login.
                  </div>
                )}

                {source === "seed" && !isPreviewMode && (
                  <div className="rounded-sm border border-[#e8b95c]/40 bg-[#e8b95c]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#e8b95c]">
                        Seed DOP Collections to Firestore
                      </h3>
                      <p className="text-xs text-[#8b929e] max-w-xl">
                        Populates <code>dop_profile</code>,{" "}
                        <code>dop_works</code>, and <code>dop_gear</code>{" "}
                        without touching your Director portfolio collections.
                      </p>
                    </div>
                    <button
                      onClick={handleSeed}
                      disabled={saving}
                      className="shrink-0 inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-5 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#07080a] cursor-pointer"
                    >
                      <Database className="h-3.5 w-3.5" />
                      {saving ? "Seeding..." : "Seed DOP Data"}
                    </button>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-3">
                  {[
                    { label: "Shot Projects", val: works.length, t: "works" as AdminTab },
                    { label: "Gear Items", val: gear.length, t: "gear" as AdminTab },
                    { label: "Unread Bookings", val: unread, t: "inquiries" as AdminTab },
                  ].map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setTab(s.t)}
                      className="rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6 text-left hover:border-[#e8b95c]/50 cursor-pointer"
                    >
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b929e]">
                        {s.label}
                      </p>
                      <p className="mt-3 text-4xl font-medium">{s.val}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0f2f5]/10 pb-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                      Identity &amp; Telemetry
                    </p>
                    <h1 className="mt-1 text-3xl font-medium">
                      Profile &amp; Showreel
                    </h1>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-6 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#07080a] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2 rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6">
                  <Field
                    label="Full Name"
                    value={profile.name}
                    onChange={(v) => setProfile({ ...profile, name: v })}
                  />
                  <Field
                    label="Title"
                    value={profile.title}
                    onChange={(v) => setProfile({ ...profile, title: v })}
                  />
                  <Field
                    label="Telemetry Line"
                    value={profile.telemetryLine}
                    onChange={(v) =>
                      setProfile({ ...profile, telemetryLine: v })
                    }
                  />
                  <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
                    <div className="flex-1">
                      <Field
                        label="Showreel Video URL (Cloudinary, YouTube, or Vimeo)"
                        value={profile.reelUrl}
                        onChange={(v) => setProfile({ ...profile, reelUrl: v })}
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 rounded-sm border border-[#e8b95c]/45 bg-[#e8b95c]/10 px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#e8b95c] hover:bg-[#e8b95c] hover:text-[#07080a] transition cursor-pointer whitespace-nowrap">
                      <Video className="h-3.5 w-3.5" />
                      {uploading ? `${uploadProgress}%` : "Upload Reel Video"}
                      <input
                        type="file"
                        accept="video/*"
                        disabled={uploading}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file)
                            handleUpload(file, "video", "nithish-dop/reels", (url) =>
                              setProfile((p) => ({ ...p, reelUrl: url }))
                            );
                        }}
                      />
                    </label>
                  </div>
                  <Field
                    label="Reel Year"
                    value={profile.reelYear}
                    onChange={(v) => setProfile({ ...profile, reelYear: v })}
                  />
                  <Field
                    label="Reel Runtime"
                    value={profile.reelRuntime}
                    onChange={(v) => setProfile({ ...profile, reelRuntime: v })}
                  />
                  <div className="md:col-span-2">
                    <Field
                      label="Hero Headline"
                      value={profile.heroHeadline}
                      onChange={(v) =>
                        setProfile({ ...profile, heroHeadline: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <TextArea
                      label="Hero Subheadline"
                      value={profile.heroSubheadline}
                      onChange={(v) =>
                        setProfile({ ...profile, heroSubheadline: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
                    <div className="flex-1">
                      <Field
                        label="Portrait URL (Cloudinary or external URL)"
                        value={profile.portraitUrl}
                        onChange={(v) =>
                          setProfile({ ...profile, portraitUrl: v })
                        }
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 rounded-sm border border-[#f0f2f5]/20 px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer whitespace-nowrap">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? `${uploadProgress}%` : "Upload Portrait"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploading}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file)
                            handleUpload(
                              file,
                              "image",
                              "nithish-dop/portraits",
                              (url) =>
                                setProfile((p) => ({ ...p, portraitUrl: url }))
                            );
                        }}
                      />
                    </label>
                  </div>
                  {profile.portraitUrl && (
                    <div className="md:col-span-2 flex items-center gap-4 rounded-sm border border-[#f0f2f5]/10 bg-[#07080a] p-3">
                      <img
                        src={profile.portraitUrl}
                        alt="Portrait preview"
                        className="h-14 w-14 rounded-full object-cover object-top border border-[#e8b95c]/40"
                      />
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b929e] truncate flex-1">
                        {profile.portraitUrl}
                      </span>
                    </div>
                  )}
                  {!cloudinaryReady && (
                    <div className="md:col-span-2 rounded-sm border border-[#e8b95c]/30 bg-[#e8b95c]/[0.06] px-4 py-2.5 text-[11px] text-[#8b929e]">
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e8b95c] mr-2">
                        Cloudinary Setup
                      </span>
                      Add <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and{" "}
                      <code>NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> in{" "}
                      <code>.env.local</code> to enable direct image &amp; video uploads.
                    </div>
                  )}
                  {uploading && (
                    <div className="md:col-span-2 space-y-1.5">
                      <div className="flex justify-between font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e8b95c]">
                        <span>{uploadLabel}</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f0f2f5]/10">
                        <div
                          className="h-full bg-[#e8b95c] transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <TextArea
                      label="Visual Philosophy"
                      value={profile.visualPhilosophy}
                      onChange={(v) =>
                        setProfile({ ...profile, visualPhilosophy: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <TextArea
                      label="Bio"
                      rows={5}
                      value={profile.bio}
                      onChange={(v) => setProfile({ ...profile, bio: v })}
                    />
                  </div>
                  <Field
                    label="Email"
                    value={profile.email}
                    onChange={(v) => setProfile({ ...profile, email: v })}
                  />
                  <Field
                    label="Phone"
                    value={profile.phone}
                    onChange={(v) => setProfile({ ...profile, phone: v })}
                  />
                  <Field
                    label="Base Location"
                    value={profile.baseLocation}
                    onChange={(v) =>
                      setProfile({ ...profile, baseLocation: v })
                    }
                  />
                  <Field
                    label="Travel Ready"
                    value={profile.travelReady}
                    onChange={(v) => setProfile({ ...profile, travelReady: v })}
                  />
                  <div className="md:col-span-2 border-t border-[#f0f2f5]/10 pt-4 mt-2">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e8b95c]">
                      Social &amp; Profile Links
                    </p>
                  </div>
                  <Field
                    label="Instagram URL"
                    value={profile.socials.instagram}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, instagram: v },
                      })
                    }
                  />
                  <Field
                    label="Vimeo URL"
                    value={profile.socials.vimeo}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, vimeo: v },
                      })
                    }
                  />
                  <Field
                    label="YouTube URL"
                    value={profile.socials.youtube}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, youtube: v },
                      })
                    }
                  />
                  <Field
                    label="IMDb URL"
                    value={profile.socials.imdb}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, imdb: v },
                      })
                    }
                  />
                  <Field
                    label="Behance URL"
                    value={profile.socials.behance}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, behance: v },
                      })
                    }
                  />
                  <Field
                    label="LinkedIn URL"
                    value={profile.socials.linkedin}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, linkedin: v },
                      })
                    }
                  />
                </div>
              </form>
            )}

            {tab === "content" && (
              <form onSubmit={handleSaveProfile} className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0f2f5]/10 pb-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                      Site Copy &amp; Flow
                    </p>
                    <h1 className="mt-1 text-3xl font-medium">
                      Marquee, Services &amp; Process
                    </h1>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-6 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#07080a] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>

                {/* Craft Marquee Ticker */}
                <div className="rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6 space-y-3">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e8b95c]">
                    Opening Hero Marquee Keywords (One per line)
                  </p>
                  <TextArea
                    label="Scrolling Ticker Words"
                    rows={5}
                    value={(profile.craftTicker || []).join("\n")}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        craftTicker: v
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                {/* WHAT I DO Services */}
                <div className="rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e8b95c]">
                      WHAT I DO — Services Accordion
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          services: [
                            ...(profile.services || []),
                            {
                              num: String(
                                (profile.services?.length || 0) + 1
                              ).padStart(2, "0"),
                              title: "New Service",
                              tag: "Craft",
                              desc: "",
                              deliverables: [],
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[#e8b95c]/45 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#e8b95c] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add Service
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(profile.services || []).map((svc, idx) => (
                      <div
                        key={idx}
                        className="rounded-sm border border-[#f0f2f5]/10 bg-[#07080a] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] text-[#e8b95c]">
                            Service {svc.num}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                services: profile.services.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-[#8b929e] hover:text-red-300 cursor-pointer"
                            title="Remove service"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <Field
                            label="Number"
                            value={svc.num}
                            onChange={(v) => {
                              const next = [...profile.services];
                              next[idx] = { ...svc, num: v };
                              setProfile({ ...profile, services: next });
                            }}
                          />
                          <Field
                            label="Title"
                            value={svc.title}
                            onChange={(v) => {
                              const next = [...profile.services];
                              next[idx] = { ...svc, title: v };
                              setProfile({ ...profile, services: next });
                            }}
                          />
                          <Field
                            label="Tag (e.g. On Set)"
                            value={svc.tag}
                            onChange={(v) => {
                              const next = [...profile.services];
                              next[idx] = { ...svc, tag: v };
                              setProfile({ ...profile, services: next });
                            }}
                          />
                        </div>
                        <TextArea
                          label="Description"
                          rows={2}
                          value={svc.desc}
                          onChange={(v) => {
                            const next = [...profile.services];
                            next[idx] = { ...svc, desc: v };
                            setProfile({ ...profile, services: next });
                          }}
                        />
                        <Field
                          label="Deliverables Pills (comma-separated)"
                          value={(svc.deliverables || []).join(", ")}
                          onChange={(v) => {
                            const next = [...profile.services];
                            next[idx] = {
                              ...svc,
                              deliverables: v
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setProfile({ ...profile, services: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* OUR PROCESS Timeline */}
                <div className="rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e8b95c]">
                      OUR PROCESS — Timeline Stages
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          processSteps: [
                            ...(profile.processSteps || []),
                            {
                              step: String(
                                (profile.processSteps?.length || 0) + 1
                              ).padStart(2, "0"),
                              title: "New Stage",
                              desc: "",
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[#e8b95c]/45 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#e8b95c] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add Stage
                    </button>
                  </div>

                  <div className="space-y-4">
                    {(profile.processSteps || []).map((st, idx) => (
                      <div
                        key={idx}
                        className="rounded-sm border border-[#f0f2f5]/10 bg-[#07080a] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] text-[#e8b95c]">
                            Stage {st.step}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setProfile({
                                ...profile,
                                processSteps: profile.processSteps.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-[#8b929e] hover:text-red-300 cursor-pointer"
                            title="Remove stage"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <Field
                            label="Step #"
                            value={st.step}
                            onChange={(v) => {
                              const next = [...profile.processSteps];
                              next[idx] = { ...st, step: v };
                              setProfile({ ...profile, processSteps: next });
                            }}
                          />
                          <div className="sm:col-span-2">
                            <Field
                              label="Stage Title"
                              value={st.title}
                              onChange={(v) => {
                                const next = [...profile.processSteps];
                                next[idx] = { ...st, title: v };
                                setProfile({ ...profile, processSteps: next });
                              }}
                            />
                          </div>
                        </div>
                        <TextArea
                          label="Description"
                          rows={2}
                          value={st.desc}
                          onChange={(v) => {
                            const next = [...profile.processSteps];
                            next[idx] = { ...st, desc: v };
                            setProfile({ ...profile, processSteps: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}

            {tab === "works" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0f2f5]/10 pb-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                      Shot Archive
                    </p>
                    <h1 className="mt-1 text-3xl font-medium">
                      Frames &amp; Projects
                    </h1>
                  </div>
                  <button
                    onClick={openNewWork}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-5 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#07080a] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Project
                  </button>
                </div>

                <div className="space-y-3">
                  {works.map((w, idx) => (
                    <div
                      key={w.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-5"
                    >
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e8b95c]">
                          {w.category} · {w.camera} · {w.aspectRatio}
                        </p>
                        <h3 className="text-xl font-medium mt-1">{w.title}</h3>
                        <p className="text-xs text-[#8b929e]">{w.lenses}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveRow(works, idx, -1, "dop_works")}
                          disabled={idx === 0}
                          className="p-2 border border-[#f0f2f5]/15 rounded-sm disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => moveRow(works, idx, 1, "dop_works")}
                          disabled={idx === works.length - 1}
                          className="p-2 border border-[#f0f2f5]/15 rounded-sm disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingWork({ ...w });
                            setCreditsText(
                              (w.credits || [])
                                .map((c) => `${c.role}: ${c.name}`)
                                .join("\n")
                            );
                          }}
                          className="rounded-sm border border-[#f0f2f5]/20 px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm("Delete this project?")) return;
                            await removeDopWork(w.id);
                            await loadAll();
                          }}
                          className="p-2 border border-[#f0f2f5]/15 rounded-sm text-[#8b929e] hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "gear" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0f2f5]/10 pb-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                      Equipment Inventory
                    </p>
                    <h1 className="mt-1 text-3xl font-medium">Gear Locker</h1>
                  </div>
                  <button
                    onClick={() =>
                      setEditingGear({
                        id: `new-${Date.now()}`,
                        category: "Cameras",
                        name: "",
                        specs: "",
                        owned: true,
                        order: gear.length,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-5 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#07080a] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Gear
                  </button>
                </div>

                <div className="space-y-3">
                  {gear.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-5"
                    >
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e8b95c]">
                          {g.category} · {g.owned ? "Owned" : "Rental Exp."}
                        </p>
                        <h3 className="text-base font-medium mt-1">{g.name}</h3>
                        <p className="text-xs text-[#8b929e]">{g.specs}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingGear({ ...g })}
                          className="rounded-sm border border-[#f0f2f5]/20 px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm("Delete gear item?")) return;
                            await removeGearItem(g.id);
                            await loadAll();
                          }}
                          className="p-2 border border-[#f0f2f5]/15 rounded-sm text-[#8b929e] hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "inquiries" && (
              <div className="space-y-6">
                <div className="border-b border-[#f0f2f5]/10 pb-6">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8b95c]">
                    Booking Desk
                  </p>
                  <h1 className="mt-1 text-3xl font-medium">
                    Inquiries ({inquiries.length})
                  </h1>
                </div>

                {inquiries.length === 0 ? (
                  <div className="rounded-sm border border-[#f0f2f5]/10 bg-[#0e1014] p-12 text-center text-sm text-[#8b929e]">
                    No booking requests received yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className={`rounded-sm border p-6 space-y-3 ${
                          inq.read
                            ? "border-[#f0f2f5]/10 bg-[#0e1014]"
                            : "border-[#e8b95c]/45 bg-[#121310]"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="text-base font-medium">
                              {inq.shootType} — {inq.name}
                            </h3>
                            <p className="text-xs text-[#8b929e] mt-1">
                              {inq.email}
                              {inq.productionHouse
                                ? ` · ${inq.productionHouse}`
                                : ""}
                              {inq.shootDates ? ` · ${inq.shootDates}` : ""} ·{" "}
                              {formatShortDate(inq.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={`mailto:${inq.email}`}
                              className="inline-flex items-center gap-1.5 rounded-sm border border-[#e8b95c]/40 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#e8b95c]"
                            >
                              <Mail className="h-3 w-3" /> Reply
                            </a>
                            <button
                              onClick={async () => {
                                await markDopInquiryRead(inq.id, !inq.read);
                                await loadAll();
                              }}
                              className="rounded-sm border border-[#f0f2f5]/15 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#8b929e] cursor-pointer"
                            >
                              {inq.read ? "Unread" : "Mark Read"}
                            </button>
                            <button
                              onClick={async () => {
                                if (!window.confirm("Delete booking?")) return;
                                await removeDopInquiry(inq.id);
                                await loadAll();
                              }}
                              className="p-1.5 border border-[#f0f2f5]/15 rounded-sm text-[#8b929e] hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[#f0f2f5]/85 whitespace-pre-wrap">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Work Editor Modal */}
      {editingWork && (
        <Modal
          title={editingWork.id.startsWith("new-") ? "Add Project" : "Edit Project"}
          onClose={() => setEditingWork(null)}
        >
          <form onSubmit={handleSaveWork} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Title *"
                required
                value={editingWork.title}
                onChange={(v) => setEditingWork({ ...editingWork, title: v })}
              />
              <Select
                label="Category"
                value={editingWork.category}
                options={SHOOT_CATEGORIES}
                onChange={(v) =>
                  setEditingWork({
                    ...editingWork,
                    category: v as ShootCategory,
                  })
                }
              />
              <Field
                label="Camera Body"
                value={editingWork.camera}
                onChange={(v) => setEditingWork({ ...editingWork, camera: v })}
              />
              <Field
                label="Lenses / Optics"
                value={editingWork.lenses}
                onChange={(v) => setEditingWork({ ...editingWork, lenses: v })}
              />
              <Field
                label="Aspect Ratio"
                value={editingWork.aspectRatio}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, aspectRatio: v })
                }
              />
              <Field
                label="FPS & Shutter"
                value={editingWork.fpsAndShutter}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, fpsAndShutter: v })
                }
              />
              <Field
                label="Color Pipeline / LUT"
                value={editingWork.colorPipeline}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, colorPipeline: v })
                }
              />
              <Field
                label="Director"
                value={editingWork.director}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, director: v })
                }
              />
              <Field
                label="Year"
                value={editingWork.year}
                onChange={(v) => setEditingWork({ ...editingWork, year: v })}
              />
              <Field
                label="Runtime"
                value={editingWork.runtime}
                onChange={(v) => setEditingWork({ ...editingWork, runtime: v })}
              />
              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <Field
                    label="Frame Still URL (Cloudinary or URL)"
                    value={editingWork.stillUrl}
                    onChange={(v) =>
                      setEditingWork({ ...editingWork, stillUrl: v })
                    }
                  />
                </div>
                <label className="inline-flex items-center gap-2 rounded-sm border border-[#f0f2f5]/20 px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer whitespace-nowrap">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? `${uploadProgress}%` : "Upload Still"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        handleUpload(f, "image", "nithish-dop/stills", (url) =>
                          setEditingWork((w) => (w ? { ...w, stillUrl: url } : w))
                        );
                    }}
                  />
                </label>
              </div>
              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <Field
                    label="Video / Clip URL (Cloudinary, YouTube, or Vimeo)"
                    value={editingWork.videoUrl}
                    onChange={(v) =>
                      setEditingWork({ ...editingWork, videoUrl: v })
                    }
                  />
                </div>
                <label className="inline-flex items-center gap-2 rounded-sm border border-[#e8b95c]/45 bg-[#e8b95c]/10 px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#e8b95c] hover:bg-[#e8b95c] hover:text-[#07080a] transition cursor-pointer whitespace-nowrap">
                  <Video className="h-3.5 w-3.5" />
                  {uploading ? `${uploadProgress}%` : "Upload Video"}
                  <input
                    type="file"
                    accept="video/*"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        handleUpload(f, "video", "nithish-dop/videos", (url) =>
                          setEditingWork((w) => (w ? { ...w, videoUrl: url } : w))
                        );
                    }}
                  />
                </label>
              </div>
              {uploading && (
                <div className="sm:col-span-2 space-y-1.5">
                  <div className="flex justify-between font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e8b95c]">
                    <span>{uploadLabel}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f0f2f5]/10">
                    <div
                      className="h-full bg-[#e8b95c] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <TextArea
              label="Visual Summary / Logline"
              value={editingWork.logline}
              onChange={(v) => setEditingWork({ ...editingWork, logline: v })}
            />
            <TextArea
              label="Lighting & Grip Notes"
              value={editingWork.lightingNotes}
              onChange={(v) =>
                setEditingWork({ ...editingWork, lightingNotes: v })
              }
            />
            <TextArea
              label="Credits (Role: Name, one per line)"
              rows={3}
              value={creditsText}
              onChange={setCreditsText}
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-[#f0f2f5]/10">
              <button
                type="button"
                onClick={() => setEditingWork(null)}
                className="border border-[#f0f2f5]/20 px-5 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#8b929e] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#e8b95c] px-6 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#07080a] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Project"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Gear Editor Modal */}
      {editingGear && (
        <Modal
          title={editingGear.id.startsWith("new-") ? "Add Gear" : "Edit Gear"}
          onClose={() => setEditingGear(null)}
        >
          <form onSubmit={handleSaveGear} className="space-y-4">
            <Select
              label="Category"
              value={editingGear.category}
              options={GEAR_CATEGORIES}
              onChange={(v) =>
                setEditingGear({ ...editingGear, category: v as GearCategory })
              }
            />
            <Field
              label="Item Name *"
              required
              value={editingGear.name}
              onChange={(v) => setEditingGear({ ...editingGear, name: v })}
            />
            <TextArea
              label="Specs / Notes"
              value={editingGear.specs}
              onChange={(v) => setEditingGear({ ...editingGear, specs: v })}
            />
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={editingGear.owned}
                onChange={(e) =>
                  setEditingGear({ ...editingGear, owned: e.target.checked })
                }
                className="accent-[#e8b95c]"
              />
              Owner-Operator Owned Kit
            </label>
            <div className="flex justify-end gap-3 pt-4 border-t border-[#f0f2f5]/10">
              <button
                type="button"
                onClick={() => setEditingGear(null)}
                className="border border-[#f0f2f5]/20 px-5 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#8b929e] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#e8b95c] px-6 py-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-[#07080a] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Gear"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm border border-[#f0f2f5]/15 bg-[#0e1014] p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#f0f2f5]/10 pb-4 mb-6">
          <h2 className="text-2xl font-medium">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 text-[#8b929e] hover:text-[#f0f2f5] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8b929e] mb-1.5">
        {label}
      </label>
      <input
        type="text"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-3.5 py-2.5 text-sm text-[#f0f2f5] outline-none focus:border-[#e8b95c]"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8b929e] mb-1.5">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-3.5 py-2.5 text-sm text-[#f0f2f5] outline-none focus:border-[#e8b95c] resize-y"
      />
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8b929e] mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-3.5 py-2.5 text-sm text-[#f0f2f5] outline-none focus:border-[#e8b95c]"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
