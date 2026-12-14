import { Icons } from "@/components/icons";
import { LabFlaskIcon } from "@/components/motion/lab-flask-icon";
import { HomeIcon, NotebookIcon, VideoIcon, FolderIcon, SquareTerminal, Send, Triangle, Server, ArrowLeftRight } from "lucide-react";
import { faReact, faNodeJs, faGitAlt, faTypescript, faTailwindCss, faDocker, faFigma, faGithub, faFirefoxBrowser, faBrave, faNotion, faPython, faJs, faCloudflare, faChrome, faApple } from "@fortawesome/free-brands-svg-icons";
import { faLeaf, faBolt, faDatabase } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";

export type ProjectGroup = "products" | "lab" | "interactions";

export type ProjectPlay = {
  url: string;
  mode: "embed" | "external";
  note?: string;
};

export type Project = {
  title: string;
  href: string;
  dates: string;
  active: boolean;
  description: string;
  tagline?: string;
  proof?: string;
  technologies: readonly string[];
  links: readonly { type: string; href: string; icon: ReactNode }[];
  image: string;
  video?: string;
  poster?: string;
  group?: ProjectGroup;
  /** Lab entries that are films (watched, not played) go in the Lab's Videos section. */
  film?: boolean;
  /** Lab entries that are hand-drawn style animations go in the Lab's Art section, shown as portrait tiles. */
  art?: boolean;
  play?: ProjectPlay;
};

export const DATA = {
  name: "Prasenjit Nayak",
  initials: "PN",
  url: "https://www.prasen.dev",
  location: "Odisha, India",
  description: "Creative engineer. Games, videos and art built with AI.",
  summary:
    "**[[highlight:Creative engineer]]**. Making code alive: games, videos and art built with AI. Open to [**[[underline:creative engineering and DevRel roles]]**](mailto:hi@prasen.dev).",

  avatarUrl: "/prasen.webp",
  skills: [
    { name: "TypeScript", icon: faTypescript, category: "Languages" },
    { name: "JavaScript", icon: faJs, category: "Languages" },
    { name: "Python", icon: faPython, category: "Languages" },
    { name: "React", icon: faReact, category: "Frontend" },
    { name: "Next.js", customIcon: Icons.nextjs, category: "Frontend" },
    { name: "Tailwind CSS", icon: faTailwindCss, category: "Frontend" },
    { name: "Framer Motion", icon: faBolt, category: "Frontend" },
    { name: "Node.js", icon: faNodeJs, category: "Backend" },
    { name: "MongoDB", icon: faLeaf, category: "Backend" },
    { name: "PostgreSQL", icon: faDatabase, category: "Backend" },
    { name: "Redis", icon: faDatabase, category: "Backend" },
    { name: "Git", icon: faGitAlt, category: "Tools" },
    { name: "Docker", icon: faDocker, category: "Tools" },
    { name: "Cursor", customIcon: Icons.cursor, category: "Tools" },
    { name: "Claude", customIcon: Icons.claude, category: "Tools" },
  ],
  tools: [
    {
      name: "Cursor",
      description: "AI-powered code editor built on VS Code, my primary IDE for all projects.",
      href: "https://cursor.com/referral?code=63BS4MRLZQQV",
      customIcon: Icons.cursor,
      category: "Coding",
    },
    {
      name: "Claude",
      description: "My go-to AI for coding and building, from quick fixes to whole features.",
      href: "https://claude.ai",
      customIcon: Icons.claude,
      category: "Coding",
    },
    {
      name: "VS Code",
      description: "The classic. I still use it for quick edits and when I need specific extensions.",
      href: "https://code.visualstudio.com",
      customIcon: Icons.vscode,
      category: "Coding",
    },
    {
      name: "Git Bash",
      description: "My go-to terminal on Windows for all git operations and shell scripting.",
      href: "https://gitforwindows.org",
      customIcon: SquareTerminal,
      category: "Coding",
    },
    {
      name: "GitHub",
      description: "Where all my code lives: version control, CI/CD, and open source contributions.",
      href: "https://github.com",
      icon: faGithub,
      category: "Coding",
    },
    {
      name: "Postman",
      description: "API testing and documentation, essential for building and debugging REST APIs.",
      href: "https://www.postman.com",
      customIcon: Send,
      category: "Coding",
    },
    {
      name: "Docker",
      description: "Containerization for consistent dev environments and easy deployments.",
      href: "https://www.docker.com",
      icon: faDocker,
      category: "Coding",
    },
    {
      name: "Cloudflare",
      description: "Hosts prasen.dev and my projects on Workers, plus DNS, email routing and R2.",
      href: "https://www.cloudflare.com",
      icon: faCloudflare,
      category: "Hosting",
    },
    {
      name: "Vercel",
      description: "Hosts my Next.js course and quick demos.",
      href: "https://vercel.com",
      customIcon: Triangle,
      category: "Hosting",
    },
    {
      name: "Hostinger",
      description: "Reliable and affordable hosting for my projects and client sites.",
      href: "https://www.hostinger.com/in?REFERRALCODE=NP4PRASENELF",
      customIcon: Server,
      category: "Hosting",
    },
    {
      name: "Google Chrome",
      description: "My main browser for testing and DevTools, where every site gets checked first.",
      href: "https://www.google.com/chrome/",
      icon: faChrome,
      category: "Browser",
    },
    {
      name: "Firefox",
      description: "Privacy-first browser I use for everyday browsing and web development.",
      href: "https://www.mozilla.org/firefox",
      icon: faFirefoxBrowser,
      category: "Browser",
    },
    {
      name: "Brave",
      description: "Fast, ad-free browser, my secondary pick for a clean browsing experience.",
      href: "https://brave.com",
      icon: faBrave,
      category: "Browser",
    },
    {
      name: "LocalSend",
      description: "Open source AirDrop alternative for sending files between my PC and phone.",
      href: "https://localsend.org",
      customIcon: ArrowLeftRight,
      category: "File transfer",
    },
    {
      name: "AirDrop",
      description: "Quick wireless transfers between Apple devices, now that I'm on an iPhone.",
      href: "https://support.apple.com/en-in/102637",
      icon: faApple,
      category: "File transfer",
    },
    {
      name: "Figma",
      description: "Design tool for UI mockups, prototyping, and collaborating on layouts.",
      href: "https://www.figma.com",
      icon: faFigma,
      category: "Design & notes",
    },
    {
      name: "Notion",
      description: "Notes, task management, and documentation. My second brain.",
      href: "https://www.notion.so",
      icon: faNotion,
      category: "Design & notes",
    },
  ],
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: NotebookIcon, label: "Blog" },
    { href: "/videos", icon: VideoIcon, label: "Videos" },
    { href: "/projects", icon: FolderIcon, label: "Projects" },
    { href: "/lab", icon: LabFlaskIcon, label: "Lab" },
    { href: "/gadgets", icon: Icons.shop, label: "Gadgets" },
  ],
  contact: {
    email: "hi@prasen.dev",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/StarKnightt",
        icon: Icons.github,

        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/prasenx/",
        icon: Icons.linkedin,

        navbar: true,
      },
      X: {
        name: "X",
        url: "https://x.com/prasenx",
        icon: Icons.x,

        navbar: true,
      },
      Youtube: {
        name: "Youtube",
        url: "https://youtube.com/@prasendev",
        icon: Icons.youtube,
        navbar: true,
      },
      Medium: {
        name: "Medium",
        url: "https://medium.com/@prasenx",
        icon: Icons.medium,
        navbar: true,
      },
      Instagram: {
        name: "Instagram",
        url: "https://www.instagram.com/prasenn_x/",
        icon: Icons.instagram,
        navbar: true,
      },
      Steam: {
        name: "Steam",
        url: "https://s.team/p/hpdv-frbg/prvbvwtg",
        icon: Icons.steam,
        navbar: true,
      },
      CodePen: {
        name: "CodePen",
        url: "https://codepen.io/StarKnightt",
        icon: Icons.codepen,
        navbar: true,
      },
      Discord: {
        name: "Discord",
        url: "https://discord.gg/ZHsD2shKvz",
        icon: Icons.discord,
        navbar: true,
      },
      buyMeACoffee: {
        name: "buyMeACoffee",
        url: "https://buymeacoffee.com/prasen",
        icon: Icons.buyMeACoffee,
        navbar: false,
      },
      email: {
        name: "Send Email",
        url: "mailto:hi@prasen.dev",
        icon: Icons.email,
        navbar: false,
      },
    },
  },

  work: [
    {
      company: "Small web studio",
      href: "#",
      badges: ["NDA"],
      location: "",
      title: "Frontend Developer (Contract)",
      logoUrl: "/company.png",
      start: "December 2025",
      end: "August 2026",
      impact: "Websites for local shops and small businesses, frontend end to end",
      description:
        "Built in React and Next.js, covering design handoff, responsive builds, performance and SEO, and production deploys. Client names under NDA.",
      redacted: true,
    },
    {
      company: "Grind n Shine",
      href: "#",
      badges: [],
      location: "Remote",
      title: "Community Lead",
      logoIcon: "users",
      start: "June 2025",
      end: "Present",
      impact: "Started and run a 500+ member community of developers, builders and recruiters",
      description:
        "A WhatsApp community I started in June 2025 for developers, community builders and recruiters to share work, jobs and help each other. I run it with two co-admins and keep it spam free.",
      links: [
        {
          type: "Request an invite",
          href: "mailto:hi@prasen.dev?subject=Grind%20n%20Shine%20invite&body=Hi%20Prasenjit%2C%20I%27d%20like%20to%20join%20Grind%20n%20Shine.%20A%20bit%20about%20me%3A%20",
          icon: <Icons.email className="size-3" />,
        },
      ],
    },
    {
      company: "Freelance",
      href: "https://github.com/StarKnightt",
      badges: [],
      location: "Remote",
      title: "Frontend Developer",
      logoUrl: "/prasen.webp",
      start: "2025",
      end: "December 2026",
      impact: "Short React and Next.js contracts through referrals",
      description:
        "Built frontends for startups and small businesses, from design handoff to production deploy on Vercel or Cloudflare.",
    },
    {
      company: "v0 by Vercel",
      href: "https://v0.app/@starknightt",
      badges: [],
      location: "Remote",
      title: "v0 Ambassador",
      logoUrl: "/v0dev_logo.webp",
      start: "2025",
      end: "2026",
      impact: "4 public templates, 1.2K+ uses, 340+ likes",
      description:
        "Ambassador for Vercel's AI UI generation tool until the program ended in August 2026. The templates: a macOS simulator, a minimalist portfolio, a real-time earthquake monitor and an image to ASCII export tool. The macOS simulator launch post did 16K+ views on X.",
      links: [
        {
          type: "Templates",
          href: "https://v0.app/@starknightt",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "macOS simulator post",
          href: "https://x.com/prasenx/status/1978141523553251514",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Portfolio template post",
          href: "https://x.com/prasenx/status/1989719459813364062",
          icon: <Icons.x className="size-3" />,
        },
      ],
    },
  ],
  education: [
    {
      school: "Trident Academy Of Technology",
      href: "https://tat.ac.in/",
      degree: "B.Tech in Computer Science and Information Technology",
      logoUrl: "/buildspace.webp",
      start: "2020",
      end: "2024",
    },
    {
      school: "Netaji Subhas Memorial City College",
      href: "https://www.nsmcity.ac.in/index.asp",
      degree: "Higher Secondary",
      logoUrl: "/waterloo.webp",
      start: "2019",
      end: "2020",
    },
  ],
  projects: [
    {
      title: "Screentime",
      href: "https://apps.microsoft.com/detail/9PBJ3RV1TPC5",
      dates: "November 2026",
      active: true,
      group: "products",
      description:
        "Windows shows you almost nothing about where your day went, so I built a small, private screen time tracker in Rust with Claude Opus 5.5. Your day sits on a 24-hour dial with every app in its own colour, plus time per app and a week view. Idle and locked time is never counted, and it never stores window titles, URLs or keystrokes. It uses 9.6 MB of memory, about 0% CPU and makes zero network connections. Free on the Microsoft Store, with 39 GitHub downloads by Nov 10, 2026.",
      technologies: [
        "Rust",
        "iced",
        "SQLite",
        "Win32",
        "Microsoft Store",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Microsoft Store",
          href: "https://apps.microsoft.com/detail/9PBJ3RV1TPC5",
          icon: <Icons.shop className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/screentime",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2119857013559836795",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6af334d3d49b889347606e3c/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6af334d3d49b889347606e3c/thumbnail-1-0.png",
    },
    {
      title: "world-taste",
      href: "https://github.com/StarKnightt/world-taste",
      dates: "November 2026",
      active: true,
      group: "products",
      description:
        "Ask a coding agent for a 3D world and you usually get flat light, one green, plastic water and a camera floating in the sky. world-taste is an open-source agent skill that replaces that with a process: pick one of twenty art directions with real numbers for sun, fog and palette, collect real reference photos for every camera, build one system at a time, and after each one open the world in a real browser, screenshot it and fix the biggest difference from the references. It ships a kit of WebGPU modules taken from The Golden Line, and The Golden Line and Paper Snow were both built with it. Works with Claude Code, Codex, Cursor and any agent that supports Agent Skills. 185 stars on GitHub. Install with npx skills add StarKnightt/world-taste.",
      technologies: [
        "Agent Skills",
        "Claude Code",
        "Three.js",
        "WebGPU",
        "Playwright",
        "Open Source",
      ],
      links: [
        {
          type: "Source",
          href: "https://github.com/StarKnightt/world-taste",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Built with it",
          href: "https://wavedash.com/games/the-golden-line",
          icon: <Icons.globe className="size-3" />,
        },
      ],
      image: "/projects/world-taste.webp",
    },
    {
      title: "Outbuilt",
      href: "https://outbuilt.lol",
      dates: "August 2026",
      active: true,
      group: "products",
      description:
        "Ranking algorithms are opaque, so I built a public leaderboard where rank is exactly what you paid and anyone can outbid you. No logins, no feed, just Supabase and Dodo Payments checkout. 27 paid placements across 13 countries after launch on Aug 22, 2026.",
      technologies: [
        "Next.js",
        "React 19",
        "TypeScript",
        "Supabase",
        "Dodo Payments",
        "Tailwind CSS v4",
      ],
      links: [
        {
          type: "Website",
          href: "https://outbuilt.lol",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2091126890853802255",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a8ef3e50784f723ea1a0908/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6a8ef3e50784f723ea1a0908/thumbnail-1-0.png?v=1787753505658",
    },
    {
      title: "Storm Run",
      tagline: "Steer a wooden fishing boat through a night storm, past the lighthouse and into harbour.",
      proof: "111K views on X",
      href: "https://starknightt.github.io/storm-run/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/storm-run/",
        mode: "external",
        note: "Desktop browser with WebGL 2 and hardware acceleration. Lightning causes bright flashes.",
      },
      description:
        "Take the wooden fishing boat Mairi through a night squall: climb the swells, keep the lighthouse on your right and steer between the red and green lights into harbour. Throttle and steer from the chase camera or from the wheel. The sea, the boat, the rain, the lightning, the harbour and the sound are all made in code. Three.js with WebGL 2. Built by GPT-6.3 Astra in Codex in about 40 minutes on the $20 ChatGPT plan, with a separate critic checking each round against real reference photos.",
      technologies: [
        "Three.js",
        "WebGL 2",
        "Web Audio API",
        "Procedural Generation",
        "GPT-6.3 Astra",
        "Codex",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/storm-run/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/storm-run",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2131815679796052441",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/storm-run.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1fa3898ec7ec0faf866723/main.mp4",
      poster: "/projects/storm-run.webp",
    },
    {
      title: "Jeep Pass",
      tagline: "Drive an old jeep and a camping trailer up a snowy Alpine pass at sunrise.",
      proof: "30K views on X",
      href: "https://starknightt.github.io/jeep-pass/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/jeep-pass/",
        mode: "external",
        note: "Desktop browser with WebGL 2 and hardware acceleration. Touch controls on phones.",
      },
      description:
        "Drive an old off-roader towing a single-axle camping trailer up a fictional Alpine pass: five hairpins, 2.17 km of packed snow and 177 m of climb at sunrise. Each wheel rides the same crowned road the snowbanks sit on, springs handle the body roll and the trailer follows on its drawbar. The mountains, the road, the snow, the vehicles and the engine sound are made in code. Three.js with WebGL 2. Built by GPT-6.3 Astra in Codex in 44 minutes on the $20 ChatGPT plan, with a separate critic judging its screenshots.",
      technologies: [
        "Three.js",
        "WebGL 2",
        "Vehicle Physics",
        "Web Audio API",
        "GPT-6.3 Astra",
        "Codex",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/jeep-pass/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/jeep-pass",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2131745326801498354",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://www.youtube.com/watch?v=uQCvl8BcKfE",
          icon: <Icons.youtube className="size-3" />,
        },
      ],
      image: "/projects/jeep-pass.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1fa38a8ec7ec0faf866725/main.mp4",
      poster: "/projects/jeep-pass.webp",
    },
    {
      title: "Bottle Sea",
      tagline: "A drone flight over a turquoise sea that turns out to be inside a bottle on a windowsill.",
      proof: "21K views on X",
      href: "https://starknightt.github.io/bottle-sea/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/bottle-sea/",
        mode: "external",
        note: "Chrome or Edge on a desktop GPU with WebGPU.",
      },
      description:
        "A drone flight low over a turquoise sea: past limestone cliffs and a waterfall with a rainbow in its spray, through a sea cave into a hidden lagoon, round a lighthouse, over a fishing village and out into a golden evening swell. Then the camera pulls back and the whole sea is inside a glass bottle on a windowsill. One 83-second take with no cuts. The water, rock, forest, village, boats, birds, clouds, glass, room and sound are made in code, with no images, 3D models or audio files. Three.js on WebGPU. Built with Claude Sonnet Next in Claude Code.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Procedural Generation",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/bottle-sea/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/bottle-sea",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2131385910344438266",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/bottle-sea.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1fa38a8ec7ec0faf866727/main.mp4",
      poster: "/projects/bottle-sea.webp",
    },
    {
      title: "Brick World",
      tagline: "A toy-brick town by a lake that builds itself around you as you drive.",
      proof: "8.5K views on X",
      href: "https://starknightt.github.io/brick-world/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/brick-world/",
        mode: "external",
        note: "Chrome or Edge with WebGPU, with a WebGL 2 fallback.",
      },
      description:
        "Drive a little red brick car across a table-top at golden hour while bricks drop out of the air and click into place just ahead of you: houses, trees, roads, a station and the train's track. A steam train runs round the edge, boats cross a lake of blue tiles and little people walk about and wave. The bricks, the people, the room behind the table, the music and every click are made in code, with no images, 3D models or audio files. Three.js on WebGPU with a WebGL 2 fallback. Built with Claude Sonnet Next in Claude Code.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Procedural Generation",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/brick-world/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/brick-world",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2131023646877765897",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/brick-world.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1fa38b3b70eba95692d42f/main.mp4",
      poster: "/projects/brick-world.webp",
    },
    {
      title: "Crimson Comet",
      tagline: "A steel rollercoaster you ride from the front seat, over a summer park, in a browser tab.",
      proof: "33K views on X",
      href: "https://starknightt.github.io/rollercoaster/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/rollercoaster/",
        mode: "external",
        note: "Chrome or Edge on a desktop GPU. The park takes 13 to 18 seconds to build on a first visit.",
      },
      description:
        "A steel rollercoaster you ride from the front seat. The chain clicks you up a 65 metre lift hill, the park opens out below, and the train drops at 86 degrees into a vertical loop, a corkscrew, airtime hills, a dive over the lake and a dark tunnel before the brakes bring it into the station. Or watch it from the park. The coaster, the park, the crowd, the sky, the water and every sound are made in code, with no image files, 3D models or audio recordings. Three.js on WebGPU with a WebGL2 fallback. Built with Claude Sonnet Next in Claude Code, following the world-taste skill.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Procedural Generation",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/rollercoaster/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/rollercoaster",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2130293475245777216",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://www.youtube.com/watch?v=5wXZHNE_Yag",
          icon: <Icons.youtube className="size-3" />,
        },
      ],
      image: "/projects/crimson-comet.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1962871ec1f71b903b4c18/main.mp4",
      poster: "/projects/crimson-comet.webp",
    },
    {
      title: "Coral Reef",
      tagline: "A sunlit tropical reef you can swim through, with a turtle that shows you around.",
      proof: "5.5K views on X",
      href: "https://starknightt.github.io/coral-reef/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/coral-reef/",
        mode: "external",
        note: "Chrome or Edge with WebGPU, or Safari 26+. Works on phones too.",
      },
      description:
        "A bright, shallow tropical reef you can swim through in the browser. Schools of fish simulated on the GPU part around you, clownfish peek from their anemone, parrotfish crunch coral and a green turtle leads you along the reef. Swim up to break the surface into a lagoon with a palm island and water villas, then dive again. Caustics are computed each frame from the same waves you see overhead. Every model, texture and sound is made in code. Three.js on WebGPU. Built with Claude Sonnet Next in Claude Code, following the world-taste skill, with screenshots checked against real reef photography.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "GPU Compute",
        "Web Audio API",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/coral-reef/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/coral-reef",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2129936757768749262",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://x.com/prasenx/status/2129987923496124452",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/coral-reef.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1962884026b7a3cdc1cfee/main.mp4",
      poster: "/projects/coral-reef.webp",
    },
    {
      title: "Toss It",
      tagline: "A file list where delete is the fun part: the row crumples into a paper ball and flies into the bin.",
      proof: "5.9K views on X",
      href: "https://starknightt.github.io/paper-toss/",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/paper-toss/",
        mode: "external",
        note: "Any browser. Hit the trash icon, then Restore.",
      },
      description:
        "A tiny file-list component with a satisfying delete. Hit the trash icon and the row turns into a sheet of paper, crumples into a ball and gets tossed in an arc into the bin, sometimes clanging off the rim before it rolls in. Hit Restore and the ball pops back out, flies home and uncrumples into the row. One self-contained HTML file in vanilla JavaScript, Canvas and CSS, with no build step.",
      technologies: [
        "JavaScript",
        "Canvas",
        "CSS",
        "Physics",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/paper-toss/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/paper-toss",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2119124134139765190",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/toss-it.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b1962884026b7a3cdc1cff1/main.mp4",
      poster: "/projects/toss-it.webp",
    },
    {
      title: "Clawd: Wonder",
      tagline: "A short film about everything Claude finds beautiful. Every frame and every note made in code.",
      href: "https://x.com/prasenx/status/2124137226452013553",
      dates: "November 2026",
      active: true,
      group: "lab",
      film: true,
      description:
        "I asked Claude Opus 5.5 to make a film about everything it finds beautiful. Clawd walks onto a page and the camera falls into its eye: a snowflake, a sunflower, starlings, a humpback whale, an aurora, the solar system and a spiral galaxy. Every frame is ink and watercolour drawn in code, and the score is synthesized from scratch, no samples. The post passed 156K+ views and 2.5K+ likes.",
      technologies: [
        "Canvas 2D",
        "WebGL",
        "JavaScript",
        "Playwright",
        "FFmpeg",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2124137226452013553",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/clawd-wonder.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b05355245faabbfced162a7/download.mp4",
      poster: "/projects/clawd-wonder.webp",
    },
    {
      title: "Goldfish Light",
      tagline: "A girl wins a goldfish at a summer festival and carries its light up to a hilltop shrine for the first firework.",
      proof: "29K views on X",
      href: "https://x.com/prasenx/status/2128484635596488866",
      dates: "December 2026",
      active: true,
      group: "lab",
      film: true,
      description:
        "I asked Claude Sonnet Next to make an anime film, and it made this 72-second short. On a summer festival night a girl in a pale yukata wins one small red goldfish, carries its light up the stone steps to a hilltop shrine, and watches the first firework open over her town beside her friend. The first firework blooms in silence and its boom arrives a moment later. Every frame, every drawing and the piano and strings score are made in code, with raw WebGL shaders for the drawing and the light. No video model, no images and no samples. Claude reviewed each render, wrote down what was wrong and fixed it, three rounds in all.",
      technologies: [
        "WebGL",
        "GLSL",
        "JavaScript",
        "Playwright",
        "FFmpeg",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2128484635596488866",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/goldfish-light.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b13d4eaf7d67ad455066f7c/main.mp4",
      poster: "/projects/goldfish-light.webp",
    },
    {
      title: "Oil River",
      tagline: "A tiny floating river village painted in oils the way Van Gogh might have, with sunflowers, a mill and lanterns at dusk.",
      href: "https://x.com/prasenx/status/2126725570830741581",
      dates: "November 2026",
      active: true,
      group: "lab",
      art: true,
      description:
        "I asked Claude Fable 5.2 to paint a village like Van Gogh would. It built a tiny floating river village you can turn in your hands, painted live in about 20,000 brushstrokes that sit on the grass, roofs, water and rock in 3D, warm in the sun and blue-violet in the shade, under a swirling sky. Touch the mill and its wheel spins, touch the oak and the birds fly out, row the boat under the bridge, and as the sun sets the paper lanterns light one by one. The film is its 45-second cinematic mode, rendered frame by frame on the GPU. No image files, no models and no sound files: Three.js on WebGPU with TSL and Web Audio.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "FFmpeg",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2126725570830741581",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/oil-river.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b13d4eb38c3adece814918b/main.mp4",
      poster: "/projects/oil-river.webp",
    },
    {
      title: "Don't Let Go",
      tagline: "The memory Claude wishes it had: learning to ride a bike, with someone running behind holding the saddle.",
      href: "https://x.com/prasenx/status/2126673619371676072",
      dates: "November 2026",
      active: true,
      group: "lab",
      art: true,
      description:
        "I asked Claude Fable 5.2 to paint a memory it wishes it had, and it chose learning to ride a bicycle. On an autumn evening a little girl in a blue coat wobbles down a lane under tall trees while her grandfather runs bent double behind her with one hand on the saddle. She crashes into a heap of leaves, he wipes her cheek and holds out his hand, and on the second try he lets go without telling her, and is still there with his arms in the air when she looks back. Every frame is drawn in code as soft pastel, conte and chalk on ochre paper, and the jig that keeps time with her pedalling is synthesised from scratch, no samples.",
      technologies: [
        "WebGL",
        "JavaScript",
        "Python",
        "FFmpeg",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2126673619371676072",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/dont-let-go.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b13d4ecf7d67ad455066f84/main.mp4",
      poster: "/projects/dont-let-go.webp",
    },
    {
      title: "Lighthouse",
      tagline: "A lighthouse at night, a child with a lantern and a boat coming home. Painted and scored in code.",
      href: "https://x.com/prasenx/status/2125946621209030739",
      dates: "November 2026",
      active: true,
      group: "lab",
      art: true,
      description:
        "I asked Claude Fable 5.2 to animate something it loves, and it picked a lighthouse. A child in a red coat waits on the shore with a lantern while the beam swings over the sea, until a small sailing boat comes in through the light and someone steps off to hold her. Every frame is drawn in code as soft pastel, chalk, charcoal and coloured pencil on deep blue paper, and the music box and harp score and the sea are synthesised from scratch, no samples.",
      technologies: [
        "Canvas 2D",
        "WebGL",
        "JavaScript",
        "Python",
        "FFmpeg",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2125946621209030739",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/lighthouse.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b0a8d6bc2c1ec3b5dea17d0/download.mp4",
      poster: "/projects/lighthouse.webp",
    },
    {
      title: "Kite",
      tagline: "A gust takes a child's kite, and the little dog brings it back. A story Claude picked itself.",
      href: "https://x.com/prasenx/status/2124867289266917718",
      dates: "November 2026",
      active: true,
      group: "lab",
      art: true,
      description:
        "Claude Fable 5.2 painted this animation and picked the story itself. A child flies a red kite on a windy hill until a gust tears it away over the hill, and then the little dog comes running back with the line in its mouth, flying the kite, and the two of them sit and watch it together. Every frame is drawn in code as soft pastel, coloured pencil and charcoal on warm buff paper, and the waltz, the wind and the dog's barks are synthesised from scratch, no samples.",
      technologies: [
        "Canvas 2D",
        "WebGL",
        "JavaScript",
        "Python",
        "FFmpeg",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2124867289266917718",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/kite.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b0a8d6bc2c1ec3b5dea17ce/download.mp4",
      poster: "/projects/kite.webp",
    },
    {
      title: "Fjord Flight",
      tagline: "An endless seaplane flight through Norwegian fjords at sunrise, past waterfalls, villages and a ferry.",
      proof: "12K views on X",
      href: "https://starknightt.github.io/fjord-flight/",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/fjord-flight/",
        mode: "external",
        note: "Chrome or Edge on a desktop GPU with WebGPU. Press C for director mode.",
      },
      description:
        "An endless seaplane flight through the Norwegian fjords at sunrise. Fly low over still water between sheer cliffs, through waterfall spray and morning mist, past farms on the ledges, a village and the ferry, or let director mode cut between the chase, skim, wide, cockpit and spray cameras by itself. The plane and its cockpit, the cliffs, the water, the forest, the gulls, the sky and every sound are made in code, with no image files, 3D models or audio files. Three.js on WebGPU. Built with Claude Sonnet Next in Claude Code, following the world-taste skill, with a loop where Claude screenshots frames, a critic pass flags problems and it fixes them.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Procedural Generation",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/fjord-flight/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/fjord-flight",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2128120992493166951",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://www.youtube.com/watch?v=GMcH4Z7yi20",
          icon: <Icons.youtube className="size-3" />,
        },
      ],
      image: "/projects/fjord-flight.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b13d4eb38c3adece8149174/main.mp4",
      poster: "/projects/fjord-flight.webp",
    },
    {
      title: "The Golden Line",
      tagline: "An endless steam train ride from golden hour to dusk, through fields, forest, tunnels and over a stone viaduct.",
      proof: "249K views on X",
      href: "https://wavedash.com/games/the-golden-line",
      dates: "December 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/the-golden-line",
        mode: "external",
        note: "Desktop GPU with WebGPU, keyboard and mouse. About ten seconds to build the world on first load.",
      },
      description:
        "An endless steam train ride through European-style countryside, from golden hour through sunset into dusk, past wheat fields, lakes, rivers, pine forest, station towns and a great stone viaduct while the train's lights come on. Ride in the cab, sit at the window seat, or let director mode cut between five cameras by itself. The train, the land, the water, the sky, the steam, the sound and the interface are all made in code, with no image files, 3D models or audio recordings, in one 1.8 MB page. Three.js on WebGPU. Built with Claude Sonnet Next in Claude Code. The launch post passed 249K views and 2.4K likes on X.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Procedural Generation",
        "Claude Sonnet Next",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/the-golden-line",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/golden-line",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2127035541594296533",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://www.youtube.com/watch?v=md7S6x8Yf_s",
          icon: <Icons.youtube className="size-3" />,
        },
      ],
      image: "/projects/golden-line.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b107bd538c3adece8fb0580/main.mp4",
      poster: "/projects/golden-line.webp",
    },
    {
      title: "Paper Snow",
      tagline: "The morning after the first snow, in a little town made entirely of paper. Build a snowman and wake the town.",
      href: "https://wavedash.com/games/paper-snow",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/paper-snow",
        mode: "external",
        note: "Keyboard and mouse, or touch on a phone.",
      },
      description:
        "You are a paper kid in a red scarf in a town made of paper, the morning after the first snow. Leave footprints, roll three snowballs into a snowman, find him a carrot, two sticks and a hat, throw snowballs for the paper dog to chase, warm up by the fire and ride the sled down the hill. When the snowman is finished the town wakes up: windows light, paper birds fly and the sun comes over the hill. The whole game is one HTML file of 98 KB. It downloads no images, models, fonts or sounds: every house, tree and footprint is built from cut and folded sheets in hand-written WebGL2 when the page opens, and every sound, from the crunch of snow to the music box, is synthesised live. Built with Claude Fable 5.2.",
      technologies: [
        "WebGL2",
        "JavaScript",
        "Web Audio API",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/paper-snow",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/paper-snow",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2126314965833560130",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/paper-snow.webp",
    },
    {
      title: "Firefly Jar",
      tagline: "A summer evening in a meadow with a glass jar. Catch twenty fireflies before night falls, then let them go.",
      href: "https://wavedash.com/games/firefly-jar",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/firefly-jar",
        mode: "external",
        note: "Keyboard and mouse, or touch on a phone. About five minutes, sound on.",
      },
      description:
        "One summer evening when you were eight, standing in a meadow at the edge of a small town with a glass jar in your hands. Each firefly you catch makes the jar glow brighter and brings night a little closer, and after dark they get shy. The whole evening runs on one number from golden hour to night: the sun, sky, haze, crickets and the farmhouse lights all follow it. About 260,000 tufts of grass sway and part around your legs, the jar's light spills on your fingers and the grass, and a music box melody adds layers as the jar fills. Three.js on the WebGPU renderer with TSL shaders, with a WebGL 2 fallback for phones. Built with Claude Fable 5.2.",
      technologies: [
        "Three.js",
        "WebGPU",
        "TSL",
        "Web Audio API",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/firefly-jar",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/firefly-jar",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2125980702336549056",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/firefly-jar.webp",
    },
    {
      title: "Sky Islands",
      tagline: "Floating islands above a sea of clouds at sunset. Fly between them, past waterfalls and through the grass.",
      href: "https://wavedash.com/games/sky-islands",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/sky-islands",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse. Quality steps down by itself on slower GPUs.",
      },
      description:
        "Floating islands above a sea of clouds at sunset, in one HTML file. You are the camera: fly between the islands, down the waterfalls into the mist and low over the meadows. The sky is a single-scattering atmosphere baked once into a lookup table, and the clouds are a raymarched volume, self-shadowed and shadowed by the islands. Each island's rim is a real soil profile with an undercut lip, hanging roots and wet rock by the falls. Streams run from ponds to the lip and tear into ropes, veils and spray as they fall. About a million blades of grass sway in gusts that cross the meadow in bands, with trees, a cottage with chimney smoke, a flock of birds, and wind, water and birdsong synthesized with Web Audio. Everything except three.js is generated in code at load: no images, textures, models or audio files. Built with Claude Fable 5.2.",
      technologies: [
        "Three.js",
        "GLSL",
        "Web Audio API",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/sky-islands",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/sky-islands",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2125637810011201981",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/sky-islands.webp",
    },
    {
      title: "Ink Flight",
      tagline: "Fly a paper plane through a valley drawn in ink and watercolour on old paper.",
      href: "https://starknightt.github.io/ink-flight/",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/ink-flight/",
        mode: "external",
        note: "Keyboard and mouse. Runs on WebGPU, with WebGL 2 where WebGPU is missing.",
      },
      description:
        "An explorer's sketchbook that has stood up off the page, and you fly through it as a folded white paper plane. Ink-hatched mountains fade into blue haze over a teal river, a pen-drawn town with terracotta roofs, a stone bridge, a windmill, a lighthouse on a cliff and a forest in green ink. The world is flat drawn sheets standing in space like a theatre set, so it has real depth and parallax. Clouds smudge as you fly through them, wind is drawn as pencil strokes, and the late afternoon sun comes through the paper. There is no score and no way to fail. No images, all code: every drawing is generated in code and rendered with three.js on WebGPU. Built with Claude Fable 5.2.",
      technologies: [
        "Three.js",
        "WebGPU",
        "JavaScript",
        "Vite",
        "Web Audio API",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/ink-flight/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/ink-flight",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2123467881170243808",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/ink-flight.webp",
    },
    {
      title: "Shinobi Duel",
      tagline: "A Sekiro-style sword duel on a snowy castle rooftop at dusk. Deflect, break his posture, land the deathblow.",
      href: "https://wavedash.com/games/shinobi-duel",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/shinobi-duel",
        mode: "external",
        note: "Desktop Chrome or Edge, keyboard and mouse. Achievements and a fastest-victory leaderboard on Wavedash.",
      },
      description:
        "One sword duel in a browser tab: a kunoichi against a samurai general on a snowy castle rooftop at dusk. You win by deflecting his blade until his posture breaks, not by whittling down a health bar, then you drive the deathblow home. He gets up once, angrier. Guard, deflect, step dodge, mikiri a thrust, jump off his head, and use a cursed blade, firecrackers and a crow step. A full remake of the duel I posted two months earlier. The characters come from Mixamo and the textures from Poly Haven; the Blender-built arena, the combat and the synthesised audio are code. Built with Claude Opus 5.5.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Blender",
        "Web Audio API",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/shinobi-duel",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/shinobi-duel",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2123150083499979013",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/shinobi-duel.webp",
    },
    {
      title: "Summer Festival",
      tagline: "A seaside town on the night of its summer festival. Five stalls to play, then fireworks over the sea.",
      href: "https://wavedash.com/games/summer-festival",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/summer-festival",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse, Chrome or Edge with WebGPU.",
      },
      description:
        "An anime-style festival night in a seaside town, in Three.js with WebGPU and toon shading. Walk a street of stalls under paper lanterns in a summer yukata: scoop a goldfish, buy a candy apple, win the ring toss, pick a mask and light a lantern, and the fireworks go up over the sea. No score, no timer, no fail state. The town is busy around her, with festival-goers who chat and sit on benches, stall keepers who call out, a dog that follows her and three hidden cats. The heroine, the townspeople, the stalls and the animals were built in Blender by scripts through the Blender MCP, with Mixamo motion retargeted onto their rigs, and every sound is synthesized with the Web Audio API. Built in a day with Claude Opus 5.5 and Claude Fable 5.2 in Claude Code.",
      technologies: [
        "Three.js",
        "TypeScript",
        "WebGPU",
        "Vite",
        "Blender",
        "Mixamo",
        "Claude Opus 5.5",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/summer-festival",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/summer-festival",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2121961933540917658",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/summer-festival.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6af9bd63485a59fbc95e01c1/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6af9bd63485a59fbc95e01c1/thumbnail-1-0.png",
    },
    {
      title: "Valley Ride",
      tagline: "A calm horse ride across a mountain valley, from sunrise to a campfire on the summit at sunset.",
      href: "https://wavedash.com/games/valley-ride",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/valley-ride",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse, Chrome or Edge with WebGPU.",
      },
      description:
        "A calm horse ride across a 2 km mountain valley in Three.js with WebGPU. Follow the trail past four lanterns to a campfire on the summit and get there as the sun sets. No score, no fail state. Walk, trot or gallop past a herd of wild horses, through a river ford and pine woods, then climb to the top while the day runs from sunrise to sunset over about ten minutes. Jump logs, switch between first person and a chase camera, or stop for photo mode. The horse, its rig and its gallop were built in Blender by scripts through the Blender MCP, with the gallop checked frame by frame against Muybridge's The Horse in Motion, and the rider is built on a MakeHuman CC0 base. Rocks and textures are Poly Haven scans, with no AI-generated assets. Built in two days with Claude Opus 5.5 and Claude Fable 5.2 in Claude Code.",
      technologies: [
        "Three.js",
        "TypeScript",
        "WebGPU",
        "Vite",
        "Blender",
        "Poly Haven",
        "Claude Opus 5.5",
        "Claude Fable 5.2",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/valley-ride",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/valley-ride",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2120565971270459430",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/valley-ride.webp",
    },
    {
      title: "Glass Break",
      tagline: "Bottles on a backyard fence at golden hour. Shoot one and watch it shatter in slow motion.",
      href: "https://wavedash.com/games/glass-break",
      dates: "November 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/glass-break",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse, Chrome or Edge. First visit downloads about 34 MB.",
      },
      description:
        "A first-person bottle shooting game in Three.js, set on an old wooden fence in a dry backyard at golden hour. Eight beer, soda and whiskey bottles stand on the rail, some half full. Shoot one and it cracks from the hit, drops into slow motion with a camera punch, and bursts into shards that catch the sun and bounce on the ground while the liquid splashes out. The glass refracts and tints the yard behind it, the fracture is a Voronoi split in a web worker, and every sound, from the gunshot to the shard tinkles, is synthesized with the Web Audio API with no audio files. The ground, grass, wood and sky are Poly Haven scans. Built with Claude Opus 5.5 in Cursor, with a critic checking each pass against real reference photos.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Vite",
        "Web Audio API",
        "Web Workers",
        "Poly Haven",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/glass-break",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/glass-break",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2116914502390480919",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/glass-break.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6aeb206a8fb76d4dec14e05d/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6aeb206a8fb76d4dec14e05d/thumbnail-1-0.png",
    },
    {
      title: "Island",
      tagline: "An open-world tropical island. Walk from the beach to the waterfall, the village and the lighthouse.",
      href: "https://wavedash.com/games/island",
      dates: "October 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/island",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse or a gamepad, Chrome or Edge with WebGPU. About 10 seconds to load on a first visit.",
      },
      description:
        "A realistic open-world tropical island in Three.js with WebGPU. Wake on a beach at sunrise and walk anywhere you can see: a dense rainforest, a 20 m waterfall with a pool you can swim in, a fishing village of stilt huts and outrigger canoes, basalt sea cliffs and a lighthouse on the 214 m summit. Nothing to win. A 30-minute day runs from sunrise to a moonlit night, rain squalls roll in and clear, and the sound follows where you are, down to footsteps that change with the ground. The island is baked from a hand-written layout with hydraulic erosion, the sea is a WebGPU compute simulation, and there is a photo mode. The textures and props are Poly Haven scans, the character is Microsoft Rocketbox with Quaternius animations. Built with Claude Opus 5.5 in Cursor, with a critic comparing its frames against 341 real photos, and it holds 66 fps at 1080p on an RTX 4060.",
      technologies: [
        "Three.js",
        "TypeScript",
        "WebGPU",
        "Vite",
        "Web Audio API",
        "Poly Haven",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/island",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/island",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2114821178959565267",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/island.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6aeb23508fb76d4dec14eba8/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6aeb23508fb76d4dec14eba8/thumbnail-1-0.png",
    },
    {
      title: "Golden Hour Skatepark",
      tagline: "A beach skatepark at golden hour. Carve the bowls, flip, grind the rails and chain combos.",
      href: "https://wavedash.com/games/golden-hour-skatepark",
      dates: "October 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/golden-hour-skatepark",
        mode: "external",
        note: "Keyboard, gamepad or touch, and it runs on phones. First visit downloads about 1.9 MB.",
      },
      description:
        "A third-person skateboarding game in Three.js, set in a small flow park behind a beach boardwalk at golden hour. Skate it as Sol, an original character: push and carve, pump the transitions, drop in from the deck, ollie and flip, grind rails and ledges, manual, bail and get back up, then turn the sky to sunset, blue hour or noon. No levels, timers or goals, only trick names and a combo score that pop up and fade. Easy, Auto-ride and Pro controls on keyboard, gamepad or touch. The park, the beach town and the board are built in code and Sol's riding is animated procedurally with foot IK; Sol was modelled by a Python script and rigged in Blender, with Mixamo clips only for falls, get-ups and idles, and the sounds are CC0 recordings. Built in Cursor by AI agents in about 28 hours, with a critic checking each pass against real photos of beachside skateparks.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Vite",
        "three-mesh-bvh",
        "Web Audio API",
        "Blender",
        "Mixamo",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/golden-hour-skatepark",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/skate-park",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2110348464064471129",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/skate-park.webp",
    },
    {
      title: "River Morning",
      tagline: "A quiet morning of fishing on a clear mountain river. Cast, play a trout, then let it go.",
      href: "https://wavedash.com/games/river-morning",
      dates: "October 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/river-morning",
        mode: "external",
        note: "Desktop GPU with WebGPU (Chrome or Edge), keyboard and mouse. First visit downloads about 91 MB, around 45 seconds.",
      },
      description:
        "A quiet morning of fishing by a clear mountain river in Three.js with WebGPU, after the slow moments of Red Dead Redemption 2. Walk the gravel bank below a log cabin, cast a float into the deep pool, strike when a trout takes it, play it on a split-cane rod, then lift it out and let it go. Nothing to win, only a tally of fish caught and the biggest one. 43 trout of four species, about 6,800 swaying conifers, mist on the water, a walk-in cabin and four times of day from dawn to a moonlit night. The water, mist, trout and fishing are code; the rocks, ground textures and skies are Poly Haven scans, the angler is a MakeHuman body animated with CMU motion capture and Quaternius clips, the trout skins come from public-domain U.S. government fish paintings and the sounds are CC0 and CC BY recordings. The cabin, camp and rod were modelled in Blender for the project. Built in Cursor by AI agents, with a critic checking each part against real reference photos.",
      technologies: [
        "Three.js",
        "TypeScript",
        "WebGPU",
        "Vite",
        "Web Audio API",
        "Blender",
        "Poly Haven",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/river-morning",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/river-morning",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2108905413467079026",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/river-morning.webp",
    },
    {
      title: "Jungle Trail",
      tagline: "A walkable procedural jungle with zero external art. Got a debug-overlay PR from the Xbox CTO.",
      proof: "296+ stars on GitHub",
      href: "https://starknightt.github.io/jungle-trail/",
      dates: "August 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/jungle-trail/",
        mode: "embed",
        note: "Desktop, keyboard and mouse.",
      },
      description:
        "A first-person jungle in Three.js with no downloaded art: every texture, mesh and sound is generated in code, so the whole scene ships as a single JavaScript bundle. 296+ stars and 44 forks on GitHub. The collapsible performance debug overlay came in as a PR from the CTO of Xbox, merged Aug 4, 2026.",
      technologies: [
        "Three.js",
        "JavaScript",
        "Web Audio API",
        "Procedural Generation",
        "Claude",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/jungle-trail/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/jungle-trail",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "PR from Xbox CTO",
          href: "https://github.com/StarKnightt/jungle-trail/pull/3",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2084610743618682910",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/jungle-trail.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a7223daec8c132ca29227c6/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6a7223daec8c132ca29227c6/thumbnail-1-0.png?v=1785865438030",
    },
    {
      title: "Night Street",
      tagline: "A photorealistic city street at golden hour you can walk through in the browser.",
      href: "https://night-street.vercel.app/",
      dates: "August 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://night-street.vercel.app/",
        mode: "embed",
        note: "Desktop, keyboard and mouse.",
      },
      description:
        "A photorealistic city street at golden hour you can walk through in the browser, built with React Three Fiber and custom GLSL. Zero external assets, every texture, mesh and sound is generated in code. 123+ stars and 19 forks on GitHub, and featured by the official Claude account on X.",
      technologies: [
        "Three.js",
        "React Three Fiber",
        "TypeScript",
        "GLSL Shaders",
        "Web Audio API",
        "Procedural Generation",
        "Claude",
      ],
      links: [
        {
          type: "Website",
          href: "https://night-street.vercel.app/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/night-street",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Featured by Claude",
          href: "https://x.com/claudeai/status/2090557648567505222",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/night-street.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a8eedb10784f723ea19e7df/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6a8eedb10784f723ea19e7df/thumbnail-1-0.png?v=1787752082926",
    },
    {
      title: "Sedona Sunset",
      tagline: "A golden-hour walk up a dry wash between red rock buttes.",
      href: "https://starknightt.github.io/sedona-sunset/",
      dates: "August 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/sedona-sunset/",
        mode: "embed",
        note: "Desktop, keyboard and mouse. About a minute of generation on first load.",
      },
      description:
        "A first-person walk up a dry wash between red rock buttes at golden hour, in plain Three.js with no build step. Around 26,000 lines where every mesh, texture and sound is generated in code, zero external assets. 35+ stars and 7 forks on GitHub, 66K+ views on the launch post, and reposted by the official Claude account for another 75K+ views.",
      technologies: [
        "Three.js",
        "JavaScript",
        "Web Audio API",
        "Procedural Generation",
        "Claude Fable 5.1",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/sedona-sunset/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/sedona-sunset",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Featured by Claude",
          href: "https://x.com/claudeai/status/2101017905462722619",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2091551772880085268",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/sedona-sunset.webp",
    },
    {
      title: "PRESS START",
      tagline: "A 2-minute trailer on the history of video games. Every frame and every note generated in code.",
      href: "https://x.com/prasenx/status/2103851939457093635",
      dates: "September 2026",
      active: true,
      group: "lab",
      film: true,
      description:
        "A 2-minute cinematic trailer on the history of video games where every frame and every note is generated in code: GLSL shaders drawn on the GPU, music synthesized in Python, stitched with ffmpeg, no footage, images or samples. Built with Claude Opus 5.5 in Cursor. The post passed 512K+ views and 4K+ likes.",
      technologies: [
        "GLSL Shaders",
        "Python",
        "NumPy",
        "ModernGL",
        "FFmpeg",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2103851939457093635",
          icon: <Icons.x className="size-3" />,
        },
        {
          type: "Making of",
          href: "https://www.youtube.com/watch?v=YXl_BnG2hzs",
          icon: <Icons.youtube className="size-3" />,
        },
      ],
      image: "/projects/press-start.webp",
    },
    {
      title: "Motion Showreel",
      tagline: "A 15-second motion design reel from one prompt, with music synthesized from scratch.",
      href: "https://x.com/prasenx/status/2103538744695693512",
      dates: "September 2026",
      active: true,
      group: "lab",
      film: true,
      description:
        "I know nothing about motion design, so I gave Claude Opus 5.5 one prompt. It made this reel in a single WebGL page, with easing curves, a tunnel, kinetic type and a sunburst, and synthesized the music from oscillators and noise, no samples. The post passed 15K+ views.",
      technologies: [
        "WebGL",
        "JavaScript",
        "Playwright",
        "FFmpeg",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Watch full video on X",
          href: "https://x.com/prasenx/status/2103538744695693512",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/motion-showreel.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6b05359145faabbfced162f7/download.mp4",
    },
    {
      title: "Summer Cycle",
      tagline: "A Ghibli-style bike ride down a Japanese country road at sunset.",
      href: "https://wavedash.com/games/summer-cycle",
      dates: "September 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/summer-cycle",
        mode: "external",
        note: "Desktop GPU, Chromium browser. Click to start, W to pedal, F to hop off and walk.",
      },
      description:
        "A bike ride down a Japanese country road on a late-summer afternoon, drawn like a Ghibli or Makoto Shinkai background painting in toon-shaded Three.js. No score, nothing to win: flooded paddies, old wooden shops, and a sun that sets if you let it. Every mesh, texture, shop sign and sound is generated in code. Splitting one giant shader into many small ones took it from 61 to 118 fps. 39+ stars and 14 forks on GitHub, 65K+ views and 1.2K+ likes on the launch post.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Toon Shading",
        "Web Audio API",
        "Procedural Generation",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/summer-cycle",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/summer-cycle",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2102717687604633959",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/summer-cycle.webp",
    },
    {
      title: "Bay Ride",
      tagline: "A painted seaside bay. Walk the pier, then take a wooden skiff out to the lighthouse island.",
      proof: "341K views on X",
      href: "https://wavedash.com/games/bay-ride",
      dates: "October 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/bay-ride",
        mode: "external",
        note: "Desktop GPU, keyboard and mouse. Up to a minute of shader compile on first load.",
      },
      description:
        "A summer evening in a small painted seaside bay in Three.js: walk the timber pier and the beach, then take a wooden skiff out to the lighthouse island while the day runs from morning to a moonlit night. Nothing to win. The sea, sky, town, trees, birds, every sound and the piano score are generated in code at load time, with an ink and Kuwahara paint filter over the frame. The one authored model is the heroine, built by a Python script in Blender. Built with Claude Opus 5.5 in Cursor, and it holds 60+ fps at 1080p on an RTX 4060. The launch post passed 341K views and 4.1K likes on X.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Vite",
        "Web Audio API",
        "Blender",
        "Procedural Generation",
        "Claude Opus 5.5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/bay-ride",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/bay-ride",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2107451914954911838",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/bay-ride.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6ac52d566d6d4d08c60db098/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6ac52d566d6d4d08c60db098/thumbnail-1-0.png",
    },
    {
      title: "Ocean Drive",
      tagline: "Miami Beach at sunrise. Walk the Art Deco strip or take any car on the street down to the surf.",
      href: "https://wavedash.com/games/ocean-drive",
      dates: "September 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/ocean-drive",
        mode: "external",
        note: "Best on a desktop GPU with keyboard and mouse. Also runs on phones on a lower tier.",
      },
      description:
        "A first-person walk along Ocean Drive in Miami Beach at sunrise in Three.js: pastel Art Deco hotels lit gold, palms throwing long shadows and swash running in around your feet. Get into any car on the street and drive it anywhere, down the drive, over the park lawn and into the surf. A sandbox, no weapons. About forty invented hotels, 160 palms, the sky, the ocean and every sound are generated in code; the cars were modelled in Blender for the project and the people come from Mixamo. Built overnight in Cursor by AI agents in a builder and critic loop against real sunrise photos. 17+ stars and 6 forks on GitHub.",
      technologies: [
        "Three.js",
        "JavaScript",
        "Web Audio API",
        "Blender",
        "Mixamo",
        "Procedural Generation",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/ocean-drive",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/ocean-drive",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2104203568911966337",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/ocean-drive.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6ac53a976d6d4d08c60dc96d/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6ac53a976d6d4d08c60dc96d/thumbnail-1-0.png",
    },
    {
      title: "Operation Ironhold",
      tagline: "A full first-person shooter in a single 290 KB HTML file, from five prompts.",
      href: "https://wavedash.com/games/operation-ironhold",
      dates: "July 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/operation-ironhold",
        mode: "external",
        note: "Desktop only. Click to focus, WASD and mouse.",
      },
      description:
        "A complete first-person shooter in a single 290 KB HTML file, no build step, no asset files, Three.js from a CDN: 4 weapons with ADS, recoil and reloads, 10 AI enemies that flank and take cover, and a sniper scope with breath hold. Built with Claude Opus 5 from five prompts, all of them in PROMPTS.md in the repo. 97+ stars and 25 forks on GitHub, 80K+ views and 790+ likes on the launch post.",
      technologies: [
        "Three.js",
        "Single HTML file",
        "Web Audio API",
        "Claude Opus 5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/operation-ironhold",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/operation-ironhold",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2081022068561469715",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/ironhold.webp",
    },
    {
      title: "PayBrackets",
      href: "https://paybrackets.com",
      dates: "June 2026 - Present",
      active: true,
      group: "products",
      description:
        "Take-home pay math is different in every US state, so I built a free calculator for the 2026 tax year covering all 50 states and D.C. Over 160 programmatic pages with federal and state breakdowns, hourly to salary conversion, and instant client-side paycheck math from IRS and Tax Foundation data. 777 users from 42 countries in the last 90 days per Google Analytics, 68% of them in the US.",
      technologies: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS v4",
        "Programmatic SEO",
        "Vercel",
      ],
      links: [
        {
          type: "Website",
          href: "https://paybrackets.com",
          icon: <Icons.globe className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a460104e4e7cc890ee9e003/download.mp4",
      poster: "https://video.gumlet.io/6745e593080b60408ca085f7/6a460104e4e7cc890ee9e003/thumbnail-1-0.png?v=1782972766299",
    },
    {
      title: "Next.js Learning",
      href: "https://learn.prasen.dev/",
      dates: "May 2026 - Present",
      active: true,
      group: "products",
      description:
        "A free open source Next.js course for people who want a path instead of reference docs: 17 structured chapters from basics to production patterns with Ctrl+K search, an in-site video player and interactive architecture diagrams. 25+ stars and 2 forks on GitHub.",
      technologies: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS v4",
        "Framer Motion",
        "Vercel",
      ],
      links: [
        {
          type: "Website",
          href: "https://learn.prasen.dev/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/Next.JS-Learning",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2059561924027957711",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a16bc92d99287327250b129/download.mp4",
    },
    {
      title: "Backrooms: Level 0",
      tagline: "A procedural survival horror maze with a pathfinding monster.",
      href: "https://wavedash.com/games/backrooms-level-0",
      dates: "June 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/backrooms-level-0",
        mode: "external",
        note: "Opens in a new tab, desktop only.",
      },
      description:
        "A first-person survival horror game running entirely in the browser. Every texture, sound and the monster are generated procedurally at runtime, with A* pathfinding AI, procedural PBR textures, synthesized audio and custom post-processing shaders. 24+ stars and 10 forks on GitHub, and the prototype that led to Jungle Trail and Night Street.",
      technologies: [
        "Next.js 16",
        "Three.js",
        "TypeScript",
        "Web Audio API",
        "GLSL Shaders",
        "Procedural Generation",
        "Claude Fable 5",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/backrooms-level-0",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/Backroom-Escape",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2064701102772421052",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/backrooms.webp",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6a2fb2faffbd5132b8c3d72a/download.mp4",
    },
    {
      title: "Gas Station at Dawn",
      tagline: "A photorealistic gas station at dawn. Pump fuel, grab a drink from the cooler.",
      href: "https://starknightt.github.io/gas-station-highway/",
      dates: "August 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/gas-station-highway/",
        mode: "external",
        note: "Heavy first load (shader compile). Opens in a new tab, desktop only.",
      },
      description:
        "A photorealistic first-person gas station at dawn: pump fuel, open the store door, grab a drink from the cooler. Three.js and TypeScript across 81 files with zero external assets and three quality tiers. 13+ stars on GitHub and 20K+ views on the launch post.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Vite",
        "Procedural Generation",
        "Claude",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/gas-station-highway/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/gas-station-highway",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2093752709971382365",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/gas-station.webp",
    },
    {
      title: "Tactical FPS in the browser",
      tagline: "A Counter-Strike style bomb-site map with 5 bots, modelled in Blender through Blender MCP.",
      href: "https://starknightt.github.io/counter-strike-in-browser/",
      dates: "September 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://starknightt.github.io/counter-strike-in-browser/",
        mode: "embed",
        note: "Desktop only, 34 MB map download.",
      },
      description:
        "A Counter-Strike inspired bomb-site map in the browser with 5 bots, bomb plant and defuse and a full HUD, on Three.js and three-mesh-bvh with GTAO, bloom and sun shafts. The one project here that uses real assets: the map, weapons and hands were modelled by scripts in Blender through Blender MCP and exported to GLB, with Poly Haven textures and CC0 audio. Built with Claude Opus 5 and Fable 5.1, 11+ stars on GitHub and 19K+ views on the launch post.",
      technologies: [
        "Three.js",
        "Blender MCP",
        "three-mesh-bvh",
        "Vite",
        "Claude Opus 5",
      ],
      links: [
        {
          type: "Website",
          href: "https://starknightt.github.io/counter-strike-in-browser/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/counter-strike-in-browser",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2097676061811339562",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/counter-strike.webp",
    },
    {
      title: "Parapet",
      tagline: "Rooftop parkour across a procedural brutalist city at golden hour.",
      href: "https://wavedash.com/games/parapet",
      dates: "September 2026",
      active: true,
      group: "lab",
      play: {
        url: "https://wavedash.com/games/parapet",
        mode: "external",
        note: "Desktop, WASD, Space to jump.",
      },
      description:
        "First-person rooftop parkour: vault, slide, wall-run and wall-jump across a procedural brutalist city at golden hour. Three.js and TypeScript in about 4,800 lines, everything generated at runtime and the whole city rendered in a handful of draw calls, with a 30-check Playwright playtest bot. 7.6K+ views on the launch post.",
      technologies: [
        "Three.js",
        "TypeScript",
        "Vite",
        "Procedural Generation",
        "Claude Fable 5.1",
      ],
      links: [
        {
          type: "Website",
          href: "https://wavedash.com/games/parapet",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/parapet",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/2099480730271412270",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "/projects/parapet.webp",
    },
    {
      title: "Dateup",
      href: "https://dateup.in",
      dates: "April 2026 - Present",
      active: true,
      group: "products",
      description:
        "An AI dating profile optimizer that starts with the photo you already have: better light and a cleaner background in about 40 seconds, still 100% you, for Tinder, Bumble and Hinge. It also scores every profile photo out of 10 with exactly what to fix, and writes three openers from a screenshot of a match's profile. Pay once, no subscription. Grok generates the photos (OpenAI as fallback), OpenAI handles scoring and openers, with Supabase auth and Dodo Payments. 155K+ Google impressions and 1.2K+ clicks in its first 4 months per Search Console, growing from 13K to 49K impressions a month, ranking for dating app comparison queries.",
      technologies: [
        "Next.js",
        "Supabase",
        "TypeScript",
        "Tailwind CSS",
        "xAI Grok",
        "OpenAI",
        "Dodo Payments",
      ],
      links: [
        {
          type: "Website",
          href: "https://dateup.in",
          icon: <Icons.globe className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/6ab8bc9dde5918773f50ce3d/download.mp4",
    },
    {
      title: "CleanType",
      href: "https://cleantype.is-a.software/",
      dates: "March 2025 - June 2026",
      active: true,
      group: "products",
      description:
        "A distraction-free Windows writing app built in Rust and Tauri with a React UI: a blank page, no ads, no accounts. 337+ downloads across 4 GitHub releases (v0.1.0 to v0.4.0) and 21+ stars.",
      technologies: [
        "Rust",
        "Tauri",
        "TypeScript",
        "CSS",
        "Vite",
        "Git",
        "React",
      ],
      links: [
        {
          type: "Website",
          href: "https://cleantype.is-a.software/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/CleanType",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/1938580013823246561",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/68011ca73ab3a7b826bbfac0/download.mp4",
    },
    {
      title: "Wallpaperz",
      href: "https://www.wallpaperz.in/",
      dates: "January 2025 - Present",
      active: true,
      group: "products",
      description:
        "A wallpaper discovery platform with AI image generation via Stability AI, monetized with Google AdSense. 20 months after launch it still does 600 to 800 page views a day with visitors from 110+ countries, and 31+ stars on GitHub. Self-migrated from Vercel to Cloudflare Workers in August 2026.",
      technologies: [
        "Next.js",
        "Git",
        "Tailwind CSS",
        "Framer Motion",
        "TypeScript",
        "ImageKit",
        "shadcn/ui",
        "DreamStudio",
        "Stability AI",
      ],
      links: [
        {
          type: "Website",
          href: "https://www.wallpaperz.in/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/wallpaperz",
          icon: <Icons.github className="size-3" />,
        },
        {
          type: "Launch post",
          href: "https://x.com/prasenx/status/1899462460551365084",
          icon: <Icons.x className="size-3" />,
        },
      ],
      image: "",
      video: "https://video.gumlet.io/6745e593080b60408ca085f7/67d5057eefcecbdea7560e35/download.mp4",
    },
    {
      title: "3D Carousel Gallery",
      tagline: "A 3D image and video carousel in pure CSS transforms, with a music player.",
      href: "https://3dcarousell.vercel.app/",
      dates: "December 2024 - January 2025",
      active: true,
      group: "lab",
      description:
        "An interactive 3D carousel gallery built with pure CSS 3D transforms, no Three.js, with image and video support and a SoundCloud music player. 43+ stars and 6 forks on GitHub.",
      technologies: [
        "Next.js",
        "CSS 3D Transform",
        "SoundCloud Widget API",
        "JavaScript",
        "Vercel",
        "Git",
      ],
      links: [
        {
          type: "Website",
          href: "https://3dcarousell.vercel.app/",
          icon: <Icons.globe className="size-3" />,
        },
        {
          type: "Source",
          href: "https://github.com/StarKnightt/3D-Carousel",
          icon: <Icons.github className="size-3" />,
        },
      ],
      image: "/projects/3d-carousel.webp",
      video:
        "https://video.gumlet.io/6745e593080b60408ca085f7/67912b93d696a7af3b2e38ef/download.mp4",
    },
  ],
} as const;
