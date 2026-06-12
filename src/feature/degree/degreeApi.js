import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

 // change to your backend URL

export const degreeApi = createApi({
  reducerPath: "degreeApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL, 
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;

      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),
  tagTypes: ["Degree", "Stats", "Audit", "Report"],

  endpoints: (builder) => ({

    // ─────────────────────────────
    // STUDENT: create degree request
    // ─────────────────────────────
    createDegree: builder.mutation({
      query: (data) => ({
        url: "/degrees",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // ADMIN: upload PDF
    // ─────────────────────────────
    uploadDegreePdf: builder.mutation({
      query: ({ degreeId, file }) => {
        const formData = new FormData();
        formData.append("pdf", file);

        return {
          url: `/degrees/${degreeId}/upload-pdf`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // STUDENT: upload marksheet
    // ─────────────────────────────
    uploadMarksheet: builder.mutation({
      query: ({ degreeId, file }) => {
        const formData = new FormData();
        formData.append("file", file);

        return {
          url: `/degrees/${degreeId}/upload-transcript-ocr`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Degree"],
    }),


    

    // ─────────────────────────────
    // ADMIN: approve degree
    // ─────────────────────────────
    approveDegree: builder.mutation({
      query: (id) => ({
        url: `/degrees/${id}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: ["Degree", "Stats"],
    }),

    // ─────────────────────────────
    // ADMIN: reject degree
    // ─────────────────────────────
    rejectDegree: builder.mutation({
      query: (id) => ({
        url: `/degrees/${id}/reject`,
        method: "PATCH",
      }),
      invalidatesTags: ["Degree", "Stats"],
    }),

    // ─────────────────────────────
    // ADMIN: dashboard stats
    // ─────────────────────────────
    getDashboardStats: builder.query({
      query: () => "/degrees/dashboard/stats",
      providesTags: ["Stats"],
    }),

    // ─────────────────────────────
    // ADMIN: audit log
    // ─────────────────────────────
    getAuditLog: builder.query({
      query: () => "/degrees/audit/log",
      providesTags: ["Audit"],
    }),

    initializePaymentSession: builder.mutation({
      query: (degreeId) => ({
        url: `/payment/checkout/${degreeId}`,
        method: 'POST',
      }),
      // Automatically triggers a data refresh if you track individual application invalidations
      invalidatesTags: ['Degree'], 
    }),
  

    // ─────────────────────────────
    // ADMIN: report
    // ─────────────────────────────
    getReport: builder.query({
      query: () => "/degrees/report/summary",
      providesTags: ["Report"],
    }),

    // ─────────────────────────────
    // ADMIN: pending degrees
    // ─────────────────────────────
    getPendingDegrees: builder.query({
      query: () => "/degrees/pending",
      providesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // PUBLIC: verify degree by hash
    // ─────────────────────────────
    verifyDegree: builder.query({
      query: (hash) => `/degrees/verify/${hash}`,
    }),

    // ─────────────────────────────
    // STUDENT: my degrees
    // ─────────────────────────────
    getMyDegrees: builder.query({
      query: () => "/degrees/my-degrees",
      providesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // ADMIN: all degrees
    // ─────────────────────────────
    getAllDegrees: builder.query({
      query: () => "/degrees",
      providesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // BOTH: single degree
    // ─────────────────────────────
    getDegreeById: builder.query({
      query: (id) => `/degrees/${id}`,
      providesTags: ["Degree"],
    }),

    // ─────────────────────────────
    // ADMIN: delete degree
    // ─────────────────────────────
    deleteDegree: builder.mutation({
      query: (id) => ({
        url: `/degrees/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Degree"],
    }),
  }),
});

// ─────────────────────────────
// EXPORT HOOKS
// ─────────────────────────────
export const {
  useCreateDegreeMutation,
  useUploadDegreePdfMutation,
  useUploadMarksheetMutation,
  useApproveDegreeMutation,
  useRejectDegreeMutation,
  useGetDashboardStatsQuery,
  useGetAuditLogQuery,
  useGetReportQuery,
  useGetPendingDegreesQuery,
  useVerifyDegreeQuery,
  useGetMyDegreesQuery,
  useGetAllDegreesQuery,
  useGetDegreeByIdQuery,
  useDeleteDegreeMutation,
  useInitializePaymentSessionMutation,
} = degreeApi;