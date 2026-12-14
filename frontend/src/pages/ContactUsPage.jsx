import { useState } from 'react';
import PageTransition from '../components/PageTransition';
import { messageApi } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function ContactUsPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', contactNumber: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await messageApi.submit(form);
      setSubmitted(true);
      setForm({ name: '', email: '', contactNumber: '', message: '' });
      toast.success('Message sent! We will reply within 24 hours.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send message. Please check all fields and try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto grid max-w-4xl items-center gap-10 py-6 text-left lg:grid-cols-2">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-cartoon-pink">
            Get In Touch ✉️✨
          </span>
          <h1 className="font-display text-4xl font-black text-[#1E1B4B] dark:text-white mt-1">
            We'd Love To Hear From You! 💬
          </h1>
          <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
            Have questions about custom travel plans, hotel bookings, or feedback? Send us a message!
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-950 border-2 border-[#1E1B4B] shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-cartoon-pinkSoft text-cartoon-pink flex items-center justify-center text-lg border-2 border-[#1E1B4B]">
                📧
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 block uppercase">EMAIL US</span>
                <span className="text-xs font-black text-[#1E1B4B] dark:text-white">support@cityexplorer.app</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-950 border-2 border-[#1E1B4B] shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-cartoon-yellowSoft text-[#1E1B4B] flex items-center justify-center text-lg border-2 border-[#1E1B4B]">
                📞
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 block uppercase">CALL US</span>
                <span className="text-xs font-black text-[#1E1B4B] dark:text-white">+1 (800) 555-EXPLORE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Message Form Card */}
        <form
          onSubmit={handleSubmit}
          className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay"
        >
          {submitted ? (
            <div className="py-8 text-center font-display">
              <div className="w-16 h-16 rounded-full bg-cartoon-mint text-white flex items-center justify-center text-3xl mx-auto mb-4 border-2 border-[#1E1B4B] shadow-clayMint">
                ✉️
              </div>
              <h3 className="text-2xl font-black text-[#1E1B4B] dark:text-white">Message Sent!</h3>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-300 mt-2">
                Thank you for reaching out! We'll reply within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayYellow cartoon-btn"
              >
                Send Another Message 🚀
              </button>
            </div>
          ) : (
            <>
              <h3 className="font-display font-black text-2xl text-[#1E1B4B] dark:text-white mb-4">
                Send Us A Message 🚀
              </h3>
              <div className="space-y-3 text-xs font-bold">
                <div>
                  <label htmlFor="contact-name" className="block text-slate-600 dark:text-slate-300 mb-1">Your Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Alex Rivera"
                    className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={form.contactNumber}
                    onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-slate-600 dark:text-slate-300 mb-1">Message</label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can we help you plan your journey?"
                    className="w-full p-3 rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-white font-bold"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full py-3.5 rounded-full bg-cartoon-blue text-white font-display font-black text-sm border-2 border-[#1E1B4B] shadow-clayBlue cartoon-btn disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message 💌'}
              </button>
            </>
          )}
        </form>
      </div>
    </PageTransition>
  );
}
