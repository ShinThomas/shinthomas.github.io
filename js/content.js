/* ===== Site content: edit this block to update every page =====
   Anything in [brackets] is placeholder text to replace. */
const SITE = {
  name: "Thomas [Last Name]",
  first: "Thomas",
  role: "[Statistics & data science student]",
  location: "[City, State]",
  headline: "I like data that starts out messy.",
  summary: [
    "Most of the work I enjoy happens before the chart: finding out where a number came from, what got dropped on the way, and whether the question being asked can actually be answered by the data on hand.",
    "I work mostly in [Python, SQL and R]. I like small, well-labeled tables, analyses someone else can rerun, and plots that make one point clearly. [Replace with a sentence about what you are looking for next.]"
  ],
  interests: ["[Data cleaning]", "[Experiment design]", "[Sports analytics]", "[Visualization]"],
  education: { school: "Boston University", logo: "assets/logos/bu.jpg",
    major: "Data Science", minor: "Statistics", years: "2023 – 2027",
    activities: ["President of BU Data Science Association", "Head of CDS Community Ambassadors",
      "Bioinformatics Software Developer @ Przytycki Lab", "Course Assistant for DS120"] },
  // Work and other experience. Earliest first. Dates are YYYY-MM; end can be "present".
  experience: [
    { start: "2023-06", end: "2023-08", kind: "Work", title: "[Data Analyst Intern]", org: "[Company]",
      notes: ["[Built a weekly SQL report that replaced a manual spreadsheet]", "[Tools used]"] },
    { start: "2024-01", end: "2024-12", kind: "Research", title: "[Undergraduate Research Assistant]", org: "[Lab / Professor]",
      notes: ["[Cleaned and merged survey data across three waves]", "[What you found or produced]"] },
    { start: "2025-06", end: "2025-08", kind: "Work", title: "[Analytics Intern]", org: "[Company]",
      notes: ["[Project you owned and its result]", "[Team you worked with]"] }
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
