import {
  getOneWayInterviewById,
  getOneWayInvites,
  type OneWayInterview,
  type OneWayInvite,
} from './oneWayInterviews'

export type AssessmentSkillTone = 'match' | 'partial' | 'miss'

export type AssessmentSkillTag = {
  id: string
  label: string
  tone: AssessmentSkillTone
}

export type AssessmentBarTone = 'green' | 'red' | 'amber'

export type AssessmentSkillGroup = {
  id: 'duties' | 'must' | 'good'
  title: string
  percent: number
  tone: AssessmentBarTone
  /** AI's reasoning behind the match percentage. */
  aiExplanation: string
  tags: AssessmentSkillTag[]
}

/** The question each skill group answers, shown under its score bar. */
export const SKILL_GROUP_PROMPT: Record<AssessmentSkillGroup['id'], string> = {
  duties:
    'Does the candidate’s experience cover the duties and responsibilities of the role?',
  must: 'Does the candidate demonstrate the skills the role cannot do without?',
  good: 'Does the candidate bring the extra skills that would strengthen the role?',
}

export type AssessmentRoundStatus = 'Completed' | 'Pending' | 'Expired'

type AssessmentRoundBase = {
  id: string
  label: string
  /** Short focus of the round, e.g. "Screening". */
  name: string
  templateName: string
  invitedOn: string
  /** Outcome / next step of this round for the candidate. */
  currentStatus: string
}

/**
 * One interview round. Only completed rounds have results; pending and
 * expired rounds carry the dates that explain why there is nothing yet.
 */
export type AssessmentRoundTab =
  | (AssessmentRoundBase & {
      status: 'Completed'
      completedOn: string
      result: AssessmentRoundResult
    })
  | (AssessmentRoundBase & { status: 'Pending'; dueOn: string })
  | (AssessmentRoundBase & { status: 'Expired'; expiredOn: string })

/** Everything recorded for a completed round. */
export type AssessmentRoundResult = {
  aiScore: number
  mustHaveMatched: string
  goodToHaveMatched: string
  skillGroups: AssessmentSkillGroup[]
  interviewDuration: string
  questions: AssessmentVideoQuestion[]
  proctoring: AssessmentProctorMetric[]
  aiAssessment: AiAssessmentPanel
  recruiterRating: number
  hmRating: number
  hmNotes: string
  hmDecision: string
}

export type AssessmentVideoQuestion = {
  id: string
  number: number
  question: string
  answer: string
  duration: string
  retakes: number
  skillTag: string
}

export type AssessmentProctorId =
  | 'copy'
  | 'refresh'
  | 'edit'
  | 'focus'
  | 'eyes'
  | 'phone'
  | 'ai'

export type AssessmentProctorTone =
  | 'green'
  | 'amber'
  | 'pink'
  | 'red'
  | 'yellow'

export type AssessmentProctorMetric = {
  id: AssessmentProctorId
  label: string
  value: string
  tone: AssessmentProctorTone
}

export type AssessmentMatchRow = {
  id: string
  label: string
  percent: number
  tone: 'green' | 'amber'
}

export type AiSummaryCategory = {
  id: string
  title: string
  prompt: string
  stars: number
  feedback: string
}

export type AiEvaluationDetail = {
  id: string
  number: number
  question: string
  stars: number
  candidateAnswer: string
  aiEvaluation: string
  scorePercent: number
}

/** One labelled point of the AI's overall recommendation. */
export type AiRecommendationPoint = {
  label: string
  text: string
}

export type AiAssessmentPanel = {
  overallSummary: string
  /** Labelled breakdown of the recommendation; falls back to the summary. */
  recommendationPoints?: AiRecommendationPoint[]
  overallStars: number
  feedbackVote: 'up' | 'down' | null
  summaryPercent: number
  categories: AiSummaryCategory[]
  evaluations: AiEvaluationDetail[]
}

export type OneWayAssessment = {
  invite: OneWayInvite
  interview: OneWayInterview
  jobLabel: string
  recruiterName: string
  recruiterEmail: string
  overallStars: number
  rounds: AssessmentRoundTab[]
  /** Candidate-level pipeline status (header tag). */
  recruiterStatus: string
  resumeMatchPercent: number
  matchRows: AssessmentMatchRow[]
  cvSummary: {
    currentRole: string
    experience: string
    education: string
    skills: string[]
  }
  jobDescription: {
    title: string
    department: string
    location: string
    requirements: string[]
  }
}

const SKILL_GROUPS: AssessmentSkillGroup[] = [
  {
    id: 'duties',
    title: 'Job Duties & Responsibilities',
    percent: 82,
    tone: 'green',
    aiExplanation:
      'The candidate referenced roadmap ownership, release planning and OKRs, but gave few concrete examples of adoption tracking or feedback loops.',
    tags: [
      { id: 'd1', label: 'Product Roadmap Ownership', tone: 'match' },
      { id: 'd2', label: 'PRD and Backlog Management', tone: 'match' },
      { id: 'd3', label: 'Cross-functional Coordination', tone: 'match' },
      { id: 'd4', label: 'Feature Adoption Tracking', tone: 'partial' },
      { id: 'd5', label: 'Release Planning', tone: 'match' },
      { id: 'd6', label: 'Customer Feedback Loops', tone: 'partial' },
      { id: 'd7', label: 'OKR Definition', tone: 'match' },
    ],
  },
  {
    id: 'must',
    title: 'Must have Skills',
    percent: 45,
    tone: 'red',
    aiExplanation:
      'Answers did not show product management or data analysis depth, and requirements gathering was not addressed. Stakeholder work and KPIs came through clearly.',
    tags: [
      { id: 'm1', label: 'Product Management', tone: 'miss' },
      { id: 'm2', label: 'HR Tech Knowledge', tone: 'match' },
      { id: 'm3', label: 'Data Analysis', tone: 'miss' },
      { id: 'm4', label: 'Stakeholder Management', tone: 'match' },
      { id: 'm5', label: 'Workflow Design', tone: 'partial' },
      { id: 'm6', label: 'Requirements Gathering', tone: 'miss' },
      { id: 'm7', label: 'Prioritization Frameworks', tone: 'partial' },
      { id: 'm8', label: 'Metrics & KPIs', tone: 'match' },
    ],
  },
  {
    id: 'good',
    title: 'Good to have Skills',
    percent: 65,
    tone: 'amber',
    aiExplanation:
      'Some exposure to compliance and experiment design, but no evidence of AI products or API product sense.',
    tags: [
      { id: 'g1', label: 'AI Products', tone: 'miss' },
      { id: 'g2', label: 'Global Compliance', tone: 'match' },
      { id: 'g3', label: 'ATS/HRMS Exposure', tone: 'partial' },
      { id: 'g4', label: 'UX Fundamentals', tone: 'partial' },
      { id: 'g5', label: 'Workflow Engines', tone: 'partial' },
      { id: 'g6', label: 'API Product Sense', tone: 'miss' },
      { id: 'g7', label: 'Experiment Design', tone: 'match' },
    ],
  },
]

const QUESTIONS: AssessmentVideoQuestion[] = [
  {
    id: 'q1',
    number: 1,
    question:
      'Can you describe a time when you analyzed a large dataset to identify trends? What was the outcome of your analysis?',
    answer:
      'The time started, 50 five, fifty three, two, fifty one, 50. Can you describe your answer for software development life?',
    duration: '00:11',
    retakes: 0,
    skillTag: 'Data Analysis',
  },
  {
    id: 'q2',
    number: 2,
    question:
      'Tell me about a predictive model you developed and how stakeholders used the insights.',
    answer:
      'I built a churn model that flagged at-risk accounts weekly and shared dashboards with CS leads.',
    duration: '00:11',
    retakes: 1,
    skillTag: 'Product Management',
  },
  {
    id: 'q3',
    number: 3,
    question:
      'Describe an experience where you collaborated with stakeholders to prioritize a roadmap.',
    answer:
      'We ran a scoring workshop, aligned on impact versus effort, and locked a quarterly plan.',
    duration: '00:11',
    retakes: 0,
    skillTag: 'Stakeholder Management',
  },
]

const PROCTORING: AssessmentProctorMetric[] = [
  { id: 'copy', label: 'Copy Link', value: '00', tone: 'green' },
  { id: 'refresh', label: 'Refresh Page', value: '01', tone: 'amber' },
  { id: 'edit', label: 'Edit Settings', value: '04', tone: 'pink' },
  { id: 'focus', label: 'Focus Lost', value: '09', tone: 'red' },
  { id: 'eyes', label: 'Eyes off Screen', value: '02', tone: 'yellow' },
  { id: 'phone', label: 'Phone Detected', value: '00', tone: 'green' },
  { id: 'ai', label: 'AI Responded', value: '00', tone: 'pink' },
]

const AI_CATEGORIES: AiSummaryCategory[] = [
  {
    id: 'technical',
    title: 'Technical Skills',
    prompt:
      'Does the candidate demonstrate the technical depth the role requires?',
    stars: 4,
    feedback:
      'Limited demonstration of technical depth; answers stayed surface-level without concrete systems or metrics.',
  },
  {
    id: 'leadership',
    title: 'Leadership',
    prompt: 'Does the candidate show ownership, initiative and influence?',
    stars: 4,
    feedback:
      'No clear evidence of leadership, ownership, or influence over outcomes in the responses provided.',
  },
  {
    id: 'communication',
    title: 'Communication Skills',
    prompt: 'Are the answers clear, structured and well articulated?',
    stars: 4,
    feedback:
      'Answers were often unclear and lacked structure, making it hard to follow the candidate’s intent.',
  },
]

/** AI write-ups keyed by video question id — reuses Q/A text from QUESTIONS. */
const AI_EVALUATION_NOTES: Record<
  string,
  { aiEvaluation: string; scorePercent: number; stars: number }
> = {
  q1: {
    stars: 4,
    scorePercent: 0,
    aiEvaluation:
      'The response does not address the question. There is no example of dataset analysis, trends identified, or measurable outcome.',
  },
  q2: {
    stars: 4,
    scorePercent: 20,
    aiEvaluation:
      'Mentions a predictive model and stakeholder usage, but lacks depth on methodology, validation, and business impact.',
  },
  q3: {
    stars: 4,
    scorePercent: 20,
    aiEvaluation:
      'Shows a basic prioritization approach, but does not explain trade-offs, stakeholder conflict, or follow-through results.',
  },
}

/** Joins a round's video questions with the AI write-up for each one. */
function buildEvaluations(
  questions: AssessmentVideoQuestion[],
  notes: Record<
    string,
    { aiEvaluation: string; scorePercent: number; stars: number }
  >,
): AiEvaluationDetail[] {
  return questions.flatMap((question): AiEvaluationDetail[] => {
    const note = notes[question.id]
    if (!note) return []
    return [
      {
        id: `ae-${question.id}`,
        number: question.number,
        question: question.question,
        candidateAnswer: question.answer,
        stars: note.stars,
        aiEvaluation: note.aiEvaluation,
        scorePercent: note.scorePercent,
      },
    ]
  })
}

const AI_ASSESSMENT: AiAssessmentPanel = {
  overallSummary:
    'The candidate struggled to provide coherent and relevant answers to the interview questions. There was a lack of specific examples and clarity in their responses, which hindered the assessment of their skills and experiences. Given the unclear communication and insufficient detail, I would not recommend moving forward with this candidate.',
  recommendationPoints: [
    {
      label: 'Educational Background',
      text: "No information was given about the candidate's education, degrees, certifications, or training.",
    },
    {
      label: 'Work Experience',
      text: "No information was given about the candidate's prior roles, years of experience, or work history.",
    },
    {
      label: 'Technical Skills',
      text: 'No technical details were provided. The answer did not describe manual testing, test cases, defect tracking, tools, or any related testing skills.',
    },
    {
      label: 'Leadership',
      text: 'No leadership example was given. The response did not show initiative, teamwork, decision-making, or collaboration.',
    },
    {
      label: 'Communication Skills',
      text: 'The response was extremely brief and provided no substantive information. It did not demonstrate clarity, structure, or depth in communication.',
    },
  ],
  overallStars: 1,
  feedbackVote: 'up',
  summaryPercent: 88,
  categories: AI_CATEGORIES,
  evaluations: buildEvaluations(QUESTIONS, AI_EVALUATION_NOTES),
}

/* ---------------------------------------------------------------- Round 2 */

const R2_SKILL_GROUPS: AssessmentSkillGroup[] = [
  {
    id: 'duties',
    title: 'Job Duties & Responsibilities',
    percent: 88,
    tone: 'green',
    aiExplanation:
      'Clear, practical examples of employee relations, performance reviews and change management. Workforce planning was covered only at a high level.',
    tags: [
      { id: 'd1', label: 'Policy Implementation', tone: 'match' },
      { id: 'd2', label: 'Employee Relations', tone: 'match' },
      { id: 'd3', label: 'Performance Reviews', tone: 'match' },
      { id: 'd4', label: 'Workforce Planning', tone: 'partial' },
      { id: 'd5', label: 'Change Management', tone: 'match' },
    ],
  },
  {
    id: 'must',
    title: 'Must have Skills',
    percent: 72,
    tone: 'amber',
    aiExplanation:
      'Strong on data analysis, stakeholder management and labour law. Conflict resolution was not demonstrated with a real case.',
    tags: [
      { id: 'm1', label: 'Data Analysis', tone: 'match' },
      { id: 'm2', label: 'Stakeholder Management', tone: 'match' },
      { id: 'm3', label: 'HR Analytics', tone: 'partial' },
      { id: 'm4', label: 'Labour Law', tone: 'match' },
      { id: 'm5', label: 'Conflict Resolution', tone: 'miss' },
      { id: 'm6', label: 'Metrics & KPIs', tone: 'match' },
    ],
  },
  {
    id: 'good',
    title: 'Good to have Skills',
    percent: 70,
    tone: 'amber',
    aiExplanation:
      'Hands-on with HRMS configuration and coaching; survey design was not mentioned.',
    tags: [
      { id: 'g1', label: 'HRMS Configuration', tone: 'match' },
      { id: 'g2', label: 'Global Compliance', tone: 'partial' },
      { id: 'g3', label: 'Coaching', tone: 'match' },
      { id: 'g4', label: 'Survey Design', tone: 'miss' },
    ],
  },
]

const R2_QUESTIONS: AssessmentVideoQuestion[] = [
  {
    id: 'r2q1',
    number: 1,
    question:
      'Walk us through how you would use attrition data to recommend a retention plan to leadership.',
    answer:
      'I would segment attrition by tenure and team, identify the top drivers from exit surveys, and propose targeted interventions with a quarterly review.',
    duration: '01:42',
    retakes: 0,
    skillTag: 'HR Analytics',
  },
  {
    id: 'r2q2',
    number: 2,
    question:
      'Describe a time you handled a sensitive employee relations case. What steps did you follow?',
    answer:
      'I documented the complaint, ran a neutral investigation with both parties, involved legal early, and closed it with a written outcome.',
    duration: '02:05',
    retakes: 1,
    skillTag: 'Employee Relations',
  },
  {
    id: 'r2q3',
    number: 3,
    question:
      'How do you align HR initiatives with business goals when stakeholders disagree?',
    answer:
      'I map each initiative to a business KPI, share the trade-offs openly, and agree on a pilot before scaling.',
    duration: '01:18',
    retakes: 0,
    skillTag: 'Stakeholder Management',
  },
]

const R2_PROCTORING: AssessmentProctorMetric[] = [
  { id: 'copy', label: 'Copy Link', value: '00', tone: 'green' },
  { id: 'refresh', label: 'Refresh Page', value: '00', tone: 'green' },
  { id: 'edit', label: 'Edit Settings', value: '01', tone: 'amber' },
  { id: 'focus', label: 'Focus Lost', value: '02', tone: 'amber' },
  { id: 'eyes', label: 'Eyes off Screen', value: '01', tone: 'yellow' },
  { id: 'phone', label: 'Phone Detected', value: '00', tone: 'green' },
  { id: 'ai', label: 'AI Responded', value: '00', tone: 'green' },
]

const R2_AI_ASSESSMENT: AiAssessmentPanel = {
  overallSummary:
    'A clear improvement on the first round. The candidate gave structured, example-led answers on analytics and employee relations, and showed sound judgement on process. Depth on conflict resolution was still limited.',
  overallStars: 4,
  feedbackVote: null,
  summaryPercent: 82,
  categories: [
    {
      id: 'technical',
      title: 'Technical Skills',
      prompt:
        'Does the candidate demonstrate the technical depth the role requires?',
      stars: 4,
      feedback:
        'Good command of HR analytics; used segmentation and survey data to support recommendations.',
    },
    {
      id: 'leadership',
      title: 'Leadership',
      prompt: 'Does the candidate show ownership, initiative and influence?',
      stars: 3,
      feedback:
        'Shows ownership of cases end to end, with some evidence of influencing senior stakeholders.',
    },
    {
      id: 'communication',
      title: 'Communication Skills',
      prompt: 'Are the answers clear, structured and well articulated?',
      stars: 4,
      feedback: 'Answers were well structured and easy to follow.',
    },
  ],
  evaluations: buildEvaluations(R2_QUESTIONS, {
    r2q1: {
      stars: 4,
      scorePercent: 78,
      aiEvaluation:
        'Sound, data-led approach with clear segmentation and a review cadence. Could quantify expected impact.',
    },
    r2q2: {
      stars: 4,
      scorePercent: 80,
      aiEvaluation:
        'Follows a fair, documented process and involves legal appropriately. Strong answer.',
    },
    r2q3: {
      stars: 3,
      scorePercent: 64,
      aiEvaluation:
        'Reasonable alignment approach, but light on how disagreements were actually resolved.',
    },
  }),
}

/* ---------------------------------------------------------------- Round 3 */

const R3_SKILL_GROUPS: AssessmentSkillGroup[] = [
  {
    id: 'duties',
    title: 'Job Duties & Responsibilities',
    percent: 92,
    tone: 'green',
    aiExplanation:
      'Described leading an organisation redesign end to end, with talent reviews and leadership coaching backed by outcomes.',
    tags: [
      { id: 'd1', label: 'Strategic HR Partnering', tone: 'match' },
      { id: 'd2', label: 'Talent Reviews', tone: 'match' },
      { id: 'd3', label: 'Org Design', tone: 'match' },
      { id: 'd4', label: 'Leadership Coaching', tone: 'match' },
    ],
  },
  {
    id: 'must',
    title: 'Must have Skills',
    percent: 84,
    tone: 'green',
    aiExplanation:
      'Change management and conflict resolution were shown with concrete examples. Workforce planning could have gone deeper.',
    tags: [
      { id: 'm1', label: 'Stakeholder Management', tone: 'match' },
      { id: 'm2', label: 'Change Management', tone: 'match' },
      { id: 'm3', label: 'Conflict Resolution', tone: 'match' },
      { id: 'm4', label: 'Workforce Planning', tone: 'partial' },
      { id: 'm5', label: 'Metrics & KPIs', tone: 'match' },
    ],
  },
  {
    id: 'good',
    title: 'Good to have Skills',
    percent: 76,
    tone: 'green',
    aiExplanation:
      'Good grounding in DEI and compensation design; M&A integration and global compliance were only touched on.',
    tags: [
      { id: 'g1', label: 'M&A Integration', tone: 'partial' },
      { id: 'g2', label: 'DEI Programmes', tone: 'match' },
      { id: 'g3', label: 'Compensation Design', tone: 'match' },
      { id: 'g4', label: 'Global Compliance', tone: 'partial' },
    ],
  },
]

const R3_QUESTIONS: AssessmentVideoQuestion[] = [
  {
    id: 'r3q1',
    number: 1,
    question:
      'Tell us about an organisation redesign you led. How did you bring leaders and employees along?',
    answer:
      'I led a merge of two regional teams: co-designed the structure with leaders, ran listening sessions, and phased the change over two quarters with clear comms.',
    duration: '02:31',
    retakes: 0,
    skillTag: 'Change Management',
  },
  {
    id: 'r3q2',
    number: 2,
    question:
      'How would you coach a high-performing manager whose team engagement scores are falling?',
    answer:
      'Share the data privately, explore root causes together, agree two behaviours to change, and check in monthly with pulse results.',
    duration: '01:56',
    retakes: 0,
    skillTag: 'Leadership Coaching',
  },
]

const R3_PROCTORING: AssessmentProctorMetric[] = [
  { id: 'copy', label: 'Copy Link', value: '00', tone: 'green' },
  { id: 'refresh', label: 'Refresh Page', value: '00', tone: 'green' },
  { id: 'edit', label: 'Edit Settings', value: '00', tone: 'green' },
  { id: 'focus', label: 'Focus Lost', value: '01', tone: 'amber' },
  { id: 'eyes', label: 'Eyes off Screen', value: '00', tone: 'green' },
  { id: 'phone', label: 'Phone Detected', value: '00', tone: 'green' },
  { id: 'ai', label: 'AI Responded', value: '00', tone: 'green' },
]

const R3_AI_ASSESSMENT: AiAssessmentPanel = {
  overallSummary:
    'Strongest round so far. The candidate described a real organisation redesign with clear stakeholder management and a phased plan, and gave a practical, empathetic coaching approach. Ready for a final conversation with the hiring manager.',
  overallStars: 4,
  feedbackVote: null,
  summaryPercent: 90,
  categories: [
    {
      id: 'technical',
      title: 'Technical Skills',
      prompt:
        'Does the candidate demonstrate the technical depth the role requires?',
      stars: 4,
      feedback: 'Solid grasp of org design and change frameworks.',
    },
    {
      id: 'leadership',
      title: 'Leadership',
      prompt: 'Does the candidate show ownership, initiative and influence?',
      stars: 5,
      feedback:
        'Clear ownership of a complex change and strong influence over senior leaders.',
    },
    {
      id: 'communication',
      title: 'Communication Skills',
      prompt: 'Are the answers clear, structured and well articulated?',
      stars: 4,
      feedback: 'Concise and confident, with well-chosen examples.',
    },
  ],
  evaluations: buildEvaluations(R3_QUESTIONS, {
    r3q1: {
      stars: 5,
      scorePercent: 86,
      aiEvaluation:
        'Concrete example with co-design, listening sessions and phasing. Shows mature change leadership.',
    },
    r3q2: {
      stars: 4,
      scorePercent: 76,
      aiEvaluation:
        'Practical, data-informed coaching plan. Could mention how success would be measured.',
    },
  }),
}

export function getOneWayInvite(
  interviewId: string,
  inviteId: string,
): OneWayInvite | undefined {
  return getOneWayInvites(interviewId).find((row) => row.id === inviteId)
}

/**
 * Demo assessment payload for View Assessment (Completed invites).
 */
export function getOneWayAssessment(
  interviewId: string,
  inviteId: string,
): OneWayAssessment | undefined {
  const interview = getOneWayInterviewById(interviewId)
  const invite = getOneWayInvite(interviewId, inviteId)
  if (!interview || !invite) return undefined

  const rating = invite.rating ?? 0

  return {
    invite,
    interview,
    jobLabel: `${interview.jobReqId} : ${interview.title}`,
    recruiterName: 'Alexander Mathew',
    recruiterEmail: 'alexandar.mathew@gmail.com',
    overallStars: rating > 0 ? rating : 4,
    rounds: [
      {
        id: 'r1',
        label: 'Round 1',
        name: 'Screening',
        status: 'Completed',
        templateName: 'Interview Template 1',
        invitedOn: '06 Nov, 2025',
        completedOn: '08 Nov, 2025',
        currentStatus: 'Moved to next round',
        result: {
          aiScore: 10,
          mustHaveMatched: '3 of 8 matched',
          goodToHaveMatched: '2 of 7 matched',
          skillGroups: SKILL_GROUPS,
          interviewDuration: '6 min',
          questions: QUESTIONS,
          proctoring: PROCTORING,
          aiAssessment: AI_ASSESSMENT,
          recruiterRating: 2,
          hmRating: 2,
          hmNotes: 'Weak answers, but CV is strong. Give a second round.',
          hmDecision: 'Short List',
        },
      },
      {
        id: 'r2',
        label: 'Round 2',
        name: 'Functional',
        status: 'Completed',
        templateName: 'Interview Template 2',
        invitedOn: '09 Nov, 2025',
        completedOn: '12 Nov, 2025',
        currentStatus: 'Moved to next round',
        result: {
          aiScore: 74,
          mustHaveMatched: '5 of 6 matched',
          goodToHaveMatched: '3 of 4 matched',
          skillGroups: R2_SKILL_GROUPS,
          interviewDuration: '12 min',
          questions: R2_QUESTIONS,
          proctoring: R2_PROCTORING,
          aiAssessment: R2_AI_ASSESSMENT,
          recruiterRating: 4,
          hmRating: 4,
          hmNotes: 'Much stronger round. Move to leadership round.',
          hmDecision: 'Short List',
        },
      },
      {
        id: 'r3',
        label: 'Round 3',
        name: 'Leadership',
        status: 'Completed',
        templateName: invite.templateName,
        invitedOn: '13 Nov, 2025',
        completedOn: invite.completedOn ?? '15 Nov, 2025',
        currentStatus: 'Moved to next round',
        result: {
          aiScore: 81,
          mustHaveMatched: '4 of 5 matched',
          goodToHaveMatched: '2 of 4 matched',
          skillGroups: R3_SKILL_GROUPS,
          interviewDuration: '9 min',
          questions: R3_QUESTIONS,
          proctoring: R3_PROCTORING,
          aiAssessment: R3_AI_ASSESSMENT,
          recruiterRating: 4,
          hmRating: 3,
          hmNotes: '',
          hmDecision: 'Short List',
        },
      },
      {
        id: 'r4',
        label: 'Round 4',
        name: 'Technical',
        status: 'Completed',
        templateName: 'Interview Template 4',
        invitedOn: '16 Nov, 2025',
        completedOn: '17 Nov, 2025',
        currentStatus: 'Moved to next round',
        result: {
          aiScore: 69,
          mustHaveMatched: '4 of 6 matched',
          goodToHaveMatched: '3 of 4 matched',
          skillGroups: R2_SKILL_GROUPS,
          interviewDuration: '11 min',
          questions: R2_QUESTIONS,
          proctoring: R2_PROCTORING,
          aiAssessment: R2_AI_ASSESSMENT,
          recruiterRating: 3,
          hmRating: 3,
          hmNotes: 'Solid fundamentals. Proceed.',
          hmDecision: 'Short List',
        },
      },
      {
        id: 'r5',
        label: 'Round 5',
        name: 'Culture Fit',
        status: 'Completed',
        templateName: 'Interview Template 5',
        invitedOn: '17 Nov, 2025',
        completedOn: '18 Nov, 2025',
        currentStatus: 'Moved to next round',
        result: {
          aiScore: 85,
          mustHaveMatched: '5 of 5 matched',
          goodToHaveMatched: '3 of 4 matched',
          skillGroups: R3_SKILL_GROUPS,
          interviewDuration: '8 min',
          questions: R3_QUESTIONS,
          proctoring: R3_PROCTORING,
          aiAssessment: R3_AI_ASSESSMENT,
          recruiterRating: 5,
          hmRating: 4,
          hmNotes: 'Great values alignment.',
          hmDecision: 'Short List',
        },
      },
      {
        id: 'r6',
        label: 'Round 6',
        name: 'Case Study',
        status: 'Expired',
        templateName: 'Interview Template 6',
        invitedOn: '18 Nov, 2025',
        expiredOn: '21 Nov, 2025',
        currentStatus: 'Awaiting recruiter action',
      },
      {
        id: 'r7',
        label: 'Round 7',
        name: 'Presentation',
        status: 'Pending',
        templateName: 'Interview Template 7',
        invitedOn: '22 Nov, 2025',
        dueOn: '29 Nov, 2025',
        currentStatus: 'Awaiting candidate',
      },
      {
        id: 'r8',
        label: 'Round 8',
        name: 'Final',
        status: 'Pending',
        templateName: 'Interview Template 8',
        invitedOn: '22 Nov, 2025',
        dueOn: '02 Dec, 2025',
        currentStatus: 'Awaiting candidate',
      },
    ],
    recruiterStatus: 'Short List',
    resumeMatchPercent: 87,
    matchRows: [
      { id: 'jt', label: 'Job Title', percent: 80, tone: 'green' },
      { id: 'rq', label: 'Required Qualifications', percent: 90, tone: 'green' },
      {
        id: 'jd',
        label: 'Job Duties And Responsibilities',
        percent: 100,
        tone: 'green',
      },
      { id: 'gh', label: 'Good To Have Skills', percent: 70, tone: 'amber' },
      { id: 'mh', label: 'Must Have Skills', percent: 60, tone: 'amber' },
    ],
    cvSummary: {
      currentRole: 'Senior Product Manager',
      experience: '8 years in product management',
      education: 'MBA from Stanford University',
      skills: [
        'Product Strategy',
        'Stakeholder Management',
        'Data Analysis',
        'Agile/Scrum',
      ],
    },
    jobDescription: {
      title: interview.title.includes('Software')
        ? 'Senior Software Engineer'
        : interview.title,
      department: 'Engineering',
      location: interview.location || 'San Francisco, CA',
      requirements: [
        '5+ years of experience',
        'React/Node.js',
        'System Design',
        'Team Leadership',
      ],
    },
  }
}

export const SKILL_TAG_CLASS: Record<AssessmentSkillTone, string> = {
  match: 'bg-[var(--sx-success-50)] text-[var(--sx-success-500)]',
  partial: 'bg-[var(--sx-neutral-50)] text-[var(--sx-warning-600)]',
  miss: 'bg-[var(--sx-danger-50)] text-[var(--sx-primary-600)]',
}

export const SKILL_PERCENT_CLASS: Record<AssessmentBarTone, string> = {
  green: 'text-[var(--sx-success-500)]',
  red: 'text-[var(--sx-primary-600)]',
  amber: 'text-[var(--sx-warning-600)]',
}

export const SKILL_BAR_CLASS: Record<AssessmentBarTone, string> = {
  green: 'bg-[var(--sx-success-500)]',
  red: 'bg-[var(--sx-danger-500)]',
  amber: 'bg-[var(--sx-warning-500)]',
}

export const PROCTOR_CARD_CLASS: Record<AssessmentProctorTone, string> = {
  green: 'bg-[var(--sx-success-50)] text-[var(--sx-success-500)]',
  amber: 'bg-[var(--sx-neutral-50)] text-[var(--sx-warning-600)]',
  pink: 'bg-[var(--sx-danger-50)] text-[var(--sx-primary-600)]',
  red: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]',
  yellow: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]',
}

export const MATCH_BAR_CLASS: Record<AssessmentMatchRow['tone'], string> = {
  green: 'bg-[var(--sx-success-500)]',
  amber: 'bg-[var(--sx-warning-500)]',
}
