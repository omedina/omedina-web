import type { Metadata } from "next";
import Link from "next/link";
import { SiteChat } from "../../../components/SiteChat";
import styles from "./warm-editorial.module.css";

export const metadata: Metadata = {
  title: "01 · Warm Editorial — Oscar Medina Labs",
  description:
    "Exploration 01 of 10: A warm, editorial monograph personal website for Oscar Medina.",
};

const SELECTED_STORIES = [
  {
    index: "01",
    category: "Product Direction",
    title: "Turning a fragmented workflow into one calm daily experience",
    summary:
      "Partnered with cross-functional teams from early discovery through launch—cutting away noise so customers could accomplish what mattered in half the steps.",
    outcome: "Focus: Clarity, adoption & team alignment",
  },
  {
    index: "02",
    category: "Advisory & Strategy",
    title: "Helping a growing team find focus during a pivotal chapter",
    summary:
      "Worked alongside leadership to clarify positioning, sequence quarterly priorities, and establish a sustainable rhythm that held up under real pressure.",
    outcome: "Focus: Roadmap clarity & steady execution",
  },
  {
    index: "03",
    category: "Zero-to-One Craft",
    title: "Bringing a new idea from rough sketch to real-world launch",
    summary:
      "Bridged customer conversations, thoughtful design decisions, and pragmatic delivery to ship an early product people genuinely trusted.",
    outcome: "Focus: Listening, prototyping & shipping",
  },
];

export default function WarmEditorialLabPage() {
  return (
    <div className={styles.canvas}>
      {/* Lab switcher ribbon */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs" className={styles.labBack}>
            &larr; All 10 Labs
          </Link>
          <span>Option 01 of 10 &middot; Warm Editorial (The Monograph)</span>
        </div>
      </div>

      <div className={styles.container}>
        {/* Editorial Navigation */}
        <header className={styles.nav}>
          <a href="#top" className={styles.wordmark}>
            Oscar Medina
          </a>
          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#about" className={styles.navLink}>
              About
            </a>
            <a href="#work" className={styles.navLink}>
              Selected Work
            </a>
            <a href="#working-together" className={styles.navLink}>
              How I Help
            </a>
            <a href="#contact" className={styles.navLinkAccent}>
              Get in touch
            </a>
          </nav>
        </header>

        <main id="top">
          {/* Hero */}
          <section className={styles.hero}>
            <p className={styles.eyebrow}>
              <span className={styles.statusDot} aria-hidden="true" />
              Open to leadership roles &amp; select consulting
            </p>
            <h1 className={styles.heroTitle}>
              Helping teams turn complex ideas into{" "}
              <span className={styles.heroItalic}>clear, human</span> work that
              lasts.
            </h1>
            <p className={styles.heroLead}>
              I’m Oscar Medina. I work with founders, hiring teams, and leaders
              to bring calm structure to ambiguous problems—combining hands-on
              craft with thoughtful, grounded execution.
            </p>
            <div className={styles.heroActions}>
              <a href="#contact" className={styles.primaryBtn}>
                Start a conversation
              </a>
              <a href="#work" className={styles.textBtn}>
                Read selected stories &rarr;
              </a>
            </div>
          </section>

          {/* About / Philosophy */}
          <section id="about" className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>A little about how I work</h2>
              <span className={styles.sectionNote}>Perspective</span>
            </div>

            <div className={styles.aboutGrid}>
              <p className={styles.pullQuote}>
                “Good work shouldn’t feel loud or complicated. When people feel
                understood, everything moves faster.”
              </p>

              <div>
                <p className={styles.bodyCopy}>
                  The best projects I’ve been part of had one thing in common:
                  someone slowed down long enough to ask what actually mattered
                  to the people on the other side of the screen.
                </p>
                <p className={styles.bodyCopy}>
                  Whether I’m joining a team full-time or stepping in as an
                  advisor, I focus on listening closely, stripping away
                  unnecessary friction, and leaving teams stronger and clearer
                  than I found them.
                </p>

                <div className={styles.principles}>
                  <div>
                    <h3 className={styles.principleTitle}>Clarity first</h3>
                    <p className={styles.principleDesc}>
                      Plain language and crisp decisions beat decks full of
                      jargon every time.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>Human craft</h3>
                    <p className={styles.principleDesc}>
                      Details people feel—even when they can’t quite name why it
                      works so well.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>Steady follow-through</h3>
                    <p className={styles.principleDesc}>
                      Ideas only count once they’re in the hands of real people
                      and working smoothly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Selected Work */}
          <section id="work" className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Selected Work</h2>
              <span className={styles.sectionNote}>
                Stories &amp; outcomes (placeholder structure)
              </span>
            </div>

            <div className={styles.workGrid}>
              {SELECTED_STORIES.map((story) => (
                <article key={story.index} className={styles.storyCard}>
                  <div>
                    <p className={styles.storyMeta}>
                      Story {story.index} &middot; {story.category}
                    </p>
                    <h3 className={styles.storyTitle}>{story.title}</h3>
                    <p className={styles.storyBody}>{story.summary}</p>
                  </div>
                  <div className={styles.storyFooter}>{story.outcome}</div>
                </article>
              ))}
            </div>
          </section>

          {/* Working Together (Recruiters + Consulting) */}
          <section id="working-together" className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Two ways we can work together</h2>
              <span className={styles.sectionNote}>Availability</span>
            </div>

            <div className={styles.lanesGrid}>
              <div className={styles.laneCard}>
                <p className={styles.laneTag}>For recruiters &amp; hiring teams</p>
                <h3 className={styles.laneTitle}>Full-Time Roles</h3>
                <p className={styles.laneText}>
                  I’m exploring my next full-time chapter with a mission-driven
                  team that values thoughtful craft, clear communication, and
                  real ownership.
                </p>
                <ul className={styles.laneList}>
                  <li>Hands-on leadership &amp; cross-functional collaboration</li>
                  <li>Turning ambiguous goals into calm, shipped outcomes</li>
                  <li>Full resume &amp; detailed case walkthroughs on request</li>
                </ul>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>For founders &amp; teams</p>
                <h3 className={styles.laneTitle}>Consulting &amp; Advisory</h3>
                <p className={styles.laneText}>
                  Need an experienced thought partner for a focused stretch? I
                  take on select engagements where clear thinking and fast
                  momentum make a difference.
                </p>
                <ul className={styles.laneList}>
                  <li>Product &amp; experience direction for early initiatives</li>
                  <li>Workflow simplification &amp; strategic clarity sprints</li>
                  <li>Flexible scope—from a single workshop to ongoing advisory</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Warm Contact Band */}
          <section id="contact" className={styles.section}>
            <div className={styles.contactBox}>
              <div>
                <h2 className={styles.contactTitle}>
                  Let’s have a real conversation.
                </h2>
                <p className={styles.contactSub}>
                  Whether you’re reaching out about a role, a consulting
                  project, or just want to say hello—I read and reply to every
                  note personally.
                </p>
              </div>
              <a
                href="mailto:hello@example.com"
                className={styles.contactBtn}
              >
                Send me a note &rarr;
              </a>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>&copy; {new Date().getFullYear()} Oscar Medina</span>
          <div className={styles.footerLinks}>
            <a href="#contact" className={styles.footerLink}>
              Email
            </a>
            <a href="#contact" className={styles.footerLink}>
              LinkedIn
            </a>
            <a href="#contact" className={styles.footerLink}>
              Resume
            </a>
          </div>
        </footer>
      </div>

      <SiteChat />
    </div>
  );
}
