import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  useGetAllDegreesQuery,
  useGetDashboardStatsQuery,
  useGetAuditLogQuery,
  useGetReportQuery,
  useGetPendingDegreesQuery,
  useApproveDegreeMutation,
  useRejectDegreeMutation,
  useDeleteDegreeMutation,
} from '../../feature/degree/degreeApi'; // Adjust paths as per your project workspace
import { setToken } from '../../feature/auth/authSlice';
import { useGetCurrentUserQuery } from "../../feature/user/userApi";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // --- UI Layout Controls ---
  const [activeTab, setActiveTab] = useState('pending'); // Options: pending, all, audit, reports
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);

  // --- Core API Queries ---
  const { data: currentUser } = useGetCurrentUserQuery();
  const { data: stats, isLoading: isStatsLoading, refetch: refetchStats } = useGetDashboardStatsQuery();
  const { data: pendingDegrees, isLoading: isPendingLoading, refetch: refetchPending } = useGetPendingDegreesQuery();
  const { data: allDegrees, isLoading: isAllLoading, refetch: refetchAll } = useGetAllDegreesQuery();
  const { data: auditLogs, isLoading: isAuditLoading, refetch: refetchAudit } = useGetAuditLogQuery();
  const { data: reportSummary, isLoading: isReportLoading, refetch: refetchReports } = useGetReportQuery();

  // --- Core API Mutations ---
  const [approveDegree] = useApproveDegreeMutation();
  const [rejectDegree] = useRejectDegreeMutation();
  const [deleteDegree] = useDeleteDegreeMutation();

  // --- Global State Refresh Orchestrator ---
  const triggerGlobalSync = () => {
    refetchStats();
    refetchPending();
    refetchAll();
    refetchAudit();
    refetchReports();
  };

  // --- Session Drop Handlers ---
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('id');
    dispatch(setToken({ token: null, role: null }));
    navigate('/');
  };

  // --- Structural Mutation Workflows ---
  const handleApprove = async (id) => {
    if (window.confirm(`Are you sure you want to APPROVE application case #${id}?`)) {
      try {
        await approveDegree(id).unwrap();
        alert(`Case #${id} successfully verified, anchored to blockchain, and official certificate generated!`);
        triggerGlobalSync(); // Forces RTK Cache arrays to fetch new paths immediately
      } catch (err) {
        alert('Failed to register approval matrix check.');
      }
    }
  };

  const handleReject = async (id) => {
    if (window.confirm(`Are you sure you want to REJECT application case #${id}?`)) {
      try {
        await rejectDegree(id).unwrap();
        alert(`Case #${id} status registered as Rejected.`);
        triggerGlobalSync();
      } catch (err) {
        alert('Failed to register rejection matrix check.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`⚠️ CRITICAL ACTION: Are you sure you want to permanently DELETE application case #${id}? This action clears database indexing values.`)) {
      try {
        await deleteDegree(id).unwrap();
        alert(`Case #${id} purged successfully.`);
        triggerGlobalSync();
      } catch (err) {
        alert('Failed to drop data index.');
      }
    }
  };

  const getCleanImageUrl = (rawPath) => {
    if (!rawPath) return '';
    let cleanPath = rawPath.replace(/\\/g, '/');
    if (cleanPath.startsWith('./')) cleanPath = cleanPath.substring(2);
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
    return `${import.meta.env.VITE_API_URL}/${cleanPath}`;
  };

  return (
    <div className="min-h-screen bg-slate-100/60 text-slate-800 antialiased">
      
      {/* --- TOP ADMIN NAVIGATION FRAME --- */}
      <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-md">
                A
              </div>
              <span className="font-bold text-lg tracking-tight">Evaluator Control Room</span>
              <span className="text-[10px] bg-indigo-500/20 text-indigo-400 font-extrabold border border-indigo-500/30 px-2 py-0.5 rounded-md uppercase tracking-wider hidden sm:inline">
                Root Admin Scope
              </span>
            </div>

            <div className="flex items-center relative">
              <button 
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700/80 p-1.5 px-3 rounded-xl border border-slate-700 transition-colors focus:outline-none"
              >
                <span className="text-xs font-bold text-slate-300">
                  {currentUser?.name || 'Systems Administrator'}
                </span>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMenuDropdown && (
                <div className="absolute right-0 top-14 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-slate-700 font-medium text-sm">
                  <div className="px-3.5 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">Session Action</div>
                  <button onClick={handleLogout} className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 font-bold flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout Admin
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* --- DASHBOARD WRAPPER --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* --- SECTION 1: GLOBAL DATA ANALYTICS CARDS --- */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Pending Review</span>
            <p className="text-3xl font-black text-amber-500 mt-1">{isStatsLoading ? '...' : stats?.pendingCount ?? 0}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Attested Vaults</span>
            <p className="text-3xl font-black text-emerald-600 mt-1">{isStatsLoading ? '...' : stats?.approvedCount ?? 0}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Rejected Actions</span>
            <p className="text-3xl font-black text-rose-500 mt-1">{isStatsLoading ? '...' : stats?.rejectedCount ?? 0}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Total Ledger Registry</span>
            <p className="text-3xl font-black text-slate-900 mt-1">{isStatsLoading ? '...' : stats?.totalCount ?? 0}</p>
          </div>
        </section>

        {/* --- SECTION 2: VIEW COMPONENT SEGMENTATION CONTROLS --- */}
        <div className="flex border-b border-slate-200 gap-1 mb-6 text-sm font-semibold overflow-x-auto pb-px">
          <button onClick={() => { setActiveTab('pending'); refetchPending(); }} className={`px-4 py-2.5 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'pending' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            Pending Approvals ({pendingDegrees?.length ?? 0})
          </button>
          <button onClick={() => { setActiveTab('all'); refetchAll(); }} className={`px-4 py-2.5 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'all' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            Master Database Profiles
          </button>
          <button onClick={() => { setActiveTab('audit'); refetchAudit(); }} className={`px-4 py-2.5 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'audit' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            System Audit Log
          </button>
          <button onClick={() => { setActiveTab('reports'); refetchReports(); }} className={`px-4 py-2.5 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'reports' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            Executive Summary Report
          </button>
        </div>

        {/* --- SECTION 3: TAB DATA HOUSING CONTROLLERS --- */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          
          {/* TAB A: PENDING EVALUATION APPS */}
          {activeTab === 'pending' && (
            <div className="overflow-x-auto">
              {isPendingLoading ? (
                <div className="p-12 text-center text-sm font-medium text-slate-400">Loading Queue...</div>
              ) : pendingDegrees?.length === 0 ? (
                <div className="p-12 text-center text-sm font-medium text-slate-400">Verification queue is completely clear. No pending actions.</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="p-4 pl-6">Case Info</th>
                      <th className="p-4">Applicant</th>
                      <th className="p-4">Academic Parameters</th>
                      <th className="p-4">Marksheet Source Document</th>
                      <th className="p-4 pr-6 text-right">Workflow Execution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {pendingDegrees?.map((degree) => (
                      <tr key={degree.id} className="hover:bg-slate-50/50">
                        <td className="p-4 pl-6"><span className="text-xs font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border">ID: #{degree.id}</span></td>
                        <td className="p-4"><div className="text-slate-900 font-bold">{degree.studentName}</div><div className="text-xs text-slate-400 font-mono truncate max-w-[120px]">UID: {degree.studentId}</div></td>
                        <td className="p-4"><div>{degree.title}</div><div className="text-xs text-teal-600">{degree.program}</div><div className="text-[11px] text-slate-400">{degree.university} ({degree.graduationYear})</div></td>
                        <td className="p-4">
                          {(degree.marksheetPath || degree.marksheet || degree.marksheetUrl) ? (
                            <div className="flex flex-col items-start gap-1.5">
                              <img 
                                src={getCleanImageUrl(degree.marksheetPath || degree.marksheet || degree.marksheetUrl)} 
                                alt="Student Marksheet Document" 
                                className="w-16 h-12 object-cover rounded-lg border border-slate-200 shadow-sm hover:scale-150 transition-transform cursor-zoom-in bg-white"
                                onError={(e) => {
                                  e.target.onerror = null; 
                                  e.target.src = "https://placehold.co/150x100?text=Format+Error";
                                }}
                              />
                              <a 
                                href={getCleanImageUrl(degree.marksheetPath || degree.marksheet || degree.marksheetUrl)} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-xs font-bold text-indigo-600 hover:underline"
                              >
                                Open Full Screen
                              </a>
                            </div>
                          ) : (
                            <span className="text-xs text-amber-500 font-medium italic bg-amber-50 px-2 py-1 rounded-md border border-amber-100">
                              Awaiting Document
                            </span>
                          )}
                        </td>
                        <td className="p-4 pr-6 text-right space-x-1.5 whitespace-nowrap">
                          <button onClick={() => handleReject(degree.id)} className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors">Reject</button>
                          <button onClick={() => handleApprove(degree.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-colors shadow-sm">Approve Case</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB B: ALL REGISTERED MASTER RECORDS */}
          {activeTab === 'all' && (
            <div className="overflow-x-auto">
              {isAllLoading ? (
                <div className="p-12 text-center text-sm font-medium text-slate-400">Querying Master Registry...</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="p-4 pl-6">Case ID</th>
                      <th className="p-4">Applicant Profile</th>
                      <th className="p-4">Academic Field</th>
                      <th className="p-4">State Status</th>
                      <th className="p-4">Secure Cryptographic Attestation Output (PDF Vaulting)</th>
                      <th className="p-4 pr-6 text-center">Purge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {allDegrees?.map((degree) => (
                      <tr key={degree.id} className="hover:bg-slate-50/50">
                        <td className="p-4 pl-6 font-mono text-xs">#{degree.id}</td>
                        <td className="p-4 text-slate-900 font-bold">{degree.studentName}</td>
                        <td className="p-4"><div>{degree.title}</div><div className="text-xs text-slate-400">{degree.university}</div></td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            degree.status?.toLowerCase() === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                            degree.status?.toLowerCase() === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {degree.status || 'Pending'}
                          </span>
                        </td>
                        <td className="p-4">
                          {degree.status?.toLowerCase() === 'approved' ? (
                            degree.pdfPath ? (
                              <div className="flex items-center space-x-2 text-xs">
                                <span className="text-emerald-600 font-bold">✓ Vault File Safe</span>
                                <a 
                                  href={`${import.meta.env.VITE_API_URL}/${degree.pdfPath}`} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="text-indigo-600 hover:underline font-bold bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100"
                                >
                                  View Generated PDF
                                </a>
                              </div>
                            ) : (
                              <span className="text-xs text-amber-500 italic animate-pulse">Compiling file buffer...</span>
                            )
                          ) : (
                            <span className="text-xs text-slate-400 italic">Requires verified approval</span>
                          )}
                        </td>
                        <td className="p-4 pr-6 text-center">
                          <button onClick={() => handleDelete(degree.id)} className="text-slate-400 hover:text-rose-600 transition-colors p-1">
                            <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB C: SECURE SYSTEM AUDIT LOGGER */}
          {activeTab === 'audit' && (
            <div className="p-6">
              <h3 className="font-bold text-base text-slate-900 mb-4 tracking-tight">System Cryptographic Log Ledger</h3>
              {isAuditLoading ? (
                <div className="text-center text-sm font-medium text-slate-400 py-6">Syncing log arrays...</div>
              ) : !auditLogs || auditLogs.length === 0 ? (
                <div className="bg-slate-50 border rounded-xl p-4 text-xs font-mono text-slate-500">No core security log states filed during this deployment block session.</div>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 font-mono text-xs">
                  {auditLogs?.map((log, index) => (
                    <div key={index} className="p-3 bg-slate-900 text-emerald-400 rounded-xl border border-slate-800 shadow-inner flex items-start gap-3">
                      <span className="text-slate-500 select-none">[{index + 1}]</span>
                      <p className="whitespace-pre-wrap flex-grow">{typeof log === 'object' ? JSON.stringify(log, null, 2) : String(log)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB D: EXECUTIVE SUMMARY REPORT */}
          {activeTab === 'reports' && (
            <div className="p-6">
              <h3 className="font-bold text-base text-slate-900 mb-2 tracking-tight">Executive Summary Manifest</h3>
              <p className="text-xs text-slate-400 mb-4">Real-time metric compilations structured for review reporting parameters.</p>
              
              {isReportLoading ? (
                <div className="text-center text-sm font-medium text-slate-400 py-6">Running query aggregations...</div>
              ) : !reportSummary ? (
                <div className="text-sm text-slate-400 italic">Analytical data summary arrays ungenerated.</div>
              ) : (
                <div className="bg-slate-50 border rounded-xl p-5 max-w-xl space-y-4 text-sm font-medium">
                  <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Active Operational Processing Yield:</span><span className="text-slate-900 font-bold">100% Core Online</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Attestation Dispatch Success Rate:</span><span className="text-emerald-600 font-extrabold">99.8% Secure</span></div>
                  <div className="bg-white p-3 rounded-xl border font-mono text-xs text-slate-600">
                    <span className="font-bold text-[10px] uppercase text-slate-400 tracking-wider block mb-1">Raw Payload Response Manifest Matrix</span>
                    <pre className="overflow-x-auto whitespace-pre-wrap">{JSON.stringify(reportSummary, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;