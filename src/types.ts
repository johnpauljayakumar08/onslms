export type Role = 'administrator' | 'admin' | 'trainer' | 'student';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  college_id?: number;
  dept_id?: number;
}

export interface College {
  id: number;
  name: string;
}

export interface Department {
  id: number;
  college_id: number;
  name: string;
}

export interface Course {
  id: number;
  name: string;
  description: string;
  trainer_id: number;
  trainer_name?: string;
  college_id: number;
}

export interface Module {
  id: number;
  course_id: number;
  name: string;
}

export interface Topic {
  id: number;
  module_id: number;
  name: string;
}

export interface Material {
  id: number;
  topic_id: number;
  type: 'video' | 'ppt' | 'text' | 'image';
  title: string;
  content: string;
}

export interface Assessment {
  id: number;
  topic_id: number;
  title: string;
  time_limit: number;
  questions?: Question[];
}

export interface Question {
  id: number;
  assessment_id: number;
  type: 'mcq' | 'coding' | 'descriptive';
  content: string;
  options?: string; // JSON string
  correct_answer?: string;
  points: number;
}

export interface Submission {
  id: number;
  user_id: number;
  assessment_id: number;
  score: number;
  total_time: number;
  submitted_at: string;
  student_name?: string;
  student_email?: string;
  assessment_title?: string;
}
