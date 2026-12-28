import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="py-24 text-center px-4 min-h-[70vh] flex flex-col items-center justify-center">
    <h1 className="font-serif-luxury text-6xl font-bold text-[#c9a227] mb-2">404</h1>
    <p className="text-slate-600 mb-6">Page not found.</p>
    <Link
      to="/"
      className="bg-[#eab308] hover:bg-[#ca8a04] text-[#0b132b] font-bold px-6 py-2.5 rounded-full"
    >
      Back to Home
    </Link>
  </div>
);

export default NotFound;
