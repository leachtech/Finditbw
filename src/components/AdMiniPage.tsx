import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, QrCode, MessageCircle, Facebook } from 'lucide-react';
import { Ad } from '../types';
import { createLovableAction, LOVABLE_ACTIONS } from '../utils/lovable';

interface AdMiniPageProps {
  ad: Ad;
  index: number;
  onWhatsAppShare: (adId: string) => void;
  onFacebookShare: (adId: string) => void;
  onCopyUrl: (url: string) => void;
}

export const AdMiniPage: React.FC<AdMiniPageProps> = ({
  ad,
  index,
  onWhatsAppShare,
  onFacebookShare,
  onCopyUrl
}) => {
  const handleViewAd = () => {
    createLovableAction(LOVABLE_ACTIONS.VIEW_AD, { adId: ad.id });
  };

  const handleContactSeller = () => {
    createLovableAction(LOVABLE_ACTIONS.CONTACT_SELLER, { adId: ad.id });
  };

  return (
    <motion.div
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
          onClick={handleViewAd}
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
          onClick={handleViewAd}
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
              onClick={handleContactSeller}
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
            onClick={() => onCopyUrl(ad.url)}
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
            onClick={() => onWhatsAppShare(ad.id)}
            className="whatsapp-share-btn flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2 min-h-[44px]"
            data-action="whatsappShare"
            data-ad-id={ad.id}
            id={`whatsapp-${ad.id}`}
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </button>
          <button
            onClick={() => onFacebookShare(ad.id)}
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
  );
};
