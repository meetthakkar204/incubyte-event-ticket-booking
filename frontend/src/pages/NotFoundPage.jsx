import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-widest text-[#00BCD4]">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#1C2B3A]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-[#1C2B3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a3f54]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
