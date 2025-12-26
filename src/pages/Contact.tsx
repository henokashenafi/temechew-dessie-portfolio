import { useState, useEffect } from 'react';
import { contactAPI } from '../lib/api';
import { siteConfig } from '../config';
import { Mail, Phone, Send } from 'lucide-react';
import Footer from '../components/Footer';
import AOS from 'aos';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  // ✅ Submit to Supabase
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // 🔥 Call Supabase backend
      await contactAPI.submit(formData);

      setSuccess(true);
      setFormData({ name: '', email: '', message: '' });
    } catch (err: any) {
      console.error('Contact form submission failed:', err);
      setError('Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12" data-aos="fade-up">
            <h1 className="text-5xl font-bold text-black mb-4">Get In Touch</h1>
            <p className="text-xl text-gray-700">
              Have a question or want to work together? Let's connect!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div data-aos="fade-right">
              <div className="bg-gray-50 p-8 rounded-xl shadow-lg h-full">
                <h2 className="text-3xl font-bold text-black mb-6">Contact Information</h2>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${siteConfig.primaryColor}20` }}
                    >
                      <Mail style={{ color: siteConfig.primaryColor }} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-black mb-1">Email</h3>
                      <a
                        href={`mailto:${siteConfig.social.email}`}
                        className="text-gray-700 hover:underline"
                      >
                        {siteConfig.social.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${siteConfig.primaryColor}20` }}
                    >
                      <Phone style={{ color: siteConfig.primaryColor }} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-black mb-1">Phone</h3>
                      <a
                        href={`tel:${siteConfig.social.phone}`}
                        className="text-gray-700 hover:underline"
                      >
                        {siteConfig.social.phone}
                      </a>
                    </div>
                  </div>
                </div>

                <div
                  className="mt-8 p-6 rounded-lg"
                  style={{ backgroundColor: `${siteConfig.primaryColor}20` }}
                >
                  <h3 className="text-xl font-bold text-black mb-2">{siteConfig.name}</h3>
                  <p className="text-gray-700">
                    Co-founder and Chemical Engineer dedicated to innovation and excellence in chemical production.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div data-aos="fade-left">
              <div className="bg-white p-8 rounded-xl shadow-lg">
                <h2 className="text-3xl font-bold text-black mb-6">Send a Message</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-black mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-black mb-2">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:outline-none resize"
                    />
                  </div>

                  {/* ✅ Success and Error Messages */}
                  {success && (
                    <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                      ✅ Message sent successfully! I'll get back to you soon.
                    </div>
                  )}

                  {error && (
                    <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-6 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity duration-300 flex items-center justify-center space-x-2"
                    style={{ backgroundColor: siteConfig.primaryColor }}
                  >
                    {loading ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send size={20} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
