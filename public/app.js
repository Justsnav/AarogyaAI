const { useState, useEffect, useRef } = React;

// Simple SVG Icons
const Icons = {
  Vault: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>,
  Shopping: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>,
  ShieldAlert: () => <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>,
  CheckCircle: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
};

const MEDICINES = [
  { id: 1, name: 'Clopidogrel', description: 'Antiplatelet medication used to reduce the risk of heart disease and stroke.', price: '₹107.41' },
  { id: 2, name: 'Codeine', description: 'Opiate used to treat pain, as a cough medicine, and for diarrhea.', price: '₹64.00' },
  { id: 3, name: 'Aspirin', description: 'Medication used to reduce pain, fever, or inflammation.', price: '₹5.29' },
  { id: 4, name: 'Simvastatin', description: 'Lipid-lowering medication used along with exercise, diet, and weight loss.', price: '₹73.13' },
  { id: 5, name: 'Amoxicillin', description: 'Antibiotic used to treat a number of bacterial infections.', price: '₹60.94' },
  { id: 6, name: 'Lisinopril', description: 'Used to treat high blood pressure, heart failure, and after heart attacks.', price: '₹87.12' },
  { id: 7, name: 'Metformin', description: 'First-line medication for the treatment of type 2 diabetes.', price: '₹19.59' },
  { id: 8, name: 'Levothyroxine', description: 'Used to treat thyroid hormone deficiency.', price: '₹132.02' },
  { id: 9, name: 'Omeprazole', description: 'Used in the treatment of gastroesophageal reflux disease (GERD).', price: '₹61.22' },
  { id: 10, name: 'Albuterol', description: 'Used to treat asthma, including asthma attacks, and COPD.', price: '₹169.88' },
];

function App() {
  const [activeTab, setActiveTab] = useState('vault');
  const [profile, setProfile] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  
  // Checkout State
  const [checkingOut, setCheckingOut] = useState(null);
  const [toast, setToast] = useState(null);
  const [modalData, setModalData] = useState(null);
  
  // Appointment State
  const [bookingSpecialist, setBookingSpecialist] = useState('');

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleVcfUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoadingFile(true);
    const formData = new FormData();
    formData.append('vcfFile', file);

    try {
      const res = await fetch('/api/upload-vcf', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      
      if (data.success) {
        setProfile(data.profile);
        setToast({ message: 'Genomic profile securely loaded.', type: 'success' });
      } else {
        setToast({ message: data.error || 'Failed to upload VCF.', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'Network error uploading VCF.', type: 'error' });
    } finally {
      setLoadingFile(false);
    }
  };

  const handlePurchase = async (medicationName) => {
    if (!profile) {
      setToast({ message: 'Please upload your VCF file in the Genomic Vault first.', type: 'error' });
      setActiveTab('vault');
      return;
    }

    setCheckingOut(medicationName);
    
    try {
      const res = await fetch('/api/check-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genotype: profile.genotype,
          requestedMedication: medicationName
        })
      });
      
      const data = await res.json();
      
      if (data.allowPurchase) {
        setToast({ message: `Successfully purchased ${medicationName}. It is safe for your genetic profile.`, type: 'success' });
      } else {
        setModalData({
          medication: medicationName,
          ...data
        });
      }
    } catch (error) {
      setToast({ message: 'Error checking medication safety.', type: 'error' });
    } finally {
      setCheckingOut(null);
    }
  };

  const handleBookAppointmentClick = () => {
    if (modalData && modalData.recommendedSpecialist) {
      setBookingSpecialist(modalData.recommendedSpecialist);
    }
    setModalData(null);
    setActiveTab('appointment');
  };

  return (
    <div className="flex h-screen bg-bgMain text-textMain font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-extrabold text-primary tracking-tight">
            PGx Smart
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Pharmacogenomics</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-6">
          <button 
            onClick={() => setActiveTab('vault')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'vault' ? 'bg-accent text-primary font-semibold shadow-sm border border-primary/20' : 'text-gray-600 hover:bg-gray-100 hover:text-textMain font-medium'}`}
          >
            <Icons.Vault />
            <span>Genomic Vault</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('shopping')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'shopping' ? 'bg-accent text-primary font-semibold shadow-sm border border-primary/20' : 'text-gray-600 hover:bg-gray-100 hover:text-textMain font-medium'}`}
          >
            <Icons.Shopping />
            <span>Medicine Shopping</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('appointment')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'appointment' ? 'bg-accent text-primary font-semibold shadow-sm border border-primary/20' : 'text-gray-600 hover:bg-gray-100 hover:text-textMain font-medium'}`}
          >
            <Icons.Calendar />
            <span>Book Appointment</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10 bg-bgMain">
        
        {/* Tab 1: Genomic Vault */}
        {activeTab === 'vault' && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            <h2 className="text-4xl font-extrabold mb-2 text-textMain tracking-tight">Genomic Vault</h2>
            <p className="text-gray-500 mb-8 text-lg">Securely manage your genetic profile.</p>

            <div className="bg-white border border-gray-200 rounded-2xl p-10 shadow-lg relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              
              <div className="text-center relative z-10">
                <div className="mb-6 flex justify-center">
                  <div className="p-5 bg-accent/50 text-primary rounded-full border border-primary/20 shadow-sm">
                    <Icons.Vault />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3">Upload Your Genetic Data</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                  Upload your VCF file to unlock personalized medicine recommendations and intercept potentially dangerous adverse drug reactions.
                </p>
                
                <div className="flex flex-col items-center gap-4">
                  <label className="relative cursor-pointer bg-primary hover:bg-teal-700 text-white font-semibold py-3 px-8 rounded-full transition-all transform hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(13,148,136,0.39)]">
                    {loadingFile ? 'Processing File...' : 'Select VCF File'}
                    <input type="file" accept=".vcf,.txt" className="hidden" onChange={handleVcfUpload} disabled={loadingFile} />
                  </label>
                </div>
              </div>

              {profile && (
                <div className="mt-12 p-6 bg-accent/20 border border-primary/20 rounded-xl relative z-10">
                  <h4 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                    <Icons.CheckCircle /> Profile Successfully Loaded
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Detected Genotype</span>
                      <p className="font-mono text-textMain font-semibold mt-2 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">{profile.genotype}</p>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Impact Assessment</span>
                      <p className="text-gray-700 mt-2 font-medium leading-relaxed">{profile.impact}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Medicine Shopping */}
        {activeTab === 'shopping' && (
          <div className="max-w-6xl mx-auto animate-fade-in">
            <h2 className="text-4xl font-extrabold mb-2 text-textMain tracking-tight">Medicine Catalog</h2>
            <p className="text-gray-500 mb-10 text-lg">Select a medication. Our anti-gravity safety net will verify its compatibility with your genome.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {MEDICINES.map(med => (
                <div key={med.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-primary/40 hover:shadow-xl transition-all flex flex-col h-full group">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-textMain group-hover:text-primary transition-colors">{med.name}</h3>
                    <span className="text-primary font-mono font-bold bg-accent px-3 py-1 rounded-full text-sm">{med.price}</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-8 flex-1 leading-relaxed">{med.description}</p>
                  
                  <button 
                    onClick={() => handlePurchase(med.name)}
                    disabled={checkingOut === med.name}
                    className="w-full bg-primary hover:bg-teal-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg"
                  >
                    {checkingOut === med.name ? 'Verifying Safety...' : 'Request Order'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Book Appointment */}
        {activeTab === 'appointment' && (
          <div className="max-w-2xl mx-auto animate-fade-in">
            <h2 className="text-4xl font-extrabold mb-2 text-textMain tracking-tight">Clinical Consultation</h2>
            <p className="text-gray-500 mb-8 text-lg">Schedule an appointment with a specialist.</p>
            
            <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setToast({ message: 'Appointment Requested.', type: 'success' }); }}>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Required Specialist Type</label>
                  <input 
                    type="text" 
                    value={bookingSpecialist}
                    onChange={(e) => setBookingSpecialist(e.target.value)}
                    placeholder="e.g., Cardiologist, Pharmacogeneticist"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-textMain focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-medium"
                  />
                  {bookingSpecialist && (
                    <p className="text-xs font-semibold text-primary mt-2 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block"></span>
                      AI automatically pre-filled this based on your safety review.
                    </p>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Preferred Date</label>
                    <input type="date" className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-textMain focus:outline-none focus:ring-2 focus:ring-primary font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Time Preference</label>
                    <select className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-textMain focus:outline-none focus:ring-2 focus:ring-primary font-medium">
                      <option>Morning (9AM - 12PM)</option>
                      <option>Afternoon (1PM - 4PM)</option>
                      <option>Evening (5PM - 8PM)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Reason for Visit</label>
                  <textarea 
                    rows="4" 
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-textMain focus:outline-none focus:ring-2 focus:ring-primary resize-none font-medium"
                    placeholder="Discuss alternative medications or genetic test results..."
                  ></textarea>
                </div>

                <button type="submit" className="w-full bg-primary hover:bg-teal-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(13,148,136,0.39)] hover:-translate-y-0.5">
                  Confirm Booking Request
                </button>
              </form>
            </div>
          </div>
        )}

      </main>

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-8 right-8 z-50 animate-bounce-in">
          <div className={`px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border bg-white ${
            toast.type === 'success' ? 'border-primary' : 'border-red-500'
          }`}>
            {toast.type === 'success' ? <Icons.CheckCircle /> : <Icons.ShieldAlert />}
            <p className={`font-bold ${toast.type === 'success' ? 'text-primary' : 'text-red-600'}`}>{toast.message}</p>
          </div>
        </div>
      )}

      {/* Safety Shield Modal Overlay */}
      {modalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setModalData(null)}></div>
          
          <div className="relative bg-white border border-gray-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-bounce-in">
            <div className="bg-red-50 border-b border-red-100 p-8 flex flex-col items-center text-center">
              <Icons.ShieldAlert />
              <h2 className="text-2xl font-extrabold text-red-600 mt-4 mb-1">Safety Shield Intercept</h2>
              <p className="text-red-500 font-semibold">Purchase Blocked: Genetic Mismatch Detected</p>
            </div>
            
            <div className="p-8">
              <div className="space-y-6">
                <div>
                  <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Medication Requested</span>
                  <p className="text-xl font-bold text-textMain mt-1">{modalData.medication}</p>
                </div>
                
                <div>
                  <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Risk Level</span>
                  <div className="mt-2 inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-red-100 text-red-700 border border-red-200">
                    {modalData.riskLevel} Risk
                  </div>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">Biological Context</span>
                  <div className="mt-2 p-5 bg-gray-50 border border-gray-200 rounded-xl shadow-inner">
                    <p className="text-gray-700 leading-relaxed text-sm font-medium">
                      {modalData.antiGravityReason}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => setModalData(null)}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors font-bold"
                >
                  Cancel Order
                </button>
                <button 
                  onClick={handleBookAppointmentClick}
                  className="flex-1 px-4 py-3 rounded-xl bg-primary hover:bg-teal-700 text-white transition-all shadow-[0_4px_14px_0_rgba(13,148,136,0.39)] font-bold"
                >
                  Book Specialist
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes bounceIn {
          0% { opacity: 0; transform: scale(0.95) translateY(10px); }
          50% { opacity: 1; transform: scale(1.02) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-bounce-in {
          animation: bounceIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
