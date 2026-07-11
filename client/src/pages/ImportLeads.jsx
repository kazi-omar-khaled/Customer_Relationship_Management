import { useState, useRef } from 'react';
import { FiUpload, FiDownload, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { leadsAPI } from '../services/leadService';

const ImportLeads = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const fileRef = useRef();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'text/csv') {
      setFile(selected);
      setResults(null);
    } else {
      toast.error('Please select a CSV file');
    }
  };

  const handleImport = async () => {
    if (!file) return toast.error('Please select a file');
    setLoading(true);
    try {
      const res = await leadsAPI.importCSV(file);
      setResults(res.data.data);
      toast.success(`Imported ${res.data.data.imported} leads`);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (error) {
      // handled
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const headers = 'firstName,lastName,email,phone,company,jobTitle,website,industry,leadSource,status,priority,estimatedValue,address,city,state,country,postalCode,notes,description,tags\n';
    const sample = 'John,Doe,john@example.com,+1234567890,Acme Inc,CEO,https://acme.com,Technology,Website,New,High,50000,123 Main St,New York,NY,USA,10001,Interested in enterprise plan,Key prospect,Enterprise;Hot Lead\n';
    const blob = new Blob([headers + sample], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leads-import-template.csv';
    link.click();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Import Leads</h1>
        <p className="text-gray-500 mt-1">Upload a CSV file to bulk import leads</p>
      </div>

      <div className="card p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">CSV Upload</h3>
          <button onClick={downloadTemplate} className="btn-secondary !py-1.5 text-xs">
            <FiDownload className="h-3.5 w-3.5" /> Download Template
          </button>
        </div>

        <div
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <FiUpload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600">
            {file ? file.name : 'Click to upload or drag and drop'}
          </p>
          <p className="text-xs text-gray-400 mt-1">CSV files only, max 5MB</p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {file && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <FiFile className="h-5 w-5 text-primary-600" />
            <span className="text-sm text-gray-700 flex-1">{file.name}</span>
            <button onClick={handleImport} disabled={loading} className="btn-primary !py-1.5">
              {loading ? 'Importing...' : 'Import Leads'}
            </button>
          </div>
        )}
      </div>

      {results && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Import Results</h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{results.imported}</p>
              <p className="text-sm text-gray-600">Imported</p>
            </div>
            <div className="rounded-lg bg-yellow-50 p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{results.skipped}</p>
              <p className="text-sm text-gray-600">Skipped</p>
            </div>
            <div className="rounded-lg bg-red-50 p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{results.failed?.length || 0}</p>
              <p className="text-sm text-gray-600">Failed</p>
            </div>
          </div>
          {results.failed?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Failed Rows</h4>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {results.failed.map((f, i) => (
                  <p key={i} className="text-xs text-red-600">
                    Row {f.row}: {f.reason}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-3">CSV Format Guide</h3>
        <p className="text-sm text-gray-600 mb-2">Required columns: firstName, lastName, email</p>
        <p className="text-sm text-gray-600 mb-2">Optional: phone, company, jobTitle, website, industry, leadSource, status, priority, estimatedValue, address, city, state, country, postalCode, notes, description, tags</p>
        <p className="text-sm text-gray-600">Tags should be separated by semicolons (;). Duplicate emails within your tenant will be skipped.</p>
      </div>
    </div>
  );
};

export default ImportLeads;
