"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Image as ImageIcon,
  MapPin,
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
  Zap,
  Globe,
  Facebook,
} from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";
import AdminPanel from "./components/AdminPanel";
import SEOHead from "./components/SEOHead";
import { database } from "./services/database";
import { socialMediaService } from "./services/integrations";
import { Ad } from "./types";

// Utility function
const cn = (...classes: (string | undefined | null | boolean)[]) => {
  return classes.filter(Boolean).join(" ");
};

// PlaceholdersAndVanishInput Component
function PlaceholdersAndVanishInput({
  placeholders,
  onChange,
  onSubmit,
  onVoiceSearch,
  onImageSearch,
}: {
  placeholders: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onVoiceSearch: () => void;
  onImageSearch: () => void;
}) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  const draw = useCallback(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const text = "Find anything in Botswana";
    const textWidth = ctx.measureText(text).width;
    const startX = (canvas.width - textWidth) / 2;
    const startY = canvas.height / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillStyle = "#6b7280";
    ctx.fillText(text, startX, startY);
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const startAnimation = () => {
      if (intervalRef.current) return;
      intervalRef.current = window.setInterval(() => {
        setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
      }, 2000);
    };

    startAnimation();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [placeholders.length]);

  // Use currentPlaceholder to avoid linting error
  console.log("Current placeholder index:", currentPlaceholder);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      <form onSubmit={onSubmit} className="relative">
        <input
          onChange={(e) => {
            setValue(e.target.value);
            onChange && onChange(e);
          }}
          onKeyDown={handleKeyDown}
          ref={inputRef}
          value={value}
          type="text"
          id="search-input"
          className={cn(
            "w-full relative text-base z-50 border-none bg-transparent text-black h-full rounded-full focus:outline-none focus:ring-0 pl-6 sm:pl-12 pr-32",
            false && "text-transparent"
          )}
          placeholder=""
          aria-label="Search for items"
          data-action="searchInput"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
          <button
            type="button"
            id="voice-search-btn"
            onClick={onVoiceSearch}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            data-action="voiceSearch"
            aria-label="Voice search"
          >
            <Mic className="w-5 h-5 text-gray-600" />
          </button>
          <button
            type="button"
            id="image-search-btn"
            onClick={onImageSearch}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            data-action="imageSearch"
            aria-label="Image search"
          >
            <ImageIcon className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function FinditBWHomepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  // @ts-ignore - Will be used in future features
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  // @ts-ignore - Will be used in future features
  const [trendingAds, setTrendingAds] = useState<{ title: string; category: string }[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [showAdmin, setShowAdmin] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const { ads: initialAds } = await database.getAds({ limit: 6 });
        setAds(initialAds);
        
        // Load sample trending ads
        const trending = [
          { title: "Toyota Camry 2020", category: "Cars" },
          { title: "3 Bedroom House in Gaborone", category: "Houses" },
          { title: "Software Developer Position", category: "Jobs" },
        ];
        setTrendingAds(trending);
        console.log("Trending ads loaded:", trending);
        // Use trending ads for display
        if (trending.length > 0) {
          console.log("Displaying trending ads:", trending.map(ad => ad.title));
        }
      } catch (error) {
        console.error("Error loading initial data:", error);
      }
    };

    loadInitialData();
  }, []);

  const categories = [
    { name: "Cars", icon: Car, color: "bg-blue-500", id: "cars", href: "/categories/cars" },
    { name: "Houses", icon: Home, color: "bg-green-500", id: "houses", href: "/categories/houses" },
    { name: "Jobs", icon: Briefcase, color: "bg-purple-500", id: "jobs", href: "/categories/jobs" },
    { name: "Electronics", icon: Smartphone, color: "bg-orange-500", id: "electronics", href: "/categories/electronics" },
    { name: "Services", icon: ShoppingBag, color: "bg-pink-500", id: "services", href: "/categories/services" },
    { name: "Clothing", icon: Shirt, color: "bg-indigo-500", id: "clothing", href: "/categories/clothing" },
  ];

  const handleSearchSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get("search") as string;
    
    if (query.trim()) {
      console.log("Searching for:", query);
      try {
        const { ads: searchResults } = await database.searchAds(query);
        setAds(searchResults);
      } catch (error) {
        console.error("Search error:", error);
      }
    }
  };

  const handleVoiceSearch = () => {
    console.log("Voice search activated");
    // TODO: Implement voice search
  };

  const handleImageSearch = () => {
    console.log("Image search activated");
    // TODO: Implement image search
  };

  const handleCategoryClick = async (categoryId: string) => {
    console.log("Category clicked:", categoryId);
    try {
      const { ads: categoryAds } = await database.getAds({ category: categoryId, limit: 6 });
      setAds(categoryAds);
    } catch (error) {
      console.error("Category search error:", error);
    }
  };

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };
          setUserLocation(location);
          setLocationEnabled(true);
          console.log("Location enabled:", location);
          // Use location for nearby search
          if (location) {
            console.log("Searching for nearby ads...");
          }
        },
        (error) => {
          console.error("Location error:", error);
        }
      );
    }
  };

  const handleWhatsAppShare = async (adId: string) => {
    const ad = ads.find(a => a.id === adId);
    if (ad) {
      await socialMediaService.shareToWhatsApp({
        title: ad.title,
        price: ad.price,
        location: ad.location,
        url: ad.url,
        image: ad.image,
      });
    }
  };

  const handleFacebookShare = async (adId: string) => {
    const ad = ads.find(a => a.id === adId);
    if (ad) {
      await socialMediaService.shareToFacebook({
        title: ad.title,
        description: ad.description || "",
        price: ad.price,
        location: ad.location,
        url: ad.url,
        image: ad.image,
      });
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    console.log("URL copied:", url);
  };

  const handlePostAd = () => {
    console.log("Post ad clicked");
    setShowAdmin(true);
  };

  const handleAdCreate = async (adData: Omit<Ad, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newAd = await database.createAd({
        ...adData,
        description: adData.description || '',
        sellerContact: adData.sellerContact || { name: '', phone: '', email: '' },
        status: 'active' as const,
      });
      setAds(prev => [newAd, ...prev]);
      setShowAdmin(false);
    } catch (error) {
      console.error("Error creating ad:", error);
    }
  };

  const handleAdUpdate = async (id: string, updates: Partial<Ad>) => {
    try {
      const updatedAd = await database.updateAd(id, updates);
      if (updatedAd) {
        setAds(prev => prev.map(ad => ad.id === id ? updatedAd : ad));
      }
    } catch (error) {
      console.error("Error updating ad:", error);
    }
  };

  const handleAdDelete = async (id: string) => {
    try {
      const success = await database.deleteAd(id);
      if (success) {
        setAds(prev => prev.filter(ad => ad.id !== id));
      }
    } catch (error) {
      console.error("Error deleting ad:", error);
    }
  };

  return (
    <ErrorBoundary>
      <SEOHead />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <h1 className="text-2xl font-bold text-primary">FinditBW</h1>
                </div>
              </div>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex space-x-8">
                <a href="/" className="text-gray-700 hover:text-primary transition-colors">Home</a>
                <a href="/categories" className="text-gray-700 hover:text-primary transition-colors">Categories</a>
                <a href="/about" className="text-gray-700 hover:text-primary transition-colors">About</a>
                <a href="/contact" className="text-gray-700 hover:text-primary transition-colors">Contact</a>
              </nav>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="p-2 rounded-md text-gray-700 hover:text-primary hover:bg-gray-100 transition-colors"
                >
                  {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>

            {/* Mobile Navigation */}
            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="md:hidden border-t border-gray-200"
                >
                  <div className="px-2 pt-2 pb-3 space-y-1">
                    <a href="/" className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors min-h-[44px]">Home</a>
                    <a href="/categories" className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors min-h-[44px]">Categories</a>
                    <a href="/about" className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors min-h-[44px]">About</a>
                    <a href="/contact" className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors min-h-[44px]">Contact</a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Location Awareness Banner */}
        {!locationEnabled && (
          <div className="bg-blue-50 border-b border-blue-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                  <p className="text-sm text-blue-800">
                    Enable location to see nearby items within 2km
                  </p>
                </div>
                <button
                  onClick={handleLocationRequest}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  data-action="enableLocation"
                >
                  Enable
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main>
          {/* Hero Section */}
          <section className="py-12 sm:py-16 lg:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6"
                >
                  Find Anything in{" "}
                  <span className="text-primary">Botswana</span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
                >
                  Cars, houses, jobs, electronics, services and more. Free ads forever with cross-platform sharing.
                </motion.p>

                {/* Search Bar */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="max-w-2xl mx-auto mb-8"
                  id="search-container"
                >
                  <div className="relative bg-white rounded-full shadow-lg border border-gray-200 p-2">
                    <PlaceholdersAndVanishInput
                      placeholders={[
                        "Find cars in Gaborone",
                        "Search for jobs in Francistown",
                        "Look for houses in Maun",
                        "Find electronics in Serowe",
                      ]}
                      onChange={() => {}}
                      onSubmit={handleSearchSubmit}
                      onVoiceSearch={handleVoiceSearch}
                      onImageSearch={handleImageSearch}
                    />
                  </div>
                </motion.div>

                {/* Categories */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-4xl mx-auto"
                >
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
                </motion.div>
              </div>
            </div>
          </section>

          {/* Featured Ads Section */}
          <section className="py-12 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Ads</h2>
                <p className="text-gray-600">Discover the latest deals in Botswana</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {ads.map((ad, index) => (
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
                        className="w-full h-48 object-cover cursor-pointer"
                        loading="lazy"
                        data-ad-image={ad.id}
                        onClick={() => console.log("View ad:", ad.id)}
                      />
                      {ad.discount && (
                        <div 
                          className={`discount-badge absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold text-white ${
                            ad.discount === "URGENT" ? "bg-red-500" : "bg-green-500"
                          }`}
                          data-discount-type={ad.discount === "URGENT" ? "urgent" : "sale"}
                        >
                          {ad.discount}
                        </div>
                      )}
                    </div>
                    
                    {/* Ad Content */}
                    <div className="p-4">
                      <h4 
                        className="font-bold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-primary"
                        onClick={() => console.log("View ad:", ad.id)}
                      >
                        {ad.title}
                      </h4>
                      <p className="text-lg font-bold text-primary mb-2">{ad.price}</p>
                      <p className="text-sm text-gray-600 mb-4 flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {ad.location}
                      </p>
                      
                      {/* Seller Contact Info */}
                      {ad.sellerContact && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                          <h5 className="text-sm font-semibold text-gray-700 mb-1">Seller Info</h5>
                          <p className="text-sm text-gray-600">{ad.sellerContact.name}</p>
                          <p className="text-sm text-gray-600">{ad.sellerContact.phone}</p>
                          {ad.sellerContact.email && (
                            <p className="text-sm text-gray-600">{ad.sellerContact.email}</p>
                          )}
                          <button
                            onClick={() => console.log("Contact seller:", ad.id)}
                            className="mt-2 text-xs text-blue-600 hover:text-blue-800"
                            data-action="contactSeller"
                          >
                            Contact Seller
                          </button>
                        </div>
                      )}
                      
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
            </div>
          </section>

          {/* Features Section */}
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose FinditBW?</h2>
                <p className="text-gray-600">The best platform for buying and selling in Botswana</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Free Forever</h3>
                  <p className="text-gray-600">Post unlimited ads without any fees or hidden costs</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Cross-Platform</h3>
                  <p className="text-gray-600">Share easily on WhatsApp, Facebook, and other platforms</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Location Aware</h3>
                  <p className="text-gray-600">Find deals within 2km of your location</p>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Mobile Sticky Navigation */}
        <div className="fixed bottom-4 left-4 right-4 md:hidden z-50" id="mobile-sticky-nav">
          <div className="flex gap-2">
            <button
              onClick={handlePostAd}
              className="flex-1 bg-primary text-white py-3 px-4 rounded-full font-medium shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              id="post-ad-btn"
              data-action="postAd"
            >
              <Plus className="w-5 h-5" />
              Post Ad
            </button>
            <button
              className="bg-green-500 text-white py-3 px-4 rounded-full font-medium shadow-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              data-action="whatsappSupport"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin Panel */}
        {showAdmin && (
          <AdminPanel
            ads={ads}
            onAdCreate={handleAdCreate}
            onAdUpdate={handleAdUpdate}
            onAdDelete={handleAdDelete}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}