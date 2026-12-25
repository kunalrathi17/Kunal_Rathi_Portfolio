import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { type ProjectItem } from './data/portfolioData';
import { HeaderRaceControl } from './components/HeaderRaceControl';
import { HeroPolePosition } from './components/HeroPolePosition';
import { Chapter01Systems } from './components/Chapter01Systems';
import { Chapter02Dossier } from './components/Chapter02Dossier';
import { Chapter04PowerUnit } from './components/Chapter04PowerUnit';
import { Chapter03RaceResults } from './components/Chapter03RaceResults';
import { Chapter05TrackTelemetry } from './components/Chapter05TrackTelemetry';
import { Chapter06TeamRadio } from './components/Chapter06TeamRadio';
import { FooterPitWall } from './components/FooterPitWall';
import { RaceScrollProgress, TelemetryCursor } from './components/MotionPrimitives';
import { CvSuperLicenseModal, ProjectInspectModal } from './components/TelemetryModals';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[#09090b] text-[#f4efe6]">
        <RaceScrollProgress />
        <TelemetryCursor />

        <HeaderRaceControl />

        <main>
          <HeroPolePosition />
          <Chapter01Systems />
          <Chapter02Dossier onOpenCvModal={() => setCvModalOpen(true)} />
          <Chapter04PowerUnit />
          <Chapter03RaceResults onInspectProject={setSelectedProject} />
          <Chapter05TrackTelemetry />
          <Chapter06TeamRadio />
        </main>

        <FooterPitWall />

        <ProjectInspectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
        <CvSuperLicenseModal
          open={cvModalOpen}
          onClose={() => setCvModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
