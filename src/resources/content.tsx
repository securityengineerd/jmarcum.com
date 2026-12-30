/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT — Joshua Marcum
 *
 *  Combined site: Magic Portfolio (Once UI) structure + cyber-portfolio styling.
 *  Content is ported from cyber-portfolio/src/content/profile.ts, which was
 *  built from the public LinkedIn profile linkedin.com/in/securityengineerd,
 *  Joshua's earlier résumé and his own product descriptions.
 *
 *  Do not invent accomplishments, metrics, certifications, employers, dates or
 *  contact details. Keep the phone number and home address off the site.
 *
 *  Anything wrapped in <Todo> renders as an italic tan note — fill it in (or
 *  delete it) before publishing. Search this file for "TODO".
 *
 *  Projects live in src/app/work/projects/*.mdx (one file per project).
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { About, Blog, Gallery, Home, Person, Services, Social, Work } from "@/types";

/** Visible placeholder for content that still needs Joshua's input. */
const Todo = ({ children }: { children: React.ReactNode }) => (
  <span className="todo">TODO: {children}</span>
);

const person: Person = {
  firstName: "Joshua",
  lastName: "Marcum",
  name: "Joshua Marcum",
  role: "Senior Security Engineer",
  // Greyscale, silver-tinted headshot from the cyber portfolio (jpg fallback;
  // webp/avif siblings are used by <Headshot>).
  avatar: "/images/headshot/joshua-marcum.jpg",
  location: "America/Phoenix", // IANA time zone, used for the clock in the header
  locationLabel: "Mesa, Arizona",
  languages: [],
  locale: "en",
};

const social: Social = [
  // essential: true = also shown on the About page.
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://linkedin.com/in/securityengineerd",
    essential: true,
  },
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/securityengineerd",
    essential: true,
  },
  {
    name: "Email",
    icon: "email",
    // No mail link — the "Email" buttons open the contact form modal
    // (src/components/contact/ContactModal.tsx), so the address isn't published.
    link: "",
    contact: true,
    essential: true,
  },
];

const home: Home = {
  path: "/",
  image: "/images/og/home.png",
  label: "Home",
  title: `${person.name} — ${person.role}`,
  description:
    "Security engineer with 10+ years in security engineering and architecture. Security tools, projects and work history.",
  eyebrow: "Portfolio of Joshua Marcum",
  headlineLines: ["Security engineer", "Security architect"],
  quotes: [
    "Security isn't a product you buy; it's a system you build and keep tuning.",
    "Treat every model, agent, and identity as a new attack surface with blast radius.",
    "Identity is the new perimeter, and passwords are its weakest gate.",
    "AI accelerates everything — including the cost of a bad security decision.",
    "With rapid exploitation of vulnerabilities in the age of artificial intelligence, automated remediation is not optional, but essential.",
    "An expired certificate is an outage you scheduled and forgot about.",
  ],
  tagline: "Architecture · Monitoring & Detection · AI · Automation",
  headline: <>Security architecture, detection &amp; response, and the tools that run them</>,
  availability: {
    kicker: "Available for",
    highlight: "New opportunities",
    booking: {
      label: "Book a meeting",
      href: "https://cal.com/joshuamarcum/30-minute-meeting?user=joshuamarcum",
    },
  },
  specialties: [
    { name: "Microsoft 365", icon: "microsoft" },
    { name: "Azure", icon: "azure" },
    { name: "AWS", icon: "aws" },
    { name: "Cloudflare", icon: "cloudflare" },
    { name: "Splunk", icon: "splunk" },
    { name: "Wazuh", icon: "wazuh" },
    { name: "Tenable / Nessus", icon: "tenable" },
    { name: "CrowdStrike", icon: "crowdstrike" },
    { name: "Defender", icon: "defender" },
    { name: "Docker", icon: "docker" },
    { name: "Ansible", icon: "ansible" },
    { name: "VMware", icon: "vmware" },
    { name: "Kubernetes", icon: "kubernetes" },
    { name: "Terraform", icon: "terraform" },
    { name: "Palo Alto Networks", icon: "paloalto" },
    { name: "Zabbix", icon: "zabbix" },
    { name: "SolarWinds", icon: "solarwinds" },
  ],
  /**
   * Stats (same figures and reasoning as the cyber portfolio):
   *   • 10+ years in security — LinkedIn About ("10+ years in security
   *     engineering and architecture").
   *   • 6 security tools built, counted as:
   *       1. Forge — EDL (formerly EDLforge)
   *       2. Forge — PKI (formerly PKIforge)
   *       3. Forge — CMDB
   *       4. Event Horizon (replaced OPCON; same slot, count unchanged)
   *       5. AutoFire
   *       6. ServiceRoute
   *     The previous "4" comment listed only EDL, PKI and OPCON, which is 3;
   *     The CMDB module was already part of Forge on the site and is
   *     the fourth item that makes that earlier figure add up. AutoFire and
   *     ServiceRoute bring the total to 6. SnapPass Pro is a modified upstream
   *     project and is not counted. Tools were merged for presentation, not
   *     dropped.
   *   • 6 employers — civilian only (Army not counted): Isagenix, Blue Cross
   *     Blue Shield, Lumen, Apex Systems / Wells Fargo, University of Phoenix,
   *     Brinkster Communications.
   *   • 15+ years total experience — Brinkster (2011) to present, Army excluded.
   */
  stats: [
    { value: "10+", label: "years in security", icon: "shield" },
    { value: "6", label: "security tools built", icon: "bolt" },
    { value: "6", label: "employers", icon: "server" },
    { value: "15+", label: "years total experience", icon: "chart" },
  ],
  featured: {
    display: true,
    title: <>Forge · includes EDL, PKI and CMDB</>,
    href: "/work/forge",
  },
  subline: (
    <>
      Security engineer with 10+ years in security engineering and architecture. I design
      defensible infrastructure, build the tooling that keeps it running, and turn noisy telemetry
      into response workflows teams actually use.
    </>
  ),
};

const about: About = {
  path: "/career",
  label: "Career",
  title: `Career – ${person.name}`,
  description: `Meet ${person.name}, ${person.role} based in Mesa, Arizona`,
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: true,
    link: "https://cal.com/joshuamarcum/30-minute-meeting?user=joshuamarcum",
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
        <p>
          Security engineer with 10+ years in security engineering and architecture. I design
          defensible infrastructure, build the tooling that keeps it running, and turn noisy
          telemetry into response workflows teams actually use.
        </p>
        <p>
          I've spent more than a decade on the defensive side of enterprise security — from Wells
          Fargo infrastructure projects and multi-cloud incident response at Lumen (formerly
          CenturyLink), modernizing cyber-defense platforms at Blue Cross Blue Shield, to building a 
          security operations center from the ground up at Isagenix.
        </p>
        <p>
          I like problems where security and engineering meet: hardening Linux fleets, wiring
          identity providers into the tools people use every day, automating lifecycle management, 
          and building platforms and tools when the off-the-shelf option doesn't fit.
        </p>
      </>
    ),
  },
  work: {
    display: true,
    title: "Work Experience",
    experiences: [
      {
        company: "Isagenix",
        timeframe: "Oct 2025 – Present",
        role: "Senior Security Engineer",
        location: "Gilbert, AZ",
        current: true,
        summary: (
          <>
            Led company from no formal security posture to a structured proactive program, documented
            standard operating procedures, and a working vulnerability management program. By
            bringing security operations in-house and retiring our outsourced provider and
            SentinelOne, we were able to budget for purchase of Palo Alto Cortex XDR and still cut costs by
            $21,000+ a month.
          </>
        ),
        achievements: [
          <>
            Responded to an AWS access-key compromise used for cryptocurrency mining; negotiated
            with AWS Support to reverse $24,000 in fraudulent charges, then audited the full AWS
            environment and revoked 29 stale access keys.
          </>,
          <>
            Deployed Wazuh on Kubernetes to keep detection running until Cortex XDR was approved, and built out
            its monitoring and detection rules.
          </>,
          <>
            Implemented Palo Alto External Dynamic Lists (EDLs) and built a web interface for easily managing
            blocklists and other custom lists published for intranet or public access, aggregating threat-intel
            feeds into versioned IP/URL lists with approvals and an audit trail of every change.
          </>,
          <>
            Rolled out passwordless sign-in with FIDO2 security keys and Windows Hello for
            Business, a clear win for both security and the user experience.
          </>,
          <>Automated baseline configurations for Linux hosts with Ansible.</>,
          <>Migrated on-prem infrastructure monitoring from SolarWinds to Zabbix, allowing the company to save a significant amount of money on monitoring expenditures.</>,
        ],
        tags: [],
        images: [],
      },
      {
        company: "Blue Cross Blue Shield",
        timeframe: "Mar 2024 – Mar 2025",
        role: "Security Operations Engineer",
        location: "United States",
        summary: (
          <>
            Contracted through Covenant Technologies for the cyber-defense team. A six-month
            engagement to upgrade end-of-life defense infrastructure was extended to a year to
            support and migrate Linux-based security tooling into AWS.
          </>
        ),
        achievements: [
          <>
            Led modernization of cyber-defense infrastructure, upgrading legacy systems off
            unsupported RHEL releases to improve security and compliance.
          </>,
          <>
            Maintained and upgraded critical defense platforms — RSA NetWitness, Imperva
            SecureSphere, Cofense Triage, Proofpoint and Splunk.
          </>,
          <>
            Migrated cyber-defense certificates to AppViewX, automating renewals and reducing outage
            risk from expired certificates.
          </>,
          <>
            Ran a gap analysis on the Imperva SecureSphere deployment and led remediation to restore
            full monitoring of critical database assets.
          </>,
          <>
            Containerized a Flask / Redis / Nginx credential-sharing app with Docker Compose,
            redesigned its UI, and authored AWS CloudFormation templates for EC2 deployment.
          </>,
        ],
        tags: ["Splunk", "Imperva", "AppViewX", "RHEL", "Docker", "AWS"],
        images: [],
      },
      {
        company: "Lumen Technologies",
        formerly: "CenturyLink",
        timeframe: "Dec 2019 – Nov 2023",
        role: "Security Engineer II",
        location: "Tempe, AZ",
        achievements: [
          <>
            Investigated security alerts across Office 365, Azure and AWS for three distinct business
            entities and led remediation.
          </>,
          <>
            Operated Cortex XSOAR, CrowdStrike, FireEye, Wiz, Axonius, ExtraHop, GuardDuty and
            Microsoft Defender across hybrid cloud.
          </>,
          <>
            Performed forensic log analysis on compromised Linux assets to reconstruct attack
            timelines, initial access and impact.
          </>,
          <>Managed the vulnerability lifecycle with RiskSense, Qualys and Nessus.</>,
          <>
            Built custom automation and scripting tools for the team, cutting manual workload and
            improving accuracy.
          </>,
        ],
        tags: ["Incident response", "XSOAR", "CrowdStrike", "Azure", "AWS", "Forensics"],
        images: [],
      },
      {
        company: "Apex Systems — client: Wells Fargo",
        timeframe: "Mar 2019 – Aug 2019",
        role: "Information Security Engineer",
        location: "Chandler, AZ",
        summary: (
          <>
            Six-month contract as a Linux engineering resource on Wells Fargo's Crypto Compliance
            Project, during development of an in-house compliance reporting tool.
          </>
        ),
        achievements: [
          <>
            Led deployment of SiteMinder, Apache, Tomcat, MongoDB and MongoDB BI Connector across
            dev, staging and production.
          </>,
          <>Implemented Tripwire file-integrity monitoring on critical project assets to enforce compliance.</>,
          <>Helped stand up CI/CD automation with UrbanCode Deploy and Jenkins.</>,
          <>
            Advised on infrastructure design and authored implementation documentation for
            repeatable deployments.
          </>,
          <>Built PHP tooling to test and validate service availability.</>,
        ],
        tags: ["SiteMinder", "Tripwire", "Jenkins", "Tomcat", "MongoDB"],
        images: [],
      },
      {
        company: "University of Phoenix",
        timeframe: "2014 – 2018",
        role: "Linux Systems Administrator",
        achievements: [
          <>
            Supported production Linux/UNIX servers and applications in the IT Operations Center,
            holding a 99.99% uptime SLA for campus web applications and infrastructure used by
            students and staff.
          </>,
          <>
            Investigated alerts for system health, performance and service availability across
            development, testing and production.
          </>,
          <>
            Executed Linux change work under change-management policy during scheduled windows, and
            wrote standard operating procedures for alerts and processes that lacked a
            knowledge-base article, following KCS methods.
          </>,
          <>
            Coordinated with datacenter operations on host stand-up and decommissioning,
            failed-component replacement, and out-of-band access (ILO, ALOM, DRAC, UCS).
          </>,
        ],
        tags: ["Linux", "UNIX", "Change management", "IT operations"],
        images: [],
      },
      {
        company: "Brinkster Communications",
        timeframe: "2011 – 2014",
        role: "Help Desk Lead (Overnight)",
        achievements: [
          <>
            Led overnight help-desk support for shared, cloud and dedicated Windows and Linux hosting
            customers over chat, ticket and phone.
          </>,
          <>
            Administered Linux-based Zimbra mail, MySQL and Apache services, and handled DNS, backups
            and restores for customer MySQL and Microsoft SQL Server databases.
          </>,
          <>Contributed to the OpenStack deployment used for cloud service offerings.</>,
          <>
            Maintained the reputation of the shared mail environment and investigated abuse on the
            Zimbra platform.
          </>,
        ],
        tags: ["Linux", "Windows Server", "Zimbra", "OpenStack", "MySQL"],
        images: [],
      },
    ],
  },
  studies: {
    display: true,
    title: "Education & Military Service",
    institutions: [
      {
        name: "Freeport High School",
        timeframe: "2004",
        description: <>Diploma</>,
      },
      {
        name: "Military Service",
        timeframe: "2009 – 2012",
        description: <>U.S. Army · MOS 91D · Fort Bliss, TX</>,
      },
    ],
  },
  technical: {
    display: true,
    title: "Technical skills",
    skills: [
      {
        title: "Security operations",
        description: (
          <>SIEM, vulnerability management, incident response and certificate lifecycle work.</>
        ),
        tags: [
          { name: "Splunk", icon: "splunk" },
          { name: "Wazuh", icon: "wazuh" },
          { name: "Palo Alto Cortex XDR", icon: "paloalto" },
          { name: "Cortex XSOAR", icon: "paloalto" },
          { name: "CrowdStrike", icon: "crowdstrike" },
          { name: "Microsoft Defender", icon: "defender" },
          { name: "Tenable / Nessus", icon: "tenable" },
          { name: "Firewall EDLs", icon: "network" },
          { name: "Palo Alto Panorama", icon: "paloalto" },
          { name: "Qualys", icon: "qualys" },
          { name: "Incident response", icon: "pulse" },
          { name: "Forensics", icon: "eye" },
          { name: "Vulnerability mgmt", icon: "clipboard" },
          { name: "PKI / certificates", icon: "certificate" },
        ],
        images: [],
      },
      {
        title: "Identity & access",
        description: <>Single sign-on, MFA and boot-chain integrity.</>,
        tags: [
          { name: "Okta", icon: "okta" },
          { name: "Microsoft Entra ID", icon: "microsoft" },
          { name: "App Registrations", icon: "microsoft" },
          { name: "SSO", icon: "shield" },
          { name: "OIDC", icon: "openid" },
          { name: "SAML", icon: "certificate" },
          { name: "OAuth", icon: "oauth" },
          { name: "FIDO2 / Windows Hello for Business", icon: "fingerprint" },
          { name: "TOTP / MFA", icon: "key" },
          { name: "Secure Boot", icon: "lock" },
        ],
        images: [],
      },
      {
        title: "Linux & infrastructure",
        description: <>Hardened, reproducible Linux builds and automation.</>,
        tags: [
          { name: "Linux", icon: "linux" },
          { name: "Arch Linux", icon: "arch" },
          { name: "NixOS", icon: "nixos" },
          { name: "RHEL", icon: "redhat" },
          { name: "OpenZFS", icon: "zfs" },
          { name: "Bash", icon: "bash" },
          { name: "Ansible", icon: "ansible" },
        ],
        images: [],
      },
      {
        title: "Cloud & containers",
        description: <>Hybrid-cloud operations, containers and edge/reverse proxies.</>,
        tags: [
          { name: "Microsoft 365", icon: "microsoft" },
          { name: "Docker / Compose", icon: "docker" },
          { name: "Kubernetes", icon: "kubernetes" },
          { name: "Terraform", icon: "terraform" },
          { name: "VMware", icon: "vmware" },
          { name: "AWS", icon: "aws" },
          { name: "Azure", icon: "azure" },
          { name: "Cloudflare", icon: "cloudflare" },
          { name: "Traefik", icon: "traefik" },
          { name: "Nginx", icon: "nginx" },
        ],
        images: [],
      },
      {
        title: "Observability",
        description: <>Metrics, dashboards and alerting.</>,
        tags: [
          { name: "Prometheus", icon: "prometheus" },
          { name: "Grafana", icon: "grafana" },
          { name: "Zabbix", icon: "zabbix" },
        ],
        images: [],
      },
      {
        title: "Development",
        description: <>The stacks behind Forge, Event Horizon and internal tooling.</>,
        tags: [
          { name: "TypeScript", icon: "typescript" },
          { name: "React", icon: "react" },
          { name: "Next.js", icon: "nextjs" },
          { name: "Kotlin / Spring Boot", icon: "kotlin" },
          { name: "Java / JavaFX", icon: "java" },
          { name: "Python / Flask", icon: "python" },
          { name: "PostgreSQL", icon: "postgres" },
          { name: "Redis", icon: "redis" },
          { name: "MongoDB", icon: "mongodb" },
          { name: "Jenkins", icon: "jenkins" },
          { name: "Git", icon: "git" },
        ],
        images: [],
      },
    ],
  },
};

// Posts live in src/app/blog/posts. The /blog route is enabled in once-ui.config.ts.
const blog: Blog = {
  path: "/blog",
  label: "Blog",
  title: `Posts – ${person.name}`,
  description: `Tutorials and notes on security engineering by ${person.name}`,
  kicker: "Blog",
  heading: "Posts",
  intro: "Tutorials and notes on security engineering.",
};

/**
 * Homepage "Featured Content" section: an announcement card for something
 * newly launched. The screenshot and the button link to the URL.
 */
const featuredContent = {
  kicker: "Now live",
  title: "Featured Content",
  headline: "SnapPro now available to the public!",
  url: "https://snappro.app",
  cta: "Try SnapPro.app",
  image: "/images/featured/snappro.png",
  imageAlt:
    "SnapPro.app homepage: the SnapPro logo above the form for entering sensitive details, choosing an expiration and attaching files",
};

/** Homepage "Recent Posts" section: a preview of the newest blog posts. */
const recentPosts = {
  kicker: "Blog",
  title: "Recent Posts",
  /** How many of the newest posts the homepage preview shows. */
  limit: 3,
  more: "View all posts",
};

const work: Work = {
  path: "/work",
  label: "Projects",
  title: `Projects – ${person.name}`,
  description: `Security tools and projects built by ${person.name}`,
  kicker: "Projects",
  heading: "Security tools",
  intro: "Security tools I built to solve problems off-the-shelf platforms didn't cover.",
  // Add a project by creating a new .mdx file in src/app/work/projects.
};

// Gallery is disabled (route set to false; page removed).
const gallery: Gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Gallery – ${person.name}`,
  description: `Images by ${person.name}`,
  images: [],
};

const services: Services = {
  path: "/services",
  label: "Services",
  title: `Services – ${person.name}`,
  description: `Cyber-security services from ${person.name}: SOC implementation, vulnerability management, AI, cloud hardening and Zero Trust Network Access.`,
  kicker: "Services",
  heading: "Custom cyber-security solutions and tools for businesses of any size.",
  items: [
    {
      title: "SOC Implementation",
      body: "I build security operations from the ground up: monitoring, detection, standard operating procedures, ticketing, and vulnerability remediation. At Isagenix, I did exactly that in under a year, bringing security in-house from an MSSP. We were able to reduce expenses by $21K a month while upgrading our toolstack.",
    },
    {
      title: "Vulnerability Management",
      body: "I turn findings into automated fixes and baseline enforcement with SOAR and automation, including Event Horizon, the SOAR platform I built, and AutoFire. That keeps patching in step with vulnerabilities exploited at AI speed.",
    },
    {
      title: "Artificial Intelligence",
      body: "Looking to optimize your security operations? I can show you how to effectively leverage artificial intelligence to improve operational efficiency.",
    },
    {
      title: "Cloud Hardening",
      body: "Secure your existing Microsoft 365, Azure, and AWS environments, harden existing environments and applications to reduce the risk of unauthorized access.",
    },
    {
      title: "Zero Trust Network Access",
      body: "Improve your organization's security posture while reducing VPN dependencies leveraging Cloudflare ZTNA.",
    },
  ],
};

/** Closing call-to-action shown at the bottom of each page. */
const contact = {
  kicker: "Contact",
  headline: services.heading,
  body: "Let me show you how I can build an effective, efficient security solution that doesn't break the budget.",
};

export {
  person,
  social,
  home,
  about,
  blog,
  work,
  gallery,
  services,
  contact,
  featuredContent,
  recentPosts,
};
