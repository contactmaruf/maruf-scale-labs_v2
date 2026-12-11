import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BlogCategory, BlogPost, PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { ArrowRightIcon, CheckCircleIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { Link } from '../components/Link';

interface BlogPageProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
  activeSlug?: string | null;
  onSelectPost: (slug: string | null) => void;
}

const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'AI & Automation',
  'SEO & Marketing',
  'Video & Creative',
  'Web Engineering',
];

function isSafeBlogImageUrl(raw?: string): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const BlogPage: React.FC<BlogPageProps> = ({
  activeSlug,
}) => {
  const { blogs, pagesContent } = useSiteData();
  const blogContent = pagesContent.blog;
  const [activeCategory, setActiveCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const selectedPost: BlogPost | undefined = activeSlug
    ? blogs.find((post) => post.slug === activeSlug)
    : undefined;

  const filteredPosts = blogs.filter((post) => {
    const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q === '' ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.keywords.some((kw) => kw.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  // Individual Article View
  if (selectedPost) {
    const currentIndex = blogs.findIndex((p) => p.slug === selectedPost.slug);
    const prevPost = currentIndex > 0 ? blogs[currentIndex - 1] : null;
    const nextPost = currentIndex < blogs.length - 1 ? blogs[currentIndex + 1] : null;

    return (
      <div className="bg-white">
        <article className="py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Breadcrumb Back Navigation */}
            <nav aria-label="Breadcrumb" className="mb-8">
              <Link
                to="/blog"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#626262] hover:text-[#E50914] transition-colors cursor-pointer"
              >
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-1">&larr;</span>
                <span>Back to All Articles</span>
              </Link>
            </nav>

            {/* Article Header */}
            <motion.header
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 pb-8 border-b border-[#E7E7E7]"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#626262]">
                <span className="text-[#E50914] uppercase tracking-wider font-bold">
                  {selectedPost.category}
                </span>
                <span aria-hidden="true">&middot;</span>
                <time dateTime={selectedPost.publishedAt}>{selectedPost.publishedAt}</time>
                <span aria-hidden="true">&middot;</span>
                <span>{selectedPost.readTime}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#171717] tracking-tight leading-[1.18] text-balance">
                {selectedPost.title}
              </h1>

              <p className="text-base sm:text-lg text-[#626262] leading-relaxed">
                {selectedPost.excerpt}
              </p>
            </motion.header>

            {/* Featured Article Cover Image */}
            {isSafeBlogImageUrl(selectedPost.image) && !brokenImages[`post:${selectedPost.id}:${selectedPost.image}`] && (
              <figure className="pt-8">
                <div className="rounded-2xl border border-[#E7E7E7] bg-[#F8F9FB] overflow-hidden">
                  <img
                    src={selectedPost.image}
                    alt={selectedPost.imageAlt || selectedPost.title}
                    referrerPolicy="no-referrer"
                    onError={() => markImageBroken(`post:${selectedPost.id}:${selectedPost.image}`)}
                    className="w-full max-h-[65vh] object-cover block"
                  />
                </div>
                {selectedPost.imageAlt && (
                  <figcaption className="mt-2 text-xs text-[#626262]">
                    {selectedPost.imageAlt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Featured Article Video */}
            {isSafeVideoUrl(selectedPost.videoUrl) && (
              <div className="pt-8">
                <ResponsiveVideo src={selectedPost.videoUrl} title={selectedPost.title} />
              </div>
            )}

            {/* Article Body Sections */}
            <div className="py-10 space-y-10">
              {selectedPost.sections.map((section, idx) => (
                <Reveal key={idx} delay={idx * 0.04} className="space-y-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#171717] tracking-tight">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx} className="text-base text-[#171717]/90 leading-[1.75]">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-2">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-3 text-sm sm:text-base text-[#171717]/90 leading-relaxed">
                          <CheckCircleIcon className="w-4 h-4 text-[#E50914] shrink-0 mt-1.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {isSafeBlogImageUrl(section.imageUrl) && !brokenImages[`sec:${selectedPost.id}:${idx}:${section.imageUrl}`] && (
                    <figure className="pt-2">
                      <div className="rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] overflow-hidden">
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || section.heading || selectedPost.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => markImageBroken(`sec:${selectedPost.id}:${idx}:${section.imageUrl}`)}
                          className="w-full max-h-[60vh] object-contain mx-auto block"
                        />
                      </div>
                      {section.imageAlt && (
                        <figcaption className="mt-2 text-xs text-[#626262]">
                          {section.imageAlt}
                        </figcaption>
                      )}
                    </figure>
                  )}
                  {isSafeVideoUrl(section.videoUrl) && (
                    <div className="pt-2">
                      <ResponsiveVideo src={section.videoUrl} title={section.heading || selectedPost.title} />
                    </div>
                  )}
                </Reveal>
              ))}

              {/* Key Takeaway Summary */}
              <Reveal>
                <aside className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl p-6 sm:p-7 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E50914] block">
                    Key Takeaway
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#171717] leading-relaxed">
                    {selectedPost.keyTakeaway}
                  </p>
                </aside>
              </Reveal>

              {/* Topics Covered (Unboxed clean metadata) */}
              <div className="pt-4 border-t border-[#E7E7E7] flex flex-wrap items-center gap-2 text-xs text-[#626262]">
                <span className="font-semibold text-[#171717]">Topics:</span>
                {selectedPost.keywords.map((keyword, kIdx) => (
                  <React.Fragment key={keyword}>
                    <span>{keyword}</span>
                    {kIdx < selectedPost.keywords.length - 1 && (
                      <span aria-hidden="true">&middot;</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Previous / Next Article Navigation */}
            <nav
              aria-label="Article navigation"
              className="pt-8 border-t border-[#E7E7E7] grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {prevPost ? (
                <Link
                  to={`/blog/${prevPost.slug}`}
                  className="btn-brand-secondary text-left p-4 rounded-xl border border-[#E7E7E7] bg-white cursor-pointer group block"
                >
                  <span className="text-xs font-semibold text-[#626262] block mb-1">
                    &larr; Previous Article
                  </span>
                  <span className="text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors line-clamp-2">
                    {prevPost.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextPost && (
                <Link
                  to={`/blog/${nextPost.slug}`}
                  className="btn-brand-secondary text-left sm:text-right p-4 rounded-xl border border-[#E7E7E7] bg-white cursor-pointer group block"
                >
                  <span className="text-xs font-semibold text-[#626262] block mb-1">
                    Next Article &rarr;
                  </span>
                  <span className="text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors line-clamp-2">
                    {nextPost.title}
                  </span>
                </Link>
              )}
            </nav>

          </div>
        </article>

        {/* Subtle Bottom CTA */}
        <section className="py-16 bg-[#F8F9FB] border-t border-[#E7E7E7]">
          <Reveal className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
              Want Help Putting This Into Practice?
            </h2>
            <p className="text-sm sm:text-base text-[#626262] max-w-xl mx-auto">
              Tell us what you are working on and our team can help you scope a practical solution.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Start Your Project</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </section>
      </div>
    );
  }

  // Unknown Article Slug Fallback
  if (activeSlug && !selectedPost) {
    return (
      <div className="bg-white py-20 sm:py-28">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            Article Not Found
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#171717]">
            This article does not exist
          </h1>
          <p className="text-sm text-[#626262]">
            The article URL you visited may have been moved or unpublished. Explore all published guides below.
          </p>
          <div className="pt-2">
            <Link
              to="/blog"
              className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3 rounded-xl font-bold text-sm cursor-pointer"
            >
              <span>Browse All Articles</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Blog Index View (All Articles)
  return (
    <div className="bg-white">
      
      {/* Header Banner */}
      <section className="py-14 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {blogContent.bannerEyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {blogContent.bannerHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#626262] leading-relaxed max-w-2xl mx-auto">
            {blogContent.bannerSubtitle}
          </p>
          {isSafeVideoUrl(blogContent.sectionVideoUrl) && (
            <div className="pt-4 max-w-3xl mx-auto">
              <ResponsiveVideo src={blogContent.sectionVideoUrl} title={blogContent.bannerHeading} />
            </div>
          )}
        </motion.div>
      </section>

      {/* Filter & Search Bar */}
      <section className="py-6 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Category Filter Controls */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter articles by category">
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'text-white shadow-xs'
                      : 'btn-brand-secondary bg-[#F8F9FB] text-[#171717] border border-[#E7E7E7]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="blog-category-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#E50914] rounded-lg"
                    />
                  )}
                  <span className="relative z-10">
                    {category === 'All' ? `All Articles (${blogs.length})` : category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-72">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics or keywords..."
              className="w-full px-4 py-2 rounded-lg border border-[#E7E7E7] bg-white text-sm text-[#171717] placeholder:text-[#626262] focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[40px]"
            />
          </div>

        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 border border-[#E7E7E7] rounded-2xl bg-[#F8F9FB] space-y-3">
              <p className="text-base font-bold text-[#171717]">No matching articles found</p>
              <p className="text-sm text-[#626262]">
                Try clearing your search term or selecting another category.
              </p>
              <button
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="btn-brand-dark mt-2 px-4 py-2 bg-[#171717] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              {filteredPosts.map((post, idx) => {
                const hasThumbnail =
                  isSafeBlogImageUrl(post.image) && !brokenImages[`card:${post.id}:${post.image}`];
                return (
                  <motion.article
                    layout
                    key={post.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }}
                    className="bg-white border border-[#E7E7E7] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 flex flex-col group"
                  >
                    {hasThumbnail && (
                      <Link
                        to={`/blog/${post.slug}`}
                        className="aspect-[16/9] w-full overflow-hidden bg-[#F8F9FB] border-b border-[#E7E7E7] block cursor-pointer focus:outline-none"
                        aria-label={`Read ${post.title}`}
                      >
                        <img
                          src={post.image}
                          alt={post.imageAlt || post.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => markImageBroken(`card:${post.id}:${post.image}`)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] block"
                        />
                      </Link>
                    )}

                    <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                      <div>
                        {/* Quiet Unboxed Metadata */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#626262] mb-3">
                          <span className="font-bold text-[#E50914] uppercase tracking-wider">
                            {post.category}
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                        </div>

                        <h2 className="text-lg sm:text-xl font-bold text-[#171717] group-hover:text-[#E50914] transition-colors leading-snug mb-3">
                          <Link
                            to={`/blog/${post.slug}`}
                            className="text-left cursor-pointer focus:outline-none focus-visible:underline"
                          >
                            {String(idx + 1).padStart(2, '0')}. {post.title}
                          </Link>
                        </h2>

                        <p className="text-xs sm:text-sm text-[#626262] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E7E7E7] flex items-center justify-between">
                        <span className="text-xs text-[#626262] font-medium">{post.readTime}</span>
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors cursor-pointer"
                        >
                          <span>Read Article</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20 bg-[#171717] text-white">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {blogContent.ctaEyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {blogContent.ctaHeading}
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-lg mx-auto leading-relaxed">
            {blogContent.ctaSubtitle}
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="btn-brand-primary inline-block bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg cursor-pointer"
            >
              {blogContent.ctaButtonLabel}
            </Link>
          </div>
        </Reveal>
      </section>

    </div>
  );
};
