import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell, RequireAuth } from './components/layout'
import { ToastProvider } from './components/ui'
import { ApprovalsPage } from './pages/ApprovalsPage'
import { CandidateDiscoveryPage } from './pages/CandidateDiscoveryPage'
import { CandidateProfilePage } from './pages/CandidateProfilePage'
import { CandidatesPage } from './pages/CandidatesPage'
import { TwoWayInterviewSetsPage } from './pages/TwoWayInterviewSetsPage'
import { ConfigureInterviewSetPage } from './pages/ConfigureInterviewSetPage'
import { ScheduledInterviewsPage } from './pages/ScheduledInterviewsPage'
import { TwoWayInterviewsPage } from './pages/TwoWayInterviewsPage'
import { InterviewPlanPage } from './pages/InterviewPlanPage'
import { CreateJobPage } from './pages/CreateJobPage'
import { DashboardPage } from './pages/DashboardPage'
import { JobApplicationsPage } from './pages/JobApplicationsPage'
import { JobsPage } from './pages/JobsPage'
import { JeevesAiPage } from './pages/JeevesAiPage'
import { CreatePreInterviewSetPage } from './pages/CreatePreInterviewSetPage'
import { PreInterviewSetDetailPage } from './pages/PreInterviewSetDetailPage'
import { KnowledgebaseArticlePage } from './pages/KnowledgebaseArticlePage'
import { KnowledgebasePage } from './pages/KnowledgebasePage'
import { CopilotSetupPage } from './pages/CopilotSetupPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ModulePage } from './pages/ModulePage'
import { MyApplicationsPage } from './pages/MyApplicationsPage'
import { MyDocumentsPage } from './pages/MyDocumentsPage'
import { MyJobsPage } from './pages/MyJobsPage'
import { MyProfilePage } from './pages/MyProfilePage'
import { CreateOneWayInterviewPage } from './pages/CreateOneWayInterviewPage'
import { InterviewSchedulerPage } from './pages/InterviewSchedulerPage'
import { OneWayInterviewDetailPage } from './pages/OneWayInterviewDetailPage'
import { OneWayViewAssessmentPage } from './pages/OneWayViewAssessmentPage'
import { OneWayInterviewsPage } from './pages/OneWayInterviewsPage'
import { ReportsPage } from './pages/ReportsPage'
import { OfferManagementReportPage } from './pages/OfferManagementReportPage'
import { TalentCrmReportPage } from './pages/TalentCrmReportPage'
import { UsageReportPage } from './pages/UsageReportPage'
import { ScoreAccuracyPage } from './pages/ScoreAccuracyPage'
import { AiVsRecruiterPage } from './pages/AiVsRecruiterPage'
import { ScoreTrendsPage } from './pages/ScoreTrendsPage'
import { PipelineFunnelPage } from './pages/PipelineFunnelPage'
import { AuditLogPage } from './pages/AuditLogPage'
import { SourceEffectivenessPage } from './pages/SourceEffectivenessPage'
import { JobStatisticsOverviewPage } from './pages/JobStatisticsOverviewPage'
import { HiringStageTimeAnalyticsPage } from './pages/HiringStageTimeAnalyticsPage'
import { OfferHiredDistributionPage } from './pages/OfferHiredDistributionPage'
import { CreateOfferPage } from './pages/CreateOfferPage'
import { OfferManagementPage } from './pages/OfferManagementPage'
import { SettingsLandingPage } from './pages/SettingsLandingPage'
import { SettingsPage } from './pages/SettingsPage'
import { AgenciesPage } from './pages/partners/AgenciesPage'
import { AgencyDetailPage } from './pages/partners/AgencyDetailPage'
import { AgencyFormPage } from './pages/partners/AgencyFormPage'
import { ClientDetailPage } from './pages/partners/ClientDetailPage'
import { ClientFormPage } from './pages/partners/ClientFormPage'
import { ClientsListPage } from './pages/partners/ClientsListPage'
import { TalentCrmPage } from './pages/TalentCrmPage'
import { CreateTalentPoolPage } from './pages/CreateTalentPoolPage'
import { TalentPoolDetailPage } from './pages/TalentPoolDetailPage'
import { CampaignDetailPage } from './pages/CampaignDetailPage'
import { CampaignsPage } from './pages/CampaignsPage'
import { CreateCampaignPage } from './pages/CreateCampaignPage'
import { CommunicationHubPage } from './pages/CommunicationHubPage'
import { TelephonicInterviewPage } from './pages/TelephonicInterviewPage'
import { CreateTelephonicInterviewSetPage } from './pages/CreateTelephonicInterviewSetPage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/copilot-setup"
            element={
              <RequireAuth>
                <CopilotSetupPage />
              </RequireAuth>
            }
          />

          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/knowledgebase" element={<KnowledgebasePage />} />
            <Route
              path="/knowledgebase/:articleId"
              element={<KnowledgebaseArticlePage />}
            />
            <Route path="/my-applications" element={<MyApplicationsPage />} />
            <Route path="/my-documents" element={<MyDocumentsPage />} />
            <Route path="/my-jobs" element={<MyJobsPage />} />
            <Route path="/my-profile" element={<MyProfilePage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/new" element={<CreateJobPage />} />
            <Route
              path="/jobs/:jobCode/applications"
              element={<JobApplicationsPage />}
            />
            <Route
              path="/jobs/:jobCode/applications/:applicantId"
              element={<CandidateProfilePage />}
            />
            <Route path="/candidates" element={<CandidatesPage />} />
            <Route path="/candidates/:candidateId" element={<CandidateProfilePage />} />
            <Route
              path="/candidate-discovery"
              element={<CandidateDiscoveryPage />}
            />
            <Route path="/approvals" element={<ApprovalsPage />} />
            <Route path="/clients" element={<ClientsListPage />} />
            <Route path="/clients/new" element={<ClientFormPage />} />
            <Route path="/clients/:clientId" element={<ClientDetailPage />} />
            <Route path="/clients/:clientId/edit" element={<ClientFormPage />} />
            <Route path="/agencies" element={<AgenciesPage />} />
            <Route path="/agencies/new" element={<AgencyFormPage />} />
            <Route path="/agencies/:agencyId" element={<AgencyDetailPage />} />
            <Route path="/agencies/:agencyId/edit" element={<AgencyFormPage />} />
            <Route path="/client-management/*" element={<Navigate to="/clients" replace />} />
            <Route
              path="/talent-crm"
              element={<Navigate to="/talent-crm/talent-pool" replace />}
            />
            <Route path="/talent-crm/campaigns" element={<CampaignsPage />} />
            <Route
              path="/talent-crm/campaigns/new"
              element={<CreateCampaignPage />}
            />
            <Route
              path="/talent-crm/campaigns/:campaignId"
              element={<CampaignDetailPage />}
            />
            <Route
              path="/talent-crm/talent-pool"
              element={<TalentCrmPage />}
            />
            <Route
              path="/talent-crm/talent-pool/new"
              element={<CreateTalentPoolPage />}
            />
            <Route
              path="/talent-crm/talent-pool/:poolId"
              element={<TalentPoolDetailPage />}
            />
            <Route path="/jeeves-ai" element={<JeevesAiPage />} />
            <Route
              path="/jeeves-ai/pre-interview-sets/new"
              element={<CreatePreInterviewSetPage />}
            />
            <Route
              path="/jeeves-ai/pre-interview-sets/:setId/edit"
              element={<CreatePreInterviewSetPage />}
            />
            <Route
              path="/jeeves-ai/pre-interview-sets/:setId"
              element={<PreInterviewSetDetailPage />}
            />
            <Route
              path="/telephonic-interview"
              element={<TelephonicInterviewPage />}
            />
            <Route
              path="/telephonic-interview/sets/new"
              element={<CreateTelephonicInterviewSetPage />}
            />
            <Route path="/e2e-interviews" element={<ModulePage />} />
            <Route
              path="/e2e-interviews/one-way"
              element={<OneWayInterviewsPage />}
            />
            <Route
              path="/e2e-interviews/one-way/new"
              element={<CreateOneWayInterviewPage />}
            />
            <Route
              path="/e2e-interviews/one-way/:interviewId"
              element={<OneWayInterviewDetailPage />}
            />
            <Route
              path="/e2e-interviews/one-way/:interviewId/assessment/:inviteId"
              element={<OneWayViewAssessmentPage />}
            />
            <Route
              path="/e2e-interviews/one-way/:interviewId/edit"
              element={<CreateOneWayInterviewPage />}
            />
            <Route
              path="/e2e-interviews/two-way"
              element={<Navigate to="/e2e-interviews/two-way/interview-sets" replace />}
            />
            <Route path="/e2e-interviews/two-way/interview-sets" element={<TwoWayInterviewSetsPage />} />
            <Route
              path="/e2e-interviews/two-way/interview-sets/new"
              element={<ConfigureInterviewSetPage />}
            />
            <Route
              path="/e2e-interviews/two-way/interview-sets/:setId/edit"
              element={<ConfigureInterviewSetPage />}
            />
            <Route path="/e2e-interviews/two-way/scheduled" element={<ScheduledInterviewsPage />} />
            <Route path="/e2e-interviews/two-way/interviews" element={<TwoWayInterviewsPage />} />
            <Route
              path="/e2e-interviews/two-way/interviews/:interviewId/plan"
              element={<InterviewPlanPage />}
            />
            <Route
              path="/e2e-interviews/scheduler"
              element={<InterviewSchedulerPage />}
            />
            <Route
              path="/e2e-interviews/schedule"
              element={<InterviewSchedulerPage />}
            />
            <Route path="/e2e-interviews/feedback" element={<ModulePage />} />
            <Route path="/offer-management" element={<OfferManagementPage />} />
            <Route path="/offer-management/new" element={<CreateOfferPage />} />
            <Route path="/communication-hub" element={<CommunicationHubPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route
              path="/reports/job-statistics-overview"
              element={<JobStatisticsOverviewPage />}
            />
            <Route
              path="/reports/hiring-stage-time-analytics"
              element={<HiringStageTimeAnalyticsPage />}
            />
            <Route
              path="/reports/offer-hired-distribution"
              element={<OfferHiredDistributionPage />}
            />
            <Route
              path="/reports/offer-management"
              element={<OfferManagementReportPage />}
            />
            <Route
              path="/reports/talent-crm"
              element={<TalentCrmReportPage />}
            />
            <Route path="/reports/usage-report" element={<UsageReportPage />} />
            <Route path="/reports/score-accuracy" element={<ScoreAccuracyPage />} />
            <Route path="/reports/ai-vs-recruiter" element={<AiVsRecruiterPage />} />
            <Route path="/reports/score-trends" element={<ScoreTrendsPage />} />
            <Route path="/reports/pipeline-funnel" element={<PipelineFunnelPage />} />
            <Route path="/reports/audit-log" element={<AuditLogPage />} />
            <Route path="/reports/source-effectiveness" element={<SourceEffectivenessPage />} />
            <Route path="/settings" element={<SettingsLandingPage />} />
            <Route path="/settings/:sectionId" element={<SettingsPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
