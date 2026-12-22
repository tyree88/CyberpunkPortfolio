import type { PortfolioData } from '$lib/types/portfolio'; // Import the type

// Portfolio data store - Replace with your own information

export const portfolioData: PortfolioData = { // Apply the type
  about: {
    name: "TYREE PEARSON",
    title: "Full-stack developer & solutions engineer",
    specialty: "Technical Consulting • Solutions Engineering • Full Stack Dev",
    location: "Night City",
    status: "AVAILABLE FOR HIRE",
    bio: "Software developer specializing in web frameworks like Svelte, React, and Three.js. I use modern AI-powered code editors for efficient development and collaboration. Also experienced with low-code platforms for rapid prototyping. My focus is creating immersive digital experiences with cutting-edge technologies, combining different tools to build unique and engaging user interfaces."
  },
  
  projects: [
    {
      "title": "PENHOLE",
      status: "Completed",
      "description": "Voters need a way to check how their representatives vote. I founded Penhole and led engineering for a web and mobile platform that pairs voting records with direct outreach.",
      "technologies": ["React Native", "Firebase", "MongoDB", "Python", "Data Analytics"],
      "link": "https://penhole.com/",
      "preview": {
        "type": "image",
        "src": "/images/portfolio/Penhole.webp"
      }
    },
    {
      "title": "NOTION CONSULTING",
      status: "Completed",
      "description": "To show clients how I organize work in Notion, I built a consulting site that brings my templates, projects and ideas together in one place.",
      "technologies": ["Notion", "MCP", "n8n", "Databases",],
      "preview": {
        "type": "image",
        "src": "/images/portfolio/Notion.webp"
      },
    },
    {
      "title": "Thrive360",
      status: "Completed",
      "description": "Thrive360 needed a modern site for its mental wellness app. I rebuilt the marketing site in Next.js and used pinned GSAP animations to introduce features as visitors scroll.",
      "technologies": ["v0", "Next.js", "GSAP", "Vercel",],
      "link": "https://v0-thrive360.vercel.app/",
      "preview": {
        "type": "image",
        "src": "/images/portfolio/Thrive360.webp"
      },
    },
    {
      "title": "DATA & AUTOMATION HUB",
      status: "In progress",
      "description": "I’m building Python pipelines and interactive dashboards to demonstrate predictive models and track how automated data processing performs.",
      "technologies": ["Python", "Pandas", "Scikit-learn", "Streamlit", "Prefect", "Matplotlib", "AWS", "Azure", "GCP", "Docker"],
      "preview": {
        "type": "image",
        "src": "/images/portfolio/Streamlit.webp"
      },
    },
    {
      "title": "POLIGRAPH",
      status: "In progress",
      "description": "I’m developing an open platform where voters can explore legislation, check voting records and connect directly with representatives.",
      "technologies": ["React", "AT Protocol", "Neo4j", "Python", "LangChain", "Hugging Face Transformers"],
      "preview": { // Update to use the SVG icon
        "type": "svg",
        "src": "/images/portfolio/poligraph-icon.svg"
      }
    },
    {
      "title": "RESELLR",
      status: "In progress",
      "description": "I’m building a single workspace for sellers to manage pricing, inventory and sales across marketplaces, with tools to synchronize listings.",
      "technologies": ["Lovable", "Bolt.new", "Webflow", "Framer", "21st.dev"],
      "preview": { // Add preview for RESELLR
        "type": "svg",
        "src": "/images/portfolio/resellr-icon.svg"
      }
    }
  ],
  
  experience: [
    {
      "title": "CHIEF TECHNOLOGY OFFICER",
      "company": "Penhole",
      "duration": "JUNE 2019 - PRESENT",
      "description": "Founded and lead technology strategy for a social benefit platform connecting users to political representatives. Built and scaled engineering teams while securing acceptance into Capital Factory accelerator program.",
      "skills": ["React Native", "Firebase", "MongoDB", "Product Strategy", "Team Leadership"]
    },
    {
      "title": "SOLUTIONS ENGINEER/ SOLUTIONS ARCHITECT",
      "company": "Prefect",
      "duration": "JUNE 2024 - PRESENT",
      "description": "Lead technical pre-sales activities, delivering demonstrations of data workflow automation solutions using custom Python applications. Create and maintain cloud architecture diagrams spanning Kubernetes and Serverless environments for Fortune 500 clients.",
      "skills": ["Python", "Streamlit", "Kubernetes", "Cloud Architecture", "Data Engineering"]
    },
    {
      "title": "SOLUTIONS ARCHITECT / PROFESSIONAL SERVICES",
      "company": "Akeyless",
      "duration": "APRIL 2023 - JUNE 2024",
      "description": "Led enterprise security implementations and technical enablement programs. Deployed DevSecOps solutions in Azure Kubernetes environments and managed cross-team discovery processes. Reduced demo environment costs by 50% through automation.",
      "skills": ["DevSecOps", "Kubernetes", "Terraform", "Azure", "Security Architecture"]
    },
    {
      "title": "SOLUTIONS ENGINEER",
      "company": "HashiCorp",
      "duration": "JULY 2021 - APRIL 2023",
      "description": "Conducted technical discovery and delivered POCs for enterprise clients exploring Terraform Cloud and Vault. Delivered workshops to Fortune 500 companies and prestigious institutions while exceeding sales quotas through effective technical pre-sales.",
      "skills": ["Terraform", "Vault", "GitOps", "Infrastructure as Code", "Cloud Architecture"]
    },
    {
      "title": "ENTERPRISE CLOUD ARCHITECT",
      "company": "Oracle",
      "duration": "JULY 2019 - JULY 2021",
      "description": "Provided technical expertise throughout the sales cycle for Oracle Cloud Infrastructure. Developed Python scripts for enterprise clients that reduced environment management time from one week to two hours.",
      "skills": ["Python", "Oracle Cloud", "API Integration", "Cloud Migration", "Enterprise Architecture"]
    },

  ],
  
  skills: {
    "FRONTEND TECH": [
      { name: "Svelte/SvelteKit", level: 95 },
      { name: "JavaScript/TypeScript", level: 90 },
      { name: "GSAP Animations", level: 92 },
      { name: "Three.js/WebGL", level: 85 },
      { name: "Next.js", level: 80 },
      { name: "React", level: 60 },
      { name: "CSS/SASS", level: 50 },
      { name: "Lovable", level: 80 },
      { name: "Bolt.new", level: 75 },
      { name: "Webflow", level: 82 },
      { name: "Framer", level: 85 },
    ],
    "LLM TOOLS": [
      { name: "Cursor", level: 78 },
      { name: "Replit", level: 75 },
      { name: "Windsurf", level: 70 },
      { name: "ChatGPT", level: 65 },
      { name: "Claude", level: 60 },
      { name: "DeepSeek", level: 50 },
    ],

    "AGENTIC TECH": [
      { name: "Hugging Face", level: 50 },
      { name: "LangChain", level: 50 },
      { name: "CrewAI", level: 50 },
      { name: "n8n Automation", level: 83 },

    ],
    "AI TOOL AUGMENTATIONS": [
      { name: "UI/UX Design", level: 88 },
      { name: "MCP Servers", level: 88 },
      { name: "Notion AI", level: 90 },
      { name: "Obsidian", level: 90 },
      { name: "Midjourney", level: 55 },
      { name: "Runway AI", level: 50 },
      { name: "Google AI Studio", level: 50 },
      { name: "Hugging Face", level: 50 },
      { name: "NotebookLM", level: 50 },
      { name: "Performance Optimization", level: 87 },
      { name: "Security Implementation", level: 80 }
    ]
  },
  
  contact: {
    email: "tyreepearson88@gmail.com",
    github: "https://github.com/tyree88"
  }
};
