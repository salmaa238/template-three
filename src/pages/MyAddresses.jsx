import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { Icon, Icons } from '../components/Icons.jsx';
import MapPicker from '../components/MapPicker.jsx';
import { useT } from '../i18n/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, useAddresses } from '../api/hooks.js';

export default function MyAddresses() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { isAuthenticated, bootstrapping } = useAuth();
  const { data: addresses, loading, error, reload } = useAddresses({ skip: !isAuthenticated });

  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    if (!bootstrapping && !isAuthenticated) navigate('/login');
  }, [bootstrapping, isAuthenticated, navigate]);

  const remove = async (id) => {
    setActionError(null);
    setBusy(true);
    try {
      await api.deleteAddress(id);
      await reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = async (data) => {
    setActionError(null);
    setBusy(true);
    try {
      const payload = {
        label: data.label,
        line1: data.line1,
        city: data.city,
        zip: data.zip,
        latitude: data.lat ?? null,
        longitude: data.lng ?? null,
      };
      if (editing) {
        await api.updateAddress(editing.id, payload);
      } else {
        await api.createAddress(payload);
      }
      setEditing(null);
      setShowForm(false);
      await reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const list = (addresses || []).map((a) => ({
    id: a.id,
    label: a.label || '—',
    line1: a.address || a.line1 || '',
    city: '',
    zip: '',
    lat: a.latitude,
    lng: a.longitude,
    googleAddress: a.address,
  }));

  return (
    <>
      <PageHeader
        eyebrow={t('addresses.eyebrow')}
        title={t('addresses.title')}
        subtitle={t('addresses.subtitle')}
      />
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            {t('addresses.saved')}
          </h2>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="btn-primary"
          >
            <Icon d={Icons.plus} className="h-4 w-4" />
            {t('addresses.newAddress')}
          </button>
        </div>

        {(actionError || error) && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {actionError || error?.message}
          </div>
        )}

        {loading && list.length === 0 ? (
          <div className="card p-10 text-center text-ink-500">…</div>
        ) : list.length === 0 ? (
          <div className="card p-10 text-center text-ink-500">
            {t('addresses.none')}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((a) => (
              <div key={a.id} className="card relative p-5">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-content-center rounded-xl bg-ink-100 text-ink-700">
                    <Icon d={Icons.pin} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{a.label}</div>
                    <div className="mt-1 text-sm text-ink-700">{a.line1}</div>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    onClick={() => { setEditing(a); setShowForm(true); }}
                    className="btn-outline !py-2 !text-xs"
                  >
                    {t('common.edit')}
                  </button>
                  <button
                    onClick={() => remove(a.id)}
                    disabled={busy}
                    className="btn-ghost !py-2 !text-xs !text-red-600 hover:!bg-red-50 disabled:opacity-50"
                  >
                    {t('common.remove')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <AddressForm
          initial={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSave={save}
          busy={busy}
          t={t}
          lang={lang}
        />
      )}
    </>
  );
}

function AddressForm({ initial, onClose, onSave, busy, t, lang }) {
  const [form, setForm] = useState(
    initial || {
      label: '',
      line1: '',
      city: '',
      zip: '',
      googleAddress: '',
      lat: null,
      lng: null,
      placeId: '',
    }
  );

  const handleMapChange = (picked) => {
    setForm((prev) => ({
      ...prev,
      lat: picked.lat,
      lng: picked.lng,
      placeId: picked.placeId || '',
      googleAddress: picked.formattedAddress || prev.googleAddress,
      line1: prev.line1 || picked.formattedAddress || '',
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-900/60" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-100 bg-white px-6 py-4">
          <div className="font-display text-xl font-bold">
            {initial ? t('addresses.editAddress') : t('addresses.newAddress')}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost !p-2"
            aria-label={t('common.close')}
          >
            <Icon d={Icons.close} />
          </button>
        </div>
        <div className="space-y-5 p-6">
          <div>
            <label className="label">{t('addresses.pickOnMap')}</label>
            <p className="mb-2 text-xs text-ink-500">{t('addresses.pickOnMapHelp')}</p>
            <MapPicker
              value={form.lat != null && form.lng != null ? { lat: form.lat, lng: form.lng } : null}
              onChange={handleMapChange}
              lang={lang}
              searchPlaceholder={t('addresses.searchPlaceholder')}
              locatingLabel={t('addresses.locating')}
              useMyLocationLabel={t('addresses.useMyLocation')}
              loadingLabel={t('addresses.loadingMap')}
              errorLabel={t('addresses.mapError')}
            />
          </div>

          <div className="border-t border-ink-100 pt-5">
            <div className="space-y-4">
              <div>
                <label className="label">{t('addresses.label')}</label>
                <input
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="input"
                  placeholder={t('addresses.labelPlaceholder')}
                />
              </div>
              <div>
                <label className="label">{t('addresses.street')}</label>
                <input
                  required
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  className="input"
                  placeholder={t('addresses.streetPlaceholder')}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">{t('addresses.city')}</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{t('addresses.zip')}</label>
                  <input
                    value={form.zip}
                    onChange={(e) => setForm({ ...form, zip: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="sticky bottom-0 flex justify-end gap-2 border-t border-ink-100 bg-ink-50 px-6 py-4">
          <button type="button" onClick={onClose} className="btn-outline">
            {t('common.cancel')}
          </button>
          <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60">
            {busy ? '…' : t('addresses.saveAddress')}
          </button>
        </div>
      </form>
    </div>
  );
}
