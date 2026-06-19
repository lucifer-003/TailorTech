import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, CheckCircle2, ImagePlus, MapPin, Package, Ruler } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { fileToDataUrl } from '../../utils/files';

const steps = ['Garment', 'Pickup', 'Measurements', 'Review'];
const basePrices = { alteration: 499, stitching: 1499, repair: 349, custom: 2499, wedding: 5999 };

export default function BookingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [tailors, setTailors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    service_type: 'alteration',
    garment_type: 'Shirt',
    garment_color: '',
    garment_material: '',
    garment_size: '',
    description: '',
    special_requests: '',
    address_id: '',
    appointment_date: '',
    appointment_time: '',
    measurement_id: '',
    tailor_id: '',
    referenceImages: [],
  });

  useEffect(() => {
    Promise.all([customerApi.addresses(), customerApi.measurements(), customerApi.tailors()])
      .then(([addressData, measurementData, tailorData]) => {
        setAddresses(addressData);
        setMeasurements(measurementData);
        setTailors(tailorData);
        setForm((current) => ({
          ...current,
          address_id: addressData.find((item) => item.is_default)?.id || addressData[0]?.id || '',
          measurement_id: measurementData[0]?.id || '',
          tailor_id: tailorData[0]?.id || '',
        }));
      })
      .catch(() => toast.error('Unable to load booking data'));
  }, []);

  const selectedAddress = useMemo(() => addresses.find((item) => item.id === form.address_id), [addresses, form.address_id]);
  const selectedMeasurement = useMemo(() => measurements.find((item) => item.id === form.measurement_id), [measurements, form.measurement_id]);
  const price = basePrices[form.service_type] || 499;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const addImages = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, 5);
    const images = await Promise.all(files.map(async (file) => ({
      name: file.name,
      dataUrl: await fileToDataUrl(file),
    })));
    setForm((current) => ({ ...current, referenceImages: images }));
  };

  const submit = async () => {
    if (!selectedAddress) {
      toast.error('Add a pickup address before booking');
      return;
    }
    if (!form.appointment_date || !form.appointment_time) {
      toast.error('Choose pickup date and time');
      return;
    }

    setSubmitting(true);
    try {
      const location = `${selectedAddress.line1}${selectedAddress.line2 ? `, ${selectedAddress.line2}` : ''}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.postal_code}`;
      const order = await customerApi.createOrder({
        tailor_id: form.tailor_id || null,
        title: `${form.service_type} - ${form.garment_type}`,
        description: form.description,
        service_type: form.service_type,
        garment_type: form.garment_type,
        garment_color: form.garment_color,
        garment_material: form.garment_material,
        garment_size: form.garment_size,
        base_price: price,
        customer_notes: selectedMeasurement ? `Measurement profile: ${selectedMeasurement.garment_type} (${selectedMeasurement.fit_preference || 'Custom'})` : 'No saved measurement selected',
        special_requests: form.special_requests,
        items: [{ description: `${form.garment_type} ${form.service_type}`, quantity: 1, unit_price: price }],
        appointment: {
          appointment_date: form.appointment_date,
          appointment_time: form.appointment_time,
          location_address: location,
          notes: selectedAddress.instructions,
        },
        referenceImages: form.referenceImages,
      });
      toast.success('Order confirmed');
      navigate(`/orders/${order.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = step < steps.length - 1;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="section-title">Book a Tailoring Pickup</h1>
        <div className="mt-5 grid gap-2 sm:grid-cols-4">
          {steps.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(index)}
              className={`rounded-lg border px-3 py-2 text-sm font-bold ${index === step ? 'border-primary bg-blue-50 text-primary dark:bg-slate-800' : 'border-border text-text-secondary'}`}
            >
              {index + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <h2 className="section-title sm:col-span-2"><Package className="inline text-primary" size={24} /> Garment details</h2>
            <label>
              <span className="label">Service</span>
              <select name="service_type" value={form.service_type} onChange={update} className="input-field">
                {Object.keys(basePrices).map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Garment</span>
              <input name="garment_type" value={form.garment_type} onChange={update} className="input-field" />
            </label>
            {['garment_color', 'garment_material', 'garment_size'].map((field) => (
              <label key={field}>
                <span className="label">{field.replace('_', ' ')}</span>
                <input name={field} value={form[field]} onChange={update} className="input-field" />
              </label>
            ))}
            <label className="sm:col-span-2">
              <span className="label">Description</span>
              <textarea name="description" value={form.description} onChange={update} className="input-field min-h-24" />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Reference images</span>
              <div className="rounded-lg border border-dashed border-border p-5">
                <label className="btn-secondary cursor-pointer">
                  <ImagePlus size={18} /> Upload Images
                  <input type="file" accept="image/*" multiple className="hidden" onChange={addImages} />
                </label>
                <p className="mt-3 text-sm text-text-secondary">{form.referenceImages.length} image(s) selected</p>
              </div>
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <h2 className="section-title sm:col-span-2"><MapPin className="inline text-primary" size={24} /> Pickup schedule</h2>
            <label className="sm:col-span-2">
              <span className="label">Pickup address</span>
              <select name="address_id" value={form.address_id} onChange={update} className="input-field">
                <option value="">Select address</option>
                {addresses.map((address) => <option key={address.id} value={address.id}>{address.label} - {address.line1}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Pickup date</span>
              <input type="date" name="appointment_date" value={form.appointment_date} onChange={update} className="input-field" />
            </label>
            <label>
              <span className="label">Pickup time</span>
              <input type="time" name="appointment_time" value={form.appointment_time} onChange={update} className="input-field" />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Preferred tailor</span>
              <select name="tailor_id" value={form.tailor_id} onChange={update} className="input-field">
                <option value="">Auto assign</option>
                {tailors.map((tailor) => <option key={tailor.id} value={tailor.id}>{tailor.name}</option>)}
              </select>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4">
            <h2 className="section-title"><Ruler className="inline text-primary" size={24} /> Measurements</h2>
            <select name="measurement_id" value={form.measurement_id} onChange={update} className="input-field">
              <option value="">No saved measurement</option>
              {measurements.map((item) => <option key={item.id} value={item.id}>{item.garment_type} - {item.fit_preference}</option>)}
            </select>
            <textarea name="special_requests" value={form.special_requests} onChange={update} className="input-field min-h-28" placeholder="Special requests" />
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4">
            <h2 className="section-title"><CheckCircle2 className="inline text-accent" size={24} /> Review order</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <Summary label="Service" value={`${form.service_type} - ${form.garment_type}`} />
              <Summary label="Estimated price" value={`₹${price}`} />
              <Summary label="Pickup" value={selectedAddress ? `${selectedAddress.label}, ${form.appointment_date} ${form.appointment_time}` : 'No address selected'} />
              <Summary label="Measurements" value={selectedMeasurement ? `${selectedMeasurement.garment_type} ${selectedMeasurement.fit_preference}` : 'Not selected'} />
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between gap-3 border-t border-border pt-5">
          <button type="button" className="rounded-lg border border-border px-4 py-2 font-semibold" disabled={step === 0} onClick={() => setStep((current) => current - 1)}>
            Back
          </button>
          {canNext ? (
            <button type="button" className="btn-primary" onClick={() => setStep((current) => current + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className="btn-primary" disabled={submitting} onClick={submit}>
              <Calendar size={18} /> {submitting ? 'Confirming...' : 'Confirm Order'}
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function Summary({ label, value }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-1 font-bold">{value}</p>
    </div>
  );
}
