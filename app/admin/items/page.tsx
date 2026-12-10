
'use client';

import { useEffect, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Image as ImageIcon,
  LogOut,
  X,
  Utensils,
  Coffee,
  MapPin,
  Upload,
  Eye,
  EyeOff,
} from 'lucide-react';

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
  item_id: string;
  image_url: string;
  sort_order: number;
};

type SelectedPhoto = {
  file: File;
  preview: string;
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

export default function AdminItemsPage() {
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedPhotos, setSelectedPhotos] = useState<SelectedPhoto[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<Photo[]>([]);
  const [removedPhotos, setRemovedPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (!session) {
        router.replace('/admin/login');
        return;
      }

      await loadItems();
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/admin/login');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function loadItems() {
    setLoading(true);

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

  function clearSelectedPhotos() {
    selectedPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setSelectedPhotos([]);
  }

  function closeForm() {
    clearSelectedPhotos();
    setExistingPhotos([]);
    setRemovedPhotos([]);
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(false);
  }

  function openAddForm() {
    closeForm();
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function openEditForm(item: Item) {
    closeForm();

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

    const { data, error } = await supabase
      .from('item_photos')
      .select('*')
      .eq('item_id', item.id)
      .order('sort_order', { ascending: true });

    if (error) {
      alert(error.message);
    } else {
      setExistingPhotos(data || []);
    }

    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePhotoSelect(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} bukan file gambar.`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} melebihi batas 5 MB.`);
        return false;
      }

      return true;
    });

    const newPhotos = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedPhotos((prev) => [...prev, ...newPhotos]);

    // Supaya file yang sama bisa dipilih kembali jika diperlukan.
    e.target.value = '';
  }

  function removeSelectedPhoto(index: number) {
    setSelectedPhotos((prev) => {
      const photo = prev[index];
      if (photo) URL.revokeObjectURL(photo.preview);

      return prev.filter((_, i) => i !== index);
    });
  }

  function removeExistingPhoto(photo: Photo) {
    setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    setRemovedPhotos((prev) => [...prev, photo]);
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

  function getStoragePath(imageUrl: string) {
    try {
      const url = new URL(imageUrl);
      const marker = '/item-photos/';
      const index = url.pathname.indexOf(marker);

      if (index === -1) return null;

      return decodeURIComponent(url.pathname.slice(index + marker.length));
    } catch {
      return null;
    }
  }

  async function uploadPhotos(itemId: string) {
    if (selectedPhotos.length === 0) return null;

    const uploadedRows: {
      item_id: string;
      image_url: string;
      sort_order: number;
    }[] = [];

    const startOrder = existingPhotos.length;

    for (let i = 0; i < selectedPhotos.length; i++) {
      const photo = selectedPhotos[i];
      const extension = photo.file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `${itemId}/${Date.now()}-${i}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(filePath, photo.file, {
          cacheControl: '3600',
          upsert: false,
          contentType: photo.file.type,
        });

      if (uploadError) {
        return uploadError.message;
      }

      const { data } = supabase.storage
        .from('item-photos')
        .getPublicUrl(filePath);

      uploadedRows.push({
        item_id: itemId,
        image_url: data.publicUrl,
        sort_order: startOrder + i,
      });
    }

    const { error: insertError } = await supabase
      .from('item_photos')
      .insert(uploadedRows);

    if (insertError) {
      return insertError.message;
    }

    return null;
  }

  async function deleteRemovedPhotos() {
    for (const photo of removedPhotos) {
      const { error } = await supabase
        .from('item_photos')
        .delete()
        .eq('id', photo.id);

      if (error) {
        return error.message;
      }

      const path = getStoragePath(photo.image_url);

      if (path) {
        await supabase.storage.from('item-photos').remove([path]);
      }
    }

    return null;
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim()) {
      alert('Nama item wajib diisi.');
      return;
    }

    const ratings = [form.nichol_rating, form.shilvia_rating];

    if (
      ratings.some(
        (rating) =>
          rating !== '' &&
          (!Number.isFinite(Number(rating)) ||
            Number(rating) < 0 ||
            Number(rating) > 10)
      )
    ) {
      alert('Rating harus berada di antara 0 sampai 10.');
      return;
    }

    setSaving(true);

    try {
      let slug = makeSlug(form.name);

      const { data: duplicate, error: duplicateError } = await supabase
        .from('items')
        .select('id')
        .eq('slug', slug)
        .neq('id', editingId || '00000000-0000-0000-0000-000000000000')
        .maybeSingle();

      if (duplicateError) throw duplicateError;

      if (duplicate) {
        slug = `${slug}-${Date.now().toString().slice(-5)}`;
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

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('items')
          .insert(payload)
          .select('id')
          .single();

        if (error) throw error;
        itemId = data.id;
      }

      if (!itemId) throw new Error('Item ID tidak ditemukan.');

      const deleteError = await deleteRemovedPhotos();
      if (deleteError) throw new Error(deleteError);

      const uploadError = await uploadPhotos(itemId);
      if (uploadError) {
        alert(
          `Item berhasil disimpan, tetapi ada foto yang gagal diunggah: ${uploadError}`
        );
      } else {
        alert(editingId ? 'Item berhasil diperbarui!' : 'Item berhasil ditambahkan!');
      }

      closeForm();
      await loadItems();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Terjadi kesalahan.';
      alert(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Item) {
    const confirmed = window.confirm(
      `Hapus "${item.name}" beserta foto-fotonya? Tindakan ini tidak bisa dibatalkan.`
    );

    if (!confirmed) return;

    const { data: photos } = await supabase
      .from('item_photos')
      .select('id, image_url')
      .eq('item_id', item.id);

    if (photos?.length) {
      const paths = photos
        .map((photo) => getStoragePath(photo.image_url))
        .filter((path): path is string => Boolean(path));

      if (paths.length) {
        await supabase.storage.from('item-photos').remove(paths);
      }
    }

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', item.id);

    if (error) {
      alert(error.message);
    } else {
      await loadItems();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  const publishedCount = items.filter((item) => item.published).length;
  const draftCount = items.length - publishedCount;

  const categories = [
    { name: 'All', count: items.length, icon: ImageIcon },
    {
      name: 'Food',
      count: items.filter((item) => item.category === 'Food').length,
      icon: Utensils,
    },
    {
      name: 'Drinks',
      count: items.filter((item) => item.category === 'Drinks').length,
      icon: Coffee,
    },
    {
      name: 'Places',
      count: items.filter((item) => item.category === 'Places').length,
      icon: MapPin,
    },
  ];

  return (
    <main className="admin-page">
      {/* Header yang sama dengan website utama */}
      <Header />

      <div className="container">
        <div className="admin-toolbar">
          <div className="admin-caption">
            <span className="admin-dot" />
            ADMIN SPACE
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={17} />
          </button>
        </div>

        <section className="page-heading">
          <div>
            <p className="eyebrow">YOUR LITTLE COLLECTION</p>
            <h1>Manage Collection</h1>
            <p className="subtitle">
              Kelola semua cerita Food, Drinks, dan Places kalian.
            </p>
          </div>
        </section>

        <section className="overview">
          <div className="overview-card">
            <span>Total Items</span>
            <strong>{items.length}</strong>
          </div>
          <div className="overview-card">
            <span>Published</span>
            <strong>{publishedCount}</strong>
          </div>
          <div className="overview-card">
            <span>Drafts</span>
            <strong>{draftCount}</strong>
          </div>
        </section>

        {/* Form tambah dan edit */}
        {showForm && (
          <form className="form-card" onSubmit={handleSave}>
            <div className="form-heading">
              <div>
                <p className="eyebrow">COLLECTION DETAILS</p>
                <h2>{editingId ? 'Edit Item' : 'Add New Item'}</h2>
                <p>Informasi dan foto disimpan dalam satu proses.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            {/* Upload foto */}
            <div className="photo-section">
              <div className="photo-section-heading">
                <div>
                  <strong>Item Photos</strong>
                  <small>Tambahkan beberapa foto sekaligus (maks. 5 MB/foto).</small>
                </div>

                <label className="upload-button">
                  <Upload size={16} />
                  <span>Add Photos</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    multiple
                    onChange={handlePhotoSelect}
                  />
                </label>
              </div>

              {(existingPhotos.length > 0 || selectedPhotos.length > 0) ? (
                <div className="photo-grid">
                  {existingPhotos.map((photo, index) => (
                    <div className="photo-preview" key={photo.id}>
                      <img src={photo.image_url} alt={`Item photo ${index + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeExistingPhoto(photo)}
                        aria-label="Remove photo"
                      >
                        <X size={14} />
                      </button>
                      {index === 0 && <span className="main-photo-label">Cover</span>}
                    </div>
                  ))}

                  {selectedPhotos.map((photo, index) => (
                    <div className="photo-preview" key={photo.preview}>
                      <img src={photo.preview} alt={`New photo ${index + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeSelectedPhoto(index)}
                        aria-label="Remove photo"
                      >
                        <X size={14} />
                      </button>
                      {existingPhotos.length === 0 && index === 0 && (
                        <span className="main-photo-label">Cover</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <label className="photo-dropzone">
                  <ImageIcon size={27} />
                  <strong>Upload item photos</strong>
                  <span>Klik untuk memilih foto dari perangkat</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    multiple
                    onChange={handlePhotoSelect}
                  />
                </label>
              )}
            </div>

            <div className="form-divider" />

            <div className="form-grid">
              <div className="field">
                <label>Item Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Koyor Berburu"
                />
              </div>

              <div className="field">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>Food</option>
                  <option>Drinks</option>
                  <option>Places</option>
                </select>
              </div>

              <div className="field full">
                <label>Description / Our Story</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Ceritakan pengalaman kalian..."
                />
              </div>

              <div className="field full">
                <label>Our Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Catatan tambahan..."
                />
              </div>

              <div className="field">
                <label>Price</label>
                <input
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Rp25.000"
                />
              </div>

              <div className="field">
                <label>Place Type</label>
                <input
                  value={form.place_type}
                  onChange={(e) =>
                    setForm({ ...form, place_type: e.target.value })
                  }
                  placeholder="Restaurant, Cafe, Park..."
                />
              </div>

              <div className="field full">
                <label>Google Maps URL</label>
                <input
                  type="url"
                  value={form.location_url}
                  onChange={(e) =>
                    setForm({ ...form, location_url: e.target.value })
                  }
                  placeholder="https://maps.google.com/..."
                />
              </div>

              <div className="field">
                <label>Nichol Rating</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.nichol_rating}
                  onChange={(e) =>
                    setForm({ ...form, nichol_rating: e.target.value })
                  }
                  placeholder="8.5"
                />
              </div>

              <div className="field">
                <label>Shilvia Rating</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.shilvia_rating}
                  onChange={(e) =>
                    setForm({ ...form, shilvia_rating: e.target.value })
                  }
                  placeholder="9"
                />
              </div>
            </div>

            <label className="publish-toggle">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
              />
              <span>
                <strong>Publish item</strong>
                <small>Tampilkan item ini di homepage.</small>
              </span>
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button type="submit" className="save-button" disabled={saving}>
                {saving ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <HeartIcon />
                )}
                {saving ? 'Saving...' : 'Save Item'}
              </button>
            </div>
          </form>
        )}

        {/* All Items */}
        <section className="items-section">
          <div className="items-heading">
            <div>
              <h2>All Items</h2>
              <p>Your collection in one place</p>
            </div>
            <span className="item-count">{items.length} items</span>
          </div>

          <div className="category-summary">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <div className="category-chip" key={category.name}>
                  <Icon size={14} />
                  <span>{category.name}</span>
                  <strong>{category.count}</strong>
                </div>
              );
            })}
          </div>

          {loading ? (
            <div className="empty-state">
              <Loader2 size={25} className="spin" />
              <p>Loading your collection...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <ImageIcon size={25} />
              </div>
              <h3>Belum ada item</h3>
              <p>Yuk, tambahkan cerita pertama ke koleksi kalian.</p>
              <button onClick={openAddForm} className="add-button">
                <Plus size={17} />
                Add New Item
              </button>
            </div>
          ) : (
            <div className="items-list">
              {items.map((item) => (
                <article className="item-card" key={item.id}>
                  <div className="item-main">
                    <div className="item-symbol">
                      {item.category === 'Food' ? (
                        <Utensils size={20} />
                      ) : item.category === 'Drinks' ? (
                        <Coffee size={20} />
                      ) : (
                        <MapPin size={20} />
                      )}
                    </div>

                    <div className="item-details">
                      <h3>{item.name}</h3>
                      <p>
                        {item.category}
                        {item.price ? ` · ${item.price}` : ''}
                      </p>
                      <div className="item-badges">
                        <span
                          className={
                            item.published ? 'status published' : 'status draft'
                          }
                        >
                          {item.published ? (
                            <>
                              <Eye size={11} /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff size={11} /> Draft
                            </>
                          )}
                        </span>
                        <span className="slug">{item.slug}</span>
                      </div>
                    </div>
                  </div>

                  <div className="item-actions">
                    <button
                      onClick={() => openEditForm(item)}
                      className="action-button edit-action"
                      title="Edit Item"
                    >
                      <Pencil size={16} />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      className="action-button delete-action"
                      title="Delete Item"
                      aria-label="Delete item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer>Made with love ♡ kemanaseng?</footer>
      </div>

      {/* Satu tombol fungsi di navbar bawah */}
      <nav className="bottom-nav">
        <button className="nav-add-button" onClick={openAddForm}>
          <Plus size={19} />
          <span>Add New Item</span>
        </button>
      </nav>

      <style jsx>{`
        .admin-page {
          min-height: 100vh;
          padding: 15px 24px 110px;
          background: #faf8f8;
          color: #17243c;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .container {
          width: 100%;
          max-width: 1060px;
          margin: 0 auto;
        }

        .admin-toolbar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          margin: 10px 0 25px;
        }

        .admin-caption {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #bd718c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .admin-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #d9829e;
        }

        .logout-button {
          display: grid;
          width: 35px;
          height: 35px;
          place-items: center;
          border: 1px solid #f0e9ec;
          border-radius: 11px;
          background: white;
          color: #7d8490;
          cursor: pointer;
          transition: 0.2s;
        }

        .logout-button:hover {
          background: #fff1f2;
          color: #bd5967;
        }

        .page-heading {
          margin-bottom: 19px;
        }

        .eyebrow {
          margin: 0 0 7px;
          color: #c47c96;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .page-heading h1 {
          margin: 0;
          font-size: clamp(23px, 4vw, 29px);
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .subtitle {
          margin: 6px 0 0;
          color: #9297a1;
          font-size: 11px;
          line-height: 1.6;
        }

        .overview {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 11px;
          margin-bottom: 23px;
        }

        .overview-card {
          padding: 14px 17px;
          border: 1px solid #f0e9ec;
          border-radius: 15px;
          background: white;
        }

        .overview-card span {
          display: block;
          margin-bottom: 5px;
          color: #9297a1;
          font-size: 10px;
        }

        .overview-card strong {
          font-size: 22px;
          font-weight: 800;
        }

        .form-card {
          margin-bottom: 24px;
          padding: 22px;
          border: 1px solid #f0e9ec;
          border-radius: 19px;
          background: white;
          box-shadow: 0 7px 24px rgba(23, 36, 60, 0.035);
          scroll-margin-top: 20px;
        }

        .form-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .form-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
        }

        .form-heading p:last-child {
          margin: 5px 0 0;
          color: #9297a1;
          font-size: 10px;
        }

        .close-button {
          display: grid;
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #eee7ea;
          border-radius: 10px;
          background: white;
          color: #777f8c;
          cursor: pointer;
        }

        .photo-section {
          padding: 15px;
          border: 1px solid #f0e9ec;
          border-radius: 14px;
          background: #fdfbfc;
        }

        .photo-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 13px;
        }

        .photo-section-heading strong,
        .photo-section-heading small {
          display: block;
        }

        .photo-section-heading strong {
          font-size: 11px;
        }

        .photo-section-heading small {
          margin-top: 4px;
          color: #9297a1;
          font-size: 9px;
        }

        .upload-button {
          display: inline-flex;
          flex-shrink: 0;
          align-items: center;
          gap: 6px;
          padding: 9px 12px;
          border: 1px solid #ead5dd;
          border-radius: 10px;
          background: #f9edf1;
          color: #bd718c;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .upload-button input,
        .photo-dropzone input {
          display: none;
        }

        .photo-dropzone {
          display: flex;
          min-height: 125px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px dashed #e6cbd5;
          border-radius: 12px;
          background: #fff;
          color: #c47c96;
          cursor: pointer;
        }

        .photo-dropzone strong {
          color: #354052;
          font-size: 11px;
        }

        .photo-dropzone span {
          color: #9297a1;
          font-size: 9px;
        }

        .photo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
          gap: 10px;
        }

        .photo-preview {
          position: relative;
          overflow: hidden;
          aspect-ratio: 1;
          border-radius: 11px;
          background: #f3eef0;
        }

        .photo-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-preview > button {
          position: absolute;
          top: 5px;
          right: 5px;
          display: grid;
          width: 24px;
          height: 24px;
          place-items: center;
          border: 0;
          border-radius: 50%;
          background: rgba(23, 36, 60, 0.78);
          color: white;
          cursor: pointer;
        }

        .main-photo-label {
          position: absolute;
          bottom: 5px;
          left: 5px;
          padding: 4px 6px;
          border-radius: 5px;
          background: rgba(23, 36, 60, 0.78);
          color: white;
          font-size: 8px;
        }

        .form-divider {
          height: 1px;
          margin: 19px 0;
          background: #f0e9ec;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .field {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 6px;
        }

        .field.full {
          grid-column: 1 / -1;
        }

        .field label {
          color: #354052;
          font-size: 10px;
          font-weight: 700;
        }

        .field input,
        .field select,
        .field textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #e9e8eb;
          border-radius: 10px;
          outline: none;
          background: #fdfcfc;
          color: #17243c;
          padding: 10px 12px;
          font: inherit;
          font-size: 11px;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: #d9829e;
          background: white;
        }

        .field textarea {
          resize: vertical;
          line-height: 1.6;
        }

        .publish-toggle {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 17px;
          padding: 12px;
          border-radius: 11px;
          background: #faf5f7;
          cursor: pointer;
        }

        .publish-toggle input {
          width: 16px;
          height: 16px;
          accent-color: #d9829e;
        }

        .publish-toggle strong,
        .publish-toggle small {
          display: block;
        }

        .publish-toggle strong {
          font-size: 10px;
        }

        .publish-toggle small {
          margin-top: 3px;
          color: #9297a1;
          font-size: 9px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 17px;
        }

        .cancel-button,
        .save-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 15px;
          border-radius: 10px;
          font: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .cancel-button {
          border: 1px solid #eee7ea;
          background: white;
          color: #6e7581;
        }

        .save-button {
          border: 0;
          background: #17243c;
          color: white;
        }

        .save-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .items-section {
          padding: 22px;
          border: 1px solid #f0e9ec;
          border-radius: 19px;
          background: white;
        }

        .items-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 15px;
        }

        .items-heading h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 800;
        }

        .items-heading p {
          margin: 4px 0 0;
          color: #9297a1;
          font-size: 10px;
        }

        .item-count {
          padding: 7px 10px;
          border-radius: 20px;
          background: #f7e9ee;
          color: #bd718c;
          font-size: 9px;
          font-weight: 700;
        }

        .category-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 8px;
        }

        .category-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 9px;
          border: 1px solid #f0e9ec;
          border-radius: 9px;
          color: #7d8490;
          font-size: 9px;
        }

        .category-chip strong {
          color: #17243c;
        }

        .item-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 15px 0;
          border-top: 1px solid #f2edef;
        }

        .item-main {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
        }

        .item-symbol {
          display: grid;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          background: #f7e9ee;
          color: #c47c96;
        }

        .item-details {
          min-width: 0;
        }

        .item-details h3 {
          overflow-wrap: anywhere;
          margin: 0;
          font-size: 12px;
          font-weight: 800;
        }

        .item-details > p {
          margin: 4px 0 7px;
          color: #9297a1;
          font-size: 9px;
        }

        .item-badges {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
        }

        .status {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 7px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 700;
        }

        .published {
          background: #edf5f0;
          color: #4e8b6c;
        }

        .draft {
          background: #f2f0f0;
          color: #85858b;
        }

        .slug {
          overflow: hidden;
          max-width: 180px;
          color: #a0a5ad;
          font-size: 8px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .item-actions {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          gap: 6px;
        }

        .action-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-height: 33px;
          padding: 7px 9px;
          border: 1px solid #eee7ea;
          border-radius: 9px;
          background: white;
          color: #687181;
          font: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .action-button:hover {
          background: #faf5f7;
          border-color: #e8c1ce;
          color: #bd718c;
        }

        .delete-action {
          color: #c46d75;
          border-color: #f3e5e5;
        }

        .delete-action:hover {
          background: #fff2f2;
          border-color: #e9b9bc;
          color: #b42318;
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 15px;
          color: #9297a1;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          width: 50px;
          height: 50px;
          place-items: center;
          margin-bottom: 12px;
          border-radius: 15px;
          background: #f7e9ee;
          color: #d9829e;
        }

        .empty-state h3 {
          margin: 0;
          color: #17243c;
          font-size: 13px;
        }

        .empty-state p {
          margin: 6px 0 15px;
          font-size: 10px;
        }

        .add-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 14px;
          border: 0;
          border-radius: 10px;
          background: #17243c;
          color: white;
          font: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        footer {
          margin-top: 25px;
          color: #b0aab0;
          font-size: 9px;
          text-align: center;
        }

        .bottom-nav {
          position: fixed;
          z-index: 50;
          right: 0;
          bottom: 0;
          left: 0;
          padding: 11px 18px calc(11px + env(safe-area-inset-bottom));
          border-top: 1px solid #eee7ea;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(14px);
          box-shadow: 0 -5px 24px rgba(23, 36, 60, 0.04);
        }

        .nav-add-button {
          display: flex;
          width: 100%;
          max-width: 1060px;
          min-height: 45px;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin: 0 auto;
          border: 0;
          border-radius: 13px;
          background: #17243c;
          color: white;
          font: inherit;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s;
        }

        .nav-add-button:hover {
          background: #293c5a;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 700px) {
          .admin-page {
            padding: 10px 16px 100px;
          }

          .admin-toolbar {
            margin-top: 7px;
            margin-bottom: 21px;
          }

          .overview {
            gap: 8px;
          }

          .overview-card {
            padding: 12px;
          }

          .form-card,
          .items-section {
            padding: 17px 14px;
          }

          .item-card {
            align-items: flex-start;
          }
        }

        @media (max-width: 480px) {
          .page-heading h1 {
            font-size: 24px;
          }

          .overview-card {
            padding: 11px 9px;
          }

          .overview-card span {
            font-size: 9px;
          }

          .overview-card strong {
            font-size: 20px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .field.full {
            grid-column: auto;
          }

          .photo-section {
            padding: 11px;
          }

          .photo-section-heading {
            align-items: flex-start;
          }

          .upload-button {
            padding: 8px;
          }

          .upload-button span {
            display: none;
          }

          .photo-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .form-actions {
            flex-direction: column-reverse;
          }

          .form-actions button {
            width: 100%;
          }

          .item-card {
            flex-direction: column;
          }

          .item-actions {
            width: 100%;
            padding-left: 51px;
          }

          .action-button {
            flex: 1;
          }

          .action-button.delete-action {
            flex: 0 0 38px;
          }

          .category-summary {
            gap: 5px;
          }

          .category-chip {
            padding: 6px 7px;
            font-size: 8px;
          }

          .slug {
            max-width: 130px;
          }
        }
      `}</style>
    </main>
  );
}

function HeartIcon() {
  return <Plus size={16} />;
}
