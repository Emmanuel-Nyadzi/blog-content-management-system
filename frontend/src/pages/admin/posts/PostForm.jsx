import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, Eye } from 'lucide-react';
import { postService } from '@/services/postService';
import { categoryService } from '@/services/categoryService';
import { mediaService } from '@/services/mediaService';
import { getErrorMessage } from '@/utils/helpers';
import Spinner from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

export default function PostForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [categories, setCategories] = useState([]);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [tags, setTags] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      status: 'draft',
      is_featured: false,
      allow_comments: true,
    },
  });

  const currentStatus = watch('status');

  useEffect(() => {
    Promise.all([
      categoryService.list(),
      mediaService.list({ per_page: 50 }),
    ]).then(([cats, med]) => {
      setCategories(cats);
      setMedia(med.data || []);
    });

    if (isEditing) {
      postService.adminGet(id).then((post) => {
        reset({
          title:             post.title,
          content:           post.content,
          excerpt:           post.excerpt || '',
          category_id:       post.category?.id || '',
          featured_image_id: post.featured_image?.id || '',
          status:            post.status,
          is_featured:       post.is_featured,
          allow_comments:    post.allow_comments,
          meta_title:        post.meta_title || '',
          meta_description:  post.meta_description || '',
          meta_keywords:     post.meta_keywords || '',
          published_at:      post.published_at ? post.published_at.slice(0, 16) : '',
        });
        setTags(post.tags?.map((t) => t.name).join(', ') || '');
        setLoading(false);
      });
    }
  }, [id]);

  const onSubmit = async (data) => {
    setSaving(true);
    const payload = {
      ...data,
      tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      category_id:       data.category_id || null,
      featured_image_id: data.featured_image_id || null,
    };

    try {
      if (isEditing) {
        await postService.update(id, payload);
        toast.success('Post updated.');
      } else {
        await postService.create(payload);
        toast.success('Post created.');
        navigate('/admin/posts');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullPage />;

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>{isEditing ? 'Edit Post' : 'New Post'}</h1>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleSubmit((d) => onSubmit({ ...d, status: 'draft' }))}
            disabled={saving}
          >
            Save Draft
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit(onSubmit)}
            disabled={saving}
          >
            <Save size={15} /> {saving ? 'Saving…' : 'Publish'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="post-form">
        <div className="post-form-main">
          {/* Title */}
          <div className="form-group">
            <input
              type="text"
              placeholder="Post title…"
              className={`post-title-input ${errors.title ? 'input-error' : ''}`}
              {...register('title', { required: 'Title is required.' })}
            />
            {errors.title && <span className="field-error">{errors.title.message}</span>}
          </div>

          {/* Excerpt */}
          <div className="form-group">
            <label>Excerpt</label>
            <textarea
              rows={2}
              placeholder="Brief summary of the post…"
              {...register('excerpt')}
            />
          </div>

          {/* Content */}
          <div className="form-group">
            <label>Content *</label>
            <textarea
              rows={20}
              placeholder="Write your post content here… (HTML supported)"
              className={`content-editor ${errors.content ? 'input-error' : ''}`}
              {...register('content', { required: 'Content is required.' })}
            />
            {errors.content && <span className="field-error">{errors.content.message}</span>}
          </div>

          {/* Tags */}
          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              placeholder="technology, design, react (comma-separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* SEO */}
          <details className="seo-section">
            <summary>SEO Settings</summary>
            <div className="seo-fields">
              <div className="form-group">
                <label>Meta Title</label>
                <input type="text" {...register('meta_title')} placeholder="SEO title (max 160 chars)" />
              </div>
              <div className="form-group">
                <label>Meta Description</label>
                <textarea rows={2} {...register('meta_description')} placeholder="SEO description…" />
              </div>
              <div className="form-group">
                <label>Meta Keywords</label>
                <input type="text" {...register('meta_keywords')} placeholder="keyword1, keyword2" />
              </div>
            </div>
          </details>
        </div>

        {/* Sidebar */}
        <div className="post-form-sidebar">
          {/* Status */}
          <div className="sidebar-card">
            <h3>Publish</h3>
            <div className="form-group">
              <label>Status</label>
              <select {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            {currentStatus === 'scheduled' && (
              <div className="form-group">
                <label>Publish Date</label>
                <input type="datetime-local" {...register('published_at')} />
              </div>
            )}
            <label className="checkbox-label">
              <input type="checkbox" {...register('is_featured')} />
              Featured post
            </label>
            <label className="checkbox-label">
              <input type="checkbox" {...register('allow_comments')} />
              Allow comments
            </label>
          </div>

          {/* Category */}
          <div className="sidebar-card">
            <h3>Category</h3>
            <select {...register('category_id')}>
              <option value="">— No category —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Featured Image */}
          <div className="sidebar-card">
            <h3>Featured Image</h3>
            <select {...register('featured_image_id')}>
              <option value="">— None —</option>
              {media.map((m) => (
                <option key={m.id} value={m.id}>{m.original_filename}</option>
              ))}
            </select>
            <div className="mt-2">
              <a href="/admin/media" className="link-sm">Manage media →</a>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
