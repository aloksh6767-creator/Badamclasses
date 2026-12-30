"use client";

import "./homepage.css";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { A11y, Autoplay, EffectCoverflow, Keyboard, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import StatsCounter from "@/components/StatsCounter";
import { siteContact } from "@/lib/siteContact";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import CurrentAffairsSection from "@/components/CurrentAffairsSection";
import { batches, exams, faqs, features } from "@/lib/fixtures";
import { clearExpiredAuth, getDefaultRouteForUser, getToken, getUser } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { getPublicApiUrl } from "@/lib/apiConfig";
import { isCurrentBatch } from "@/lib/batchCatalog";
import { getCourseFallbackImage, resolveCourseImage } from "@/lib/courseImages";
import { filterDeletedCourses, filterDeletedCoursesFromStorage, readDeletedCourseKeys, readLocalCourses } from "@/lib/localCourseState";
import { mockExamCategories } from "@/lib/mockTestCatalog";
import { applySliderConfig, getLiveCountdown, getOfferBanner, getSliderConfig, isBatchLiveNow, pruneExpiredLiveNow } from "@/lib/sliderConfig";
const createHomeIcon = (children) => function HomeIcon({ size = 18, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{children}</svg>;
};
const ArrowRight = createHomeIcon(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>);
const BookOpen = createHomeIcon(<><path d="M12 7v14" /><path d="M3 18.5V5.8A1.8 1.8 0 0 1 5.1 4C8 4 10.5 5 12 7c1.5-2 4-3 6.9-3A1.8 1.8 0 0 1 21 5.8v12.7c-3.6-1.3-6.6-.9-9 1.5-2.4-2.4-5.4-2.8-9-1.5Z" /></>);
const CalendarCheck = createHomeIcon(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="m8 15 2.2 2.2L16 12" /></>);
const ClipboardCheck = createHomeIcon(<><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M8 12h3M8 16h2" /><path d="m13 14 1.5 1.5L18 12" /></>);
const GraduationCap = createHomeIcon(<><path d="m2 10 10-6 10 6-10 6-10-6Z" /><path d="M6 12.5v4.2c3.4 2.4 8.6 2.4 12 0v-4.2M22 10v6" /></>);
const Newspaper = createHomeIcon(<><path d="M4 4h16v17H4z" /><path d="M8 8h8M8 12h8M8 16h4" /><path d="M2 7v12a2 2 0 0 0 2 2" /></>);
const Sparkles = createHomeIcon(<><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" /><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14ZM5 14l.6 1.4L7 16l-1.4.6L5 18l-.6-1.4L3 16l1.4-.6L5 14Z" /></>);
const NOTICE_KEY = "badamclasses_site_notice";
const ADMISSION_POPUP_DISMISSED_KEY = "badamclasses_admission_popup_dismissed";

const HOMEPAGE_BANNER_FALLBACKS = {
  newBatch: "/new-batch-starts-2026.webp",
  legacyBatch: "/new-batch-starts-2026.webp",
  promo: "/new-batch-starts-2026.webp",
  hero: "/ssc-complete-batch-2026.webp",
  offer: "/new-batch-starts-2026.webp"
};

const isRenderableImage = (value = "") => {
  const raw = String(value || "").trim();
  return /^https?:\/\//i.test(raw) || raw.startsWith("/");
};

const resolveBannerImage = (value, fallback) => {
  return isRenderableImage(value) ? value : fallback;
};

const formatBatchStartDate = (value) => {
  if (!value) return "Schedule to be announced";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const formatted = date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  return date.getTime() < Date.now() ? `Started ${formatted}` : `Starts ${formatted}`;
};

const homepagePrimaryBanners = [
  {
    id: "railway-foundation-batch",
    image: "/slider-railway-batch.webp",
    fallback: "/slider-railway-batch.webp",
    alt: "Railway Foundation Batch, target 2027",
    label: "Railway Foundation Batch",
    enrollHref: "/courses/railway-foundation"
  },
  {
    id: "recorded-batch-2",
    image: "/slider-welcome-badamclasses-3x1.webp",
    fallback: "/slider-welcome-badamclasses-3x1.webp",
    alt: "Badam Classes Recorded Batch 2.0",
    label: "Recorded Batch 2.0",
    enrollHref: "/courses/recorded-batch"
  },
  {
    id: "ssc-foundation-batch",
    image: "/slider-journey-made-simple.webp",
    fallback: "/slider-journey-made-simple.webp",
    alt: "SSC Foundation Batch, target 2027",
    label: "SSC Foundation Batch",
    enrollHref: "/courses/ssc-complete"
  },
  {
    id: "vardi-batch-2-foundation",
    image: "/slider-new-batch-starts.webp",
    fallback: "/slider-new-batch-starts.webp",
    alt: "New Batches at Phoolbagh Branch for police and competitive exams",
    label: "New Batches at Phoolbagh Branch",
    enrollHref: "/batches"
  }
];

const normalizeHomepageBanner = (banner, index = 0) => {
  const image = String(banner?.image || banner?.imageUrl || "").trim();
  if (!isRenderableImage(image) || banner?.isActive === false || banner?.active === false || banner?.enabled === false || ["hidden", "draft"].includes(String(banner?.status || "").toLowerCase())) return null;
  const courseId = banner?.routeId || banner?.slug || banner?.courseId || banner?.id || banner?._id;
  return {
    id: String(banner?.id || banner?._id || `published-home-banner-${index}`),
    image,
    fallback: homepagePrimaryBanners[0].fallback,
    alt: String(banner?.alt || banner?.title || "BadamClasses featured batch"),
    label: String(banner?.title || banner?.label || "Featured batch"),
    subtitle: String(banner?.subtitle || ""),
    ctaLabel: String(banner?.ctaLabel || banner?.buttonText || banner?.cta?.label || "Explore batch"),
    enrollHref: String(banner?.href || banner?.link || banner?.ctaHref || banner?.cta?.href || banner?.enrollHref || (courseId ? `/courses/${encodeURIComponent(courseId)}` : "/batches"))
  };
};

const getHomepageCarouselBanners = (content) => {
  const publishedList = [content?.carouselBanners, content?.banners]
    .find((items) => Array.isArray(items) && items.length);
  if (publishedList) {
    const normalized = publishedList.map(normalizeHomepageBanner).filter(Boolean);
    return normalized.length ? normalized : homepagePrimaryBanners;
  }

  const publishedCourses = Array.isArray(content?.featuredBatches)
    ? content.featuredBatches.map(normalizeHomepageBanner).filter(Boolean)
    : [];
  if (publishedCourses.length) return publishedCourses;

  const publishedBanner = normalizeHomepageBanner(content?.banner);
  if (!publishedBanner) return homepagePrimaryBanners;
  return [publishedBanner, ...homepagePrimaryBanners.filter((banner) => banner.image !== publishedBanner.image)];
};

const homepageFeaturedBatchDefinitions = [
  {
    key: "recorded-batch",
    image: "/slider-welcome-badamclasses-3x1.webp",
    matches: (batch) => /recorded.*batch|batch.*recorded/i.test(batch.title),
    preferred: (batch) => /recorded.*batch\s*2(?:\.0)?|batch\s*2(?:\.0).*recorded/i.test(batch.title)
  },
  {
    key: "railway-foundation",
    image: "/slider-railway-batch.webp",
    matches: (batch) => /railway.*foundation/i.test(batch.title)
  },
  {
    key: "ssc-foundation",
    image: "/slider-journey-made-simple.webp",
    matches: (batch) => /ssc.*(?:foundation|complete)/i.test(batch.title)
  }
];

const slugifyBatchPart = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const inferBatchType = (batch) => {
  if (batch?.type) return String(batch.type).trim();
  if (batch?.mode) return String(batch.mode).trim();

  const title = String(batch?.title || "").toLowerCase();
  if (title.includes("recorded")) return "recorded";
  if (title.includes("live")) return "live";
  if (title.includes("combo")) return "combo";

  return "standard";
};

const buildStableBatchId = (batch, index = 0) => {
  const rawId = String(batch?.id || batch?._id || "").trim();
  if (rawId) return rawId;

  const parts = [
    slugifyBatchPart(batch?.title),
    slugifyBatchPart(batch?.type),
    slugifyBatchPart(batch?.category),
    slugifyBatchPart(batch?.instructor),
    slugifyBatchPart(batch?.startDate),
    slugifyBatchPart(batch?.batchTime)
  ].filter(Boolean);

  return parts.length ? `${parts.join("-")}-${index}` : `batch-${index}`;
};

const getBatchDisplayText = (value, fallback = "") => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim() || fallback;
  }

  if (value && typeof value === "object") {
    const preferredValue = value.name || value.title || value.label || value.value;
    if (typeof preferredValue === "string" || typeof preferredValue === "number") {
      return String(preferredValue).trim() || fallback;
    }
  }

  return fallback;
};

const normalizeBatch = (batch, index = 0) => {
  const title = getBatchDisplayText(batch?.title, "Untitled Batch");
  const instructor = getBatchDisplayText(batch?.instructor, "BadamClasses");
  const category = getBatchDisplayText(batch?.category, "General");
  const duration = getBatchDisplayText(batch?.duration, "Flexible");
  const batchTime = getBatchDisplayText(batch?.batchTime);
  const startDate = getBatchDisplayText(batch?.startDate);
  const type = inferBatchType(batch);

  return {
    ...batch,
    id: buildStableBatchId({ ...batch, title, instructor, category, startDate, batchTime, type }, index),
    title,
    type,
    instructor,
    category,
    duration,
    batchTime,
    startDate,
    months: Number(batch?.months || 12),
    priceValue: Number(batch?.priceValue ?? batch?.price ?? 0),
    offerPrice:
      batch?.offerPrice === null || batch?.offerPrice === undefined || batch?.offerPrice === ""
        ? batch?.offerPrice
        : Number(batch.offerPrice),
    discountPercent:
      batch?.discountPercent === null || batch?.discountPercent === undefined || batch?.discountPercent === ""
        ? batch?.discountPercent
        : Number(batch.discountPercent),
    image: resolveCourseImage(batch)
  };
};

const getBatchCatalogKey = (batch = {}) => {
  const title = slugifyBatchPart(batch.title);
  // The title is the shared identity between an admin-created batch and an
  // older bundled fallback record. Categories can differ across those sources.
  return title || String(batch.id || batch._id || "").trim();
};

const dedupeBatchesById = (items = []) => {
  const seen = new Set();
  return items.filter((batch) => {
    // Remote/admin batches are deliberately merged first. Matching fixture data
    // must not replace an admin-updated title, price, or banner.
    const key = getBatchCatalogKey(batch);
    if (!key || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

const getBatchTimestamp = (batch = {}) => {
  const candidates = [batch.createdAt, batch.updatedAt, batch.startDate];
  for (const value of candidates) {
    const timestamp = Date.parse(value || "");
    if (Number.isFinite(timestamp)) return timestamp;
  }
  return 0;
};

const sortLatestBatches = (items = []) => {
  return [...items].sort((a, b) => {
    const timestampDiff = getBatchTimestamp(b) - getBatchTimestamp(a);
    if (timestampDiff !== 0) return timestampDiff;
    if (b.isLatest !== a.isLatest) return b.isLatest ? 1 : -1;
    return String(a.title || "").localeCompare(String(b.title || ""));
  });
};

const shouldShowOnHomePage = (batch) => batch?.isActive !== false && batch?.status !== "hidden" && batch?.status !== "draft";

const stats = [];
const homepageMockTests = mockExamCategories.slice(0, 3);

const homepageIconTabs = [
  {
    label: "Class PDFs",
    href: "/class-pdfs",
    cardClass: "border-cyan-300/18 bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.30),transparent_42%),linear-gradient(180deg,rgba(13,26,58,0.96),rgba(8,17,39,0.98))]",
    iconClass: "bg-teal-600 text-white shadow-[0_0_34px_rgba(20,184,166,0.34)]",
    glowClass: "bg-cyan-300/12",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
        <path d="M18 7h20l8 8v34H18V7Z" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        <path d="M38 7v10h8M25 28h14M25 36h14" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    label: "Live Batches",
    href: "/batches?mode=live",
    cardClass: "border-orange-300/24 bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.28),transparent_44%),linear-gradient(180deg,rgba(23,16,36,0.96),rgba(8,17,39,0.98))]",
    iconClass: "bg-orange-500 text-white shadow-[0_0_34px_rgba(249,115,22,0.34)]",
    glowClass: "bg-orange-300/14",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="5" fill="currentColor" />
        <path d="M22 24a13 13 0 0 0 0 16M42 24a13 13 0 0 1 0 16" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 17a24 24 0 0 0 0 30M50 17a24 24 0 0 1 0 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    label: "Recorded Batches",
    href: "/batches?mode=recorded",
    cardClass: "border-sky-300/18 bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.30),transparent_42%),linear-gradient(180deg,rgba(13,26,58,0.96),rgba(8,17,39,0.98))]",
    iconClass: "bg-sky-500 text-white shadow-[0_0_34px_rgba(14,165,233,0.34)]",
    glowClass: "bg-sky-300/12",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
        <path d="M12 16h40v28H12z" stroke="currentColor" strokeWidth="5" />
        <path d="M28 24l13 7-13 8V24z" fill="currentColor" />
        <path d="M24 54h16M32 44v10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    label: "BadamTestRanker",
    href: "https://badamtestranker.vercel.app/test-rank",
    cardClass: "border-violet-300/24 bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.34),transparent_42%),linear-gradient(180deg,rgba(13,26,58,0.96),rgba(8,17,39,0.98))]",
    iconClass: "bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_0_34px_rgba(124,58,237,0.38)]",
    glowClass: "bg-violet-300/16",
    icon: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
        <path d="M14 46V31M28 46V24M42 46V35" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 27l14-12 13 11 10-14" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M43 12h8v8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
];

const appFeatureList = [
  "Live and recorded classes",
  "PDF notes and downloads",
  "Mock tests with performance review",
  "Notifications for upcoming classes"
];

const featureIconMap = {
  live: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="11" height="10" rx="2" />
      <path d="M14 10l6-3v10l-6-3z" />
    </svg>
  ),
  recorded: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8l6 4-6 4z" fill="currentColor" stroke="none" />
    </svg>
  ),
  daily: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M9 4h6" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  pdf: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M8 13h8" />
      <path d="M8 17h6" />
    </svg>
  ),
  doubt: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 1 1-3.29-6.47" />
      <path d="M9 10a3 3 0 0 1 6 0c0 2-3 2-3 4" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-orange-300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M7 15v-4" />
      <path d="M12 15v-8" />
      <path d="M17 15v-2" />
    </svg>
  )
};

const examIconMap = {
  "ssc-cgl": (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h10a2 2 0 0 1 2 2v14H6a2 2 0 0 0-2 2V5a2 2 0 0 1 2-2z" />
      <path d="M6 3v16" />
    </svg>
  ),
  "ssc-chsl": (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5a2 2 0 0 1 2-2h5v16H6a2 2 0 0 0-2 2z" />
      <path d="M20 5a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2z" />
    </svg>
  ),
  "railway-ntpc": (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8" />
      <path d="M4 15h16" />
      <circle cx="8" cy="18" r="2" />
      <circle cx="16" cy="18" r="2" />
    </svg>
  ),
  "railway-alp": (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4v16" />
      <path d="M18 4v16" />
      <path d="M6 8h12" />
      <path d="M6 12h12" />
      <path d="M6 16h12" />
    </svg>
  ),
  banking: (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10h18" />
      <path d="M5 10v8" />
      <path d="M9 10v8" />
      <path d="M15 10v8" />
      <path d="M19 10v8" />
      <path d="M12 4l9 6H3z" />
    </svg>
  ),
  "state-exams": (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-orange-200" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 20h14" />
      <path d="M7 20V9h10v11" />
      <path d="M12 3a4 4 0 0 1 4 4v2H8V7a4 4 0 0 1 4-4z" />
    </svg>
  )
};
export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activePromoBanner, setActivePromoBanner] = useState(0);
  const [activeBatchSlide, setActiveBatchSlide] = useState(0);
  const [activeSelectionSlide, setActiveSelectionSlide] = useState(0);
  const [selectionDirection, setSelectionDirection] = useState(1);
  const [selectionTimerResetKey, setSelectionTimerResetKey] = useState(0);
  const [selectionHovered, setSelectionHovered] = useState(false);
  const [selectionPageVisible, setSelectionPageVisible] = useState(true);
  const selectionTouchStartX = useRef(null);
  const promoSwiperRef = useRef(null);
  const promoResumeTimerRef = useRef(null);
  const promoHoveredRef = useRef(false);
  const [userName, setUserName] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [maxMonths, setMaxMonths] = useState(12);
  const [localBatches, setLocalBatches] = useState([]);
  const [notice, setNotice] = useState(null);
  const [showOfferPopup, setShowOfferPopup] = useState(false);
  const [offerBanner, setOfferBanner] = useState(null);
  const [showAdmissionPopup, setShowAdmissionPopup] = useState(false);
  const [admissionForm, setAdmissionForm] = useState({ name: "", email: "", mobile: "", exam: "" });
  const [admissionStatus, setAdmissionStatus] = useState("");
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactNotice, setContactNotice] = useState("");
  const [remoteContent, setRemoteContent] = useState(null);
  const [publishedContentLoading, setPublishedContentLoading] = useState(true);
  const [remoteBatches, setRemoteBatches] = useState([]);
  const [studentDashboard, setStudentDashboard] = useState(null);
  const [studentDashboardLoading, setStudentDashboardLoading] = useState(false);
  const [deletedCourseKeys, setDeletedCourseKeys] = useState([]);
  const [sliderConfig, setSliderConfig] = useState({
    order: [],
    hidden: [],
    pinned: null,
    liveNow: [],
    liveUntil: {},
    autoLive: [],
    autoWindowMinutes: 120,
    manualLiveMinutes: 120
  });

  useEffect(() => {
    startTransition(() => {
      setMounted(true);
      setDeletedCourseKeys(readDeletedCourseKeys());
    });
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setSelectionPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (reducedMotion || selectionHovered || !selectionPageVisible) return undefined;
    const timer = window.setTimeout(() => {
      setSelectionDirection(1);
      setActiveSelectionSlide((current) => (current + 1) % 5);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [activeSelectionSlide, reducedMotion, selectionHovered, selectionPageVisible, selectionTimerResetKey]);

  useEffect(() => () => {
    if (promoResumeTimerRef.current) window.clearTimeout(promoResumeTimerRef.current);
  }, []);

  useEffect(() => {
    // Keep the public landing page for visitors only. Signed-in users should
    // enter their role-specific app immediately when they visit the root URL.
    let active = true;
    const token = getToken();
    const storedUser = getUser();
    if (!token || !storedUser) {
      setUserName("");
      return undefined;
    }

    const routeAuthenticatedUser = async () => {
      try {
        const response = await apiFetch("/auth/me");
        const user = response?.user || storedUser;
        if (active) window.location.replace(getDefaultRouteForUser(user));
      } catch {
        if (active) {
          clearExpiredAuth();
          setUserName("");
        }
      }
    };

    routeAuthenticatedUser();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      setStudentDashboard(null);
      setStudentDashboardLoading(false);
      return undefined;
    }

    const loadStudentDashboard = async () => {
      const dashboardUrl = getPublicApiUrl("/student/dashboard");
      if (!dashboardUrl) return;
      setStudentDashboardLoading(true);
      try {
        const response = await fetch(dashboardUrl, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Student dashboard unavailable");
        const data = await response.json();
        if (active) setStudentDashboard(data || null);
      } catch {
        if (active) setStudentDashboard(null);
      } finally {
        if (active) setStudentDashboardLoading(false);
      }
    };

    loadStudentDashboard();
    return () => {
      active = false;
    };
  }, [mounted]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(NOTICE_KEY);
      if (raw) setNotice(JSON.parse(raw));
    } catch {
      setNotice(null);
    }
  }, []);

  useEffect(() => {
    setOfferBanner(getOfferBanner());
  }, []);

  useEffect(() => {
    let active = true;

    const loadRemoteBatches = async () => {
      try {
        const coursesUrl = getPublicApiUrl("/courses");
        if (!coursesUrl) return;

        const response = await fetch(coursesUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("Courses could not be loaded");

        const data = await response.json();
        if (active) {
          startTransition(() => {
            setRemoteBatches(Array.isArray(data) ? data : []);
          });
        }
      } catch {
        if (active) {
          startTransition(() => setRemoteBatches([]));
        }
      }
    };

    loadRemoteBatches();
    const refreshTimer = window.setInterval(loadRemoteBatches, 60000);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;
    const popupConfig = remoteContent?.enquiryPopup;
    if (popupConfig?.enabled !== true) {
      setShowAdmissionPopup(false);
      return undefined;
    }

    const isMobileBrowser = window.matchMedia("(max-width: 767px)").matches;
    const isInstalledApp = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (!isMobileBrowser || isInstalledApp) return undefined;

    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(ADMISSION_POPUP_DISMISSED_KEY) === "1";
    } catch {
      dismissed = false;
    }

    if (dismissed) return undefined;

    const delaySeconds = Math.min(30, Math.max(3, Number(popupConfig?.delaySeconds ?? 3) || 3));
    const timer = window.setTimeout(() => setShowAdmissionPopup(true), delaySeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [mounted, remoteContent?.enquiryPopup]);

  useEffect(() => {
    let active = true;

    const loadPublishedContent = async () => {
      try {
        const publicContentUrl = getPublicApiUrl("/automation/public-content");

        if (!publicContentUrl) {
          return;
        }

        const response = await fetch(publicContentUrl, {
          cache: "no-store"
        });
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        if (active) {
          startTransition(() => {
            setRemoteContent(data?.content || null);
          });
        }
      } catch {
        if (active) {
          startTransition(() => setRemoteContent(null));
        }
      } finally {
        if (active) setPublishedContentLoading(false);
      }
    };

    loadPublishedContent();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const locals = filterDeletedCoursesFromStorage(readLocalCourses()).map((course) => ({
      id: course._id || course.id,
      _id: course._id,
      title: course.title,
      instructor: course.instructor || "BadamClasses",
      duration: course.duration || "Flexible",
      months: course.months || 12,
      category: course.category || "General",
      priceValue: Number(course.price || 0),
      image: resolveCourseImage(course),
      offerPrice: course.offerPrice,
      discountPercent: course.discountPercent,
      offerLabel: course.offerLabel,
      batchTime: course.batchTime,
      startDate: course.startDate,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      featured: course.featured !== false,
      liveClassEnabled: Boolean(course.liveClassEnabled),
      liveClassUrl: course.liveClassUrl,
      isLatest: true
    }));
    startTransition(() => setLocalBatches(locals));
  }, []);

  const allBatches = useMemo(() => {
    const visibleFixtures = filterDeletedCourses(batches, deletedCourseKeys).filter(isCurrentBatch);
    const merged = [
      ...remoteBatches.filter(isCurrentBatch),
      ...localBatches.filter(isCurrentBatch),
      ...visibleFixtures
    ];
    return sortLatestBatches(dedupeBatchesById(merged.map((batch, index) => normalizeBatch(batch, index))));
  }, [deletedCourseKeys, localBatches, remoteBatches]);

  const safeBatches = useMemo(() => allBatches.filter(shouldShowOnHomePage), [allBatches]);

  const displayBatches = useMemo(() => {
    return applySliderConfig(safeBatches, sliderConfig);
  }, [safeBatches, sliderConfig]);

  const finalBatches = useMemo(() => {
    return displayBatches.filter((b) => {
      const q = query.trim().toLowerCase();
      const matchQ = !q || b.title.toLowerCase().includes(q) || b.instructor.toLowerCase().includes(q);
      const matchC = category === "All" || b.category === category;
      const matchP = b.priceValue <= maxPrice;
      const matchD = b.months <= maxMonths;
      return b.featured !== false && matchQ && matchC && matchP && matchD;
    });
  }, [query, category, maxPrice, maxMonths, displayBatches]);

  const homepageFeaturedBatches = useMemo(() => {
    const visible = homepageFeaturedBatchDefinitions.map((definition) => {
      const candidates = finalBatches.filter(definition.matches);
      const batch = (definition.preferred && candidates.find(definition.preferred)) || candidates[0];
      return batch ? { ...batch, image: definition.image } : null;
    });
    return visible.filter(Boolean);
  }, [finalBatches]);

  const normalizedBatchSlide = homepageFeaturedBatches.length ? activeBatchSlide % homepageFeaturedBatches.length : 0;

  const liveClassHighlights = useMemo(() => safeBatches
    .filter((batch) => (batch.liveClassEnabled || String(batch.type || "").toLowerCase() === "live") && (batch.batchTime || batch.classTiming))
    .slice(0, 3)
    .map((batch) => ({
      label: isBatchLiveNow(batch, sliderConfig) ? "LIVE NOW" : "BATCH TIME",
      title: batch.liveClassTitle || batch.title,
      teacher: batch.instructor || "BadamClasses",
      time: batch.batchTime || batch.classTiming,
      status: batch.classScheduleNote || batch.liveClassNote || "Open course details for the current class plan.",
      href: `/courses/${encodeURIComponent(batch.id)}`
    })), [safeBatches, sliderConfig]);

  useEffect(() => {
    const hasDiscount = safeBatches.some((b) => b.discountPercent || b.offerLabel || (b.offerPrice && b.offerPrice < b.priceValue));
    const dismissed = typeof window !== "undefined" ? localStorage.getItem("bsc_offer_dismissed") : "1";
    if (hasDiscount && dismissed !== "1") {
      setShowOfferPopup(true);
    }
  }, [safeBatches]);

  useEffect(() => {
    let cfg = getSliderConfig();
    const pruned = pruneExpiredLiveNow(cfg);
    if (pruned !== cfg && typeof window !== "undefined") {
      window.localStorage.setItem("badamclasses_slider_config", JSON.stringify(pruned));
      cfg = pruned;
    }
    startTransition(() => setSliderConfig(cfg));
  }, [safeBatches]);
  const closeAdmissionPopup = () => {
    setShowAdmissionPopup(false);
    try {
      window.sessionStorage.setItem(ADMISSION_POPUP_DISMISSED_KEY, "1");
    } catch {
      // Keep the popup dismissible when browser storage is unavailable.
    }
  };

  const handleAdmissionSubmit = (event) => {
    event.preventDefault();
    const cleaned = {
      name: admissionForm.name.trim(),
      email: admissionForm.email.trim(),
      mobile: admissionForm.mobile.trim(),
      exam: admissionForm.exam
    };

    if (!cleaned.name || !cleaned.email || !cleaned.mobile || !cleaned.exam) {
      setAdmissionStatus("Please fill all fields to send your enquiry.");
      return;
    }

    try {
      const existing = JSON.parse(window.localStorage.getItem("badamclasses_admission_leads") || "[]");
      const leads = Array.isArray(existing) ? existing : [];
      window.localStorage.setItem(
        "badamclasses_admission_leads",
        JSON.stringify([...leads, { ...cleaned, createdAt: new Date().toISOString(), source: "homepage-popup" }])
      );
    } catch {
      // Local fallback is best-effort; the confirmation still keeps the form usable offline.
    }

    setAdmissionStatus("Thanks! Our team will contact you shortly.");
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setContactSubmitting(true);
    setContactNotice("");
    try {
      const response = await apiFetch("/inquiries", { method: "POST", body: JSON.stringify(contactForm) });
      setContactNotice(response?.message || "Your message has been received.");
      setContactForm({ name: "", email: "", message: "" });
    } catch (error) {
      setContactNotice(error.message || "Your message could not be sent. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  };

  const categories = ["All", ...Array.from(new Set(safeBatches.map((b) => b.category)))];
  const publishedNotice = remoteContent?.notice;
  const publishedOfferBanner = remoteContent?.offerBanner;
  const publishedBanner = remoteContent?.banner;
  const enquiryPopup = remoteContent?.enquiryPopup;
  const offerBannerImage = resolveBannerImage(publishedOfferBanner?.image || offerBanner?.image, HOMEPAGE_BANNER_FALLBACKS.offer);
  const heroBannerImage = resolveBannerImage(publishedBanner?.image, HOMEPAGE_BANNER_FALLBACKS.legacyBatch);
  const canRenderLiveBadges = mounted;
  const learningActivity = Array.isArray(studentDashboard?.learningActivity) ? studentDashboard.learningActivity : [];
  const purchasedCourses = Array.isArray(studentDashboard?.purchasedCourses) ? studentDashboard.purchasedCourses : [];
  const averageProgress = purchasedCourses.length
    ? Math.round(purchasedCourses.reduce((sum, item) => sum + Number(item.progress || 0), 0) / purchasedCourses.length)
    : 0;
  const recentLearning = learningActivity.slice(0, 4);
  const dashboardCourseCards = purchasedCourses.slice(0, 3).map((enrollment) => {
    const course = enrollment.course || enrollment.courseSnapshot || enrollment;
    const routeId = enrollment.courseRouteId || course.routeId || course.slug || course._id || course.id;
    return {
      title: enrollment.courseTitle || course.title || "Your course",
      instructor: course.instructor?.name || enrollment.instructor?.name || enrollment.instructor || "BadamClasses",
      image: resolveCourseImage(course),
      progress: Number.isFinite(Number(enrollment.progress)) ? Math.min(100, Math.max(0, Number(enrollment.progress))) : null,
      href: routeId ? `/learn/${encodeURIComponent(routeId)}` : "/dashboard"
    };
  });
  const carouselBanners = useMemo(() => getHomepageCarouselBanners(remoteContent), [remoteContent]);
  const activePromoIndex = carouselBanners.length ? activePromoBanner % carouselBanners.length : 0;
  const activePromo = carouselBanners[activePromoIndex];
  const pauseCarousel = () => {
    if (promoResumeTimerRef.current) window.clearTimeout(promoResumeTimerRef.current);
    promoSwiperRef.current?.autoplay?.stop();
  };
  const resumeCarousel = () => {
    if (promoResumeTimerRef.current) window.clearTimeout(promoResumeTimerRef.current);
    promoResumeTimerRef.current = window.setTimeout(() => {
      const swiper = promoSwiperRef.current;
      if (swiper && !swiper.destroyed && !promoHoveredRef.current && !swiper.el.matches(":focus-within")) swiper.autoplay?.start();
    }, 1500);
  };

  return (
    <main className="homepage-main mx-auto w-[94%] max-w-7xl py-10 text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="cinematic-orb cinematic-orb-1" />
        <span className="cinematic-orb cinematic-orb-2" />
        <span className="cinematic-orb cinematic-orb-3" />
      </div>
      <div className="grain-overlay" />

      {userName ? (
        <div className="animate-reveal stagger-1 mb-4 flex justify-center">
          <div className="inline-flex flex-col gap-1 rounded-full border border-orange-300/30 bg-orange-500/10 px-5 py-2 text-sm text-orange-200">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-orange-300" />
              Namaste {userName}, BadamClasses mein aapka swagat hai.
            </span>
            <span className="text-[12px] text-orange-100/80">Latest batches, live classes aur study resources aapke dashboard par available hain.</span>
          </div>
        </div>
      ) : null}

      <section className="bsc-premium-hero animate-reveal mb-12" aria-labelledby="bsc-home-title">
        <div className="bsc-premium-hero__copy">
          <p className="bsc-premium-hero__trust"><span aria-hidden="true">✦</span> India&apos;s Trusted Platform for Government Exams</p>
          <h1 id="bsc-home-title">Your Complete Platform for<br /><span>Government Exam</span><br />Preparation</h1>
          <p className="bsc-premium-hero__description">Expert guidance, live &amp; recorded classes, PYQs, mock tests and quality study material for SSC, Railway, Banking, Teaching and other competitive exams.</p>
          <div className="bsc-premium-hero__actions">
            <Link href="/courses" className="bsc-premium-hero__primary">Explore Courses <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/mock-tests/free-practice" className="bsc-premium-hero__secondary"><CalendarCheck size={18} aria-hidden="true" /> Start Free Mock Test</Link>
          </div>
          <div className="bsc-premium-hero__features" aria-label="Learning features">
            <span><BookOpen size={19} aria-hidden="true" /> Live &amp; Recorded<br />Classes</span>
            <span><ClipboardCheck size={19} aria-hidden="true" /> Topic-wise<br />Practice</span>
            <span><CalendarCheck size={19} aria-hidden="true" /> Full-Length<br />Mock Tests</span>
            <span><GraduationCap size={19} aria-hidden="true" /> Study Notes<br />&amp; PDFs</span>
          </div>
        </div>

        <div className="bsc-premium-hero__visual">
          <span className="bsc-premium-hero__glow" aria-hidden="true" />
          <Image
            src="/landing-hero-reference.jpg"
            alt="Student preparing for competitive exams with Badam Singh Classes"
            width={760}
            height={900}
            priority
            sizes="(max-width: 767px) 88vw, (max-width: 1100px) 42vw, 34vw"
            className="bsc-premium-hero__student"
          />
          <span className="bsc-premium-hero__visual-tag"><GraduationCap size={16} aria-hidden="true" /> Learn • Practice • Crack</span>
        </div>

      </section>

      <nav className="landing-quick-nav" aria-label="Quick learning navigation">
        <div className="landing-quick-nav__track">
          <Link href="/" className="landing-quick-nav__link is-active" aria-current="page"><span className="landing-quick-nav__icon" aria-hidden="true">⌂</span><span>Home</span></Link>
          <Link href="/courses" className="landing-quick-nav__link"><GraduationCap size={30} aria-hidden="true" /><span>Courses</span></Link>
          <Link href="/mock-tests" className="landing-quick-nav__link"><CalendarCheck size={30} aria-hidden="true" /><span>Test Series</span></Link>
          <Link href="/class-pdfs" className="landing-quick-nav__link"><BookOpen size={30} aria-hidden="true" /><span>Study Material</span></Link>
          <Link href="#free-resources" className="landing-quick-nav__link"><Newspaper size={30} aria-hidden="true" /><span>Free Resources</span></Link>
        </div>
      </nav>

      <section className="landing-trust-strip animate-reveal" aria-label="How BadamClasses supports your preparation">
        {[
          { title: "Expert Faculty", detail: "Learn from experienced educators", icon: "✦" },
          { title: "Exam-focused Courses", detail: "Paths for major government exams", icon: "▱" },
          { title: "Free Mock Tests", detail: "Practice with exam-level questions", icon: "✓" },
          { title: "Performance Analytics", detail: "Track progress and improve", icon: "↗" }
        ].map((item) => (
          <div className="landing-trust-item" key={item.title}>
            <span className="landing-trust-icon" aria-hidden="true">{item.icon}</span>
            <span><strong>{item.title}</strong><small>{item.detail}</small></span>
          </div>
        ))}
      </section>

      <section className="landing-exam-pathways animate-reveal" aria-labelledby="landing-exam-title">
        <div className="landing-center-heading">
          <span className="landing-exam-eyebrow"><span aria-hidden="true">▱</span> Your Next Step</span>
          <h2 id="landing-exam-title">Explore Courses by <em>Exam</em></h2>
          <p>Choose your target exam and start your preparation with expert guidance, structured courses and mock tests.</p>
        </div>
        <div className="landing-exam-grid">
          {[
            { title: "SSC Exams", detail: "CGL, CHSL, CPO, MTS & More", icon: "✦", tone: "gold" },
            { title: "Railway Exams", detail: "RRB NTPC, Group D, ALP & More", icon: "▣", tone: "blue" },
            { title: "Banking Exams", detail: "IBPS, SBI, RRB, RBI & More", icon: "▤", tone: "green" },
            { title: "Teaching Exams", detail: "CTET, TET, KVS, DSSSB & More", icon: "◆", tone: "purple" },
            { title: "Police Exams", detail: "UP Police, Delhi Police, SSC GD", icon: "⬟", tone: "rose" },
            { title: "State Govt. Exams", detail: "MPPSC, UPPSC, RPSC & More", icon: "▥", tone: "teal" }
          ].map((exam) => (
            <Link className={`landing-exam-card landing-exam-card--${exam.tone}`} href="/courses" key={exam.title}>
              <span className="landing-exam-icon" aria-hidden="true">{exam.icon}</span>
              <strong>{exam.title}</strong>
              <small>{exam.detail}</small>
              <span className="landing-exam-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="batches" className="landing-batches animate-reveal">
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">🔥 Featured <span className="text-amber-300">Batches</span></h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">Choose your target batch and start preparation with BadamClasses</p>
            <span className="mt-3 block h-1 w-40 rounded-full bg-gradient-to-r from-amber-300 to-transparent" />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-200 sm:text-sm" aria-label="Batch features">
            <span>🔴 Live + Recorded Classes</span><span className="hidden h-7 border-l border-white/20 sm:block" />
            <span>📕 PDF Study Material</span><span className="hidden h-7 border-l border-white/20 sm:block" />
            <span>📝 Topic-wise Tests &amp; PYQs</span><span className="hidden h-7 border-l border-white/20 sm:block" />
            <span>📊 Exam-Oriented Preparation</span>
          </div>
        </div>
        <div className="landing-batch-carousel-controls" role="group" aria-label="Featured batch carousel controls">
          <span aria-live="polite">Batch {homepageFeaturedBatches.length ? normalizedBatchSlide + 1 : 0} of {homepageFeaturedBatches.length}</span>
          <button type="button" aria-label="Previous featured batch" disabled={homepageFeaturedBatches.length < 2} onClick={() => setActiveBatchSlide((current) => (current - 1 + homepageFeaturedBatches.length) % homepageFeaturedBatches.length)}>←</button>
          <button type="button" aria-label="Next featured batch" disabled={homepageFeaturedBatches.length < 2} onClick={() => setActiveBatchSlide((current) => (current + 1) % homepageFeaturedBatches.length)}>→</button>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-7">
          {(homepageFeaturedBatches.length
            ? [...homepageFeaturedBatches.slice(normalizedBatchSlide), ...homepageFeaturedBatches.slice(0, normalizedBatchSlide)]
            : []
          ).map((batch, idx) => {
            const batchType = String(batch.type || "").toLowerCase();
            const isLiveNow = canRenderLiveBadges && isBatchLiveNow(batch, sliderConfig);
            const hasLiveClasses = Boolean(batch.liveClassEnabled) || batchType === "live";
            const currentPrice = batch.offerPrice ? Number(batch.offerPrice) : batch.priceValue;
            const hasOffer = currentPrice < batch.priceValue;
            const discount = Number(batch.discountPercent) || (hasOffer ? Math.round((1 - currentPrice / batch.priceValue) * 100) : 0);

            return (
            <article key={batch.id} className="card-anim card-tilt group overflow-hidden rounded-[28px] border border-amber-300/20 bg-[linear-gradient(155deg,rgba(10,23,43,0.98),rgba(5,14,29,0.99))] shadow-[0_22px_50px_rgba(2,6,23,0.35)] transition hover:-translate-y-1 hover:border-amber-300/55 hover:shadow-[0_24px_60px_rgba(251,191,36,0.12)]">
              <div className="relative aspect-[2132/738] overflow-hidden bg-[#081127]">
                <img
                  src={batch.image || resolveCourseImage(batch)}
                  alt={batch.title}
                  width="1024"
                  height="1536"
                  loading={idx < 4 ? "eager" : "lazy"}
                  fetchPriority={idx < 4 ? "high" : "auto"}
                  decoding="async"
                  onError={(e) => {
                    const image = e.currentTarget;
                    const fallbackImages = [getCourseFallbackImage(batch), HOMEPAGE_BANNER_FALLBACKS.newBatch];
                    const currentPath = image.currentSrc || image.src;
                    const currentFallbackIndex = Number(image.dataset.fallbackIndex || -1);
                    const nextFallbackIndex = fallbackImages.findIndex((fallback, index) =>
                      index > currentFallbackIndex && new URL(fallback, window.location.origin).href !== currentPath
                    );

                    if (nextFallbackIndex === -1) {
                      image.onerror = null;
                      return;
                    }

                    image.dataset.fallbackIndex = String(nextFallbackIndex);
                    image.src = fallbackImages[nextFallbackIndex];
                  }}
                  className="!absolute !inset-0 !h-full w-full object-cover"
                />
                {isLiveNow ? (
                  <span className="live-badge !bg-emerald-500" aria-label="Live class is in progress">LIVE NOW</span>
                ) : hasLiveClasses ? (
                  <span className="live-badge !bg-red-500" aria-label="Live classes included with this batch">LIVE CLASS</span>
                ) : batchType === "recorded" ? (
                  <span className="absolute left-3 top-3 rounded-full bg-cyan-500 px-3 py-1 text-xs font-semibold text-white shadow-[0_0_14px_rgba(6,182,212,0.45)]">
                    RECORDED
                  </span>
                ) : null}
                {batch.discountPercent ? (
                  <span className="absolute right-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-semibold text-white">
                    {batch.offerLabel || `${batch.discountPercent}% OFF`}
                  </span>
                ) : null}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
                    {batch.category}
                  </span>
                  <span className="rounded-full border border-cyan-300/35 bg-slate-950/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-100 backdrop-blur">
                    {batch.type}
                  </span>
                </div>
                <span className="card-sheen" />
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl leading-tight text-white">{batch.title}</h3>
                    <p className="mt-1 truncate text-sm text-slate-300">{batch.instructor}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-400/25 bg-white/[0.05] px-3 py-2 text-right">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-white">{batch.duration}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-[#081127]/80 px-3 py-3">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Course start</p>
                    <p className="mt-1 text-sm font-semibold text-white">{formatBatchStartDate(batch.startDate)}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#081127]/80 px-3 py-3">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Batch time</p>
                    <p className="mt-1 text-sm font-semibold text-white">{batch.batchTime || "Flexible"}</p>
                  </div>
                </div>
                {isLiveNow ? (
                  <p className="mt-3 rounded-2xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200">
                    Live ends in {getLiveCountdown(batch, sliderConfig)?.label || "—"}
                  </p>
                ) : null}
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                    <p className="text-2xl font-extrabold text-amber-300">
                      <span className="inr-sign">{String.fromCharCode(0x20B9)}</span>
                      {currentPrice.toLocaleString("en-IN")}
                    </p>
                    {hasOffer ? (
                      <p className="text-sm text-slate-400 line-through">
                        <span className="inr-sign">{String.fromCharCode(0x20B9)}</span>
                        {batch.priceValue.toLocaleString("en-IN")}
                      </p>
                    ) : null}
                    {discount > 0 ? <span className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-[0_0_16px_rgba(239,68,68,.28)]">{discount}% OFF</span> : null}
                    </div>
                    <p className="mt-1 text-sm text-slate-300">Premium guided preparation</p>
                  </div>
                  <Link href={`/courses/${encodeURIComponent(batch.id)}`} className="rounded-full border border-slate-300/40 px-4 py-2.5 text-center text-xs font-bold text-slate-100 transition hover:border-amber-300 hover:bg-white/5">
                    View<br />Details
                  </Link>
                </div>
                <Link href={`/checkout?course=${encodeURIComponent(batch.title)}`} className="btn-anim mt-4 flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500 px-4 py-3 text-center text-sm font-extrabold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,.2)] transition hover:brightness-110">
                  Enroll Now <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-slate-950 text-lg leading-none text-amber-300">→</span>
                </Link>
              </div>
            </article>
            );
          })}
        </div>
      </section>

      <section className="landing-features animate-reveal stagger-2 mb-14">
        <div className="landing-center-heading"><span>LEARN • PRACTICE • GROW</span><h2>Everything You Need for Complete Preparation</h2></div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="card-anim rounded-2xl border border-white/10 bg-[#0d1a3a]/70 p-5 transition hover:border-orange-300/40">
              <div className="inline-flex items-center justify-center rounded-xl border border-orange-300/30 bg-orange-400/10 p-2">{featureIconMap[feature.icon] ?? feature.icon}</div>
              <h3 className="mt-2 font-display text-xl">{feature.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="free-resources" className="landing-free-preview" aria-labelledby="landing-free-title">
        <div className="landing-free-art" aria-hidden="true"><span className="landing-free-book">▤</span><span className="landing-free-screen">▶</span><span className="landing-free-plant">✦</span></div>
        <div className="landing-free-copy"><span className="landing-free-badge">✦ Free Learning</span><h2 id="landing-free-title">Access Free Resources<br />to Boost Your Preparation</h2><p>Start learning today with free mock tests, current affairs and study materials.</p></div>
        <div className="landing-free-links">
          <Link href="/mock-tests/free-practice"><span>▣</span><strong>Free<br />Mock Tests</strong><small>→</small></Link>
          <Link href="/batches?mode=live"><span>▻</span><strong>Free<br />Classes</strong><small>→</small></Link>
          <Link href="/current-affairs"><span>◷</span><strong>Current<br />Affairs</strong><small>→</small></Link>
          <Link href="/class-pdfs"><span>▤</span><strong>Study<br />Resources</strong><small>→</small></Link>
        </div>
      </section>

      <section className="landing-selections" aria-labelledby="landing-selections-title">
        <div className="landing-selections__heading">
          <span>Student achievements</span>
          <h2 id="landing-selections-title">Student <em>Selections</em></h2>
          <p>Celebrating students featured in BadamClasses selection highlights.</p>
        </div>
        {(() => {
          const students = [
            { src: "/success-stories/akshay-morya-mp-police-si.webp", name: "Akshay Morya", exam: "MP Police SI" },
            { src: "/success-stories/jayraj-yadav-mp-police-si.webp", name: "Jayraj Yadav", exam: "MP Police SI" },
            { src: "/success-stories/manish-jatav-rpf-constable-2025-clean.jpg", name: "Manish Jatav", exam: "RPF Constable 2025" },
            { src: "/success-stories/rahul-gurjar-up-police-si-2025-clean.jpg", name: "Rahul Gurjar", exam: "UP Police SI 2025" },
            { src: "/success-stories/shruti-rajawat-rpf-constable.webp", name: "Shruti Rajawat", exam: "RPF Constable" }
          ];
          const page = ((activeSelectionSlide % students.length) + students.length) % students.length;
          const previous = students[(page - 1 + students.length) % students.length];
          const current = students[page];
          const next = students[(page + 1) % students.length];
          const go = (offset) => {
            setSelectionDirection(offset < 0 ? -1 : 1);
            setActiveSelectionSlide((index) => (index + offset + students.length) % students.length);
            setSelectionTimerResetKey((key) => key + 1);
          };
          return (
            <>
              <div className="landing-selection-counter" aria-live="polite">Student {page + 1} of {students.length}</div>
              <div
                className={`landing-selection-stage${reducedMotion ? " is-reduced-motion" : ""}`}
                aria-roledescription="carousel"
                aria-label="Student selection highlights"
                onMouseEnter={() => setSelectionHovered(true)}
                onMouseLeave={() => setSelectionHovered(false)}
                onTouchStart={(event) => { selectionTouchStartX.current = event.changedTouches[0]?.clientX ?? null; }}
                onTouchEnd={(event) => {
                  const startX = selectionTouchStartX.current;
                  const endX = event.changedTouches[0]?.clientX;
                  selectionTouchStartX.current = null;
                  if (startX === null || typeof endX !== "number") return;
                  const distance = endX - startX;
                  if (Math.abs(distance) >= 40) {
                    event.preventDefault();
                    go(distance < 0 ? 1 : -1);
                  }
                }}
                onTouchCancel={() => { selectionTouchStartX.current = null; }}
              >
                <button type="button" className="landing-selection-arrow landing-selection-arrow--left" aria-label="Previous student selection" onClick={() => go(-1)}>‹</button>
                <button type="button" className="landing-selection-side landing-selection-side--previous" aria-label={`Show ${previous.name}'s selection`} onClick={() => go(-1)}>
                  <img src={previous.src} alt="" loading="lazy" decoding="async" />
                </button>
                <article key={current.name} className="landing-selection-card" data-slide-direction={selectionDirection < 0 ? "backward" : "forward"} aria-label={`${current.name}, ${current.exam}`}>
                  <img src={current.src} alt={`${current.name} — ${current.exam} selection`} loading="eager" decoding="async" />
                  <div><strong>{current.name}</strong><span>Selected in {current.exam}</span></div>
                </article>
                <button type="button" className="landing-selection-side landing-selection-side--next" aria-label={`Show ${next.name}'s selection`} onClick={() => go(1)}>
                  <img src={next.src} alt="" loading="lazy" decoding="async" />
                </button>
                <button type="button" className="landing-selection-arrow landing-selection-arrow--right" aria-label="Next student selection" onClick={() => go(1)}>›</button>
              </div>
              <div className="landing-selection-dots" role="group" aria-label="Choose student selection">
                {students.map((student, index) => (
                  <button key={student.name} type="button" aria-label={`Show student ${index + 1}: ${student.name}`} aria-current={page === index ? "true" : undefined} onClick={() => {
                    setSelectionDirection(index < page ? -1 : 1);
                    setActiveSelectionSlide(index);
                    setSelectionTimerResetKey((key) => key + 1);
                  }} />
                ))}
              </div>
            </>
          );
        })()}
      </section>

      <div className="homepage-brand-switch mb-5 flex justify-center sm:mb-6">
        <div className="relative isolate grid min-h-[74px] w-full max-w-[520px] grid-cols-2 rounded-full border border-violet-200/30 bg-[#070810] p-1.5 shadow-[0_8px_28px_rgba(5,8,25,.45),0_0_22px_rgba(91,33,182,.2)] ring-1 ring-white/[.04] sm:min-h-[76px]">
          <span aria-hidden="true" className="nav-switch-indicator nav-switch-home absolute inset-y-1.5 left-1.5 z-0 w-[calc(50%-6px)] rounded-full bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 shadow-[0_4px_18px_rgba(91,33,182,.5)]" />
          <a href="/" aria-label="Open Badam Classes homepage" aria-current="page" className="relative z-10 flex min-w-0 items-center justify-center gap-1.5 rounded-full px-1.5 text-[clamp(12px,3.7vw,15px)] font-bold tracking-tight text-white transition-colors duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 min-[360px]:gap-2.5 min-[360px]:px-2.5 sm:gap-3 sm:px-4 sm:text-base">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[.14] text-white ring-1 ring-white/20 min-[360px]:h-9 min-[360px]:w-9 sm:h-10 sm:w-10">
              <svg viewBox="0 0 24 24" className="h-4 w-4 min-[360px]:h-[18px] min-[360px]:w-[18px] sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></svg>
            </span>
            <span className="whitespace-nowrap">Badam Classes</span>
          </a>
          <a href="https://badamtestranker.vercel.app/test-rank" aria-label="Open BadamTestRanker" className="relative z-10 flex min-w-0 items-center justify-center gap-1.5 rounded-full px-1.5 text-[clamp(12px,3.7vw,15px)] font-semibold tracking-tight text-slate-300 transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 min-[360px]:gap-2.5 min-[360px]:px-2.5 sm:gap-3 sm:px-3 sm:text-base">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100/[.09] text-slate-100 ring-1 ring-white/10 min-[360px]:h-9 min-[360px]:w-9 sm:h-10 sm:w-10">
              <svg viewBox="0 0 24 24" className="h-4 w-4 min-[360px]:h-[18px] min-[360px]:w-[18px] sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M16 6h4v4"/></svg>
            </span>
            <span className="whitespace-nowrap">BadamTestRanker</span>
          </a>
        </div>
      </div>

      <section
        className="homepage-coverflow-shell mb-10"
        aria-label="Featured BadamClasses batches"
        aria-roledescription="carousel"
        onMouseEnter={() => { promoHoveredRef.current = true; pauseCarousel(); }}
        onMouseLeave={() => { promoHoveredRef.current = false; resumeCarousel(); }}
        onFocusCapture={pauseCarousel}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) resumeCarousel();
        }}
        onTouchStart={pauseCarousel}
        onTouchEnd={resumeCarousel}
        onPointerDown={pauseCarousel}
        onPointerUp={resumeCarousel}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") pauseCarousel();
        }}
        onKeyUp={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") resumeCarousel();
        }}
      >
        <Swiper
          modules={[A11y, Autoplay, EffectCoverflow, Keyboard, Pagination]}
          effect="coverflow"
          coverflowEffect={{ rotate: 6, stretch: -150, depth: 110, modifier: 1, slideShadows: false }}
          centeredSlides
          slidesPerView="auto"
          loop={carouselBanners.length > 1}
          watchSlidesProgress
          speed={reducedMotion ? 0 : 650}
          grabCursor
          keyboard={{ enabled: true, onlyInViewport: true }}
          autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true, enabled: !reducedMotion && carouselBanners.length > 1 }}
          pagination={{ clickable: true }}
          className="homepage-coverflow-swiper"
          onSwiper={(swiper) => {
            promoSwiperRef.current = swiper;
            setActivePromoBanner(swiper.realIndex || 0);
          }}
          onRealIndexChange={(swiper) => setActivePromoBanner(swiper.realIndex || 0)}
          onTouchStart={pauseCarousel}
          onTouchEnd={resumeCarousel}
        >
          {carouselBanners.map((banner, index) => {
            const isActive = index === activePromoIndex;
            return (
              <SwiperSlide key={banner.id} className="homepage-coverflow-slide">
                <a
                  href={banner.enrollHref}
                  className={`homepage-coverflow-card${isActive ? " is-active" : ""}`}
                  aria-label={`${banner.ctaLabel || "View batch"}: ${banner.label}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={(event) => {
                    const swiper = promoSwiperRef.current;
                    if (!swiper || swiper.realIndex === index) return;
                    event.preventDefault();
                    pauseCarousel();
                    swiper.slideToLoop(index);
                    resumeCarousel();
                  }}
                >
                  <Image
                    src={banner.image}
                    alt={banner.alt}
                    width={2172}
                    height={724}
                    sizes="(max-width: 640px) 84vw, (max-width: 900px) 78vw, 620px"
                    priority={isActive}
                    loading={isActive ? "eager" : "lazy"}
                    unoptimized={/^https?:\/\//i.test(banner.image)}
                    className="homepage-coverflow-image"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = banner.fallback;
                    }}
                  />
                  <span className="homepage-coverflow-caption">
                    <span className="homepage-coverflow-title">{banner.label}</span>
                    <span className="homepage-coverflow-cta">{banner.ctaLabel || "View batch"} <ArrowRight size={16} aria-hidden="true" /></span>
                  </span>
                </a>
              </SwiperSlide>
            );
          })}
        </Swiper>
        {carouselBanners.length > 1 ? <>
          <button type="button" onClick={() => { pauseCarousel(); promoSwiperRef.current?.slidePrev(); resumeCarousel(); }} aria-label="Show previous banner" className="homepage-coverflow-arrow homepage-coverflow-arrow--prev"><span aria-hidden="true">‹</span></button>
          <button type="button" onClick={() => { pauseCarousel(); promoSwiperRef.current?.slideNext(); resumeCarousel(); }} aria-label="Show next banner" className="homepage-coverflow-arrow homepage-coverflow-arrow--next"><span aria-hidden="true">›</span></button>
        </> : null}
        <span className="sr-only" aria-live="polite" aria-atomic="true">{activePromo?.label}</span>
      </section>

      

      <nav className="homepage-category-nav mb-10" aria-label="Browse courses by exam">
        <div className="homepage-section-heading">
          <div><p className="homepage-eyebrow">Choose your exam</p><h2>Find your preparation path</h2></div>
          <Link href="/courses">All courses <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="homepage-category-list">
          {categories.map((examCategory) => (
            <button key={examCategory} type="button" aria-pressed={category === examCategory} onClick={() => { setCategory(examCategory); document.getElementById("course-finder")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
              {examCategory === "All" ? "All courses" : examCategory}<ArrowRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </nav>

      <section className="app-home-overview mb-12" aria-label="Student learning overview">
        <nav className="app-quick-access mb-8" aria-label="Quick access">
          {[
            { label: "Daily Quiz", detail: "Practice a little every day", href: "/mock-tests/free-practice", Icon: CalendarCheck },
            { label: "AI Test", detail: "Build a focused practice set", href: "/test-rank/create-ai-mock", Icon: Sparkles },
            { label: "Current Affairs", detail: "Read the latest updates", href: "/current-affairs", Icon: Newspaper },
            { label: "Weekly Test", detail: "Explore mock test series", href: "/mock-tests", Icon: ClipboardCheck }
          ].map(({ label, detail, href, Icon }) => (
            <Link key={label} href={href} className="app-quick-access__card">
              <span className="app-quick-access__icon"><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
              <span className="app-quick-access__copy"><span className="app-quick-access__title">{label}</span><span className="app-quick-access__detail">{detail}</span></span>
              <ArrowRight className="app-quick-access__arrow" size={17} aria-hidden="true" />
            </Link>
          ))}
        </nav>

        {userName ? (
        <div className="app-home-overview__columns">
          <section className="app-panel" aria-labelledby="my-courses-heading">
            <div className="app-panel__heading">
              <div><p className="app-eyebrow">Pick up where you left off</p><h2 id="my-courses-heading">My Courses</h2></div>
              <Link href={userName ? "/dashboard" : "/login?redirect=%2Fdashboard"} className="app-panel__link">View all <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            {studentDashboardLoading ? <div className="app-course-empty" role="status">Loading your courses…</div> : dashboardCourseCards.length ? (
              <div className="app-course-list">
                {dashboardCourseCards.map((course, index) => (
                  <Link href={course.href} className="app-course-row" key={`${course.title}-${index}`}>
                    <img src={course.image} alt="" loading="lazy" />
                    <span className="app-course-row__content"><strong>{course.title}</strong><span>{course.instructor}</span><span className="app-progress"><span style={{ width: `${course.progress ?? 0}%` }} /></span></span>
                    <span className="app-course-row__progress">{course.progress === null ? "Continue" : `${course.progress}%`}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="app-course-empty"><BookOpen size={22} aria-hidden="true" /><p>{userName ? "Your enrolled courses will appear here." : "Sign in to see your courses and continue learning."}</p><Link href={userName ? "/dashboard" : "/login?redirect=%2Fdashboard"}>{userName ? "Open learning dashboard" : "Sign in"} <ArrowRight size={14} aria-hidden="true" /></Link></div>
            )}
          </section>

        </div>
        ) : null}
      </section>

      {userName ? (
        <section className="animate-reveal mb-10 grid gap-4 lg:grid-cols-[1.15fr_.85fr]" aria-label="Your learning progress">
        <div className="rounded-[26px] border border-white/10 bg-[#0d1a3a]/75 p-5 shadow-[0_20px_55px_rgba(2,6,23,.24)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-orange-300">Your progress</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">Small steps, strong results.</h2>
              <p className="mt-2 max-w-xl text-sm text-slate-300">Your enrolled courses, completed modules and next study action in one focused view.</p>
            </div>
            <Link href={userName ? "/dashboard" : "/login?redirect=%2Fdashboard"} className="rounded-full border border-orange-300/35 bg-orange-400/10 px-4 py-2 text-xs font-bold text-orange-100 transition hover:bg-orange-400/20">{userName ? "Open dashboard" : "Sign in to track"}</Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#081127]/80 p-4"><p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Courses</p><p className="mt-2 text-2xl font-bold text-white">{studentDashboardLoading ? "…" : purchasedCourses.length}</p><p className="mt-1 text-xs text-slate-400">Active learning paths</p></div>
            <div className="rounded-2xl border border-white/10 bg-[#081127]/80 p-4"><p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Completion</p><p className="mt-2 text-2xl font-bold text-amber-300">{studentDashboardLoading ? "…" : `${averageProgress}%`}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300" style={{ width: `${averageProgress}%` }} /></div></div>
            <div className="rounded-2xl border border-white/10 bg-[#081127]/80 p-4"><p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Next action</p><p className="mt-2 text-sm font-semibold text-white">{recentLearning[0]?.lectureTitle || (userName ? "Choose a lecture" : "Explore a batch")}</p><p className="mt-1 text-xs text-slate-400">{recentLearning[0]?.courseTitle || "Build your study routine"}</p></div>
          </div>
        </div>
        <div className="rounded-[26px] border border-orange-300/20 bg-[linear-gradient(145deg,rgba(251,146,60,.11),rgba(13,26,58,.86))] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-orange-200">Study rhythm</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white">Keep the streak alive.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">Resume your latest lecture or pick a new practice set whenever you have a focused 20 minutes.</p>
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#081127]/65 p-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-400/15 text-xl text-orange-200">✦</span><div><p className="text-sm font-semibold text-white">{recentLearning[0]?.lastAccessedAt ? `Last active ${new Date(recentLearning[0].lastAccessedAt).toLocaleDateString("en-IN")}` : "Your next win starts here"}</p><p className="mt-1 text-xs text-slate-400">{recentLearning[0]?.progress ? `${recentLearning[0].progress}% complete` : "Browse a course and begin"}</p></div></div>
          <Link href={recentLearning[0]?.courseRouteId ? `/learn/${encodeURIComponent(recentLearning[0].courseRouteId)}${recentLearning[0].lectureKey ? `?lecture=${encodeURIComponent(recentLearning[0].lectureKey)}` : ""}` : "/courses"} className="btn-gradient mt-5 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-white">{recentLearning[0]?.courseRouteId ? "Continue learning" : "Explore courses"} <span className="ml-2" aria-hidden="true">→</span></Link>
        </div>
      </section>
      ) : null}

      {userName && learningActivity.length ? (
        <section className="animate-reveal mb-10" aria-labelledby="continue-learning-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-cyan-300">Pick up where you left off</p><h2 id="continue-learning-heading" className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">Continue learning</h2></div><Link href="/dashboard" className="text-sm font-semibold text-cyan-200 hover:text-white">View all progress →</Link></div>
          <div className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
            {learningActivity.map((item) => <article key={`${item.courseRouteId}-${item.lectureKey}`} className="min-w-[275px] snap-start rounded-2xl border border-cyan-300/15 bg-[#0d1a3a]/75 p-4 sm:min-w-[320px]"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-bold uppercase tracking-[0.15em] text-cyan-300">{item.courseTitle}</p><h3 className="mt-2 truncate font-semibold text-white">{item.lectureTitle || "Recently watched lecture"}</h3></div><span className="shrink-0 text-sm font-bold text-cyan-200">{item.progress || 0}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-cyan-300" style={{ width: `${Math.min(100, Math.max(0, Number(item.progress || 0)))}%` }} /></div><p className="mt-3 text-xs text-slate-400">{item.completedModules || 0} modules complete{item.expiresAt ? ` · Access till ${new Date(item.expiresAt).toLocaleDateString("en-IN")}` : ""}</p><Link href={`/learn/${encodeURIComponent(item.courseRouteId)}${item.lectureKey ? `?lecture=${encodeURIComponent(item.lectureKey)}` : ""}`} className="mt-4 inline-flex rounded-lg border border-cyan-300/35 px-3 py-2 text-xs font-bold text-cyan-100 transition hover:bg-cyan-300/10">Resume lecture</Link></article>)}
          </div>
        </section>
      ) : null}

      <section className="animate-reveal mb-10 grid gap-4 lg:grid-cols-[1fr_1.1fr]" aria-label="Free resources and watch history">
        <div className="rounded-[26px] border border-white/10 bg-[#0d1a3a]/75 p-5 sm:p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-300">No-cost study tools</p><h2 className="mt-2 font-display text-2xl font-semibold text-white">Free for you</h2></div><Link href="/class-pdfs" className="text-xs font-semibold text-emerald-200">See resources →</Link></div><div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">{homepageIconTabs.slice(0, 3).map((tab) => <a key={tab.label} href={tab.href} className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#081127]/75 p-3 transition hover:border-emerald-300/35"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tab.iconClass}`}>{tab.icon}</span><span><span className="block text-sm font-semibold text-white">{tab.label}</span><span className="mt-1 block text-xs text-slate-400">Open your study resource</span></span><span className="ml-auto text-slate-400" aria-hidden="true">→</span></a>)}</div></div>
        <div className="rounded-[26px] border border-white/10 bg-[#0d1a3a]/75 p-5 sm:p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-sky-300">Your recent activity</p><h2 className="mt-2 font-display text-2xl font-semibold text-white">Watch history</h2></div><Link href="/dashboard" className="text-xs font-semibold text-sky-200">Open dashboard →</Link></div>{recentLearning.length ? <div className="mt-4 space-y-2">{recentLearning.slice(0, 3).map((item) => <Link key={`${item.courseRouteId}-history-${item.lectureKey}`} href={`/learn/${encodeURIComponent(item.courseRouteId)}${item.lectureKey ? `?lecture=${encodeURIComponent(item.lectureKey)}` : ""}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#081127]/75 p-3 transition hover:border-sky-300/35"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-400/15 text-sky-200">▶</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-white">{item.lectureTitle || "Course lecture"}</span><span className="mt-1 block truncate text-xs text-slate-400">{item.courseTitle}</span></span><span className="text-xs font-bold text-sky-200">{item.progress || 0}%</span></Link>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-white/15 p-5 text-center text-sm text-slate-400">Your watched lectures will appear here after you start learning.</div>}</div>
      </section>

      <section className="animate-reveal mb-10 grid gap-4 lg:grid-cols-[.85fr_1.15fr]" aria-label="BadamClasses teaching team">
        <div className="overflow-hidden rounded-[26px] border border-orange-300/20 bg-[linear-gradient(145deg,rgba(251,146,60,.13),rgba(13,26,58,.88))] p-5 sm:p-6"><div className="flex items-center gap-4"><img src="/new-logo.webp" alt="BadamClasses founder" className="h-16 w-16 rounded-2xl border border-orange-200/25 object-cover" /><div><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-orange-200">Founder&apos;s vision</p><h2 className="mt-1 font-display text-2xl font-semibold text-white">Learn with purpose.</h2></div></div><p className="mt-5 text-sm leading-6 text-slate-300">Every class, PDF and test is designed to make focused preparation feel simple, consistent and achievable for every aspirant.</p><Link href="/about" className="mt-5 inline-flex rounded-xl border border-orange-300/35 px-4 py-2.5 text-sm font-bold text-orange-100 transition hover:bg-orange-400/10">Read our story →</Link></div>
        <div className="rounded-[26px] border border-white/10 bg-[#0d1a3a]/75 p-5 sm:p-6"><p className="text-[11px] font-bold uppercase tracking-[0.24em] text-cyan-300">Meet your teachers</p><h2 className="mt-2 font-display text-2xl font-semibold text-white">Guidance that stays practical.</h2><div className="mt-5 grid gap-3 sm:grid-cols-3">{Array.from(new Set(safeBatches.map((batch) => batch.instructor).filter(Boolean))).slice(0, 3).map((instructor) => <div key={instructor} className="rounded-2xl border border-white/10 bg-[#081127]/75 p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-cyan-400/15 text-lg text-cyan-200">✦</span><p className="mt-3 font-semibold text-white">{instructor}</p><p className="mt-1 text-xs leading-5 text-slate-400">Exam-focused classes, revision and doubt support.</p></div>)}</div></div>
      </section>

      <section aria-label="BadamTestRanker mock test promotion" className="animate-reveal mb-10">
        <div
          className="group relative block overflow-hidden rounded-[26px] border border-blue-300/25 bg-[linear-gradient(112deg,#07152f_0%,#0a2450_55%,#0b1c43_100%)] p-4 shadow-[0_22px_60px_rgba(2,8,30,.36)] transition-[transform,box-shadow,border-color] duration-300 hover:border-cyan-200/45 hover:shadow-[0_26px_70px_rgba(18,77,170,.28)] motion-safe:hover:-translate-y-1 motion-safe:active:scale-[.995] motion-reduce:transition-none sm:p-7 lg:p-8"
        >
          <Link
          href="/#mock-tests"
          aria-label="BadamTestRanker Test Ranking. Start Mock Test and open Mock Tests on the homepage."
          className="absolute inset-0 z-0 cursor-pointer rounded-[26px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-cyan-300/70"
        ><span className="sr-only">Open homepage Mock Tests section</span></Link>
          <span className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl transition-opacity duration-300 group-hover:opacity-150" aria-hidden="true" />
          <span className="pointer-events-none absolute -bottom-36 left-[34%] h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" aria-hidden="true" />
          <span className="pointer-events-none relative z-10 grid grid-cols-[minmax(0,1fr)_minmax(96px,.48fr)] items-center gap-2 sm:grid-cols-[minmax(0,1.1fr)_minmax(260px,.8fr)] sm:gap-8 lg:gap-12">
            <span className="block min-w-0 py-2 sm:py-3">
              <span className="mt-3 block font-display text-[25px] font-extrabold leading-tight tracking-tight text-white sm:mt-4 sm:text-4xl lg:text-[42px]">Test Ranking</span>
              <span className="mt-1 block text-sm font-bold text-amber-300 sm:mt-2 sm:text-lg">Practice Smart. Rank Higher.</span>
              <span className="mt-2 block max-w-xl text-[11px] leading-[1.55] text-blue-100/75 sm:mt-3 sm:text-sm sm:leading-6">Attempt Free Mock Tests, PYQ Tests and Premium Exam Series.</span>
              <span className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-orange-400 px-4 py-2 text-xs font-extrabold text-[#101a36] shadow-lg shadow-orange-950/25 transition-[gap,filter] group-hover:brightness-105 motion-safe:group-hover:gap-3 sm:mt-5 sm:min-h-12 sm:px-5 sm:text-sm">
                Start Mock Test <span aria-hidden="true">→</span>
              </span>
              <span className="mt-3 flex items-center gap-2 text-[10px] font-medium text-blue-100/60 sm:text-xs"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,.85)]" aria-hidden="true" />Free practice · PYQs · Exam series</span>
            </span>
            <span aria-hidden="true" className="relative mx-auto block h-[142px] w-full max-w-[340px] sm:h-[210px]">
              <span className="absolute inset-x-1 bottom-1 top-4 rounded-[28px] bg-blue-500/10 blur-xl" />
              <span className="absolute left-0 top-7 w-[70%] -rotate-[5deg] rounded-2xl border border-blue-100/20 bg-[#eff5ff] p-2.5 text-slate-800 shadow-[0_14px_35px_rgba(0,0,0,.3)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-rotate-[2deg] sm:left-2 sm:top-8 sm:p-4">
                <span className="flex items-center justify-between border-b border-blue-900/10 pb-1.5 sm:pb-2"><span className="text-[8px] font-black tracking-[.12em] text-blue-900 sm:text-[10px]">MOCK TEST</span><span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[7px] font-bold text-blue-800 sm:text-[9px]">01 / 100</span></span>
                <span className="mt-2 block text-[8px] font-bold leading-3 text-slate-700 sm:mt-3 sm:text-[10px] sm:leading-4">Choose the correct answer</span>
                <span className="mt-2 grid gap-1 sm:mt-2.5 sm:gap-1.5">{["Option A", "Option B", "Option C"].map((option, index) => <span key={option} className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[7px] font-medium sm:gap-2 sm:px-2 sm:py-1.5 sm:text-[9px] ${index === 1 ? "border-blue-300 bg-blue-100 text-blue-900" : "border-slate-200 bg-white text-slate-500"}`}><span className={`grid h-3 w-3 place-items-center rounded-full border text-[6px] sm:h-3.5 sm:w-3.5 sm:text-[7px] ${index === 1 ? "border-blue-500 bg-blue-600 text-white" : "border-slate-300"}`}>{index === 1 ? "✓" : String.fromCharCode(65 + index)}</span>{option}</span>)}</span>
              </span>
              <span className="absolute right-0 top-1 w-[45%] rounded-2xl border border-cyan-100/20 bg-[linear-gradient(155deg,#133c7b,#091a3e)] p-2.5 text-white shadow-[0_18px_38px_rgba(0,0,0,.35)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-y-[-3px] sm:right-1 sm:top-3 sm:p-3.5">
                <span className="flex items-center gap-1.5 text-[7px] font-extrabold uppercase tracking-[.1em] text-cyan-200 sm:text-[9px]"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8m-4-4v4M7 4H4v2a5 5 0 0 0 4.3 5M17 4h3v2a5 5 0 0 1-4.3 5M7 3h10v7a5 5 0 0 1-10 0z" /></svg>TOP RANKS</span>
                <span className="mt-2 flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.06] p-1.5 sm:mt-3 sm:gap-2 sm:p-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-amber-300/15 text-[8px] font-black text-amber-200 sm:h-7 sm:w-7 sm:text-[10px]">1</span><span className="min-w-0 flex-1"><span className="block h-1 w-10 rounded bg-white/80 sm:w-14"/><span className="mt-1 block h-1 w-7 rounded bg-cyan-300/70 sm:w-10"/></span><span className="text-[7px] font-bold text-cyan-100 sm:text-[9px]">98%</span></span>
                <span className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.04] p-1.5 sm:mt-2 sm:gap-2 sm:p-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-blue-400/20 text-[8px] font-black text-blue-100 sm:h-7 sm:w-7 sm:text-[10px]">2</span><span className="min-w-0 flex-1"><span className="block h-1 w-8 rounded bg-white/50 sm:w-12"/><span className="mt-1 block h-1 w-6 rounded bg-blue-300/50 sm:w-8"/></span><span className="text-[7px] font-bold text-blue-100 sm:text-[9px]">94%</span></span>
              </span>
              <span className="absolute bottom-0 right-[18%] flex items-center gap-1.5 rounded-full border border-blue-100/15 bg-[#0c2551] px-2.5 py-1.5 text-[7px] font-bold text-blue-100 shadow-lg sm:bottom-1 sm:right-[16%] sm:px-3 sm:py-2 sm:text-[9px]"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 14.7 8.5 21 9.4l-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.4l6.3-.9L12 3Z" /></svg>YOUR NEXT RANK</span>
            </span>
          </span>
        </div>
      </section>

      <nav className="homepage-quick-tabs animate-reveal mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Homepage quick tabs">
        {homepageIconTabs.map((tab) => (
          <a
            key={tab.label}
            href={tab.href}
            className={`card-anim group relative flex min-h-[150px] flex-col items-center justify-center overflow-hidden rounded-2xl border px-5 py-5 text-center shadow-[0_22px_55px_rgba(2,6,23,0.32)] transition hover:-translate-y-1 hover:border-orange-300/38 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${tab.cardClass}`}
          >
            <span className={`pointer-events-none absolute -top-10 h-28 w-28 rounded-full blur-2xl ${tab.glowClass}`} aria-hidden="true" />
            <span className={`relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 ${tab.iconClass} transition group-hover:scale-105`}>
              {tab.icon}
            </span>
            <span className="relative mt-4 text-2xl font-semibold leading-tight text-white drop-shadow-[0_2px_10px_rgba(2,6,23,0.65)]">
              {tab.label}
            </span>
            <span className="pointer-events-none absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-white/28 to-transparent" aria-hidden="true" />
          </a>
        ))}
      </nav>

      {showAdmissionPopup ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#020b1f]/80 px-4 py-6 backdrop-blur-sm">
          <section className="relative max-h-[calc(100vh-3rem)] w-full max-w-xl overflow-y-auto rounded-3xl border border-blue-300/75 bg-[#061a3d] shadow-[0_0_0_1px_rgba(59,130,246,0.2),0_0_70px_rgba(37,99,235,0.35)]">
            <div className="flex items-center justify-between border-b border-blue-200/15 px-6 py-4 sm:px-8">
              <div className="h-12 w-52 overflow-hidden rounded-xl border border-blue-300/30 bg-[#07152f] shadow-[0_0_24px_rgba(37,99,235,0.25)]">
                <img src="/new-logo.webp" alt="Badam Singh Classes" className="h-full w-full object-cover object-center" />
              </div>
              <button
                type="button"
                onClick={closeAdmissionPopup}
                aria-label="Close admission popup"
                className="rounded-full border border-white/20 px-3 py-1 text-2xl leading-none text-slate-300 transition hover:border-orange-300/70 hover:text-white"
              >
                ×
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <span className="inline-flex rounded-md border border-orange-300/60 bg-orange-500/10 px-3 py-1 text-xs font-bold tracking-[0.22em] text-orange-200">
                ADMISSION OPEN
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{enquiryPopup?.title || "Start your preparation with expert guidance"}</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100/75 sm:text-base">{enquiryPopup?.subtitle || "Share your details and our academic team will help you choose the right course."}</p>

              <form onSubmit={handleAdmissionSubmit} className="mt-6 grid gap-4">
                <label className="grid gap-2 text-sm font-semibold text-blue-50">
                  Full name
                  <input
                    type="text"
                    value={admissionForm.name}
                    onChange={(event) => setAdmissionForm((current) => ({ ...current, name: event.target.value }))}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className="h-12 rounded-xl border border-blue-300/45 bg-[#071936] px-4 text-base font-normal text-white outline-none transition placeholder:text-blue-100/45 focus:border-blue-300 focus:ring-2 focus:ring-blue-400/25"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-blue-50">
                    Email address
                    <input
                      type="email"
                      value={admissionForm.email}
                      onChange={(event) => setAdmissionForm((current) => ({ ...current, email: event.target.value }))}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="h-12 rounded-xl border border-blue-300/45 bg-[#071936] px-4 text-base font-normal text-white outline-none transition placeholder:text-blue-100/45 focus:border-blue-300 focus:ring-2 focus:ring-blue-400/25"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-blue-50">
                    Mobile number
                    <input
                      type="tel"
                      value={admissionForm.mobile}
                      onChange={(event) => setAdmissionForm((current) => ({ ...current, mobile: event.target.value }))}
                      placeholder="Enter mobile number"
                      autoComplete="tel"
                      className="h-12 rounded-xl border border-blue-300/45 bg-[#071936] px-4 text-base font-normal text-white outline-none transition placeholder:text-blue-100/45 focus:border-blue-300 focus:ring-2 focus:ring-blue-400/25"
                    />
                  </label>
                </div>
                <label className="grid gap-2 text-sm font-semibold text-blue-50">
                  Exam you are preparing for
                  <select
                    aria-label="Exam you are preparing for"
                    value={admissionForm.exam}
                    onChange={(event) => setAdmissionForm((current) => ({ ...current, exam: event.target.value }))}
                    className="h-12 rounded-xl border border-blue-300/45 bg-[#071936] px-4 text-base font-normal text-white outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-400/25"
                  >
                    <option value="" className="bg-[#071936]">Select an exam</option>
                    <option value="SSC CGL" className="bg-[#071936]">SSC CGL</option>
                    <option value="SSC CHSL" className="bg-[#071936]">SSC CHSL</option>
                    <option value="MP Police" className="bg-[#071936]">MP Police</option>
                    <option value="State Exam" className="bg-[#071936]">State Exam</option>
                  </select>
                </label>
                <button type="submit" className="mt-2 h-12 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-base font-bold text-[#081737] shadow-[0_12px_30px_rgba(249,115,22,0.28)] transition hover:-translate-y-0.5 hover:from-orange-400 hover:to-amber-300">
                  {enquiryPopup?.buttonLabel || "Send enquiry"}
                </button>
                {admissionStatus ? <p className="text-center text-sm font-medium text-orange-200" role="status">{admissionStatus}</p> : null}
              </form>
            </div>
          </section>
        </div>
      ) : null}

      {showOfferPopup ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-orange-300/40 bg-[#0b1634]/90 shadow-2xl">
            <button
              onClick={() => {
                setShowOfferPopup(false);
                localStorage.setItem("bsc_offer_dismissed", "1");
              }}
              className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/40 px-2 py-1 text-xs text-white"
            >
              Close
            </button>
            <img
              src={HOMEPAGE_BANNER_FALLBACKS.promo}
              alt="Special Offer"
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = HOMEPAGE_BANNER_FALLBACKS.hero;
              }}
            />
          </div>
        </div>
      ) : null}

      {(publishedOfferBanner?.enabled || offerBanner?.enabled) ? (
        <div className="animate-reveal mb-6 overflow-hidden rounded-2xl border border-orange-300/40 bg-orange-500/10">
          <div className="grid gap-4 p-5 md:grid-cols-[auto_1fr_auto] md:items-center">
            {(publishedOfferBanner?.image || offerBanner?.image || offerBannerImage) ? (
              <img
                src={offerBannerImage}
                alt="Offer"
                width="1536"
                height="1024"
                loading="lazy"
                decoding="async"
                className="h-20 w-28 rounded-xl object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = HOMEPAGE_BANNER_FALLBACKS.offer;
                }}
              />
            ) : null}
            <div>
              <p className="font-semibold text-orange-100">{publishedOfferBanner?.title || offerBanner?.title || "Special Offer"}</p>
              <p className="text-xs text-orange-100/80">{publishedOfferBanner?.text || offerBanner?.text || "Limited time discount available."}</p>
            </div>
            {(publishedOfferBanner?.link || offerBanner?.link) ? (
              <Link href={publishedOfferBanner?.link || offerBanner?.link} className="btn-gradient btn-anim rounded-xl px-4 py-2 text-sm font-semibold text-white">
                View Offer
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <StatsCounter items={stats} />
      <div className="section-divider" />

      <section id="course-finder" className="homepage-course-filters animate-reveal mb-10 rounded-2xl border border-white/10 bg-[#0d1a3a]/70 p-4 md:p-5">
        <h2 className="mb-4 font-display text-2xl font-semibold">Find Your Course Fast</h2>
        <div className="grid gap-3 md:grid-cols-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search batch or instructor" className="rounded-xl border border-white/10 bg-[#0b1634] px-3 py-2 text-sm outline-none" />
          <select aria-label="Filter courses by category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-white/10 bg-[#0b1634] px-3 py-2 text-sm outline-none">
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label className="rounded-xl border border-white/10 bg-[#0b1634] px-3 py-2 text-sm">Max Price: <span className="inr-sign">{String.fromCharCode(0x20B9)}</span>{maxPrice}<input type="range" min="999" max="5000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-1 w-full" /></label>
          <label className="rounded-xl border border-white/10 bg-[#0b1634] px-3 py-2 text-sm">Max Duration: {maxMonths} mo<input type="range" min="6" max="12" step="1" value={maxMonths} onChange={(e) => setMaxMonths(Number(e.target.value))} className="mt-1 w-full" /></label>
        </div>
      </section>

      

      <section id="live-classes" className="animate-reveal stagger-2 mb-14 rounded-3xl border border-emerald-300/20 bg-[linear-gradient(135deg,rgba(6,78,59,0.26),rgba(13,26,58,0.82))] p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">Live Classes</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white">Today&apos;s Learning Schedule</h2>
          </div>
          <Link href="/dashboard" className="rounded-xl border border-emerald-300/35 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100">
            Open Dashboard
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {liveClassHighlights.map((item) => (
            <Link href={item.href} key={item.href} className="homepage-schedule-card rounded-2xl border border-white/10 bg-[#071126]/70 p-4">
              <span className={`rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] ${item.label === "LIVE" ? "bg-red-500 text-white" : "border border-white/15 text-slate-200"}`}>
                {item.label}
              </span>
              <h3 className="mt-4 font-display text-xl text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{item.teacher} | {item.time}</p>
              <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-emerald-100">{item.status}</p>
            </Link>
          ))}
          {!liveClassHighlights.length ? <p className="rounded-2xl border border-dashed border-white/15 bg-[#071126]/45 p-5 text-sm text-slate-300 md:col-span-3">Live class timings will appear here when they are published with a batch. <Link href="/batches" className="ml-1 font-semibold text-indigo-200 underline-offset-4 hover:underline">Browse batches</Link></p> : null}
        </div>
      </section>

      <section id="mock-tests" className="animate-reveal stagger-2 mb-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-300">Exam Pattern Based</p>
            <h2 className="mt-2 font-display text-3xl font-semibold">Free & Paid Mock Tests</h2>
          </div>
          <Link href="/mock-tests" className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-orange-300">
            View All Tests
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {homepageMockTests.map((test) => (
            <article key={test.exam} className="card-anim rounded-2xl border border-white/10 bg-[#0d1a3a]/70 p-5 transition hover:border-orange-300/40">
              <p className="text-xs uppercase tracking-[0.22em] text-orange-300">{test.exam}</p>
              <h3 className="mt-3 font-display text-2xl text-white">{test.totalTests} Mock Tests</h3>
              <p className="mt-3 text-sm text-slate-300">Browse current {test.exam} practice tests, previous-year questions and test series.</p>
              <Link href="/mock-tests" className="btn-gradient btn-anim mt-5 inline-flex rounded-xl px-4 py-2 text-sm font-semibold text-white">
                Start Practice
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {exams.map((exam) => (
            <div key={exam.label} className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d1a3a]/55 p-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-orange-300/30 bg-orange-400/10">{examIconMap[exam.icon] ?? exam.icon}</span>
              <p className="text-sm font-semibold text-slate-100">{exam.label}</p>
            </div>
          ))}
        </div>
      </section>

      <CurrentAffairsSection />

      <section id="homepage-faq" className="animate-reveal mb-14 rounded-2xl border border-white/10 bg-[#0d1a3a]/70 p-5">
        <h2 className="mb-5 font-display text-3xl font-semibold">FAQ</h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details key={item.q} className="group rounded-xl border border-white/10 bg-[#0b1634]/70 p-4">
              <summary className="cursor-pointer list-none font-semibold text-slate-100">
                <span className="mr-2 text-orange-300 group-open:hidden">+</span>
                <span className="mr-2 hidden text-orange-300 group-open:inline">-</span>
                {item.q}
              </summary>
              <p className="mt-2 text-sm text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {Array.isArray(remoteContent?.successStories) && remoteContent.successStories.length > 0 ? (
        <section id="success-stories" className="landing-success-stories" aria-label="Student success stories">
          <TestimonialsCarousel items={remoteContent.successStories} loading={publishedContentLoading} />
        </section>
      ) : null}

      <section className="homepage-app-promo animate-reveal stagger-3 mb-10 rounded-3xl border border-orange-300/30 bg-gradient-to-r from-[#10224e] to-[#1a2b57] p-6 md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-200">Mobile App</p>
        <h2 className="mt-2 font-display text-3xl font-semibold">Study Anytime Anywhere with the BadamClasses App</h2>
        <p className="mt-2 text-slate-300">Access live classes, recorded lectures, quizzes, and notes directly from your mobile app.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard" className="btn-gradient inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 font-semibold text-white">Open your learning dashboard</Link>
            </div>
            <ul className="mt-5 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
              {appFeatureList.map((item) => (
                <li key={item} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">{item}</li>
              ))}
            </ul>
          </div>
          <div className="homepage-app-note">
            <span className="homepage-app-note__icon" aria-hidden="true"><BookOpen size={26} /></span>
            <p className="font-semibold text-white">One account for every device</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">Use BadamClasses in your browser. App download links will appear here when they are available.</p>
          </div>
        </div>
      </section>

      <section className="homepage-certificate animate-reveal stagger-4 mb-10 rounded-3xl border border-white/10 bg-[#0d1a3a]/80 p-8 text-center">
        <h2 className="font-display text-3xl font-semibold">Certificate Preview</h2>
        <p className="mx-auto mt-2 max-w-2xl text-slate-300">A sample of the completion certificate available after meeting the course requirements.</p>
        <div className="certificate-shine mx-auto mt-5 max-w-3xl rounded-2xl border border-orange-300/35 bg-gradient-to-br from-[#132c5f] to-[#0c1a3d] p-8 text-left">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-300">BadamClasses</p>
          <h3 className="mt-2 font-display text-3xl text-white">Certificate of Achievement</h3>
          <p className="mt-2 text-slate-200">Awarded for outstanding performance in competitive exam preparation.</p>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/batches" className="btn-gradient btn-anim rounded-xl px-5 py-3 font-semibold text-white">Browse batches</Link>
          <Link href="/courses" className="btn-anim rounded-xl border border-white/20 px-5 py-3 font-semibold text-slate-100 transition hover:border-orange-300">Explore Courses</Link>
        </div>
      </section>

      <section className="landing-final-cta animate-reveal" aria-labelledby="landing-final-title">
        <div><span>YOUR GOAL. YOUR NEXT STEP.</span><h2 id="landing-final-title">Your Government Job Journey Starts Here.</h2><p>Join Badam Singh Classes and take a confident step towards your dream career.</p></div>
        <div className="landing-final-actions"><Link href="/courses">Explore Courses <ArrowRight size={17} aria-hidden="true" /></Link><Link href="/register">Create Free Account</Link></div>
      </section>

      <section id="contact" className="animate-reveal mb-12 rounded-3xl border border-white/10 bg-[#0d1a3a]/70 p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold">Contact & Support</h2>
            <p className="mt-2 text-slate-300">Need help choosing a batch or facing login issues? Our support team is ready.</p>
            <div className="mt-4 space-y-2 text-sm text-slate-300">
              {siteContact.email ? <p>Email: <a className="text-indigo-200 underline-offset-4 hover:underline" href={`mailto:${siteContact.email}`}>{siteContact.email}</a></p> : null}
              {siteContact.whatsappDisplay ? <p>WhatsApp: <a className="text-indigo-200 underline-offset-4 hover:underline" href={`https://wa.me/${siteContact.whatsapp}`}>{siteContact.whatsappDisplay}</a></p> : null}
              {siteContact.officeHours ? <p>Office hours: <span className="text-slate-100">{siteContact.officeHours}</span></p> : null}
              {siteContact.address ? <p>Address: <span className="text-slate-100">{siteContact.address}</span></p> : null}
            </div>
          </div>
          <form onSubmit={handleContactSubmit} className="grid gap-3 rounded-2xl border border-white/10 bg-[#0b1634]/80 p-4">
            <p className="text-sm font-semibold text-white">Send us a message</p>
            <label className="sr-only" htmlFor="homepage-contact-name">Your name</label>
            <input id="homepage-contact-name" autoComplete="name" required value={contactForm.name} onChange={(event) => setContactForm((current) => ({ ...current, name: event.target.value }))} placeholder="Your name" className="rounded-lg border border-white/10 bg-[#091127] px-3 py-2 text-sm text-white outline-none focus:border-indigo-300" />
            <label className="sr-only" htmlFor="homepage-contact-email">Your email</label>
            <input id="homepage-contact-email" type="email" autoComplete="email" required value={contactForm.email} onChange={(event) => setContactForm((current) => ({ ...current, email: event.target.value }))} placeholder="Email address" className="rounded-lg border border-white/10 bg-[#091127] px-3 py-2 text-sm text-white outline-none focus:border-indigo-300" />
            <label className="sr-only" htmlFor="homepage-contact-message">How can we help?</label>
            <textarea id="homepage-contact-message" required value={contactForm.message} onChange={(event) => setContactForm((current) => ({ ...current, message: event.target.value }))} placeholder="How can we help you?" rows="3" className="rounded-lg border border-white/10 bg-[#091127] px-3 py-2 text-sm text-white outline-none focus:border-indigo-300" />
            <button type="submit" disabled={contactSubmitting} className="btn-gradient btn-anim min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70">{contactSubmitting ? "Sending…" : "Send message"}</button>
            {contactNotice ? <p role="status" aria-live="polite" className="text-sm text-slate-200">{contactNotice}</p> : null}
          </form>
        </div>
      </section>
    </main>
  );
}





