import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

function classes(base: string, extra?: string) { return extra ? base + " " + extra : base; }

export function Button({ variant = "primary", className, type = "button", ...props }: ComponentProps<"button"> & { variant?: "primary" | "secondary" | "danger" | "text" }) {
  return <button {...props} type={type} data-variant={variant} className={classes("ui-button", className)}/>;
}
export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={classes("ui-control", className)}/>;
}
export function SearchInput(props: Omit<ComponentProps<"input">, "type">) { return <Input {...props} type="search"/>; }
export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select {...props} className={classes("ui-control", className)}/>;
}
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={classes("ui-control", className)}/>;
}
export function Field({ label, children, className, hint, error, id }: { label: string; children: ReactNode; className?: string; hint?: string; error?: string; id?: string }) {
  return <label className={classes("ui-field", className)} htmlFor={id}>
    {label}{children}{hint && <span className="ui-field-hint" id={id ? id + "-hint" : undefined}>{hint}</span>}
    {error && <span className="ui-field-error" id={id ? id + "-error" : undefined}>{error}</span>}
  </label>;
}
export function Check({ label, toggle = false, className, ...props }: Omit<ComponentProps<"input">, "type" | "role"> & {label: string; toggle?: boolean}) {
  return <label className={classes("ui-check", className)}><input {...props} type="checkbox" role={toggle ? "switch" : undefined} className={toggle ? "ui-switch" : undefined}/>{label}</label>;
}
export function Card({ className, ...props }: ComponentProps<"article">) { return <article {...props} className={classes("ui-card", className)}/>; }
export function MediaImage({ className, ...props }: ComponentProps<"img"> & {alt: string}) { return <img loading="lazy" {...props} className={classes("ui-media", className)}/>; }
export function Placeholder({ className, children }: {className?: string; children: ReactNode}) {
  return <div className={classes("ui-placeholder", className)} aria-hidden="true">{children}</div>;
}
export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & {tone?: "success" | "warning" | "danger" | "neutral"}) {
  return <span {...props} data-tone={tone} className={classes("ui-badge", className)}/>;
}
export function State({ kind = "empty", className, children }: {kind?: "empty" | "loading" | "error" | "success"; className?: string; children: ReactNode}) {
  return <div className={classes("ui-state", className)} data-kind={kind} role={kind === "error" ? "alert" : "status"} aria-busy={kind === "loading" || undefined}>{children}</div>;
}
export function Navigation({ className, ...props }: ComponentProps<"nav">) { return <nav {...props} className={classes("ui-nav", className)}/>; }
export function NavigationLink({ active, className, ...props }: ComponentProps<typeof Link> & {active?: boolean}) {
  return <Link {...props} aria-current={active ? "page" : undefined} className={classes("ui-nav-link", className)}/>;
}
export function SectionHeading({ title, id, aside, className }: {title: string; id?: string; aside?: ReactNode; className?: string}) {
  return <div className={classes("ui-heading", className)}><h2 id={id}>{title}</h2>{aside && <span className="ui-heading-aside">{aside}</span>}</div>;
}
export function ListingGrid({ className, ...props }: ComponentProps<"div">) { return <div {...props} className={classes("ui-listing-grid", className)}/>; }
export function FilterPanel({ className, ...props }: ComponentProps<"div">) { return <div {...props} className={classes("ui-filter-panel", className)}/>; }
export function ProfileHeader({ name, category, tagline, location, className, headingLevel = 1 }: {name: string; category: string; tagline?: string | null; location?: string; className?: string; headingLevel?: 1 | 2}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return <div className={classes("ui-profile-header", className)}><div className="profile-category">{category}</div><Heading>{name}</Heading>
    {tagline && <p className="profile-tagline">{tagline}</p>}{location && <p className="profile-place"><span aria-hidden="true">⌖</span> {location}</p>}</div>;
}
