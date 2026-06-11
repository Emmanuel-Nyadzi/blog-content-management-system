import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { categoryService } from '@/services/categoryService';
import { getErrorMessage } from '@/utils/helpers';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Spinner from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

function CategoryForm({ categories, onSubmit, saving, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
      <div className="form-group">
        <label>Name *</label>
        <input {...register('name', { required: 'Name required.' })} />
        {errors.name && <span className="field-error">{errors.name.message}</span>}
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea rows={3} {...register('description')} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Color</label>
          <input type="color" {...register('color')} defaultValue="#3B82F6" />
        </div>
        <div className="form-group">
          <label>Parent Category</label>
          <select {...register('parent_id')}>
            <option value="">— None —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Sort Order</label>
          <input type="number" min={0} {...register('sort_order')} defaultValue={0} />
        </div>
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving…' : 'Save Category'}
      </button>
    </form>
  );
}

export default function CategoriesIndex() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetch = () => {
    setLoading(true);
    categoryService.list().then(setCategories).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await categoryService.create(data);
      toast.success('Category created.');
      setShowCreate(false);
      fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data) => {
    setSaving(true);
    try {
      await categoryService.update(editTarget.id, data);
      toast.success('Category updated.');
      setEditTarget(null);
      fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await categoryService.delete(deleteId);
      toast.success('Category deleted.');
      fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Categories</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Category
        </button>
      </div>

      {loading ? <Spinner /> : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Color</th>
                <th>Posts</th>
                <th>Children</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0
                ? <tr><td colSpan={5} className="empty-cell">No categories yet.</td></tr>
                : categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>
                      <div className="cat-name-cell">
                        <span className="cat-dot" style={{ backgroundColor: cat.color }} />
                        {cat.name}
                      </div>
                    </td>
                    <td><code>{cat.color}</code></td>
                    <td>{cat.post_count || 0}</td>
                    <td>{cat.children?.length || 0}</td>
                    <td className="td-actions">
                      <button className="action-btn" onClick={() => setEditTarget(cat)} title="Edit">
                        <Edit2 size={15} />
                      </button>
                      <button className="action-btn danger" onClick={() => setDeleteId(cat.id)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Category">
        <CategoryForm categories={categories} onSubmit={handleCreate} saving={saving} />
      </Modal>

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Category">
        <CategoryForm
          categories={categories.filter((c) => c.id !== editTarget?.id)}
          onSubmit={handleEdit}
          saving={saving}
          defaultValues={editTarget}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message="Delete this category? Posts will become uncategorized."
        confirmLabel="Delete"
      />
    </div>
  );
}
