const STUDENT_BATCH_IMAGE = "/students-carrying-bags.svg";

export const batches = [
  {
    id: "ssc-foundation-batch-2027",
    title: "SSC Foundation Batch 2027",
    instructor: "Badam Sir",
    duration: "2 Years",
    months: 24,
    category: "SSC",
    priceValue: 999,
    isLatest: true,
    image: "/ssc-foundation-batch-2027.png",
    startDate: "December 1, 2026",
    courseType: "Live + Recorded",
    liveClassEnabled: true,
    description: "Combined SSC foundation preparation for the 2027 target, with English, Maths, General Studies, Reasoning, tests, and doubt support.",
    highlights: ["Complete SSC syllabus", "Chapter-wise and full-length tests", "English, Maths, GS, and Reasoning"]
  },
  {
    id: "ssc-foundation-batch",
    title: "SSC Foundation Batch",
    instructor: "Badam Sir",
    duration: "2 Years",
    months: 24,
    category: "SSC",
    priceValue: 499,
    isLatest: true,
    image: "/ssc-foundation-batch.png",
    startDate: "Admission Open",
    courseType: "Live",
    liveClassEnabled: true,
    description: "Live SSC foundation preparation for CGL, CHSL, CPO, MTS, and Stenographer exams, with notes, tests, practice, and doubt support.",
    highlights: ["Daily live classes", "SSC CGL, CHSL, CPO, MTS, and Steno", "PDF notes and test series"]
  },
  {
    id: "vardi-batch-2",
    title: "Vardi Batch 2.0 Foundation Batch",
    instructor: "Badam Sir",
    duration: "2 Years",
    months: 24,
    category: "State Police",
    priceValue: 1199,
    isLatest: true,
    image: "/vardi-batch-2-banner.webp",
    highlights: ["Live classes", "PDF notes and practice sets", "Mock tests and doubt support", "Delhi, UP, Bihar, and State Police exams", "SSC, Railway, and competitive exams", "Target 2027", "Free test series"],
    description: "Foundation batch for police recruitment exams with live classes, PDF notes, practice sets, mock tests, and doubt support. Includes 2 years validity and a free test series."
  },
  {
    id: "phoolbagh-branch-new-batch-2026",
    title: "Phoolbagh Branch New Batch 2.0",
    instructor: "Badam Sir",
    duration: "12 Months",
    months: 12,
    category: "SSC",
    priceValue: 1199,
    isLatest: true,
    image: STUDENT_BATCH_IMAGE,
    startDate: "May 12, 2026",
    batchTime: "08:00 AM",
    classTiming: "08:00 AM",
    liveClassEnabled: true,
    liveClassUrl: "https://www.youtube.com/channel/UC9KopMZXd5is7KvOzhamTYw/live",
    liveClassTitle: "Badam Singh Classes YouTube Live",
    description:
      "New Phoolbagh branch batch for SSC, Railway, SI, Police, MP Middle School Teacher, and other competitive exams with live + recorded classes, daily PDFs, and regular tests.",
    highlights: [
      "Live + recorded chapters",
      "Daily notes PDFs",
      "Bilingual study material",
      "Regular tests and performance analysis",
      "Personalized attention"
    ],
    classSections: [
      {
        title: "Mathematics",
        items: [
          {
            title: "Arithmetic Foundation",
            subtitle: "08:00 AM | Daily Live Class",
            note: "Daily class timing 08:00 AM hai. Schedule change ya important notice yahin update hoga.",
            href: "",
            actionLabel: "View Now",
            pdfUrl: "",
            icon: "📘"
          },
          {
            title: "Advance Maths Practice",
            subtitle: "08:00 AM | Recorded + Live Support",
            note: "Recorded class ke saath live support 08:00 AM slot me milega. Extra update yahin dikhega.",
            href: "",
            actionLabel: "View Now",
            pdfUrl: "",
            icon: "🧮"
          }
        ]
      },
      {
        title: "Reasoning",
        items: [
          {
            title: "Reasoning Core Session",
            subtitle: "08:00 AM | Daily Class",
            note: "Reasoning session daily 08:00 AM par planned hai. Important update yahin milega.",
            href: "",
            actionLabel: "View Now",
            pdfUrl: "",
            icon: "🧠"
          }
        ]
      },
      {
        title: "English",
        items: [
          {
            title: "English Grammar & Vocabulary",
            subtitle: "08:00 AM | Bilingual Session",
            note: "Bilingual English session ka timing 08:00 AM hai. Notes aur class notice yahin update honge.",
            href: "",
            actionLabel: "View Now",
            pdfUrl: "",
            icon: "📖"
          }
        ]
      },
      {
        title: "General Studies (GS)",
        items: [
          {
            title: "GS Daily Concepts",
            subtitle: "08:00 AM | Smart Learning Session",
            note: "GS class timing 08:00 AM hai. Topic ya timing change ka notice yahin dikhega.",
            href: "",
            actionLabel: "View Now",
            pdfUrl: "",
            icon: "🌍"
          }
        ]
      }
    ]
  },
  {
    id: "udan-batch",
    title: "Udaan Batch Combo (Maths + Reasoning)",
    instructor: "Badam Sir",
    duration: "15 Months",
    months: 15,
    category: "SSC",
    priceValue: 1199,
    isLatest: true,
    image: STUDENT_BATCH_IMAGE,
    highlights: ["Live + recorded classes", "Daily PDFs", "Bilingual support"]
  },
  {
    id: "arithmetic-special",
    title: "Arithmetic Special (Recorded)",
    instructor: "Badam Sir",
    duration: "8 Months",
    months: 8,
    category: "SSC",
    priceValue: 799,
    image: STUDENT_BATCH_IMAGE,
    recordedVideoUrl: "https://www.youtube.com/watch?v=1mYQW3Tp55I",
    recordedClassTitle: "ESB Mensuration Class 02",
    demoVideoUrl: "https://www.youtube.com/watch?v=1mYQW3Tp55I",
    demoVideoTitle: "Demo Class: ESB Mensuration Class 02",
    videoSources: [
      {
        label: "Auto",
        quality: "Auto",
        url: "https://www.youtube.com/watch?v=1mYQW3Tp55I"
      }
    ],
    highlights: ["Recorded classes", "Notes & booklets", "Class PDFs"]
  },
  {
    id: "recorded-batch",
    title: "Recorded Batch 2.0",
    instructor: "Badam Sir",
    duration: "2 Years",
    months: 24,
    category: "General",
    includesMaths: true,
    priceValue: 1199,
    image: "/recorded-batch-2-0-upload.png",
    startDate: "November 16, 2026",
    courseType: "Recorded",
    highlights: ["350+ recorded classes", "PDF notes and 100+ tests", "Updated for 2026 exams"]
  },
  {
    id: "mp-police",
    title: "MP Police Batch",
    instructor: "Ankit Sir",
    duration: "8 Months",
    months: 8,
    category: "State",
    priceValue: 999,
    image: STUDENT_BATCH_IMAGE,
    highlights: ["Physical + written prep", "Daily quizzes", "Doubt support"]
  },
  {
    id: "maths-special",
    title: "Maths Special Batch",
    instructor: "Badam Sir",
    duration: "2 Years",
    months: 24,
    category: "SSC",
    priceValue: 699,
    image: "/maths-special-batch-upload.png",
    courseType: "Live + Recorded",
    liveClassEnabled: true,
    highlights: ["Complete arithmetic", "Practice sheets", "6500+ chapterwise PYQs"],
    tests: [
      {
        title: "SSC Maths Chapterwise 6500+ PYQs",
        duration: "Self-paced",
        status: "Available",
        questions: "6500+",
        exam: "SSC exams",
        shift: "Exam and shift mentioned with each question in the PDF",
        pdfUrl: "/mock-pdfs/ssc-maths-chapterwise-6500-pyqs-3rd-edition-english.pdf"
      }
    ]
  },
  {
    id: "reasoning-batch",
    title: "Reasoning Batch",
    instructor: "Badam Sir",
    duration: "10 Months",
    months: 10,
    category: "SSC",
    priceValue: 899,
    image: STUDENT_BATCH_IMAGE,
    highlights: ["Verbal reasoning", "Non-verbal practice", "Daily quizzes"]
  },
  {
    id: "ssc-complete",
    title: "SSC Complete Batch",
    instructor: "Amit Sir",
    duration: "12 Months",
    months: 12,
    category: "SSC",
    priceValue: 4999,
    image: STUDENT_BATCH_IMAGE,
    highlights: ["Full syllabus", "Mock tests", "Concept videos"]
  },
  {
    id: "railway-foundation",
    title: "Railway Foundation Batch",
    instructor: "Badam Sir",
    duration: "12 Months",
    months: 12,
    category: "Railway",
    priceValue: 899,
    image: "/railway-foundation-batch.png",
    courseType: "Live + Recorded",
    liveClassEnabled: true,
    description: "Complete Railway exam preparation with Maths, Reasoning, General Awareness, and English, plus live and recorded classes and practice tests.",
    highlights: ["Complete Railway syllabus", "Live + recorded classes", "Daily PDFs and practice tests"]
  }
];

export const features = [
  { icon: "live", title: "Live Interactive Classes", text: "Attend engaging live sessions with top educators." },
  { icon: "recorded", title: "Recorded Lectures", text: "Revise anytime with high-quality recordings." },
  { icon: "daily", title: "Daily Practice Questions", text: "Practice every day with topic-wise assignments." },
  { icon: "pdf", title: "PDF Notes & Study Material", text: "Download concise notes and exam resources." },
  { icon: "doubt", title: "Doubt Solving Support", text: "Get quick help from mentors and support teams." },
  { icon: "analytics", title: "Performance Analytics", text: "Track progress and improve with smart insights." }
];

export const exams = [
  { label: "SSC CGL", icon: "ssc-cgl" },
  { label: "SSC CHSL", icon: "ssc-chsl" },
  { label: "Railway NTPC", icon: "railway-ntpc" },
  { label: "Railway ALP", icon: "railway-alp" },
  { label: "Banking", icon: "banking" },
  { label: "State Exams", icon: "state-exams" }
];

export const testimonials = [
  {
    name: 'Rahul Gurjar',
    exam: 'Uttar Pradesh Police 2025 - Sub Inspector (SI)',
    review: 'Selected as Sub Inspector in Uttar Pradesh Police.',
    image: '/success-stories/rahul-gurjar-up-police-si-2025-clean.jpg'
  },
  {
    name: 'Manish Jatav',
    exam: 'RPF Constable 2025',
    review: 'Selected as RPF Constable.',
    image: '/success-stories/manish-jatav-rpf-constable-2025-clean.jpg'
  },
  {
    name: "Akshay Morya",
    exam: "Madhya Pradesh Police Sub Inspector (SI)",
    review: "Selected in Madhya Pradesh Police as Sub Inspector.",
    image: "/success-stories/akshay-morya-mp-police-si.webp"
  },
  {
    name: "Rohit Singh & Akshay Morya",
    exam: "Madhya Pradesh Police 2025 - Sub Inspector (SI)",
    review: "Congratulations on being selected as Sub Inspectors in Madhya Pradesh Police.",
    image: "/success-stories/rohit-singh-akshay-morya-mp-police-si.webp"
  },
  {
    name: "Shruti Rajawat",
    exam: "RPF Constable",
    review: "Selected as RPF Constable.",
    image: "/success-stories/shruti-rajawat-rpf-constable.webp"
  },
  {
    name: "Jayraj Yadav",
    exam: "Madhya Pradesh Police 2025 - Sub Inspector (SI)",
    review: "Selected in Madhya Pradesh Police as Sub Inspector.",
    image: "/success-stories/jayraj-yadav-mp-police-si.webp"
  }
];

export const faqs = [
  { q: "How do I buy a batch?", a: "Open Batches, pick your course, click Enroll Now, complete payment." },
  { q: "Do I get recorded classes?", a: "Yes, every enrolled batch includes recorded access and PDFs." },
  { q: "How to access purchased classes?", a: "Login and open Dashboard to view all purchased content." },
  { q: "Do you provide mock tests?", a: "Yes, topic-wise and full-length mocks are included." }
];

export const resultsSnapshot = [
  { name: "Priya Sharma", exam: "SSC CGL", year: "2026" },
  { name: "Aman Kumar", exam: "Railway NTPC", year: "2026" },
  { name: "Neha Singh", exam: "Banking", year: "2026" },
  { name: "Rohit Patel", exam: "SSC CHSL", year: "2026" }
];
