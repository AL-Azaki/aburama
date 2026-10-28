import { useState, useEffect, useRef, useMemo } from 'react';
import { Plus, RefreshCw, Image as ImageIcon, Trash2, ArrowUp, ArrowDown, MapPin, Star, UploadCloud, X, Video, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { ApiClient, getImageUrl } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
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

function ProjectCard({ project, onEdit, onDelete }: { project: Project; onEdit: (p: Project) => void; onDelete: (id: number) => void }) {
  const { t } = useTranslation();
  
  const images = [...(project.images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const primaryImage = images.find(i => i.is_primary) || images[0];
  
  // Normalized media array: images + video if exists
  const mediaItems: { type: 'image' | 'video'; url: string }[] = [];
  
  if (primaryImage) {
    mediaItems.push({ type: 'image', url: primaryImage.url || getImageUrl(primaryImage.image_path) });
  } else if (project.image_path) {
    mediaItems.push({ type: 'image', url: getImageUrl(project.image_path) });
  }

  const activeMedia = mediaItems[0];
  const additionalImagesCount = images.length > 1 ? images.length - 1 : 0;

  return (
    <div className="bg-white/40 dark:bg-gray-800/40 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col">
      <div className="h-56 bg-gray-100 dark:bg-gray-900 relative overflow-hidden group/media flex items-center justify-center">
        {activeMedia ? (
          activeMedia.type === 'video' ? (
            <video src={activeMedia.url} controls playsInline className="w-full h-full object-contain bg-black" />
          ) : (
            <img src={activeMedia.url} alt={project.title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform group-hover/media:scale-105" />
          )
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
            <ImageIcon className="w-10 h-10 mb-3" />
          </div>
        )}
        
        {additionalImagesCount > 0 && (
          <div className="absolute bottom-3 end-3 bg-black/60 text-white text-xs font-bold px-2.5 py-1 rounded-md z-20 pointer-events-none">
            {t('admin.projects.card.imagesCount', { count: project.images ? project.images.length - 1 : 0 })}
          </div>
        )}

        <div className="absolute top-4 end-4 z-10 pointer-events-none">
          <Badge variant="primary">{project.category}</Badge>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        {project.location_district && (
          <div className="flex items-center gap-1.5 text-xs text-amber-600 font-bold mb-2">
            <MapPin className="w-3.5 h-3.5" /><span>{project.location_district}</span>
          </div>
        )}
        <h3 className="font-extrabold text-xl mb-3 text-gray-900 dark:text-white">{project.title}</h3>
        <p className="text-gray-500 text-sm line-clamp-3 leading-relaxed flex-1">{project.description}</p>

        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-gray-100 dark:border-gray-700/50">
          <Button variant="outline" onClick={() => onEdit(project)} className="flex-1 !bg-blue-50 !text-blue-600 dark:!bg-blue-900/20 text-sm">
            {t('admin.projects.card.editBtn')}
          </Button>
          <Button variant="outline" onClick={() => onDelete(project.id)} className="flex-1 !bg-red-50 !text-red-600 dark:!bg-red-900/20 text-sm">
            {t('admin.projects.card.deleteBtn')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProjects() {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
    return projects.filter(p => {
      const q = searchQuery.toLowerCase();
      return p.title?.toLowerCase().includes(q) ||
             p.category?.toLowerCase().includes(q) ||
             p.location_district?.toLowerCase().includes(q);
    });
  }, [projects, searchQuery]);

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
    // Standard data-fetching on mount. Disabling these rules as this is the intended behavior without suspense.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      formImages.forEach(img => {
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
      setProjects(projects.filter(p => p.id !== deleteConfirmId));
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
      const newImages: FormImage[] = newFiles.map(file => ({
        file,
        previewUrl: URL.createObjectURL(file),
        is_primary: false,
        sort_order: 0
      }));

      setFormImages(prev => {
        const combined = [...prev, ...newImages];
        if (combined.length > 0 && !combined.some(img => img.is_primary)) {
          combined[0].is_primary = true;
        }
        return combined.map((img, i) => ({ ...img, sort_order: i }));
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFormImages(prev => {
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
    setActiveGalleryIndex(prev => {
      if (prev === index && prev > 0) return prev - 1;
      if (prev > index) return prev - 1;
      return prev;
    });
  };

  const setPrimaryImage = (index: number) => {
    setFormImages(prev => prev.map((img, i) => ({
      ...img,
      is_primary: i === index
    })));
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === formImages.length - 1)) return;
    setFormImages(prev => {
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
        const initialProject = projects.find(p => p.id === editingId);
        if (initialProject && initialProject.images) {
          const formImageIds = formImages.map(img => img.id).filter(id => id !== undefined);
          initialProject.images.forEach(img => {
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
        const res = await ApiClient.post(`/projects/${editingId}`, data, { headers: { 'Content-Type': 'multipart/form-data' }});
        toast.success(res.message || t('admin.projects.success.updated'));
      } else {
        const res = await ApiClient.post('/projects', data, { headers: { 'Content-Type': 'multipart/form-data' }});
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

    const isVideoFile = !!project.video_path || (project.video_url && (
      project.video_url.startsWith('/storage') ||
      project.video_url.includes('/videos/') ||
      project.video_url.endsWith('.mp4') ||
      project.video_url.endsWith('.mov') ||
      project.video_url.endsWith('.webm')
    ));

    setUploadModes({ video: isVideoFile ? 'file' : 'link' });

    let mappedImages: FormImage[] = [];

    if (project.images && project.images.length > 0) {
      mappedImages = project.images.map(img => ({
        id: img.id,
        previewUrl: img.url || getImageUrl(img.image_path),
        is_primary: !!img.is_primary,
        sort_order: img.sort_order || 0
      })).sort((a, b) => a.sort_order - b.sort_order);
    } else if (project.image_path) {
      mappedImages = [{
        previewUrl: getImageUrl(project.image_path),
        is_primary: true,
        sort_order: 0
      }];
    }
    
    setFormImages(mappedImages);
    const primaryIndex = mappedImages.findIndex(img => img.is_primary);
    setActiveGalleryIndex(primaryIndex >= 0 ? primaryIndex : 0);

    setEditingId(project.id);
    setActiveTab('basic');
    setShowForm(true);
  };

  const resetAndCloseForm = () => {
    formImages.forEach(img => {
      if (img.file && img.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(img.previewUrl);
      }
    });

    setShowForm(false);
    setEditingId(null);
    setSlugEdited(false);
    setActiveTab('basic');
    setFormData({
      title: '', slug: '', category: PORTFOLIO_CATEGORIES[0].key,
      location_district: '', description: '', duration: '', video_url: '', video_path: '',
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
    <div>
      <Helmet>
        <title>{t('admin.projects.title')} | {t('admin.dashboard', 'Admin Dashboard')}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <AdminPageHeader
        title={t('admin.projects.title')}
        description={t('admin.projects.subtitle')}
        actions={
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={fetchProjects} className="flex-1 sm:flex-none">
              <RefreshCw className="w-4 h-4 mr-2" />
              {t('admin.projects.refreshBtn')}
            </Button>
            <Button variant="primary" onClick={() => { resetAndCloseForm(); setShowForm(true); }} className="flex-1 sm:flex-none">
              <Plus className="w-4 h-4 mr-2" />
              {t('admin.projects.addBtn')}
            </Button>
          </div>
        }
      />

      {projects.length > 0 && (
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute end-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('admin.projects.searchPlaceholder')}
              className="ps-4 pe-11 py-3 w-full"
            />
          </div>
        </div>
      )}

      <Modal open={showForm} onClose={resetAndCloseForm} size="xl">
        <Modal.Header onClose={resetAndCloseForm}>{editingId ? t('admin.projects.editProject') : t('admin.projects.addProject')}</Modal.Header>
        <Modal.Body className="p-6 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-700 pb-4 mb-6">
            <button type="button" onClick={() => setActiveTab('basic')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'basic' ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>{t('admin.projects.tabs.basic')}</button>
            <button type="button" onClick={() => setActiveTab('media')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'media' ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>{t('admin.projects.tabs.media')}</button>
          </div>

          <form id="projectForm" onSubmit={handleSubmit} className="space-y-6">
            <div className={activeTab === 'basic' ? 'space-y-5 block' : 'hidden'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{t('admin.projects.form.titleLabel')}</label>
                  <Input required type="text" value={formData.title} onChange={e => {
                    const newTitle = e.target.value;
                    if (!slugEdited) {
                      setFormData({ ...formData, title: newTitle, slug: newTitle.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/(^-|-$)/g, '') });
                    } else {
                      setFormData({ ...formData, title: newTitle });
                    }
                  }} placeholder={t('admin.projects.form.titlePlaceholder')} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{t('admin.projects.form.categoryLabel')}</label>
                  <select required value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl outline-none">
                    {PORTFOLIO_CATEGORIES.map(cat => (
                      <option key={cat.key} value={cat.key}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{t('admin.projects.form.slugLabel')}</label>
                  <Input required type="text" value={formData.slug} onChange={e => { setSlugEdited(true); setFormData({ ...formData, slug: e.target.value }); }} dir="ltr" />
                </div>
                <div>
                  <LocationPicker id="project-location" value={formData.location_district} onChange={val => setFormData({ ...formData, location_district: val })} required={false} label={t('admin.projects.form.locationLabel')} compact />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{t('admin.projects.form.durationLabel')}</label>
                  <Input type="text" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{t('admin.projects.form.descriptionLabel')}</label>
                <Textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={4} />
              </div>
            </div>

            <div className={activeTab === 'media' ? 'space-y-6 block' : 'hidden'}>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-2xl border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
                    <ImageIcon className="w-5 h-5 mr-2 text-amber-500" />
                    {t('admin.projects.form.mediaTitle')}
                  </h3>
                  <Button type="button" variant="primary" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <UploadCloud className="w-4 h-4 mr-2" />
                    {t('admin.projects.form.addImagesBtn')}
                  </Button>
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} multiple accept="image/jpeg,image/png,image/webp" className="hidden" />
                </div>

                {formImages.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">{t('admin.projects.form.emptyImagesTitle')}</p>
                    <p className="text-sm text-gray-400 mt-1">{t('admin.projects.form.emptyImagesDesc')}</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="relative w-full aspect-video md:aspect-[16/9] bg-gray-100 dark:bg-gray-900 rounded-2xl overflow-hidden group border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                      <img src={formImages[activeGalleryIndex]?.previewUrl} alt={`Gallery view`} className="w-full h-full object-contain" />
                      
                      {formImages.length > 1 && (
                        <>
                          <button type="button" onClick={(e) => { e.preventDefault(); setActiveGalleryIndex(prev => prev === 0 ? formImages.length - 1 : prev - 1); }} className="absolute end-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-amber-500 z-10"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
                          <button type="button" onClick={(e) => { e.preventDefault(); setActiveGalleryIndex(prev => prev === formImages.length - 1 ? 0 : prev + 1); }} className="absolute start-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-amber-500 z-10"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
                        </>
                      )}
                      
                      <div className="absolute top-4 start-4 bg-black/60 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">{String(activeGalleryIndex + 1).padStart(2, '0')} / {String(formImages.length).padStart(2, '0')}</div>
                      {formImages[activeGalleryIndex]?.is_primary && (
                        <div className="absolute top-4 end-4 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">{t('admin.projects.form.primaryImage')}</div>
                      )}
                    </div>

                    <div className="flex gap-3 overflow-x-auto pb-2 px-1">
                      {formImages.map((img, index) => (
                        <div key={index} className={`relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer group ${activeGalleryIndex === index ? 'border-amber-500' : 'border-transparent'}`} onClick={() => setActiveGalleryIndex(index)}>
                          <img src={img.previewUrl} className="w-full h-full object-cover" />
                          <div className={`absolute inset-0 bg-black/50 transition-opacity flex flex-col justify-between p-1.5 ${activeGalleryIndex === index ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                            <div className="flex justify-between">
                              <button type="button" onClick={(e) => { e.stopPropagation(); setPrimaryImage(index); }} aria-label="Set primary" className={`p-1 rounded ${img.is_primary ? 'bg-amber-500 text-white' : 'bg-white/80 text-gray-800'}`}><Star className="w-3 h-3" /></button>
                              <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(index); }} aria-label="Delete image" className="p-1 rounded bg-red-500/80 text-white"><X className="w-3 h-3" /></button>
                            </div>
                            <div className="flex justify-center gap-1.5">
                              <button type="button" onClick={(e) => { e.stopPropagation(); moveImage(index, 'up'); }} aria-label="Move up" disabled={index===0} className="p-1 rounded bg-black/60 text-white"><ArrowUp className="w-3 h-3" /></button>
                              <button type="button" onClick={(e) => { e.stopPropagation(); moveImage(index, 'down'); }} aria-label="Move down" disabled={index===formImages.length-1} className="p-1 rounded bg-black/60 text-white"><ArrowDown className="w-3 h-3" /></button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Video Section */}
              <div className="bg-gray-50 dark:bg-gray-800/60 p-5 rounded-2xl border border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                  <label className="text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                    <Video className="w-5 h-5 text-amber-500" />
                    <span>{t('admin.projects.form.videoTitle')}</span>
                  </label>
                  <div className="flex gap-1 bg-white dark:bg-gray-900 p-1 rounded-xl">
                    <button type="button" onClick={() => setUploadModes({ ...uploadModes, video: 'file' })} className={`px-3 py-1 text-xs font-bold rounded-lg ${uploadModes.video === 'file' ? 'bg-amber-500 text-white' : 'text-gray-500'}`}>{t('admin.projects.form.videoUploadFile')}</button>
                    <button type="button" onClick={() => setUploadModes({ ...uploadModes, video: 'link' })} className={`px-3 py-1 text-xs font-bold rounded-lg ${uploadModes.video === 'link' ? 'bg-amber-500 text-white' : 'text-gray-500'}`}>{t('admin.projects.form.videoExternalLink')}</button>
                  </div>
                </div>

                {uploadModes.video === 'file' ? (
                  <div>
                    {videoFile || (formData.video_path && uploadModes.video === 'file') || (formData.video_url && uploadModes.video === 'file') ? (
                      <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold truncate">{videoFile ? videoFile.name : t('admin.projects.form.videoSaved')}</span>
                          <div className="flex items-center gap-2">
                            <label className="px-3 py-1.5 text-xs font-bold bg-gray-100 rounded-xl cursor-pointer">{t('admin.projects.form.videoReplace')}<input type="file" accept="video/*" onChange={e => setVideoFile(e.target.files?.[0] || null)} className="hidden" /></label>
                            <button type="button" aria-label="Delete video" onClick={() => { setVideoFile(null); setFormData({ ...formData, video_path: '', video_url: '' }); }} className="p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                        <div className="relative rounded-xl overflow-hidden bg-black max-h-64 flex items-center justify-center">
                          <video src={videoFile ? URL.createObjectURL(videoFile) : (formData.video_path || formData.video_url || '')} controls className="w-full max-h-64 object-contain" />
                        </div>
                      </div>
                    ) : (
                      <div onDragOver={e => { e.preventDefault(); setDragOverField('video'); }} onDragLeave={() => setDragOverField(null)} onDrop={e => handleDropFile(e, 'video')} className={`relative border-2 border-dashed rounded-2xl p-8 text-center ${dragOverField === 'video' ? 'border-amber-500 bg-amber-50' : 'border-gray-300'}`}>
                        <input type="file" accept="video/*" onChange={e => setVideoFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-3"><UploadCloud className="w-7 h-7" /></div>
                        <p className="text-sm font-bold">{t('admin.projects.form.videoDragDrop')}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <Input type="url" value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} placeholder={t('admin.projects.form.videoUrlPlaceholder')} dir="ltr" />
                )}
              </div>
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-3 w-full">
            <Button variant="outline" onClick={resetAndCloseForm}>{t('admin.projects.form.cancelBtn')}</Button>
            <Button type="submit" form="projectForm" loading={submitting}>{editingId ? t('admin.projects.form.saveChangesBtn') : t('admin.projects.form.submitBtn')}</Button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal open={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} size="sm">
        <Modal.Body className="text-center pt-8">
          <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
            <Trash2 className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold mb-2">{t('admin.projects.deleteConfirm.title')}</h3>
          <p className="text-gray-500 mb-8">{t('admin.projects.deleteConfirm.desc')}</p>
          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>{t('admin.projects.form.cancelBtn')}</Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>{t('admin.projects.deleteConfirm.confirmBtn')}</Button>
          </div>
        </Modal.Body>
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          return <ProjectCard key={project.id} project={project} onEdit={handleEdit} onDelete={setDeleteConfirmId} />;
        })}
        {!loading && filteredProjects.length === 0 && (
          <div className="col-span-full">
            <EmptyState title={searchQuery ? t('admin.projects.emptySearch') : t('admin.projects.empty')} variant="no-data" />
          </div>
        )}
      </div>
    </div>
  );
}
