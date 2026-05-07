import {
  Mail,
  Calendar,
  Sparkles,
  Search,
  Mic2,
  Lock,
  Database,
  Server,
  Repeat,
  Hammer,
} from "lucide-react";
import { CadenzaLogo } from "@/components/CadenzaLogo";

interface Integration {
  name: string;
  gradient: string;
  icon: React.ReactNode;
  /** Optional darker shade used for the inset top stroke */
  highlight?: string;
}

const INTEGRATIONS: Integration[] = [
  {
    name: "Gmail",
    gradient: "linear-gradient(135deg, hsl(0 80% 65%) 0%, hsl(354 78% 56%) 100%)",
    icon: <Mail className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Google Calendar",
    gradient: "linear-gradient(135deg, hsl(218 90% 60%) 0%, hsl(218 92% 50%) 100%)",
    icon: <Calendar className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Gemini",
    gradient:
      "linear-gradient(135deg, hsl(218 92% 62%) 0%, hsl(248 82% 62%) 50%, hsl(298 78% 62%) 100%)",
    icon: <Sparkles className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Custom Search",
    gradient: "linear-gradient(135deg, hsl(45 95% 60%) 0%, hsl(38 95% 52%) 100%)",
    icon: <Search className="h-6 w-6 text-white" strokeWidth={2.4} />,
  },
  {
    name: "Cloud Run",
    gradient: "linear-gradient(135deg, hsl(218 90% 60%) 0%, hsl(195 88% 55%) 100%)",
    icon: <Server className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Cloud Scheduler",
    gradient: "linear-gradient(135deg, hsl(140 60% 50%) 0%, hsl(160 65% 42%) 100%)",
    icon: <Repeat className="h-6 w-6 text-white" strokeWidth={2.4} />,
  },
  {
    name: "Firestore",
    gradient: "linear-gradient(135deg, hsl(28 95% 58%) 0%, hsl(20 92% 50%) 100%)",
    icon: <Database className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Secret Manager",
    gradient: "linear-gradient(135deg, hsl(220 14% 32%) 0%, hsl(220 14% 18%) 100%)",
    icon: <Lock className="h-6 w-6 text-white" strokeWidth={2.4} />,
  },
  {
    name: "Text-to-Speech",
    gradient: "linear-gradient(135deg, hsl(8 80% 62%) 0%, hsl(355 75% 52%) 100%)",
    icon: <Mic2 className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
  {
    name: "Cloud Build",
    gradient: "linear-gradient(135deg, hsl(212 88% 60%) 0%, hsl(228 80% 50%) 100%)",
    icon: <Hammer className="h-6 w-6 text-white" strokeWidth={2.2} />,
  },
];

/**
 * Integration tile grid — colorful gradient logo tiles in white rounded cards.
 */
export function IntegrationGrid() {
  return (
    <div className="relative">
      {/* Faint connecting grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(hsl(220 12% 80% / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(220 12% 80% / 0.4) 1px, transparent 1px)",
          backgroundSize: "100px 100px",
          maskImage:
            "radial-gradient(ellipse at 50% 50%, black 50%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 50%, black 50%, transparent 80%)",
        }}
      />

      {/* Center logo (Cadenza) */}
      <div className="relative mx-auto mb-10 grid place-items-center">
        <CadenzaLogo size={64} />
      </div>

      <ul
        className="relative mx-auto grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5"
        aria-label="Google services used by Cadenza"
      >
        {INTEGRATIONS.map((it) => (
          <li
            key={it.name}
            className="group flex flex-col items-center gap-3 rounded-2xl bg-white p-4 shadow-soft transition-transform hover:-translate-y-1 hover:shadow-floating"
          >
            <span
              className="grid h-12 w-12 place-items-center"
              style={{
                background: it.gradient,
                borderRadius: "calc(12px * 1.2)",
                boxShadow:
                  "inset 0 1px 0 hsl(0 0% 100% / 0.3), inset 0 -1px 0 hsl(0 0% 0% / 0.1), 0 4px 10px hsl(0 0% 0% / 0.08)",
              }}
              aria-hidden="true"
            >
              {it.icon}
            </span>
            <span className="text-center text-xs font-medium leading-tight">
              {it.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
