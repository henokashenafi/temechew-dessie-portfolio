// src/pages/About.tsx (Updated)

import { useEffect, useState, useRef, useCallback } from 'react'; // Added useCallback
import { Lightbulb, TrendingUp, GraduationCap, Target, CheckCircle, ChevronLeft, ChevronRight, ExternalLink, Download } from 'lucide-react'; 
import { siteConfig } from '../config';
import Footer from '../components/Footer';
import AOS from 'aos';
import TextType from '../components/TextType';
import temechewHeroImage from '../temechewhero.jpg'; 

// 2. 📁 Import the API and Interface
import { certificatesAPI } from '../lib/api';
import { Certificate } from '../lib/supabase';

const SCROLL_INTERVAL_MS = 5000; 
const CARD_WIDTH = 320 + 24; 

export default function About() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0); 
  const carouselRef = useRef<HTMLDivElement>(null); 

  /**
   * Scroll functions for manual navigation (wrapped in useCallback for Autoplay)
   */
  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      // Use certificates.length in the dependency list to ensure stability in useCallback
      if (certificates.length === 0) return 0;
      
      const isLast = prevIndex === certificates.length - 1;
      const newIndex = isLast ? 0 : prevIndex + 1; 

      if (carouselRef.current) {
        carouselRef.current.scrollLeft = newIndex * CARD_WIDTH;
      }
      return newIndex;
    });
  }, [certificates.length]); // Dependencies needed for useCallback

  const goToPrev = () => {
    setCurrentIndex((prevIndex) => {
      if (certificates.length === 0) return 0;
      
      const isFirst = prevIndex === 0;
      const newIndex = isFirst ? certificates.length - 1 : prevIndex - 1;
      
      if (carouselRef.current) {
        carouselRef.current.scrollLeft = newIndex * CARD_WIDTH;
      }
      return newIndex;
    });
  };

  // 3. 💡 Fetch data and setup Autoplay
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    
    const fetchCertificates = async () => {
        try {
            const data = await certificatesAPI.getAll();
            // Sort by order_index for consistent display order
            const sortedData = data.sort((a, b) => a.order_index - b.order_index);
            setCertificates(sortedData);
        } catch (error) {
            console.error('Failed to fetch certificates:', error);
        } finally {
            setLoading(false);
        }
    };

    fetchCertificates();
  }, []);

  // 4. 💡 Autoplay Effect (Uses the updated goToNext logic)
  useEffect(() => {
    if (certificates.length <= 1) return; 

    const intervalId = setInterval(goToNext, SCROLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [certificates.length, goToNext]); // Dependency on goToNext (which depends on certificates.length)

  const iconMap: Record<string, any> = {
    Lightbulb,
    TrendingUp,
    GraduationCap,
    Target,
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 🦸 Hero Section with Imported Image */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div data-aos="fade-right">
              <h1 className="text-5xl font-bold text-black mb-6">
                {siteConfig.hero.title}
              </h1>
              

<h2 className="text-2xl font-semibold mb-4" style={{ color: siteConfig.primaryColor }}>
  <TextType 
    // Pass ONLY the string content here
    text={siteConfig.hero.subtitle} 
    typingSpeed={75}
    pauseDuration={100}
    showCursor={true}
    cursorCharacter="|"
  />
</h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                {siteConfig.hero.description}
              </p>
            </div>

            <div data-aos="fade-left" className="flex justify-center">
              {/* 💡 IMAGE USED HERE with the imported variable */}
              <img
                src={temechewHeroImage} // Use the imported image variable
                alt={`${siteConfig.name} - Hero Image`}
                className="w-full h-auto max-h-96 object-cover rounded-2xl shadow-2xl"
                style={{ aspectRatio: '4/3' }}
              />
            </div>
          </div>
        </div>
      </section>
      {/* END: Hero Section */}

      {/* ... (Mission/Vision Section remains the same) ... */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div data-aos="fade-up">
              <div className="bg-white p-8 rounded-xl shadow-lg h-full">
                <h3 className="text-3xl font-bold mb-6" style={{ color: siteConfig.primaryColor }}>
                  {siteConfig.mission.title}
                </h3>
                <p className="text-lg text-gray-700 leading-relaxed">
                  {siteConfig.mission.description}
                </p>
              </div>
            </div>

            <div data-aos="fade-up" data-aos-delay="200">
              <div className="bg-white p-8 rounded-xl shadow-lg h-full">
                <h3 className="text-3xl font-bold mb-6" style={{ color: siteConfig.primaryColor }}>
                  {siteConfig.vision.title}
                </h3>
                <p className="text-lg text-gray-700 leading-relaxed">
                  {siteConfig.vision.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🏆 UPDATED: Certificates and Awards Section (Carousel) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl font-bold text-center mb-12" data-aos="fade-up">
            Certificates and Awards
          </h3>
          
          {loading && (
            <div className="text-center text-gray-500">Loading certificates...</div>
          )}

          {!loading && certificates.length === 0 && (
            <div className="text-center text-gray-500">No certificates uploaded yet.</div>
          )}

          {!loading && certificates.length > 0 && (
            <div className="relative">
              {/* Scrollable Container with Scroll Arrows */}
              <div 
                ref={carouselRef} 
                className="flex overflow-x-hidden snap-x snap-mandatory scroll-smooth space-x-6 pb-4 -mx-4 px-4 md:mx-0 md:px-0"
              >
                {certificates.map((cert, index) => {
                  
                  // NOTE: No need to pre-determine the link/button here. We render conditionally below.
                  const hasVerificationLink = !!cert.organization_url;
                  const hasImageLink = !!cert.image_url;

                  return (
                    <div 
                      key={cert.id} 
                      data-aos="fade-up" 
                      data-aos-delay={index * 100}
                      className="flex-shrink-0 w-80 snap-start bg-white rounded-xl shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300 overflow-hidden"
                      style={{ minWidth: '320px' }} 
                    >
                      <div className="h-48 flex items-center justify-center bg-gray-100 overflow-hidden">
                        <img 
                          src={cert.image_url} 
                          alt={cert.title} 
                          className="object-contain h-full w-full p-2"
                        />
                      </div>
                      <div className="p-4 text-center">
                        <p className="text-sm font-semibold text-gray-500 uppercase">{cert.organization}</p>
                        <h4 className="text-lg font-bold text-black mt-1 line-clamp-2">{cert.title}</h4>
                        
                        {/* ⭐️ UPDATED: Conditional Button Rendering */}
                        <div className="mt-3 flex justify-center space-x-2">
                          
                          {/* 1. Verification Link (Higher priority/prominence) */}
                          {hasVerificationLink && (
                            <a 
                              href={cert.organization_url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="inline-flex items-center space-x-2 px-3 py-1 text-sm font-medium rounded-full text-white hover:opacity-90 transition-opacity"
                              style={{ backgroundColor: siteConfig.primaryColor }}
                            >
                              <ExternalLink size={16} />
                              <span>Verify Award</span>
                            </a>
                          )}

                          {/* 2. View Image/Download Link (If verification is NOT present OR if both are allowed) */}
                          {hasImageLink && !hasVerificationLink && (
                            <a 
                              href={cert.image_url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="inline-flex items-center space-x-2 px-3 py-1 text-sm font-medium rounded-full text-white hover:opacity-90 transition-opacity"
                              style={{ backgroundColor: siteConfig.primaryColor }}
                            >
                              <Download size={16} />
                              <span>View Image</span>
                            </a>
                          )}
                          
                          {/* If you want BOTH buttons when both links exist, 
                            change the second condition to just: {hasImageLink && ( ... )} 
                          */}
                          {hasImageLink && hasVerificationLink && (
                            <a 
                              href={cert.image_url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="inline-flex items-center space-x-2 px-3 py-1 text-sm font-medium rounded-full text-gray-700 border border-gray-300 bg-gray-100 hover:bg-gray-200 transition-colors"
                            >
                              <Download size={16} />
                              <span>View Image</span>
                            </a>
                          )}

                        </div>
                        {/* END UPDATED: Conditional Button Rendering */}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Navigation Buttons */}
              <button
                onClick={goToPrev}
                disabled={certificates.length <= 1}
                className="absolute top-1/2 left-0 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg opacity-75 hover:opacity-100 transition-opacity disabled:opacity-30 hidden md:block"
                style={{ marginLeft: '-24px', color: siteConfig.primaryColor }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={goToNext}
                disabled={certificates.length <= 1}
                className="absolute top-1/2 right-0 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg opacity-75 hover:opacity-100 transition-opacity disabled:opacity-30 hidden md:block"
                style={{ marginRight: '-24px', color: siteConfig.primaryColor }}
              >
                <ChevronRight size={24} />
              </button>

              {/* Dots Indicator (Optional, but good for UX) */}
              <div className="flex justify-center space-x-2 mt-4">
                {certificates.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentIndex(index);
                      if (carouselRef.current) {
                        carouselRef.current.scrollLeft = index * CARD_WIDTH;
                      }
                    }}
                    className={`w-3 h-3 rounded-full transition-all ${
                      currentIndex === index ? 'bg-gray-800 w-6' : 'bg-gray-300'
                    }`}
                  ></button>
                ))}
              </div>

            </div>
          )}
        </div>
      </section>
      {/* END: Certificates and Awards Section */}

      {/* ... (Rest of the component remains the same) ... */}

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-4xl font-bold text-center mb-4" data-aos="fade-up">
            Personal Goals
          </h3>
          <p className="text-center text-lg text-gray-700 mb-12 max-w-2xl mx-auto" data-aos="fade-up" data-aos-delay="100">
            My vision for the future combines engineering expertise with a commitment to workforce development and community empowerment.
          </p>

          <div className="relative">
            <div 
              className="absolute left-4 md:left-1/2 transform md:-translate-x-1/2 h-full w-0.5" 
              style={{ backgroundColor: siteConfig.primaryColor }}
            ></div>

            {siteConfig.personalGoals.map((goal, index) => {
              const isEven = index % 2 === 0;

              return (
                <div key={index} className="mb-8 flex justify-start md:justify-between items-center w-full relative">
                  
                  <div className="z-10 absolute left-0 md:left-1/2 transform md:-translate-x-1/2">
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white font-bold text-lg ring-4 ring-white shadow-lg"
                        style={{ backgroundColor: siteConfig.primaryColor, borderColor: siteConfig.primaryColor }}>
                      {index + 1}
                    </div>
                  </div>

                  <div className={`w-full md:w-5/12 ml-12 md:ml-0 ${!isEven ? 'md:order-1 md:text-right' : 'md:order-3'}`}>
                    <div 
                      data-aos={isEven ? "fade-left" : "fade-right"} 
                      data-aos-delay={index * 150} 
                      className={`p-6 rounded-xl shadow-xl bg-white transition-all duration-300 hover:shadow-2xl h-full border-t-4 md:border-t-0 ${isEven ? 'md:border-l-4 md:ml-auto' : 'md:border-r-4 md:mr-auto'}`}
                      style={{ borderColor: siteConfig.primaryColor, maxWidth: '400px', margin: !isEven ? '0 auto 0 0' : '0 0 0 auto' }}
                    >
                      <h4 className="text-xl font-bold mb-2 text-white p-2 rounded" style={{ backgroundColor: siteConfig.primaryColor }}>
                        {goal.title}
                      </h4>
                      <p className="text-gray-700 mt-2">{goal.description}</p>
                    </div>
                  </div>

                  <div className="hidden md:block w-5/12 md:order-2"></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-4xl font-bold text-center mb-12" data-aos="fade-up">
            Experience
          </h3>
          <div className="space-y-8">
            {siteConfig.experience.map((exp, index) => (
              <div
                key={index}
                data-aos="fade-up"
                data-aos-delay={index * 100}
                className="bg-white p-8 rounded-xl shadow-lg"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
                  <div>
                    <h4 className="text-2xl font-bold text-black">{exp.role}</h4>
                    <p className="text-xl font-semibold mt-1" style={{ color: siteConfig.primaryColor }}>
                      {exp.company}
                    </p>
                  </div>
                  <span className="text-gray-600 font-medium mt-2 md:mt-0">{exp.period}</span>
                </div>
                <p className="text-gray-700 mb-4">{exp.description}</p>
                <div className="space-y-2">
                  {exp.achievements.map((achievement, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <CheckCircle size={20} className="mt-1 flex-shrink-0" style={{ color: siteConfig.primaryColor }} />
                      <span className="text-gray-700">{achievement}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}