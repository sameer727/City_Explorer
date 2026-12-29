import { useState, useEffect } from 'react';
import { Mail, Phone, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { messageApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    messageApi
      .list()
      .then((res) => setMessages(res.data || []))
      .catch(() => setError('Failed to fetch messages.'))
      .finally(() => setLoading(false));
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1280px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink dark:text-night-muted">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to admin console
        </Link>
        <h1 className="mt-3 font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
          Traveler messages
        </h1>
        <p className="mt-1 text-sm text-ink-muted dark:text-night-muted">
          Inquiries sent through the Contact Us page.
        </p>

        {error && (
          <p className="mt-6 rounded-[14px] border border-clay/30 bg-clay-light px-4 py-3 text-sm text-clay-deep">
            {error}
          </p>
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-sm text-ink-muted dark:text-night-muted">Loading messages…</p>
          ) : messages.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-sand bg-white/60 p-10 text-center dark:border-night-border dark:bg-night-surface">
              <p className="text-sm text-ink-muted dark:text-night-muted">No messages yet.</p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {messages.map((msg) => (
                <article key={msg._id} className="editorial-card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-lg font-medium text-ink dark:text-night-text">
                        {msg.name}
                      </h2>
                      <span className="shrink-0 text-[11px] text-ink-subtle tabular-nums dark:text-night-muted">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-ink-muted dark:text-night-muted">
                      <a href={`mailto:${msg.email}`} className="flex items-center gap-1.5 hover:text-forest dark:hover:text-mustard">
                        <Mail className="h-3.5 w-3.5" />
                        {msg.email}
                      </a>
                      <a href={`tel:${msg.contactNumber}`} className="flex items-center gap-1.5 hover:text-forest dark:hover:text-mustard">
                        <Phone className="h-3.5 w-3.5" />
                        {msg.contactNumber}
                      </a>
                    </div>

                    <p className="mt-4 rounded-[12px] bg-canvas p-3.5 text-sm leading-relaxed text-ink dark:bg-night-elevated dark:text-night-text">
                      {msg.message}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
