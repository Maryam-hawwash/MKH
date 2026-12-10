import { PortfolioData } from '../types/portfolio';

export const INITIAL_PORTFOLIO_DATA: PortfolioData = {
  version: 4,
  updatedAt: '2026-12-07T12:00:00.000Z',
  profile: {
    fullName: 'Maryam Khalid Hawwash',
    brandMark: 'MKH',
    tagline: 'My Knowledge. My Vision. My Creations.',
    headline: 'Curiosity Builds. Knowledge Evolves. Ideas Become Reality.',
    heroDescription:
      'I am interested in how technology turns ideas and information into practical solutions.',
    heroShortIntro:
      'Exploring Data Science, Artificial Intelligence, and Technology — turning knowledge into practical digital solutions.',
    aboutIntro:
      "I'm interested in Data Science, Artificial Intelligence, and technology. I enjoy learning, exploring new ideas, and turning what I learn into practical digital solutions.",
    aboutBio:
      'My path connects two complementary worlds: structured organizational management and applied Artificial Intelligence. After earning an Associate Degree in Human Resources Management from the Academy of Learning (GPA 4.00/5, Very Good) and gaining practical HR internship experience at bluesky coffee, I expanded into Data Science and AI through SDAIA’s SAMAI programs, CodeSignal Python & Web Requests coursework, AI Specialist training at Al Bawani, and my ongoing Diploma in Artificial Intelligence at the National IT Academy (NITA).\n\nAlongside my studies, I explore and design digital concepts—ranging from enterprise accommodation and property management workflows to early-stage SaaS, real estate presentation, container yard optimization, and collaborative hackathon innovation.',
    aboutFocusAreas: [
      'Artificial Intelligence & Machine Learning',
      'Python, SQL & Data Analysis',
      'Data-Driven Digital Solutions',
      'Web Requests & Web Scraping Fundamentals',
    ],
    photoUrl: '/assets/maryam-portrait-hero.png',
    locationLabel: 'MKH | Maryam Khalid Hawwash',
  },
  contact: {
    linkedin: 'https://www.linkedin.com/in/maryam-hawwash-b85741245',
    whatsappPhone: '+966570020288',
    github: '',
    cvUrl: '/assets/aistudio/Maryam_Khalid_Hawwash_CV_2_1c81f14e.pdf',
    cvFileName: 'Maryam_Khalid_Hawwash_CV 2.pdf',
    cvDataUrl: '/assets/aistudio/Maryam_Khalid_Hawwash_CV_2_1c81f14e.pdf',
    showCv: true,
  },
  education: [
    {
      id: 'edu-nita',
      degree: 'Diploma in Artificial Intelligence',
      institution: 'National IT Academy (NITA)',
      departmentOrField: 'Artificial Intelligence & Data Applications',
      statusOrDate: 'Currently Pursuing',
      description:
        'Focused technical diploma developing applied skills across Python programming, SQL, data analysis, machine learning, and data-driven applications.',
    },
    {
      id: 'edu-aol',
      degree: 'Associate Degree in Human Resources Management',
      institution: 'Academy of Learning',
      departmentOrField: 'Department of Management Technology',
      statusOrDate: 'Graduated 4 March 2025',
      gradeOrGpa: 'GPA 4.00 / 5.00 · Very Good',
      description:
        'Completed the Associate Degree in Management Technology — Human Resources Management (Academic Year 2024/2025), forming a strong foundation in organizational workflows and structured administration.',
      certificateUrl: '/assets/certificates/aol-graduation.png',
      originalUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_10.10.43_PM__2__60a639f4.jpeg',
      certificateCropHint: 'clean',
    },
  ],
  experience: [
    {
      id: 'exp-role-nita',
      role: 'AI Diploma Student',
      organization: 'National IT Academy (NITA)',
      contextLabel: 'Current Study',
      description:
        'Advancing foundational and applied AI knowledge across Python, SQL, data analysis, machine learning, and data-driven solution design.',
    },
    {
      id: 'exp-role-albawani',
      role: 'AI Specialist — Training',
      organization: 'Al Bawani',
      contextLabel: 'Applied Training',
      description:
        'Participating in practical AI and structured systems training—observing how clean data organization and operational workflows support enterprise property and accommodation needs.',
    },
    {
      id: 'exp-role-bluesky',
      role: 'HR Intern',
      organization: 'bluesky coffee',
      contextLabel: 'Internship',
      description:
        'Applied Human Resources coursework in a real operational environment, supporting people records, coordination, and workplace processes.',
    },
    {
      id: 'exp-role-aol',
      role: 'Human Resources Graduate',
      organization: 'Academy of Learning',
      contextLabel: 'Academic Graduate · March 2025',
      description:
        'Graduated with an Associate Degree in Human Resources Management (GPA 4.00/5, Very Good), building organizational discipline before transitioning into AI and data.',
    },
  ],
  bootcamp: {
    title: 'Sustainability Innovation Bootcamp',
    dates: '20 – 23 July 2026',
    hostAndPartners:
      'National Power Academy (NPA) · Partners: NITI, Saudi Council of Engineers (SCE), Monsha’at',
    teamName: 'Team 4',
    projectTitle: 'Smart Pump Predictive Maintenance System (SPPM)',
    projectSummary:
      'A collaborative Team 4 concept exploring an external retrofit sensor kit (vibration and temperature monitoring) paired with AI analysis to assess industrial pump health and support predictive maintenance decisions before unexpected failures occur.',
    teamMembers: [
      'Maryam Hawwash',
      'Mansour Alghamdi',
      'Wejdan Alamri',
      'Alwalid Alghamdi',
      'Omar Tariq',
      'Ahmed Alzahrani',
      'Sara alsalem',
    ],
    disclaimer:
      'Collaborative team concept developed by Team 4 during the Sustainability Innovation Bootcamp (20–23 July 2026) — presented as a hackathon concept using sensor data and AI analysis, not an individually developed or production-deployed system.',
    presentationPdfUrl: '/assets/aistudio/Final_Presentation_copy.pptx_148b0cad.pdf',
    presentationPdfLabel: 'Team 4 Final Presentation Deck (PDF)',
    photos: [
      {
        id: 'bc-photo-stage',
        url: '/assets/aistudio/image_b53aa39f.png',
        caption: 'Presenting the AI Integration architecture for Team 4 SPPM System on the NPA auditorium stage.',
        kind: 'stage',
      },
      {
        id: 'bc-photo-cert',
        url: '/assets/certificates/bootcamp-certificate.png',
        originalUrl: '/assets/aistudio/image_2add3a60.png',
        caption: 'Certificate of Participation awarded at the Sustainability Innovation Bootcamp (20–23 July 2026).',
        kind: 'certificate',
      },
    ],
  },
  journey: [
    {
      id: 'j-transition-hr-tech',
      title: 'From Human Resources to Data & Technology',
      category: 'Practical Experience',
      timeframe: '2025',
      organizationOrSource: 'Academy of Learning · bluesky coffee',
      description:
        'After graduating in Human Resources Management and gaining hands-on coordination experience, I became curious about how structured data and software simplify complex operational workflows.',
      keyTakeaways: [],
    },
    {
      id: 'j-entering-ai',
      title: 'Stepping into Data Science & Artificial Intelligence',
      category: 'Learning Milestone',
      timeframe: 'Late 2025',
      organizationOrSource: 'SDAIA · CodeSignal',
      description:
        'Built core foundations in Artificial Intelligence concepts, Python syntax, and web requests—shifting my focus from administrative processes to analytical problem solving.',
      keyTakeaways: [],
    },
    {
      id: 'j-nita-albawani',
      title: 'AI Diploma Studies & Applied Systems Training',
      category: 'Practical Experience',
      timeframe: '2025 – Present',
      organizationOrSource: 'National IT Academy (NITA) & Al Bawani',
      description:
        'Combining technical AI Diploma coursework with AI Specialist training—connecting relational data modeling with enterprise accommodation and property workflows.',
      keyTakeaways: [
        'Applying SQL and data organization to separate accommodation operations from property & contract administration',
      ],
      linkedProjectId: 'proj-albawani-property',
    },
    {
      id: 'j-bootcamp',
      title: 'Team Collaboration at the Sustainability Innovation Bootcamp',
      category: 'Achievement',
      timeframe: 'July 2026',
      organizationOrSource: 'National Power Academy (NPA) · Team 4',
      description:
        'Collaborated with a 7-member team to design the Smart Pump Predictive Maintenance System (SPPM) concept and presented the AI integration architecture on stage.',
      keyTakeaways: [
        'Connected external vibration & temperature sensor concepts with predictive maintenance analysis',
      ],
    },
    {
      id: 'j-creations',
      title: 'Turning Ideas into Digital Projects',
      category: 'New Technology',
      timeframe: 'Ongoing',
      organizationOrSource: 'MKH',
      description:
        'Designing and refining digital concepts across BEYYIN, DARREM, and RASU while practicing Python, SQL, and interactive analytical models.',
      keyTakeaways: [],
      linkedProjectId: 'proj-beyyin',
    },
  ],
  skills: [
    {
      id: 'sk-python',
      name: 'Python',
      category: 'Programming & Data Processing',
      manualLevel: '',
      notes:
        'Core language for data preparation, structured scripting, web request exercises, and experimenting with analytical logic across NITA studies and CodeSignal coursework.',
      tools: ['CodeSignal Python', 'Data Scripting', 'Pandas Fundamentals'],
      connectedTo: ['sk-data-analysis', 'sk-web-requests', 'sk-ml', 'sk-data-apps'],
      relatedProjectIds: ['proj-albawani-property', 'proj-rasu', 'proj-beyyin'],
    },
    {
      id: 'sk-sql',
      name: 'SQL',
      category: 'Programming & Data Processing',
      manualLevel: '',
      notes:
        'Relational querying and table organization to keep accommodation units, building registries, and contract records structured and consistent.',
      tools: ['Relational Schemas', 'Joins & Aggregations', 'Data Integrity'],
      connectedTo: ['sk-data-analysis', 'sk-data-apps', 'sk-python'],
      relatedProjectIds: ['proj-albawani-property', 'proj-beyyin'],
    },
    {
      id: 'sk-data-analysis',
      name: 'Data Analysis',
      category: 'Data & Analytics',
      manualLevel: '',
      notes:
        'Inspecting structured tables, spotting record mismatches, and organizing operational attributes into clear summaries for better decisions.',
      tools: ['Structured Tables', 'Validation Checks', 'Exploratory Review'],
      connectedTo: ['sk-python', 'sk-sql', 'sk-data-apps', 'sk-ml'],
      relatedProjectIds: ['proj-albawani-property', 'proj-rasu'],
    },
    {
      id: 'sk-ml',
      name: 'Machine Learning',
      category: 'Artificial Intelligence',
      manualLevel: '',
      notes:
        'Studying supervised classification concepts, anomaly detection ideas, and how sensor or operational inputs support predictive decisions.',
      tools: ['Classification Concepts', 'Threshold Evaluation', 'NITA AI Diploma'],
      connectedTo: ['sk-ai', 'sk-python', 'sk-data-analysis'],
      relatedProjectIds: ['proj-rasu', 'proj-beyyin'],
    },
    {
      id: 'sk-ai',
      name: 'Artificial Intelligence',
      category: 'Artificial Intelligence',
      manualLevel: '',
      notes:
        'Grounded in SDAIA SAMAI courses and ongoing NITA AI Diploma coursework—exploring intelligent routing concepts (BEYYIN) and team predictive maintenance framing (SPPM).',
      tools: ['SDAIA SAMAI', 'Workflow Intelligence', 'Predictive Framing'],
      connectedTo: ['sk-ml', 'sk-data-apps'],
      relatedProjectIds: ['proj-beyyin', 'proj-rasu'],
    },
    {
      id: 'sk-data-apps',
      name: 'Data-driven Applications',
      category: 'Digital Solutions & Automation',
      manualLevel: '',
      notes:
        'Connecting clean data structures with clear digital interfaces—bridging operational workflows, web presentation, and structured visibility.',
      tools: ['Web Interfaces', 'Workflow Structure', 'Interactive Prototypes'],
      connectedTo: ['sk-sql', 'sk-data-analysis', 'sk-ai', 'sk-python'],
      relatedProjectIds: ['proj-albawani-property', 'proj-beyyin', 'proj-darrem'],
    },
    {
      id: 'sk-web-requests',
      name: 'Web Requests',
      category: 'Programming & Data Processing',
      manualLevel: '',
      notes:
        'Practicing HTTP requests and response handling in Python to retrieve structured data reliably from web endpoints.',
      tools: ['HTTP Requests', 'Python Requests', 'CodeSignal Verified'],
      connectedTo: ['sk-python', 'sk-web-scraping'],
      relatedProjectIds: ['proj-darrem'],
    },
    {
      id: 'sk-web-scraping',
      name: 'Web Scraping fundamentals',
      category: 'Programming & Data Processing',
      manualLevel: '',
      notes:
        'Learning HTML parsing and structured extraction patterns through the "Mastering Web Scraping with Python and Beautiful Soup" learning path.',
      tools: ['Beautiful Soup Path', 'HTML Structure', 'Structured Extraction'],
      connectedTo: ['sk-web-requests', 'sk-python'],
      relatedProjectIds: [],
    },
  ],
  projects: [
    {
      id: 'proj-albawani-property',
      title: 'AL BAWANI — Accommodation & Property Management',
      subtitle:
        'Enterprise system for accommodation, property, building, unit, occupancy, and contract management with structured record reconciliation.',
      kindLabel: 'Enterprise System',
      category: 'Enterprise System · Property & Contract Management',
      domain: 'Operational Systems & Data Organization',
      tier: 'featured',
      priority: 1,
      status: 'In Progress',
      heroImage: '/src/assets/images/project_albawani_property_1796499350160.jpg',
      highlights: [
        'Separates day-to-day Accommodation Management from Property & Contract administration',
        'Organizes building registries, unit capacities, occupancy, and lease tracking',
        'Supports structured data alignment and operational record reconciliation',
      ],
      overview:
        'An enterprise operational system covering Accommodation Management (tracking housing capacities, unit assignments, and occupancy readiness) and Property & Contract Management (organizing building records, lease milestones, and structured record reconciliation).',
      businessProblem:
        'When operational accommodation tracking and formal property contract records are maintained separately, teams face duplicated unit identifiers and slow cross-checking.',
      proposedSolution:
        'Structured a clean relational model that keeps operational accommodation workflows distinct from property and contract administration while connecting both through consistent unit and building identifiers.',
      myContribution:
        'Contributed during AI Specialist training at Al Bawani toward data organization concepts, structured table alignment, and separating accommodation operations from property and contract tracking.',
      technologies: ['SQL', 'Python', 'Data Analysis', 'Data-driven Applications'],
      linkedSkillIds: ['sk-sql', 'sk-python', 'sk-data-analysis', 'sk-data-apps'],
      implementedFeatures: [
        'Clear structural separation between Accommodation operations and Property & Contract records',
        'Canonical building and unit reference alignment',
      ],
      plannedFeatures: [
        'Expanded automated validation checks and executive summary views',
      ],
      screenshots: [
        {
          id: 'img-prop-1',
          url: '/src/assets/images/project_albawani_property_1796499350160.jpg',
          caption: 'Conceptual illustration representing structured property and accommodation architecture',
        },
      ],
      outcomesAndLessons:
        'Reinforced the importance of modeling organizational boundaries cleanly in data schemas before building downstream reporting.',
    },
    {
      id: 'proj-beyyin',
      title: 'BEYYIN (بَيِّن) — Business Operating System',
      subtitle:
        'Business operating system concept connecting business modules, workflows, tasks, and digital employee capabilities.',
      kindLabel: 'SaaS Concept',
      category: 'SaaS Concept · Business Intelligence & Operations',
      domain: 'Smart Business Operating System',
      tier: 'featured',
      priority: 2,
      status: 'Concept',
      heroImage: '/src/assets/images/project_beyyin_saas_1796500593440.jpg',
      highlights: [
        'Business operating system concept reducing operational dependency on business owners',
        'Connects modules, workflows, approvals, and event-driven tasks',
        'Includes a digital employee concept for Email and WhatsApp routing',
      ],
      overview:
        'BEYYIN (بَيِّن) is a smart business operating system concept designed to reduce operational bottlenecks on business owners by connecting daily modules, workflows, tasks, and AI-assisted digital employee capabilities.',
      businessProblem:
        'Many growing businesses rely heavily on the owner to manually route WhatsApp messages, emails, approvals, and follow-ups—limiting operational visibility.',
      proposedSolution:
        'Defined a modular SaaS concept linking departmental workflows, event triggers, Email/WhatsApp intake routing, and an AI-assisted Digital Employee layer for consistent execution.',
      myContribution:
        'Authored the product concept, operational module architecture, and event-driven workflow vision for BEYYIN.',
      technologies: ['Artificial Intelligence', 'Machine Learning', 'Python', 'SQL', 'Data-driven Applications'],
      linkedSkillIds: ['sk-ai', 'sk-ml', 'sk-python', 'sk-sql', 'sk-data-apps'],
      implementedFeatures: [
        'Product concept architecture & modular workflow map',
        'Event-driven routing & digital employee concept framing',
      ],
      plannedFeatures: [
        'Interactive multi-tenant SaaS workspace prototype',
        'Live Email & WhatsApp workflow connectors',
      ],
      screenshots: [
        {
          id: 'img-beyyin-1',
          url: '/src/assets/images/project_beyyin_saas_1796500593440.jpg',
          caption: 'BEYYIN — Conceptual illustration of modular SaaS operating system workflows',
        },
      ],
      outcomesAndLessons:
        'Helped bridge human-resource operational understanding with event-driven software and AI product thinking.',
    },
    {
      id: 'proj-darrem',
      title: 'DARREM — Real Estate Technology',
      subtitle:
        'Real estate technology and digital property presentation project.',
      kindLabel: 'Website',
      category: 'Website · Real Estate Technology',
      domain: 'Web Presentation & User Experience',
      tier: 'featured',
      priority: 3,
      status: 'Prototype',
      heroImage: '/src/assets/images/project_darrem_realestate_1796500593879.jpg',
      highlights: [
        'Real estate technology and digital property presentation project',
        'Focuses on spatial typography, visual clarity, and structured property presentation',
      ],
      overview:
        'DARREM is a real estate technology and digital property presentation project focused on delivering an uncluttered, clear interface for browsing properties.',
      businessProblem:
        'Real estate platforms often pack property information into dense grids that make visual comparison harder.',
      proposedSolution:
        'Structured a clean web interface prioritizing architectural clarity, responsive rhythm, and clear property presentation.',
      myContribution:
        'Designed and structured the front-end interface and digital property presentation experience.',
      technologies: ['Data-driven Applications', 'Web Requests'],
      linkedSkillIds: ['sk-data-apps', 'sk-web-requests'],
      implementedFeatures: [
        'Responsive layout and property presentation interface',
      ],
      plannedFeatures: [
        'Additional filtering and browsing refinements',
      ],
      screenshots: [
        {
          id: 'img-darrem-1',
          url: '/src/assets/images/project_darrem_realestate_1796500593879.jpg',
          caption: 'DARREM — Conceptual architectural visual representing the real estate website',
        },
      ],
      outcomesAndLessons:
        'Practiced translating visual hierarchy and editorial spacing into a responsive web product.',
    },
    {
      id: 'proj-rasu',
      title: 'RASU — Container Yard Optimization',
      subtitle:
        'AI & spatial optimization concept exploring container bay allocation and reduced re-handling.',
      kindLabel: 'Concept',
      category: 'Concept · AI & Operational Optimization',
      domain: 'Spatial Allocation & Logistics Concept',
      tier: 'featured',
      priority: 4,
      status: 'Concept',
      heroImage: '/src/assets/images/project_rasu_logistics_1796499350537.jpg',
      highlights: [
        'Concept — early-stage AI & spatial optimization exploration',
        'Models container yard placement priorities to reduce unnecessary re-handling moves',
        'Includes an interactive spatial bay simulator in the Innovation Lab',
      ],
      overview:
        'RASU is an AI and operational optimization concept centered on container yard spatial distribution—exploring how assigning bays by dispatch urgency can reduce buried containers and equipment travel. Currently a conceptual model and interactive simulation, not a deployed terminal system.',
      businessProblem:
        'Without dispatch-aware placement, containers scheduled for earlier departure can become trapped beneath later arrivals, causing extra crane re-handling.',
      proposedSolution:
        'Formulated a heuristic spatial scoring concept combining bay depth and priority tiers, paired with an interactive lab sandbox to test placement trade-offs.',
      myContribution:
        'Developed the optimization concept, spatial scoring logic, and interactive simulator module.',
      technologies: ['Python', 'Machine Learning', 'Artificial Intelligence', 'Data Analysis'],
      linkedSkillIds: ['sk-python', 'sk-ml', 'sk-ai', 'sk-data-analysis'],
      implementedFeatures: [
        'Spatial re-handling penalty concept',
        'Interactive Yard Bay Simulator in Innovation Lab',
      ],
      plannedFeatures: [
        'Testing heuristics against broader multi-bay synthetic scenarios',
      ],
      screenshots: [
        {
          id: 'img-rasu-1',
          url: '/src/assets/images/project_rasu_logistics_1796499350537.jpg',
          caption: 'RASU — Conceptual illustration of container yard spatial optimization',
        },
      ],
      outcomesAndLessons:
        'Demonstrated how simple priority-depth rules can make spatial logistics trade-offs tangible through interactive visual simulation.',
    },
  ],
  library: [
    {
      id: 'lib-1',
      title: 'Accommodation vs. Property & Contract Data Modeling',
      type: 'Note',
      subject: 'Data Analysis',
      technology: 'SQL',
      course: 'Operational Data Architecture',
      status: 'Reference',
      date: 'Study Note',
      relatedProjectId: 'proj-albawani-property',
      summary:
        'Separating mutable accommodation occupancy records from formal building and lease contract tables using canonical unit IDs.',
      codeLanguage: 'sql',
      codeSnippet: `SELECT
  b.building_code,
  u.unit_number,
  c.contract_status,
  COUNT(o.resident_id) AS occupied_beds
FROM buildings b
JOIN units u ON u.building_id = b.id
LEFT JOIN contracts c ON c.unit_id = u.id AND c.contract_status = 'Active'
LEFT JOIN occupancy o ON o.unit_id = u.id AND o.is_current = TRUE
GROUP BY b.building_code, u.unit_number, c.contract_status;`,
      tags: ['sql', 'data-analysis', 'modeling'],
    },
    {
      id: 'lib-2',
      title: 'Python HTTP Web Requests Pattern',
      type: 'Course Summary',
      subject: 'Web Requests',
      technology: 'Python',
      course: 'CodeSignal — Basic Python and Web Requests',
      status: 'Completed',
      date: 'July 2026',
      summary:
        'Practicing status-code checking, query parameters, and structured response parsing from web endpoints using Python.',
      codeLanguage: 'python',
      codeSnippet: `import requests

response = requests.get("https://example.com/api/items", timeout=10)
response.raise_for_status()
data = response.json()`,
      tags: ['python', 'web-requests', 'web-scraping'],
    },
    {
      id: 'lib-3',
      title: 'Event-Driven Workflows & Digital Employee Routing',
      type: 'Personal Observation',
      subject: 'Artificial Intelligence',
      technology: 'Artificial Intelligence',
      course: 'BEYYIN Architecture Notes',
      status: 'In Progress',
      date: 'Concept Note',
      relatedProjectId: 'proj-beyyin',
      summary:
        'Designing trigger-rule-action pipelines so incoming operational requests create tracked tasks without single-owner bottlenecks.',
      codeLanguage: 'python',
      codeSnippet: `def route_operational_event(event: dict) -> dict:
    channel = event.get("channel")  # e.g. "whatsapp" or "email"
    intent = event.get("intent")
    assignee = MODULE_OWNERS.get(intent, "operations_queue")
    return {"source": channel, "assigned_to": assignee, "status": "Queued"}`,
      tags: ['beyyin', 'ai', 'saas'],
    },
    {
      id: 'lib-4',
      title: 'Container Re-Handling Heuristic (RASU Study Note)',
      type: 'Note',
      subject: 'Machine Learning',
      technology: 'Python',
      course: 'RASU Optimization Exploration',
      status: 'In Progress',
      date: 'Concept Note',
      relatedProjectId: 'proj-rasu',
      summary:
        'Modeling stack accessibility penalties when containers with earlier departure schedules are placed beneath later-departing containers.',
      tags: ['optimization', 'rasu', 'python'],
    },
  ],
  experiments: [
    {
      id: 'exp-reconcile',
      title: 'Property & Occupancy Data Reconciliation Sandbox',
      domain: 'Data Analysis & SQL',
      kind: 'reconciliation-sandbox',
      summary:
        'Test automated cross-checking between unit capacities, occupancy counts, and contract statuses with adjustable tolerances.',
      hypothesis:
        'Automated tolerance and mismatch rules immediately surface occupancy or contract discrepancies across property portfolios.',
      pythonCode: `capacity_diff = df["occupied_beds"] - df["contracted_capacity"]
df["flag"] = (capacity_diff > 0) | (df["contract_status"] != "Active")`,
      technologies: ['Python', 'Data Analysis', 'SQL'],
      observations:
        'Adjust the variance tolerance slider to inspect how flagged records shift across sample building units.',
      dateLabel: 'Interactive Module',
      relatedProjectId: 'proj-albawani-property',
    },
    {
      id: 'exp-bi-viz',
      title: 'Operational Allocation Visual Studio',
      domain: 'Data-driven Applications',
      kind: 'bi-chart-studio',
      summary:
        'Switch between illustrative operational curves (Occupancy, Workforce Allocation, Yard Zone Load) and visual encodings.',
      hypothesis:
        'Matching visual encoding to the decision context helps teams spot capacity imbalances faster.',
      pythonCode: `chart_mode = "Bars" # Toggle between Bars and Profile
# Illustrative sample comparison against target baseline`,
      technologies: ['Data Analysis', 'Data-driven Applications'],
      observations:
        'Illustrative sample curves built to evaluate visual clarity and responsive SVG rendering.',
      dateLabel: 'Interactive Module',
      relatedProjectId: 'proj-albawani-property',
    },
    {
      id: 'exp-predictive',
      title: 'Classification Threshold Explorer',
      domain: 'Machine Learning & AI',
      kind: 'predictive-threshold',
      summary:
        'Explore how shifting a classification probability threshold alters precision, recall, and flagged review volume.',
      hypothesis:
        'Tuning decision thresholds allows intelligent workflows to balance automation against human review.',
      pythonCode: `y_pred = (probs >= threshold).astype(int)
precision = tp / max(tp + fp, 1)
recall = tp / max(tp + fn, 1)`,
      technologies: ['Machine Learning', 'Artificial Intelligence', 'Python'],
      observations:
        'Interactive educational simulation illustrating precision-recall trade-offs.',
      dateLabel: 'Interactive Module',
      relatedProjectId: 'proj-beyyin',
    },
    {
      id: 'exp-rasu-yard',
      title: 'RASU Container Yard Spatial Simulator',
      domain: 'Optimization Concept',
      kind: 'yard-optimizer',
      summary:
        'Click yard bays to cycle container priority tiers and observe estimated re-handling moves near the dispatch gate.',
      hypothesis:
        'Grouping urgent dispatch containers near exit corridors reduces re-handling penalties and equipment travel.',
      pythonCode: `def yard_score(bays):
    rehandles = sum(max(0, b.urgent_buried) for b in bays)
    return rehandles`,
      technologies: ['Python', 'Machine Learning', 'Data Analysis'],
      observations:
        'Conceptual spatial prototype supporting the RASU container yard optimization concept.',
      dateLabel: 'Interactive Module',
      relatedProjectId: 'proj-rasu',
    },
  ],
  achievements: [
    {
      id: 'cert-cehrm',
      title: 'Certificate of Excellence in Human Resource Management (CEHRM)',
      category: 'Certificate',
      issuerOrContext: 'SHRM / CEHRM',
      dateLabel: '20 August 2025',
      hoursOrGrade: '48 Learning Hours · OUTSTANDING Grade',
      description:
        'Awarded for successful completion of 48 learning hours across the Certificate of Excellence in Human Resource Management (CEHRM) program with an Outstanding grade.',
      attachmentName: 'SHRM_CEHRM_Certificate.jpeg',
      attachmentDataUrl: '/assets/certificates/shrm-cehrm.png',
      originalUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_10.10.43_PM_9a890fe4.jpeg',
      previewType: 'image',
      cropHint: 'clean',
    },
    {
      id: 'cert-sdaia-adv',
      title: 'Artificial Intelligence Concepts and Advanced Applications',
      category: 'Certificate',
      issuerOrContext: 'SDAIA · SAMAI Initiative',
      dateLabel: '27 September 2025',
      description:
        'Certificate of Achievement issued by the Saudi Data and AI Authority (SDAIA) under the Initiative for Million Saudi Into AI (SAMAI).',
      attachmentName: 'SDAIA_AI_Concepts_Advanced.jpeg',
      attachmentDataUrl: '/assets/certificates/sdaia-advanced.png',
      originalUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_10.10.43_PM__3__bca786ca.jpeg',
      previewType: 'image',
      cropHint: 'clean',
    },
    {
      id: 'cert-sdaia-fund',
      title: 'Fundamentals of Artificial Intelligence',
      category: 'Certificate',
      issuerOrContext: 'SDAIA · SAMAI Initiative',
      dateLabel: '27 September 2025',
      description:
        'Certificate of Achievement issued by the Saudi Data and AI Authority (SDAIA) covering core principles and fundamentals of Artificial Intelligence.',
      attachmentName: 'SDAIA_AI_Fundamentals.jpeg',
      attachmentDataUrl: '/assets/certificates/sdaia-fundamentals.png',
      originalUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_10.10.43_PM__1__60175757.jpeg',
      previewType: 'image',
      cropHint: 'clean',
    },
    {
      id: 'cert-codesignal-python',
      title: 'Basic Python and Web Requests',
      category: 'Certificate',
      issuerOrContext: 'CodeSignal',
      dateLabel: '20 July 2026',
      hoursOrGrade: 'Learning Path: Mastering Web Scraping with Python & Beautiful Soup',
      description:
        'Verified course certificate completing Basic Python and Web Requests under CodeSignal’s Server-Side Programming & Web Scraping learning path.',
      credentialUrl: 'https://codesignal.com/learn/certificates/cmr7m2h9k00fal20483cjr3x0/courses/227',
      attachmentName: 'CodeSignal_Basic_Python_Web_Requests.pdf',
      attachmentDataUrl: '/assets/aistudio/certificate_c76d1ba1.pdf',
      originalUrl: '/assets/aistudio/certificate_c76d1ba1.pdf',
      previewType: 'pdf',
      cropHint: 'clean',
    },
    {
      id: 'cert-bootcamp-npa',
      title: 'Sustainability Innovation Bootcamp — Certificate of Participation',
      category: 'Learning Achievement',
      issuerOrContext: 'National Power Academy (NPA) · NITI · SCE · Monsha’at',
      dateLabel: '20 – 23 July 2026',
      hoursOrGrade: 'Team 4 · Smart Pump Predictive Maintenance System (SPPM)',
      description:
        'Certificate of Participation awarded at the Sustainability Innovation Bootcamp hosted at National Power Academy, collaborating with Team 4 on the SPPM concept.',
      attachmentName: 'Sustainability_Innovation_Bootcamp_Certificate.png',
      attachmentDataUrl: '/assets/certificates/bootcamp-certificate.png',
      originalUrl: '/assets/aistudio/image_2add3a60.png',
      previewType: 'image',
      cropHint: 'clean',
    },
  ],
};
