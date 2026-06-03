export const categories = [
  { id: 'development', name: 'Development', icon: 'code', count: 180 },
  { id: 'business', name: 'Business', icon: 'briefcase', count: 120 },
  { id: 'design', name: 'Design', icon: 'palette', count: 95 },
  { id: 'it-software', name: 'IT & Software', icon: 'database', count: 150 },
  { id: 'marketing', name: 'Marketing', icon: 'trending-up', count: 85 },
  { id: 'music', name: 'Music & Art', icon: 'music', count: 40 },
];

export const courses = [
  {
    id: 'react-masterclass',
    category: 'development',
    title: 'The Ultimate React 19 & Next.js Masterclass: Zero to Hero',
    headline: 'Master modern React including Hooks, Redux Toolkit, Next.js App Router, Server Actions, and Tailwind CSS through building portfolio-grade applications.',
    description: 'Welcome to the most comprehensive and modern React course online. React is the absolute king of frontend libraries, and in this course, we leave no stone unturned. You will learn the core foundations, state management patterns, routing, performance optimization, and how to scale applications using Next.js. This course is project-based, meaning you will build 4 major real-world projects, including an e-commerce dashboard and a social networking application.',
    rating: 4.9,
    ratingCount: 14820,
    studentsCount: 89450,
    instructor: {
      name: 'Dr. Sarah Connor',
      title: 'Senior Frontend Architect & Educator',
      avatar: 'SC',
      rating: 4.8,
      reviewsCount: 35600,
      studentsCount: 220100,
      coursesCount: 5,
      bio: 'Sarah is a veteran software architect with 12+ years of experience building scalable interfaces for Fortune 500 companies. She loves teaching and makes complex functional programming paradigms simple to digest.'
    },
    duration: '42 hours',
    lectures: 285,
    level: 'All Levels',
    price: 94.99,
    oldPrice: 199.99,
    bestseller: true,
    featured: true,
    updatedAt: 'May 2026',
    language: 'English',
    objectives: [
      'Build rich, interactive, and high-performance SPAs using React 19.',
      'Master Next.js App Router, Server Actions, and Server-Side Rendering (SSR).',
      'Manage complex global states with Redux Toolkit and React Context API.',
      'Deploy full-stack React applications to Vercel and Netlify.',
      'Implement production-ready authentication, guards, and secure route handling.'
    ],
    syllabus: [
      {
        title: 'Section 1: Course Introduction & Setup',
        duration: '45m',
        lecturesCount: 6,
        lectures: [
          'Course Overview and What You Will Build',
          'Setting up our Modern Developer Environment',
          'React in 2026: An Overview of the Ecosystem',
          'Understanding Node.js and NPM'
        ]
      },
      {
        title: 'Section 2: React Core Fundamentals (Deep Dive)',
        duration: '4h 12m',
        lecturesCount: 18,
        lectures: [
          'JSX and the Virtual DOM Explained',
          'Creating Functional Components',
          'Understanding Props & Immulability',
          'Handling User Events',
          'State Hooks: useState and useEffect in Action'
        ]
      },
      {
        title: 'Section 3: Advanced State & Context API',
        duration: '5h 30m',
        lecturesCount: 22,
        lectures: [
          'Prop Drilling and How to Avoid It',
          'Mastering useContext for App-wide state',
          'State reducer pattern with useReducer',
          'Project 1: Creating a Custom App State Engine'
        ]
      },
      {
        title: 'Section 4: Next.js App Router & Full-stack React',
        duration: '8h 15m',
        lecturesCount: 35,
        lectures: [
          'Introduction to Next.js',
          'File-based Routing vs App Router',
          'Server Components vs Client Components',
          'Data Fetching, Caching, and Revalidation',
          'Server Actions: Mutating Data Directly'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Alex M.', rating: 5, date: '2 weeks ago', comment: 'Hands down the best React course I have ever taken. Sarah explains the "why" behind the concepts, not just the "how". The Next.js section is absolutely brilliant.' },
      { id: 2, user: 'Emily R.', rating: 5, date: '1 month ago', comment: 'Extremely detailed! The projects are polished and look production-ready. I landed a junior React dev job after adding the Capstone project to my resume!' },
      { id: 3, user: 'John D.', rating: 4, date: '1 month ago', comment: 'Very comprehensive. Some sections on server components are a bit fast-paced but repeating the coding exercises helped a lot. Highly recommended!' }
    ]
  },
  {
    id: 'ai-python-development',
    category: 'development',
    title: 'Python for AI & Machine Learning: Complete Bootcamp',
    headline: 'Master Python programming, NumPy, Pandas, Scikit-Learn, and TensorFlow to build production-grade Artificial Intelligence systems.',
    description: 'Step into the future. AI is reshaping the global economy, and Python is the language driving this revolution. This bootcamp is designed to take you from absolute scratch in programming to engineering intelligent pipelines, training machine learning classifiers, and deploying neural networks. You will get hands-on experience working with real-world datasets like housing price predictions, customer churn modeling, and image recognition.',
    rating: 4.8,
    ratingCount: 8940,
    studentsCount: 42100,
    instructor: {
      name: 'Dr. Evelyn Foster',
      title: 'AI Researcher & Data Scientist',
      avatar: 'EF',
      rating: 4.9,
      reviewsCount: 18300,
      studentsCount: 110500,
      coursesCount: 3,
      bio: 'Evelyn is a former AI researcher at DeepMind and holds a PhD in Computer Science from Stanford. She specializes in deep learning architectures and data-driven product optimization.'
    },
    duration: '35 hours',
    lectures: 210,
    level: 'Beginner',
    price: 89.99,
    oldPrice: 179.99,
    bestseller: false,
    featured: true,
    updatedAt: 'April 2026',
    language: 'English',
    objectives: [
      'Master Python 3 from basics to object-oriented programming.',
      'Perform advanced data analysis using Pandas, NumPy, and Matplotlib.',
      'Train Machine Learning models (Regression, Trees, SVM, KMeans) using Scikit-Learn.',
      'Build Neural Networks for Image Classification and Text analysis with TensorFlow 2.x.',
      'Clean, pre-process, and handle missing values in massive messy datasets.'
    ],
    syllabus: [
      {
        title: 'Section 1: Getting Started with Python',
        duration: '3h 15m',
        lecturesCount: 15,
        lectures: [
          'Python Installation & Jupyter Notebook Setup',
          'Variables, Numbers, and String operations',
          'Control Flow: If-Else Statements and Loops',
          'Functions & Writing Clean, Modular Code'
        ]
      },
      {
        title: 'Section 2: Data Science Toolkit (NumPy & Pandas)',
        duration: '6h 40m',
        lecturesCount: 28,
        lectures: [
          'Introduction to NumPy Arrays',
          'Pandas DataFrames: Loading and Filtering Data',
          'Handling Missing Values & Outliers',
          'Groupby, Merging and Aggregations',
          'Visualizing Data with Seaborn and Matplotlib'
        ]
      },
      {
        title: 'Section 3: Machine Learning Foundations',
        duration: '10h 20m',
        lecturesCount: 45,
        lectures: [
          'Supervised vs Unsupervised Learning',
          'Linear & Logistic Regression Deep Dive',
          'Decision Trees and Random Forests',
          'Model Evaluation: Train/Test Split & Cross-Validation',
          'Measuring Success: Precision, Recall, and F1 Score'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Marcus V.', rating: 5, date: '3 days ago', comment: 'The mathematical concepts behind linear regression and neural networks are explained so beautifully with animations. Incredible teaching quality.' },
      { id: 2, user: 'Sophia K.', rating: 4, date: '3 weeks ago', comment: 'Awesome bootcamp. Very detailed exercises. A lot of math formulas, which is necessary, but sometimes requires rewatching.' }
    ]
  },
  {
    id: 'ui-ux-figma-design',
    category: 'design',
    title: 'Figma UI/UX Masterclass: Design Premium Interfaces',
    headline: 'Learn User Research, Wireframing, Prototyping, Design Systems, and advanced Figma auto-layout techniques to launch your design career.',
    description: 'Transform your design ideas into polished, pixel-perfect user interfaces that captivate users. In this course, you will learn the end-to-end UI/UX design workflow. We start with UX research paradigms, user personas, and user flows, then transition into Figma, where you will master layout grids, components, variants, variables, interactive animations, and responsive auto-layouts. You will design a mobile banking app and a SaaS web platform from sketch to interactive developer-ready handoff.',
    rating: 4.8,
    ratingCount: 6540,
    studentsCount: 31200,
    instructor: {
      name: 'Liam Vance',
      title: 'Lead UX Designer & Consultant',
      avatar: 'LV',
      rating: 4.7,
      reviewsCount: 14200,
      studentsCount: 78000,
      coursesCount: 4,
      bio: 'Liam has spent a decade designing digital products for startup unicorns. He focuses on human-centered design principles and establishing robust Figma design systems.'
    },
    duration: '24 hours',
    lectures: 175,
    level: 'All Levels',
    price: 79.99,
    oldPrice: 149.99,
    bestseller: true,
    featured: false,
    updatedAt: 'June 2026',
    language: 'English',
    objectives: [
      'Design stunning websites and mobile apps from scratch in Figma.',
      'Master Figma advanced Auto-Layout, Components, Variants, and Variables.',
      'Build fully functional interactive prototypes with animations and smart-animates.',
      'Conduct UX research, map customer journeys, and design user flows.',
      'Build and maintain scalable Design Systems for design-to-development handoffs.'
    ],
    syllabus: [
      {
        title: 'Section 1: UX Design Foundations',
        duration: '2h 30m',
        lecturesCount: 10,
        lectures: [
          'What is UI vs UX Design?',
          'The Design Thinking Process',
          'Conducting User Interviews and Creating Personas',
          'Information Architecture & User Flows'
        ]
      },
      {
        title: 'Section 2: Mastering Figma Basics & Layouts',
        duration: '5h 15m',
        lecturesCount: 24,
        lectures: [
          'Exploring Figma Interface and Shortcuts',
          'Working with Shapes, Vectors, and Typography',
          'The Magic of Auto-Layout 5.0',
          'Creating Responsive Layout Grids'
        ]
      },
      {
        title: 'Section 3: Components, Variants, and Design Systems',
        duration: '8h 45m',
        lecturesCount: 38,
        lectures: [
          'Why Use Components?',
          'Creating Variants and Interactive Components',
          'Using Figma Local Variables for Themes',
          'Structuring a Professional Design System Library'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Chloe B.', rating: 5, date: '1 month ago', comment: 'As a self-taught designer, this filled in all my knowledge gaps. The lessons on Figma Auto-Layout and Variants alone are worth 10x the price!' },
      { id: 2, user: 'Daniel H.', rating: 5, date: '2 months ago', comment: 'Outstanding content. Liam is super clear and structured. The UI design tips on spacing, color harmony, and contrast are gold.' }
    ]
  },
  {
    id: 'cybersecurity-hands-on',
    category: 'it-software',
    title: 'Cybersecurity Bootcamp 2026: Hands-on Ethical Hacking',
    headline: 'Go from zero to a certified Ethical Hacker. Learn Penetration Testing, Network Security, Linux command line, and exploit development.',
    description: 'Cyber threats are expanding exponentially, and companies are searching for cybersecurity professionals. In this highly practical course, you will learn the methodologies used by hackers and, more importantly, how to defend against them. We set up an isolated sandbox lab where you will perform scans, exploit vulnerabilities, analyze packet capture files, intercept web requests, and write scripts to automate penetration tests. Learn Kali Linux, Wireshark, Nmap, Metasploit, and Burp Suite.',
    rating: 4.7,
    ratingCount: 5210,
    studentsCount: 28600,
    instructor: {
      name: 'Alexei Ivanov',
      title: 'Principal Security Consultant & Red Teamer',
      avatar: 'AI',
      rating: 4.8,
      reviewsCount: 11900,
      studentsCount: 65100,
      coursesCount: 2,
      bio: 'Alexei is a certified OSCP and CEH professional who consults for government agencies and tech startups. He enjoys demystifying systems security.'
    },
    duration: '31 hours',
    lectures: 198,
    level: 'Intermediate',
    price: 84.99,
    oldPrice: 169.99,
    bestseller: true,
    featured: false,
    updatedAt: 'January 2026',
    language: 'English',
    objectives: [
      'Set up a fully functional, secure virtual ethical hacking laboratory.',
      'Perform network scans and vulnerability assessment using Nmap and Nessus.',
      'Analyze network traffic using Wireshark and inspect TCP/IP handshakes.',
      'Perform Web Application exploits (SQL Injection, XSS, CSRF) using Burp Suite.',
      'Understand Buffer Overflows and develop basic exploit payloads.'
    ],
    syllabus: [
      {
        title: 'Section 1: Introduction & Lab Setup',
        duration: '1h 50m',
        lecturesCount: 8,
        lectures: [
          'Introduction to Ethical Hacking and Laws',
          'Installing VirtualBox / VMware Workstation',
          'Setting up Kali Linux and OWASP WebGoat VMs',
          'Basic Linux Command Line Survival Guide'
        ]
      },
      {
        title: 'Section 2: Information Gathering & Scanning',
        duration: '4h 30m',
        lecturesCount: 18,
        lectures: [
          'OSINT: Open Source Intelligence Gathering',
          'Understanding Port Scanning and Nmap',
          'Vulnerability Scanning with OpenVAS',
          'DNS Enumeration and Subdomain Discovery'
        ]
      },
      {
        title: 'Section 3: Exploitation and Post-Exploitation',
        duration: '8h 20m',
        lecturesCount: 30,
        lectures: [
          'Intro to Metasploit Framework',
          'Exploiting Windows and Linux Vulnerabilities',
          'Privilege Escalation Techniques',
          'Maintaining Access and Backdoors'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Robert G.', rating: 5, date: '1 month ago', comment: 'Awesome hands-on exercises! Doing actual attacks in a VM sandbox really solidifies the theory. Alexei is a great teacher.' },
      { id: 2, user: 'Taylor T.', rating: 4, date: '3 months ago', comment: 'Excellent course. You need some Linux background or you might get lost in commands in section 2, but overall very good.' }
    ]
  },
  {
    id: 'financial-analysis-valuation',
    category: 'business',
    title: 'Financial Analysis, Valuation & Modeling Masterclass',
    headline: 'Build professional 3-Statement financial models, perform DCF valuations, and learn corporate finance like an investment banker.',
    description: 'Learn the exact financial skills taught to new analysts at bulge-bracket investment banks. In this comprehensive corporate finance course, we will walk you through accounting principles, reading financial statements (Income Statement, Balance Sheet, Cash Flow), and rebuilding them dynamically in Excel. You will learn to project financial performance, estimate the Weighted Average Cost of Capital (WACC), build a Discounted Cash Flow (DCF) model, and perform comparable company analysis.',
    rating: 4.8,
    ratingCount: 3950,
    studentsCount: 19800,
    instructor: {
      name: 'Jonathan Reynolds',
      title: 'Ex-M&A Investment Banking VP',
      avatar: 'JR',
      rating: 4.9,
      reviewsCount: 9400,
      studentsCount: 45000,
      coursesCount: 3,
      bio: 'Jonathan spent 8 years in Wall Street M&A advisory. He now coaches students and professionals transitioning into corporate finance, private equity, and banking.'
    },
    duration: '22 hours',
    lectures: 142,
    level: 'All Levels',
    price: 74.99,
    oldPrice: 159.99,
    bestseller: false,
    featured: false,
    updatedAt: 'March 2026',
    language: 'English',
    objectives: [
      'Understand accounting double-entry and connect the three financial statements.',
      'Build a fully dynamic 3-statement forecasting model in Excel/Sheets.',
      'Master Discounted Cash Flow (DCF) valuation models from scratch.',
      'Perform valuation using Trading and Transaction Multiples (EV/EBITDA, P/E).',
      'Learn key corporate finance concepts: WACC, CAPM, Net Working Capital.'
    ],
    syllabus: [
      {
        title: 'Section 1: Accounting Bootcamp',
        duration: '3h 10m',
        lecturesCount: 12,
        lectures: [
          'Introduction to the Income Statement',
          'Understanding the Balance Sheet and Assets/Liabilities',
          'Cash Flow Statement: Direct vs Indirect Method',
          'How the Three Statements Interlink'
        ]
      },
      {
        title: 'Section 2: Excel Power User Techniques',
        duration: '2h 45m',
        lecturesCount: 15,
        lectures: [
          'Essential Shortcuts for Finance Professionals',
          'Advanced Lookup & Logic formulas (XLOOKUP, INDEX/MATCH)',
          'Sensitivity Tables and Scenario Managers',
          'Visualizing Financial Data'
        ]
      },
      {
        title: 'Section 3: Building a DCF Valuation Model',
        duration: '7h 30m',
        lecturesCount: 32,
        lectures: [
          'Free Cash Flow to Firm (FCFF) calculation',
          'Forecasting Revenues, Expenses, and CAPEX',
          'Calculating Beta and WACC',
          'Terminal Value: Perpetuity Growth vs Terminal Multiple',
          'Sensitivity Analysis & Finding the Intrinsic Value'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Sanjay P.', rating: 5, date: '2 weeks ago', comment: 'Extremely detailed Excel templates. The step-by-step guidance on forecasting is the best I have seen online.' },
      { id: 2, user: 'Lisa W.', rating: 5, date: '1 month ago', comment: 'Helped me pass my investment banking interview case study! Jonathan teaches using real companies (Tesla/Netflix templates).' }
    ]
  },
  {
    id: 'digital-marketing-agency',
    category: 'marketing',
    title: 'The Digital Marketing Elite Course: 12 Courses in 1',
    headline: 'Master Search Engine Optimization (SEO), Google Ads, Facebook Ads, Copywriting, Email Marketing, and Analytics.',
    description: 'Grow any business from scratch. This is the ultimate digital marketing course covering all primary marketing channels. Whether you want to launch your own products, promote affiliate offers, start your digital marketing agency, or land a high-paying marketing specialist role, this course is your roadmap. You will learn to set up WordPress sites, optimize them for Google, write high-converting copy, run high-ROI campaigns on social media, and analyze traffic behavior.',
    rating: 4.6,
    ratingCount: 4120,
    studentsCount: 22400,
    instructor: {
      name: 'Maya Vance',
      title: 'Digital Marketing Strategist & Advisor',
      avatar: 'MV',
      rating: 4.6,
      reviewsCount: 12500,
      studentsCount: 88000,
      coursesCount: 6,
      bio: 'Maya runs a boutique growth agency in London. She has helped ecommerce startups scale from $10k to $2M in annual recurring revenue.'
    },
    duration: '28 hours',
    lectures: 164,
    level: 'Beginner',
    price: 69.99,
    oldPrice: 129.99,
    bestseller: false,
    featured: false,
    updatedAt: 'February 2026',
    language: 'English',
    objectives: [
      'Implement SEO best practices to rank #1 on Google searches.',
      'Create high-converting landing pages and write compelling ad copy.',
      'Set up and optimize Facebook, Instagram, and Google Ads PPC campaigns.',
      'Build automated email marketing funnels with high open and click rates.',
      'Use Google Analytics 4 (GA4) to track conversions and attribute sales.'
    ],
    syllabus: [
      {
        title: 'Section 1: Digital Marketing Strategy Overview',
        duration: '1h 45m',
        lecturesCount: 6,
        lectures: [
          'Defining Your Target Audience & Customer Avatar',
          'Understanding the Marketing Funnel',
          'Setting Up Key Performance Indicators (KPIs)',
          'Conducting Competitor Research Online'
        ]
      },
      {
        title: 'Section 2: Search Engine Optimization (SEO) Masterclass',
        duration: '6h 20m',
        lecturesCount: 32,
        lectures: [
          'How Search Engines Work',
          'Keyword Research: Finding Low-Competition Gems',
          'On-Page SEO: Title, Meta Tags, and Content Tuning',
          'Technical SEO & Site Speed Audit',
          'Link Building: Creating Authority Backlinks'
        ]
      },
      {
        title: 'Section 3: Facebook & Instagram Ads Bootcamp',
        duration: '5h 50m',
        lecturesCount: 28,
        lectures: [
          'Setting up Facebook Business Manager & Pixel',
          'Building Custom and Lookalike Audiences',
          'Designing Creative Ad Formats (Video, Carousel)',
          'A/B Testing Ad Sets & Budget Scaling'
        ]
      }
    ],
    reviews: [
      { id: 1, user: 'Oliver S.', rating: 5, date: '1 month ago', comment: 'The SEO section is incredibly tactical. I optimized my Shopify shop using Maya\'s checklist and traffic went up 30% in three weeks!' },
      { id: 2, user: 'Clara J.', rating: 4, date: '2 months ago', comment: 'Great overview of all platforms. Facebook ads interface has changed slightly, but the conceptual strategies are still 100% relevant.' }
    ]
  }
];
