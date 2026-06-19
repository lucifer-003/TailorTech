import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { Skeleton } from '../../components/common/Skeleton';

const timeline = ['received', 'accepted', 'in-progress', 'ready', 'delivered', 'completed'];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerApi.order(id).then(setOrder).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <DashboardLayout><Skeleton className="h-96" /></DashboardLayout>;
  }

  if (!order) {
    return <DashboardLayout><div className="card">Order not found.</div></DashboardLayout>;
  }

  const activeIndex = timeline.indexOf(order.status);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">{order.order_number || order.id}</p>
        <h1 className="section-title mt-2">{order.title}</h1>
        <p className="mt-2 text-text-secondary">{order.description || 'No description provided'}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card">
          <h2 className="mb-5 text-xl font-bold">Tracking Timeline</h2>
          <div className="grid gap-4">
            {timeline.map((status, index) => (
              <div key={status} className="flex gap-3">
                <span className={`mt-1 h-4 w-4 rounded-full ${index <= activeIndex ? 'bg-accent' : 'bg-slate-300'}`} />
                <div>
                  <p className="font-bold capitalize">{status}</p>
                  <p className="text-sm text-text-secondary">{index <= activeIndex ? 'Completed or current step' : 'Pending'}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="card h-fit">
          <h2 className="mb-5 text-xl font-bold">Order Summary</h2>
          <dl className="grid gap-3 text-sm">
            <Row label="Status" value={order.status} />
            <Row label="Payment" value={order.payment_status} />
            <Row label="Service" value={order.service_type} />
            <Row label="Garment" value={order.garment_type} />
            <Row label="Price" value={`₹${order.final_price || order.base_price}`} />
            <Row label="Order date" value={order.order_date} />
            <Row label="Estimated delivery" value={order.estimated_delivery_date || 'Pending'} />
          </dl>
        </aside>
      </div>

      {order.order_reference_images?.length > 0 && (
        <section className="mt-6 card">
          <h2 className="mb-5 text-xl font-bold">Reference Images</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {order.order_reference_images.map((image) => (
              <img key={image.id} src={image.file_url} alt={image.file_name || 'Reference'} className="aspect-square rounded-lg object-cover" />
            ))}
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-3">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="font-semibold capitalize">{value}</dd>
    </div>
  );
}
