import { Mail, Phone, Linkedin, MessageSquare, Shield } from 'lucide-react';
import { siteConfig } from '../config';
import { Link } from 'react-router-dom';

export default function Footer() {
  // Format WhatsApp number safely
  const whatsappNumber = siteConfig.social.WhatsApp.replace(/[^\d+]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  return (
    <footer className="bg-gray-900 text-white py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* 👤 Brand Info */}
          <div>
            <h3
              className="text-2xl font-bold mb-4"
              style={{ color: siteConfig.primaryColor }}
            >
              {siteConfig.name}
            </h3>
            <p className="text-gray-400">{siteConfig.title}</p>
            <p className="text-gray-400 mt-2">{siteConfig.company}</p>
          </div>

          {/* 📞 Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Information</h4>
            <div className="space-y-3">
              <a
                href={`mailto:${siteConfig.social.email}`}
                className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
              >
                <Mail size={18} />
                <span>{siteConfig.social.email}</span>
              </a>
              <a
                href={`tel:${siteConfig.social.phone}`}
                className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
              >
                <Phone size={18} />
                <span>{siteConfig.social.phone}</span>
              </a>
            </div>
          </div>

          {/* 🌐 Social Media + Admin */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Connect With Me</h4>
            <div className="flex space-x-4 mb-6">
              {/* LinkedIn */}
              <a
                href={siteConfig.social.LinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-400 transition-colors"
              >
                <Linkedin size={24} />
              </a>

              {/* WhatsApp */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-green-400 transition-colors"
              >
                <MessageSquare size={24} />
              </a>

              {/* Email Shortcut */}
              <a
                href={`mailto:${siteConfig.social.email}`}
                className="text-gray-400 hover:text-yellow-400 transition-colors"
              >
                <Mail size={24} />
              </a>

              {/* Call Shortcut */}
              <a
                href={`tel:${siteConfig.social.phone}`}
                className="text-gray-400 hover:text-rose-400 transition-colors"
              >
                <Phone size={24} />
              </a>
            </div>

            {/* 🧭 Admin Link */}
     
          </div>
        </div>

        {/* 📜 Footer Bottom */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
               <Link
              to="/admin"
              className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
            >
              <Shield size={20} />
              
            </Link>
        </div>
      </div>
    </footer>
  );
}
