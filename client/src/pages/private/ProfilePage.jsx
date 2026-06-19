import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { fileToDataUrl } from '../../utils/files';
import { Skeleton } from '../../components/common/Skeleton';

const fields = ['name', 'phone', 'bio', 'address', 'city', 'state', 'postal_code', 'country'];

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    customerApi.profile()
      .then((data) => {
        setProfile(data);
        setForm(Object.fromEntries(fields.map((field) => [field, data[field] || ''])));
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Unable to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await customerApi.updateProfile(form);
      setProfile(updated);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Profile update failed');
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const updated = await customerApi.uploadAvatar(dataUrl);
      setProfile(updated);
      toast.success('Avatar updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Avatar upload failed');
    }
  };

  return (
    <DashboardLayout>
      <h1 className="section-title mb-6">Profile</h1>
      {loading ? <Skeleton className="h-96" /> : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="card h-fit text-center">
            <img
              src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || profile?.email || 'User')}&background=2563EB&color=fff`}
              alt="Profile avatar"
              className="mx-auto h-28 w-28 rounded-lg object-cover"
            />
            <h2 className="mt-4 text-xl font-bold">{profile?.name}</h2>
            <p className="text-sm text-text-secondary">{profile?.email}</p>
            <label className="btn-secondary mt-5 cursor-pointer">
              <Upload size={18} /> Upload Avatar
              <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
            </label>
          </aside>

          <form onSubmit={saveProfile} className="card grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field} className={field === 'bio' || field === 'address' ? 'sm:col-span-2' : ''}>
                <span className="label">{field.replace('_', ' ')}</span>
                {field === 'bio' || field === 'address' ? (
                  <textarea name={field} value={form[field] || ''} onChange={updateField} className="input-field min-h-24" />
                ) : (
                  <input name={field} value={form[field] || ''} onChange={updateField} className="input-field" />
                )}
              </label>
            ))}
            <div className="sm:col-span-2">
              <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Profile'}</button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
