import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AboutSection } from '../components/AboutSection';
import { HeroSection } from '../components/HeroSection';
import { LeaveReviewModal } from '../components/LeaveReviewModal';
import { Navbar } from '../components/Navbar';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { ProjectsSection } from '../components/ProjectsSection';
import { ResumeSection } from '../components/ResumeSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { ServicesFooter } from '../components/ServicesFooter';
import { StartProjectModal } from '../components/StartProjectModal';
import { TimelineStrip } from '../components/TimelineStrip';
import {
  fetchApprovedReviews,
  fetchProjects,
  fetchResumeUrl,
  subscribeToDataUpdates,
} from '../lib/storage';
import { supabaseConfigError } from '../lib/supabase';
import type { HeroMode, Project, Review } from '../types/portfolio';

export function HomePage() {
  const [heroMode, setHeroMode] = useState<HeroMode>('web');
  const [projects, setProjects] = useState<Project[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [resumeUrl, setResumeUrl] = useState<string>('/resume.pdf');
  const [loading, setLoading] = useState<boolean>(!supabaseConfigError);
  const [dataError, setDataError] = useState<string | null>(supabaseConfigError);
  const [startProjectOpen, setStartProjectOpen] = useState(false);
  const [leaveReviewOpen, setLeaveReviewOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const loadData = useCallback(async () => {
    void fetchResumeUrl().then((url) => setResumeUrl(url));

    if (supabaseConfigError) {
      setDataError(supabaseConfigError);
      setLoading(false);
      return;
    }

    setLoading(true);
    setDataError(null);
    const errors: string[] = [];

    const [projectsRes, reviewsRes] = await Promise.allSettled([
      fetchProjects(),
      fetchApprovedReviews(),
    ]);

    if (projectsRes.status === 'fulfilled') {
      setProjects(projectsRes.value);
    } else {
      errors.push(
        projectsRes.reason instanceof Error
          ? projectsRes.reason.message
          : 'Failed to load projects from Supabase.'
      );
    }

    if (reviewsRes.status === 'fulfilled') {
      setReviews(reviewsRes.value);
    } else {
      errors.push(
        reviewsRes.reason instanceof Error
          ? reviewsRes.reason.message
          : 'Failed to load reviews from Supabase.'
      );
    }

    if (errors.length > 0) {
      setDataError(errors.join(' '));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
    return subscribeToDataUpdates(() => {
      void loadData();
    });
  }, [loadData]);

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#FAF7F2] text-[#1C1917]">
      <div className="relative">
        <Navbar onStartProject={() => setStartProjectOpen(true)} />

        <main>
          {dataError && (
            <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800 sm:text-sm"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span className="min-w-0 break-words">{dataError}</span>
              </div>
            </div>
          )}

          <HeroSection
            projects={projects}
            heroMode={heroMode}
            onChangeHeroMode={setHeroMode}
            onStartProject={() => setStartProjectOpen(true)}
            onInspectProject={(project) => setActiveProject(project)}
          />

          <TimelineStrip />

          <AboutSection />

          {loading ? (
            <section id="projects" className="scroll-mt-24 py-16 sm:py-24">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <p className="text-sm text-[#57534E]">Loading live projects from Supabase...</p>
              </div>
            </section>
          ) : (
            <ProjectsSection
              projects={projects}
              heroMode={heroMode}
              onInspectProject={(project) => setActiveProject(project)}
            />
          )}

          <ResumeSection resumeUrl={resumeUrl} />

          <ReviewsSection
            reviews={reviews}
            onLeaveReview={() => setLeaveReviewOpen(true)}
          />

          <ServicesFooter onStartProject={() => setStartProjectOpen(true)} />
        </main>
      </div>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onStartSimilar={() => setStartProjectOpen(true)}
      />

      <StartProjectModal
        open={startProjectOpen}
        onClose={() => setStartProjectOpen(false)}
      />

      <LeaveReviewModal
        open={leaveReviewOpen}
        onClose={() => setLeaveReviewOpen(false)}
      />
    </div>
  );
}
