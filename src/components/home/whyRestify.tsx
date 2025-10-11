"use client";

import { Home, ShieldCheck, Percent, Headset } from "lucide-react";

export default function WhyRestify() {
  const features = [
    {
      title: "Feels Like Home",
      desc: "We’re committed to creating a comfortable, personalized experience so every stay feels just like home.",
      icon: <Home className="w-10 h-10 text-[#FF5841]" />,
    },
    {
      title: "Verified Tenants",
      desc: "Your safety and trust are our top priorities. Every tenant goes through a verification process before joining.",
      icon: <ShieldCheck className="w-10 h-10 text-[#FF5841]" />,
    },
    {
      title: "Special Discounts",
      desc: "Enjoy the best prices with seasonal promotions and exclusive offers to make your trips more affordable.",
      icon: <Percent className="w-10 h-10 text-[#FF5841]" />,
    },
    {
      title: "24/7 Support",
      desc: "Our team is always ready to assist you — anytime you need help with booking or during your stay.",
      icon: <Headset className="w-10 h-10 text-[#FF5841]" />,
    },
  ];

  return (
    <section className="py-12 px-6 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-10 text-herogreen">
        Why RESTIFY?
      </h2>
      <div className="grid grid-cols-2 gap-6">
        {features.map((f, i) => (
          <div
            key={i}
            className="flex flex-col items-center text-center bg-white shadow-md rounded-2xl p-6 hover:shadow-lg transition"
          >
            <div className="mb-4">{f.icon}</div>
            <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
            <p className="text-gray-600 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
