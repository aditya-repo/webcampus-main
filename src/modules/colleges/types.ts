export type CollegeStatus = "active" | "pending" | "suspended" | "archived";

export type CollegePlan = "Enterprise" | "Professional" | "Basic";

export type College = {
  id: number;
  name: string;
  location: string;
  state: string;
  domain: string;
  institutionType: string;
  plan: CollegePlan;
  status: CollegeStatus;
  joinedOn: string;
  logoHue: string;
};

export type CollegeSummaryStat = {
  label: string;
  value: number;
  tone: "blue" | "green" | "amber" | "red" | "slate";
};

export type CollegeDetail = {
  id: string;
  name: string;
  shortName: string;
  institutionType: string;
  location: string;
  state: string;
  domain: string;
  status: CollegeStatus;
  plan: CollegePlan;
  logoHue: string;
  establishedYear: string;
  description: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  helpline: string;
  fax: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    headingFont: string;
    bodyFont: string;
  };
  healthChecks: string[];
  lastChecked: string;
  metrics: { label: string; value: number }[];
  adminNotes: string;
};
