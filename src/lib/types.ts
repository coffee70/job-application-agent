// Shared types for Job Application Agent

export interface ParsedResume {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  experience?: Array<{
    company: string;
    title: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education?: Array<{
    institution: string;
    degree?: string;
    field?: string;
    startDate?: string;
    endDate?: string;
  }>;
  skills?: string[];
}

export interface ApplicationContext {
  profile: {
    fullName: string;
    email: string;
    phone?: string;
    address?: string;
    customFields?: Record<string, unknown>;
  };
  resume?: ParsedResume;
  answers: Record<string, string>;
}

export type ApplicationStatus = "filling" | "ready_for_review" | "submitted";
