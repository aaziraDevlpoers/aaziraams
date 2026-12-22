import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import BackButton from '../../components/BackButton';
import FormSection from '../../components/FormSection';
import FormField, { TextInput, Select, Textarea } from '../../components/FormField';
import Button from '../../components/Button';
import { getHoliday, createHoliday, updateHoliday } from '../../api/holidays';
import { contractorDropdown } from '../../api/contractors';
import { toDateInputValue } from '../../utils/format';
import { getErrorMessage, getFieldErrors } from '../../utils/errorMessage';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import './HolidayForm.css';

export default function HolidayForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [contractors, setContractors] = useState([]);
  const [form, setForm] = useState({
    type: typeParam === 'PAID_LEAVE' ? 'PAID_LEAVE' : 'WEEKLY_OFF',
    date: '',
    notes: '',
    contractorId: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      contractorDropdown().then(setContractors).catch(() => setContractors([]));
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isEdit) return;
    getHoliday(id)
      .then((data) => {
        setForm({
          type: data.type,
          date: toDateInputValue(data.date),
          notes: data.notes || '',
          contractorId: data.contractorId || '',
        });
      })
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  function field(name) {
    return { value: form[name] ?? '', onChange: (e) => setForm({ ...form, [name]: e.target.value }) };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = { ...form };
      if (!isAdmin) {
        delete payload.contractorId;
      }
      if (isEdit) {
        await updateHoliday(id, payload);
        showToast(`${form.type === 'WEEKLY_OFF' ? 'Weekly Off' : 'Paid Leave'} updated`);
        navigate(`/holidays?type=${form.type}`, { replace: true });
      } else {
        await createHoliday(payload);
        showToast(`${form.type === 'WEEKLY_OFF' ? 'Weekly Off' : 'Paid Leave'} created`);
        navigate(`/holidays?type=${form.type}`, { replace: true });
      }
    } catch (err) {
      setErrors(getFieldErrors(err));
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="holiday-form-loading">Loading...</div>;

  const typeLabel = form.type === 'WEEKLY_OFF' ? 'Weekly Off' : 'Paid Leave';

  return (
    <div>
      <BackButton to={`/holidays?type=${form.type}`} />

      <PageHeader
        title={isEdit ? `Edit ${typeLabel}` : `Add ${typeLabel}`}
        description="Fields marked with * are required."
      />

      <form onSubmit={handleSubmit} className="holiday-form-card">
        <FormSection title={`${typeLabel} Details`}>
          <FormField label="Type" required error={errors.type}>
            <Select {...field('type')}>
              <option value="WEEKLY_OFF">Weekly Off</option>
              <option value="PAID_LEAVE">Paid Leave</option>
            </Select>
          </FormField>
          <FormField label="Date" required error={errors.date}>
            <TextInput type="date" {...field('date')} error={errors.date} />
          </FormField>
          {isAdmin && (
            <FormField label="Applies To" error={errors.contractorId}>
              <Select {...field('contractorId')}>
                <option value="">All Contractors</option>
                {contractors.map((c) => (
                  <option key={c.id} value={c.id}>{c.contractorCode} — {c.contractorName}</option>
                ))}
              </Select>
            </FormField>
          )}
          <FormField label="Notes" error={errors.notes} className="holiday-form-col-span">
            <Textarea {...field('notes')} error={errors.notes} />
          </FormField>
        </FormSection>

        <div className="holiday-form-actions-row">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </form>
    </div>
  );
}
