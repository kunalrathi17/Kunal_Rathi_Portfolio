import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { type ProjectItem } from './data/portfolioData';
import { HeaderRaceControl } from './components/HeaderRaceControl';
import { HeroPolePosition } from './components/HeroPolePosition';
import { Chapter01Systems } from './components/Chapter01Systems';
import { Chapter02Dossier } from './components/Chapter02Dossier';
import { Chapter04PowerUnit } from './components/Chapter04PowerUnit';
import { Chapter03RaceResults } from './components/Chapter03RaceResults';
import { Chapter03ProjectSimulator } from './components/Chapter03ProjectSimulator';
import { Chapter05TrackTelemetry } from './components/Chapter05TrackTelemetry';
import { Chapter06TeamRadio } from './components/Chapter06TeamRadio';
import { FooterPitWall } from './components/FooterPitWall';
import { F1Cursor } from './components/F1Cursor';
import { F1AeroRoamer } from './components/F1AeroRoamer';
import { GarageIntroOverlay } from './components/GarageIntroOverlay';
import { RaceScrollProgress } from './components/MotionPrimitives';
import { CvSuperLicenseModal, ProjectInspectModal } from './components/TelemetryModals';


export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  const handleGarageEnter = useCallback(() => {
    setIntroDone(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <div className="min-h-screen w-full bg-[#09090b] text-[#f4efe6]">
        <GarageIntroOverlay
          onGarageEnter={handleGarageEnter}
          onComplete={handleIntroComplete}
        />
        <RaceScrollProgress />
        <F1Cursor />
        <F1AeroRoamer active={introDone} />

        <HeaderRaceControl />

        <main>
          <HeroPolePosition introReady={introDone} />
          <Chapter01Systems />
          <Chapter02Dossier onOpenCvModal={() => setCvModalOpen(true)} />
          <Chapter04PowerUnit />
          <Chapter03RaceResults onInspectProject={setSelectedProject} />
          <Chapter03ProjectSimulator onInspectProject={setSelectedProject} />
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
