/*
  # Portfolio Website Database Schema

  ## Overview
  Creates tables for managing portfolio content including projects, blog posts, and contact messages.

  ## New Tables
  
  ### 1. projects
    - `id` (uuid, primary key) - Unique identifier for each project
    - `title` (text) - Project title
    - `description` (text) - Project description
    - `image_url` (text) - URL to project image
    - `created_at` (timestamptz) - Timestamp when project was created
    - `updated_at` (timestamptz) - Timestamp when project was last updated
    - `order_index` (integer) - Order for displaying projects

  ### 2. blog_posts
    - `id` (uuid, primary key) - Unique identifier for each blog post
    - `title` (text) - Blog post title
    - `description` (text) - Full blog post content/description
    - `image_url` (text) - URL to blog post featured image
    - `created_at` (timestamptz) - Timestamp when post was created
    - `updated_at` (timestamptz) - Timestamp when post was last updated
    - `order_index` (integer) - Order for displaying blog posts

  ### 3. contact_messages
    - `id` (uuid, primary key) - Unique identifier for each message
    - `name` (text) - Sender's name
    - `email` (text) - Sender's email address
    - `message` (text) - Message content
    - `is_read` (boolean) - Whether message has been read by admin
    - `created_at` (timestamptz) - Timestamp when message was received

  ## Security
  - Enable RLS on all tables
  - Public read access for projects and blog_posts
  - No public access for contact_messages (admin only)
  - Public can insert contact messages
*/

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  order_index integer DEFAULT 0
);

-- Create blog_posts table
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  order_index integer DEFAULT 0
);

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Projects policies: public read access
CREATE POLICY "Anyone can view projects"
  ON projects FOR SELECT
  USING (true);

-- Blog posts policies: public read access
CREATE POLICY "Anyone can view blog posts"
  ON blog_posts FOR SELECT
  USING (true);

-- Contact messages policies: anyone can insert
CREATE POLICY "Anyone can submit contact messages"
  ON contact_messages FOR INSERT
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS projects_order_idx ON projects(order_index);
CREATE INDEX IF NOT EXISTS blog_posts_order_idx ON blog_posts(order_index);
CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON contact_messages(created_at DESC);