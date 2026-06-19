import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Ruler, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { Skeleton } from '../../components/common/Skeleton';

const measurementFields = ['chest', 'waist', 'hip', 'shoulder', 'sleeve_length', 'inseam', 'torso_length', 'arm_hole'];
const emptyForm = {
  garment_type: 'Shirt',
  fit_preference: 'Regular',
  notes: '',
  chest: '',
  waist: '',
  hip: '',
  shoulder: '',
  sleeve_length: '',
  inseam: '',
  torso_length: '',
  arm_hole: '',
};

export default function MeasurementsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => customerApi.measurements().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const payload = () => Object.fromEntries(
    Object.entries(form).map(([key, value]) => [key, measurementFields.includes(key) ? (value === '' ? null : Number(value)) : value])
  );

  const submit = async (event) => {
    event.preventDefault();
    try {
      if (editingId) {
        await customerApi.updateMeasurement(editingId, payload());
        toast.success('Measurement updated');
      } else {
        await customerApi.createMeasurement(payload());
        toast.success('Measurement added');
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Measurement save failed');
    }
  };

  const edit = (item) => {
    setEditingId(item.id);
    setForm({ ...emptyForm, ...Object.fromEntries(Object.entries(item).map(([key, value]) => [key, value ?? ''])) });
  };

  const remove = async (id) => {
    await customerApi.deleteMeasurement(id);
    toast.success('Measurement deleted');
    load();
  };

  return (
    <DashboardLayout>
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section>
          <h1 className="section-title mb-6">Measurements</h1>
          {loading ? <Skeleton className="h-72" /> : items.length ? (
            <div className="grid gap-4">
              {items.map((item) => (
                <div key={item.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Ruler className="text-primary" size={18} />
                        <h2 className="font-bold">{item.garment_type}</h2>
                        <span className="text-sm text-text-secondary">{item.fit_preference}</span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                        {measurementFields.filter((field) => item[field]).map((field) => (
                          <span key={field} className="rounded-lg bg-blue-50 px-3 py-2 dark:bg-slate-800">{field.replace('_', ' ')}: {item[field]} cm</span>
                        ))}
                      </div>
                      {item.notes && <p className="mt-3 text-sm text-text-secondary">{item.notes}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-lg border border-border px-3 py-2 font-semibold" onClick={() => edit(item)}>Edit</button>
                      <button className="rounded-lg border border-border p-2 text-error" onClick={() => remove(item.id)} aria-label="Delete measurement"><Trash2 size={18} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-text-secondary">No measurements saved yet.</div>
          )}
        </section>

        <form onSubmit={submit} className="card grid h-fit gap-4 sm:grid-cols-2">
          <h2 className="section-title sm:col-span-2">{editingId ? 'Edit measurement' : 'Add measurement'}</h2>
          <label>
            <span className="label">Garment type</span>
            <input name="garment_type" value={form.garment_type} onChange={update} className="input-field" required />
          </label>
          <label>
            <span className="label">Fit preference</span>
            <select name="fit_preference" value={form.fit_preference} onChange={update} className="input-field">
              {['Slim', 'Regular', 'Relaxed', 'Custom'].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          {measurementFields.map((field) => (
            <label key={field}>
              <span className="label">{field.replace('_', ' ')} (cm)</span>
              <input type="number" step="0.1" min="1" name={field} value={form[field]} onChange={update} className="input-field" />
            </label>
          ))}
          <label className="sm:col-span-2">
            <span className="label">Notes</span>
            <textarea name="notes" value={form.notes} onChange={update} className="input-field min-h-20" />
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn-primary">{editingId ? 'Update Measurement' : 'Add Measurement'}</button>
            {editingId && <button type="button" className="rounded-lg border border-border px-4 py-2 font-semibold" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
