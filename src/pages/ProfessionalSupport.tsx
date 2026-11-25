import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { isTrustedProfessionalProfileUrl } from "@/lib/professionalDirectory";
import {
  Search,
  MapPin,
  Video,
  Building2,
  Phone,
  Mail,
  CalendarCheck,
  ShieldCheck,
  ExternalLink,
  ShieldAlert,
  HeartHandshake,
  Landmark,
  Info,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

interface Professional {
  id: string;
  full_name: string;
  designation: string;
  registration_body: "HPCSA" | "SACSSP" | "";
  registration_number: string;
  practice_name: string | null;
  specialties: string[];
  languages: string[];
  mode: "in_person" | "telehealth" | "both";
  city: string;
  province: string;
  address: string | null;
  phone: string;
  email: string | null;
  website: string | null;
  booking_url: string | null;
  source: "sacssp" | "findhelp" | "therapyroute";
  source_url: string | null;
  bio: string | null;
  session_fee: string | null;
  last_verified_at: string;
}

const SOURCE_LABELS: Record<Professional["source"], string> = {
  sacssp: "SACSSP register",
  findhelp: "FindHelp SA",
  therapyroute: "TherapyRoute",
};

const SOURCE_URLS: Record<Professional["source"], string> = {
  sacssp: "https://www.sacssp.co.za",
  findhelp: "https://www.findhelp.co.za",
  therapyroute: "https://www.therapyroute.com/therapists/south-africa",
};

const REG_BODY_INFO: Record<Professional["registration_body"], { name: string; url: string; detail: string }> = {
  "": {
    name: "Not independently verified",
    url: "https://www.hpcsa.co.za",
    detail: "Confirm current registration with the relevant professional council before booking.",
  },
  HPCSA: {
    name: "HPCSA",
    url: "https://www.hpcsa.co.za",
    detail: "Health Professions Council of South Africa — registers psychologists and psychiatrists",
  },
  SACSSP: {
    name: "SACSSP",
    url: "https://www.sacssp.co.za",
    detail: "South African Council for Social Service Professions — registers social workers",
  },
};

const MODE_LABELS: Record<Professional["mode"], string> = {
  in_person: "In-person",
  telehealth: "Telehealth",
  both: "In-person & Telehealth",
};

const CRISIS_LINKS = [
  { name: "SADAG (24h, free)", detail: "0800 567 567", href: "tel:0800567567" },
  { name: "SADAG WhatsApp", detail: "076 882 2775", href: "https://wa.me/27768822775" },
  { name: "Lifeline SA", detail: "0861 322 322", href: "tel:08613223222" },
  { name: "GBV Command Centre", detail: "0800 428 428", href: "tel:0800428428" },
];

function enquiryMailto(p: Professional): string {
  const subject = `Therapy enquiry via VoxLibre — ${p.designation}`;
  const body = [
    `Hello ${p.full_name},`,
    ``,
    `I found your practice through VoxLibre's Professional Support directory. I would like to enquire about:`,
    `- Availability for a first session`,
    p.mode === "telehealth"
      ? `- Online (telehealth) sessions`
      : `- In-person appointments in ${p.city}`,
    `- Fees and medical scheme claims`,
    ``,
    `Thank you,`,
  ].join("\n");
  return `mailto:${p.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function formatProfileCheckDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });
}

function ProfessionalCard({ p }: { p: Professional }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-semibold text-foreground leading-tight">{p.full_name}</h3>
          <p className="text-sm text-muted-foreground">{p.designation}</p>
          {p.practice_name && <p className="text-xs text-muted-foreground mt-0.5">{p.practice_name}</p>}
        </div>
        <Badge variant="secondary" className="flex-shrink-0 gap-1">
          <ShieldCheck className="w-3 h-3" />
          {p.registration_body || "Directory profile"}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {p.specialties.slice(0, 4).map((s) => (
          <span key={s} className="text-[11px] px-2 py-0.5 rounded-full bg-primary-soft text-foreground">
            {s}
          </span>
        ))}
      </div>

      <div className="text-xs text-muted-foreground space-y-1">
        <p className="flex items-center gap-1.5">
          {p.mode === "telehealth" ? <Video className="w-3.5 h-3.5 text-sky" /> : <Building2 className="w-3.5 h-3.5 text-sky" />}
          {MODE_LABELS[p.mode]} · {p.city}, {p.province}
        </p>
        <p className="flex items-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 text-sky" />
          {p.languages.join(" · ")}
        </p>
        {p.session_fee && (
          <p className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky" />
            {p.session_fee}
          </p>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Listed via {SOURCE_LABELS[p.source]} · Profile page checked {formatProfileCheckDate(p.last_verified_at)}
      </p>

      <div className="flex flex-wrap gap-2 mt-auto">
        {p.phone && <Button variant="outline" size="sm" asChild className="gap-1 px-2">
          <a href={`tel:${p.phone.replace(/\s+/g, "")}`}>
            <Phone className="w-3.5 h-3.5" /> Call
          </a>
        </Button>}
        {p.email && <Button variant="outline" size="sm" asChild className="gap-1 px-2">
          <a href={enquiryMailto(p)}>
            <Mail className="w-3.5 h-3.5" /> Email
          </a>
        </Button>}
        {(p.booking_url || p.source_url) && <Button size="sm" asChild className="gap-1 px-2">
          <a href={p.booking_url || p.source_url || undefined} target="_blank" rel="noreferrer">
            <CalendarCheck className="w-3.5 h-3.5" /> {p.booking_url ? "Book" : "Enquire"}
          </a>
        </Button>}
      </div>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="text-primary">
            View full profile
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">{p.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">{p.designation}{p.practice_name ? ` · ${p.practice_name}` : ""}</p>
            {p.bio && <p className="leading-relaxed">{p.bio}</p>}
            <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
              {p.registration_body ? <>
              <p className="flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="w-4 h-4 text-primary" /> Listed registration: {p.registration_body}
              </p>
              {p.registration_number && <p className="text-xs text-muted-foreground">Registration number: {p.registration_number}</p>}
              <p className="text-xs text-muted-foreground">{REG_BODY_INFO[p.registration_body].detail}</p>
              <a
                href={REG_BODY_INFO[p.registration_body].url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Check current registration with {p.registration_body} <ExternalLink className="w-3 h-3" />
              </a>
              </> : <p className="text-xs text-muted-foreground">VoxLibre has not independently confirmed registration or current practice status. Please check with the relevant council before booking.</p>}
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Specialties: {p.specialties.join(", ")}</p>
              <p>Languages: {p.languages.join(", ")}</p>
              <p>Mode: {MODE_LABELS[p.mode]}</p>
              {p.address && <p className="flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />{p.address}, {p.city}</p>}
              <p>Source: {SOURCE_LABELS[p.source]} · Profile page checked {formatProfileCheckDate(p.last_verified_at)}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {p.phone && <Button variant="outline" size="sm" asChild>
                <a href={`tel:${p.phone.replace(/\s+/g, "")}`}><Phone className="w-3.5 h-3.5 mr-1" /> Call</a>
              </Button>}
              {p.email && <Button variant="outline" size="sm" asChild>
                <a href={enquiryMailto(p)}><Mail className="w-3.5 h-3.5 mr-1" /> Email</a>
              </Button>}
              {(p.booking_url || p.source_url) && <Button size="sm" asChild>
                <a href={p.booking_url || p.source_url || undefined} target="_blank" rel="noreferrer"><CalendarCheck className="w-3.5 h-3.5 mr-1" /> {p.booking_url ? "Book" : "Enquire"}</a>
              </Button>}
            </div>
            {p.source_url && (
              <a href={p.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                View listing on {SOURCE_LABELS[p.source]} <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ProfessionalSupport() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [mode, setMode] = useState("all");
  const [province, setProvince] = useState("all");

  useEffect(() => {
    // Public directory read; scoped to active listings.
    const client = supabase as any;
    client
      .from("professionals")
      .select("*")
      .eq("is_active", true)
      .order("full_name")
      .then(({ data, error }: { data: Professional[] | null; error: unknown }) => {
        if (error) {
          console.error("Failed to load professionals:", error);
          setLoadError(true);
        } else {
          setProfessionals(
            (data || []).filter((profile) =>
              isTrustedProfessionalProfileUrl(profile.source, profile.source_url),
            ),
          );
        }
        setIsLoading(false);
      });
  }, []);

  const specialties = useMemo(
    () => Array.from(new Set(professionals.flatMap((p) => p.specialties))).sort(),
    [professionals]
  );
  const provinces = useMemo(
    () => Array.from(new Set(professionals.map((p) => p.province))).sort(),
    [professionals]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return professionals.filter((p) => {
      const matchesSearch =
        !q ||
        [p.full_name, p.designation, p.practice_name, p.city, p.province, ...(p.specialties || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchesSpecialty = specialty === "all" || (p.specialties || []).includes(specialty);
      const matchesMode =
        mode === "all" ||
        p.mode === mode ||
        (mode === "telehealth" && p.mode === "both") ||
        (mode === "in_person" && p.mode === "both");
      const matchesProvince = province === "all" || p.province === province;
      return matchesSearch && matchesSpecialty && matchesMode && matchesProvince;
    });
  }, [professionals, search, specialty, mode, province]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-20">
        {/* High-priority crisis banner — always visible on this page */}
        <div className="bg-destructive/5 border-b border-destructive/30">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-destructive flex-shrink-0">
                <ShieldAlert className="w-4 h-4" /> In crisis right now? Don't wait:
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {CRISIS_LINKS.map((c) => (
                  <a key={c.name} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-foreground hover:text-destructive underline underline-offset-2">
                    <strong>{c.detail}</strong> · {c.name}
                  </a>
                ))}
                <span className="text-foreground">Emergency: <strong>10111</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Intro */}
        <section className="container mx-auto px-4 pt-10 pb-6 max-w-4xl text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary-soft flex items-center justify-center mx-auto mb-4">
            <HeartHandshake className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-foreground">
            Professional Support
          </h1>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            Sometimes the right next step is a real human. VoxLibre is your between-session companion —
            here you can browse profile listings from trusted South African directories and follow the contact options each practitioner publishes: psychologists,
            counsellors, social workers and other independent practitioners, in person or online.
          </p>
        </section>

        <section className="container mx-auto px-4 pb-6 max-w-6xl">
          <p className="text-xs text-muted-foreground border-l-2 border-primary/40 pl-3">
            Listings link directly to profiles on independent practitioner directories. VoxLibre is not affiliated with practitioners and does not independently confirm registration, availability, or contact details. Check each source profile and confirm current registration with the relevant council before booking. Only contact details published by the practitioner are shown.
          </p>
        </section>

        {/* Filters */}
        <section className="container mx-auto px-4 pb-8 max-w-6xl">
          <div className="rounded-2xl border border-border bg-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, specialty, city…"
                className="pl-9 bg-background"
              />
            </div>
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger className="bg-background"><SelectValue placeholder="Specialty" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any specialty</SelectItem>
                {specialties.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger className="bg-background"><SelectValue placeholder="Session mode" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any mode</SelectItem>
                <SelectItem value="in_person">In-person</SelectItem>
                <SelectItem value="telehealth">Telehealth (online)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={province} onValueChange={setProvince}>
              <SelectTrigger className="bg-background"><SelectValue placeholder="Province" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All provinces</SelectItem>
                {provinces.map((prov) => (
                  <SelectItem key={prov} value={prov}>{prov}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        {/* Results */}
        <section className="container mx-auto px-4 pb-12 max-w-6xl">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-card p-5 h-64 animate-pulse" />
              ))}
            </div>
          ) : loadError ? (
            <p className="text-center text-sm text-muted-foreground py-10">
              We couldn't load the directory right now. Please try again shortly — if you need urgent help, use the helplines above.
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-10">
              No practitioners match those filters yet. Try widening your search, or browse the trusted directories below.
            </p>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-4">
                Showing {filtered.length} of {professionals.length} listings
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((p) => (
                  <ProfessionalCard key={p.id} p={p} />
                ))}
              </div>
            </>
          )}
        </section>

        {/* Official directories & verification bodies */}
        <section className="container mx-auto px-4 pb-12 max-w-6xl">
          <h2 className="font-display text-2xl font-semibold text-foreground mb-2 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-primary" /> Official registration bodies
          </h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            Registration requirements depend on profession. Psychologists and psychiatrists register with the HPCSA; social workers register with the SACSSP. Use these official registers to confirm a practitioner's current status before booking.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { body: "HPCSA" as const },
              { body: "SACSSP" as const },
            ].map(({ body }) => {
              const info = REG_BODY_INFO[body];
              return (
                <div key={body} className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{info.name}</Badge>
                    <ShieldCheck className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{info.detail}</p>
                  <Button variant="outline" size="sm" asChild>
                    <a href={info.url} target="_blank" rel="noreferrer">
                      Visit {info.name} <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trusted directories */}
        <section className="container mx-auto px-4 pb-12 max-w-6xl">
          <h2 className="font-display text-2xl font-semibold text-foreground mb-2">Trusted directories we list from</h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            Listings in this directory are drawn from these trusted South African sources. If you don't find the right fit here, searching them directly is a safe next step.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                { key: "sacssp" as const, blurb: "Official register of social workers and related professionals." },
                { key: "findhelp" as const, blurb: "FindHelp — searchable directory of therapists and support services." },
                { key: "therapyroute" as const, blurb: "TherapyRoute — vetted therapists, counsellors and psychologists." },
              ]
            ).map(({ key, blurb }) => (
              <div key={key} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-semibold text-foreground mb-1">{SOURCE_LABELS[key]}</h3>
                <p className="text-sm text-muted-foreground mb-3">{blurb}</p>
                <Button variant="outline" size="sm" asChild>
                  <a href={SOURCE_URLS[key]} target="_blank" rel="noreferrer">
                    Browse directory <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimers */}
        <section className="container mx-auto px-4 pb-16 max-w-6xl">
          <div className="rounded-2xl border border-sky-soft bg-sky-soft/40 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <Info className="w-4 h-4 text-sky" /> What you should know
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted-foreground leading-relaxed">
              <div>
                <p className="font-semibold text-foreground mb-1">Independent practitioners — no affiliation</p>
                <p>Professionals listed here practise independently. VoxLibre is not affiliated with, and does not employ, endorse or oversee, any listed practitioner, and is not a party to any agreement between you and a practitioner.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Data freshness — verify before you book</p>
                <p>The date on each listing shows when its source profile was last checked; it is not a registration check. Registration can change, so confirm current status with the relevant council using the official links above.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Your privacy (POPIA)</p>
                <p>This page does not send your journal or chat content to practitioners. When you open an external profile or contact a practitioner, review that site's privacy practices before sharing personal information; practitioners handle information under their own POPIA obligations.</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Not sure where to start?{" "}
              <Link to="/chat" className="text-primary hover:underline">Ask your Resilience Coach in AI Therapy</Link> — it can help you work out what kind of support fits, then point you back here.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
