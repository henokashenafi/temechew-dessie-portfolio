import { useEffect, useState } from 'react';
import { projectsAPI, Project } from '../lib/api';
import { siteConfig } from '../config';
import Footer from '../components/Footer';
import AOS from 'aos';
import { ExternalLink } from 'lucide-react'; 

// ⭐️ UPDATED UTILITY FUNCTION: Detects the link text and embeds it using RegEx
const renderDescriptionWithDynamicLink = (description: string, externalLink?: string | null) => {
    if (!externalLink) {
        return description;
    }
    
    // 1. Escape special characters in the URL for safe use in RegEx
    const escapedLink = externalLink.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // 2. Create a global, case-insensitive Regular Expression to find the URL
    // The g flag ensures all occurrences of the link text are replaced.
    const urlRegex = new RegExp(escapedLink, 'gi');

    // 3. Define the replacement HTML tag (using the URL as the display text)
    const replacementHtml = `<a href="${externalLink}" target="_blank" class="text-blue-600 hover:underline font-semibold transition-colors">${externalLink}</a>`;

    // 4. Perform the replacement only if the link text exists in the description
    return description.replace(urlRegex, replacementHtml);
};
// --------------------------------------------------

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await projectsAPI.getAll();
      setProjects(data);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Returns the correct image URL.
   */
  const getImageUrl = (url: string) => {
    if (!url) return "/fallback-image.png"; 
    if (url.startsWith("http")) return url;
    // NOTE: Replace with your actual Supabase URL structure
    return `https://yvtfqnoczzsqvyglsuoy.supabase.co/storage/v1/object/public/uploads/projects/${url}`;
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12" data-aos="fade-up">
            <h1 className="text-5xl font-bold text-black mb-4">Projects</h1>
            <p className="text-xl text-gray-700">
              Explore my portfolio of innovative projects
            </p>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center py-20">
              <div
                className="inline-block animate-spin rounded-full h-12 w-12 border-b-2"
                style={{ borderColor: siteConfig.primaryColor }}
              ></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-gray-600">No projects available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project, index) => (
                <div
                  key={project.id}
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300"
                >
                  {/* Project Image */}
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={getImageUrl(project.image_url)}
                      alt={project.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                      onError={(e) => (e.currentTarget.src = "/fallback-image.png")}
                    />
                  </div>

                  {/* Project Info and Link */}
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-black mb-3">{project.title}</h3>
                    
                    {/* ⭐️ NEW RENDERING LOGIC */}
                    <p className="text-gray-700 leading-relaxed mb-4">
                        <span
                            dangerouslySetInnerHTML={{ 
                                __html: renderDescriptionWithDynamicLink(project.description, project.external_link) 
                            }}
                        />
                    </p>
                    {/* END NEW RENDERING LOGIC */}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}