import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext_v2';
import { transformQuoteRequestForEmail, logQuoteRequestEvent } from '../services/quote/quoteService';
import { sendQuoteRequestEmail } from '../services/email/emailService';
import type { QuoteRequest } from '../services/quote/quoteService';

interface QuoteRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QuoteRequestModal: React.FC<QuoteRequestModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    guestName: user?.displayName || '',
    guestEmail: user?.email || '',
    serviceType: '',
    description: '',
    additionalDetails: '',
    budget: '',
    deadline: '',
    references: '',
  });

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Get customer info from form or logged in user
      const customerEmail = formData.guestEmail?.trim();
      const customerName = formData.guestName?.trim();
      const userId = user?.uid || 'guest-' + Date.now();

      // Validate required fields
      if (!customerEmail || !customerName) {
        throw new Error('Please enter your name and email address');
      }

      if (!formData.serviceType || !formData.description) {
        throw new Error('Please fill in all required fields');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customerEmail)) {
        throw new Error('Please enter a valid email address');
      }

      // Create quote request object
      const quoteRequest: Omit<QuoteRequest, 'createdAt'> = {
        userId: userId,
        customerName: customerName,
        customerEmail: customerEmail,
        serviceType: formData.serviceType.trim(),
        description: formData.description.trim(),
        additionalDetails: formData.additionalDetails.trim(),
        budget: formData.budget?.trim() || '',
        deadline: formData.deadline?.trim() || '',
        references: formData.references?.trim() || '',
      };

      // eslint-disable-next-line no-console
      console.log('[Quote Form] Submitting quote request:', {
        customerEmail: quoteRequest.customerEmail,
        customerName: quoteRequest.customerName,
        serviceType: quoteRequest.serviceType,
        userId: quoteRequest.userId,
      });

      // Transform for email
      const emailPayload = transformQuoteRequestForEmail(quoteRequest);

      // Send email with EmailJS (no file attachments due to CORS restrictions on Vercel)
      await sendQuoteRequestEmail(emailPayload);

      // Log event if user is authenticated
      if (user) {
        await logQuoteRequestEvent(quoteRequest);
      }

      // Show success
      setSuccess(true);

      // Reset form
      setFormData({
        guestName: user?.displayName || '',
        guestEmail: user?.email || '',
        serviceType: '',
        description: '',
        additionalDetails: '',
        budget: '',
        deadline: '',
        references: '',
      });

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quote request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 p-6 flex items-center justify-between">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Custom Quote Request
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <i className="fa-solid fa-times text-2xl"></i>
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="m-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
            <p className="text-green-700 dark:text-green-400 font-semibold">
              ✓ Quote request submitted successfully! We'll review your request and get back to you within 24 hours.
            </p>
          </div>
        )}

        {/* Form */}
        {!success && (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
                <i className="fa-solid fa-circle-exclamation text-red-500 mt-0.5 flex-shrink-0"></i>
                <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
              </div>
            )}

            {/* Your Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="guestName"
                  value={formData.guestName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Your Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="guestEmail"
                  value={formData.guestEmail}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                  required
                />
              </div>
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Service Type <span className="text-red-500">*</span>
              </label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition cursor-pointer"
              >
                <option value="">Select a service...</option>
                <option value="Furry Art Commissions">Furry Art Commissions</option>
                <option value="Comic Panel Creation">Comic Panel Creation</option>
                <option value="Custom Animations">Custom Animations</option>
                <option value="Digital Illustrations">Digital Illustrations</option>
                <option value="Custom Character Design">Custom Character Design</option>
                <option value="Consulting & Art Direction">Consulting & Art Direction</option>
                <option value="Twitch Affiliate Art Package">Twitch Affiliate Art Package</option>
                <option value="Other">Other (Specify in details)</option>
              </select>
            </div>

            {/* Project Description */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Project Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what you're looking for. Include details about the style, subject matter, mood, and any specific requirements..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            {/* Additional Details */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Additional Details
              </label>
              <textarea
                name="additionalDetails"
                value={formData.additionalDetails}
                onChange={handleChange}
                placeholder="Any extra information that would help us understand your vision better..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            {/* Budget & Deadline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Budget Range
                </label>
                <input
                  type="text"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="e.g., $200-500"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Target Deadline
                </label>
                <input
                  type="text"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  placeholder="e.g., Within 2 weeks"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>

            {/* References/Inspiration */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                References/Inspiration Links
              </label>
              <textarea
                name="references"
                value={formData.references}
                onChange={handleChange}
                placeholder="Paste any links to artwork or descriptions that inspire your vision..."
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 disabled:opacity-75 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:cursor-not-allowed active:scale-95 shadow-lg shadow-pink-500/20"
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    <span>Submitting...</span>
                  </>
                ) : (
                  'Submit Quote Request'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 dark:bg-slate-800 text-gray-900 dark:text-white font-bold py-3 px-4 rounded-xl transition-all hover:bg-gray-300 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default QuoteRequestModal;
