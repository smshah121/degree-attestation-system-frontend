import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useVerifyDegreeQuery } from '../../feature/degree/degreeApi'; 

const HomePage = () => {
  const [searchHash, setSearchHash] = useState('');
  const [activeHash, setActiveHash] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: verificationResult, isFetching, error: verificationError } = useVerifyDegreeQuery(activeHash, {
    skip: !activeHash,
  });

  const handleVerifySearch = (e) => {
    e.preventDefault();
    if (searchHash.trim()) {
      setActiveHash(searchHash.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
      
      {/* HEADER & MOBILE NAVBAR DROPDOWN */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-md shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <span className="font-extrabold text-base sm:text-xl tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent truncate">
              Degree Attestation <span className="text-emerald-600 font-medium text-sm sm:text-base">Portal</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link 
              to="/signup" 
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 transition-colors"
            >
              Register Account
            </Link>
            <Link 
              to="/login" 
              className="text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2.5 rounded-xl shadow-sm hover:from-emerald-700 hover:to-teal-700 transition-all transform active:scale-95"
            >
              Secure Portal Access
            </Link>
          </nav>

          {/* Mobile Menu Hamburger Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              className="text-slate-600 hover:text-slate-900 focus:outline-none p-1.5"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Panel */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2 shadow-inner animate-in fade-in slide-in-from-top-2 duration-150">
            <Link
              to="/signup"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block w-full text-center text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 py-3 rounded-xl transition-colors"
            >
              Register Account
            </Link>
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block w-full text-center text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-xl transition-colors"
            >
              Secure Portal Access
            </Link>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-12 sm:py-20 md:py-28 bg-gradient-to-b from-white via-slate-50 to-slate-100">
        
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h80v1H0zM0 0v80h1V0z' fill='%23000'/%3E%3C/svg%3E")`
        }}></div>

        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] sm:text-xs font-bold px-2.5 py-1.5 rounded-full border border-emerald-200/60 shadow-sm uppercase tracking-wider mb-4 sm:mb-6 max-w-full text-left sm:text-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping shrink-0"></span>
            Cryptographically Secured Attestation
          </span>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.15] sm:leading-[1.1] mb-4 sm:mb-6">
            Instant, Tamper-Proof <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 bg-clip-text text-transparent">
              Academic Verification
            </span>
          </h1>
          
          <p className="text-sm sm:text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed mb-8 sm:mb-10">
            A state-of-the-art attestation infrastructure enabling graduates to manage credentials smoothly, while allowing employers to safely cross-verify authenticity in seconds.
          </p>

          {/* SEARCH INPUT BAR */}
          <div className="max-w-2xl mx-auto bg-white p-1.5 sm:p-2 rounded-2xl md:rounded-3xl shadow-xl border border-slate-200/80 mb-4 sm:mb-6">
            <form onSubmit={handleVerifySearch} className="flex flex-col sm:flex-row gap-1.5 sm:gap-2">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  required
                  value={searchHash}
                  onChange={(e) => setSearchHash(e.target.value)}
                  placeholder="Paste Block Hash or Scan Code..."
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 sm:bg-white text-xs sm:text-sm rounded-xl md:rounded-2xl border-0 focus:outline-none text-slate-900 placeholder-slate-400 font-mono"
                />
              </div>
              <button 
                type="submit"
                disabled={isFetching}
                className="bg-slate-900 text-white font-bold text-xs sm:text-sm px-5 py-3 sm:py-3.5 rounded-xl md:rounded-2xl hover:bg-slate-800 transition-colors shadow-md disabled:opacity-50 whitespace-nowrap w-full sm:w-auto"
              >
                {isFetching ? 'Verifying...' : 'Verify Hash'}
              </button>
            </form>
          </div>

          {/* BLOCKCHAIN QUERY RESPONSE CARDS */}
          {activeHash && (
            <div className="max-w-2xl mx-auto mt-4 bg-white rounded-2xl border text-left overflow-hidden shadow-lg animate-in fade-in slide-in-from-top-4 duration-200">
              {isFetching ? (
                <div className="p-6 sm:p-8 flex justify-center items-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-emerald-600 border-t-transparent"></div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-500">Querying Ledger Hashes...</span>
                </div>
              ) : verificationError ? (
                <div className="p-4 sm:p-5 bg-rose-50/50 border-l-4 border-rose-500 flex items-start space-x-3">
                  <svg className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h4 className="font-bold text-rose-800 text-xs sm:text-sm">Verification Failed</h4>
                    <p className="text-[11px] sm:text-xs text-rose-600 mt-0.5">The signature does not map to any active registered degree parameters. This hash may be invalid or forged.</p>
                  </div>
                </div>
              ) : verificationResult && verificationResult.valid ? (
                <div>
                  <div className="bg-emerald-50 border-b border-slate-100 p-3 sm:p-4 px-4 sm:px-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <span className="text-[10px] sm:text-xs font-bold font-mono tracking-wide text-emerald-800 uppercase inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shrink-0"></span>
                      {verificationResult.message || '✓ Authentic Document Discovered'}
                    </span>
                    <span className="text-[9px] sm:text-[11px] font-mono bg-emerald-100/60 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                      Ledger Verified
                    </span>
                  </div>
                  
                  <div className="p-4 sm:p-5 space-y-3.5 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-50 pb-3">
                      <div>
                        <span className="text-[10px] sm:text-xs text-slate-400 block font-medium">Graduate Name</span>
                        <span className="font-bold text-slate-800">{verificationResult.degree?.studentName}</span>
                      </div>
                      <div>
                        <span className="text-[10px] sm:text-xs text-slate-400 block font-medium">Degree Program</span>
                        <span className="font-bold text-emerald-700 break-words">
                          {verificationResult.degree?.title} - {verificationResult.degree?.program}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-50 pb-3">
                      <div>
                        <span className="text-[10px] sm:text-xs text-slate-400 block font-medium">Awarding Institution</span>
                        <span className="font-semibold text-slate-700">{verificationResult.degree?.university}</span>
                      </div>
                      <div>
                        <span className="text-[10px] sm:text-xs text-slate-400 block font-medium">Graduation Timeline</span>
                        <span className="font-semibold text-slate-700">{verificationResult.degree?.graduationYear}</span>
                      </div>
                    </div>

                    {verificationResult.blockchainProof?.transactionHash && (
                      <div className="pt-1 text-[10px] sm:text-[11px] font-mono text-slate-400 select-all">
                        <span className="block text-[9px] sm:text-[10px] text-slate-400 font-sans font-semibold uppercase tracking-wider mb-0.5">Blockchain Tx Sign</span>
                        <span className="text-slate-500 block break-all whitespace-normal leading-relaxed">{verificationResult.blockchainProof.transactionHash}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 sm:p-5 bg-amber-50 border-l-4 border-amber-500 flex items-start space-x-3">
                  <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h4 className="font-bold text-amber-800 text-xs sm:text-sm">System Alert</h4>
                    <p className="text-[11px] sm:text-xs text-amber-600 mt-0.5">{verificationResult?.message || 'Verification rejected or unapproved.'}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      
      {/* FEATURES & ROLES CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Card 1: Students */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="mb-6">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-emerald-50 border border-emerald-100 rounded-xl sm:rounded-2xl flex items-center justify-center text-emerald-600 mb-4 sm:mb-6 shadow-sm">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-2">For Students & Alumni</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Register inside our secure applicant space to log your official graduation data, upload required source marksheets safely, and keep tabs on verification statuses issued by university systems.
              </p>
            </div>
            <Link 
              to="/signup" 
              className="inline-flex items-center justify-center w-full px-5 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors group"
            >
              Initialize Profile Registration
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

          {/* Card 2: Evaluators */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="mb-6">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-indigo-50 border border-indigo-100 rounded-xl sm:rounded-2xl flex items-center justify-center text-indigo-600 mb-4 sm:mb-6 shadow-sm">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-2">For Portal Evaluators</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Administrative processing suite equipped to evaluate verification bundles, cross-match transcripts, authorize validation tags, generate unique hashes, and push attested PDF outputs into the ledger vault.
              </p>
            </div>
            <Link 
              to="/login" 
              className="inline-flex items-center justify-center w-full px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors group"
            >
              Evaluator Dashboard Entry
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-8 sm:py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left text-[11px] sm:text-xs">
          <div className="flex items-center space-x-2 text-white font-medium">
            <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>256-Bit SSL Immutable Records Infrastructure</span>
          </div>
          <p>© 2026 Higher Academic Credential Attestation Authority. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;