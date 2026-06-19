import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { customerApi } from '../../services/customerApi';
import { Skeleton } from '../../components/common/Skeleton';

const statuses = ['', 'received', 'accepted', 'in-progress', 'ready', 'delivered', 'completed', 'cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '' });

  useEffect(() => {
    customerApi.orders(filters)
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="section-title">Order History</h1>
          <p className="mt-2 text-text-secondary">Search and filter every customer order.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative">
            <Search className="absolute left-3 top-3 text-text-secondary" size={18} />
            <input className="input-field pl-10" placeholder="Search orders" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
          </label>
          <select className="input-field" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}>
            {statuses.map((status) => <option key={status} value={status}>{status || 'All statuses'}</option>)}
          </select>
        </div>
      </div>

      {loading ? <Skeleton className="h-80" /> : orders.length ? (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="card block hover:border-primary">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">{order.order_number || order.id.slice(0, 8)}</p>
                  <h2 className="mt-1 text-xl font-bold">{order.title}</h2>
                  <p className="mt-1 text-sm text-text-secondary">{order.garment_type} · {order.order_date}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-bold text-primary dark:bg-slate-800">{order.status}</span>
                  <p className="mt-2 font-bold">₹{order.final_price || order.base_price}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <h2 className="font-bold">No orders found</h2>
          <p className="mt-2 text-text-secondary">Try a different search or create a new booking.</p>
          <Link to="/booking" className="btn-primary mt-5">Book Now</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
