const projects = [
  {
    id: 1,
    title: "PowerMesh",
    description:
      "PowerMesh is a decentralized distributed computing platform that connects users who need computational power with devices that have idle CPU or GPU resources. It offers a cost-effective alternative to traditional cloud computing by enabling secure, peer-to-peer resource sharing using containerized execution and workload isolation.",
    thumbnail_url: "/projects-imgs/kavya-projects.webp",
    owner_image: "/projects-imgs/kavya.webp",
    owner_name: "Kavya Jain",
    github_url: "https://github.com/kavya-jain14/POWERMESH",
    linkedin_url: "https://www.linkedin.com/in/kavya-jain-421119390/",
    deployed_url: "https://powermesh-gargi-demo.onrender.com/",
    tech_stack: ["Next.js", "React", "TypeScript", "Fastify", "Node.js", "PostgreSQL", "Docker", "CUDA"]
  },
  {
    id: 2,
    title: "Metrologic",
    description:
      "Evidence-Backed AI for Legal Metrology Inspection: MetroLogic is an AI-assisted inspection platform for checking selected packaged-commodity declarations under Legal Metrology requirements.",
    thumbnail_url: "/projects-imgs/ayushman-projects.webp",
    owner_image: "/projects-imgs/ayushman.webp",
    owner_name: "Ayushman Shukla",
    github_url: "https://github.com/ayushmanshukla362/Metrologic",
    linkedin_url: "https://www.linkedin.com/in/ayushman-shukla-30b714391/",
    deployed_url: "https://metrologic-frontend.onrender.com/",
    tech_stack: ["Python", "FastAPI", "PostgreSQL", "Google Gemini API", "Docker", "JavaScript"]
  },
  {
    id: 3,
    title: "TaxGenie",
    description:
      "TaxGenie is an AI-powered platform simplifying tax management, GST compliance, and financial filing for individuals and small businesses in India.",
    thumbnail_url: "/projects-imgs/uday-projects.webp",
    owner_image: "/projects-imgs/uday.webp",
    owner_name: "Uday Jain",
    github_url: "https://github.com/udayjain06/CA-Assistant",
    linkedin_url: "https://www.linkedin.com/in/uday-jain-80a312308/",
    deployed_url: "https://ca-assistant-lac.vercel.app/dashboard",
    tech_stack: ["Next.js 15", "React", "TypeScript", "Tailwind CSS", "Python", "FastAPI"]
  },
  {
    id: 4,
    title: "ZARA COLLECTION",
    description:
      "ZARA COLLECTION is a responsive fashion website showcasing affordable ethnic wear, including short kurtis, long kurtis, Farsi suits, and layered gowns. Visitors can browse product designs, sizes, and price ranges, read customer reviews, and contact the store to order through WhatsApp",
    thumbnail_url: "/projects-imgs/anjali-projects.webp",
    owner_image: "/projects-imgs/anjali.webp",
    owner_name: "Anjali Dewari",
    github_url: "https://github.com/AnjaliDewari19/Project--Zara",
    linkedin_url: "https://www.linkedin.com/in/anjali-dewari/",
    deployed_url: "https://zaracollection26.netlify.app/",
    tech_stack: ["React.js", "JavaScript", "HTML5", "CSS3"]
  },
  {
    id: 5,
    title: "AceStudy",
    description:
      "Acestudy is a smart learning platform offering notes, previous year question papers, discussion forums, and a faculty dashboard, enabling organized study, collaboration, and effective academic management.",
    thumbnail_url: "/projects-imgs/priyatosh-project.webp",
    owner_image: "/projects-imgs/priyatosh.webp",
    owner_name: "Priyatosh Kumar",
    github_url: "https://github.com/PriyatoshKumarShahi/Study-Library",
    linkedin_url: "https://www.linkedin.com/in/priyatoshkumarshahi/",
    deployed_url: "https://acestudy.onrender.com/",
    tech_stack: [
      "React JS",
      "Express",
      "Web Sockets",
      "Node JS",
      "Mongo DB",
      "JWT",
    ],
  },
  {
    id: 6,
    title: "Smart Resume Reviewer",
    description:
      "Smart Resume Reviewer is a web-based application that analyzes resumes and provides structured feedback along with an improved version of the resume. It evaluates content, formatting, and skills presentation, highlighting areas of improvement to help users create clearer and more effective resumes.",
    thumbnail_url: "/projects-imgs/riddhima-project.webp",
    owner_image: "/projects-imgs/riddhima.webp",
    owner_name: "Riddhima Agarwal",
    github_url:
      "https://github.com/RiddhimaAgarwal28/Smart_Resume_Reviewer_Project",
    linkedin_url: "https://www.linkedin.com/in/riddhimaagarwalbly/",
    deployed_url: "https://smart-resume-reviewer-project.onrender.com",
    tech_stack: ["HTML", "CSS", "JavaScript", "Python", "Flask", "Flask-CORS"],
  },
  {
    id: 7,
    title: "CampusShield",
    description:
      "CampusShield is a secure, anonymous web application designed to facilitate student complaint reporting with comprehensive admin management capabilities. Built with modern web technologies for reliability, security, and user experience.",
    thumbnail_url: "/projects-imgs/anmol-project.webp",
    owner_image: "/projects-imgs/anmol.webp",
    owner_name: "Anmol Anand",
    github_url: "https://github.com/anandanmol1010/CampusShield",
    linkedin_url: "https://www.linkedin.com/in/anandanmol1010/",
    deployed_url: "https://campus--shield.vercel.app/",
    tech_stack: ["React JS", "Typescript", "Tailwind CSS", "Firebase"],
  },
  {
    id: 8,
    title: "Muvies",
    description:
      "Muvies is a full-stack multimedia platform designed to provide users with seamless access to movies and music in one place. The application allows users to explore movies, watch trailers, and create personalized watchlists. Alongside movies, users can stream and download music, making it a complete entertainment solution.",
    thumbnail_url: "/projects-imgs/tanishq-project.webp",
    owner_image: "/projects-imgs/tanishq.webp",
    owner_name: "Tanishq Saxena",
    github_url: "https://github.com/Tanishq-7777/miniProjectMoviesSpace",
    linkedin_url: "https://www.linkedin.com/in/tanishq-saxena-20bb75344/",
    deployed_url: "https://mini-project-movies-space.vercel.app/",
    tech_stack: ["React JS", "Node JS", "Tailwind CSS", "Express JS"],
  },
];
const achievements = [
  {
    id: 5,
    title: "RocketRide Buildathon",
    subtitle: "Second Runner-Up at RocketRide Buildathon",
    description:
      "Secured second runner-up at the RocketRide Buildathon in Delhi, organised at SDGI Global University.",
    image_url: "/projects-imgs/kritika-achievement.webp",
    achiever_image: "/projects-imgs/kritika.webp",
    achiever_name: "Kritika Singh",
    github_url: "https://github.com/kritikarajora2410-bot",
    linkedin_url: "https://www.linkedin.com/in/kritika-singh-a739a937b",
    category: "Hackathon",
    achievement_date: "2026-09-01",
    rank: "Second Runner-Up",
  },
  {
    id: 8,
    title: "30-Hour Offline Hackathon",
    subtitle: "Third Place in a 30-Hour Hackathon",
    description:
      "Achieved third place in a competitive 30-hour offline hackathon, demonstrating rapid prototyping and cross-functional execution under rigorous time constraints.",
    image_url: "/projects-imgs/tushti-achievement.webp",
    achiever_image: "/projects-imgs/tushti.webp",
    achiever_name: "Tushti Gupta",
    github_url: "https://github.com/TushtiGupta26",
    linkedin_url: "https://www.linkedin.com/in/tushtigupta26/",
    category: "Hackathon",
    achievement_date: "2026-04-16",
    rank: "Third Place",
  },
  {
    id: 7,
    title: "Problem Solving Milestone",
    subtitle: "980+ Problems Solved",
    description:
      "Solved over 980 problems across LeetCode, CodeChef, HackerRank, and GeeksforGeeks, demonstrating strong problem-solving skills, consistency, and proficiency in Data Structures and Algorithms through competitive programming.",
    image_url: "/projects-imgs/nidhi-achievement.webp",
    achiever_image: "/projects-imgs/nidhi.webp",
    achiever_name: "Nidhi Rathor",
    github_url: "https://github.com/nidhirathor6260-ui",
    linkedin_url: "https://www.linkedin.com/in/nidhi-rathor-6656aa382/",
    category: "Problem Solving",
    achievement_date: "2026-11-06",
    rank: "980+ Solved",
  },
  {
    id: 4,
    title: "Brainwave 2026",
    subtitle: "Top 7 in the Open Innovation Track",
    description:
      "Secured a top-7 position among 2,744 registrations in the Open Innovation track at Brainwave 2026, a national-level hackathon held at GGSIPU's East Delhi campus.",
    image_url: "/projects-imgs/paavni-achievement.webp",
    achiever_image: "/projects-imgs/paavni.webp",
    achiever_name: "Paavni Rastogi",
    github_url: "https://github.com/paavnirastogi0109",
    linkedin_url: "https://www.linkedin.com/in/paavni-rastogi-b4213536b",
    category: "Hackathon",
    achievement_date: "2026-08-22",
    rank: "Top 7",
  },
  {
    id: 6,
    title: "Decode SIH 2026",
    subtitle: "National-Level Hackathon Finalist",
    description:
      "Reached the national-level finals of Decode SIH at IIIT Delhi as part of Team Lumora. The team built a Smart Traffic Controller using intelligent traffic analysis, digital twin technology, dynamic signal management, and emergency vehicle prioritisation.",
    image_url: "/projects-imgs/sonali-achievement.webp",
    achiever_image: "/projects-imgs/sonali.webp",
    achiever_name: "Sonali Singh",
    github_url: "https://github.com/Sonali7985",
    linkedin_url: "https://www.linkedin.com/in/sonali-singh-823a2a3a1",
    category: "Hackathon",
    achievement_date: "2026-05-09",
    rank: "Finalist",
  },
  {
    id: 1,
    title: "Clash of Coders",
    subtitle: "Winner of Clash of Coders 2025",
    description:
      "Secured first place in Clash of Coders 2025, a prestigious competitive programming contest, by demonstrating exceptional problem-solving skills and algorithmic expertise.",
    image_url: "/projects-imgs/uttkarsh-achievement.webp",
    achiever_image: "/projects-imgs/uttkarsh.webp",
    achiever_name: "Utkarsh Agarwal",
    github_url: "https://github.com/Utkarsh-cod",
    linkedin_url: "https://www.linkedin.com/in/utkarsh-agarwal-8b0342362/",
    category: "Competitive Programming",
    achievement_date: "12-01-2025",
    rank: "Winner",
  },
  {
    id: 2,
    title: "Smart India Hackathon",
    subtitle: "Winner of Smart India Hackathon 2025",
    description:
      "Won Smart India Hackathon 2025, a prestigious national level innovation competition organized by the Government of India, showcasing excellence in problem-solving and technological innovation.",
    image_url: "/projects-imgs/anmol-achievement.webp",
    achiever_image: "/projects-imgs/anmol.webp",
    achiever_name: "Anmol Anand",
    github_url: "https://github.com/anandanmol1010",
    linkedin_url: "https://www.linkedin.com/in/anandanmol1010/",
    category: "Competitive Programming",
    achievement_date: "2025-12-10",
    rank: "Winner",
  },
  {
    id: 3,
    title: "Problem Solving Milestone",
    subtitle: "1073+ Problems Solved",
    description:
      "Solved over 1073 data structures and algorithm problems across multiple coding platforms, demonstrating strong problem-solving skills, consistency, and deep understanding of core DSA concepts.",
    image_url: "/projects-imgs/ayushi-achievement.webp",
    achiever_image: "/projects-imgs/ayushi.webp",
    achiever_name: "Ayushi Jha",
    github_url: "https://github.com/Ayushi20052006",
    linkedin_url: "https://www.linkedin.com/in/ayushi-jha-482801310/",
    category: "Problem Solving",
    achievement_date: "2025-12-27",
    rank: "1073+ Solved",
  },
];

const archivedProjectIds = new Set([5, 6, 7, 8]);
const archivedAchievementIds = new Set([1, 2, 3]);

export const currentProjects = projects.filter((project) => !archivedProjectIds.has(project.id));
export const currentAchievements = achievements.filter((achievement) => !archivedAchievementIds.has(achievement.id));

// Review these cohort assignments before publishing. Project and achievement
// records retain their original Showcase IDs so the rest of the content stays intact.
export const legacyBatches = [
  {
    id: "senior",
    label: "Senior batch",
    projects: projects.filter(({ id }) => archivedProjectIds.has(id) && id !== 8),
    achievements: achievements.filter(({ id }) => archivedAchievementIds.has(id) && id !== 1),
  },
  {
    id: "super-senior",
    label: "Super senior batch",
    projects: projects.filter(({ id }) => id === 8),
    achievements: achievements.filter(({ id }) => id === 1),
  },
];

export const legacyEntries = legacyBatches.flatMap((batch) => [
  ...batch.projects.map((project) => ({
    ...project,
    entryId: `project-${project.id}`,
    type: "projects",
    image: project.thumbnail_url,
    portrait: project.owner_image,
    credit: project.owner_name,
    batchId: batch.id,
    batchYear: project.batch_year || null,
  })),
  ...batch.achievements.map((achievement) => ({
    ...achievement,
    entryId: `achievement-${achievement.id}`,
    type: "achievements",
    image: achievement.image_url,
    portrait: achievement.achiever_image,
    credit: achievement.achiever_name,
    batchId: batch.id,
    batchYear: achievement.batch_year || null,
  })),
]);
