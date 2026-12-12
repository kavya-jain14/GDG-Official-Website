// Confirmed batch years use the college cohort, not the GDG office term.
export interface Person {
  id: string;
  name: string;
  role?: string;
  batch?: string;
  photo?: string;
  linkedin?: string;
  github?: string;
  projectIds: string[];
  achievementIds: string[];
}
export type ArchiveVisual = "study" | "resume" | "shield" | "movies" | "award";

export interface Project {
  id: string;
  title: string;
  oneLiner?: string;
  category?: string;
  batch?: string;
  tags: string[];
  image?: string;
  link?: string;
  contributorIds: string[];
  visual?: ArchiveVisual;
}
export interface Achievement {
  id: string;
  event: string;
  rank?: string;
  year?: number;
  blurb?: string;
  image?: string;
  contributorIds: string[];
  visual?: ArchiveVisual;
}

export const people: Person[] = [
  {
    id: "priyatosh-kumar",
    name: "Priyatosh Kumar",
    batch: "2024–28",
    photo: "/projects-imgs/priyatosh.webp",
    linkedin: "https://www.linkedin.com/in/priyatoshkumarshahi/",
    github: "https://github.com/PriyatoshKumarShahi",
    projectIds: ["project-5"],
    achievementIds: [],
  },
  {
    id: "riddhima-agarwal",
    name: "Riddhima Agarwal",
    batch: "2024–28",
    photo: "/projects-imgs/riddhima.webp",
    linkedin: "https://www.linkedin.com/in/riddhimaagarwalbly/",
    github: "https://github.com/RiddhimaAgarwal28",
    projectIds: ["project-6"],
    achievementIds: [],
    role: "Acting General",
  },
  {
    id: "anmol-anand",
    name: "Anmol Anand",
    batch: "2024–28",
    photo: "/projects-imgs/anmol.webp",
    linkedin: "https://www.linkedin.com/in/anandanmol1010/",
    github: "https://github.com/anandanmol1010",
    projectIds: ["project-7"],
    achievementIds: ["achievement-2"],
  },
  {
    id: "ayushi-jha",
    name: "Ayushi Jha",
    batch: "2024–28",
    photo: "/projects-imgs/ayushi.webp",
    linkedin: "https://www.linkedin.com/in/ayushi-jha-482801310/",
    github: "https://github.com/Ayushi20052006",
    projectIds: [],
    achievementIds: ["achievement-3"],
    role: "Organiser",
  },
  {
    id: "tanishq-saxena",
    name: "Tanishq Saxena",
    batch: "2024–28",
    photo: "/projects-imgs/tanishq.webp",
    linkedin: "https://www.linkedin.com/in/tanishq-saxena-20bb75344/",
    github: "https://github.com/Tanishq-7777",
    projectIds: ["project-8"],
    achievementIds: [],
  },
  {
    id: "utkarsh-agarwal",
    name: "Utkarsh Agarwal",
    batch: "2024–28",
    photo: "/projects-imgs/uttkarsh.webp",
    linkedin: "https://www.linkedin.com/in/utkarsh-agarwal-8b0342362/",
    github: "https://github.com/Utkarsh-cod",
    projectIds: [],
    achievementIds: ["achievement-1"],
  },
];

export const projects: Project[] = [
  {
    id: "project-5",
    title: "AceStudy",
    visual: "study",
    oneLiner:
      "Notes, past papers and conversations. A little less chaos before every exam.",
    category: "Learning",
    batch: "2024–28",
    tags: ["React JS", "Express", "Web Sockets", "Node JS", "Mongo DB", "JWT"],
    image: "/projects-imgs/priyatosh-project.webp",
    link: "https://acestudy.onrender.com/",
    contributorIds: ["priyatosh-kumar"],
  },
  {
    id: "project-6",
    title: "Smart Resume Reviewer",
    visual: "resume",
    oneLiner:
      "Turn a rough résumé into a clearer story, with actionable feedback.",
    category: "Careers",
    batch: "2024–28",
    tags: ["HTML", "CSS", "JavaScript", "Python", "Flask", "Flask-CORS"],
    image: "/projects-imgs/riddhima-project.webp",
    link: "https://smart-resume-reviewer-project.onrender.com",
    contributorIds: ["riddhima-agarwal"],
  },
  {
    id: "project-7",
    title: "CampusShield",
    visual: "shield",
    oneLiner: "A safe, anonymous way for students to speak up and get heard.",
    category: "Campus",
    batch: "2024–28",
    tags: ["React JS", "Typescript", "Tailwind CSS", "Firebase"],
    image: "/projects-imgs/anmol-project.webp",
    link: "https://campus--shield.vercel.app/",
    contributorIds: ["anmol-anand"],
  },
  {
    id: "project-8",
    title: "Muvies",
    visual: "movies",
    oneLiner: "Movies, music and your next favourite watch, all in one place.",
    category: "Entertainment",
    batch: "2024–28",
    tags: ["React JS", "Node JS", "Tailwind CSS", "Express JS"],
    image: "/projects-imgs/tanishq-project.webp",
    link: "https://mini-project-movies-space.vercel.app/",
    contributorIds: ["tanishq-saxena"],
  },
];

export const achievements: Achievement[] = [
  {
    id: "achievement-2",
    event: "Smart India Hackathon",
    visual: "award",
    rank: "1st place",
    year: 2025,
    blurb:
      "Won Smart India Hackathon 2025, a prestigious national level innovation competition organized by the Government of India, showcasing excellence in problem-solving and technological innovation.",
    image: "/projects-imgs/anmol-achievement.webp",
    contributorIds: ["anmol-anand"],
  },
  {
    id: "achievement-3",
    event: "Problem Solving Milestone",
    visual: "award",
    rank: "1073+ Solved",
    year: 2025,
    blurb:
      "Solved over 1073 data structures and algorithm problems across multiple coding platforms, demonstrating strong problem-solving skills, consistency, and deep understanding of core DSA concepts.",
    image: "/projects-imgs/ayushi-achievement.webp",
    contributorIds: ["ayushi-jha"],
  },
  {
    id: "achievement-1",
    event: "Clash of Coders",
    visual: "award",
    rank: "1st place",
    year: 2025,
    blurb:
      "Secured first place in Clash of Coders 2025, a prestigious competitive programming contest, by demonstrating exceptional problem-solving skills and algorithmic expertise.",
    image: "/projects-imgs/uttkarsh-achievement.webp",
    contributorIds: ["utkarsh-agarwal"],
  },
];
