import { useState } from 'react';
import { X, Save, Compass } from 'lucide-react';
import { updateProfile } from '../services/api';

const ROLES = [
  'College Student',
  'Working Professional',
  'Job Seeker',
  'Founder / Freelancer',
];

export default function ProfileModal({ user, onClose, onProfileUpdated, onEditGoals }) {
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'College Student');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const initials = (name || user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      const res = await updateProfile({ name, role, bio, avatarUrl });
      onProfileUpdated(res.user);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border-2 border-ink/10 border-b-[6px] border-b-saffron rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5 relative animate-pop-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-cream cursor-pointer text-ink-muted hover:text-ink"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-ink/15"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-saffron text-white font-display text-xl font-bold flex items-center justify-center border-b-4 border-saffron-dark">
              {initials}
            </div>
          )}
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Your Profile</h2>
            <p className="text-xs font-semibold text-ink-muted">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-ink-muted mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/15 bg-cream/40 text-sm font-semibold focus:outline-none focus:border-saffron"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-ink-muted mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/15 bg-cream/40 text-sm font-semibold focus:outline-none focus:border-saffron"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-ink-muted mb-1">
              Avatar URL (optional)
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/15 bg-cream/40 text-sm font-semibold focus:outline-none focus:border-saffron"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-ink-muted mb-1">
              Short Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              maxLength={200}
              placeholder="e.g., Final year CS student preparing for placements."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-ink/15 bg-cream/40 text-sm font-semibold focus:outline-none focus:border-saffron"
            />
          </div>

          {error && (
            <div className="text-xs font-bold text-coral bg-rose-50 p-2.5 rounded-xl border border-rose-200">
              {error}
            </div>
          )}
          {saved && (
            <div className="text-xs font-bold text-teal-dark bg-teal-soft p-2.5 rounded-xl border border-teal/25">
              Profile saved!
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-3d btn-teal w-full py-3 text-sm inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="pt-3 border-t border-ink/10 space-y-1.5">
          <button
            onClick={() => {
              onClose();
              onEditGoals();
            }}
            className="btn-3d btn-mango w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <Compass className="w-4 h-4" /> Edit Goals, Deadlines &amp; Daily Time
          </button>
          <p className="text-[11px] text-center text-ink-muted font-semibold">
            Your IST streak heatmap and completed chapters stay safe.
          </p>
        </div>
      </div>
    </div>
  );
}
