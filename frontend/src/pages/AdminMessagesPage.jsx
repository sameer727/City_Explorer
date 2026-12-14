import { useState, useEffect } from 'react';
import { Mail, Phone, Calendar, User, ShieldAlert, ArrowLeft } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { messageApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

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

    const fetchMessages = async () => {
      try {
        const { data } = await messageApi.list();
        setMessages(data || []);
      } catch {
        setError('Failed to fetch messages. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl py-4 text-left">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b-4 border-indigo-100 pb-5 dark:border-slate-800">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-display font-black text-cartoon-pink hover:underline mb-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Center
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1E1B4B] dark:text-white">
              Traveler Messages ✉️
            </h1>
            <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
              Inquiries submitted from the Contact Us form
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-[#1E1B4B] bg-cartoon-mintSoft px-4 py-2 font-display text-xs font-black text-emerald-800">
            <ShieldAlert className="h-4 w-4" />
            Admin Access
          </div>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cartoon-pink border-t-transparent" />
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border-2 border-[#1E1B4B] bg-rose-50 p-6 text-center text-xs font-bold text-rose-600">
            {error}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center rounded-[2.5rem] border-3 border-dashed border-[#1E1B4B]/40 bg-white dark:bg-slate-950">
            <Mail className="mb-3 h-10 w-10 text-cartoon-pink" />
            <h3 className="font-display text-lg font-black text-[#1E1B4B] dark:text-white">No messages yet</h3>
            <p className="mt-1 text-xs font-bold text-slate-500">When travelers contact you, their messages will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className="flex flex-col justify-between rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white p-6 shadow-clay dark:bg-slate-950"
              >
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cartoon-yellowSoft text-[#1E1B4B] border-2 border-[#1E1B4B]">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-base text-[#1E1B4B] dark:text-white">{msg.name}</h3>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {new Date(msg.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 space-y-1.5 text-xs font-bold">
                    <a href={`mailto:${msg.email}`} className="flex items-center gap-2 text-slate-600 hover:text-cartoon-pink dark:text-slate-300">
                      <Mail className="h-4 w-4 text-cartoon-blue shrink-0" />
                      {msg.email}
                    </a>
                    <a href={`tel:${msg.contactNumber}`} className="flex items-center gap-2 text-slate-600 hover:text-cartoon-pink dark:text-slate-300">
                      <Phone className="h-4 w-4 text-cartoon-pink shrink-0" />
                      {msg.contactNumber}
                    </a>
                  </div>

                  <div className="rounded-2xl border-2 border-[#1E1B4B] bg-slate-50 p-4 dark:bg-slate-900">
                    <p className="text-xs font-bold leading-relaxed text-slate-700 dark:text-slate-300">
                      "{msg.message}"
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
