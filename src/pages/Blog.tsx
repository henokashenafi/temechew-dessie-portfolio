import { useEffect, useState } from "react";
import { blogAPI, BlogPost } from "../lib/api";
import { siteConfig } from "../config";
import { X, ExternalLink } from "lucide-react";
import Footer from "../components/Footer";
import AOS from "aos";

// Function to calculate estimated reading time (e.g., 200 words per minute)
// NOTE: This function is kept but is no longer used in the rendering logic.
const calculateReadingTime = (text: string): number => {
  const wordsPerMinute = 200;
  const wordCount = text.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
};

// ⭐️ UPDATED UTILITY FUNCTION: Detects the link text and embeds it using RegEx
const renderDescriptionWithDynamicLink = (
  description: string,
  externalLink?: string | null
) => {
  if (!externalLink) {
    return description;
  }

  // 1. Escape special characters in the URL for safe use in RegEx
  const escapedLink = externalLink.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // 2. Create a global, case-insensitive Regular Expression to find the URL
  const urlRegex = new RegExp(escapedLink, "gi");

  // 3. Define the replacement HTML tag (using the URL as the display text)
  const replacementHtml = `<a href="${externalLink}" target="_blank" class="text-blue-600 hover:underline font-semibold transition-colors">${externalLink}</a>`;

  // 4. Perform the replacement only if the link text exists in the description
  return description.replace(urlRegex, replacementHtml);
};
// --------------------------------------------------

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const data = await blogAPI.getAll();
      setPosts(data);
    } catch (error) {
      console.error("Error loading blog posts:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle opening external link or internal modal.
   * NOTE: The click action still opens the external link immediately if one exists.
   */
  const openPost = (post: BlogPost) => {
    if (post.external_link) {
      window.open(post.external_link, "_blank");
    } else {
      setSelectedPost(post);
      document.body.style.overflow = "hidden";
    }
  };

  const closePost = () => {
    setSelectedPost(null);
    document.body.style.overflow = "auto";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* --- Blog List Section --- */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12" data-aos="fade-up">
            <h1 className="text-5xl font-bold text-black mb-4">Blog</h1>
            <p className="text-xl text-gray-700">
              Insights, updates, and thoughts
            </p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div
                className="inline-block animate-spin rounded-full h-12 w-12 border-b-2"
                style={{ borderColor: siteConfig.primaryColor }}
              ></div>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-gray-600">
                No blog posts available yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <div
                  key={post.id}
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                  onClick={() => openPost(post)}
                  className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 cursor-pointer hover:shadow-2xl hover:scale-[1.02]"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                    {/* External Link Indicator */}
                    {post.external_link && (
                      <div className="absolute top-3 right-3 bg-white bg-opacity-90 text-sm px-3 py-1 rounded-full font-semibold flex items-center shadow-md">
                        <ExternalLink
                          size={14}
                          className="mr-1"
                          style={{ color: siteConfig.primaryColor }}
                        />
                        External Post
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-black line-clamp-2">
                      {post.title}
                    </h3>

                    {/* Rendering Logic for Card View */}
                    <p className="text-gray-600 mt-2 line-clamp-3">
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderDescriptionWithDynamicLink(
                            post.description,
                            post.external_link
                          ),
                        }}
                      />
                    </p>
                    {/* The date and reading time footer section has been removed */}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      {/* --- End Blog List Section --- */}

      {/* --- Modal Pop-up (Only for internal posts) --- */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={closePost}
              className="sticky top-4 float-right mr-4 mt-4 p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition-colors z-10"
              style={{ color: siteConfig.primaryColor }}
            >
              <X size={24} />
            </button>

            <div className="p-8">
              <div className="mb-6">
                <img
                  src={selectedPost.image_url}
                  alt={selectedPost.title}
                  className="w-full h-96 object-cover rounded-xl"
                />
              </div>

              <h2 className="text-4xl font-bold text-black mb-4">
                {selectedPost.title}
              </h2>

              {/* This entire date/time block has been removed */}
              {/* <div className="flex items-center space-x-4 text-gray-500 mb-6">
                <p>
                    {new Date(selectedPost.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                </p>
                <span className="text-2xl leading-none">•</span> 
                <p className="font-medium">
                    {calculateReadingTime(selectedPost.description)} min read
                </p>
              </div>
              */}

              <div className="prose prose-lg max-w-none">
                {/* Rendering Logic for Modal View */}
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  <span
                    dangerouslySetInnerHTML={{
                      __html: renderDescriptionWithDynamicLink(
                        selectedPost.description,
                        selectedPost.external_link
                      ),
                    }}
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* --- End Modal Pop-up --- */}

      <Footer />
    </div>
  );
}
