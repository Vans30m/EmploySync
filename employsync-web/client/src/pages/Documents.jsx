import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText, Plus, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const CATEGORIES = [
  { value: 'offer_letter', label: 'Offer Letter' },
  { value: 'id_proof', label: 'ID Proof' },
  { value: 'tax_form', label: 'Tax Form' },
  { value: 'other', label: 'Other' },
];

const formatBytes = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function Documents() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [documents, setDocuments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('other');
  const [employeeId, setEmployeeId] = useState('');
  const [file, setFile] = useState(null);

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/documents');
      setDocuments(data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    if (isAdmin) {
      api
        .get('/employees')
        .then(({ data }) => {
          const active = (data || []).filter((e) => !e.isDeleted);
          setEmployees(active);
          if (active.length > 0) setEmployeeId(active[0].id);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleUpload = (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const { data } = await api.post('/documents', {
          employeeId: isAdmin ? employeeId : undefined,
          title,
          category,
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileSize: file.size,
          dataUrl: reader.result,
        });
        setDocuments((prev) => [data, ...prev]);
        setTitle('');
        setCategory('other');
        setFile(null);
        setUploadOpen(false);
        toast.success('Document uploaded');
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to upload document');
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploading(false);
      toast.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = async (doc) => {
    try {
      const { data } = await api.get(`/documents/${doc._id}`);
      const link = document.createElement('a');
      link.href = data.dataUrl;
      link.download = data.fileName;
      link.click();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to download document');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      setDocuments((prev) => prev.filter((d) => d._id !== id));
      toast.success('Document deleted');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete document');
    }
  };

  if (loading) return <Loading />;

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Document Vault</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Manage employee offer letters, ID proofs, and tax documents'
              : 'Upload and access your personal HR documents'}
          </p>
        </div>
        <button type="button" onClick={() => setUploadOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Upload Document
        </button>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Title</th>
                {isAdmin && <th>Employee</th>}
                <th>Category</th>
                <th>Size</th>
                <th>Uploaded</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-8 text-center text-slate-500">
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const empName = doc.employeeId
                    ? `${doc.employeeId.firstName || ''} ${doc.employeeId.lastName || ''}`.trim()
                    : '—';
                  const catLabel =
                    CATEGORIES.find((c) => c.value === doc.category)?.label || doc.category;
                  return (
                    <tr key={doc._id}>
                      <td>
                        <div className="flex items-center gap-2 font-medium text-slate-900">
                          <FileText className="h-4 w-4 text-indigo-600" />
                          <div>
                            <p>{doc.title}</p>
                            <p className="text-xs font-normal text-slate-400">{doc.fileName}</p>
                          </div>
                        </div>
                      </td>
                      {isAdmin && <td>{empName}</td>}
                      <td>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          {catLabel}
                        </span>
                      </td>
                      <td>{formatBytes(doc.fileSize)}</td>
                      <td>{format(new Date(doc.createdAt), 'MMM dd, yyyy')}</td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownload(doc)}
                            className="btn-secondary py-1.5 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(doc._id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {uploadOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setUploadOpen(false)}
          >
            <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">
                  Upload Document
                </h2>
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleUpload} className="space-y-4">
                {isAdmin && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Employee
                    </label>
                    <select
                      required
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      className={inputClass}
                    >
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName} ({emp.department})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Document Title
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Signed Offer Letter"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    File (max 5MB)
                  </label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setUploadOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={uploading} className="btn-primary">
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

