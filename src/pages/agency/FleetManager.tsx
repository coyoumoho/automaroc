import { useMemo, useState, type FormEvent } from 'react';
import { Car, Pencil, Plus, Trash2 } from 'lucide-react';
import { FUEL_TYPES, TRANSMISSIONS, VEHICLE_CATEGORIES, type VehicleInput } from '../../types';
import { useApp } from '../../store/AppStore';
import { useI18n } from '../../i18n';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ImageUpload } from '../../components/ui/ImageUpload';
import { VehicleImage } from '../../components/VehicleCard';
import { categoryPlaceholder } from '../../utils/image';
import { formatMoney } from '../../utils/format';

const EMPTY_FORM: VehicleInput = {
  name: '',
  brand: '',
  year: new Date().getFullYear(),
  pricePerDay: 300,
  category: 'economy',
  transmission: 'manual',
  fuel: 'diesel',
  seats: 5,
  image: '',
  available: true,
};

/** Fleet CRUD — add, edit, delete vehicles with image upload. */
export function FleetManager() {
  const { currentAgency, vehicles, saveVehicle, deleteVehicle, pushToast } = useApp();
  const { t } = useI18n();
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<VehicleInput>(EMPTY_FORM);
  const [deleting, setDeleting] = useState<string | null>(null);

  const myVehicles = useMemo(
    () =>
      currentAgency
        ? vehicles
            .filter((vehicle) => vehicle.agencyId === currentAgency.id)
            .sort((a, b) => b.createdAt - a.createdAt)
        : [],
    [vehicles, currentAgency],
  );

  const currencyLabel = currentAgency ? t(`currency.${currentAgency.currency}`) : '';

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (id: string) => {
    const vehicle = myVehicles.find((v) => v.id === id);
    if (!vehicle) return;
    setEditId(id);
    setForm({
      name: vehicle.name,
      brand: vehicle.brand,
      year: vehicle.year,
      pricePerDay: vehicle.pricePerDay,
      category: vehicle.category,
      transmission: vehicle.transmission,
      fuel: vehicle.fuel,
      seats: vehicle.seats,
      image: vehicle.image,
      available: vehicle.available,
    });
    setFormOpen(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || form.pricePerDay <= 0) {
      pushToast(t('common.required'), 'error');
      return;
    }
    saveVehicle(
      {
        ...form,
        name: form.name.trim(),
        brand: form.brand.trim(),
      },
      editId ?? undefined,
    );
    setFormOpen(false);
    pushToast(t('common.saved'));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-navy dark:text-white sm:text-2xl">
          {t('agency.tabs.fleet')} ({myVehicles.length})
        </h1>
        <button type="button" className="btn-primary !py-2 !text-xs" onClick={openCreate}>
          <Plus size={15} />
          {t('agency.fleet.add')}
        </button>
      </div>

      {myVehicles.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-navy/40 dark:bg-navy-deep dark:text-slate-500">
            <Car size={30} />
          </div>
          <p className="text-base font-extrabold text-navy dark:text-white">{t('agency.fleet.noVehicles')}</p>
          <p className="text-muted max-w-sm text-sm font-medium">{t('agency.fleet.noVehiclesText')}</p>
          <button type="button" className="btn-primary mt-2 !py-2 !text-xs" onClick={openCreate}>
            <Plus size={15} />
            {t('agency.fleet.add')}
          </button>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-edge text-xs font-extrabold text-navy/50 dark:border-navy-light dark:text-slate-400">
                <th className="px-5 py-4 text-start">{t('agency.fleet.name')}</th>
                <th className="px-4 py-4 text-start">{t('agency.fleet.category')}</th>
                <th className="px-4 py-4 text-start">{t('agency.fleet.price')}</th>
                <th className="px-4 py-4 text-start">{t('agency.fleet.transmission')}</th>
                <th className="px-4 py-4 text-center">{t('agency.fleet.seats')}</th>
                <th className="px-4 py-4 text-center">{t('agency.fleet.available')}</th>
                <th className="px-4 py-4 text-end">{t('admin.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge dark:divide-navy-light">
              {myVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="transition hover:bg-surface/60 dark:hover:bg-navy-deep/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <VehicleImage
                        vehicle={vehicle}
                        className="h-11 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-extrabold text-navy dark:text-white">{vehicle.name}</p>
                        <p className="text-[11px] font-bold text-navy/40 dark:text-slate-500">
                          {vehicle.brand} · {vehicle.year}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge bg-surface text-navy/70 dark:bg-navy-deep dark:text-slate-300">
                      {t(`categories.${vehicle.category}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-extrabold text-accent">
                      {formatMoney(vehicle.pricePerDay, currencyLabel)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-navy/70 dark:text-slate-300">
                    {t(`transmissions.${vehicle.transmission}`)}
                  </td>
                  <td className="px-4 py-3 text-center font-extrabold text-navy dark:text-white">
                    {vehicle.seats}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        saveVehicle(
                          {
                            name: vehicle.name,
                            brand: vehicle.brand,
                            year: vehicle.year,
                            pricePerDay: vehicle.pricePerDay,
                            category: vehicle.category,
                            transmission: vehicle.transmission,
                            fuel: vehicle.fuel,
                            seats: vehicle.seats,
                            image: vehicle.image,
                            available: !vehicle.available,
                          },
                          vehicle.id,
                        )
                      }
                      role="switch"
                      aria-checked={vehicle.available}
                      className={
                        vehicle.available
                          ? 'relative h-6 w-11 rounded-full bg-emerald-500 transition'
                          : 'relative h-6 w-11 rounded-full bg-navy/20 transition dark:bg-navy-light'
                      }
                    >
                      <span
                        className={
                          vehicle.available
                            ? 'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all start-[22px]'
                            : 'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all start-0.5'
                        }
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(vehicle.id)}
                        className="rounded-full bg-surface p-2 text-navy/60 transition hover:text-accent dark:bg-navy-deep dark:text-slate-300"
                        aria-label={t('common.edit')}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(vehicle.id)}
                        className="rounded-full bg-red-50 p-2 text-red-500 transition hover:bg-red-100 dark:bg-red-500/10"
                        aria-label={t('common.delete')}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / edit modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} size="md">
        <form onSubmit={submit} className="p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-navy dark:text-white">
            {editId ? t('agency.fleet.edit') : t('agency.fleet.add')}
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">{t('agency.fleet.name')} *</label>
              <input
                className="input"
                placeholder={t('agency.fleet.namePh')}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div>
              <label className="label">{t('agency.fleet.brand')}</label>
              <input
                className="input"
                placeholder={t('agency.fleet.brandPh')}
                value={form.brand}
                onChange={(event) => setForm({ ...form, brand: event.target.value })}
              />
            </div>
            <div>
              <label className="label">{t('agency.fleet.year')}</label>
              <input
                type="number"
                min={1990}
                max={new Date().getFullYear() + 1}
                className="input"
                value={form.year}
                onChange={(event) => setForm({ ...form, year: Number(event.target.value) })}
              />
            </div>
            <div>
              <label className="label">{t('agency.fleet.price')} *</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.pricePerDay}
                onChange={(event) => setForm({ ...form, pricePerDay: Number(event.target.value) })}
              />
            </div>
            <div>
              <label className="label">{t('agency.fleet.seats')}</label>
              <input
                type="number"
                min={2}
                max={9}
                className="input"
                value={form.seats}
                onChange={(event) => setForm({ ...form, seats: Number(event.target.value) })}
              />
            </div>
            <div>
              <label className="label">{t('agency.fleet.category')}</label>
              <select
                className="input"
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value as VehicleInput['category'] })
                }
              >
                {VEHICLE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`categories.${category}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t('agency.fleet.transmission')}</label>
              <select
                className="input"
                value={form.transmission}
                onChange={(event) =>
                  setForm({ ...form, transmission: event.target.value as VehicleInput['transmission'] })
                }
              >
                {TRANSMISSIONS.map((transmission) => (
                  <option key={transmission} value={transmission}>
                    {t(`transmissions.${transmission}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">{t('agency.fleet.fuel')}</label>
              <div className="flex flex-wrap gap-2">
                {FUEL_TYPES.map((fuel) => (
                  <button
                    key={fuel}
                    type="button"
                    onClick={() => setForm({ ...form, fuel })}
                    className={
                      form.fuel === fuel
                        ? 'rounded-full bg-accent px-4 py-2 text-xs font-extrabold text-white shadow-pill'
                        : 'rounded-full border border-edge bg-white px-4 py-2 text-xs font-extrabold text-navy/60 transition hover:border-accent hover:text-accent dark:border-navy-light dark:bg-navy dark:text-slate-300'
                    }
                  >
                    {t(`fuels.${fuel}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <label className="label">{t('agency.fleet.image')}</label>
              <ImageUpload
                value={form.image}
                onChange={(image) => setForm({ ...form, image })}
                placeholder={categoryPlaceholder(form.category)}
                placeholderLabel={t('agency.fleet.usePlaceholder')}
              />
            </div>

            <label className="col-span-2 flex cursor-pointer items-center gap-3 rounded-2xl bg-surface px-4 py-3.5 dark:bg-navy-deep">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[rgb(var(--accent-rgb,225_27_46))]"
                checked={form.available}
                onChange={(event) => setForm({ ...form, available: event.target.checked })}
              />
              <span className="text-sm font-bold text-navy dark:text-slate-200">
                {t('agency.fleet.available')}
              </span>
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button type="button" className="btn-soft" onClick={() => setFormOpen(false)}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-primary">
              {t('agency.fleet.save')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={t('common.delete')}
        message={t('agency.fleet.confirmDelete')}
        confirmLabel={t('common.delete')}
        onConfirm={() => {
          if (deleting) {
            deleteVehicle(deleting);
            pushToast(t('common.saved'));
          }
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
