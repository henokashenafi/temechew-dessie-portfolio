// src/components/Admin.tsx

import { useState, useEffect, useCallback } from 'react';
import { LogOut, Plus, MailOpen, Trash2, Award } from 'lucide-react'; 
import { supabase } from '../lib/supabase';

// 1. 📁 Import the API and ALL Interfaces
import { projectsAPI, blogAPI, contactAPI, certificatesAPI } from '../lib/api'; 
import { Project, BlogPost, ContactMessage, Certificate } from '../lib/supabase'; 

// -------------------------------------------------------------------
// 💡 CONFIGURATION: Theme/Style configuration
// -------------------------------------------------------------------
const siteConfig = {
    primaryColor: '#3b82f6', // blue-500
    title: 'My Portfolio',
};

// ⭐️ NEW UTILITY: Function to extract the first URL from a string
const extractFirstUrl = (text: string): string | null => {
  // Simple regex to find the first string starting with http(s):// or www.
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/;
  const match = text.match(urlRegex);
  // Ensure the link starts with http:// or https:// for proper database storage
  let extractedUrl = match ? match[0] : null;

  if (extractedUrl && extractedUrl.startsWith('www.')) {
      extractedUrl = `https://${extractedUrl}`;
  }
  
  return extractedUrl;
};
// -------------------------------------------------------------------

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'projects' | 'blog' | 'messages' | 'certificates'>('certificates'); 

  const [projects, setProjects] = useState<Project[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]); 

  const [projectImageFile, setProjectImageFile] = useState<File | null>(null);
  const [blogImageFile, setBlogImageFile] = useState<File | null>(null);
  const [certificateImageFile, setCertificateImageFile] = useState<File | null>(null);

  // State Update: external_link field is kept here but populated automatically
  const [newProject, setNewProject] = useState({ 
      title: '', 
      description: '', 
      image_url: '', 
      external_link: '', // Kept for API contract, but will be filled internally
      order_index: 0 
  });
  const [newBlogPost, setNewBlogPost] = useState({ 
      title: '', 
      description: '', 
      image_url: '', 
      external_link: '', // Kept for API contract, but will be filled internally
      order_index: 0 
  });
  const [newCertificate, setNewCertificate] = useState({ 
      title: '', 
      organization: '', 
      image_url: '', 
      organization_url: '', 
      order_index: 0 
  }); 

  const [loading, setLoading] = useState(false);

  /**
   * Loads all admin data (Projects, Blog Posts, Messages, Certificates) from Supabase.
   */
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsData, blogData, messagesData, certificatesData] = await Promise.all([
        projectsAPI.getAll(),
        blogAPI.getAll(),
        contactAPI.getAll(),
        certificatesAPI.getAll()
      ]);
      setProjects(projectsData);
      setBlogPosts(blogData);
      // Sort messages to show unread first
      const sortedMessages = messagesData.sort((a, b) => (a.is_read === b.is_read ? 0 : a.is_read ? 1 : -1));
      setMessages(sortedMessages);
      setCertificates(certificatesData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load data from API. Check your RLS policies or console.');
    } finally {
        setLoading(false);
    }
  }, []);

  /**
   * Checks for an active Supabase session on component load and handles changes.
   */
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
            setIsAuthenticated(true);
            loadData();
        } else {
            setIsAuthenticated(false);
        }
    });

    return () => {
        subscription.unsubscribe();
    };

  }, [loadData]);


  // 🔑 Secure Login using Supabase Auth (Email/Password)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      alert(`Login failed: ${error.message}`);
    } else {
      setIsAuthenticated(true);
      loadData(); 
    }
    setLoading(false);
  };

  // 🔑 Logout using Supabase Auth
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('Logout error:', error);
        alert('Failed to log out.');
    } else {
        setIsAuthenticated(false);
        setEmail('');
        setPassword('');
    }
  };

  /**
    * Uploads a file to Supabase Storage and returns the public URL.
    */
  const uploadImage = async (file: File, folder: 'projects' | 'blog' | 'certificates'): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('uploads') 
      .upload(fileName, file);

    if (uploadError) {
      console.error('Supabase Upload Error:', uploadError);
      throw new Error(`File upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from('uploads')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  /**
    * Deletes a file from Supabase Storage.
    */
  const deleteImage = async (imageUrl: string) => {
    // Assumes URL format: .../storage/v1/object/public/uploads/projects/filename.ext
    const urlParts = imageUrl.split('uploads/');
    const filePath = urlParts.length > 1 ? urlParts[1] : null;

    if (filePath) {
        const { error: deleteError } = await supabase.storage.from('uploads').remove([filePath]);
        if (deleteError) {
            console.warn('Supabase Storage Deletion Warning:', deleteError.message);
        }
    }
  };

  // ⭐️ UPDATED HANDLER: Extracts URL from Description
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let imageUrl = newProject.image_url;

    try {
      if (projectImageFile) {
        imageUrl = await uploadImage(projectImageFile, 'projects');
      } else if (!imageUrl) {
          alert('Please provide an image file or a URL.');
          setLoading(false);
          return;
      }
      
      // ⭐️ CRITICAL CHANGE: Extract URL from description
      const extractedLink = extractFirstUrl(newProject.description); 
      
      const projectData = { 
          title: newProject.title, 
          description: newProject.description, 
          image_url: imageUrl, 
          external_link: extractedLink, // Save extracted URL to database
          order_index: newProject.order_index 
      };

      await projectsAPI.create(projectData);
      
      // Reset state
      setNewProject({ title: '', description: '', image_url: '', external_link: '', order_index: 0 }); 
      setProjectImageFile(null);
      await loadData();
      alert('Project added successfully!');
    } catch (error) {
      console.error('Upload or API Error:', error);
      alert(`Error adding project: ${error instanceof Error ? error.message : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: string, imageUrl: string) => {
    if (confirm('Are you sure you want to delete this project? This will also attempt to delete the image from storage.')) {
      setLoading(true);
      try {
        await deleteImage(imageUrl);
        await projectsAPI.delete(id);
        await loadData();
        alert('Project deleted successfully!');
      } catch (error) {
        console.error('Deletion Error:', error);
        alert('Error deleting project or image. Check console.');
      } finally {
        setLoading(false);
      }
    }
  };

  // ⭐️ UPDATED HANDLER: Extracts URL from Description
  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let imageUrl = newBlogPost.image_url;

    try {
      if (blogImageFile) {
        imageUrl = await uploadImage(blogImageFile, 'blog');
      } else if (!imageUrl) {
          alert('Please provide an image file or a URL.');
          setLoading(false);
          return;
      }
      
      // ⭐️ CRITICAL CHANGE: Extract URL from description
      const extractedLink = extractFirstUrl(newBlogPost.description); 

      const postData = { 
          title: newBlogPost.title, 
          description: newBlogPost.description, 
          image_url: imageUrl, 
          external_link: extractedLink, // Save extracted URL to database
          order_index: newBlogPost.order_index 
      };

      await blogAPI.create(postData);
      
      // Reset state
      setNewBlogPost({ title: '', description: '', image_url: '', external_link: '', order_index: 0 }); 
      setBlogImageFile(null);
      await loadData();
      alert('Blog post added successfully!');
    } catch (error) {
      console.error('Upload or API Error:', error);
      alert(`Error adding blog post: ${error instanceof Error ? error.message : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBlogPost = async (id: string, imageUrl: string) => {
    if (confirm('Are you sure you want to delete this blog post? This will also attempt to delete the image from storage.')) {
      setLoading(true);
      try {
        await deleteImage(imageUrl);
        await blogAPI.delete(id);
        await loadData();
        alert('Blog post deleted successfully!');
      } catch (error) {
        console.error('Deletion Error:', error);
        alert('Error deleting blog post or image. Check console.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await contactAPI.markAsRead(id);
      await loadData();
    } catch (error) {
      alert('Error marking message as read');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (confirm('Are you sure you want to delete this contact message? This action is irreversible.')) {
      setLoading(true);
      try {
        await contactAPI.delete(id);
        await loadData();
        alert('Message deleted successfully!');
      } catch (error) {
        console.error('Deletion Error:', error);
        alert('Error deleting message. Check console.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let imageUrl = newCertificate.image_url;

    try {
      if (certificateImageFile) {
        imageUrl = await uploadImage(certificateImageFile, 'certificates'); 
      } else if (!imageUrl) {
          alert('Please provide an image file or a URL.');
          setLoading(false);
          return;
      }
      
      const certificateData = { 
          title: newCertificate.title, 
          organization: newCertificate.organization,
          image_url: imageUrl, 
          organization_url: newCertificate.organization_url || null, 
          order_index: newCertificate.order_index 
      };

      await certificatesAPI.create(certificateData); 
      
      setNewCertificate({ title: '', organization: '', image_url: '', organization_url: '', order_index: 0 }); // Reset state
      setCertificateImageFile(null);
      await loadData();
      alert('Certificate added successfully!');
    } catch (error) {
      console.error('Upload or API Error:', error);
      alert(`Error adding certificate: ${error instanceof Error ? error.message : 'Check console for details.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCertificate = async (id: string, imageUrl: string) => {
    if (confirm('Are you sure you want to delete this certificate? This will also attempt to delete the image from storage.')) {
      setLoading(true);
      try {
        await deleteImage(imageUrl);
        await certificatesAPI.delete(id); 
        await loadData();
        alert('Certificate deleted successfully!');
      } catch (error) {
        console.error('Deletion Error:', error);
        alert('Error deleting certificate or image. Check console.');
      } finally {
        setLoading(false);
      }
    }
  };


  if (!isAuthenticated) {
    // ... (Login form UI remains the same)
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
          <h1 className="text-3xl font-bold text-center mb-6" style={{ color: siteConfig.primaryColor }}>
            Admin Login
          </h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                Email
              </label>
              <input
                type="email" 
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:outline-none"
                style={{ '--tw-ring-color': siteConfig.primaryColor } as React.CSSProperties}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-black mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:outline-none"
                style={{ '--tw-ring-color': siteConfig.primaryColor } as React.CSSProperties}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ backgroundColor: siteConfig.primaryColor }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard UI
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold" style={{ color: siteConfig.primaryColor }}>
              Admin Dashboard
            </h1>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'certificates'
                ? 'text-white'
                : 'bg-white text-black hover:bg-gray-100'
            }`}
            style={activeTab === 'certificates' ? { backgroundColor: siteConfig.primaryColor } : {}}
          >
            Certificates
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'projects'
                ? 'text-white'
                : 'bg-white text-black hover:bg-gray-100'
            }`}
            style={activeTab === 'projects' ? { backgroundColor: siteConfig.primaryColor } : {}}
          >
            Projects
          </button>
          <button
            onClick={() => setActiveTab('blog')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'blog'
                ? 'text-white'
                : 'bg-white text-black hover:bg-gray-100'
            }`}
            style={activeTab === 'blog' ? { backgroundColor: siteConfig.primaryColor } : {}}
          >
            Blog Posts
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors relative ${
              activeTab === 'messages'
                ? 'text-white'
                : 'bg-white text-black hover:bg-gray-100'
            }`}
            style={activeTab === 'messages' ? { backgroundColor: siteConfig.primaryColor } : {}}
          >
            Messages
            {messages.filter(m => !m.is_read).length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                {messages.filter(m => !m.is_read).length}
              </span>
            )}
          </button>
        </div>

        {loading && <div className='text-center py-4 text-lg text-gray-600'>Loading data...</div>}

        {/* Certificates Management Tab UI */}
        {!loading && activeTab === 'certificates' && (
          <div className="space-y-8">
            {/* Add Certificate Form */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Award size={24} className="mr-2" style={{ color: siteConfig.primaryColor }} />
                Add New Certificate/Award
              </h2>
              <form onSubmit={handleAddCertificate} className="space-y-4">
                <input
                  type="text"
                  placeholder="Title (e.g., Project Management Certificate)"
                  value={newCertificate.title}
                  onChange={(e) => setNewCertificate({ ...newCertificate, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Organization (e.g., Coursera, Microsoft)"
                  value={newCertificate.organization}
                  onChange={(e) => setNewCertificate({ ...newCertificate, organization: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                
                {/* Organization URL remains separate as it's not embedded in the description */}
                <input
                  type="url"
                  placeholder="Optional: Organization Website/Verification Link URL"
                  value={newCertificate.organization_url}
                  onChange={(e) => setNewCertificate({ ...newCertificate, organization_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                
                {/* Image File Input */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-black">Upload Certificate Image/PDF (.jpg, .png)</label>
                    <input
                        type="file"
                        accept="image/*, .pdf"
                        onChange={(e) => setCertificateImageFile(e.target.files ? e.target.files[0] : null)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-black hover:file:bg-gray-200"
                        required={!newCertificate.image_url && !certificateImageFile}
                    />
                </div>
                {/* Allow manual URL as a fallback/alternative */}
                <input
                  type="url"
                  placeholder="...OR Enter External Image URL (optional if file is uploaded)"
                  value={newCertificate.image_url}
                  onChange={(e) => setNewCertificate({ ...newCertificate, image_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />

                <input
                  type="number"
                  placeholder="Order Index (e.g. 1 for first)"
                  value={Number.isNaN(newCertificate.order_index) ? '' : newCertificate.order_index}
                  onChange={(e) =>
                    setNewCertificate({
                      ...newCertificate,
                      order_index: e.target.value === '' ? 0 : parseInt(e.target.value)
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={loading || (!certificateImageFile && !newCertificate.image_url) || !newCertificate.title || !newCertificate.organization}
                  className="px-6 py-3 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  {loading ? 'Adding...' : 'Add Certificate'}
                </button>
              </form>
            </div>

            {/* Existing Certificates List */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6">Existing Certificates</h2>
              <div className="space-y-4">
                {certificates.map((cert) => (
                  <div key={cert.id} className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                    <div className="flex items-center space-x-4">
                      {/* Image/Preview */}
                      <img 
                        src={cert.image_url} 
                        alt={cert.title} 
                        className="w-20 h-16 object-contain rounded border" 
                      />
                      <div>
                        <h3 className="font-semibold text-lg">{cert.title}</h3>
                        <p className="text-gray-600 text-sm">
                            {cert.organization} (Order: {cert.order_index})
                            {/* Display Organization URL */}
                            {cert.organization_url && (
                                <span className="ml-2 text-xs text-blue-500 hover:underline cursor-pointer" onClick={() => window.open(cert.organization_url, '_blank')}>
                                    (Link)
                                </span>
                            )}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteCertificate(cert.id, cert.image_url)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                 {certificates.length === 0 && <p className="text-center text-gray-600 py-4">No certificates found.</p>}
              </div>
            </div>
          </div>
        )}

        {/* Projects Management Tab UI */}
        {!loading && activeTab === 'projects' && (
          <div className="space-y-8">
            {/* Add Project Form */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Plus size={24} className="mr-2" style={{ color: siteConfig.primaryColor }} />
                Add New Project
              </h2>
              <form onSubmit={handleAddProject} className="space-y-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <textarea
                  // ⭐️ UPDATED PLACEHOLDER
                  placeholder="Description (Insert the full link URL, e.g., https://example.com, anywhere in the text)"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                
                {/* ❌ REMOVED: External Link Input Box */}
                
                {/* Image File Input */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-black">Upload Image (.jpg, .png, etc.)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setProjectImageFile(e.target.files ? e.target.files[0] : null)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-black hover:file:bg-gray-200"
                        required={!newProject.image_url && !projectImageFile}
                    />
                </div>
                {/* Allow manual URL as a fallback/alternative */}
                <input
                  type="url"
                  placeholder="...OR Enter External Image URL (optional if file is uploaded)"
                  value={newProject.image_url}
                  onChange={(e) => setNewProject({ ...newProject, image_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />

                <input
                  type="number"
                  placeholder="Order Index (e.g. 1, 2, 3)"
                  value={Number.isNaN(newProject.order_index) ? '' : newProject.order_index}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      order_index: e.target.value === '' ? 0 : parseInt(e.target.value)
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={loading || (!projectImageFile && !newProject.image_url) || !newProject.title || !newProject.description}
                  className="px-6 py-3 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  {loading ? 'Adding...' : 'Add Project'}
                </button>
              </form>
            </div>

            {/* Existing Projects */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6">Existing Projects</h2>
              <div className="space-y-4">
                {projects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <img src={project.image_url} alt={project.title} className="w-20 h-20 object-cover rounded" />
                      <div>
                        <h3 className="font-semibold text-lg">{project.title}</h3>
                        
                        {/* Rendering logic is handled by Projects.tsx/Blog.tsx on the front-end */}
                        <p className="text-gray-600 text-sm line-clamp-2">
                           {project.description}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteProject(project.id, project.image_url)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                   {projects.length === 0 && <p className="text-center text-gray-600 py-4">No projects found.</p>}
              </div>
            </div>
          </div>
        )}

        {/* Blog Posts Management Tab UI */}
        {!loading && activeTab === 'blog' && (
          <div className="space-y-8">
            {/* Add Blog Post Form */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Plus size={24} className="mr-2" style={{ color: siteConfig.primaryColor }} />
                Add New Blog Post
              </h2>
              <form onSubmit={handleAddBlogPost} className="space-y-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={newBlogPost.title}
                  onChange={(e) => setNewBlogPost({ ...newBlogPost, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <textarea
                  // ⭐️ UPDATED PLACEHOLDER
                  placeholder="Full Content / Description (Insert the full link URL, e.g., https://example.com, anywhere in the text)"
                  value={newBlogPost.description}
                  onChange={(e) => setNewBlogPost({ ...newBlogPost, description: e.target.value })}
                  required
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                
                {/* ❌ REMOVED: External Link Input Box */}

                {/* Image File Input */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-black">Upload Image (.jpg, .png, etc.)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setBlogImageFile(e.target.files ? e.target.files[0] : null)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-black hover:file:bg-gray-200"
                        required={!newBlogPost.image_url && !blogImageFile}
                    />
                </div>
                {/* Allow manual URL as a fallback/alternative */}
                <input
                  type="url"
                  placeholder="...OR Enter External Image URL (optional if file is uploaded)"
                  value={newBlogPost.image_url}
                  onChange={(e) => setNewBlogPost({ ...newBlogPost, image_url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />

                <input
                  type="number"
                  placeholder="Order Index (e.g. 1, 2, 3)"
                  value={Number.isNaN(newBlogPost.order_index) ? '' : newBlogPost.order_index}
                  onChange={(e) =>
                    setNewBlogPost({
                      ...newBlogPost,
                      order_index: e.target.value === '' ? 0 : parseInt(e.target.value)
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={loading || (!blogImageFile && !newBlogPost.image_url) || !newBlogPost.title || !newBlogPost.description}
                  className="px-6 py-3 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  {loading ? 'Adding...' : 'Add Blog Post'}
                </button>
              </form>
            </div>

            {/* Existing Blog Posts */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6">Existing Blog Posts</h2>
              <div className="space-y-4">
                {blogPosts.map((post) => (
                  <div key={post.id} className="flex items-center justify-between p-4 border border-gray-300 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <img src={post.image_url} alt={post.title} className="w-20 h-20 object-cover rounded" />
                      <div>
                        <h3 className="font-semibold text-lg">{post.title}</h3>
                        <p className="text-gray-600 text-sm line-clamp-2">
                           {post.description}
                        </p>
                        {/* Display External Link for Admin convenience */}
                        {post.external_link && (
                            <span className="text-xs text-blue-500 hover:underline cursor-pointer" onClick={() => window.open(post.external_link, '_blank')}>
                                (Link: {post.external_link.length > 30 ? post.external_link.substring(0, 30) + '...' : post.external_link})
                            </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteBlogPost(post.id, post.image_url)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                   {blogPosts.length === 0 && <p className="text-center text-gray-600 py-4">No blog posts found.</p>}
              </div>
            </div>
          </div>
        )}

        {/* Messages Management Tab UI */}
        {!loading && activeTab === 'messages' && (
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <MailOpen size={24} className="mr-2" style={{ color: siteConfig.primaryColor }} />
              Contact Messages 
              <span className="ml-2 text-base font-normal text-gray-500">
                ({messages.filter(m => !m.is_read).length} Unread)
              </span>
            </h2>
            <div className="space-y-4">
              {messages.length > 0 ? (
                messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`p-4 border rounded-lg transition-all ${message.is_read ? 'bg-gray-50 border-gray-300' : 'bg-blue-50 border-blue-400'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className={`font-bold ${message.is_read ? 'text-black' : 'text-blue-700'}`}>
                          From: {message.name}
                          <span className="font-normal text-sm ml-3 text-gray-500">
                             ({new Date(message.created_at).toLocaleDateString()})
                          </span>
                        </h3>
                        <p className="text-gray-700 text-sm">
                          <a href={`mailto:${message.email}`} className="text-blue-500 hover:underline">
                            {message.email}
                          </a>
                        </p>
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className='flex space-x-2 flex-shrink-0'>
                        {!message.is_read && (
                          <button
                            onClick={() => handleMarkAsRead(message.id)}
                            className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                            title="Mark as Read"
                          >
                            <MailOpen size={20} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteMessage(message.id)} 
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete Message"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-gray-800 whitespace-pre-line border-t pt-3 mt-3 border-gray-200">
                      {message.message}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 py-4">No contact messages found.</p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}