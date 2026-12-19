import type { Locale } from "../i18n/locale.ts";

export interface Service {
  /** Anchor id on the home page (#service-<slug>) and topic value in the contact form. */
  slug: string;
  /** Short label for the footer. */
  label: string;
  title: string;
  /** One or two sentences. */
  summary: string;
  /** What we cover: disciplines and practices, never product names. */
  topics: string[];
  /** Technologies we use and know well: only product, tool and language names. */
  technologies: string[];
}

type Text = Omit<Service, "slug" | "technologies">;

/** Technology names are the same in every language. */
const technologies: Record<string, string[]> = {
  "technology-consulting": ["Kiro", "Terraform", "GitHub Actions", "Forgejo", "Grafana"],
  "systems-design": [
    "Java",
    "Vert.x",
    "Spring",
    "TypeScript",
    "NestJS",
    "React",
    "Angular",
    "Lit",
    "Python",
    "FastAPI",
    "Scala",
    "NATS",
    "Kafka",
    "MQTT",
    "AWS SNS/SQS",
    "BullMQ",
    "Redis",
    "MongoDB",
    "PostgreSQL",
    "ClickHouse",
    "gRPC",
    "CloudEvents",
    "OpenTelemetry",
    "Prometheus",
    "Grafana",
    "Loki",
    "Tempo",
    "Alloy",
  ],
  "people-management": [],
  "artificial-intelligence": [
    "Python",
    "FastAPI",
    "LangChain",
    "LangGraph",
    "Model Context Protocol",
    "OpenAI",
    "Anthropic Claude",
    "Azure OpenAI",
    "Azure AI Foundry",
    "Amazon Bedrock",
    "Langfuse",
    "Ragas",
    "promptfoo",
    "pgvector",
    "Qdrant",
    "vLLM",
    "Ollama",
  ],
  "machine-learning": [
    "Python",
    "Scala",
    "PyTorch",
    "scikit-learn",
    "NumPy",
    "pandas",
    "Polars",
    "Jupyter",
    "MLflow",
    "Apache Spark",
    "Kafka",
    "ClickHouse",
    "PostgreSQL",
    "Apache Superset",
    "LangChain",
    "Langfuse",
  ],
  "computer-vision": [
    "Python",
    "C/C++",
    "OpenCV",
    "NumPy",
    "PyTorch",
    "scikit-learn",
    "YOLO (Ultralytics)",
    "Meta SAM 3",
    "ArUco",
    "VidGear",
    "GStreamer",
    "OpenBR",
    "Raspberry Pi",
    "ODROID",
  ],
  cloud: [
    "AWS EC2",
    "Azure Compute",
    "Google Cloud",
    "GKE",
    "Hetzner",
    "Scaleway",
    "Microsoft Entra ID",
    "Terraform",
    "Kubernetes",
    "Argo CD",
    "Docker",
    "Podman",
    "HashiCorp Nomad",
    "HashiCorp Consul",
    "HashiCorp Vault",
    "Flatcar Linux",
    "Fedora CoreOS",
    "GitHub Actions",
    "Drone CI",
    "Gitea",
    "Forgejo",
    "Tailscale",
    "ZeroTier",
    "PagerDuty",
    "Pushover",
  ],
};

const en: Record<string, Text> = {
  "technology-consulting": {
    label: "Consulting",
    title: "Technology consulting",
    summary:
      "Independent advice on technology strategy, platform decisions and engineering risk. A clear recommendation, with risks and costs stated openly.",
    topics: [
      "Technical due diligence and architecture reviews",
      "Technology and vendor selection",
      "Total cost of ownership and cloud cost management (FinOps)",
      "SDLC, DevOps and release processes",
      "Infrastructure as Code",
      "Spec-driven and AI-assisted development",
      "Architecture decision records",
      "Delivery metrics (DORA)",
      "EU AI Act readiness",
      "GDPR and privacy by design",
      "Information management",
    ],
  },
  "systems-design": {
    label: "Systems design",
    title: "Systems design & architecture",
    summary:
      "High-availability, event-driven systems for real load and strict regulation, built on open standards to prevent vendor lock-in.",
    topics: [
      "Target architectures",
      "Event-driven microservices and messaging",
      "Domain-driven design",
      "API design",
      "Web applications and frontends",
      "Observability and monitoring",
      "Zero-downtime releases and rollback strategies",
      "High availability and scalability",
    ],
  },
  "people-management": {
    label: "Leadership",
    title: "Engineering leadership & people management",
    summary:
      "Interim leadership, mentoring and coaching for teams that must deliver and grow at the same time. Built on trust, direct communication and a positive error culture.",
    topics: [
      "Interim engineering lead or fractional CTO",
      "Mentoring, 1:1 coaching and feedback culture",
      "Hiring and onboarding",
      "Career frameworks and engineering ladders",
      "Team topologies",
      "Product ownership",
      "Architecture boards",
      "Blameless post-mortems",
      "OKRs",
      "Scrum and Kanban",
      "Training on AI tools",
      "Steering frameworks for AI-assisted development",
    ],
  },
  "artificial-intelligence": {
    label: "Artificial intelligence",
    title: "Artificial intelligence",
    summary:
      "LLM agents and assistants that are reliable, measurable and secure, with guardrails and monitoring from day one.",
    topics: [
      "Use-case discovery and feasibility studies",
      "AI agents and tool integration",
      "Retrieval-augmented generation (RAG) and embeddings",
      "Guardrails and AI security",
      "Evaluation and LLM observability",
      "AI/ML pipelines",
      "Self-hosted open-weight models",
    ],
  },
  "machine-learning": {
    label: "Machine learning",
    title: "Machine learning & data platforms",
    summary:
      "From data acquisition to models in production, with the pipelines in between. Academic background, practical focus.",
    topics: [
      "Data pipelines and data warehouses",
      "Model training, evaluation and deployment",
      "Experiment tracking",
      "Product analytics",
      "GPU infrastructure for training and inference",
    ],
  },
  "computer-vision": {
    label: "Computer vision",
    title: "Computer vision",
    summary:
      "Vision systems for the real world: fast, on small hardware and privacy-aware. For example, our open-source foosball-ai tracks a ball at 90 fps on a notebook.",
    topics: [
      "Feasibility studies and prototypes",
      "Real-time detection, segmentation and tracking",
      "Edge and embedded hardware",
      "High-frame-rate video pipelines and multiprocessing",
      "3D and depth sensing",
      "IoT integration",
      "Privacy-preserving vision design",
    ],
  },
  cloud: {
    label: "Cloud",
    title: "Cloud & platform engineering",
    summary: "Hyperscaler, European and self-hosted platforms, defined as code, secured and sized for your budget.",
    topics: [
      "Cloud architecture and migration",
      "Multi-tenant Azure environments",
      "Network security and VPN",
      "Identity and access management",
      "Infrastructure as Code",
      "Container platforms and GitOps",
      "CI/CD",
      "Secrets management",
      "24/7 alerting and on-call",
      "Cost optimisation",
    ],
  },
};

const de: Record<string, Text> = {
  "technology-consulting": {
    label: "Beratung",
    title: "Technologieberatung",
    summary:
      "Unabhängige Beratung zu Technologiestrategie, Plattformentscheidungen und Engineering-Risiken. Eine klare Empfehlung, mit offen dargelegten Risiken und Kosten.",
    topics: [
      "Technische Due Diligence und Architektur-Reviews",
      "Technologie- und Anbieterauswahl",
      "Gesamtbetriebskosten und Cloud-Kostenmanagement (FinOps)",
      "SDLC, DevOps und Release-Prozesse",
      "Infrastructure as Code",
      "Spec-Driven und KI-gestützte Entwicklung",
      "Architecture Decision Records",
      "Delivery-Kennzahlen (DORA)",
      "Vorbereitung auf den EU AI Act",
      "DSGVO und Privacy by Design",
      "Informationsmanagement",
    ],
  },
  "systems-design": {
    label: "Systemdesign",
    title: "Systemdesign & Architektur",
    summary:
      "Hochverfügbare, ereignisgesteuerte Systeme für echte Last und strenge Regulierung, auf offenen Standards gebaut, um Vendor-Lock-in zu vermeiden.",
    topics: [
      "Zielarchitekturen",
      "Ereignisgesteuerte Microservices und Messaging",
      "Domain-Driven Design",
      "API-Design",
      "Webanwendungen und Frontends",
      "Observability und Monitoring",
      "Releases ohne Ausfallzeit und Rollback-Strategien",
      "Hochverfügbarkeit und Skalierbarkeit",
    ],
  },
  "people-management": {
    label: "Führung",
    title: "Engineering-Leadership & Personalführung",
    summary:
      "Interim-Führung, Mentoring und Coaching für Teams, die gleichzeitig liefern und wachsen müssen. Auf Basis von Vertrauen, direkter Kommunikation und positiver Fehlerkultur.",
    topics: [
      "Interim Engineering Lead oder Fractional CTO",
      "Mentoring, 1:1-Coaching und Feedbackkultur",
      "Recruiting und Onboarding",
      "Karrieremodelle und Engineering-Laufbahnen",
      "Team Topologies",
      "Product Ownership",
      "Architecture Boards",
      "Post-Mortems ohne Schuldzuweisung",
      "OKRs",
      "Scrum und Kanban",
      "Schulungen zu KI-Werkzeugen",
      "Steuerungs-Frameworks für KI-gestützte Entwicklung",
    ],
  },
  "artificial-intelligence": {
    label: "Künstliche Intelligenz",
    title: "Künstliche Intelligenz",
    summary:
      "LLM-Agenten und Assistenten, die zuverlässig, messbar und sicher sind, mit Guardrails und Monitoring vom ersten Tag an.",
    topics: [
      "Identifikation von Anwendungsfällen und Machbarkeitsstudien",
      "KI-Agenten und Tool-Integration",
      "Retrieval-Augmented Generation (RAG) und Embeddings",
      "Guardrails und KI-Sicherheit",
      "Evaluierung und LLM-Observability",
      "AI/ML-Pipelines",
      "Selbst gehostete Open-Weight-Modelle",
    ],
  },
  "machine-learning": {
    label: "Machine Learning",
    title: "Machine Learning & Datenplattformen",
    summary:
      "Von der Datenerfassung bis zum Modell in Produktion, mit allen Pipelines dazwischen. Akademischer Hintergrund, praktischer Fokus.",
    topics: [
      "Daten-Pipelines und Data Warehouses",
      "Modelltraining, Evaluierung und Deployment",
      "Experiment-Tracking",
      "Produktanalytik",
      "GPU-Infrastruktur für Training und Inferenz",
    ],
  },
  "computer-vision": {
    label: "Computer Vision",
    title: "Computer Vision",
    summary:
      "Bildverarbeitung für die reale Welt: schnell, auf kleiner Hardware und datenschutzbewusst. Unser Open-Source-Projekt foosball-ai verfolgt zum Beispiel einen Ball mit 90 fps auf einem Notebook.",
    topics: [
      "Machbarkeitsstudien und Prototypen",
      "Echtzeit-Erkennung, -Segmentierung und -Tracking",
      "Edge- und Embedded-Hardware",
      "Video-Pipelines mit hoher Bildrate und Multiprocessing",
      "3D- und Tiefensensorik",
      "IoT-Integration",
      "Datenschutzfreundliches Vision-Design",
    ],
  },
  cloud: {
    label: "Cloud",
    title: "Cloud & Platform Engineering",
    summary:
      "Hyperscaler-, europäische und selbst gehostete Plattformen, als Code definiert, abgesichert und passend zu Ihrem Budget.",
    topics: [
      "Cloud-Architektur und Migration",
      "Mandantenfähige Azure-Umgebungen",
      "Netzwerksicherheit und VPN",
      "Identitäts- und Zugriffsmanagement",
      "Infrastructure as Code",
      "Container-Plattformen und GitOps",
      "CI/CD",
      "Secrets-Management",
      "24/7-Alerting und Rufbereitschaft",
      "Kostenoptimierung",
    ],
  },
};

const ORDER = [
  "technology-consulting",
  "systems-design",
  "people-management",
  "artificial-intelligence",
  "machine-learning",
  "computer-vision",
  "cloud",
];

const texts: Record<Locale, Record<string, Text>> = { en, de };

export function getServices(locale: Locale = "en"): Service[] {
  return ORDER.map((slug) => ({ slug, ...texts[locale][slug], technologies: technologies[slug] ?? [] }));
}

export function getServiceBySlug(slug: string, locale: Locale = "en"): Service | undefined {
  return getServices(locale).find((s) => s.slug === slug);
}
