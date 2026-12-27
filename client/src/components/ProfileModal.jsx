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
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 font-['Nunito']">
      <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-3xl w-full max-w-md p-6 shadow-[6px_6px_0_#1B1D2A] space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[#EDE6DA] cursor-pointer"
        >
          <X className="w-5 h-5 text-[#1B1D2A]" />
        </button>

        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-[#1B1D2A]"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#E76F51] text-white font-['Fredoka'] text-xl font-bold flex items-center justify-center border-2 border-[#1B1D2A]">
              {initials}
            </div>
          )}
          <div>
            <h2 className="font-['Fredoka'] text-2xl font-bold text-[#1B1D2A]">Your Profile</h2>
            <p className="text-xs font-semibold text-[#1B1D2A]/60">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase text-[#1B1D2A]/70 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1B1D2A] bg-white text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-[#1B1D2A]/70 mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1B1D2A] bg-white text-sm font-semibold"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-[#1B1D2A]/70 mb-1">
              Profile Picture URL (optional)
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1B1D2A] bg-white text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-[#1B1D2A]/70 mb-1">
              Short Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              maxLength={200}
              placeholder="e.g., Final year CS student preparing for placements."
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1B1D2A] bg-white text-sm font-semibold"
            />
          </div>

          {error && (
            <div className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
              {error}
            </div>
          )}
          {saved && (
            <div className="text-xs font-bold text-[#0F766E] bg-[#E6F4F1] p-2.5 rounded-xl border border-[#9ED5CE]">
              Profile saved!
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-[#0F766E] text-white font-['Fredoka'] font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="pt-3 border-t border-[#1B1D2A]/10">
          <button
            onClick={() => {
              onClose();
              onEditGoals();
            }}
            className="w-full py-2.5 rounded-xl bg-[#FFF3D6] text-[#1B1D2A] font-bold text-sm border-2 border-[#E9C46A] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#D97706]" /> Edit Goals, Deadlines & Daily Time
          </button>
          <p className="text-[11px] text-center text-[#1B1D2A]/60 font-semibold mt-1.5">
            Your streak heatmap and past sessions stay safe when you update your roadmap.
          </p>
        </div>
      </div>
    </div>
  );
}