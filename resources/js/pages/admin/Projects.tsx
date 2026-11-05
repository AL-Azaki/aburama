import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Plus,
  RefreshCw,
  Image as ImageIcon,
  Trash2,
  ArrowUp,
  ArrowDown,
  MapPin,
  Star,
  UploadCloud,
  X,
  Video,
  Search,
  Briefcase,
  Clock,
  Edit3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { ApiClient, getImageUrl } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import LocationPicker from '../../components/common/LocationPicker';
import { PORTFOLIO_CATEGORIES } from '../../data/portfolioCaseStudies';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

interface ProjectImage {
  id: number;
  image_path: string;
  url?: string;
  sort_order: number;
  is_primary: boolean;
}

interface Project {
  id: number;
  slug?: string;
  title: string;
  category: string;
  location_district?: string;
  image_path: string | null;
  raw_image_path?: string | null;
  description: string;
  duration?: string;
  video_url?: string | null;
  video_path?: string | null;
  raw_video_path?: string | null;
  updated_at?: string;
  images?: ProjectImage[];
}

interface FormImage {
  id?: number;
  file?: File;
  previewUrl: string;
  is_primary: boolean;
  sort_order: number;
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit: (p: Project) => void;
  onDelete: (id: number) => void;
}) {
  const { t } = useTranslation();

  const images = [...(project.images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const primaryImage = images.find((i) => i.is_primary) || images[0];

  const mediaItems: { type: 'image' | 'video'; url: string }[] = [];

  if (primaryImage) {
    mediaItems.push({ type: 'image', url: primaryImage.url || getImageUrl(primaryImage.image_path) });
  } else if (project.image_path) {
    mediaItems.push({ type: 'image', url: getImageUrl(project.image_path) });
  }

  const activeMedia = mediaItems[0];
  const additionalImagesCount = images.length > 1 ? images.length - 1 : 0;
  const hasVideo = !!(project.video_url || project.video_path);

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all overflow-hidden flex flex-col">
      <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-950 relative overflow-hidden flex items-center justify-center border-b border-slate-100 dark:border-slate-800/80">
        {activeMedia ? (
          activeMedia.type === 'video' ? (
            <video src={activeMedia.url} controls playsInline className="w-full h-full object-contain bg-black" />
          ) : (
            <img
              src={activeMedia.url}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
            <ImageIcon className="w-9 h-9 mb-2 stroke-[1.5]" />
          </div>
        )}

        <div className="absolute top-3 start-3 z-10 pointer-events-none flex flex-wrap gap-1.5">
          <Badge variant="primary" size="sm" className="shadow-xs backdrop-blur-md bg-white/90 dark:bg-slate-900/90">
            {project.category}
          </Badge>
        </div>

        <div className="absolute bottom-2.5 end-2.5 z-10 pointer-events-none flex items-center gap-1.5">
          {hasVideo && (
            <span className="inline-flex items-center gap-1 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
              <Video className="w-3 h-3 text-teal-400" />
            </span>
          )}
          {additionalImagesCount > 0 && (
            <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
              {t('admin.projects.card.imagesCount', { count: project.images ? project.images.length - 1 : 0 })}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
          {project.location_district && (
            <span className="inline-flex items-center gap-1 font-medium text-teal-600 dark:text-teal-400">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{project.location_district}</span>
            </span>
          )}
          {project.duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>{project.duration}</span>
            </span>
          )}
        </div>

        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
          {project.title}
        </h3>

        <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 leading-relaxed flex-1">
          {project.description}
        </p>

        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(project)}
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            className="flex-1"
          >
            {t('admin.projects.card.editBtn')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(project.id)}
            className="flex-none text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-900/60"
            aria-label={t('admin.projects.card.deleteBtn')}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProjects() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'basic' | 'media'>('basic');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: PORTFOLIO_CATEGORIES[0].key,
    location_district: '',
    description: '',
    duration: '',
    video_url: '',
    video_path: '',
  });

  const [formImages, setFormImages] = useState<FormImage[]>([]);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadModes, setUploadModes] = useState<{ video: 'link' | 'file' }>({ video: 'link' });
  const [dragOverField, setDragOverField] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.location_district?.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [projects, searchQuery, categoryFilter]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.get<Project[]>('/projects');
      setProjects(res.data);
    } catch (error) {
      console.error('Failed to fetch projects', error);
      toast.error(t('admin.projects.errors.fetchFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      formImages.forEach((img) => {
        if (img.file && img.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(img.previewUrl);
        }
      });
      if (videoFile) {
        URL.revokeObjectURL(URL.createObjectURL(videoFile));
      }
    };
  }, [formImages, videoFile]);

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      const res = await ApiClient.delete(`/projects/${deleteConfirmId}`);
      setProjects(projects.filter((p) => p.id !== deleteConfirmId));
      toast.success(res.message || t('admin.projects.success.deleted'));
    } catch (error) {
      console.error('Failed to delete project', error);
      toast.error(t('admin.projects.errors.deleteFailed'));
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const newImages: FormImage[] = newFiles.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        is_primary: false,
        sort_order: 0,
      }));

      setFormImages((prev) => {
        const combined = [...prev, ...newImages];
        if (combined.length > 0 && !combined.some((img) => img.is_primary)) {
          combined[0].is_primary = true;
        }
        return combined.map((img, i) => ({ ...img, sort_order: i }));
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFormImages((prev) => {
      const newImages = [...prev];
      const removed = newImages.splice(index, 1)[0];

      if (removed.file && removed.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      if (removed.is_primary && newImages.length > 0) {
        newImages[0].is_primary = true;
      }

      return newImages.map((img, i) => ({ ...img, sort_order: i }));
    });
    setActiveGalleryIndex((prev) => {
      if (prev === index && prev > 0) return prev - 1;
      if (prev > index) return prev - 1;
      return prev;
    });
  };

  const setPrimaryImage = (index: number) => {
    setFormImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        is_primary: i === index,
      }))
    );
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === formImages.length - 1)) return;
    setFormImages((prev) => {
      const newImages = [...prev];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = newImages[index];
      newImages[index] = newImages[swapIndex];
      newImages[swapIndex] = temp;
      return newImages.map((img, i) => ({ ...img, sort_order: i }));
    });
  };

  const handleDropFile = (e: React.DragEvent, field: 'video') => {
    e.preventDefault();
    setDragOverField(null);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (field === 'video') setVideoFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('category', formData.category.trim());
      data.append('description', formData.description.trim());
      data.append('slug', formData.slug.trim());

      if (formData.location_district.trim()) {
        data.append('location_district', formData.location_district.trim());
      }
      if (formData.duration.trim()) {
        data.append('duration', formData.duration.trim());
      }

      if (uploadModes.video === 'file') {
        if (videoFile) data.append('video', videoFile);
        else if (editingId && !formData.video_path) data.append('video_path', '');
        if (formData.video_url !== undefined) data.append('video_url', formData.video_url.trim());
      } else {
        data.append('video_url', formData.video_url.trim());
        if (editingId && !formData.video_path) data.append('video_path', '');
      }

      let fileCounter = 0;
      let primaryNewIndex: number | null = null;
      let primaryId: string | null = null;
      const deletedImages: number[] = [];

      if (editingId) {
        const initialProject = projects.find((p) => p.id === editingId);
        if (initialProject && initialProject.images) {
          const formImageIds = formImages.map((img) => img.id).filter((id) => id !== undefined);
          initialProject.images.forEach((img) => {
            if (!formImageIds.includes(img.id)) {
              deletedImages.push(img.id);
            }
          });
        }
      }

      formImages.forEach((img) => {
        if (img.is_primary) {
          if (img.id) {
            primaryId = img.id.toString();
          } else {
            primaryNewIndex = fileCounter;
          }
        }
        if (!img.id && img.file) {
          data.append(`images[${fileCounter}]`, img.file);
          fileCounter++;
        }
      });

      if (primaryNewIndex !== null) data.append('primary_image_index', String(primaryNewIndex));
      if (primaryId) data.append('primary_image_id', primaryId);
      deletedImages.forEach((id, idx) => data.append(`deleted_images[${idx}]`, id.toString()));

      if (editingId) {
        data.append('_method', 'PUT');
        const res = await ApiClient.post(`/projects/${editingId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(res.message || t('admin.projects.success.updated'));
      } else {
        const res = await ApiClient.post('/projects', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(res.message || t('admin.projects.success.added'));
      }

      resetAndCloseForm();
      fetchProjects();
    } catch (error: unknown) {
      console.error('Failed to save project', error);
      toast.error((error as { message?: string })?.message || t('admin.projects.errors.saveFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (project: Project) => {
    setFormData({
      title: project.title || '',
      slug: project.slug || '',
      category: project.category || PORTFOLIO_CATEGORIES[0].key,
      location_district: project.location_district || '',
      description: project.description || '',
      duration: project.duration || '',
      video_url: project.video_url || '',
      video_path: project.raw_video_path || project.video_path || '',
    });
    setSlugEdited(!!project.slug);

    const isVideoFile =
      !!project.video_path ||
      (project.video_url &&
        (project.video_url.startsWith('/storage') ||
          project.video_url.includes('/videos/') ||
          project.video_url.endsWith('.mp4') ||
          project.video_url.endsWith('.mov') ||
          project.video_url.endsWith('.webm')));

    setUploadModes({ video: isVideoFile ? 'file' : 'link' });

    let mappedImages: FormImage[] = [];

    if (project.images && project.images.length > 0) {
      mappedImages = project.images
        .map((img) => ({
          id: img.id,
          previewUrl: img.url || getImageUrl(img.image_path),
          is_primary: !!img.is_primary,
          sort_order: img.sort_order || 0,
        }))
        .sort((a, b) => a.sort_order - b.sort_order);
    } else if (project.image_path) {
      mappedImages = [
        {
          previewUrl: getImageUrl(project.image_path),
          is_primary: true,
          sort_order: 0,
        },
      ];
    }

    setFormImages(mappedImages);
    const primaryIndex = mappedImages.findIndex((img) => img.is_primary);
    setActiveGalleryIndex(primaryIndex >= 0 ? primaryIndex : 0);

    setEditingId(project.id);
    setActiveTab('basic');
    setShowForm(true);
  };

  const resetAndCloseForm = () => {
    formImages.forEach((img) => {
      if (img.file && img.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(img.previewUrl);
      }
    });

    setShowForm(false);
    setEditingId(null);
    setSlugEdited(false);
    setActiveTab('basic');
    setFormData({
      title: '',
      slug: '',
      category: PORTFOLIO_CATEGORIES[0].key,
      location_district: '',
      description: '',
      duration: '',
      video_url: '',
      video_path: '',
    });
    setVideoFile(null);
    setFormImages([]);
    setUploadModes({ video: 'link' });
  };

  if (loading && projects.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader usage="centered" size="lg" color="primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>
          {t('admin.projects.title')} | {t('admin.dashboard', 'Admin Dashboard')}
        </title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.projects.title')}
        description={t('admin.projects.subtitle')}
        icon={<Briefcase className="w-5 h-5" />}
        badge={<Badge variant="default">{projects.length}</Badge>}
        actions={
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchProjects}
              leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
              className="flex-1 sm:flex-none"
            >
              {t('admin.projects.refreshBtn')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                resetAndCloseForm();
                setShowForm(true);
              }}
              leftIcon={<Plus className="w-4 h-4" />}
              className="flex-1 sm:flex-none"
            >
              {t('admin.projects.addBtn')}
            </Button>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      {(projects.length > 0 || searchQuery) && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 admin-scroll">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === 'ALL'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
              }`}
            >
              {isRtl ? 'الكل' : 'All'} ({projects.length})
            </button>
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const count = projects.filter((p) => p.category === cat.key).length;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategoryFilter(cat.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    categoryFilter === cat.key
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-72 shrink-0">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('admin.projects.searchPlaceholder')}
              leftIcon={<Search className="w-4 h-4" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : undefined
              }
            />
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      <Modal open={showForm} onClose={resetAndCloseForm} size="2xl">
        <Modal.Header onClose={resetAndCloseForm}>
          {editingId ? t('admin.projects.editProject') : t('admin.projects.addProject')}
        </Modal.Header>
        <Modal.Body className="p-6 max-h-[75vh] overflow-y-auto admin-scroll">
          <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mb-6 w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('basic')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'basic'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('admin.projects.tabs.basic')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('media')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'media'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{t('admin.projects.tabs.media')}</span>
              {formImages.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  {formImages.length}
                </span>
              )}
            </button>
          </div>

          <form id="projectForm" onSubmit={handleSubmit} className="space-y-6">
            <div className={activeTab === 'basic' ? 'space-y-5 block' : 'hidden'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  required
                  type="text"
                  label={t('admin.projects.form.titleLabel')}
                  value={formData.title}
                  onChange={(e) => {
                    const newTitle = e.target.value;
                    if (!slugEdited) {
                      setFormData({
                        ...formData,
                        title: newTitle,
                        slug: newTitle
                          .toLowerCase()
                          .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
                          .replace(/(^-|-$)/g, ''),
                      });
                    } else {
                      setFormData({ ...formData, title: newTitle });
                    }
                  }}
                  placeholder={t('admin.projects.form.titlePlaceholder')}
                />
                <Select
                  required
                  label={t('admin.projects.form.categoryLabel')}
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  options={PORTFOLIO_CATEGORIES.map((cat) => ({
                    value: cat.key,
                    label: cat.label,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  required
                  type="text"
                  label={t('admin.projects.form.slugLabel')}
                  value={formData.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setFormData({ ...formData, slug: e.target.value });
                  }}
                  dir="ltr"
                  className="font-mono text-xs"
                />
                <div>
                  <LocationPicker
                    id="project-location"
                    value={formData.location_district}
                    onChange={(val) => setFormData({ ...formData, location_district: val })}
                    required={false}
                    label={t('admin.projects.form.locationLabel')}
                    compact
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  type="text"
                  label={t('admin.projects.form.durationLabel')}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                />
              </div>

              <Textarea
                required
                label={t('admin.projects.form.descriptionLabel')}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
              />
            </div>

            <div className={activeTab === 'media' ? 'space-y-6 block' : 'hidden'}>
              <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>{t('admin.projects.form.mediaTitle')}</span>
                  </h3>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<UploadCloud className="w-4 h-4" />}
                  >
                    {t('admin.projects.form.addImagesBtn')}
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                  />
                </div>

                {formImages.length === 0 ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-500 rounded-xl cursor-pointer transition-colors bg-white/50 dark:bg-slate-900/40"
                  >
                    <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2.5 stroke-[1.5]" />
                    <p className="text-slate-700 dark:text-slate-300 text-sm font-semibold">
                      {t('admin.projects.form.emptyImagesTitle')}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t('admin.projects.form.emptyImagesDesc')}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden group border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                      <img
                        src={formImages[activeGalleryIndex]?.previewUrl}
                        alt="Gallery view"
                        className="w-full h-full object-contain"
                      />

                      {formImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setActiveGalleryIndex((prev) => (prev === 0 ? formImages.length - 1 : prev - 1));
                            }}
                            className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-teal-600 transition-colors z-10 cursor-pointer"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setActiveGalleryIndex((prev) => (prev === formImages.length - 1 ? 0 : prev + 1));
                            }}
                            className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-teal-600 transition-colors z-10 cursor-pointer"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}

                      <div className="absolute top-3 start-3 bg-slate-900/75 backdrop-blur-xs text-white text-xs font-mono font-semibold px-2.5 py-1 rounded-md z-10">
                        {String(activeGalleryIndex + 1).padStart(2, '0')} / {String(formImages.length).padStart(2, '0')}
                      </div>
                      {formImages[activeGalleryIndex]?.is_primary && (
                        <div className="absolute top-3 end-3 bg-teal-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md z-10 shadow-xs">
                          {t('admin.projects.form.primaryImage')}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 overflow-x-auto pb-2 px-0.5 admin-scroll">
                      {formImages.map((img, index) => (
                        <div
                          key={index}
                          className={`relative w-24 h-24 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer group ${
                            activeGalleryIndex === index
                              ? 'border-teal-600 ring-2 ring-teal-500/20'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                          onClick={() => setActiveGalleryIndex(index)}
                        >
                          <img src={img.previewUrl} alt="" className="w-full h-full object-cover" />
                          <div
                            className={`absolute inset-0 bg-slate-950/55 transition-opacity flex flex-col justify-between p-1.5 ${
                              activeGalleryIndex === index ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
                            }`}
                          >
                            <div className="flex justify-between">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPrimaryImage(index);
                                }}
                                aria-label="Set primary"
                                className={`p-1 rounded-md cursor-pointer ${
                                  img.is_primary
                                    ? 'bg-teal-600 text-white'
                                    : 'bg-white/90 text-slate-800 hover:bg-teal-600 hover:text-white'
                                }`}
                              >
                                <Star className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeImage(index);
                                }}
                                aria-label="Delete image"
                                className="p-1 rounded-md bg-red-600/90 text-white hover:bg-red-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveImage(index, 'up');
                                }}
                                aria-label="Move up"
                                disabled={index === 0}
                                className="p-1 rounded-md bg-slate-900/75 text-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveImage(index, 'down');
                                }}
                                aria-label="Move down"
                                disabled={index === formImages.length - 1}
                                className="p-1 rounded-md bg-slate-900/75 text-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Video Section */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                  <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>{t('admin.projects.form.videoTitle')}</span>
                  </label>
                  <div className="flex gap-1 bg-slate-200/70 dark:bg-slate-900 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setUploadModes({ ...uploadModes, video: 'file' })}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                        uploadModes.video === 'file'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t('admin.projects.form.videoUploadFile')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadModes({ ...uploadModes, video: 'link' })}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                        uploadModes.video === 'link'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t('admin.projects.form.videoExternalLink')}
                    </button>
                  </div>
                </div>

                {uploadModes.video === 'file' ? (
                  <div>
                    {videoFile ||
                    (formData.video_path && uploadModes.video === 'file') ||
                    (formData.video_url && uploadModes.video === 'file') ? (
                      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                            {videoFile ? videoFile.name : t('admin.projects.form.videoSaved')}
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                              {t('admin.projects.form.videoReplace')}
                              <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              aria-label="Delete video"
                              onClick={() => {
                                setVideoFile(null);
                                setFormData({ ...formData, video_path: '', video_url: '' });
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="relative rounded-lg overflow-hidden bg-black max-h-64 flex items-center justify-center">
                          <video
                            src={
                              videoFile
                                ? URL.createObjectURL(videoFile)
                                : formData.video_path || formData.video_url || ''
                            }
                            controls
                            className="w-full max-h-64 object-contain"
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverField('video');
                        }}
                        onDragLeave={() => setDragOverField(null)}
                        onDrop={(e) => handleDropFile(e, 'video')}
                        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                          dragOverField === 'video'
                            ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/20'
                            : 'border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/40'
                        }`}
                      >
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-2.5">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t('admin.projects.form.videoDragDrop')}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <Input
                    type="url"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    placeholder={t('admin.projects.form.videoUrlPlaceholder')}
                    dir="ltr"
                  />
                )}
              </div>
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-2.5 w-full">
            <Button variant="outline" onClick={resetAndCloseForm}>
              {t('admin.projects.form.cancelBtn')}
            </Button>
            <Button type="submit" form="projectForm" loading={submitting}>
              {editingId ? t('admin.projects.form.saveChangesBtn') : t('admin.projects.form.submitBtn')}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-6 pb-5">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl border border-red-200/60 dark:border-red-900/50 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            {t('admin.projects.deleteConfirm.title')}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{t('admin.projects.deleteConfirm.desc')}</p>
          <div className="flex gap-2.5 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>
              {t('admin.projects.form.cancelBtn')}
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              {t('admin.projects.deleteConfirm.confirmBtn')}
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} onEdit={handleEdit} onDelete={setDeleteConfirmId} />
        ))}
        {!loading && filteredProjects.length === 0 && (
          <div className="col-span-full">
            <EmptyState
              title={searchQuery || categoryFilter !== 'ALL' ? t('admin.projects.emptySearch') : t('admin.projects.empty')}
              variant={searchQuery || categoryFilter !== 'ALL' ? 'search' : 'no-data'}
              primaryAction={
                !searchQuery && categoryFilter === 'ALL'
                  ? {
                      label: t('admin.projects.addBtn'),
                      onClick: () => {
                        resetAndCloseForm();
                        setShowForm(true);
                      },
                    }
                  : undefined
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
