import React, { useState } from 'react';
import {
  ArrowLeft,
  Shield,
  Scale,
  CheckCircle2,
  Trash2,
  AlertCircle,
  ShieldCheck,
  Check,
  UserX,
  X
} from 'lucide-react';
import { useAnalytics } from '../context/AnalyticsContext';
import { useAuth } from '../context/AuthContext';

export type LegalTab = 'privacy' | 'terms';

interface LegalPageProps {
  initialTab?: LegalTab;
  onBackToCatalog: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  initialTab = 'privacy',
  onBackToCatalog
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [erasureConfirmed, setErasureConfirmed] = useState(false);
  const [dbDeletedConfirmed, setDbDeletedConfirmed] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isDeletingDb, setIsDeletingDb] = useState(false);
  const { clearTelemetryData } = useAnalytics();
  const { user, isAuthenticated, deleteAccountAndEraseData } = useAuth();

  const handleClearSession = () => {
    clearTelemetryData();
    setErasureConfirmed(true);
    setTimeout(() => setErasureConfirmed(false), 3500);
  };

  const handlePermanentAccountDeletion = async () => {
    setIsDeletingDb(true);
    try {
      clearTelemetryData();
      await deleteAccountAndEraseData();
      setShowConfirmModal(false);
      setDbDeletedConfirmed(true);
      setTimeout(() => setDbDeletedConfirmed(false), 6000);
    } catch (err) {
      console.error('Account deletion error:', err);
    } finally {
      setIsDeletingDb(false);
    }
  };

  return (
    <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-14">
      
      {/* Top Navigation & Header */}
      <div className="pb-8 border-b border-neutral-300">
        <button
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-neutral-600 hover:text-neutral-950 mb-4 group transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Store Catalog</span>
        </button>
        
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-300 text-xs font-bold text-neutral-800 mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>DPDP (India 2023) • GDPR • CCPA Compliant</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-950 tracking-tight">
              Legal, Privacy & Terms
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 mt-2 max-w-2xl leading-relaxed">
              Transparent disclosures regarding data protection, customer rights, payment security, and our commercial licensing framework.
            </p>
          </div>
          <div className="shrink-0 text-xs font-semibold uppercase tracking-wider text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-lg border border-neutral-200 self-start sm:self-auto">
            Version 2.4 • Updated 2025
          </div>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-6 sm:pt-8 pb-4 sm:pb-6">
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
            activeTab === 'privacy'
              ? 'bg-neutral-950 text-white shadow-md'
              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
          }`}
        >
          <Shield className="w-4 h-4 shrink-0" />
          <span>Privacy Policy & Data Rights</span>
        </button>

        <button
          onClick={() => setActiveTab('terms')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
            activeTab === 'terms'
              ? 'bg-neutral-950 text-white shadow-md'
              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
          }`}
        >
          <Scale className="w-4 h-4 shrink-0" />
          <span>Terms of Service & Licensing</span>
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-neutral-300 rounded-2xl p-5 sm:p-8 lg:p-10 shadow-xs text-neutral-800 leading-relaxed">
        
        {/* ========================================================================= */}
        {/* TAB 1: PRIVACY POLICY & USER DATA PROTECTION */}
        {/* ========================================================================= */}
        {activeTab === 'privacy' && (
          <div className="space-y-10">
            
            {/* Quick Summary Highlights Box */}
            <div className="p-5 sm:p-6 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-bold text-neutral-950 text-lg sm:text-xl">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>Privacy Summary at a Glance</span>
              </div>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                At KODEX, we practice strict <strong>data minimization</strong>. We only collect the minimal information needed to authenticate your account, fulfill your digital product access, and generate receipts.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white p-3 rounded-lg border border-neutral-200 text-xs space-y-1">
                  <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Zero Data Selling</span>
                  </div>
                  <p className="text-neutral-600">Your details are never sold, rented, or shared with advertising brokers.</p>
                </div>

                <div className="bg-white p-3 rounded-lg border border-neutral-200 text-xs space-y-1">
                  <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>No Financial Data Stored</span>
                  </div>
                  <p className="text-neutral-600">Card numbers, UPI PINs, and CVVs never pass through or touch our servers.</p>
                </div>

                <div className="bg-white p-3 rounded-lg border border-neutral-200 text-xs space-y-1">
                  <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Full User Control</span>
                  </div>
                  <p className="text-neutral-600">Export or delete your session history and account details at any time.</p>
                </div>
              </div>
            </div>

            {/* Section 1: Information We Collect */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                1. Information We Collect
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                We collect only necessary information across the following categories when you interact with our digital store:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1.5">
                  <span className="font-bold text-neutral-950 block text-sm sm:text-base">Identity & Authentication</span>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    Your name and email address provided during sign-in (via Google OAuth or direct email) to link your purchases to your account vault.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1.5">
                  <span className="font-bold text-neutral-950 block text-sm sm:text-base">Order & Transaction History</span>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    Purchased product SKUs, order reference IDs, transaction amounts (in INR), timestamps, and verified digital receipts.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1.5">
                  <span className="font-bold text-neutral-950 block text-sm sm:text-base">Customer Inquiries</span>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    Communications sent to our support desk regarding invoice requests, download recovery, or licensing guidance.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1.5">
                  <span className="font-bold text-neutral-950 block text-sm sm:text-base">Local Session Preferences</span>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    Local browser storage used solely to persist items in your shopping cart, maintain active sessions, and remember filter selections.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: How We Use Your Data */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                2. How We Use Your Information
              </h2>
              <ul className="space-y-2.5 text-neutral-700 text-sm sm:text-base list-disc list-inside">
                <li><strong className="text-neutral-950">Immediate Delivery:</strong> Unlocking access to live master resource documents, downloadable archives, and your personal digital vault.</li>
                <li><strong className="text-neutral-950">Receipt & Invoice Generation:</strong> Generating automated purchase receipts with tax breakdowns and licensing confirmation.</li>
                <li><strong className="text-neutral-950">License Verification:</strong> Confirming legitimate commercial usage rights for client projects or commercial applications.</li>
                <li><strong className="text-neutral-950">Customer Support:</strong> Responding to technical questions, link access updates, or account queries.</li>
              </ul>
            </section>

            {/* Section 3: Absolute Non-Monetization Policy */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                3. Zero Third-Party Monetization Policy
              </h2>
              <div className="p-5 bg-neutral-950 text-white rounded-xl space-y-2">
                <p className="text-sm sm:text-base font-semibold leading-relaxed">
                  We guarantee that your personal information, purchase records, and email addresses are never sold, rented, leased, or traded to third-party data brokers, advertising platforms, or marketers.
                </p>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Data processing is strictly limited to enterprise-grade, encrypted infrastructure required to operate the store.
                </p>
              </div>
            </section>

            {/* Section 4: Customer Rights & Data Deletion */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                4. Your Statutory Data Protection Rights
              </h2>
              <p className="text-sm sm:text-base text-neutral-700">
                Under the Indian Digital Personal Data Protection Act (DPDP) 2023, EU GDPR, and California Consumer Privacy Act (CCPA), you retain full rights over your data:
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-950 block text-sm sm:text-base">Right to Access & Export</strong>
                    <span className="text-xs sm:text-sm text-neutral-600">
                      You can view, access, and download all your active orders, tax invoices, and unlocked resources anytime from your Account page.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-950 block text-sm sm:text-base">Right to Rectification</strong>
                    <span className="text-xs sm:text-sm text-neutral-600">
                      You can modify your display name or billing details in your Account Settings whenever needed.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div className="w-full">
                    <strong className="text-neutral-950 block text-sm sm:text-base">
                      Right to Erasure & Complete Database Data Deletion (DPDP Act 2023 Sec. 12 & GDPR Art. 17)
                    </strong>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-1 mb-3 leading-relaxed">
                      You possess the absolute statutory right to demand the permanent deletion of your personal data from our cloud infrastructure. When you trigger permanent data removal:
                    </p>

                    <ul className="text-xs sm:text-sm text-neutral-700 space-y-1.5 mb-4 list-disc pl-4">
                      <li>Your user document and profile record in the Google Cloud Firestore database (<code className="font-mono text-neutral-900 bg-neutral-200 px-1 py-0.5 rounded">/users/{user?.id || '{userId}'}</code>) is permanently deleted.</li>
                      <li>Your authentication account credentials and linked Google OAuth tokens are deleted.</li>
                      <li>All browser-cached telemetry, cart history, download sessions, and local storage tokens are wiped.</li>
                      <li>Anonymized financial transaction receipts are preserved strictly to comply with mandatory statutory tax audits under Section 128 of the Companies Act, 2013 and GST regulations.</li>
                    </ul>

                    {/* Interactive Erasure Controls */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {isAuthenticated && user ? (
                        <button
                          type="button"
                          onClick={() => setShowConfirmModal(true)}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <UserX className="w-4 h-4" />
                          <span>Delete My Account & Erase All Database Data</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClearSession}
                          className="px-4 py-2 border-2 border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 font-bold text-xs sm:text-sm rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="w-4 h-4 text-neutral-700" />
                          <span>Purge Local Browser Session & Telemetry</span>
                        </button>
                      )}

                      {isAuthenticated && user && (
                        <button
                          type="button"
                          onClick={handleClearSession}
                          className="px-3.5 py-2 border border-neutral-300 hover:border-neutral-600 bg-white text-neutral-700 font-medium text-xs sm:text-sm rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-neutral-500" />
                          <span>Clear Local Session Only</span>
                        </button>
                      )}
                    </div>

                    {dbDeletedConfirmed && (
                      <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 mt-3 flex items-center gap-2 animate-in fade-in">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Success: Your account profile and personal records have been permanently erased from the Firestore database, and your browser session has been wiped.</span>
                      </div>
                    )}

                    {erasureConfirmed && (
                      <p className="text-xs font-bold text-emerald-800 mt-2 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Local browser session cache and telemetry successfully purged.</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Payment Security */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                5. Payment Security & Encryption
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                UPI transactions, QR transfers, and card checkouts are executed directly between your banking application and authorized payment gateways via 256-bit SSL encrypted channels. KODEX operates on zero-knowledge financial principles: we never touch, see, or store your UPI PINs, CVVs, passwords, or bank account credentials.
              </p>
            </section>

            {/* Section 6: Contact & Grievance Officer */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                6. Grievance Officer & Contact
              </h2>
              <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2 text-xs sm:text-sm text-neutral-700">
                <p className="font-bold text-neutral-950 text-sm sm:text-base">Data Protection & Grievance Redressal</p>
                <p><strong>Platform:</strong> KODEX Digital Products & Engineering Assets</p>
                <p><strong>Support Email:</strong> support@kodex.store</p>
                <p><strong>Response SLA:</strong> All privacy inquiries and deletion requests are answered within 24 to 48 business hours.</p>
              </div>
            </section>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: TERMS OF SERVICE & LICENSING */}
        {/* ========================================================================= */}
        {activeTab === 'terms' && (
          <div className="space-y-10">
            
            {/* Header Summary Box */}
            <div className="p-5 sm:p-6 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-bold text-neutral-950 text-lg sm:text-xl">
                <Scale className="w-5 h-5 text-neutral-900" />
                <span>Terms of Sale & Licensing Agreement</span>
              </div>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                By purchasing, downloading, or accessing digital deliverables from KODEX (including system prompts, master resource databases, UI kits, templates, or code repositories), you agree to be bound by the licensing terms outlined below.
              </p>
            </div>

            {/* Clause 1: License Scope */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                1. Dual License Framework
              </h2>
              <p className="text-sm sm:text-base text-neutral-700">
                KODEX offers two tiers of licenses depending on your acquisition pathway:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Standard Commercial License */}
                <div className="p-5 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-950 text-base">Standard Commercial License</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-white px-2 py-0.5 rounded">
                      Paid Orders
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Granted automatically upon purchase. Includes a non-exclusive, perpetual, worldwide, single-seat commercial license to:
                  </p>
                  <ul className="space-y-1.5 text-xs text-neutral-700 list-disc list-inside pt-1">
                    <li>Use in unlimited commercial end products and client projects.</li>
                    <li>Integrate into commercial web apps, SaaS tools, and workflows.</li>
                    <li>Modify, adapt, and build upon assets without attribution.</li>
                    <li>Receive lifetime access and updates to the master resources document.</li>
                  </ul>
                </div>

                {/* Community Grant License */}
                <div className="p-5 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-950 text-base">Community Grant License</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                      Free Access
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Designed for students, learners, and independent builders who cannot afford purchase:
                  </p>
                  <ul className="space-y-1.5 text-xs text-neutral-700 list-disc list-inside pt-1">
                    <li>Full access to study, learn, and experiment with the master deliverables.</li>
                    <li>Non-commercial and personal learning use permitted.</li>
                    <li>Upgradable to a Commercial License when commercialization begins.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Clause 2: Strict Anti-Resale Protections */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                2. Express Restrictions & Non-Resale Clause
              </h2>
              <div className="p-5 bg-neutral-50 border-2 border-neutral-400 rounded-xl space-y-3">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-base">
                  <AlertCircle className="w-5 h-5 text-neutral-900" />
                  <span>Strictly Prohibited Activities</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                  To protect our intellectual property and engineering work, you agree that you will not:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-neutral-700 list-disc list-inside">
                  <li><strong>Standalone Resale:</strong> Resell, sub-license, distribute, or rent the raw digital prompt, Google Doc resource list, or template repository as a standalone product.</li>
                  <li><strong>Public File Sharing:</strong> Upload raw uncompiled source files, private Google Doc links, or master deliverables to public forums, file-sharing sites, or public repositories.</li>
                  <li><strong>Competing Marketplaces:</strong> Package the deliverables into a competing digital asset store, prompt pack marketplace, or template bundle for resale.</li>
                </ul>
              </div>
            </section>

            {/* Clause 3: Instant Fulfillment & Digital Goods Refund Policy */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                3. Instant Fulfillment & Digital Refund Policy
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                Because digital goods (prompts, live Google Docs databases, blueprints, and templates) are delivered and accessible immediately upon order completion, digital sales are generally non-refundable once unlocked.
              </p>
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1 text-xs sm:text-sm text-emerald-950">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>KODEX Quality & Replacement Guarantee</span>
                </div>
                <p className="leading-relaxed text-emerald-900">
                  If you encounter an inaccessible link, corrupted deliverable, or technical defect, our engineering team will provide link restoration or technical assistance within 24 hours. If an issue cannot be resolved, a full refund will be granted.
                </p>
              </div>
            </section>

            {/* Clause 4: Intellectual Property */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                4. Intellectual Property
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                All original system reasoning prompts, design database curation, architectural layouts, and source code remain the copyrighted intellectual property of KODEX. Your purchase grants usage rights in accordance with the single-seat license, not ownership transfer of the original intellectual property.
              </p>
            </section>

            {/* Clause 5: Limitation of Liability */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                5. Limitation of Liability
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                All digital assets, templates, and system prompts are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis. KODEX shall not be liable for any direct, indirect, incidental, or consequential damages resulting from the use or inability to use the purchased deliverables.
              </p>
            </section>

            {/* Clause 6: Enterprise Licensing & Inquiries */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                6. Multi-Seat Enterprise Licenses
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                If your organization requires a multi-seat commercial license for an entire engineering or design team, please contact our licensing desk at <strong>support@kodex.store</strong>.
              </p>
            </section>

          </div>
        )}

      </div>

      {/* Bottom Back Button */}
      <div className="pt-8 flex justify-center">
        <button
          onClick={onBackToCatalog}
          className="px-8 py-3.5 bg-neutral-950 hover:bg-black text-white font-bold text-base rounded-xl transition-all shadow-md active:scale-[0.98] flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Return to Store Catalog</span>
        </button>
      </div>

      {/* Permanent Account & Database Data Deletion Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border-2 border-red-600 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <UserX className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-serif text-xl font-bold text-neutral-950">
                Confirm Permanent Account & Data Deletion
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                This action is <strong>irreversible</strong>. We will permanently delete your user profile (<code className="font-mono text-neutral-900 bg-neutral-100 px-1 py-0.5 rounded">{user?.email}</code>) from the Google Cloud Firestore database, revoke your authentication tokens, and purge all local browser caches.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isDeletingDb}
                className="flex-1 py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePermanentAccountDeletion}
                disabled={isDeletingDb}
                className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                {isDeletingDb ? (
                  <span>Erasing from Database...</span>
                ) : (
                  <span>Yes, Delete Everything</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
