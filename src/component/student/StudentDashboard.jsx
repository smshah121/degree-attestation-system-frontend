import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { 
  useGetMyDegreesQuery, 
  useCreateDegreeMutation, 
  useUploadMarksheetMutation,
  useInitializePaymentSessionMutation 
} from '../../feature/degree/degreeApi'; 
import { clearToken } from '../../feature/auth/authSlice'; 
import { useGetCurrentUserQuery } from "../../feature/user/userApi";
import { toast } from 'react-toastify';
import { authApi } from "../../feature/auth/authApi";
import { userApi } from "../../feature/user/userApi";
import { degreeApi } from "../../feature/degree/degreeApi";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: myDegrees, isLoading: isDegreesLoading, error: degreesError, refetch: refetchMyDegrees } = useGetMyDegreesQuery();
  const [createDegree, { isLoading: isSubmitting }] = useCreateDegreeMutation();
  const [uploadMarksheet] = useUploadMarksheetMutation();
  const { data: currentUser } = useGetCurrentUserQuery();
  const [initializePayment] = useInitializePaymentSessionMutation(); 
  
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  const [uploadingDegreeId, setUploadingDegreeId] = useState(null);
  const [isPayingId, setIsPayingId] = useState(null); 
  
  const [formData, setFormData] = useState({
    title: '',
    university: '',
    graduationYear: new Date().getFullYear(),
    program: '',
    studentName: '',
  });

  useEffect(() => {
    if (currentUser?.name) {
      setFormData((prev) => ({
        ...prev,
        studentName: currentUser.name,
      }));
    }
  }, [currentUser]);

  const handleLogout = () => {
    dispatch(degreeApi.util.resetApiState());
    dispatch(userApi.util.resetApiState());
    dispatch(authApi.util.resetApiState());
    dispatch(clearToken());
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

  const handlePaymentRedirect = async (degreeId) => {
    try {
      setIsPayingId(degreeId);
      const response = await initializePayment(degreeId).unwrap();
      
      if (response?.url) {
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

  const handleFileChange = async (e, degreeId) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Only JPG, JPEG, and PNG formats are supported.');
      return;
    }

    try {
      setUploadingDegreeId(degreeId);
      const result = await uploadMarksheet({ degreeId, file }).unwrap();
      console.log("[OCR RESPONSE DATA]:", result);

      if (result.status === 'APPROVED') {
        toast.success('🎉 AI Verification Passed! Your transcript identity matched. Degree securely anchored to the blockchain!');
      } else if (result.status === 'REJECTED') {
        toast.error(`❌ Identity Rejection:\n${result.reason || "Transcript data does not match profile registration identifiers."}`);
      } else if (result?.message && (result?.message.includes('match') || result?.message.includes('Mismatch'))) {
        toast.error(`❌ Validation Failed:\n${result.message}`, {
          position: "top-center",
          autoClose: 8000,
        });
      } else {
        toast.info('📝 Transcript uploaded successfully. Sent to admin dashboard for manual verification evaluation.');
      }
    } catch (err) {
      console.error("[RAW OCR EXCEPTION OBJECT]:", err);
      const backendReason = 
        err?.data?.message || 
        err?.data?.reason || 
        err?.message || 
        (typeof err?.data === 'string' ? err.data : null);
      
      if (backendReason) {
        toast.error(`❌ Document Rejected:\n${backendReason}`, {
          position: "top-center",
          autoClose: 8000, 
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      } else {
        toast.warning('⚠️ OCR Parsing Interrupted: Name mismatch or text layer validation failure detected.');
      }
    } finally {
      setUploadingDegreeId(null);
      refetchMyDegrees?.(); 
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
      {/* Sticky Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-md shrink-0">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </div>
              <span className="font-bold text-base sm:text-xl text-slate-800 tracking-tight truncate max-w-[180px] sm:max-w-none">
                Student Attestation Engine
              </span>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4 relative">
              <button 
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="flex items-center space-x-1 sm:space-x-2 bg-slate-50 hover:bg-slate-100 p-1 sm:p-1.5 sm:pr-3 rounded-full border border-slate-200 transition-colors focus:outline-none"
              >
                <div className="w-7 h-7 sm:w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold shadow-inner shrink-0">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 hidden sm:inline">
                  {currentUser?.name || 'Account'}
                </span>
                <svg className={`w-3.5 h-3.5 text-slate-500 transition-transform ${showMenuDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMenuDropdown && (
                <div className="absolute right-0 top-12 sm:top-14 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-30 animate-in fade-in slide-in-from-top-3 duration-100">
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Header Hero Section */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 sm:mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">My Credentials Portfolio</h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">Submit new degree profiles and check your real-time verification workflow history.</p>
          </div>
          <button
            onClick={() => setShowApplyModal(true)}
            className="w-full md:w-auto inline-flex items-center justify-center px-5 py-3 border border-transparent font-semibold rounded-xl sm:rounded-2xl text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md transform hover:scale-[1.01]"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Apply New Attestation
          </button>
        </div>

        {/* Dynamic Portfolio View State */}
        {isDegreesLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent"></div>
            <p className="text-slate-500 font-medium text-sm">Syncing system database record...</p>
          </div>
        ) : degreesError ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center text-rose-700 font-medium text-sm sm:text-base">
            Error loading portfolio records. Please verify login token authorization.
          </div>
        ) : myDegrees?.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-slate-200 py-12 sm:py-16 px-4 text-center">
            <h3 className="text-base sm:text-lg font-bold text-slate-800">No Degrees Registered</h3>
            <p className="text-slate-500 max-w-sm mx-auto text-xs sm:text-sm mt-1 mb-6">You haven't filed any verification applications yet.</p>
            <button onClick={() => setShowApplyModal(true)} className="inline-flex items-center px-4 py-2.5 font-semibold text-sm rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors">
              Get Started
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {myDegrees?.map((degree) => (
              <div key={degree.id} className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-4">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] sm:text-xs font-bold tracking-wider text-slate-400 uppercase block">Case ID: #{degree.id}</span>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5 break-words">{degree.title}</h3>
                      <p className="text-xs sm:text-sm font-medium text-teal-600 mt-0.5 break-words">{degree.program}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-semibold border shrink-0 text-center ${getStatusStyle(degree.status)}`}>
                      {degree.status || 'Pending Review'}
                    </span>
                  </div>

                  <div className="space-y-2 py-3 border-y border-slate-100 text-xs sm:text-sm">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                      <span className="text-slate-400 font-medium">Awarding Body:</span>
                      <span className="text-slate-700 font-semibold break-words sm:text-right">{degree.university}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400 font-medium">Graduation Timeline:</span>
                      <span className="text-slate-700 font-semibold text-right">{degree.graduationYear}</span>
                    </div>
                  </div>

                  {!degree.isPaid ? (
                    <div className="mt-5 p-3 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
                      <div>
                        <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-400 block uppercase tracking-wider">Processing Step 1</span>
                        <p className="text-xs font-bold text-slate-700 mt-0.5">Verification Fee Required</p>
                      </div>
                      <button
                        onClick={() => handlePaymentRedirect(degree.id)}
                        disabled={isPayingId !== null}
                        className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1"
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
                    <div className="mt-5 space-y-3 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between text-xs bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 gap-2">
                        <span className="font-semibold text-slate-600 truncate">Applicant Transcript</span>
                        {(degree.marksheetPath || degree.marksheet) ? (
                          <span className="text-emerald-600 font-bold inline-flex items-center shrink-0">✓ Uploaded</span>
                        ) : (
                          <label className="cursor-pointer font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center shrink-0">
                            {uploadingDegreeId === degree.id ? (
                              <span className="animate-pulse text-indigo-600 flex items-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-indigo-600 border-t-transparent mr-1.5"></div>
                                Scanning...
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

                      <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200 gap-2">
                        <span className="font-semibold text-slate-600 truncate">Attested Document</span>
                        {degree.pdfPath ? (
                          <a 
                            href={degree.pdfPath || degree.pdf}
                            target="_blank" 
                            rel="noreferrer" 
                            className="font-bold text-indigo-600 hover:text-indigo-700 underline shrink-0"
                          >
                            Vault PDF
                          </a>
                        ) : (
                          <span className="text-slate-400 font-medium italic shrink-0">Pending</span>
                        )}
                      </div>
                    </div>
                  )}

                  {degree.status?.toLowerCase() === 'rejected' && (
                    <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 animate-in fade-in duration-200">
                      <div className="flex items-start space-x-2">
                        <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div className="min-w-0 flex-1">
                          <span className="font-bold block uppercase tracking-wide text-[9px] text-rose-500">Rejection Reason:</span>
                          <p className="mt-0.5 font-medium break-words">
                            {degree.rejectionReason || "Uploaded transcript identity metadata mismatch or parsing validation failure."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {degree.qrCode && (
                  <div className="px-6 pb-5 flex flex-col items-center justify-center gap-2 bg-white animate-in fade-in zoom-in-95 duration-200">
                    <div className="w-full border-t border-dashed border-slate-200 my-2"></div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Official Verification Pass
                    </span>
                    <img 
                      src={degree.qrCode} 
                      alt="Verification QR Code" 
                      className="w-24 h-24 sm:w-28 sm:h-28 border bg-white p-1 rounded-lg shadow-sm"
                    />
                  </div>
                )}

                {degree.hash && (
                  <div className="bg-slate-50 border-t border-slate-100 p-3 sm:p-4 text-[11px] sm:text-xs font-mono text-slate-500 truncate flex items-center justify-between">
                    <span className="truncate">Block Hash: {degree.hash}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Profile Security Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Applicant System Matrix</h2>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-col items-center py-2 border-b border-slate-100 mb-2">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white text-xl sm:text-2xl font-bold shadow-md mb-3">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <h3 className="font-bold text-slate-800 text-base sm:text-lg text-center break-words max-w-full">{currentUser?.name || 'Loading Name...'}</h3>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-1 font-semibold rounded-full border border-emerald-100 mt-1 uppercase tracking-wide">STUDENT AUTHORIZED</span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Account UUID Reference</label>
                  <p className="font-mono text-slate-700 bg-slate-50 border border-slate-100 p-2 rounded-xl mt-0.5 truncate">{currentUser?.id || currentUser?.sub || 'No token signature link'}</p>
                </div>
                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Verified Routing Email</label>
                  <p className="text-slate-700 font-medium px-1 mt-0.5 break-all">{currentUser?.email || 'Unavailable'}</p>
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

      {/* Application Submission Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">New Attestation Petition</h2>
              <button onClick={() => setShowApplyModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[calc(100vh-10rem)] overflow-y-auto">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Verified Student Identity</label>
                <input type="text" disabled className="w-full border border-slate-200 bg-slate-100/80 text-slate-400 font-semibold rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm cursor-not-allowed focus:outline-none" value={formData.studentName || 'Loading profile...'} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Verified Student ID</label>
                <input type="text" disabled className="w-full border border-slate-200 bg-slate-100/80 text-slate-400 font-mono rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm cursor-not-allowed focus:outline-none" value={currentUser?.id || currentUser?.sub || 'Loading registration...'} />
              </div>

              <div className="border-t border-slate-100 my-2"></div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Degree Title</label>
                <select 
                  required 
                  className="w-full border border-slate-200 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 bg-white" 
                  value={formData.title} 
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                >
                  <option value="" disabled>Select Degree Title</option>
                  <option value="BACHELORS OF SCIENCE">Bachelors of Science</option>
                  <option value="BACHELORS OF ENGINEERING">Bachelors of Engineering</option>
                  <option value="BACHELORS OF ARTS">Bachelors of Arts</option>
                  <option value="BACHELORS OF COMMERCE">Bachelors of Commerce</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Specialization Program</label>
                <select 
                  required 
                  className="w-full border border-slate-200 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 bg-white" 
                  value={formData.program} 
                  onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                >
                  <option value="" disabled>Select Program</option>
                  <option value="SOFTWARE ENGINEERING">Software Engineering</option>
                  <option value="COMPUTER SCIENCE">Computer Science</option>
                  <option value="INFORMATION TECHNOLOGY">Information Technology</option>
                  <option value="CYBER SECURITY">Cyber Security</option>
                  <option value="DATA SCIENCE">Data Science</option>
                  <option value="ARTIFICIAL INTELLIGENCE">Artificial Intelligence</option>
                  <option value="MACHINE LEARNING">Machine Learning</option>
                  <option value="CLOUD COMPUTING">Cloud Computing</option>
                  <option value="BLOCKCHAIN TECHNOLOGY">Blockchain Technology</option>
                  <option value="COMPUTER ENGINEERING">Computer Engineering</option>
                  <option value="NETWORK ENGINEERING">Network Engineering</option>
                  <option value="DATA ANALYTICS">Data Analytics</option>
                  <option value="GAME DEVELOPMENT">Game Development</option>
                  <option value="MOBILE APPLICATION DEVELOPMENT">Mobile Application Development</option>
                  <option value="WEB ENGINEERING">Web Engineering</option>
                  <option value="ELECTRICAL ENGINEERING">Electrical Engineering</option>
                  <option value="MECHANICAL ENGINEERING">Mechanical Engineering</option>
                  <option value="CIVIL ENGINEERING">Civil Engineering</option>
                  <option value="ELECTRONICS ENGINEERING">Electronics Engineering</option>
                  <option value="MECHATRONICS ENGINEERING">Mechatronics Engineering</option>
                  <option value="TELECOMMUNICATION ENGINEERING">Telecommunication Engineering</option>
                  <option value="BIOMEDICAL ENGINEERING">Biomedical Engineering</option>
                  <option value="AEROSPACE ENGINEERING">Aerospace Engineering</option>
                  <option value="CHEMICAL ENGINEERING">Chemical Engineering</option>
                  <option value="INDUSTRIAL ENGINEERING">Industrial Engineering</option>
                  <option value="BUSINESS ADMINISTRATION">Business Administration</option>
                  <option value="BUSINESS ANALYTICS">Business Analytics</option>
                  <option value="ACCOUNTING AND FINANCE">Accounting and Finance</option>
                  <option value="DIGITAL MARKETING">Digital Marketing</option>
                  <option value="HUMAN RESOURCE MANAGEMENT">Human Resource Management</option>
                  <option value="PROJECT MANAGEMENT">Project Management</option>
                  <option value="SUPPLY CHAIN MANAGEMENT">Supply Chain Management</option>
                  <option value="FINANCIAL TECHNOLOGY">Financial Technology</option>
                  <option value="ENTREPRENEURSHIP">Entrepreneurship</option>
                  <option value="INTERNATIONAL BUSINESS">International Business</option>
                  <option value="MEDIA SCIENCES">Media Sciences</option>
                  <option value="DIGITAL MEDIA AND COMMUNICATION">Digital Media and Communication</option>
                  <option value="GRAPHIC DESIGN">Graphic Design</option>
                  <option value="UI UX DESIGN">UI UX Design</option>
                  <option value="ANIMATION AND VISUAL EFFECTS">Animation and Visual Effects</option>
                  <option value="FASHION DESIGN">Fashion Design</option>
                  <option value="INTERIOR DESIGN">Interior Design</option>
                  <option value="FINE ARTS">Fine Arts</option>
                  <option value="PSYCHOLOGY">Psychology</option>
                  <option value="SOCIOLOGY">Sociology</option>
                  <option value="INTERNATIONAL RELATIONS">International Relations</option>
                  <option value="ECONOMICS">Economics</option>
                  <option value="MASS COMMUNICATION">Mass Communication</option>
                  <option value="ENGLISH LITERATURE">English Literature</option>
                  <option value="ENVIRONMENTAL SCIENCES">Environmental Sciences</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Awarding University</label>
                <select 
                  required 
                  className="w-full border border-slate-200 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 bg-white" 
                  value={formData.university} 
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                >
                  <option value="" disabled>Select University</option>
                  <option value="IQRA UNIVERSITY">Iqra University</option>
                  <option value="FAST NUCES">FAST NUCES</option>
                  <option value="NED UNIVERSITY">NED University of Engineering and Technology</option>
                  <option value="KARACHI UNIVERSITY">University of Karachi</option>
                  <option value="HABIB UNIVERSITY">Habib University</option>
                  <option value="AGHA KHAN UNIVERSITY">The Aga Khan University</option>
                  <option value="DOW UNIVERSITY">Dow University of Health Sciences</option>
                  <option value="SZEBIST">SZABIST</option>
                  <option value="IBA KARACHI">Institute of Business Administration (IBA)</option>
                  <option value="SIR SYED UNIVERSITY">Sir Syed University of Engineering & Technology</option>
                  <option value="BAHRIA UNIVERSITY">Bahria University</option>
                  <option value="AIR UNIVERSITY">Air University</option>
                  <option value="DHA SUFFA UNIVERSITY">DHA Suffa University</option>
                  <option value="MAJU">Mohammad Ali Jinnah University (MAJU)</option>
                  <option value="INDUS UNIVERSITY">Indus University</option>
                  <option value="HAMDARD UNIVERSITY">Hamdard University</option>
                  <option value="TEXTILE INSTITUTE OF PAKISTAN">Textile Institute of Pakistan (TIP)</option>
                  <option value="JINNAH UNIVERSITY FOR WOMEN">Jinnah University for Women</option>
                  <option value="SMIU">Sindh Madressatul Islam University (SMIU)</option>
                  <option value="DAWOOD UNIVERSITY">Dawood University of Engineering & Technology</option>
                  <option value="BENAZIR BHUTTO SHAHEED UNIVERSITY">Benazir Bhutto Shaheed University Lyari</option>
                  <option value="NUST">NUST (National University of Sciences & Technology)</option>
                  <option value="LUMS">LUMS (Lahore University of Management Sciences)</option>
                  <option value="GIKI">GIKI (Ghulam Ishaq Khan Institute)</option>
                  <option value="PIEAS">PIEAS University</option>
                  <option value="COMSATS">COMSATS University Islamabad</option>
                  <option value="PUNJAB UNIVERSITY">University of the Punjab</option>
                  <option value="UET LAHORE">UET Lahore</option>
                  <option value="UET PESHAWAR">UET Peshawar</option>
                  <option value="ITU LAHORE">Information Technology University (ITU)</option>
                  <option value="QUAID E AZAM UNIVERSITY">Quaid-i-Azam University</option>
                  <option value="NATIONAL TEXTILE UNIVERSITY">National Textile University (NTU)</option>
                  <option value="BUITEMS">BUITEMS Quetta</option>
                  <option value="UNIVERSITY OF RECONSTRUCTION">Virtual University of Pakistan</option>
                  <option value="ALLAMA IQBAL OPEN UNIVERSITY">Allama Iqbal Open University</option>
                  <option value="NUST NBS">NUST Business School</option>
                  <option value="KSBL">Karachi School of Business and Leadership (KSBL)</option>
                  <option value="IOBM">IoBM (CBM)</option>
                  <option value="LSE">Lahore School of Economics (LSE)</option>
                  <option value="UMT">University of Management and Technology (UMT)</option>
                  <option value="UNIVERSITY OF LAHORE">The University of Lahore (UOL)</option>
                  <option value="SUPERIOR UNIVERSITY">Superior University</option>
                  <option value="GIFT UNIVERSITY">GIFT University</option>
                  <option value="BAHAUDDIN ZAKARIYA UNIVERSITY">Bahauddin Zakariya University</option>
                  <option value="ISLAMIA UNIVERSITY BAHAWALPUR">The Islamia University of Bahawalpur</option>
                  <option value="UNIVERSITY OF GUJRAT">University of Gujrat</option>
                  <option value="UNIVERSITY OF SINDH">University of Sindh Jamshoro</option>
                  <option value="MUET">Mehran University of Engineering & Technology</option>
                  <option value="QUEST">Quaid-e-Awam University (QUEST)</option>
                  <option value="UNIVERSITY OF BALOCHISTAN">University of Balochistan</option>
                  <option value="PESHAWAR UNIVERSITY">University of Peshawar</option>
                  <option value="KUST">Kohat University of Science and Technology</option>
                  <option value="AWKUM">Abdul Wali Khan University Mardan</option>
                  <option value="MUST AZAD KASHMIR">Mirpur University of Science and Technology</option>
                  <option value="UNIVERSITY OF POONCH">University of Poonch Rawalakot</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Graduation Year</label>
                <input type="number" required className="w-full border border-slate-200 rounded-xl p-2.5 sm:p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500" value={formData.graduationYear} onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })} />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowApplyModal(false)} className="w-1/2 border border-slate-200 py-3 rounded-xl font-semibold text-xs sm:text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="w-1/2 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50">{isSubmitting ? 'Filing Application...' : 'File Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;