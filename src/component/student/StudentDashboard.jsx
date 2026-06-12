import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { 
  useGetMyDegreesQuery, 
  useCreateDegreeMutation, 
  useUploadMarksheetMutation,
  useInitializePaymentSessionMutation // 🎯 Added payment mutation hook
} from '../../feature/degree/degreeApi'; 
import { setToken } from '../../feature/auth/authSlice'; 
import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import { toast } from 'react-toastify';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // --- API Queries & Mutations ---
  const { data: myDegrees, isLoading: isDegreesLoading, error: degreesError, refetch: refetchMyDegrees } = useGetMyDegreesQuery();
  const [createDegree, { isLoading: isSubmitting }] = useCreateDegreeMutation();
  const [uploadMarksheet] = useUploadMarksheetMutation();
  const { data: currentUser } = useGetCurrentUserQuery();
  const [initializePayment] = useInitializePaymentSessionMutation(); // 🎯 Stripe hook initialization

  // --- UI State management ---
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  const [uploadingDegreeId, setUploadingDegreeId] = useState(null);
  const [isPayingId, setIsPayingId] = useState(null); // 🎯 Tracking loading state for individual checkout clicks
  
  // --- Form State ---
  const [formData, setFormData] = useState({
    title: '',
    university: '',
    graduationYear: new Date().getFullYear(),
    program: '',
    studentName: '',
  });

  // Sync profile details gracefully
  useEffect(() => {
    if (currentUser?.name) {
      setFormData((prev) => ({
        ...prev,
        studentName: currentUser.name,
      }));
    }
  }, [currentUser]);

  // --- Handle Logout Execution ---
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('id');
    dispatch(setToken({ token: null, role: null }));
    navigate('/');
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const activeStudentId = currentUser.id || currentUser.sub || '';

      await createDegree({
        title: formData.title,
        program: formData.program,
        university: formData.university,
        graduationYear: Number(formData.graduationYear),
        studentId: String(activeStudentId),
        studentName: String(formData.studentName), 
      }).unwrap();
      
      toast.success('Application filed successfully! Please process the attestation fee to unlock the verification layers.');
      refetchMyDegrees?.(); 
      
      setShowApplyModal(false);
      setFormData({ 
        title: '', 
        university: '', 
        graduationYear: new Date().getFullYear(), 
        program: '', 
        studentName: currentUser?.name || '' 
      });
    } catch (err) {
      console.error(err);
      toast.error('Application submission stalled.');
    }
  };

  // ─── 💳 STRIPE INTERACTION HANDLER ────────────────────────
  const handlePaymentRedirect = async (degreeId) => {
    try {
      setIsPayingId(degreeId);
      // Request active checkout session URL from NestJS backend
      const response = await initializePayment(degreeId).unwrap();
      
      if (response?.url) {
        // Redirect browser directly to Stripe's secure billing portal
        window.location.href = response.url; 
      } else {
        toast.error("Failed to build a valid payment gateway session reference.");
      }
    } catch (err) {
      console.error("[STRIPE ERROR]:", err);
      toast.error("Error loading Stripe Billing service window.");
    } finally {
      setIsPayingId(null);
    }
  };

  // ─── 📂 TRANSCRIPT MUTATION AND OCR SYSTEM EVALUATION ──────
  const handleFileChange = async (e, degreeId) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Only JPG, JPEG, and PNG formats are supported.');
      return;
    }

    try {
      setUploadingDegreeId(degreeId);
      
      // Dispatch payload directly into the heavy OCR pipeline
      const result = await uploadMarksheet({ degreeId, file }).unwrap();
      
      console.log("[OCR RESPONSE DATA]:", result);

      if (result.status === 'APPROVED') {
        toast.success('🎉 AI Verification Passed! Your transcript GPA meets the 2.5 requirement. Degree securely anchored to the blockchain!');
      } else if (result.status === 'REJECTED') {
        toast.error(`❌ Application Rejected:\n${result.reason || "Transcript CGPA falls below the 2.5 baseline standard."}`);
      } else {
        toast.info('📝 Transcript uploaded successfully. Sent to admin dashboard for manual verification evaluation.');
      }
    } catch (err) {
      console.error("[OCR EXCEPTION]:", err);
      
      const backendReason = err?.data?.reason || err?.data?.message;
      if (backendReason) {
        toast.error(`❌ Application Rejected:\n${backendReason}`);
      } else {
        toast.info('⚠️ System processing note: Transcript filed. Please refresh your dashboard view to monitor manual review updates.');
      }
    } finally {
      setUploadingDegreeId(null);
      refetchMyDegrees?.(); // 🔄 Instantly sync status cards with database row state updates
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'rejected': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Top Navigation Shell */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-md">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </div>
              <span className="font-bold text-xl text-slate-800 tracking-tight">Student Attestation Engine</span>
            </div>

            <div className="flex items-center space-x-4 relative">
              <button 
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 p-1.5 pr-3 rounded-full border border-slate-200 transition-colors focus:outline-none"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-inner">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <span className="text-sm font-semibold text-slate-700 hidden sm:inline">
                  {currentUser?.name || 'Account'}
                </span>
                <svg className={`w-4 h-4 text-slate-500 transition-transform ${showMenuDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMenuDropdown && (
                <div className="absolute right-0 top-14 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-30 animate-in fade-in slide-in-from-top-3 duration-100">
                  <button
                    onClick={() => { setShowProfileModal(true); setShowMenuDropdown(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Security Profile
                  </button>
                  <hr className="border-slate-100 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out Session
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Layout Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Credentials Portfolio</h1>
            <p className="text-slate-500 mt-1">Submit new degree profiles and check your real-time verification workflow history.</p>
          </div>
          <button
            onClick={() => setShowApplyModal(true)}
            className="inline-flex items-center px-5 py-3 border border-transparent font-semibold rounded-2xl text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md transform hover:scale-[1.01]"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Apply New Attestation
          </button>
        </div>

        {isDegreesLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
            <p className="text-slate-500 font-medium text-sm">Syncing system database record...</p>
          </div>
        ) : degreesError ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center text-rose-700 font-medium">
            Error loading portfolio records. Please verify login token authorization.
          </div>
        ) : myDegrees?.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 py-16 px-4 text-center">
            <h3 className="text-lg font-bold text-slate-800">No Degrees Registered</h3>
            <p className="text-slate-500 max-w-sm mx-auto text-sm mt-1 mb-6">You haven't filed any verification applications yet.</p>
            <button onClick={() => setShowApplyModal(true)} className="inline-flex items-center px-4 py-2.5 font-semibold text-sm rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors">
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myDegrees?.map((degree) => (
              <div key={degree.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <div className="p-6">
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Case ID: #{degree.id}</span>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">{degree.title}</h3>
                      <p className="text-sm font-medium text-teal-600 mt-0.5">{degree.program}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(degree.status)}`}>
                      {degree.status || 'Pending Review'}
                    </span>
                  </div>

                  <div className="space-y-2 py-3 border-y border-slate-100 text-sm">
                    <div className="flex justify-between"><span className="text-slate-400 font-medium">Awarding Body:</span><span className="text-slate-700 font-semibold">{degree.university}</span></div>
                    <div className="flex justify-between"><span className="text-slate-400 font-medium">Graduation Timeline:</span><span className="text-slate-700 font-semibold">{degree.graduationYear}</span></div>
                  </div>

                  {/* ─── 💳 STRIPE CONTROLLER INTERFACE GATES ─── */}
                  {!degree.isPaid ? (
                    /* STEP 1: Application is Unpaid - Lock Transcript Upload, Force Stripe Gateway checkout link */
                    <div className="mt-5 p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between animate-in fade-in duration-200">
                      <div>
                        <span className="text-[10px] font-extrabold text-slate-400 block uppercase tracking-wider">Processing Step 1</span>
                        <p className="text-xs font-bold text-slate-700 mt-0.5">Verification Fee Required</p>
                      </div>
                      <button
                        onClick={() => handlePaymentRedirect(degree.id)}
                        disabled={isPayingId !== null}
                        className="px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-xl shadow-sm transition-all flex items-center space-x-1"
                      >
                        {isPayingId === degree.id ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-1"></div>
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <span>💳 Pay 1,500 PKR</span>
                        )}
                      </button>
                    </div>
                  ) : (
                    /* STEP 2: Application is Paid - Unlock Transcript File Input + AI OCR Interaction fields */
                    <div className="mt-5 space-y-3 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between text-xs bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
                        <span className="font-semibold text-slate-600">Applicant Transcript</span>
                        {(degree.marksheetPath || degree.marksheet) ? (
                          <span className="text-emerald-600 font-bold inline-flex items-center">✓ Document Uploaded</span>
                        ) : (
                          <label className="cursor-pointer font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center">
                            {uploadingDegreeId === degree.id ? (
                              <span className="animate-pulse text-indigo-600 flex items-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-indigo-600 border-t-transparent mr-1.5"></div>
                                AI scanning text layers...
                              </span>
                            ) : (
                              'Upload Image'
                            )}
                            <input 
                              type="file" 
                              accept="image/png, image/jpeg, image/jpg" 
                              disabled={uploadingDegreeId !== null} 
                              onChange={(e) => handleFileChange(e, degree.id)} 
                              className="hidden" 
                            />
                          </label>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <span className="font-semibold text-slate-600">Attested Digital Document</span>
                        {degree.pdfPath ? (
                          <a 
                            href={`${import.meta.env.VITE_API_URL}/${degree.pdfPath}`} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="font-bold text-indigo-600 hover:text-indigo-700 underline"
                          >
                            Download Vault PDF
                          </a>
                        ) : (
                          <span className="text-slate-400 font-medium italic">Pending Generation</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ─── ❌ REJECTION LOG MATRIX ─── */}
                  {degree.status?.toLowerCase() === 'rejected' && (
                    <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 animate-in fade-in duration-200">
                      <div className="flex items-start space-x-2">
                        <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <span className="font-bold block uppercase tracking-wide text-[10px] text-rose-500">Rejection Reason:</span>
                          <p className="mt-0.5 font-medium">
                            {degree.rejectionReason || "Uploaded transcript CGPA falls below the minimum required 2.5 standard baseline."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Cryptographic QR Presentation Block */}
                {degree.qrCode && (
                  <div className="px-6 pb-5 flex flex-col items-center justify-center gap-2 bg-white animate-in fade-in zoom-in-95 duration-200">
                    <div className="w-full border-t border-dashed border-slate-200 my-2"></div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Official Verification Pass
                    </span>
                    <img 
                      src={degree.qrCode} 
                      alt="Verification QR Code" 
                      className="w-28 h-28 border bg-white p-1 rounded-lg shadow-sm"
                    />
                  </div>
                )}

                {/* Secure Cryptographic Hash Footing */}
                {degree.hash && (
                  <div className="bg-slate-50 border-t border-slate-100 p-4 text-xs font-mono text-slate-500 truncate flex items-center justify-between">
                    <span>Block Hash: {degree.hash}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* --- MODAL 1: Secure Identity Profile Details Drawer --- */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900">Applicant System Matrix</h2>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex flex-col items-center py-2 border-b border-slate-100 mb-2">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md mb-3">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <h3 className="font-bold text-slate-800 text-lg">{currentUser?.name || 'Loading Name...'}</h3>
                <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 font-semibold rounded-full border border-emerald-100 mt-1 uppercase tracking-wide">STUDENT AUTHORIZED</span>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Account UUID Reference</label>
                  <p className="font-mono text-slate-700 bg-slate-50 border border-slate-100 p-2 rounded-xl mt-0.5 truncate">{currentUser?.id || currentUser?.sub || 'No token signature link'}</p>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Verified Routing Email</label>
                  <p className="text-slate-700 font-medium px-1 mt-0.5">{currentUser?.email || 'Unavailable'}</p>
                </div>
              </div>

              <button
                onClick={() => setShowProfileModal(false)}
                className="w-full mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition-colors"
              >
                Dismiss Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2: New Attestation Request Form --- */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900">New Attestation Petition</h2>
              <button onClick={() => setShowApplyModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Verified Student Identity</label>
                <input type="text" disabled className="w-full border border-slate-200 bg-slate-100/80 text-slate-400 font-semibold rounded-xl p-3 text-sm cursor-not-allowed focus:outline-none" value={formData.studentName || 'Loading profile...'} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Verified Student ID</label>
                <input type="text" disabled className="w-full border border-slate-200 bg-slate-100/80 text-slate-400 font-mono rounded-xl p-3 text-sm cursor-not-allowed focus:outline-none" value={currentUser?.id || currentUser?.sub || 'Loading registration...'} />
              </div>

              <div className="border-t border-slate-100 my-2"></div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Degree Title</label>
                <input type="text" required placeholder="e.g., Bachelor of Science" className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Specialization Program</label>
                <input type="text" required placeholder="e.g., Software Engineering" className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500" value={formData.program} onChange={(e) => setFormData({ ...formData, program: e.target.value })} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Awarding University</label>
                <input type="text" required placeholder="e.g., Fast NUCES University" className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500" value={formData.university} onChange={(e) => setFormData({ ...formData, university: e.target.value })} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Graduation Year</label>
                <input type="number" required className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500" value={formData.graduationYear} onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })} />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowApplyModal(false)} className="w-1/2 border border-slate-200 py-3 rounded-xl font-semibold text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="w-1/2 py-3 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50">{isSubmitting ? 'Filing Application...' : 'File Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;