import { useCallback, useMemo, useState } from "react";
import HeroCard from "~/components/home/hero-card";
import ProjectGrid from "~/components/home/project-grid";
import ProjectDetailDialog from "~/components/home/project-detail-dialog";
import {
  internalProjects,
  personalProjects,
  type Project,
} from "~/components/home/projects/projects-config";
import styles from "./index.module.css";

/**
 * Home landing page.
 */
const HomePage = () => {
  const [selected, setSelected] = useState<Project | null>(null);

  const projects = useMemo(() => [...personalProjects, ...internalProjects], []);

  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) setSelected(null);
  }, []);

  return (
    <div className={styles.home_wrapper}>
      <div className={styles.hero_row}>
        <HeroCard className={styles.hero_card} />
      </div>
      <ProjectGrid
        titleKey="projects.personal-title"
        projects={projects}
        onReadMore={setSelected}
      />
      <ProjectDetailDialog project={selected} onOpenChange={handleOpenChange} />
    </div>
  );
};

export default HomePage;
