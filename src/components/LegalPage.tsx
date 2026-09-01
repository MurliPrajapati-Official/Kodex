import React, { useState } from 'react';
import {
  ArrowLeft,
  Shield,
  FileText,
  Scale,
  CheckCircle2,
  Trash2,
  Lock,
  Mail,
  HelpCircle,
  Clock,
  Download,
  AlertCircle
} from 'lucide-react';
import { useAnalytics } from '../context/AnalyticsContext';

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
  const { clearTelemetryData } = useAnalytics();

  const handleClearSession = () => {
    clearTelemetryData();
    setErasureConfirmed(true);
    setTimeout(() => setErasureConfirmed(false), 3500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      
      {/* Top Breadcrumb & Heading */}
      <div className="pb-8 border-b border-neutral-300">
        <button
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-base font-semibold text-neutral-600 hover:text-neutral-950 mb-3 group transition-colors"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Store Catalog</span>
        </button>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-neutral-950 tracking-tight">
              Legal, Privacy & Licensing
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 mt-1">
              Statutory customer privacy disclosures, user data controls, and digital asset commercial licensing terms.
            </p>
          </div>
          <span className="text-xs font-semibold uppercase text-neutral-500 tracking-wider">
            Last Updated: January 2025
          </span>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-6 sm:pt-8 pb-4 sm:pb-6">
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-base transition-all ${
            activeTab === 'privacy'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
          }`}
        >
          <Shield className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span>Privacy Policy & Data Control</span>
        </button>

        <button
          onClick={() => setActiveTab('terms')}
          className={`flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-base transition-all ${
            activeTab === 'terms'
              ? 'bg-neutral-950 text-white shadow-xs'
              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-300'
          }`}
        >
          <Scale className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span>Terms of Service & Licensing</span>
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-neutral-300 rounded-2xl p-4 sm:p-8 lg:p-10 shadow-xs text-neutral-800 leading-relaxed">
        
        {/* ========================================================================= */}
        {/* TAB 1: PRIVACY POLICY & USER DATA CONTROL */}
        {/* ========================================================================= */}
        {activeTab === 'privacy' && (
          <div className="space-y-10">
            
            {/* Header Summary Box */}
            <div className="p-6 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-bold text-neutral-950 text-xl">
                <Shield className="w-6 h-6 text-neutral-900" />
                <span>Our Privacy Commitment to Customers</span>
              </div>
              <p className="text-base text-neutral-700 leading-relaxed">
                At KODEX, we believe in complete transparency and data minimization. We collect only the information necessary to authenticate your account, fulfill your digital orders, generate tax receipts, and ensure secure license delivery. We do not sell, rent, monetize, or broker your personal data under any circumstances.
              </p>
            </div>

            {/* Section 1: Data We Collect */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                1. Information We Collect
              </h2>
              <p className="text-base text-neutral-700">
                To provide you with digital software products, templates, and engineering prompts, we collect the following categories of information:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg space-y-1">
                  <span className="font-bold text-neutral-950 block text-base">Identity & Authentication Data</span>
                  <p className="text-sm text-neutral-600">
                    Your full name and verified email address provided via Google OAuth authentication when you sign in.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg space-y-1">
                  <span className="font-bold text-neutral-950 block text-base">Transaction & Order Records</span>
                  <p className="text-sm text-neutral-600">
                    Purchased product SKUs, order identifiers, transaction amounts (in INR), payment method used, timestamp, and generated commercial license keys.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg space-y-1">
                  <span className="font-bold text-neutral-950 block text-base">Customer Communication</span>
                  <p className="text-sm text-neutral-600">
                    Email correspondence regarding invoice requests, license transfers, technical questions, or refund inquiries.
                  </p>
                </div>
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg space-y-1">
                  <span className="font-bold text-neutral-950 block text-base">Technical Session Data</span>
                  <p className="text-sm text-neutral-600">
                    Local browser state required for shopping cart persistence, active login tokens, and product search filter states.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: How Data is Used */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                2. Purpose of Data Processing
              </h2>
              <ul className="space-y-3 list-disc list-inside text-neutral-700 text-base">
                <li><strong className="text-neutral-900">Order Fulfillment:</strong> Provisioning immediate browser downloads, full-text prompt copying, and private GitHub repository invitations.</li>
                <li><strong className="text-neutral-900">Invoice Generation:</strong> Generating automated sales receipts and tax invoices for accounting records.</li>
                <li><strong className="text-neutral-900">License Verification:</strong> Maintaining an immutable audit log linking your commercial license key to your authenticated identity.</li>
                <li><strong className="text-neutral-900">Customer Support:</strong> Assisting you with download recovery or technical integration queries.</li>
              </ul>
            </section>

            {/* Section 3: Zero Data Selling Guarantee */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                3. Zero Third-Party Monetization Policy
              </h2>
              <div className="p-5 bg-neutral-900 text-white rounded-xl space-y-2">
                <p className="text-base font-semibold leading-relaxed">
                  We guarantee that your personal information, purchase history, and contact details are never sold, rented, leased, or shared with advertising networks, data brokers, or marketing intermediaries.
                </p>
                <p className="text-sm text-neutral-300">
                  Data is only processed through verified transactional infrastructure partners (e.g. Google Cloud for hosting and PCI-DSS Level 1 payment processors).
                </p>
              </div>
            </section>

            {/* Section 4: Data Subject Rights & Control */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                4. User Data Controls & Statutory Rights
              </h2>
              <p className="text-base text-neutral-700">
                In compliance with global data privacy frameworks (including the Digital Personal Data Protection Act of India 2023, GDPR, and CCPA), you possess full control over your personal data:
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-950 block text-base">Right to Access and Portability</strong>
                    <span className="text-sm text-neutral-600">
                      You can view and export all your purchased products, licenses, and receipts anytime from your Account page.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-950 block text-base">Right to Rectification</strong>
                    <span className="text-sm text-neutral-600">
                      You can update your customer name and invoice delivery email directly in your Account Settings.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-950 block text-base">Right to Erasure (Clear Local Session & Cache)</strong>
                    <span className="text-sm text-neutral-600 block mb-2">
                      You can immediately wipe all locally stored analytics, temporary telemetry, and session state from your browser:
                    </span>
                    <button
                      onClick={handleClearSession}
                      className="px-4 py-2 border-2 border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 font-bold text-sm rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4 text-neutral-700" />
                      <span>Erase Local Session Cache</span>
                    </button>
                    {erasureConfirmed && (
                      <p className="text-xs font-bold text-emerald-800 mt-2">
                        ✓ Local session cache and telemetry successfully purged.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Payment Security & Gateways */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                5. Payment Security & Encryption
              </h2>
              <p className="text-base text-neutral-700">
                Payment transactions (UPI, Cards, NetBanking) are processed through secure, 256-bit SSL encrypted channels conforming to PCI-DSS Level 1 compliance. KODEX does not collect, log, or store your credit/debit card numbers, CVVs, or UPI PINs on any server.
              </p>
            </section>

            {/* Section 6: Grievance Officer */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                6. Grievance Redressal & Contact
              </h2>
              <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2 text-sm text-neutral-700">
                <p className="font-bold text-neutral-950 text-base">Data Protection & Grievance Officer</p>
                <p><strong>Entity:</strong> KODEX Digital Products & Engineering Systems</p>
                <p><strong>Email:</strong> support@kodex.store</p>
                <p><strong>Response Time:</strong> All data privacy and erasure inquiries are addressed within 48 business hours.</p>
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
            <div className="p-6 bg-neutral-50 border-2 border-neutral-300 rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-bold text-neutral-950 text-xl">
                <Scale className="w-6 h-6 text-neutral-900" />
                <span>Terms of Sale & Non-Resale Commercial License</span>
              </div>
              <p className="text-base text-neutral-700 leading-relaxed">
                By purchasing or downloading any digital product from KODEX (including system prompts, website templates, CI/CD skills, or source code repositories), you enter into a binding agreement and agree to be bound by the terms outlined below.
              </p>
            </div>

            {/* Clause 1: License Scope */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                1. Scope of Granted Commercial License
              </h2>
              <p className="text-base text-neutral-700">
                Upon successful payment, you are granted a non-exclusive, perpetual, worldwide, non-transferable, single-seat commercial license to:
              </p>
              <ul className="space-y-2 list-disc list-inside text-neutral-700 text-base">
                <li>Deploy prompts and system reasoning engines into your personal and professional workflows.</li>
                <li>Integrate template code, components, and architectures into client projects and commercial SaaS applications.</li>
                <li>Modify, adapt, and build upon source code for internal production use without attribution requirements.</li>
                <li>Use deliverables for an unlimited number of personal and commercial end products.</li>
              </ul>
            </section>

            {/* Clause 2: Strict Anti-Resale */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                2. Express Restrictions & Anti-Resale Clause
              </h2>
              <div className="p-5 bg-neutral-50 border-2 border-neutral-400 rounded-xl space-y-3">
                <div className="flex items-center gap-2 font-bold text-neutral-950 text-base">
                  <AlertCircle className="w-5 h-5 text-neutral-800" />
                  <span>Strictly Prohibited Uses</span>
                </div>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  You are strictly forbidden from:
                </p>
                <ul className="space-y-2 list-disc list-inside text-sm text-neutral-700">
                  <li><strong>Direct Resale:</strong> Reselling, sub-licensing, renting, or leasing the raw digital prompt, template, or repository as a standalone digital asset.</li>
                  <li><strong>Public Distribution:</strong> Publishing un-compiled raw prompts, source archives, or access tokens in public repositories (e.g. public GitHub, forums, or marketplaces).</li>
                  <li><strong>Competing Marketplaces:</strong> Bundling purchased assets into a competing digital template store or prompt marketplace.</li>
                </ul>
              </div>
            </section>

            {/* Clause 3: Instant Delivery & Digital Refund Policy */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                3. Instant Fulfillment & Digital Refund Policy
              </h2>
              <p className="text-base text-neutral-700">
                Because digital goods (raw prompt text, source code files, and download links) are irrevocably delivered immediately upon payment completion, all digital sales are final. If you encounter a corrupted archive, invalid download link, or technical defect, our support team will replace the asset or provide technical assistance within 24 hours.
              </p>
            </section>

            {/* Clause 4: Intellectual Property */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                4. Intellectual Property
              </h2>
              <p className="text-base text-neutral-700">
                All original system prompts, documentation templates, architectural blueprints, and source code remain the copyrighted property of KODEX. The license grants usage rights, not ownership transfer of the original intellectual property.
              </p>
            </section>

            {/* Clause 5: Limitation of Liability */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                5. Limitation of Liability
              </h2>
              <p className="text-base text-neutral-700">
                All digital assets and system prompts are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis. In no event shall KODEX or its creators be liable for any consequential, incidental, or indirect damages arising out of the use or inability to use the purchased digital deliverables.
              </p>
            </section>

            {/* Clause 6: Contact */}
            <section className="space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
                6. Licensing Inquiries & Custom Team Seats
              </h2>
              <p className="text-base text-neutral-700">
                For corporate multi-seat enterprise licenses or resale partnership authorizations, contact our licensing desk at <strong>licensing@kodex.store</strong>.
              </p>
            </section>

          </div>
        )}

      </div>

      {/* Bottom Back Button */}
      <div className="pt-8 flex justify-center">
        <button
          onClick={onBackToCatalog}
          className="px-8 py-3.5 bg-neutral-950 hover:bg-black text-white font-bold text-base rounded-xl transition-all shadow-md active:scale-[0.98] flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Return to Store Catalog</span>
        </button>
      </div>

    </div>
  );
};
