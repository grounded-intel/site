import type { Locale } from "../i18n/locale.ts";

export interface Position {
  role: string;
  period: string;
  points: string[];
}

export interface Station {
  organisation: string;
  url?: string;
  location: string;
  period: string;
  context: string;
  positions: Position[];
  stack?: string[];
}

/** A qualification shown as a large value with a short explanation. */
export interface Fact {
  value: string;
  label: string;
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  note: string;
}

export interface Project {
  name: string;
  url: string;
  text: string;
  stack: string[];
}

export interface Profile {
  role: string;
  intro: string[];
  facts: Fact[];
  career: Station[];
  projects: Project[];
  education: EducationItem[];
  languages: string;
}

export interface Company {
  name: string;
  /** White logo below public/, 64 px high; undefined shows the name as text. */
  logo?: string;
  /** Logo width at 64 px height, so the band does not jump while images load. */
  width?: number;
}

export const founder = {
  name: "Christoph Spörk",
  fullName: "Christoph Wolfgang Spörk, BSc MSc",
  portrait: "images/founder.webp",
};

/** Companies and institutions I worked for. Shown in the logo band. */
export const companies: Company[] = [
  { name: "Datenkraftwerk", logo: "logos/datenkraftwerk.webp", width: 687 },
  { name: "chatlyn", logo: "logos/chatlyn.webp", width: 276 },
  { name: "Tipico", logo: "logos/tipico.webp", width: 200 },
  { name: "5G Systems", logo: "logos/5g-systems.webp", width: 290 },
  { name: "Prewave", logo: "logos/prewave.webp", width: 343 },
  { name: "TU Wien", logo: "logos/tu-wien.webp", width: 64 },
  { name: "cogvis", logo: "logos/cogvis.webp", width: 174 },
  { name: "Kapsch", logo: "logos/kapsch.webp", width: 294 },
  { name: "OeAD", logo: "logos/oead.webp", width: 256 },
  { name: "forlan", logo: "logos/forlan.webp", width: 200 },
  { name: "Movatum" },
];

const foosball = "https://github.com/DarwinsBuddy/foosball-ai";

const en: Profile = {
  role: "Founder & Principal Consultant",
  intro: [
    "For more than 20 years I have built software and led the teams that build it: in applied research at TU Wien, in early-stage startups, in scale-ups and as a consultant for clients across Europe and the United States.",
    "My work is innovative problem solving under real constraints: real-time computer vision on small hardware, AI agents with guardrails, high-availability platforms in regulated markets. I lead with trust, direct communication and a positive error culture.",
    "With Grounded Intelligence I bring this experience to companies that want technology decisions with a solid base: grounded in facts, in operations and in people.",
  ],
  facts: [
    {
      value: "MSc",
      label: "Computer Science · Computational Intelligence, TU Wien. BSc in Software & Information Engineering.",
    },
    { value: "20+", label: "years in software engineering, architecture and team leadership" },
    { value: "EU & US", label: "international teams, clients and regulated markets" },
    {
      value: "Engineer & leader",
      label: "deep knowledge of computer science and IT operations, and years of leading and growing teams",
    },
  ],
  career: [
    {
      organisation: "Datenkraftwerk",
      url: "https://datenkraftwerk.at/",
      location: "Vienna",
      period: "2026 – today",
      context: "Consultancy for intelligent automation with data and AI.",
      positions: [
        {
          role: "Senior Technical Lead",
          period: "09/2026 – today",
          points: [
            "Built an AI agent for Datenkraftwerk's client, the European Handball Federation (EHF), that answers questions on historical and live records of the EHF EUROs (gamebrain.eurohandball.com).",
            "Python and LangChain on Azure AI Foundry, OpenAI models for embeddings and reasoning, guardrails and monitoring with Langfuse.",
            "Managed several Azure tenants and environments; secured the infrastructure with a VPN-based network design.",
            "Mentored the team, introduced a steering framework for AI-assisted development, and set up the SDLC and release flow.",
          ],
        },
      ],
      stack: ["Python", "LangChain", "Azure AI Foundry", "OpenAI", "Langfuse", "Azure"],
    },
    {
      organisation: "chatlyn GmbH",
      url: "https://chatlyn.com/",
      location: "Vienna",
      period: "2026",
      context: "AI-first scale-up that brings LLMs to the hospitality sector.",
      positions: [
        {
          role: "Engineering Lead · Software Architect · Platform Engineer",
          period: "03/2026 – 08/2026",
          points: [
            "Led a team of 7 engineers to build a scalable and reliable service architecture.",
            "Drove architecture initiatives so that the AI-first mindset did not put availability at risk.",
            "Trained the company on AI tools and the limits of LLMs; set up spec-driven development.",
            "Built a data warehouse for product analytics on ClickHouse and Apache Superset, and monitoring on the Grafana stack.",
          ],
        },
      ],
      stack: ["TypeScript", "NestJS", "Kubernetes", "AWS", "ClickHouse", "PostgreSQL", "Grafana"],
    },
    {
      organisation: "5G Systems / Tipico North America",
      url: "https://tipico.com/",
      location: "Vienna · Denver",
      period: "2021 – 2026",
      context:
        "Startup that built an open-source microservice platform for real-time, real-money gaming. Acquired by the Tipico Group and released in four US states.",
      positions: [
        {
          role: "Technical Consultant · Software Architect",
          period: "01/2025 – 01/2026",
          points: [
            "Managed the transitional service agreement after the acquisition by LeoVegas/BetMGM and trained several engineering squads.",
            "As architecture board member, introduced CloudEvents for the event-driven services of Tipico Games and Tipico Million.",
            "Connected Prometheus alerting with PagerDuty and introduced OpenTelemetry tracing for faster incident response.",
            "Advised the management team on AI-assisted development and its risks.",
          ],
        },
        {
          role: "Technical Lead · Solution Architect · Product Owner",
          period: "06/2022 – 01/2025",
          points: [
            "Led two senior engineers and two product managers to build a real-time bonus and promotion engine for a highly regulated US market.",
            "Operated several microservices with zero-downtime releases, together with compliance, marketing and product teams.",
            "Led blameless post-mortems: never fail the same way twice.",
          ],
        },
        {
          role: "Senior Software Engineer",
          period: "01/2021 – 06/2022",
          points: [
            "Architected an open-source stack on Consul, Nomad and Vault as a low-cost alternative to Kubernetes.",
            "Built a responsible-gaming exclusion service that made rollouts to new US states faster.",
            "Contributed to the Vert.x open-source framework.",
          ],
        },
      ],
      stack: ["Java", "Vert.x", "NATS", "Kafka", "MongoDB", "Nomad", "Consul", "Vault", "AWS"],
    },
    {
      organisation: "Prewave GmbH",
      url: "https://prewave.com/",
      location: "Vienna",
      period: "2018 – 2020",
      context: "AI-driven supply-chain risk monitoring. Joined at pre-seed stage as 5th employee.",
      positions: [
        {
          role: "Technical Lead · Software Architect",
          period: "01/2019 – 12/2020",
          points: [
            "Led a team of two engineers to build the customer-facing web application.",
            "Set up CI/CD and full-stack releases on Google Kubernetes Engine with the data science team.",
          ],
        },
        {
          role: "Data Scientist · Data Engineer",
          period: "05/2018 – 12/2018",
          points: ["Architected the data acquisition pipeline from social media sources to train the AI platform."],
        },
      ],
      stack: ["Python", "Scala", "Apache Spark", "Angular", "PostgreSQL", "GCP", "Kubernetes"],
    },
    {
      organisation: "Computer Vision Lab, TU Wien · cogvis",
      url: "https://cvl.tuwien.ac.at/",
      location: "Vienna",
      period: "2015 – 2018",
      context: "Applied research and products in computer vision for ambient assisted living.",
      positions: [
        {
          role: "Researcher · Full-stack Engineer · Product Owner",
          period: "10/2015 – 04/2018",
          points: [
            "Delivered the 3D-sensor fall-detection system fearless, from research to customer product.",
            "Research on emotion recognition, mobility analysis and gesture recognition.",
          ],
        },
      ],
      stack: ["Python", "C/C++", "OpenCV", "OpenNI", "scikit-learn", "Raspberry Pi"],
    },
    {
      organisation: "Own business · IT consulting",
      location: "Vienna",
      period: "2015 – 2016",
      context: "My first business: software projects for clients in industry, research funding and finance.",
      positions: [
        {
          role: "IT Consultant · Software Engineer",
          period: "2015 – 2016",
          points: [
            "Kapsch: feasibility study for real-time person tracking on a single-board computer.",
            "OeAD: dynamic website (One Stop Shop) that presents European projects.",
            "Movatum: web platform for real-time statistical analysis of stocks.",
            "forlan: IP-video decoder, smart-lighting mesh network, video surveillance and IoT computer-vision products.",
          ],
        },
      ],
      stack: ["C/C++", "GStreamer", "Python", "NumPy", "TypeScript", "D3.js"],
    },
    {
      organisation: "forlan GmbH",
      url: "https://forlan.at/",
      location: "Vienna",
      period: "2013 – 2015",
      context: "Video surveillance and IoT products with computer vision.",
      positions: [
        {
          role: "Software Engineer · Product Owner",
          period: "2013 – 2015",
          points: [
            "Video surveillance with licence plate recognition for Erste Campus and Vienna Airport.",
            "Delivered IoT products that use computer vision.",
          ],
        },
      ],
      stack: ["C/C++", "Python", "OpenCV", "GStreamer", "Icinga"],
    },
  ],
  projects: [
    {
      name: "foosball-ai",
      url: foosball,
      text: "Counts goals on a foosball table from a 90 fps camera feed, live or from recordings. It finds the moving table with ArUco markers, tracks a small, fast and often hidden ball and decides when a goal is really a goal, with no trained model, on a notebook with an integrated GPU.",
      stack: ["Python", "OpenCV", "ArUco", "NumPy", "VidGear", "multiprocessing"],
    },
    {
      name: "kiosky",
      url: "https://github.com/DarwinsBuddy/kiosky",
      text: "Kiosk set-up that shows dashboards on a wall of screens, for immediate visibility of a tech stack.",
      stack: ["Bash", "i3"],
    },
    {
      name: "WienerNetzeSmartmeter",
      url: "https://github.com/DarwinsBuddy/WienerNetzeSmartmeter",
      text: "Home Assistant integration for the smart meters of Wiener Netze.",
      stack: ["Python", "Home Assistant"],
    },
  ],
  education: [
    {
      degree: "MSc Computer Science · Computational Intelligence",
      school: "TU Wien",
      period: "2011 – 2015",
      note: "Focus: artificial intelligence, machine learning, mathematical logic, proof theory, complexity theory and computability. Thesis: Algorithms for Quantified Cut-Introduction. Best Poster Award 2015.",
    },
    {
      degree: "BSc Software & Information Engineering",
      school: "TU Wien",
      period: "2007 – 2011",
      note: "Thesis: Heuristic optimisation of the DC-Steiner-Tree problem. Academic tutor for functional programming and algorithms.",
    },
    {
      degree: "Diploma, IT & Business Administration",
      school: "HTBLVA Spengergasse",
      period: "2002 – 2007",
      note: "Specialisation in network engineering (Cisco CCNA), AI and microcontrollers.",
    },
  ],
  languages: "German (native) · English (C2)",
};

const de: Profile = {
  role: "Gründer & Principal Consultant",
  intro: [
    "Seit mehr als 20 Jahren entwickle ich Software und führe die Teams, die sie bauen: in der angewandten Forschung an der TU Wien, in Startups in der Frühphase, in Scale-ups und als Berater für Kunden in Europa und den USA.",
    "Meine Arbeit ist innovative Problemlösung unter realen Bedingungen: Computer Vision in Echtzeit auf kleiner Hardware, KI-Agenten mit Guardrails, hochverfügbare Plattformen in regulierten Märkten. Ich führe mit Vertrauen, direkter Kommunikation und einer positiven Fehlerkultur.",
    "Mit Grounded Intelligence bringe ich diese Erfahrung zu Unternehmen, die Technologie-Entscheidungen auf einer soliden Basis treffen wollen: fundiert in Fakten, im Betrieb und bei den Menschen.",
  ],
  facts: [
    {
      value: "MSc",
      label: "Informatik · Computational Intelligence, TU Wien. BSc in Software & Information Engineering.",
    },
    { value: "20+", label: "Jahre in Softwareentwicklung, Architektur und Teamführung" },
    { value: "EU & USA", label: "internationale Teams, Kunden und regulierte Märkte" },
    {
      value: "Technik & Führung",
      label: "fundiertes Wissen in Informatik und IT-Betrieb, und jahrelange Erfahrung in der Führung von Teams",
    },
  ],
  career: [
    {
      organisation: "Datenkraftwerk",
      url: "https://datenkraftwerk.at/",
      location: "Wien",
      period: "2026 – heute",
      context: "Beratung für intelligente Automatisierung mit Daten und KI.",
      positions: [
        {
          role: "Senior Technical Lead",
          period: "seit 09/2026",
          points: [
            "Entwicklung eines KI-Agenten für den Datenkraftwerk-Kunden European Handball Federation (EHF), der Fragen zu historischen und Live-Daten der EHF EUROs beantwortet (gamebrain.eurohandball.com).",
            "Python und LangChain auf Azure AI Foundry, OpenAI-Modelle für Embeddings und Reasoning, Guardrails und Monitoring mit Langfuse.",
            "Verwaltung mehrerer Azure-Tenants und -Umgebungen; Absicherung der Infrastruktur mit einem VPN-basierten Netzwerkdesign.",
            "Mentoring des Teams, Einführung eines Steuerungs-Frameworks für KI-gestützte Entwicklung sowie Aufbau von SDLC und Release-Flow.",
          ],
        },
      ],
      stack: ["Python", "LangChain", "Azure AI Foundry", "OpenAI", "Langfuse", "Azure"],
    },
    {
      organisation: "chatlyn GmbH",
      url: "https://chatlyn.com/",
      location: "Wien",
      period: "2026",
      context: "AI-first-Scale-up, das LLMs in die Hotellerie bringt.",
      positions: [
        {
          role: "Engineering Lead · Software Architect · Platform Engineer",
          period: "03/2026 – 08/2026",
          points: [
            "Leitung eines Teams von 7 Engineers beim Aufbau einer skalierbaren und zuverlässigen Service-Architektur.",
            "Architektur-Initiativen, damit der AI-first-Ansatz die Verfügbarkeit nicht gefährdet.",
            "Schulung des Unternehmens zu KI-Werkzeugen und den Grenzen von LLMs; Einführung von Spec-Driven Development.",
            "Aufbau eines Data Warehouse für Produktanalytik mit ClickHouse und Apache Superset sowie Monitoring mit dem Grafana-Stack.",
          ],
        },
      ],
      stack: ["TypeScript", "NestJS", "Kubernetes", "AWS", "ClickHouse", "PostgreSQL", "Grafana"],
    },
    {
      organisation: "5G Systems / Tipico North America",
      url: "https://tipico.com/",
      location: "Wien · Denver",
      period: "2021 – 2026",
      context:
        "Startup, das eine Open-Source-Microservice-Plattform für Echtzeit-Echtgeld-Gaming entwickelte. Von der Tipico Group übernommen und in vier US-Bundesstaaten ausgerollt.",
      positions: [
        {
          role: "Technical Consultant · Software Architect",
          period: "01/2025 – 01/2026",
          points: [
            "Verantwortung für das Transitional Service Agreement nach der Übernahme durch LeoVegas/BetMGM und Schulung mehrerer Engineering-Squads.",
            "Als Mitglied des Architecture Boards Einführung von CloudEvents für die ereignisgesteuerten Services von Tipico Games und Tipico Million.",
            "Anbindung des Prometheus-Alertings an PagerDuty und Einführung von OpenTelemetry-Tracing für schnellere Reaktion auf Incidents.",
            "Beratung des Managements zu KI-gestützter Entwicklung und ihren Risiken.",
          ],
        },
        {
          role: "Technical Lead · Solution Architect · Product Owner",
          period: "06/2022 – 01/2025",
          points: [
            "Leitung von zwei Senior Engineers und zwei Product Managern beim Aufbau einer Echtzeit-Bonus- und Promotion-Engine für einen stark regulierten US-Markt.",
            "Betrieb mehrerer Microservices mit Releases ohne Ausfallzeit, gemeinsam mit Compliance-, Marketing- und Produktteams.",
            "Moderation von Post-Mortems ohne Schuldzuweisung: nie zweimal auf dieselbe Art scheitern.",
          ],
        },
        {
          role: "Senior Software Engineer",
          period: "01/2021 – 06/2022",
          points: [
            "Architektur eines Open-Source-Stacks auf Consul, Nomad und Vault als kostengünstige Alternative zu Kubernetes.",
            "Entwicklung eines Responsible-Gaming-Sperrdienstes, der Rollouts in neue US-Bundesstaaten beschleunigte.",
            "Beiträge zum Open-Source-Framework Vert.x.",
          ],
        },
      ],
      stack: ["Java", "Vert.x", "NATS", "Kafka", "MongoDB", "Nomad", "Consul", "Vault", "AWS"],
    },
    {
      organisation: "Prewave GmbH",
      url: "https://prewave.com/",
      location: "Wien",
      period: "2018 – 2020",
      context:
        "KI-gestütztes Risikomonitoring für Lieferketten. Eingestiegen in der Pre-Seed-Phase als 5. Mitarbeiter.",
      positions: [
        {
          role: "Technical Lead · Software Architect",
          period: "01/2019 – 12/2020",
          points: [
            "Leitung eines Teams von zwei Engineers für die kundenseitige Webanwendung.",
            "Aufbau von CI/CD und Full-Stack-Releases auf Google Kubernetes Engine gemeinsam mit dem Data-Science-Team.",
          ],
        },
        {
          role: "Data Scientist · Data Engineer",
          period: "05/2018 – 12/2018",
          points: [
            "Architektur der Datenerfassungs-Pipeline aus Social-Media-Quellen für das Training der KI-Plattform.",
          ],
        },
      ],
      stack: ["Python", "Scala", "Apache Spark", "Angular", "PostgreSQL", "GCP", "Kubernetes"],
    },
    {
      organisation: "Computer Vision Lab, TU Wien · cogvis",
      url: "https://cvl.tuwien.ac.at/",
      location: "Wien",
      period: "2015 – 2018",
      context: "Angewandte Forschung und Produkte im Bereich Computer Vision für Ambient Assisted Living.",
      positions: [
        {
          role: "Researcher · Full-Stack Engineer · Product Owner",
          period: "10/2015 – 04/2018",
          points: [
            "Umsetzung des 3D-Sensor-Sturzerkennungssystems fearless, von der Forschung bis zum Kundenprodukt.",
            "Forschung zu Emotionserkennung, Mobilitätsanalyse und Gestenerkennung.",
          ],
        },
      ],
      stack: ["Python", "C/C++", "OpenCV", "OpenNI", "scikit-learn", "Raspberry Pi"],
    },
    {
      organisation: "Eigenes Unternehmen · IT-Beratung",
      location: "Wien",
      period: "2015 – 2016",
      context:
        "Mein erstes Unternehmen: Softwareprojekte für Kunden aus Industrie, Forschungsförderung und Finanzwesen.",
      positions: [
        {
          role: "IT-Berater · Software Engineer",
          period: "2015 – 2016",
          points: [
            "Kapsch: Machbarkeitsstudie zu Echtzeit-Personentracking auf einem Einplatinencomputer.",
            "OeAD: dynamische Website (One Stop Shop), die europäische Projekte präsentiert.",
            "Movatum: Webplattform für statistische Echtzeit-Analysen von Aktien.",
            "forlan: IP-Video-Decoder, Smart-Lighting-Mesh-Netzwerk, Videoüberwachung und IoT-Produkte mit Computer Vision.",
          ],
        },
      ],
      stack: ["C/C++", "GStreamer", "Python", "NumPy", "TypeScript", "D3.js"],
    },
    {
      organisation: "forlan GmbH",
      url: "https://forlan.at/",
      location: "Wien",
      period: "2013 – 2015",
      context: "Videoüberwachung und IoT-Produkte mit Computer Vision.",
      positions: [
        {
          role: "Software Engineer · Product Owner",
          period: "2013 – 2015",
          points: [
            "Videoüberwachung mit Kennzeichenerkennung für den Erste Campus und den Flughafen Wien.",
            "Umsetzung von IoT-Produkten mit Computer Vision.",
          ],
        },
      ],
      stack: ["C/C++", "Python", "OpenCV", "GStreamer", "Icinga"],
    },
  ],
  projects: [
    {
      name: "foosball-ai",
      url: foosball,
      text: "Zählt Tore an einem Wuzzler aus einem 90-fps-Kamerabild, live oder aus Aufzeichnungen. Es findet den beweglichen Tisch mit ArUco-Markern, verfolgt einen kleinen, schnellen und oft verdeckten Ball und entscheidet, wann ein Tor wirklich ein Tor ist, ohne trainiertes Modell, auf einem Notebook mit integrierter GPU.",
      stack: ["Python", "OpenCV", "ArUco", "NumPy", "VidGear", "multiprocessing"],
    },
    {
      name: "kiosky",
      url: "https://github.com/DarwinsBuddy/kiosky",
      text: "Kiosk-Setup, das Dashboards auf einer Wand aus Bildschirmen zeigt, für sofortigen Überblick über einen Tech-Stack.",
      stack: ["Bash", "i3"],
    },
    {
      name: "WienerNetzeSmartmeter",
      url: "https://github.com/DarwinsBuddy/WienerNetzeSmartmeter",
      text: "Home-Assistant-Integration für die Smart Meter der Wiener Netze.",
      stack: ["Python", "Home Assistant"],
    },
  ],
  education: [
    {
      degree: "MSc Informatik · Computational Intelligence",
      school: "TU Wien",
      period: "2011 – 2015",
      note: "Schwerpunkte: künstliche Intelligenz, Machine Learning, mathematische Logik, Beweistheorie, Komplexitätstheorie und Berechenbarkeit. Masterarbeit: Algorithms for Quantified Cut-Introduction. Best Poster Award 2015.",
    },
    {
      degree: "BSc Software & Information Engineering",
      school: "TU Wien",
      period: "2007 – 2011",
      note: "Bachelorarbeit: Heuristische Optimierung des DC-Steiner-Tree-Problems. Tutor für funktionale Programmierung und Algorithmen.",
    },
    {
      degree: "Reife- und Diplomprüfung, EDV & Betriebswirtschaft",
      school: "HTBLVA Spengergasse",
      period: "2002 – 2007",
      note: "Schwerpunkt Netzwerktechnik (Cisco CCNA), KI und Mikrocontroller.",
    },
  ],
  languages: "Deutsch (Muttersprache) · Englisch (C2)",
};

const byLocale: Record<Locale, Profile> = { en, de };

export function getProfile(locale: Locale = "en"): Profile {
  return byLocale[locale];
}
