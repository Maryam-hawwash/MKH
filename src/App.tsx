import React, { useCallback, useEffect, useState } from 'react';
import { INITIAL_PORTFOLIO_DATA } from './data/initialPortfolio';
import { loadPortfolioData, resetPortfolioData, savePortfolioData } from './lib/storage';
import { fetchAdminStatus, logoutAdmin } from './lib/adminAuth';
import { PortfolioData, PortfolioTab, ProjectItem } from './types/portfolio';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { UnifiedPortfolioSection } from './components/UnifiedPortfolioSection';
import { ProjectCaseStudyModal } from './components/ProjectCaseStudyModal';
import { SkillsNetworkSection } from './components/SkillsNetworkSection';
import { JourneySection } from './components/JourneySection';
import { ExperimentLabSection } from './components/ExperimentLabSection';
import { ConnectSection } from './components/ConnectSection';
import { StudioCmsModal, StudioTab } from './components/StudioCmsModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { localizeProfile, useLanguage } from './lib/i18n';

const SECTION_IDS = [
  'top',
  'about',
  'portfolio',
  'skills',
  'journey',
  'lab',
  'contact',
] as const;

export default function App() {
  const [data, setData] = useState<PortfolioData>(INITIAL_PORTFOLIO_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('top');
  const [portfolioTab, setPortfolioTab] = useState<PortfolioTab>('all');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [highlightedSkillId, setHighlightedSkillId] = useState<string | null>(null);

  const [authChecked, setAuthChecked] = useState(false);
  const [serverAuthAvailable, setServerAuthAvailable] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [requiresAdminSetup, setRequiresAdminSetup] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('projects');
  const [studioEditProjectId, setStudioEditProjectId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loadPortfolioData().then((loaded) => {
      if (mounted) {
        setData(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    const status = await fetchAdminStatus();
    setServerAuthAvailable(status.serverAuthAvailable);
    setIsAdmin(status.authenticated);
    setRequiresAdminSetup(status.requiresSetup);
    setAuthChecked(true);
    return status;
  }, []);

  // Private admin portal opener via #admin / ?admin=1 or Ctrl/Cmd+Shift+M
  const requestAdminPortal = useCallback(
    async (targetTab: StudioTab = 'projects', editProjId?: string | null) => {
      const status = await refreshAdminStatus();
      if (!status.serverAuthAvailable || status.authenticated) {
        setStudioTab(targetTab);
        setStudioEditProjectId(editProjId ?? null);
        setStudioOpen(true);
      } else {
        setAuthModalOpen(true);
      }
    },
    [refreshAdminStatus]
  );

  useEffect(() => {
    void refreshAdminStatus();

    const checkUrlTrigger = () => {
      const params = new URLSearchParams(window.location.search);
      if (window.location.hash === '#admin' || params.get('admin') === '1') {
        if (window.location.hash === '#admin') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        if (params.get('admin') === '1') {
          params.delete('admin');
          const nextSearch = params.toString();
          window.history.replaceState(
            null,
            '',
            window.location.pathname + (nextSearch ? `?${nextSearch}` : '') + window.location.hash
          );
        }
        void requestAdminPortal();
      }
    };

    checkUrlTrigger();

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        void requestAdminPortal();
      }
    };

    window.addEventListener('hashchange', checkUrlTrigger);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkUrlTrigger);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [refreshAdminStatus, requestAdminPortal]);

  useEffect(() => {
    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        });

        if (window.scrollY < 80) {
          setActiveSectionId('top');
          return;
        }

        let bestId = '';
        let bestRatio = 0;
        for (const id of SECTION_IDS) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveSectionId(bestId);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const onScrollTop = () => {
      if (window.scrollY < 80) setActiveSectionId('top');
    };
    window.addEventListener('scroll', onScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollTop);
    };
  }, []);

  const canEditCms = authChecked && (!serverAuthAvailable || isAdmin);

  const handleUpdateData = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      if (serverAuthAvailable && !isAdmin) return;
      setData((prev) => {
        const next = updater(prev);
        void savePortfolioData(next);
        return next;
      });
    },
    [serverAuthAvailable, isAdmin]
  );

  const handleResetAll = useCallback(() => {
    if (serverAuthAvailable && !isAdmin) return;
    void resetPortfolioData().then((fresh) => {
      setData(fresh);
    });
  }, [serverAuthAvailable, isAdmin]);

  const handleSignOut = useCallback(async () => {
    await logoutAdmin();
    setIsAdmin(false);
    setStudioOpen(false);
  }, []);

  const handleNavigateSection = useCallback(
    (sectionId: string, requestedTab?: PortfolioTab) => {
      let resolvedSection = sectionId;
      let resolvedTab = requestedTab;

      if (sectionId === 'projects') {
        resolvedSection = 'portfolio';
        resolvedTab = resolvedTab ?? 'projects';
      } else if (sectionId === 'education-certifications') {
        resolvedSection = 'portfolio';
        resolvedTab = resolvedTab ?? 'education';
      } else if (sectionId === 'library') {
        resolvedSection = 'portfolio';
        resolvedTab = resolvedTab ?? 'learning';
      }

      if (resolvedSection === 'portfolio' && resolvedTab) {
        setPortfolioTab(resolvedTab);
      }

      setActiveSectionId(resolvedSection);
      const el = document.getElementById(resolvedSection);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    []
  );

  const openStudio = useCallback(
    (tab: StudioTab = 'projects', editProjId?: string | null) => {
      if (serverAuthAvailable && !isAdmin) {
        void requestAdminPortal(tab, editProjId);
        return;
      }
      setStudioTab(tab);
      setStudioEditProjectId(editProjId ?? null);
      setStudioOpen(true);
    },
    [serverAuthAvailable, isAdmin, requestAdminPortal]
  );

  const { lang } = useLanguage();
  const localizedProfile = localizeProfile(data.profile, lang);

  const handleSelectSkillByNameOrId = useCallback(
    (nameOrId: string) => {
      const lower = nameOrId.toLowerCase();
      const matched = data.skills.find(
        (s) =>
          s.id === nameOrId ||
          s.name.toLowerCase() === lower ||
          (s.ar?.name && s.ar.name.toLowerCase() === lower) ||
          (s.tools ?? []).some((t) => t.toLowerCase() === lower)
      );
      if (matched) {
        setHighlightedSkillId(matched.id);
      }
      handleNavigateSection('skills');
    },
    [data.skills, handleNavigateSection]
  );

  const activeProject: ProjectItem | null =
    data.projects.find((p) => p.id === activeProjectId) ?? null;

  return (
    <div className="min-h-screen bg-[#F8F8FC] text-[#111A32]">
      <Header
        brandMark={localizedProfile.brandMark}
        fullName={localizedProfile.fullName}
        activeSectionId={activeSectionId}
        showStudioButton={canEditCms}
        showSignOut={serverAuthAvailable && isAdmin}
        onOpenStudio={() => openStudio('projects')}
        onSignOut={() => void handleSignOut()}
        onNavigateSection={handleNavigateSection}
      />

      <main className={isLoaded ? 'opacity-100 transition-opacity duration-200' : 'opacity-95'}>
        {/* 1. Home */}
        <HeroSection data={data} onNavigateSection={handleNavigateSection} />

        {/* 2. About Me */}
        <AboutSection
          profile={data.profile}
          education={data.education}
          experience={data.experience}
          onNavigateSection={handleNavigateSection}
        />

        {/* 3. Unified Portfolio (5 Categories) */}
        <UnifiedPortfolioSection
          data={data}
          activeTab={portfolioTab}
          onChangeTab={setPortfolioTab}
          onSelectProject={(project) => setActiveProjectId(project.id)}
        />

        {/* 4. Skills & Technologies */}
        <SkillsNetworkSection
          skills={data.skills}
          projects={data.projects}
          library={data.library}
          experiments={data.experiments}
          journey={data.journey}
          highlightedSkillId={highlightedSkillId}
          onOpenProject={(pid) => setActiveProjectId(pid)}
          onNavigateSection={handleNavigateSection}
        />

        {/* 5. My Journey */}
        <JourneySection
          items={data.journey}
          onOpenProject={(pid) => setActiveProjectId(pid)}
        />

        {/* 6. Innovation Lab */}
        <ExperimentLabSection
          experiments={data.experiments}
          projects={data.projects}
          onOpenProject={(pid) => setActiveProjectId(pid)}
        />

        {/* 7. Let's Connect */}
        <ConnectSection
          profile={data.profile}
          contact={data.contact}
          onOpenStudio={() => openStudio('projects')}
        />
      </main>

      {/* Detailed Project Case Study Modal */}
      <ProjectCaseStudyModal
        project={activeProject}
        allProjects={data.projects}
        library={data.library}
        experiments={data.experiments}
        onClose={() => setActiveProjectId(null)}
        onSelectProject={(pid) => setActiveProjectId(pid)}
        onNavigateSection={handleNavigateSection}
        onSelectSkillInGraph={handleSelectSkillByNameOrId}
      />

      {/* Server-Backed Admin Authentication Modal (only when server auth API exists) */}
      {serverAuthAvailable && (
        <AdminAuthModal
          open={authModalOpen}
          requiresSetup={requiresAdminSetup}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={() => {
            setIsAdmin(true);
            setRequiresAdminSetup(false);
            setAuthModalOpen(false);
            setStudioTab('projects');
            setStudioOpen(true);
          }}
        />
      )}

      {/* Studio CMS */}
      {canEditCms && (
        <StudioCmsModal
          open={studioOpen}
          serverAuthAvailable={serverAuthAvailable}
          initialTab={studioTab}
          initialEditProjectId={studioEditProjectId}
          data={data}
          onClose={() => setStudioOpen(false)}
          onSignOut={() => void handleSignOut()}
          onUpdateData={handleUpdateData}
          onResetAll={handleResetAll}
        />
      )}
    </div>
  );
}
