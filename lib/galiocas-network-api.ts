import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import type { GaliocasNetworkRootState } from "./galiocas-network-store";

export type TicketStatus =
  | "submitted"
  | "validation_pending"
  | "open"
  | "assignment_pending"
  | "engineer_offered"
  | "accepted"
  | "scheduled"
  | "engineer_en_route"
  | "engineer_arrived"
  | "work_in_progress"
  | "work_completed"
  | "signoff_submitted"
  | "qa_pending"
  | "qa_approved"
  | "customer_approval_pending"
  | "closed"
  | "payout_pending"
  | "paid"
  | "cancelled"
  | "escalated"
  | "disputed";

export type Site = {
  _id: string;
  organisationId: string;
  branchCode?: string;
  name: string;
  type?: string;
  address: string;
  pinCode?: string;
  city?: string;
  state?: string;
  region?: string;
  contacts?: { name?: string; phone?: string; email?: string; primary?: boolean }[];
};

export type Ticket = {
  _id: string;
  number: string;
  customerReferenceNumber?: string;
  title: string;
  description?: string;
  serviceType: string;
  priority: "low" | "normal" | "high" | "critical";
  status: TicketStatus;
  scheduledAt?: string;
  dueAt?: string;
  siteId?: Site;
  projectId?: { _id: string; code: string; name: string };
  assignedEngineerId?: {
    _id: string;
    name: string;
    phone?: string;
    avatarUrl?: string;
  };
  scopeOfWork: string[];
  checklist: { _id: string; label: string; completed: boolean; value?: unknown }[];
  evidence: { _id: string; url: string; type: string; stage: string; approvalStatus?: string }[];
  signoff?: { status?: string; customerName?: string; signedAt?: string };
  statusHistory: { status: string; note?: string; changedAt: string }[];
};

export type Project = {
  _id: string;
  code: string;
  name: string;
  status: string;
  startDate?: string;
  endDate?: string;
  plannedSites?: number;
  plannedDevices?: number;
};

export type Dashboard = {
  totalTickets: number;
  completedTickets: number;
  completionRate: number;
  ticketStatuses: { _id: string; count: number }[];
  priorities: { _id: string; count: number }[];
  serviceTypes: { _id: string; count: number }[];
  activeProjects: number;
};

export type VendorDashboard = {
  totalEngineers: number;
  availableEngineers: number;
  activeTickets: number;
  completedTickets: number;
  pendingPayouts: number;
  totalEarnings: number;
  ticketStatuses: { _id: string; count: number }[];
  recentTickets: Ticket[];
};

export type Engineer = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  skills: string[];
  tools: string[];
  status: "available" | "busy" | "offline" | "suspended";
  kycStatus: "pending" | "verified" | "rejected";
  bankVerified: boolean;
  rating?: number;
  completedJobs?: number;
  serviceAreas?: string[];
  vendorId?: string;
  createdAt: string;
};

export type Wallet = {
  balance: number;
  pendingBalance: number;
  availableBalance: number;
  holdBalance: number;
};

export type Payout = {
  _id: string;
  amount: number;
  status: "pending" | "processing" | "completed" | "failed";
  type: "ticket" | "bonus" | "incentive" | "penalty";
  ticketId?: { _id: string; number: string; title: string };
  createdAt: string;
  processedAt?: string;
};

export type VendorProfile = {
  vendor: {
    _id: string;
    name: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    address: string;
    status: string;
    onboardingStatus: string;
    verifiedAt?: string;
    kycDocuments: string[];
    bankAccount?: {
      accountNumber: string;
      ifsc: string;
      holderName: string;
      bankName: string;
      isVerified: boolean;
    };
  };
  organisation: {
    _id: string;
    name: string;
    code: string;
    type: string;
    registrationNumber: string;
    gstNumber: string;
    panNumber: string;
    cinNumber: string;
    addresses: any;
    contact: any;
    serviceCoverage: string[];
    serviceCatalogue: string[];
    subscriptionStatus: string;
    onboardingStatus: string;
    status: string;
  };
  members: any[];
  bankInfo: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
    holderName: string;
    status: string;
  };
};

export type VendorOnboardingData = {
  organisationName: string;
  vendorName: string;
  registrationNumber?: string;
  gstNumber?: string;
  panNumber?: string;
  cinNumber?: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  serviceRegions: string[];
  serviceCategories: string[];
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
};

export type VendorPerformance = {
  period: { startDate: string; endDate: string };
  summary: {
    totalTickets: number;
    completedTickets: number;
    cancellationRate: number;
    completionRate: number;
    totalEarnings: number;
    averageRating: number;
  };
  serviceTypeStats: { _id: string; count: number }[];
  engineerPerformance: any[];
};

export type VendorSubscription = {
  vendor: {
    subscriptionType?: string;
    subscriptionPlan?: string;
    subscriptionStatus?: string;
    subscriptionEndsAt?: string;
  };
  organisation: {
    subscriptionPlan?: string;
    subscriptionStatus?: string;
    subscriptionEndsAt?: string;
  };
};

export type VendorTicketResponse = {
  decision: "accepted" | "rejected";
  note?: string;
  engineerId?: string;
};

export type VendorDocumentUpload = {
  type: "gst" | "pan" | "cin" | "address_proof" | "bank_proof" | "contract" | "insurance" | "other";
  url: string;
  expiresAt?: string;
};

const baseUrl = `${
  process.env.EXPO_PUBLIC_GALIOCAS_NETWORK_API_URL || "https://galiocasnetwork-backend.onrender.com"
}/api/v1/`;

export const galiocasNetworkApi = createApi({
  reducerPath: "galiocasNetworkApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as GaliocasNetworkRootState).session.token;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Tickets", "Sites", "Projects", "Dashboard", "Profile", "Engineers", "Finance", "Vendor", "VendorPerformance"],
  endpoints: (builder) => ({
    dashboard: builder.query<{ data: Dashboard }, void>({
      query: () => "reports/dashboard",
      providesTags: ["Dashboard"],
    }),
    tickets: builder.query<{ data: Ticket[] }, { status?: string; search?: string } | void>({
      query: (params) => ({ url: "tickets", params: params || undefined }),
      providesTags: (result) => [
        "Tickets",
        ...(result?.data.map((ticket) => ({ type: "Tickets" as const, id: ticket._id })) ?? []),
      ],
    }),
    ticket: builder.query<{ data: Ticket }, string>({
      query: (ticketId) => `tickets/${ticketId}`,
      providesTags: (_result, _error, ticketId) => [{ type: "Tickets", id: ticketId }],
    }),
    createTicket: builder.mutation<
      { data: Ticket },
      {
        siteId: string;
        title: string;
        serviceType: string;
        priority: string;
        description?: string;
        scheduledAt?: string;
        scopeOfWork?: string[];
      }
    >({
      query: (body) => ({ url: "tickets", method: "POST", body }),
      invalidatesTags: ["Tickets", "Dashboard"],
    }),
    customerApproval: builder.mutation<
      { data: Ticket },
      { ticketId: string; decision: "approved" | "rejected" | "rework" | "disputed"; note?: string }
    >({
      query: ({ ticketId, ...body }) => ({
        url: `tickets/${ticketId}/customer-approval`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [{ type: "Tickets", id: ticketId }, "Tickets", "Dashboard"],
    }),
    rateTicket: builder.mutation<unknown, { ticketId: string; engineer: number; service: number; note?: string }>({
      query: ({ ticketId, ...body }) => ({
        url: `tickets/${ticketId}/rating`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [{ type: "Tickets", id: ticketId }],
    }),
    sites: builder.query<{ data: Site[] }, string>({
      query: (organisationId) => `organisations/${organisationId}/sites`,
      providesTags: ["Sites"],
    }),
    createSite: builder.mutation<{ data: Site }, { organisationId: string; body: Partial<Site> }>({
      query: ({ organisationId, body }) => ({
        url: `organisations/${organisationId}/sites`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Sites"],
    }),
    projects: builder.query<{ data: Project[] }, void>({
      query: () => "projects",
      providesTags: ["Projects"],
    }),
    engineerDetail: builder.query<{ data: Engineer }, string>({
      query: (engineerId) => `workforce/engineers/${engineerId}`,
      providesTags: (_result, _error, engineerId) => [{ type: "Engineers", id: engineerId }],
    }),
    inviteEngineer: builder.mutation<
      { data: Engineer },
      { vendorId: string; name: string; phone: string; email?: string; skills?: string[] }
    >({
      query: ({ vendorId, ...body }) => ({
        url: `workforce/vendors/${vendorId}/engineers/invite`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Engineers"],
    }),
    assignEngineer: builder.mutation<
      { data: Ticket },
      { ticketId: string; engineerId: string; note?: string }
    >({
      query: ({ ticketId, ...body }) => ({
        url: `tickets/${ticketId}/assign`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [{ type: "Tickets", id: ticketId }, "Tickets", "Dashboard"],
    }),
    // Vendor Onboarding
    vendorOnboard: builder.mutation<
      { data: { vendorId: string; organisationId: string } },
      VendorOnboardingData
    >({
      query: (body) => ({ url: "vendors/onboard", method: "POST", body }),
      invalidatesTags: ["Vendor"],
    }),
    vendorVerify: builder.mutation<
      { data: any },
      { vendorId: string; status: "approved" | "rejected"; rejectionReason?: string; kycDocuments?: string[] }
    >({
      query: ({ vendorId, ...body }) => ({ url: `vendors/${vendorId}/verify`, method: "PATCH", body }),
      invalidatesTags: ["Vendor"],
    }),
    // Vendor Profile
    vendorProfile: builder.query<{ data: VendorProfile }, string>({
      query: (vendorId) => `vendors/${vendorId}/profile`,
      providesTags: ["Vendor"],
    }),
    vendorUpdateProfile: builder.mutation<
      { data: any },
      { vendorId: string; body: Partial<VendorOnboardingData> }
    >({
      query: ({ vendorId, body }) => ({ url: `vendors/${vendorId}/profile`, method: "PATCH", body }),
      invalidatesTags: ["Vendor"],
    }),
    // Vendor Technicians
    vendorEngineers: builder.query<{ data: Engineer[] }, string>({
      query: (vendorId) => `vendors/${vendorId}/engineers`,
      providesTags: (result) => [
        "Engineers",
        ...(result?.data.map((e) => ({ type: "Engineers" as const, id: e._id })) ?? []),
      ],
    }),
    vendorInviteEngineer: builder.mutation<
      { data: any },
      { vendorId: string; engineerId: string; role?: string; message?: string; commissionRate?: number }
    >({
      query: ({ vendorId, ...body }) => ({ url: `vendors/${vendorId}/engineers/invite`, method: "POST", body }),
      invalidatesTags: ["Engineers"],
    }),
    vendorUpdateEngineer: builder.mutation<
      { data: any },
      { vendorId: string; associationId: string; body: { role?: string; status?: string; commissionRate?: number } }
    >({
      query: ({ vendorId, associationId, body }) => ({ url: `vendors/${vendorId}/engineers/${associationId}`, method: "PATCH", body }),
      invalidatesTags: ["Engineers"],
    }),
    vendorRemoveEngineer: builder.mutation<
      { message: string },
      { vendorId: string; associationId: string }
    >({
      query: ({ vendorId, associationId }) => ({ url: `vendors/${vendorId}/engineers/${associationId}`, method: "DELETE" }),
      invalidatesTags: ["Engineers"],
    }),
    vendorEngineerRespond: builder.mutation<
      { data: any },
      { associationId: string; status: "accepted" | "rejected"; message?: string }
    >({
      query: ({ associationId, ...body }) => ({ url: `vendor-engineers/${associationId}/respond`, method: "POST", body }),
      invalidatesTags: ["Engineers"],
    }),
    // Vendor Finance
    vendorWallet: builder.query<{ data: Wallet }, string>({
      query: (vendorId) => `vendors/${vendorId}/wallet`,
      providesTags: ["Finance"],
    }),
    vendorPayouts: builder.query<{ data: Payout[] }, string>({
      query: (vendorId) => `vendors/${vendorId}/payouts`,
      providesTags: ["Finance"],
    }),
    // Vendor Dashboard
    vendorDashboard: builder.query<{ data: VendorDashboard }, string>({
      query: (vendorId) => `vendors/${vendorId}/dashboard`,
      providesTags: ["Dashboard", "Vendor"],
    }),
    // Vendor Performance
    vendorPerformance: builder.query<{ data: VendorPerformance }, { vendorId: string; days?: number }>({
      query: ({ vendorId, days }) => ({ url: `vendors/${vendorId}/performance`, params: { days } }),
      providesTags: ["VendorPerformance"],
    }),
    // Vendor Subscription
    vendorSubscription: builder.query<{ data: VendorSubscription }, string>({
      query: (vendorId) => `vendors/${vendorId}/subscription`,
      providesTags: ["Vendor"],
    }),
    // Vendor Ticket Management
    vendorTickets: builder.query<{ data: Ticket[]; pagination: any }, { vendorId: string; status?: string; page?: number; limit?: number; search?: string }>({
      query: ({ vendorId, ...params }) => ({ url: `vendors/${vendorId}/tickets`, params }),
      providesTags: ["Tickets"],
    }),
    vendorTicketRespond: builder.mutation<
      { data: Ticket },
      { vendorId: string; ticketId: string; body: VendorTicketResponse }
    >({
      query: ({ vendorId, ticketId, body }) => ({ url: `vendors/${vendorId}/tickets/${ticketId}/respond`, method: "POST", body }),
      invalidatesTags: ["Tickets"],
    }),
    // Vendor Documents
    vendorUploadDocument: builder.mutation<
      { data: any },
      { vendorId: string; body: VendorDocumentUpload }
    >({
      query: ({ vendorId, body }) => ({ url: `vendors/${vendorId}/documents`, method: "POST", body }),
      invalidatesTags: ["Vendor"],
    }),
  }),
});

export const {
  useDashboardQuery,
  useTicketsQuery,
  useTicketQuery,
  useCreateTicketMutation,
  useCustomerApprovalMutation,
  useRateTicketMutation,
  useSitesQuery,
  useCreateSiteMutation,
  useProjectsQuery,
  useEngineerDetailQuery,
  useInviteEngineerMutation,
  useAssignEngineerMutation,
  useVendorDashboardQuery,
  useVendorEngineersQuery,
  useVendorTicketsQuery,
  useVendorWalletQuery,
  useVendorPayoutsQuery,
  useVendorOnboardMutation,
  useVendorVerifyMutation,
  useVendorProfileQuery,
  useVendorUpdateProfileMutation,
  useVendorInviteEngineerMutation,
  useVendorUpdateEngineerMutation,
  useVendorRemoveEngineerMutation,
  useVendorEngineerRespondMutation,
  useVendorPerformanceQuery,
  useVendorSubscriptionQuery,
  useVendorTicketRespondMutation,
  useVendorUploadDocumentMutation,
} = galiocasNetworkApi;
