
'use client';

import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  ImagePlus,
  Loader2,
  X,
  Image as ImageIcon,
  Save,
  Heart,
  Search,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Item = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  notes: string | null;
  price: string | null;
  place_type: string | null;
  location_url: string | null;
  nichol_rating: number | null;
  shilvia_rating: number | null;
  published: boolean;
};

type Photo = {
  id: string;
  image_url: string;
  sort_order: number;
};

const emptyForm = {
  name: '',
  category: 'Food',
  description: '',
  notes: '',
  price: '',
  place_type: '',
  location_url: '',
  nichol_rating: '',
  shilvia_rating: '',
  published: false,
};

const fieldClass =
  'w-full rounded-xl border border-[#e9e5e7] bg-white px-4 py-3 text-sm text-[#303744] outline-none transition focus:border-[#d9829e] focus:ring-2 focus:ring-[#d9829e]/10';

const labelClass = 'mb-2 block text-sm font-semibold text-[#303744]';

export default function AdminItemsPage() {
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!active) return;

      if (!session) {
        router.replace('/admin/login');
        return;
      }

      await loadItems();
    }

    initialize();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (!session) router.replace('/admin/login');
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function loadItems() {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      alert(error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }

  async function loadPhotos(itemId: string) {
    const { data, error } = await supabase
      .from('item_photos')
      .select('id, image_url, sort_order')
      .eq('item_id', itemId)
      .order('sort_order', { ascending: true });

    if (error) {
      alert(error.message);
      setPhotos([]);
    } else {
      setPhotos(data || []);
    }
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setPhotos([]);
    setSelectedFiles([]);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function openEditForm(item: Item) {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      category: item.category || 'Food',
      description: item.description || '',
      notes: item.notes || '',
      price: item.price || '',
      place_type: item.place_type || '',
      location_url: item.location_url || '',
      nichol_rating: item.nichol_rating?.toString() || '',
      shilvia_rating: item.shilvia_rating?.toString() || '',
      published: item.published,
    });
    setSelectedFiles([]);
    setPhotos([]);
    setShowForm(true);

    await loadPhotos(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeForm() {
    if (saving || uploading) return;

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setPhotos([]);
    setSelectedFiles([]);
  }

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';

    if (!files.length) return;

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
    ];

    const invalid = files.find(
      (file) => !allowed.includes(file.type.toLowerCase())
    );

    if (invalid) {
      alert(`Format "${invalid.name}" tidak didukung.`);
      return;
    }

    const tooLarge = files.find((file) => file.size > 5 * 1024 * 1024);

    if (tooLarge) {
      alert(`Ukuran "${tooLarge.name}" lebih dari 5 MB.`);
      return;
    }

    setSelectedFiles((current) => [...current, ...files]);
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((current) =>
      current.filter((_, i) => i !== index)
    );
  }

  async function uploadPhotos(itemId: string, files: File[]) {
    if (!files.length) return;

    setUploading(true);

    let nextOrder =
      photos.length > 0
        ? Math.max(...photos.map((photo) => photo.sort_order)) + 1
        : 1;

    const errors: string[] = [];

    for (const file of files) {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9-_]/g, '-');

      const filePath =
        `${itemId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(filePath, file, {
          contentType: file.type || undefined,
          upsert: false,
        });

      if (uploadError) {
        errors.push(`${file.name}: ${uploadError.message}`);
        continue;
      }

      const { data: publicData } = supabase.storage
        .from('item-photos')
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from('item_photos')
        .insert({
          item_id: itemId,
          image_url: publicData.publicUrl,
          sort_order: nextOrder,
        });

      if (insertError) {
        await supabase.storage.from('item-photos').remove([filePath]);
        errors.push(`${file.name}: ${insertError.message}`);
      } else {
        nextOrder += 1;
      }
    }

    setUploading(false);
    return errors;
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim()) {
      alert('Nama item wajib diisi.');
      return;
    }

    setSaving(true);

    let slug = makeSlug(form.name);

    if (!slug) {
      alert('Nama item tidak bisa dijadikan URL.');
      setSaving(false);
      return;
    }

    const { data: duplicate } = await supabase
      .from('items')
      .select('id')
      .eq('slug', slug)
      .neq('id', editingId || '00000000-0000-0000-0000-000000000000')
      .maybeSingle();

    if (duplicate) {
      slug = `${slug}-${Date.now().toString().slice(-6)}`;
    }

    const payload = {
      slug,
      name: form.name.trim(),
      category: form.category,
      description: form.description,
      notes: form.notes,
      price: form.price,
      place_type: form.place_type,
      location_url: form.location_url,
      nichol_rating:
        form.nichol_rating === '' ? null : Number(form.nichol_rating),
      shilvia_rating:
        form.shilvia_rating === '' ? null : Number(form.shilvia_rating),
      published: form.published,
      updated_at: new Date().toISOString(),
    };

    let itemId = editingId;

    if (editingId) {
      const { error } = await supabase
        .from('items')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        alert(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from('items')
        .insert(payload)
        .select('id')
        .single();

      if (error || !data) {
        alert(error?.message || 'Gagal membuat item.');
        setSaving(false);
        return;
      }

      itemId = data.id;
    }

    let uploadErrors: string[] = [];

    if (itemId && selectedFiles.length) {
      const errors = await uploadPhotos(itemId, selectedFiles);
      uploadErrors = errors || [];
    }

    await loadItems();

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setPhotos([]);
    setSelectedFiles([]);

    if (uploadErrors.length) {
      alert(
        `Item berhasil disimpan, tetapi ada foto yang gagal diunggah:\n${uploadErrors.join('\n')}`
      );
    } else {
      alert(editingId ? 'Item berhasil diperbarui!' : 'Item berhasil ditambahkan!');
    }
  }

  async function handleDeletePhoto(photo: Photo) {
    if (!window.confirm('Hapus foto ini?')) return;

    const marker = '/storage/v1/object/public/item-photos/';
    const path = photo.image_url.split(marker)[1];

    if (!path) {
      alert('Lokasi file tidak dapat dikenali.');
      return;
    }

    const { error: storageError } = await supabase.storage
      .from('item-photos')
      .remove([decodeURIComponent(path)]);

    if (storageError) {
      alert(storageError.message);
      return;
    }

    const { error: rowError } = await supabase
      .from('item_photos')
      .delete()
      .eq('id', photo.id);

    if (rowError) {
      alert(rowError.message);
      return;
    }

    if (editingId) await loadPhotos(editingId);
  }

  async function handleDeleteItem(item: Item) {
    if (!window.confirm(
      `Hapus "${item.name}" beserta semua data fotonya? Tindakan ini tidak bisa dibatalkan.`
    )) return;

    const { data: itemPhotos, error: photoError } = await supabase
      .from('item_photos')
      .select('id, image_url')
      .eq('item_id', item.id);

    if (photoError) {
      alert(photoError.message);
      return;
    }

    const marker = '/storage/v1/object/public/item-photos/';
    const paths = (itemPhotos || [])
      .map((photo) => photo.image_url.split(marker)[1])
      .filter(Boolean)
      .map((path) => decodeURIComponent(path));

    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from('item-photos')
        .remove(paths);

      if (storageError) {
        alert(`Gagal menghapus file foto: ${storageError.message}`);
        return;
      }
    }

    const { error: deletePhotosError } = await supabase
      .from('item_photos')
      .delete()
      .eq('item_id', item.id);

    if (deletePhotosError) {
      alert(deletePhotosError.message);
      return;
    }

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', item.id);

    if (error) {
      alert(error.message);
    } else {
      await loadItems();
      if (editingId === item.id) closeForm();
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Published' && item.published) ||
      (filter === 'Draft' && !item.published) ||
      item.category === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#F8F7F8] px-4 py-6 text-[#303744] sm:px-6 sm:py-9">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/admin/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#17243c]"
        >
          <ArrowLeft size={17} />
          Dashboard
        </Link>

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#d9829e]">
              <Heart size={16} fill="currentColor" />
              <span className="text-xs font-bold tracking-[0.18em]">
                KEMANASENG ADMIN
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#17243c] sm:text-4xl">
              Your Collection
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Kelola item dan foto dalam satu tempat.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#17243c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243653]"
          >
            <Plus size={18} />
            Add New Item
          </button>
        </header>

        {showForm && (
          <form
            onSubmit={handleSave}
            className="mb-8 overflow-hidden rounded-2xl border border-[#eee8eb] bg-white shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-gray-100 bg-[#fffafb] px-5 py-5 sm:px-7">
              <div>
                <p className="mb-1 text-xs font-bold tracking-wider text-[#d9829e]">
                  COLLECTION EDITOR
                </p>
                <h2 className="text-xl font-bold text-[#17243c]">
                  {editingId ? 'Edit Item' : 'Add New Item'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving || uploading}
                className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-7 p-5 sm:p-7">

              <section>
                <h3 className="mb-4 font-bold text-[#17243c]">
                  Basic Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Item Name *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={fieldClass}
                      placeholder="Contoh: Koyor Berburu"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={fieldClass}
                    >
                      <option>Food</option>
                      <option>Drinks</option>
                      <option>Places</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Price</label>
                    <input
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className={fieldClass}
                      placeholder="Rp25.000"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Our Story</label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className={fieldClass}
                      placeholder="Ceritakan pengalaman kalian di sini..."
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Our Notes</label>
                    <textarea
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className={fieldClass}
                      placeholder="Catatan kecil tentang tempat atau pengalaman ini..."
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Place Type</label>
                    <input
                      value={form.place_type}
                      onChange={(e) => setForm({ ...form, place_type: e.target.value })}
                      className={fieldClass}
                      placeholder="Restaurant, Cafe, Park..."
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Google Maps URL</label>
                    <input
                      type="url"
                      value={form.location_url}
                      onChange={(e) => setForm({ ...form, location_url: e.target.value })}
                      className={fieldClass}
                      placeholder="https://maps.google.com/..."
                    />
                  </div>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-6">
                <h3 className="mb-4 font-bold text-[#17243c]">
                  Your Ratings
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Nichol Rating (0–10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={form.nichol_rating}
                      onChange={(e) => setForm({ ...form, nichol_rating: e.target.value })}
                      className={fieldClass}
                      placeholder="8.5"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Shilvia Rating (0–10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={form.shilvia_rating}
                      onChange={(e) => setForm({ ...form, shilvia_rating: e.target.value })}
                      className={fieldClass}
                      placeholder="9"
                    />
                  </div>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-6">
                <div className="mb-4">
                  <h3 className="font-bold text-[#17243c]">Item Photos</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Upload beberapa foto sekaligus. Maksimal 5 MB per foto.
                  </p>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#eadde2] bg-[#fffafb] px-4 py-8 text-center transition hover:border-[#d9829e] hover:bg-[#fff5f8]">
                  <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#f8e9ee] text-[#d9829e]">
                    <ImagePlus size={24} />
                  </div>
                  <span className="text-sm font-bold text-[#17243c]">
                    Choose Photos
                  </span>
                  <span className="mt-1 text-xs text-gray-500">
                    JPG, PNG, WebP, HEIC, HEIF
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    multiple
                    disabled={saving || uploading}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-3 text-sm font-semibold">
                      New photos ({selectedFiles.length})
                    </p>

                    <div className="space-y-2">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl bg-[#f8f7f8] px-3 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <ImageIcon size={17} className="shrink-0 text-[#d9829e]" />
                            <span className="truncate text-sm">{file.name}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeSelectedFile(index)}
                            className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-50"
                            aria-label="Remove selected photo"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {editingId && (
                  <div className="mt-6">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-semibold">Current Gallery</p>
                      <span className="text-xs text-gray-500">
                        {photos.length} photos
                      </span>
                    </div>

                    {photos.length === 0 ? (
                      <p className="rounded-xl bg-[#f8f7f8] px-4 py-6 text-center text-sm text-gray-500">
                        Belum ada foto untuk item ini.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="overflow-hidden rounded-xl border border-gray-100 bg-white"
                          >
                            <img
                              src={photo.image_url}
                              alt={form.name}
                              className="aspect-square w-full object-cover"
                            />
                            <div className="flex items-center justify-between px-3 py-2">
                              <span className="text-xs text-gray-500">
                                Photo {photo.sort_order}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeletePhoto(photo)}
                                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                aria-label="Delete photo"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className="border-t border-gray-100 pt-6">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#f8f7f8] p-4">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#d9829e]"
                  />
                  <span>
                    <strong className="block text-sm text-[#17243c]">
                      Publish this item
                    </strong>
                    <span className="mt-1 block text-xs text-gray-500">
                      Item akan ditampilkan di homepage jika diaktifkan.
                    </span>
                  </span>
                </label>
              </section>

              <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#17243c] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#243653] disabled:opacity-60 sm:flex-none"
                >
                  {saving || uploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving || uploading ? 'Saving...' : 'Save Item'}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving || uploading}
                  className="rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border border-[#eee8eb] bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#17243c]">All Items</h2>
                <p className="mt-1 text-xs text-gray-500">
                  {items.length} items in your collection
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items..."
                  className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#d9829e]"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#d9829e]"
              >
                <option>All</option>
                <option>Food</option>
                <option>Drinks</option>
                <option>Places</option>
                <option>Published</option>
                <option>Draft</option>
              </select>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                <Loader2 size={18} className="animate-spin" />
                Loading collection...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-12 text-center">
                <ImageIcon size={30} className="mx-auto mb-3 text-gray-300" />
                <p className="font-semibold text-[#17243c]">
                  {items.length === 0 ? 'Your collection is empty' : 'No items found'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {items.length === 0
                    ? 'Mulai tambahkan cerita pertama kalian.'
                    : 'Coba kata kunci atau filter yang berbeda.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-[#17243c]">
                          {item.name}
                        </h3>

                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.published
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {item.published ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.category} · {item.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-semibold text-[#17243c] transition hover:bg-[#fff5f8] hover:border-[#e9c5d1]"
                      >
                        <Pencil size={15} />
                        <span className="hidden sm:inline">Edit & Photos</span>
                        <span className="sm:hidden">Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteItem(item)}
                        className="rounded-xl border border-red-100 p-2.5 text-red-500 transition hover:bg-red-50"
                        aria-label={`Delete ${item.name}`}
                        title="Delete item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer className="py-8 text-center text-xs text-gray-400">
          Made with love ♡ kemanaseng?
        </footer>
      </div>
    </main>
  );
}
