import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { signedOut } from "./authSlice";

const API_BASE = "http://127.0.0.1:8000";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

async function baseQuery(args, api, extraOptions) {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401 && api.endpoint !== "login") {
    api.dispatch(signedOut());
  }
  return result;
}

export const analysisApi = createApi({
  reducerPath: "analysisApi",
  baseQuery,
  tagTypes: ["Analysis"],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    getClients: builder.query({
      query: () => "/analysis/clients",
      providesTags: ["Analysis"],
    }),
    getClient: builder.query({
      query: (clientId) => `/analysis/clients/${encodeURIComponent(clientId)}`,
      providesTags: ["Analysis"],
    }),
    getOverview: builder.query({
      query: (params) => ({ url: "/analysis/overview", params }),
      providesTags: ["Analysis"],
    }),
    getAngles: builder.query({
      query: (params) => ({ url: "/analysis/angles", params }),
      providesTags: ["Analysis"],
    }),
    getCategories: builder.query({
      query: (params) => ({ url: "/analysis/categories", params }),
      providesTags: ["Analysis"],
    }),
    getFields: builder.query({
      query: (params) => ({ url: "/analysis/fields", params }),
      providesTags: ["Analysis"],
    }),
    getInsights: builder.query({
      query: (params) => ({ url: "/analysis/insights", params }),
      providesTags: ["Analysis"],
    }),
    getTrends: builder.query({
      query: (params) => ({ url: "/analysis/trends", params }),
      providesTags: ["Analysis"],
    }),
    getIssues: builder.query({
      query: (params) => ({ url: "/analysis/issues", params }),
      providesTags: ["Analysis"],
    }),
    getCases: builder.query({
      query: (params) => ({ url: "/analysis/cases", params }),
      providesTags: ["Analysis"],
    }),
    getCase: builder.query({
      query: (riskId) => `/analysis/cases/${encodeURIComponent(riskId)}`,
      providesTags: ["Analysis"],
    }),
    getField: builder.query({
      query: ({ reportKey, ...params }) => ({
        url: `/analysis/fields/${encodeURIComponent(reportKey)}`,
        params,
      }),
      providesTags: ["Analysis"],
    }),
    getFieldRows: builder.query({
      query: ({ reportKey, ...params }) => ({
        url: `/analysis/fields/${encodeURIComponent(reportKey)}/rows`,
        params,
      }),
      providesTags: ["Analysis"],
    }),
    scoreCases: builder.mutation({
      query: (clientId) => ({
        url: "/analysis/score",
        method: "POST",
        params: clientId ? { clientId } : undefined,
      }),
      invalidatesTags: ["Analysis"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetClientsQuery,
  useGetClientQuery,
  useGetOverviewQuery,
  useGetAnglesQuery,
  useGetCategoriesQuery,
  useGetFieldsQuery,
  useGetInsightsQuery,
  useGetTrendsQuery,
  useGetIssuesQuery,
  useGetCasesQuery,
  useGetCaseQuery,
  useGetFieldQuery,
  useGetFieldRowsQuery,
  useScoreCasesMutation,
} = analysisApi;

export async function downloadExport(token, params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value != null && String(value).trim() !== "") search.set(key, String(value));
  });
  const response = await fetch(`${API_BASE}/analysis/export?${search}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Export failed");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `wrm-accuracy-${params.reportKey || "issues"}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
