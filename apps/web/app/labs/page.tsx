import type { Metadata } from "next";
import Link from "next/link";
import styles from "./labs.module.css";

export const metadata: Metadata = {
  title: "Design Labs — Oscar Medina",
  description:
    "Ten human-first visual and structural explorations for Oscar Medina's personal and professional website.",
};

interface LabOption {
  number: string;
  slug: string;
  title: string;
  vibe: string;
  status: "live" | "planned";
  palette: string[];
}

const LAB_OPTIONS: LabOption[] = [
  {
    number: "01",
    slug: "01-warm-editorial",
    title: "Warm Editorial",
    vibe: "Magazine monograph feel. Warm stone paper, expressive serif headlines, terracotta accents, and calm storytelling cards.",
    status: "live",
    palette: ["#F7F4EF", "#1F1D1A", "#A85A3A", "#E4DDD3"],
  },
  {
    number: "02",
    slug: "02-quiet-studio",
    title: "Quiet Studio",
    vibe: "Gallery minimalism with Swiss warmth. Crisp alabaster, modern humanist sans, forest-sage accent, and effortless recruiter scan.",
    status: "planned",
    palette: ["#FAFAFA", "#111111", "#2E5A44", "#F1F2F0"],
  },
  {
    number: "03",
    slug: "03-personal-letter",
    title: "Personal Letter",
    vibe: "Intimate single-column reading rhythm. Soft linen, midnight navy ink, inline links, and conversational warmth.",
    status: "planned",
    palette: ["#FBFBF8", "#172133", "#2B50AA", "#EFECE4"],
  },
  {
    number: "04",
    slug: "04-archival-index",
    title: "Archival Index",
    vibe: "Museum-catalogue clarity. Numbered work entries, crisp hairline rules, generous margins, and quiet intellectual authority.",
    status: "planned",
    palette: ["#F5F5F2", "#181818", "#7A5C3E", "#DDDAD2"],
  },
  {
    number: "05",
    slug: "05-coastal-calm",
    title: "Coastal Calm",
    vibe: "Sunlit, airy, and unhurried. Soft sand, sea-glass slate, muted ocean blue, and generous open breathing room.",
    status: "planned",
    palette: ["#F8F9FA", "#1B2A38", "#3B6E8C", "#E8EEF2"],
  },
  {
    number: "06",
    slug: "06-botanical-craft",
    title: "Botanical Craft",
    vibe: "Organic and grounded. Soft sage-tinted paper, deep olive ink, warm clay accents, and tactile story panels.",
    status: "planned",
    palette: ["#F4F6F1", "#1E281F", "#9E5B40", "#E2E7DC"],
  },
  {
    number: "07",
    slug: "07-evening-salon",
    title: "Evening Salon",
    vibe: "Warm dark mode — never cold pitch-black. Deep espresso charcoal, warm cream typography, and soft antique gold highlights.",
    status: "planned",
    palette: ["#1A1816", "#F4EFE6", "#C89D5C", "#2C2824"],
  },
  {
    number: "08",
    slug: "08-civic-modern",
    title: "Civic Modern",
    vibe: "Confident editorial grid with clear chapter dividers, warm stone panels, and executive leadership presence.",
    status: "planned",
    palette: ["#FFFFFF", "#161616", "#8B2635", "#F2EFEA"],
  },
  {
    number: "09",
    slug: "09-studio-notebook",
    title: "Studio Notebook",
    vibe: "Tactile and personal. Subtle margin notes, warm graphite ink, pull-quotes, and candid behind-the-work stories.",
    status: "planned",
    palette: ["#FAF8F3", "#262523", "#4A6B5D", "#E8E3D9"],
  },
  {
    number: "10",
    slug: "10-split-portrait",
    title: "Split Portrait",
    vibe: "Human-first asymmetric split layout pairing a grounded personal introduction on the left with scrollable stories on the right.",
    status: "planned",
    palette: ["#F6F3EE", "#201E1B", "#6B4E3D", "#EAE3D7"],
  },
];

export default function LabsIndexPage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>omedina-web &middot; Design Labs</p>
          <h1 className={styles.title}>10 Human-First Look &amp; Feel Explorations</h1>
          <p className={styles.subtitle}>
            Each exploration below tests a distinct visual personality for a
            warm, non-technical personal website aimed at recruiters, potential
            employers, and consulting clients. Click any live option to
            experience it full-screen.
          </p>
        </header>

        <section className={styles.grid} aria-label="Design explorations">
          {LAB_OPTIONS.map((option) => {
            const inner = (
              <>
                <div>
                  <div className={styles.cardTop}>
                    <span className={styles.number}>OPTION {option.number}</span>
                    <span
                      className={
                        option.status === "live"
                          ? styles.badgeLive
                          : styles.badgePlanned
                      }
                    >
                      {option.status === "live" ? "Live" : "Queued"}
                    </span>
                  </div>
                  <h2 className={styles.cardTitle}>{option.title}</h2>
                  <p className={styles.cardDesc}>{option.vibe}</p>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.swatches} aria-label="Color palette">
                    {option.palette.map((hex) => (
                      <span
                        key={hex}
                        className={styles.swatch}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  {option.status === "live" ? (
                    <span className={styles.cta}>Explore &rarr;</span>
                  ) : (
                    <span className={styles.number}>Up next</span>
                  )}
                </div>
              </>
            );

            if (option.status === "live") {
              return (
                <Link
                  key={option.slug}
                  href={`/labs/${option.slug}`}
                  className={`${styles.card} ${styles.cardLive}`}
                >
                  {inner}
                </Link>
              );
            }

            return (
              <article
                key={option.slug}
                className={`${styles.card} ${styles.cardPlanned}`}
              >
                {inner}
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
