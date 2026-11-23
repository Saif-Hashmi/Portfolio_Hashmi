/**
 * PROJECTS SECTION — your public GitHub repos, fetched live.
 *
 *  • Repos load on the server from the GitHub API, refreshed hourly (ISR).
 *    New repos appear automatically within an hour — no redeploy needed.
 *  • Clicking a card opens the repo on GitHub; repos with a website get a
 *    "Live site ↗" button (set the "Website" field in the repo's GitHub settings).
 *  • Filters, search, show-all → ProjectsExplorer.tsx; card → ProjectCard.tsx.
 *  • GitHub contribution heatmap below → ContributionGraph.tsx.
 *  • If GitHub fails, a saved copy (src/data/fallback-repos.json) is used.
 *
 * Settings: src/config/site.ts → github (exclude, featured, liveUrls, previewImages).
 */
import { site } from "@/config/site";
import { getContributions, getProjects } from "@/lib/github";
import { Section } from "@/components/ui/Section";
import { ContributionGraph } from "./ContributionGraph";
import { ProjectsExplorer } from "./ProjectsExplorer";

/** Projects — async server component. */
export async function Projects({ index }: { index: string }) {
  const [{ projects }, contributions] = await Promise.all([getProjects(), getContributions()]);

  return (
    <Section
      id="projects"
      index={index}
      label="Projects"
      labelSuffix={`(${projects.length})`}
      title="Open work, *straight* from GitHub."
      intro={
        <p>
          Live from{" "}
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-(--line-strong) underline-offset-4 hover:decoration-(--accent)">
            @{site.links.githubUsername}
          </a>{" "}
          — university projects, experiments and things I build to learn. Updated automatically.
        </p>
      }
    >
      <ProjectsExplorer projects={projects} />
      {contributions && <ContributionGraph data={contributions} />}
    </Section>
  );
}
