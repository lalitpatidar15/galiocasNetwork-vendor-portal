export type AuthResponse = {
  token?: string;
  auth_token?: string;
  chat_token?: string;
  token_type?: string;
  user: User;
};

export type PaginatorLink = {
  url: string | null;
  label: string;
  active: boolean;
};

export type Paginator<T> = {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links: PaginatorLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
};

export type Media = {
  uri: string;
  name: string | null;
  type: string | null;
};

export type User = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  accountType?: "platform" | "enterprise" | "vendor" | "engineer";
  permissionProfiles?: string[];
  organisationId?: string;
  verificationStatus?: string;
  accountStatus?: string;
  profile?: {
    bank?: {
      accountName?: string;
      accountNumber?: string;
      ifsc?: string;
      bankName?: string;
    };
    [key: string]: unknown;
  };
  permissions?: string[];
  email_verified_at?: Date | null;
  bank_name?: string;
  bank_account_number?: string;
  suspension_starts_at?: Date | null;
  suspension_ends_at?: Date | null;
  suspension_reason?: string | null;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date | null;
  avatar?: Media | null;
  is_suspended_temporarily?: boolean;
  is_suspended_permanently: boolean;
};

export type Category = {
  id: string;
  name: string;
  created_at: Date;
  updated_at: Date;
};

export type PaymentSheetParams = {
  payment_intent: string;
  ephemeral_key: string;
  customer: string;
  publishable_key: string;
};

export type Reason = {
  id: string;
  name: string;
  created_at: Date;
  updated_at: Date;
};

export type ReportModelName = "user";

export type ReportStatus = "unread" | "read";

export type Report = {
  id: string;
  reporter_id: string;
  user_report_reason_id: string;
  model_id: string;
  model_name: ReportModelName;
  status: ReportStatus;
  created_at: Date;
  updated_at: Date;
  reporter?: User | null;
};

export type StatsData = {
  value: number;
  label: string;
};
