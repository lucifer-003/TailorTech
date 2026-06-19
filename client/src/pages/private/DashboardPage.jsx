import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, MapPin, Package, Ruler } from 'lucide-react';
import { customerApi } from '../../services/customerApi';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/common/DashboardLayout';
import { Skeleton } from '../../components/common/Skeleton';

const statCards = [
  ['totalOrders', 'Total orders', Package],
  ['activeOrders', 'Active orders', CalendarPlus],
  ['savedMeasurements', 'Measurements', Ruler],
  ['savedAddresses', 'Addresses', MapPin],
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerApi.dashboard()
      .then(setData)
      .catch(() => setData({ stats: {}, recentOrders: [] }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Customer dashboard</p>
          <h1 className="mt-2 text-3xl font-bold text-text-primary">Welcome, {user?.name || user?.email}</h1>
          <p className="mt-2 text-text-secondary">Manage bookings, measurements, addresses, and order progress.</p>
        </div>
        <Link to="/booking" className="btn-primary">
          <CalendarPlus size={18} /> New Booking
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />) : statCards.map(([key, label, Icon]) => (
          <div key={key} className="card">
            <Icon className="mb-5 text-primary" size={26} />
            <div className="text-3xl font-bold">{data?.stats?.[key] || 0}</div>
            <p className="mt-1 text-sm text-text-secondary">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8 card">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="section-title">Recent orders</h2>
          <Link to="/orders" className="font-semibold text-primary">View all</Link>
        </div>
        {loading ? (
          <div className="grid gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : data?.recentOrders?.length ? (
          <div className="divide-y divide-border">
            {data.recentOrders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="flex flex-col gap-1 py-4 hover:text-primary sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold">{order.title}</p>
                  <p className="text-sm text-text-secondary">{order.order_date} · {order.payment_status}</p>
                </div>
                <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-semibold text-primary dark:bg-slate-800">{order.status}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <Package className="mx-auto mb-3 text-text-secondary" size={34} />
            <h3 className="font-bold">No orders yet</h3>
            <p className="mt-2 text-text-secondary">Create your first booking to see order progress here.</p>
            <Link to="/booking" className="btn-primary mt-5">Start Booking</Link>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
