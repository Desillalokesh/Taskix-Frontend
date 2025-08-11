import React, { useState, useEffect } from 'react';
import apiService from '../form-table/apiService';
import useDarkMode from '../hooks/useDarkMode';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useLocation, useNavigate } from 'react-router-dom';

const DataForm = () => {
  const { toggleTheme } = useDarkMode();
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  const [forms, setForms] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', fields: [] });
  const [fieldTypes, setFieldTypes] = useState([]);
  const [editingFormId, setEditingFormId] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const [formTitle, setFormTitle] = useState('');
  const [participants, setParticipants] = useState([]);
  const [selectedParticipant, setSelectedParticipant] = useState('');

  useEffect(() => {
    if (location.state?.indicatorName) {
      setFormTitle(location.state.indicatorName);
    }
  }, [location.state]);

  // Sync dark mode from AdminDashboard via html tag
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    apiService.getFieldTypes().then(setFieldTypes);
    apiService.getForms().then(data => setForms(data.results || data));
  }, []);

  useEffect(() => {
    fetchParticipants();
  }, []);

  const fetchParticipants = async () => {
    try {
      const response = await apiService.getParticipants();
      setParticipants(response);
    } catch (error) {
      toast.error('Failed to fetch participant options');
    }
  };

  const addField = () => {
    setForm(prev => ({
      ...prev,
      fields: [
        ...prev.fields,
        {
          label: '',
          field_type: 'text',
          is_required: false,
          placeholder: '',
          min_length: '',
          max_length: '',
          options: [],
          order: form.fields.length
        }
      ]
    }));
  };

  const removeField = index => {
    const updated = [...form.fields];
    updated.splice(index, 1);
    setForm({ ...form, fields: updated });
  };

  const handleFieldChange = (index, key, value) => {
    const updated = [...form.fields];
    updated[index][key] = value;
    setForm({ ...form, fields: updated });
  };

  const handleOptionChange = (fieldIndex, optionIndex, value) => {
    const updated = [...form.fields];
    updated[fieldIndex].options[optionIndex] = value;
    setForm({ ...form, fields: updated });
  };

  const addOption = index => {
    const updated = [...form.fields];
    updated[index].options = [...(updated[index].options || []), ''];
    setForm({ ...form, fields: updated });
  };

  const removeOption = (fieldIndex, optionIndex) => {
    const updated = [...form.fields];
    updated[fieldIndex].options.splice(optionIndex, 1);
    setForm({ ...form, fields: updated });
  };

  const handleSubmitForm = async () => {
    try {
      const cleanFields = form.fields.map((field, index) => ({
        ...field,
        min_length: field.min_length === '' ? null : Number(field.min_length),
        max_length: field.max_length === '' ? null : Number(field.max_length),
        order: index
      }));

      const formData = {
        title: formTitle,
        description: form.description,
        fields: cleanFields,
        participant: selectedParticipant || null
      };

      console.log('Sending form data:', formData);

      if (editingFormId) {
        await apiService.updateForm(editingFormId, formData);
        toast.success('Form updated successfully');
      } else {
        await apiService.createForm(formData);
        toast.success('Form created successfully');
      }

      setForm({ title: '', description: '', fields: [] });
      setFormTitle('');
      setEditingFormId(null);
      setSelectedParticipant('');
      const data = await apiService.getForms();
      setForms(data.results || data);
    } catch (err) {
      console.error('Full error object:', err);
      console.error('Form Submit Error:', err);
      console.log('Error data:', err.response?.data);
      setFormError('');

      const errorData = err.response?.data;

      if (errorData?.title?.length) {
        const msg = errorData.title[0];
        setFormError(msg);
        toast.error(`Error: ${msg}`);
      } else if (errorData?.detail) {
        const msg = errorData.detail;
        setFormError(msg);
        toast.error(`Error: ${msg}`);
      } else if (errorData) {
        const messages = Object.entries(errorData)
          .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
          .join(' | ');
        setFormError(messages);
        toast.error(`Validation Error: ${messages}`);
      } else {
        const msg = 'Failed to submit form. Please try again.';
        setFormError(msg);
        toast.error(msg);
      }
    }
  };

  // Navigate to form fill page instead of opening modal
  const openFormFillPage = (formId) => {
    navigate(`/form-fill/${formId}`);
  };

  const editForm = async (formId) => {
    const f = await apiService.getForm(formId);
    setForm({
      title: f.title,
      description: f.description,
      fields: f.fields.map((field, index) => ({ ...field, order: index }))
    });
    setFormTitle(f.title);
    setEditingFormId(formId);
    setSelectedParticipant(f.participant || '');
  };

  return (
    <div className={`min-h-screen p-8 transition-all duration-500 ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>

      {formError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="text-red-500">⚠</span>
            {formError}
          </div>
        </motion.div>
      )}

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
          Dynamic Form Builder
        </h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-xl shadow-lg border border-blue-100 dark:border-gray-700 mb-8"
      >
        <div className="space-y-4">
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-800 dark:text-white dark:border-gray-600"
            value={formTitle} 
            onChange={(e) => setFormTitle(e.target.value)}
            readOnly
          />
          <textarea
            placeholder="Form Description"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full p-4 rounded-lg border-2 border-blue-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
          />
          <div className="space-y-2">
            <label className="block font-medium text-gray-700 dark:text-gray-300">
              Participant <span className="text-red-500">*</span>
            </label>
            <select
              id="participant"
              value={selectedParticipant}
              onChange={(e) => setSelectedParticipant(e.target.value)}
              required
              className="w-full p-4 rounded-lg border-2 border-blue-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
            >
              <option value="">-- Select Participant --</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="mt-6 space-y-4">
          {form.fields.map((field, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-5 border-2 border-blue-100 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
                <input 
                  type="text" 
                  placeholder="Field Label" 
                  value={field.label} 
                  onChange={e => handleFieldChange(i, 'label', e.target.value)} 
                  className="p-3 border border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                />
                <input 
                  type="text" 
                  placeholder="Placeholder" 
                  value={field.placeholder} 
                  onChange={e => handleFieldChange(i, 'placeholder', e.target.value)} 
                  className="p-3 border border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                />
                <select 
                  value={field.field_type} 
                  onChange={e => handleFieldChange(i, 'field_type', e.target.value)} 
                  className="p-3 border border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                >
                  {fieldTypes.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
                <label className="flex items-center justify-center gap-2 p-3 border border-blue-200 dark:border-gray-600 rounded-lg bg-blue-50 dark:bg-gray-700">
                  <input 
                    type="checkbox" 
                    checked={field.is_required} 
                    onChange={e => handleFieldChange(i, 'is_required', e.target.checked)} 
                    className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-blue-600 dark:text-blue-400 font-medium">Required</span>
                </label>
                <button 
                  onClick={() => removeField(i)} 
                  className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-200 font-medium"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input 
                  type="number" 
                  placeholder="Min Length" 
                  value={field.min_length} 
                  onChange={e => handleFieldChange(i, 'min_length', e.target.value)} 
                  className="p-3 border border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                />
                <input 
                  type="number" 
                  placeholder="Max Length" 
                  value={field.max_length} 
                  onChange={e => handleFieldChange(i, 'max_length', e.target.value)} 
                  className="p-3 border border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                />
              </div>

              {(field.field_type === 'radio' || field.field_type === 'checkbox' || field.field_type === 'select') && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-3">Field Options:</p>
                  <div className="space-y-2">
                    {field.options.map((opt, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <input 
                          value={opt} 
                          onChange={e => handleOptionChange(i, j, e.target.value)} 
                          className="flex-1 p-2 border border-blue-200 dark:border-gray-600 rounded focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                          placeholder="Option value"
                        />
                        <button 
                          onClick={() => removeOption(i, j)} 
                          className="p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => addOption(i)} 
                    className="mt-3 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors duration-200"
                  >
                    + Add Option
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="flex gap-4 mt-6">
          <button 
            onClick={addField} 
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg"
          >
            + Add Field
          </button>
          <button 
            onClick={handleSubmitForm}
            disabled={!selectedParticipant}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg"
          >
            {editingFormId ? 'Update Form' : 'Create Form'}
          </button>
        </div>
      </motion.div>

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-4">All Forms</h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-blue-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
              <tr>
                <th className="p-4 text-left font-semibold">Title</th>
                <th className="p-4 text-left font-semibold">Description</th>
                <th className="p-4 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100 dark:divide-gray-700">
              {forms.map(f => (
                <tr key={f.id} className="hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200">
                  <td className="p-4">
                    <button 
                      onClick={() => openFormFillPage(f.id)}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors duration-200"
                    >
                      {f.title}
                    </button>
                  </td>
                  <td className="p-4 text-gray-700 dark:text-gray-300">{f.description}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => editForm(f.id)} 
                        className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors duration-200"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={async () => {
                          await apiService.deleteForm(f.id);
                          toast.success('Form deleted successfully');
                          setForms(forms.filter(x => x.id !== f.id));
                        }} 
                        className="px-3 py-1 text-sm bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-800 transition-colors duration-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DataForm;