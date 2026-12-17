"use client";

import Link from "next/link";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { FaShoppingCart } from "react-icons/fa";
import { Store, ArrowRight, LogOut } from "lucide-react";
import { useCartStore } from "@/provider/cart-provider";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";

type StoreSettingsType = {
  store_name: string;
  store_logo: string | null;
};

export default function Header() {
  const carts = useCartStore((state) => state.carts);

  const cartCount = carts.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [storeSettings, setStoreSettings] = useState<StoreSettingsType>({
    store_name: "Masum Shop",
    store_logo: null,
  });

  // Load Store Settings
  useEffect(() => {
    async function getStoreSettings() {
      try {
        const response = await fetch("/api/store-settings");
        const result = await response.json();

        if (response.ok && result.success && result.settings) {
          setStoreSettings(result.settings);
        }
      } catch (error) {
        console.error("Failed to load store settings:", error);
      }
    }

    getStoreSettings();
  }, []);

  // Scroll Effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Logout
  const handleLogout = async () => {
    setLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message);
      }

      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
      setLoading(false);
    }
  };

  const navLink = `group relative py-1 font-semibold transition ${scrolled
      ? "text-gray-800 hover:text-[#f85606]"
      : "text-white/90 hover:text-white"
    }`;

  const navUnderline = `absolute -bottom-0.5 left-0 h-[2px] w-0 rounded-full transition-all duration-300 group-hover:w-full ${scrolled ? "bg-[#f85606]" : "bg-white"
    }`;

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b p-3 transition-all duration-500 ${scrolled
          ? "border-white/50 bg-white/60 shadow-lg shadow-[#f85606]/10 backdrop-blur-xl backdrop-saturate-150"
          : "border-[#f64d05] bg-gradient-to-r from-[#c24003] via-[#c63c06] to-[#df5511c8] shadow-md shadow-[#f85606]/30"
        }`}
    >
      <Container
        className={`flex items-center justify-between transition-all duration-500 ${scrolled ? "py-2" : "py-3"
          }`}
      >
        {/* Dynamic Logo & Store Name */}
        <Link href="/" className="group flex items-center gap-2">
          <div
            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl shadow-md transition group-hover:scale-105 ${scrolled
                ? "bg-gradient-to-br from-[#f85606] to-[#ff9a3c] text-white"
                : "bg-white text-[#f85606]"
              }`}
          >
            {storeSettings.store_logo ? (
              <img
                src={storeSettings.store_logo}
                alt={storeSettings.store_name}
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <Store size={25} />
            )}
          </div>

          <div>
            <h1
              className={`text-xl font-extrabold tracking-tight transition-colors sm:text-2xl ${scrolled ? "text-[#1f1f1f]" : "text-white"
                }`}
            >
              {storeSettings.store_name}
            </h1>

            <p
              className={`text-[10px] font-medium tracking-[2px] transition-colors ${scrolled ? "text-[#a17b48]" : "text-white/70"
                }`}
            >
              YOUR STYLE, YOUR CHOICE
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-9 md:flex">
          <Link href="/" className={navLink}>
            Home
            <span className={navUnderline} />
          </Link>

          <Link href="/products" className={navLink}>
            Products
            <span className={navUnderline} />
          </Link>

          <Link href="/cart" className={navLink}>
            My Cart
            <span className={navUnderline} />
          </Link>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Cart */}
          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition hover:scale-105 ${scrolled
                ? "border-[#f85606]/30 bg-white/60 text-gray-700 hover:bg-[#f85606] hover:text-white"
                : "border-white/30 bg-white/15 text-white hover:bg-white hover:text-[#f85606]"
              }`}
          >
            <FaShoppingCart size={19} />

            {cartCount > 0 && (
              <span
                className={`absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold ring-2 ${scrolled
                    ? "bg-[#f85606] text-white ring-white"
                    : "bg-white text-[#f85606] ring-[#e8480a]"
                  }`}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Authentication */}
          {!isPending &&
            (session?.user ? (
              <Button
                onClick={handleLogout}
                disabled={loading}
                className="h-11 rounded-xl bg-[#1f1f1f] px-5 font-semibold text-white shadow-sm transition hover:bg-red-600"
              >
                <LogOut size={17} className="mr-1" />
                {loading ? "Logging out..." : "Logout"}
              </Button>
            ) : (
              <Link href="/login">
                <Button
                  className={`h-11 rounded-xl px-5 font-semibold shadow-md transition ${scrolled
                      ? "bg-[#f85606] text-white hover:bg-[#d94804]"
                      : "bg-white text-[#f85606] hover:bg-[#fff1e5]"
                    }`}
                >
                  Login
                  <ArrowRight size={17} className="ml-1" />
                </Button>
              </Link>
            ))}
        </div>
      </Container>
    </header>
  );
}