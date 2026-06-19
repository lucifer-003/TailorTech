import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MapPin, Star, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { Skeleton } from '../../components/common/Skeleton';

const emptyForm = {
  label: 'Home',
  recipient_name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'India',
  instructions: '',
  is_default: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => customerApi.addresses().then(setAddresses).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      if (editingId) {
        await customerApi.updateAddress(editingId, form);
        toast.success('Address updated');
      } else {
        await customerApi.createAddress(form);
        toast.success('Address added');
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Address save failed');
    }
  };

  const edit = (address) => {
    setEditingId(address.id);
    setForm({ ...emptyForm, ...address });
  };

  const remove = async (id) => {
    await customerApi.deleteAddress(id);
    toast.success('Address deleted');
    load();
  };

  const makeDefault = async (id) => {
    await customerApi.setDefaultAddress(id);
    toast.success('Default address updated');
    load();
  };

  return (
    <DashboardLayout>
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section>
          <h1 className="section-title mb-6">Pickup Addresses</h1>
          {loading ? <Skeleton className="h-72" /> : addresses.length ? (
            <div className="grid gap-4">
              {addresses.map((address) => (
                <div key={address.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className="text-primary" size={18} />
                        <h2 className="font-bold">{address.label}</h2>
                        {address.is_default && <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-accent">Default</span>}
                      </div>
                      <p className="mt-3 text-sm text-text-secondary">{address.recipient_name} · {address.phone}</p>
                      <p className="mt-1 text-text-primary">{address.line1}{address.line2 ? `, ${address.line2}` : ''}</p>
                      <p className="text-text-secondary">{address.city}, {address.state} {address.postal_code}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-lg border border-border px-3 py-2 font-semibold" onClick={() => edit(address)}>Edit</button>
                      <button className="rounded-lg border border-border p-2 text-error" onClick={() => remove(address.id)} aria-label="Delete address"><Trash2 size={18} /></button>
                    </div>
                  </div>
                  {!address.is_default && (
                    <button className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary" onClick={() => makeDefault(address.id)}>
                      <Star size={16} /> Set as default
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-text-secondary">No saved addresses yet.</div>
          )}
        </section>

        <form onSubmit={submit} className="card grid h-fit gap-4 sm:grid-cols-2">
          <h2 className="section-title sm:col-span-2">{editingId ? 'Edit address' : 'Add address'}</h2>
          {['label', 'recipient_name', 'phone', 'line1', 'line2', 'city', 'state', 'postal_code', 'country'].map((field) => (
            <label key={field} className={field === 'line1' || field === 'line2' ? 'sm:col-span-2' : ''}>
              <span className="label">{field.replace('_', ' ')}</span>
              <input name={field} value={form[field] || ''} onChange={update} className="input-field" required={!['line2'].includes(field)} />
            </label>
          ))}
          <label className="sm:col-span-2">
            <span className="label">Pickup instructions</span>
            <textarea name="instructions" value={form.instructions || ''} onChange={update} className="input-field min-h-20" />
          </label>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" name="is_default" checked={!!form.is_default} onChange={update} />
            Default address
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn-primary">{editingId ? 'Update Address' : 'Add Address'}</button>
            {editingId && <button type="button" className="rounded-lg border border-border px-4 py-2 font-semibold" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
