export const Status = {
  NEW: 'NEW',
  UNDER_REVIEW: 'UNDER_REVIEW',
  ASSIGNED: 'ASSIGNED',
  RESOLVED: 'RESOLVED',
  ARCHIVED: 'ARCHIVED',
} as const;

export type Status = (typeof Status)[keyof typeof Status];

export const Priority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type Priority = (typeof Priority)[keyof typeof Priority];

export const IssueType = {
  FACULTY_BEHAVIOR: 'FACULTY_BEHAVIOR',
  UNFAIR_INTERNAL_MARKS: 'UNFAIR_INTERNAL_MARKS',
  ATTENDANCE_ISSUES: 'ATTENDANCE_ISSUES',
  HARASSMENT: 'HARASSMENT',
  INFRASTRUCTURE_PROBLEMS: 'INFRASTRUCTURE_PROBLEMS',
  RAGGING: 'RAGGING',
  LAB_ISSUES: 'LAB_ISSUES',
  HOSTEL_PROBLEMS: 'HOSTEL_PROBLEMS',
  EXAMINATION_CONCERNS: 'EXAMINATION_CONCERNS',
  OTHERS: 'OTHERS',
} as const;

export type IssueType = (typeof IssueType)[keyof typeof IssueType];

export const StudentYear = {
  FIRST: 'FIRST',
  SECOND: 'SECOND',
  THIRD: 'THIRD',
  FOURTH: 'FOURTH',
} as const;

export type StudentYear = (typeof StudentYear)[keyof typeof StudentYear];

export const StudentYearLabels: Record<StudentYear, string> = {
  FIRST: '1st Year',
  SECOND: '2nd Year',
  THIRD: '3rd Year',
  FOURTH: '4th Year',
};
