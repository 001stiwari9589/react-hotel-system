import { useEffect } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";

const Contact = () => {
  useEffect(() => {
    document.title = "Contact | Smart Hotel Management System";
  }, []);

  return (
    <div className="py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[75vh]">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
          Reach Us
        </span>
        <h1 className="font-serif-luxury text-4xl font-bold text-[#0b132b] mt-1">
          Contact Smart Hotel
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-[#0b132b] text-white rounded-2xl p-8 space-y-6">
          <h2 className="font-serif-luxury text-2xl font-bold text-[#c9a227]">Hotel Details</h2>

          <div className="flex items-start gap-3 text-sm">
            <FaMapMarkerAlt className="text-[#c9a227] mt-1 shrink-0" size={18} />
            <div>
              <div className="font-semibold">Address</div>
              <div className="text-slate-300">Damoh Naka, Jabalpur, MP</div>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <FaPhoneAlt className="text-[#c9a227] mt-1 shrink-0" size={16} />
            <div>
              <div className="font-semibold">Phone</div>
              <a href="tel:9589018011" className="text-slate-300 hover:text-[#c9a227]">
                9589018011
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <FaEnvelope className="text-[#c9a227] mt-1 shrink-0" size={16} />
            <div>
              <div className="font-semibold">Email</div>
              <a
                href="mailto:001STiwari9589@gmail.com"
                className="text-slate-300 hover:text-[#c9a227] break-all"
              >
                001STiwari9589@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 min-h-[340px]">
          <iframe
            title="Smart Hotel Location - Damoh Naka, Jabalpur"
            src="https://www.google.com/maps?q=Damoh+Naka+Jabalpur&output=embed"
            className="w-full h-full min-h-[340px] border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
