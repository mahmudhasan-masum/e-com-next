"use client";

import Link from "next/link";
import Container from "@/components/ui/container";
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import { Store, Phone, Mail, MapPin, ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

type StoreSettingsType = {
  store_name: string;
  store_logo: string | null;
  store_email: string | null;
  store_phone: string | null;
  store_address: string | null;
};

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "My Cart", href: "/cart" },
  { label: "Login", href: "/login" },
];

const socials = [
  { icon: FaFacebookF, href: "#", label: "Facebook" },
  { icon: FaInstagram, href: "#", label: "Instagram" },
  { icon: FaWhatsapp, href: "#", label: "WhatsApp" },
  { icon: FaYoutube, href: "#", label: "YouTube" },
];

const payments = ["bKash", "Nagad", "Rocket", "COD"];

export default function Footer() {
  const [storeSettings, setStoreSettings] = useState<StoreSettingsType>({
    store_name: "Masum Shop",
    store_logo: null,
    store_email: null,
    store_phone: null,
    store_address: null,
  });

  // Load Store Settings
  useEffect(() => {
    async function getStoreSettings() {
      try {
        const response = await fetch("/api/store-settings");
        const result = await response.json();

        if (response.ok && result.success && result.settings) {
          setStoreSettings({
            store_name: result.settings.store_name || "Masum Shop",
            store_logo: result.settings.store_logo || null,
            store_email: result.settings.store_email || null,
            store_phone: result.settings.store_phone || null,
            store_address: result.settings.store_address || null,
          });
        }
      } catch (error) {
        console.error("Failed to load footer settings:", error);
      }
    }

    getStoreSettings();
  }, []);

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="mt-12 bg-[#1a1a1a] text-gray-300">

      {/* Top Gradient Line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#f85606] via-[#ff8a2b] to-[#f85606]" />

      {/* Main Row */}
      <Container className="flex flex-col items-center justify-between gap-5 py-5 lg:flex-row">

        {/* Brand + Socials */}
        <div className="flex items-center gap-4">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#f85606] to-[#ff9a3c] text-white shadow-md shadow-[#f85606]/30 transition group-hover:rotate-3 group-hover:scale-105">

              {storeSettings.store_logo ? (
                <img
                  src={storeSettings.store_logo}
                  alt={storeSettings.store_name}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <Store size={20} />
              )}

            </div>

            <span className="text-lg font-extrabold tracking-tight text-white">
              {storeSettings.store_name}
            </span>
          </Link>

          <div className="flex gap-1.5">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-gray-300 transition hover:-translate-y-0.5 hover:bg-[#f85606] hover:text-white"
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm">
          {quickLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-gray-400 transition hover:text-[#ff8a2b]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Dynamic Contact Information */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-gray-400">

          {storeSettings.store_address && (
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="shrink-0 text-[#f85606]" />
              {storeSettings.store_address}
            </span>
          )}

          {storeSettings.store_phone && (
            <a
              href={`tel:${storeSettings.store_phone}`}
              className="flex items-center gap-1.5 transition hover:text-[#ff8a2b]"
            >
              <Phone size={13} className="text-[#f85606]" />
              {storeSettings.store_phone}
            </a>
          )}

          {storeSettings.store_email && (
            <a
              href={`mailto:${storeSettings.store_email}`}
              className="flex items-center gap-1.5 transition hover:text-[#ff8a2b]"
            >
              <Mail size={13} className="text-[#f85606]" />
              {storeSettings.store_email}
            </a>
          )}

        </div>

        {/* Payment Methods */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {payments.map((payment) => (
            <span
              key={payment}
              className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-gray-200 transition hover:border-[#f85606] hover:text-[#ff8a2b]"
            >
              {payment}
            </span>
          ))}
        </div>
      </Container>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <Container className="flex items-center justify-between py-3 text-xs text-gray-500">

          <p>
            © {new Date().getFullYear()} {storeSettings.store_name}.
            All rights reserved.
          </p>

          <button
            onClick={scrollTop}
            aria-label="Back to top"
            className="group flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-semibold text-gray-300 transition hover:bg-[#f85606] hover:text-white"
          >
            উপরে যান

            <ArrowUp
              size={12}
              className="transition group-hover:-translate-y-0.5"
            />
          </button>

        </Container>
      </div>
    </footer>
  );
}