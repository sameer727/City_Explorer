import { useState } from 'react';
import { Mail, Phone, CheckCircle2 } from 'lucide-react';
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
      toast.success('Message sent. We will respond within 24 hours.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send message. Please check all fields.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto grid max-w-5xl items-start gap-12 px-4 py-14 text-left sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <h1 className="font-display text-4xl font-normal leading-tight text-ink sm:text-5xl dark:text-night-text">
            Get in touch
          </h1>
          <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink-muted dark:text-night-muted">
            Questions about destinations, hotel bookings, or custom trip ideas? Write to us and our team will get back to you.
          </p>

          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3.5 rounded-[16px] border border-sand bg-white p-4 dark:border-night-border dark:bg-night-surface">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-sage-light text-forest dark:bg-night-elevated dark:text-sage">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-muted dark:text-night-muted">Email</p>
                <p className="text-sm font-medium text-ink dark:text-night-text">support@cityexplorer.app</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-[16px] border border-sand bg-white p-4 dark:border-night-border dark:bg-night-surface">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-mustard-light text-mustard-deep dark:bg-night-elevated dark:text-mustard">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-muted dark:text-night-muted">Phone</p>
                <p className="text-sm font-medium text-ink tabular-nums dark:text-night-text">+1 (800) 555-EXPLORE</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[22px] border border-sand bg-white p-7 shadow-soft sm:p-8 dark:border-night-border dark:bg-night-surface"
        >
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-forest dark:text-sage" strokeWidth={1.6} />
              <h2 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                Message sent
              </h2>
              <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                Thank you for reaching out. We will reply within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="btn-secondary mt-6"
              >
                Send another message
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-normal text-ink dark:text-night-text">
                Send a message
              </h2>
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="editorial-input"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                  Email address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="editorial-input"
                />
              </div>
              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                  Phone number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={form.contactNumber}
                  onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="editorial-input"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How can we help plan your trip?"
                  className="editorial-input"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-[10px] border border-clay/30 bg-clay-light px-3 py-2 text-xs text-clay-deep">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </div>
          )}
        </form>
      </div>
    </PageTransition>
  );
}
