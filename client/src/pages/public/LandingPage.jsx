import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, Clock, PackageCheck, Ruler, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import heroImage from '../../assets/hero.png';

const fade = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5 },
};

const features = [
  { icon: Truck, title: 'Doorstep pickup', text: 'Schedule garment pickup around your day and keep every address saved.' },
  { icon: Ruler, title: 'Stored measurements', text: 'Create garment-specific measurement profiles and reuse them in every order.' },
  { icon: PackageCheck, title: 'Order visibility', text: 'Track tailoring status from received to ready with a clear timeline.' },
  { icon: ShieldCheck, title: 'Verified workflow', text: 'Authentication, customer data, and bookings stay behind the backend API.' },
];

const faqs = [
  ['Can I book without saved measurements?', 'Yes. You can add measurements during booking or choose an existing profile.'],
  ['How are reference images handled?', 'Images are uploaded to Supabase Storage and linked to the order for the tailoring team.'],
  ['Can I manage multiple pickup addresses?', 'Yes. Add, edit, delete, and mark one address as default.'],
  ['Do I pay during booking?', 'Payments are intentionally out of scope for this phase. Orders are saved with pending payment status.'],
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar publicNav />

      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:py-20">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="mb-4 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1 text-sm font-semibold text-primary">
              <Sparkles size={16} /> Premium tailoring at home
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-text-primary sm:text-5xl lg:text-6xl">
              TailorTech
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-text-secondary">
              Book precise alterations, custom stitching, and repairs with pickup scheduling,
              saved measurements, reference images, and order tracking in one polished customer platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={isAuthenticated ? '/booking' : '/signup'} className="btn-primary px-6 py-3">
                Book a Pickup
              </Link>
              <Link to={isAuthenticated ? '/orders' : '/login'} className="btn-secondary px-6 py-3">
                {isAuthenticated ? 'View Orders' : 'Login'}
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <img
              src={heroImage}
              alt="Tailor measuring a garment"
              className="aspect-[4/3] w-full rounded-lg object-cover shadow-xl"
            />
            <div className="absolute -bottom-5 left-4 right-4 grid grid-cols-3 gap-2 rounded-lg border border-border bg-surface p-3 shadow-lg">
              {['Pickup', 'Measure', 'Track'].map((item) => (
                <div key={item} className="text-center text-sm font-semibold text-text-primary">
                  <CheckCircle2 className="mx-auto mb-1 text-accent" size={18} />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <motion.div {...fade} className="mb-10 max-w-2xl">
          <h2 className="section-title">Built for repeat tailoring workflows</h2>
          <p className="muted mt-3">Fast booking, clear data, and fewer repeated phone calls.</p>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <motion.div key={title} {...fade} className="card">
              <Icon className="mb-4 text-primary" size={28} />
              <h3 className="font-bold text-text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3">
          {[
            ['1', 'Choose garment', 'Select service type, garment details, and reference notes.'],
            ['2', 'Schedule pickup', 'Pick an address, date, time, and measurement profile.'],
            ['3', 'Track progress', 'Review the order summary and follow the timeline.'],
          ].map(([step, title, text]) => (
            <motion.div key={step} {...fade} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary font-bold text-white">{step}</span>
              <div>
                <h3 className="font-bold text-text-primary">{title}</h3>
                <p className="mt-2 text-text-secondary">{text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div {...fade}>
            <h2 className="section-title">Why customers choose us</h2>
            <p className="muted mt-3">A professional customer portal for the details that make tailoring reliable.</p>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [Clock, 'Time slots that fit your day'],
              [CalendarCheck, 'Bookings saved with complete pickup context'],
              [Ruler, 'Measurement profiles by garment type'],
              [PackageCheck, 'Searchable order history'],
            ].map(([Icon, text]) => (
              <motion.div key={text} {...fade} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4">
                <Icon className="text-secondary" size={22} />
                <span className="font-semibold">{text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="section-title mb-8">Customer feedback</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {['The pickup flow made alterations easy between meetings.', 'I stopped re-sending the same measurements every time.', 'The order timeline is exactly what local tailoring needed.'].map((quote, index) => (
              <motion.figure key={quote} {...fade} className="card">
                <blockquote className="text-text-primary">"{quote}"</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-text-secondary">Customer {index + 1}</figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="section-title mb-8">FAQ</h2>
        <div className="grid gap-3">
          {faqs.map(([question, answer]) => (
            <details key={question} className="rounded-lg border border-border bg-surface p-5">
              <summary className="cursor-pointer font-bold text-text-primary">{question}</summary>
              <p className="mt-3 text-text-secondary">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 TailorTech. Production customer platform MVP.</p>
          <div className="flex gap-4">
            <Link to="/booking" className="hover:text-primary">Book</Link>
            <Link to="/orders" className="hover:text-primary">Orders</Link>
            <Link to="/profile" className="hover:text-primary">Profile</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
