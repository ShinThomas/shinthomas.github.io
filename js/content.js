/* ===== Site content: edit this block to update every page =====
   Anything in [brackets] is placeholder text to replace. */
const SITE = {
  name: "Thomas Shin",
  first: "Thomas",
  role: "DS + Stats @ BU",
  location: "", // optional; shown after the role when set
  headline: ["hi.", "i'm thomas."], // one entry per line
  summary: [
    "I'm a data scientist who likes owning a problem from start to finish: pulling messy data together, building models that hold up outside a notebook, and getting the results in front of the people who will act on them. The work I care about most is careful, easy to rerun, and changes a real decision."
  ],
  interests: ["[Data cleaning]", "[Experiment design]", "[Sports analytics]", "[Visualization]"],
  education: { school: "Boston University", logo: "assets/logos/bu.jpg",
    major: "Data Science", minor: "Statistics", years: "2023 – 2027",
    activities: ["President of BU Data Science Association", "Head of CDS Community Ambassadors",
      "Bioinformatics Software Developer @ Przytycki Lab", "Course Assistant for DS120"] },
  // Work and other experience. Any order; shown ongoing first, then by end date, then start date. Dates are YYYY-MM or just YYYY; end can be "present".
  experience: [
    { start: "2026-09", end: "present", kind: "Research", title: "Bioinformatics Software Developer", org: "Przytycki Lab", logo: "assets/logos/bucds_logo.jpeg",
      notes: ["Developing Lverage, a Python pipeline that predicts transcription factor binding motifs across species",
        "Finds orthologs with BLAST, matches DNA-binding domains with Pfam/HMMER, and infers motifs from JASPAR"] },
    // A note can also be a client/project with its own dates and sub-bullets.
    { start: "2026-01", end: "present", kind: "Work", title: "Data Scientist", org: "BU Spark!", logo: "assets/logos/bu_spark_logo.jpeg",
      notes: [
        { client: "EquiTable Food Systems", start: "2026-09", end: "present",
          items: ["Building interactive, map-based analytics for affordability and accessibility scores in Greater Boston"] },
        { client: "Boston Cyclists Union", start: "2026-01", end: "2026-05",
          items: ["Engineered an automated Python and SQL ETL pipeline, plus an interactive safety layer and infrastructure visualization"] }
      ] },
    { start: "2026-08", end: "present", kind: "Work", title: "Head of CDS Community Ambassadors", org: "Faculty of Computing & Data Sciences @ BU", logo: "assets/logos/bucds_logo.jpeg",
      notes: ["Manage and oversee the CDS Community Ambassadors team",
        "Coordinate schedules, training, onboarding, and staffing operations"] },
    { start: "2026-09", end: "present", kind: "Work", title: "Course Assistant", org: "Faculty of Computing & Data Sciences @ BU", logo: "assets/logos/bucds_logo.jpeg",
      notes: ["Supporting students in DS120 Foundations of Data Science I",
        "Covering foundational calculus, probability, linear algebra, and statistics"] },
    { start: "2024-09", end: "present", kind: "Leadership", title: "President", org: "BU Data Science Association", logo: "assets/logos/bu-dsa.png",
      notes: ["Founded and lead BU's largest data science student organization",
        "Oversee technical workshops, event planning, and administrative operations",
        "Lead several programs and projects in parallel"] },
    { start: "2020-12", end: "2023-12", kind: "Internship", title: "Full Stack Engineer", org: "STEM·E", logo: "assets/logos/steme_logo.jpeg",
      notes: ["Developed the frontend UI and backend database for a mobile app",
        "Ran website, social media, and video platform analytics"] },
    { start: "2021-10", end: "2023-07", kind: "Internship", title: "Computational Biology Research Intern", org: "Earle A. Chiles Research Institute | Providence Medical Center", logo: "assets/logos/earle_a_chiles_research_institute_logo.jpeg",
      notes: ["Worked in a computational immuno-oncology lab studying the KRAS oncogene in colorectal cancer",
        "Identified gene expression patterns that depend on mutant vs. wild-type KRAS genotype"] },
    { start: "2026-05", end: "2026-08", kind: "Work", title: "R&D Data Science Intern", org: "Pfizer", logo: "assets/logos/pfizer_logo.jpeg",
      notes: ["Built analysis pipelines and statistical models for Pfizer's Acute Respiratory Illness Surveillance Study (AcRIS)",
        "Used physiologically derived acoustic biomarkers from longitudinal mobile speech data"] }
  ],
  // Sample entries. Ratings are 1 to 5.
  courses: [
    { code: "STAT 200", name: "[Introduction to Statistical Inference]", prof: "Prof. [Name]", term: "[Fall 2022]",
      content: ["Sampling distributions, confidence intervals, hypothesis tests", "[Weekly R labs on real datasets]"],
      enjoyment: 4, difficulty: 2, learning: 4 },
    { code: "CS 340", name: "[Database Systems]", prof: "Prof. [Name]", term: "[Spring 2023]",
      content: ["Relational model, SQL, indexing and query plans", "[Semester project: design and build a database]"],
      enjoyment: 5, difficulty: 3, learning: 5 },
    { code: "MATH 310", name: "[Linear Algebra]", prof: "Prof. [Name]", term: "[Fall 2023]",
      content: ["Vector spaces, eigenvalues, SVD", "[Proof-heavy problem sets]"],
      enjoyment: 3, difficulty: 4, learning: 4 },
    { code: "STAT 421", name: "[Regression Analysis]", prof: "Prof. [Name]", term: "[Spring 2024]",
      content: ["Linear and generalized linear models, diagnostics", "[Final project on a dataset of your choice]"],
      enjoyment: 5, difficulty: 4, learning: 5 },
    { code: "CS 480", name: "[Machine Learning]", prof: "Prof. [Name]", term: "[Fall 2024]",
      content: ["Supervised learning, regularization, model evaluation", "[Kaggle-style class competition]"],
      enjoyment: 4, difficulty: 5, learning: 4 },
    { code: "STAT 450", name: "[Data Visualization]", prof: "Prof. [Name]", term: "[Spring 2025]",
      content: ["Perception, chart choice, ggplot2 and D3", "[Redesign a published chart]"],
      enjoyment: 5, difficulty: 2, learning: 3 }
  ],
  // Contact form delivery. Sign up at web3forms.com (free), enter your email there,
  // and paste the access key it gives you below. Your email never appears in the page.
  form: { endpoint: "https://api.web3forms.com/submit", accessKey: "YOUR_WEB3FORMS_ACCESS_KEY" },
  links: [ { label: "GitHub", href: "https://github.com/[username]" }, { label: "LinkedIn", href: "https://linkedin.com/in/[username]" } ]
};
