export type UserRole = 'client' | 'worker' | 'admin';

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  course: string;
  year: string;
}

export interface SkillNode {
  name: string;
  level: number; // 0-100
  category: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  name?: string;
  skills?: string[];
  skillGenome?: SkillNode[];
  interests?: string[];
  about?: string;
  age?: number;
  profilePic?: string;
  headline?: string;
  tagline?: string;
  linkedinUrl?: string;
  workExperience?: Experience[];
  education?: Education[];
  createdAt: string;
  activityStats?: {
    jobsApplied: number;
    projectsCompleted: number;
  };
  activeMissions?: Mission[];
  reputation?: Reputation;
  missionStats?: {
    income: { current: number; target: number };
    skill: { current: number; target: number };
  };
}

export interface Mission {
  id: string;
  title: string;
  progress: number;
  type: 'Income' | 'Skill' | 'Project' | 'Personal';
  goal?: string;
}

export interface Reputation {
  signalStrength: number;
  knowledgeScore: number;
  executionScore: number;
  level: 'Beginner' | 'Builder' | 'Operator' | 'Leader';
}

export type PostType = 'Insight' | 'Media' | 'Action' | 'Knowledge' | 'Opportunity';

export interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorPhoto?: string;
  type: PostType;
  title?: string;
  caption: string;
  hashtags: string[];
  category?: string;
  tags?: string[];
  visibility: 'Public' | 'Private';
  status: 'Published' | 'Draft' | 'Archived';
  scheduledAt?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'file' | 'video';
  mediaName?: string;
  mediaSize?: string;
  likes: string[]; // array of uids
  views: number;
  createdAt: string;
  coverImage?: string;
  // Specialized data
  actionType?: 'Hiring' | 'Collaboration' | 'Launch' | null;
  ctaLabel?: string | null;
  ctaLink?: string | null;
  knowledgeData?: {
    topic: string;
    keyPoints: string[];
    summary: string;
  } | null;
  opportunityData?: {
    title: string;
    earningPotential: string;
    steps: string[];
  } | null;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  authorPhoto?: string;
  text: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  deadline: number; // days
  type: string;
  clientId: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Canceled';
  adminStatus: 'Submitted' | 'Accepted' | 'Rejected';
  assignedTo?: string; // workerId
  paymentStatus: 'Unpaid' | 'Paid';
  createdAt: string;
  skillsRequired?: string[];
  maxParticipants?: number;
  projectImage?: string;
  milestones?: {
    id: string;
    description: string;
    status: 'Pending' | 'Completed';
    dueDate: string;
  }[];
  updates?: {
    date: string;
    text: string;
  }[];
}

export interface ScreeningQuestion {
  id: string;
  question: string;
  type: 'text' | 'rating';
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  skillsRequired: string[];
  createdAt: string;
  createdBy: string;
  salary?: string;
  deadline?: string;
  openings?: number;
  screeningQuestions?: ScreeningQuestion[];
}

export interface Application {
  id: string;
  targetId: string; // jobId or projectId
  targetType: 'job' | 'project';
  applicantId: string;
  status: 'Pending' | 'Reviewed' | 'Accepted' | 'Rejected' | 'Interview Scheduled';
  appliedAt: string;
  answers?: Record<string, string | number>;
  resume?: string;
  portfolio?: string;
  clientNotificationSent?: boolean;
  interview?: {
    date: string;
    time: string;
    link: string;
    status: 'Proposed' | 'Accepted' | 'Declined';
  };
}

export interface Submission {
  id: string;
  projectId: string;
  userId: string;
  files: { name: string; url: string; type: string }[];
  links: { name: string; url: string }[];
  message: string;
  status: 'Pending' | 'Approved' | 'Revision Requested';
  submittedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  createdAt: string;
}
