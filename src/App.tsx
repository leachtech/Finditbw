"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Mic,
  Image as ImageIcon,
  MapPin,
  Tag,
  Share2,
  QrCode,
  Menu,
  X,
  Plus,
  MessageCircle,
  Car,
  Home,
  Briefcase,
  Smartphone,
  ShoppingBag,
  Shirt,
  MoreHorizontal,
  Zap,
  Globe,
  Facebook,
} from "lucide-react";

// Utility function
const cn = (...classes: (string | undefined | null | boolean)[]) => {
  return classes.filter(Boolean).join(" ");
};

// PlaceholdersAndVanishInput Component
function PlaceholdersAndVanishInput({
  placeholders,
  onChange,
  onSubmit,
}: {
  placeholders: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const newDataRef = useRef<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [animating, setAnimating] = useState(false);

  const startAnimation = () => {
    intervalRef.current = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState !== "visible" && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    } else if (document.visibilityState === "visible") {
      startAnimation();
    }
  };

  useEffect(() => {
    startAnimation();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [placeholders]);

  const draw = useCallback(() => {
    if (!inputRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 800;
    ctx.clearRect(0, 0, 800, 800);
    const computedStyles = getComputedStyle(inputRef.current);
    const fontSize = parseFloat(computedStyles.getPropertyValue("font-size"));
    ctx.font = `${fontSize * 2}px ${computedStyles.fontFamily}`;
    ctx.fillStyle = "#FFF";
    ctx.fillText(value, 16, 40);

    const imageData = ctx.getImageData(0, 0, 800, 800);
    const pixelData = imageData.data;
    const newData: any[] = [];

    for (let t = 0; t < 800; t++) {
      let i = 4 * t * 800;
      for (let n = 0; n < 800; n++) {
        let e = i + 4 * n;
        if (pixelData[e] !== 0 && pixelData[e + 1] !== 0 && pixelData[e + 2] !== 0) {
          newData.push({
            x: n,
            y: t,
            color: [pixelData[e], pixelData[e + 1], pixelData[e + 2], pixelData[e + 3]],
          });
        }
      }
    }

    newDataRef.current = newData.map(({ x, y, color }) => ({
      x,
      y,
      r: 1,
      color: `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${color[3]})`,
    }));
  }, [value]);

  useEffect(() => {
    draw();
  }, [value, draw]);

  const animate = (start: number) => {
    const animateFrame = (pos: number = 0) => {
      requestAnimationFrame(() => {
        const newArr = [];
        for (let i = 0; i < newDataRef.current.length; i++) {
          const current = newDataRef.current[i];
          if (current.x < pos) {
            newArr.push(current);
          } else {
            if (current.r <= 0) {
              current.r = 0;
              continue;
            }
            current.x += Math.random() > 0.5 ? 1 : -1;
            current.y += Math.random() > 0.5 ? 1 : -1;
            current.r -= 0.05 * Math.random();
            newArr.push(current);
          }
        }
        newDataRef.current = newArr;
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx) {
          ctx.clearRect(pos, 0, 800, 800);
          newDataRef.current.forEach((t) => {
            const { x: n, y: i, r: s, color: color } = t;
            if (n > pos) {
              ctx.beginPath();
              ctx.rect(n, i, s, s);
              ctx.fillStyle = color;
              ctx.strokeStyle = color;
              ctx.stroke();
            }
          });
        }
        if (newDataRef.current.length > 0) {
          animateFrame(pos - 8);
        } else {
          setValue("");
          setAnimating(false);
        }
      });
    };
    animateFrame(start);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !animating) {
      vanishAndSubmit();
    }
  };

  const vanishAndSubmit = () => {
    setAnimating(true);
    draw();
    const value = inputRef.current?.value || "";
    if (value && inputRef.current) {
      const maxX = newDataRef.current.reduce(
        (prev, current) => (current.x > prev ? current.x : prev),
        0
      );
      animate(maxX);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    vanishAndSubmit();
    onSubmit && onSubmit(e);
  };

  return (
    <form
      className={cn(
        "w-full relative max-w-4xl mx-auto bg-white h-14 rounded-full overflow-hidden shadow-lg transition duration-200",
        value && "bg-gray-50"
      )}
      onSubmit={handleSubmit}
    >
      <canvas
        className={cn(
          "absolute pointer-events-none text-base transform scale-50 top-[20%] left-2 sm:left-8 origin-top-left filter invert pr-20",
          !animating ? "opacity-0" : "opacity-100"
        )}
        ref={canvasRef}
      />
      <input
        onChange={(e) => {
          if (!animating) {
            setValue(e.target.value);
            onChange && onChange(e);
          }
        }}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        value={value}
        type="text"
        id="search-input"
        className={cn(
          "w-full relative text-base z-50 border-none bg-transparent text-black h-full rounded-full focus:outline-none focus:ring-0 pl-6 sm:pl-12 pr-32",
          animating && "text-transparent"
        )}
        placeholder=""
        aria-label="Search for items"
        data-action="searchInput"
      />
      <button
        disabled={!value}
        type="submit"
        className="absolute right-2 top-1/2 z-50 -translate-y-1/2 h-10 w-10 rounded-full disabled:bg-gray-100 bg-primary transition duration-200 flex items-center justify-center"
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-white h-5 w-5"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <motion.path
            d="M5 12l14 0"
            initial={{ strokeDasharray: "50%", strokeDashoffset: "50%" }}
            animate={{ strokeDashoffset: value ? 0 : "50%" }}
            transition={{ duration: 0.3, ease: "linear" }}
          />
          <path d="M13 18l6 -6" />
          <path d="M13 6l6 6" />
        </motion.svg>
      </button>
      <div className="absolute inset-0 flex items-center rounded-full pointer-events-none">
        <AnimatePresence mode="wait">
          {!value && (
            <motion.p
              initial={{ y: 5, opacity: 0 }}
              key={`current-placeholder-${currentPlaceholder}`}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.3, ease: "linear" }}
              className="text-sm sm:text-base font-normal text-neutral-500 pl-6 sm:pl-12 text-left w-[calc(100%-8rem)] truncate"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

// Main FinditBW Homepage Component
export default function FinditBWHomepage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [nearbyResults] = useState<any[]>([]);
  const [savedSearches] = useState<string[]>([]);
  const [trendingAds] = useState<{title: string, category: string}[]>([]);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  const categories = [
    { name: "Cars", icon: Car, color: "bg-blue-500", id: "cars", href: "/category/cars" },
    { name: "Houses", icon: Home, color: "bg-green-500", id: "houses", href: "/category/houses" },
    { name: "Jobs", icon: Briefcase, color: "bg-purple-500", id: "jobs", href: "/category/jobs" },
    { name: "Electronics", icon: Smartphone, color: "bg-orange-500", id: "electronics", href: "/category/electronics" },
    { name: "Services", icon: ShoppingBag, color: "bg-pink-500", id: "services", href: "/category/services" },
    { name: "Clothing", icon: Shirt, color: "bg-indigo-500", id: "clothing", href: "/category/clothing" },
    { name: "More", icon: MoreHorizontal, color: "bg-gray-500", id: "more", href: "/category/more" },
  ];

  // Sample ads data for preview
  const sampleAds = [
    {
      id: "ad-1",
      title: "2019 Toyota Camry - Excellent Condition",
      price: "P85,000",
      location: "Gaborone",
      image: "/api/placeholder/300/200",
      discount: "10% OFF",
      category: "Cars",
      qrCode: "QR-CODE-1",
      url: "https://finditbw.com/ad/ad-1"
    },
    {
      id: "ad-2", 
      title: "3 Bedroom House in Phakalane",
      price: "P8,500/month",
      location: "Phakalane",
      image: "/api/placeholder/300/200",
      discount: null,
      category: "Houses",
      qrCode: "QR-CODE-2",
      url: "https://finditbw.com/ad/ad-2"
    },
    {
      id: "ad-3",
      title: "Marketing Manager Position",
      price: "P12,000/month",
      location: "Gaborone CBD",
      image: "/api/placeholder/300/200",
      discount: "URGENT",
      category: "Jobs",
      qrCode: "QR-CODE-3",
      url: "https://finditbw.com/ad/ad-3"
    }
  ];

  const placeholders = [
    "Search for cars in Gaborone...",
    "Find houses for rent...",
    "Looking for jobs?",
    "Electronics for sale...",
    "Services near you...",
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Search submitted:", searchInput, "Location:", userLocation);
    // Backend integration placeholder
    // lovable.action('search', { query: searchInput, location: userLocation });
  };

  const handleVoiceSearch = () => {
    setIsRecording(!isRecording);
    console.log("Voice search:", isRecording ? "stopped" : "started");
    // Backend integration placeholder
    // lovable.action('voiceSearch', { isRecording });
  };

  const handleImageSearch = () => {
    console.log("Image search clicked");
    // Backend integration placeholder
    // lovable.action('imageSearch');
  };

  const handleCategoryClick = (categoryId: string) => {
    console.log("Category clicked:", categoryId);
    // Backend integration placeholder
    // lovable.action('navigateToCategory', { categoryId });
  };

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationEnabled(true);
          console.log("Location enabled:", position.coords);
        },
        (error) => {
          console.error("Location error:", error);
        }
      );
    }
  };

  const handleWhatsAppShare = (adId: string) => {
    console.log("WhatsApp share:", adId);
    // Backend integration placeholder
    // lovable.action('shareToWhatsApp', { adId });
  };

  const handleFacebookShare = (adId: string) => {
    console.log("Facebook share:", adId);
    // Backend integration placeholder
    // lovable.action('shareToFacebook', { adId });
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    console.log("URL copied:", url);
    // Backend integration placeholder
    // lovable.action('copyUrl', { url });
  };

  const handlePostAd = () => {
    console.log("Post ad clicked");
    // Backend integration placeholder
    // lovable.action('postAd');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold text-primary">FinditBW</h1>
              <span className="text-xs text-gray-500">Botswana</span>
            </div>
          </div>

          {/* Country Switching Banner */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <span className="text-xs text-gray-600">Coming soon:</span>
            <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">FinditZA</button>
            <span className="text-xs text-gray-400">•</span>
            <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">FinditZW</button>
            <span className="text-xs text-gray-400">•</span>
            <button className="text-xs text-blue-600 hover:text-blue-800 transition-colors">FinditNA</button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#browse" className="text-sm font-medium hover:text-primary transition-colors">
              Browse
            </a>
            <a href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
              How it Works
            </a>
            <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">
              Pricing
            </a>
            <button 
              className="px-4 py-2 bg-primary text-white rounded-full text-sm font-medium hover:bg-primary/90 transition-colors"
              data-action="signIn"
            >
              Sign In
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-gray-200 bg-white"
            >
              <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
                <a href="#browse" className="text-sm font-medium hover:text-primary min-h-[44px] flex items-center">
                  Browse
                </a>
                <a href="#how-it-works" className="text-sm font-medium hover:text-primary min-h-[44px] flex items-center">
                  How it Works
                </a>
                <a href="#pricing" className="text-sm font-medium hover:text-primary min-h-[44px] flex items-center">
                  Pricing
                </a>
                <button 
                  className="px-4 py-2 bg-primary text-white rounded-full text-sm font-medium min-h-[44px]"
                  data-action="signIn"
                >
                  Sign In
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-8 md:py-16">
        {/* Location Awareness Banner */}
        {!locationEnabled && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Enable location to see nearby results
                  </p>
                  <p className="text-xs text-yellow-600">
                    Find deals within 2km of you
                  </p>
                </div>
              </div>
              <button
                onClick={handleLocationRequest}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors min-h-[44px]"
                data-action="enableLocation"
              >
                Enable
              </button>
            </div>
          </motion.div>
        )}

        {/* Value Proposition Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl text-white text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="w-5 h-5" />
            <h2 className="text-lg md:text-xl font-bold">
              Your Ad = More Exposure Than Facebook Alone!
            </h2>
          </div>
          <p className="text-sm md:text-base opacity-90">
            Get a dedicated mini website + cross-share to Facebook & WhatsApp with QR codes
          </p>
        </motion.div>

        {/* Main Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-4 text-gray-900">
            Find Anything in Botswana
          </h2>
          <p className="text-center text-gray-600 mb-8 text-lg">
            Search by text, voice, or image • Free ads • Exclusive discounts
          </p>

          {/* Search Bar */}
          <div className="relative mb-6" id="search-container">
            <PlaceholdersAndVanishInput
              placeholders={placeholders}
              onChange={handleSearchChange}
              onSubmit={handleSearchSubmit}
            />
            <div className="absolute right-14 top-1/2 -translate-y-1/2 flex items-center gap-2 z-50">
              <button
                onClick={handleVoiceSearch}
                className={cn(
                  "p-2 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center",
                  isRecording ? "bg-red-500 text-white" : "hover:bg-gray-100"
                )}
                aria-label={isRecording ? "Stop voice search" : "Start voice search"}
                data-action="voiceSearch"
                id="voice-search-btn"
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                onClick={handleImageSearch}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Search by image"
                data-action="imageSearch"
                id="image-search-btn"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Categories */}
          <div className="grid grid-cols-3 md:grid-cols-7 gap-4 max-w-5xl mx-auto" id="browse">
            {categories.map((category, index) => (
              <motion.button
                key={category.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                onClick={() => handleCategoryClick(category.id)}
                className="category-btn flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-white hover:shadow-lg transition-all group min-h-[100px] min-w-[80px]"
                aria-label={`Browse ${category.name}`}
                data-action="categoryClick"
                data-category-id={category.id}
                data-category-href={category.href}
                id={`category-${category.id}`}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-white",
                    category.color
                  )}
                >
                  <category.icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-gray-700 group-hover:text-primary">
                  {category.name}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Ads Preview Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <h3 className="text-2xl font-bold text-center mb-6 text-gray-900">
            Featured Ads
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {sampleAds.map((ad, index) => (
              <motion.div
                key={ad.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="ad-mini-page bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow"
                data-ad-id={ad.id}
                id={`ad-${ad.id}`}
              >
                {/* Ad Image with Discount Badge */}
                <div className="relative ad-gallery">
                  <img
                    src={ad.image}
                    alt={ad.title}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                    data-ad-image={ad.id}
                  />
                  {ad.discount && (
                    <div className={cn(
                      "discount-badge absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold text-white",
                      ad.discount === "URGENT" ? "bg-red-500" : "bg-green-500"
                    )}
                    data-discount-type={ad.discount === "URGENT" ? "urgent" : "sale"}
                    >
                      {ad.discount}
                    </div>
                  )}
                </div>
                
                {/* Ad Content */}
                <div className="p-4">
                  <h4 className="font-bold text-gray-900 mb-2 line-clamp-2">{ad.title}</h4>
                  <p className="text-lg font-bold text-primary mb-2">{ad.price}</p>
                  <p className="text-sm text-gray-600 mb-4 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {ad.location}
                  </p>
                  
                  {/* QR Code and URL */}
                  <div className="flex items-center justify-between mb-4 p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-600">QR: {ad.qrCode}</span>
                    </div>
                    <button
                      onClick={() => handleCopyUrl(ad.url)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                      data-action="copyUrl"
                      data-url={ad.url}
                    >
                      Copy URL
                    </button>
                  </div>
                  
                  {/* Social Sharing */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleWhatsAppShare(ad.id)}
                      className="whatsapp-share-btn flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                      data-action="whatsappShare"
                      data-ad-id={ad.id}
                      id={`whatsapp-${ad.id}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </button>
                    <button
                      onClick={() => handleFacebookShare(ad.id)}
                      className="facebook-share-btn flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                      data-action="facebookShare"
                      data-ad-id={ad.id}
                      id={`facebook-${ad.id}`}
                    >
                      <Facebook className="w-4 h-4" />
                      Facebook
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-3 gap-6 mb-12"
          id="how-it-works"
        >
          <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Tag className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Free Ads Forever</h3>
            <p className="text-gray-600 text-sm">
              Post unlimited ads at no cost. We're building the future of classifieds in Africa.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Location-Aware Discovery</h3>
            <p className="text-gray-600 text-sm">
              Find deals within 2km of you. Enable location for personalized nearby results.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Share2 className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Cross-Platform Sharing</h3>
            <p className="text-gray-600 text-sm">
              Share your ad to Facebook & WhatsApp with QR codes and short links automatically.
            </p>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-8 md:p-12 text-white text-center"
        >
          <h2 className="text-2xl md:text-4xl font-bold mb-4">
            Ready to Reach More Buyers?
          </h2>
          <p className="text-lg mb-6 opacity-90">
            Get your own mini website + social media exposure in minutes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={handlePostAd}
              className="px-8 py-3 bg-white text-primary rounded-full font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              data-action="postAd"
            >
              <Plus className="w-5 h-5" />
              Post an Ad
            </button>
            <button 
              className="px-8 py-3 border-2 border-white text-white rounded-full font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              data-action="howItWorks"
            >
              <QrCode className="w-5 h-5" />
              See How It Works
            </button>
          </div>
        </motion.div>

        {/* Pricing Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-12"
          id="pricing"
        >
          <h3 className="text-2xl font-bold text-center mb-8 text-gray-900">
            Simple, Transparent Pricing
          </h3>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
              <h4 className="text-xl font-bold mb-2">Free Forever</h4>
              <p className="text-3xl font-bold text-primary mb-4">P0</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Unlimited ads</li>
                <li>✓ Basic sharing</li>
                <li>✓ QR codes</li>
                <li>✓ Mobile app access</li>
              </ul>
            </div>
            <div className="p-6 bg-primary text-white rounded-2xl shadow-lg text-center relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
                  POPULAR
                </span>
              </div>
              <h4 className="text-xl font-bold mb-2">Premium</h4>
              <p className="text-3xl font-bold mb-4">P50/month</p>
              <ul className="text-sm space-y-2 opacity-90">
                <li>✓ Everything in Free</li>
                <li>✓ Priority placement</li>
                <li>✓ Advanced analytics</li>
                <li>✓ Premium support</li>
              </ul>
            </div>
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
              <h4 className="text-xl font-bold mb-2">Business</h4>
              <p className="text-3xl font-bold text-primary mb-4">P200/month</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ Everything in Premium</li>
                <li>✓ Bulk uploads</li>
                <li>✓ Custom branding</li>
                <li>✓ API access</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Country Expansion Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
            <Globe className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-600">
              Coming soon: FinditZA • FinditZW • FinditNA
            </span>
          </div>
        </motion.div>

        {/* Saved Searches Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12"
        >
          <h3 className="text-2xl font-bold text-center mb-6 text-gray-900">
            Your Saved Searches
          </h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {savedSearches.length > 0 ? (
              <div className="space-y-3">
                {savedSearches.map((search, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">{search}</span>
                    <button className="text-xs text-blue-600 hover:text-blue-800">
                      View Results
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No saved searches yet</p>
                <p className="text-sm text-gray-400">Save searches to get alerts for new results</p>
                <p className="text-xs text-gray-400 mt-2">
                  {nearbyResults.length > 0 ? `Found ${nearbyResults.length} nearby results` : 'Enable location to see nearby results'}
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Trending Ads Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-12"
        >
          <h3 className="text-2xl font-bold text-center mb-6 text-gray-900">
            Trending This Week
          </h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {trendingAds.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {trendingAds.map((ad, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900">{ad.title}</h4>
                    <p className="text-sm text-gray-600">{ad.category}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No trending ads yet</p>
                <p className="text-sm text-gray-400">Check back later for popular items</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Map Section Placeholder */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="mt-12"
        >
          <h3 className="text-2xl font-bold text-center mb-6 text-gray-900">
            Find Deals Near You
          </h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-700 mb-2">Interactive Map Coming Soon</h4>
            <p className="text-gray-500 mb-4">
              Browse ads on an interactive map to find the best deals in your area
            </p>
            <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
              <span className="text-gray-400">Map integration placeholder</span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Mobile Sticky Buttons */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex gap-3 z-40" id="mobile-sticky-nav">
        <button 
          onClick={handlePostAd}
          className="flex-1 py-3 bg-primary text-white rounded-full font-semibold flex items-center justify-center gap-2 min-h-[44px]"
          data-action="postAd"
          id="post-ad-btn"
        >
          <Plus className="w-5 h-5" />
          Post Ad
        </button>
        <button 
          className="flex-1 py-3 bg-gray-100 text-gray-900 rounded-full font-semibold flex items-center justify-center gap-2 min-h-[44px]"
          data-action="search"
          id="mobile-search-btn"
        >
          <Search className="w-5 h-5" />
          Search
        </button>
        <button 
          className="py-3 px-4 bg-green-500 text-white rounded-full flex items-center justify-center min-h-[44px] min-w-[44px]"
          data-action="whatsappSupport"
          id="whatsapp-support-btn"
        >
          <MessageCircle className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
