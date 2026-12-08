import { Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { canRoleEditTemplates } from '../../lib/nutritionRules';
import { showActionToast, showErrorToast } from '../../lib/toast';
import { formatDateCompact } from '../../lib/utils';
import { formatMealTiming, formatQuantity } from '../../lib/nutritionUnits';
import { useAmsStore } from '../../store/useAmsStore';
import {
  ALLERGEN_OPTIONS,
  NUTRITION_DAY_TYPES,
  NUTRITION_TEMPLATE_PREFERENCES,
  type AllergenOption,
  type NutritionDayType,
  type NutritionMealItem,
  type NutritionMealSlot,
  type NutritionTemplate,
  type NutritionTemplatePreference,
  type NutritionTemplatePreferenceVariant,
} from '../../types/ams';
import {
  ConfirmDialog,
  DataTable,
  DetailSheet,
  LibraryEmptyState,
  PageHeader,
  StatusChip,
  type DataTableColumn,
} from '../library/LibraryPrimitives';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { MealTimingPicker, NutritionStatusChip, QuantityInput, type NutritionStatusKind } from './NutritionPrimitives';
import { SquadPlanSheet, type SquadPlanPreset } from './SquadPlanSheet';

const TEMPLATE_STATUS_KIND: Record<NutritionTemplate['status'], NutritionStatusKind> = {
  Active: 'confirmed',
  Retired: 'no-data',
};

const FIELD_CLS =
  'w-full min-h-[48px] md:min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800';
const ROW_BTN_CLS = 'min-h-[48px] md:min-h-[44px]';

export function NutritionTemplatesPage({ embedded = false }: { embedded?: boolean }) {
  const {
    activeRole,
    nutritionTemplates,
    nutritionPlans,
    athletes,
    saveNutritionTemplate,
    retireNutritionTemplate,
    updatePlansFromTemplate,
  } = useAmsStore();
  const [squadPreset, setSquadPreset] = useState<SquadPlanPreset | null>(null);
  const [updateTarget, setUpdateTarget] = useState<NutritionTemplate | null>(null);
  // C9: plans built from an older version of an Active template.
  const stalePlansFor = (t: NutritionTemplate) =>
    nutritionPlans.filter(
      (p) =>
        (p.status === 'Published' || p.status === 'Draft') &&
        (p.sourceTemplates ?? []).some((st) => st.templateId === t.id && st.version < t.version)
    );
  const staleTemplates = nutritionTemplates
    .filter((t) => t.status === 'Active')
    .map((t) => ({ t, plans: stalePlansFor(t) }))
    .filter((x) => x.plans.length > 0);

  // The Nutritionist creates, edits and retires templates. No approval step.
  const canEdit = canRoleEditTemplates(activeRole);

  const [showRetired, setShowRetired] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [viewTemplate, setViewTemplate] = useState<NutritionTemplate | null>(null);
  const [retireTarget, setRetireTarget] = useState<NutritionTemplate | null>(null);

  // Builder state
  const [editingTemplateId, setEditingTemplateId] = useState<string | undefined>(undefined);
  const [builderTab, setBuilderTab] = useState<'base' | 'prefs' | 'notes'>('base');
  const [name, setName] = useState('');
  const [dayType, setDayType] = useState<NutritionDayType>('Hard');
  const [preference, setPreference] = useState<NutritionTemplatePreference>('Veg');
  const [slots, setSlots] = useState<NutritionMealSlot[]>([]);
  const [preferenceVariants, setPreferenceVariants] = useState<
    NutritionTemplatePreferenceVariant[]
  >([]);
  const [notes, setNotes] = useState('');

  const visibleTemplates = useMemo(() => {
    return nutritionTemplates
      .filter((t) => (showRetired ? true : t.status !== 'Retired'))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [nutritionTemplates, showRetired]);

  if (!canEdit) {
    return (
      <LibraryEmptyState
        variant="not-available"
        title="Not available"
        description="Only a Nutritionist can manage nutrition templates."
      />
    );
  }

  const openCreateBuilder = () => {
    setEditingTemplateId(undefined);
    setBuilderTab('base');
    setName('');
    setDayType('Hard');
    setPreference('Veg');
    setSlots([
      {
        id: `slot-${Date.now()}`,
        slotName: 'Breakfast',
        timing: { mode: 'Clock', time: '08:00' },
        items: [],
      },
    ]);
    setPreferenceVariants(
      NUTRITION_TEMPLATE_PREFERENCES.map((p) => ({
        preference: p,
        summary: '',
        slots: [],
      }))
    );
    setNotes('');
    setBuilderOpen(true);
  };

  const openEditBuilder = (tpl: NutritionTemplate) => {
    setEditingTemplateId(tpl.id);
    setBuilderTab('base');
    setName(tpl.name);
    setDayType(tpl.dayType);
    setPreference(tpl.preference);
    setSlots(
      tpl.slots.map((s) => ({
        ...s,
        items: s.items.map((i) => ({ ...i, allergenTags: [...i.allergenTags] })),
      }))
    );
    setPreferenceVariants(
      NUTRITION_TEMPLATE_PREFERENCES.map((p) => {
        const existing = tpl.preferenceVariants.find((pv) => pv.preference === p);
        return existing ?? { preference: p, summary: '', slots: [] };
      })
    );
    setNotes(tpl.notes);
    setBuilderOpen(true);
  };

  const addSlot = () => {
    setSlots((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        slotName: 'Meal slot',
        timing: { mode: 'Relative', anchor: 'Before training', minutes: 60 },
        items: [],
      },
    ]);
  };

  const addItemToSlot = (slotId: string) => {
    const newItem: NutritionMealItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodGroup: '',
      quantity: 100,
      unit: 'g',
      allergenTags: [],
      preferenceTag: preference,
    };
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, items: [...s.items, newItem] } : s))
    );
  };

  const updateItem = (
    slotId: string,
    itemId: string,
    patch: Partial<NutritionMealItem>
  ) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? {
              ...s,
              items: s.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
          : s
      )
    );
  };

  const toggleAllergenTag = (slotId: string, itemId: string, tag: AllergenOption) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? {
              ...s,
              items: s.items.map((it) => {
                if (it.id !== itemId) return it;
                const has = it.allergenTags.includes(tag);
                return {
                  ...it,
                  allergenTags: has
                    ? it.allergenTags.filter((x) => x !== tag)
                    : [...it.allergenTags, tag],
                };
              }),
            }
          : s
      )
    );
  };

  const handleSaveTemplate = () => {
    const res = saveNutritionTemplate({
      id: editingTemplateId,
      name,
      dayType,
      preference,
      slots,
      preferenceVariants: preferenceVariants.filter((pv) => pv.summary.trim().length > 0),
      notes,
    });
    if (!res.ok) {
      showErrorToast(res.error ?? 'Could not save template.');
      return;
    }
    showActionToast(
      editingTemplateId
        ? 'Template updated. Plans already published keep their own copy.'
        : 'Template saved. It is ready to use in plans.',
      false
    );
    setBuilderOpen(false);
  };

  const columns: DataTableColumn<NutritionTemplate>[] = [
    {
      key: 'name',
      header: 'Template',
      render: (t) => (
        <div>
          <div className="font-medium text-slate-900 dark:text-slate-100">{t.name}</div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {t.slots.length} meal slot{t.slots.length === 1 ? '' : 's'}
          </div>
        </div>
      ),
    },
    {
      key: 'dayType',
      header: 'Day type',
      render: (t) => <span>{t.dayType}</span>,
    },
    {
      key: 'preference',
      header: 'Preference',
      render: (t) => <span>{t.preference}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <NutritionStatusChip kind={TEMPLATE_STATUS_KIND[t.status]} label={t.status} />
      ),
    },
    {
      key: 'version',
      header: 'Version',
      numeric: true,
      render: (t) => <span className="font-mono tabular-nums">v{t.version}</span>,
    },
    {
      key: 'author',
      header: 'Author',
      render: (t) => <span>{t.authorName}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (t) => (
        <div
          className="flex flex-wrap items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={ROW_BTN_CLS}
            onClick={() => setViewTemplate(t)}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>View</span>
          </Button>
          {canEdit && t.status === 'Active' && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={ROW_BTN_CLS}
              onClick={() => openEditBuilder(t)}
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          )}
          {canEdit && t.status === 'Active' && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={ROW_BTN_CLS}
              onClick={() => setSquadPreset({ templateId: t.id })}
            >
              Apply to athletes
            </Button>
          )}
          {canEdit && t.status !== 'Retired' && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={ROW_BTN_CLS}
              onClick={() => setRetireTarget(t)}
            >
              Retire
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 text-sm">
      {!embedded && (
        <PageHeader
          title="Templates"
          subtitle="Demo data · Food groups with metric amounts (g, ml, piece) and timings. No calories. Retired templates stay hidden from plan selection."
          actions={
            canEdit ? (
              <Button type="button" className={ROW_BTN_CLS} onClick={openCreateBuilder}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create template</span>
              </Button>
            ) : undefined
          }
        />
      )}

      {canEdit &&
        staleTemplates.map(({ t, plans }) => (
          <div
            key={t.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 dark:border-indigo-900 dark:bg-indigo-950/30"
          >
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {plans.length} {plans.length === 1 ? 'plan uses' : 'plans use'} the previous version of {t.name}
            </span>
            <Button type="button" className={ROW_BTN_CLS} onClick={() => setUpdateTarget(t)}>
              Update plans
            </Button>
          </div>
        ))}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip label="Demo data" tone="neutral" />
          <label className="inline-flex min-h-[48px] md:min-h-[44px] items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={showRetired}
              onChange={(e) => setShowRetired(e.target.checked)}
            />
            <span>Show retired templates</span>
          </label>
        </div>
        {embedded && canEdit && (
          <Button type="button" className={ROW_BTN_CLS} onClick={openCreateBuilder}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create template</span>
          </Button>
        )}
      </div>

      <DataTable
        rows={visibleTemplates}
        columns={columns}
        rowKey={(t) => t.id}
        onRowClick={(t) => setViewTemplate(t)}
        renderPhoneCard={(t) => ({
          title: t.name,
          subtitle: `${t.dayType} · ${t.preference} · v${t.version}`,
          badge: <NutritionStatusChip kind={TEMPLATE_STATUS_KIND[t.status]} label={t.status} />,
          facts: [
            { label: 'Author', value: t.authorName },
            { label: 'Updated', value: formatDateCompact(t.updatedAt.slice(0, 10)) },
          ],
        })}
        emptySlot={
          <LibraryEmptyState
            variant="nothing-yet"
            title="No templates shown"
            description="Create a template once and reuse it when building athlete plans."
          />
        }
      />

      {/* Read-only Template Detail Sheet */}
      <DetailSheet
        open={Boolean(viewTemplate)}
        onClose={() => setViewTemplate(null)}
        title={viewTemplate ? `${viewTemplate.name} (v${viewTemplate.version})` : 'Template'}
        subtitle={
          viewTemplate
            ? `${viewTemplate.dayType} · ${viewTemplate.preference} · ${viewTemplate.status}`
            : undefined
        }
        footer={
          viewTemplate && (
            <>
              {canEdit && viewTemplate.status === 'Active' && (
                <Button
                  type="button"
                  variant="outline"
                  className={ROW_BTN_CLS}
                  onClick={() => {
                    openEditBuilder(viewTemplate);
                    setViewTemplate(null);
                  }}
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>Edit template</span>
                </Button>
              )}
            </>
          )
        }
      >
        {viewTemplate && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <NutritionStatusChip
                kind={TEMPLATE_STATUS_KIND[viewTemplate.status]}
                label={viewTemplate.status}
              />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                v{viewTemplate.version}
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 space-y-1 dark:border-slate-800">
              <div>Author: {viewTemplate.authorName}</div>
              <div>Last updated: {viewTemplate.updatedAt.replace('T', ' ')}</div>
              {viewTemplate.retiredByName && (
                <div>
                  Retired by: {viewTemplate.retiredByName} (
                  {viewTemplate.retiredAt?.replace('T', ' ')})
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-900 dark:text-slate-100">Base day</div>
              {viewTemplate.slots.map((slot) => (
                <div
                  key={slot.id}
                  className="rounded-lg border border-slate-200 p-3 space-y-1.5 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{slot.slotName}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{formatMealTiming(slot.timing)}</span>
                  </div>
                  {slot.items.map((it) => (
                    <div
                      key={it.id}
                      className="rounded border border-slate-100 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="font-medium">{it.foodGroup}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        Amount: {formatQuantity(it.quantity, it.unit)} · Preference: {it.preferenceTag}
                        {it.allergenTags.length > 0
                          ? ` · Allergens: ${it.allergenTags.join(', ')}`
                          : ''}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {viewTemplate.preferenceVariants.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Preference versions
                </div>
                {viewTemplate.preferenceVariants.map((pv) => (
                  <div
                    key={pv.preference}
                    className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800"
                  >
                    <div className="font-medium">{pv.preference}</div>
                    <div className="text-slate-600 dark:text-slate-300">{pv.summary}</div>
                  </div>
                ))}
              </div>
            )}

            {viewTemplate.notes && (
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="font-semibold mb-1">Notes</div>
                <p className="text-slate-600 dark:text-slate-300">{viewTemplate.notes}</p>
              </div>
            )}
          </div>
        )}
      </DetailSheet>

      {/* Template Builder Sheet (Nutritionist only) */}
      <DetailSheet
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        title={
          editingTemplateId
            ? 'Edit template'
            : 'Create template'
        }
        subtitle="Food groups, metric amounts, timings and allergen tags. No calories."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className={ROW_BTN_CLS}
              onClick={() => setBuilderOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" className={ROW_BTN_CLS} onClick={handleSaveTemplate}>
              {editingTemplateId ? 'Save changes' : 'Save template'}
            </Button>
          </>
        }
      >
        <Tabs
          value={builderTab}
          onValueChange={(v) => setBuilderTab(v as 'base' | 'prefs' | 'notes')}
        >
          <TabsList className="flex w-full flex-wrap h-auto">
            <TabsTrigger value="base" className="min-h-[44px] text-sm">Base day</TabsTrigger>
            <TabsTrigger value="prefs" className="min-h-[44px] text-sm">Preference version</TabsTrigger>
            <TabsTrigger value="notes" className="min-h-[44px] text-sm">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="base" className="mt-3 space-y-4 text-sm">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Required fields are marked *
            </p>
            <div className="space-y-1">
              <label htmlFor="tpl-name" className="text-sm font-medium block">
                Template name *
              </label>
              <input
                id="tpl-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Moderate day egg"
                className={FIELD_CLS}
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label htmlFor="tpl-day-type" className="text-sm font-medium block">
                  Day type
                </label>
                <select
                  id="tpl-day-type"
                  value={dayType}
                  onChange={(e) => setDayType(e.target.value as NutritionDayType)}
                  className={FIELD_CLS}
                >
                  {NUTRITION_DAY_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="tpl-preference" className="text-sm font-medium block">
                  Preference
                </label>
                <select
                  id="tpl-preference"
                  value={preference}
                  onChange={(e) =>
                    setPreference(e.target.value as NutritionTemplatePreference)
                  }
                  className={FIELD_CLS}
                >
                  {NUTRITION_TEMPLATE_PREFERENCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span className="font-semibold">Meal slots &amp; food groups</span>
              <Button type="button" variant="outline" className={ROW_BTN_CLS} onClick={addSlot}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add meal slot</span>
              </Button>
            </div>

            <div className="space-y-3">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className="rounded-lg border border-slate-200 p-3 space-y-2.5 dark:border-slate-800"
                >
                  <div className="grid grid-cols-[1fr_auto] gap-2 items-start">
                    <div className="grid grid-cols-1 gap-2">
                    <input
                      aria-label="Slot name"
                      value={slot.slotName}
                      onChange={(e) =>
                        setSlots((prev) =>
                          prev.map((s) =>
                            s.id === slot.id ? { ...s, slotName: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Slot name"
                      className={`${FIELD_CLS} font-medium`}
                    />
                    <MealTimingPicker
                      label="Meal timing"
                      value={slot.timing}
                      onChange={(timing) =>
                        setSlots((prev) => prev.map((s) => (s.id === slot.id ? { ...s, timing } : s)))
                      }
                    />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSlots((prev) => prev.filter((s) => s.id !== slot.id))
                      }
                      aria-label="Remove slot"
                      className="inline-flex h-12 w-12 md:h-11 md:w-11 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {slot.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded border border-slate-200 bg-slate-50/60 p-2.5 space-y-2 dark:border-slate-700 dark:bg-slate-800/40"
                    >
                      <div className="grid grid-cols-1 gap-2">
                        <input
                          aria-label="Food group"
                          value={item.foodGroup}
                          onChange={(e) =>
                            updateItem(slot.id, item.id, { foodGroup: e.target.value })
                          }
                          placeholder="Food group"
                          className={FIELD_CLS}
                        />
                        <QuantityInput
                          label="Amount"
                          quantity={item.quantity}
                          unit={item.unit}
                          onChange={({ quantity, unit }) =>
                            updateItem(slot.id, item.id, { quantity: quantity ?? 0, unit })
                          }
                        />
                        <select
                          aria-label="Preference tag"
                          value={item.preferenceTag}
                          onChange={(e) =>
                            updateItem(slot.id, item.id, {
                              preferenceTag: e.target.value as NutritionTemplatePreference,
                            })
                          }
                          className={FIELD_CLS}
                        >
                          {NUTRITION_TEMPLATE_PREFERENCES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Allergens:</span>
                        {ALLERGEN_OPTIONS.map((alg) => (
                          <label
                            key={alg}
                            className="inline-flex min-h-[48px] md:min-h-[44px] items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs cursor-pointer dark:border-slate-700 dark:bg-slate-900"
                          >
                            <input
                              type="checkbox"
                              checked={item.allergenTags.includes(alg)}
                              onChange={() => toggleAllergenTag(slot.id, item.id, alg)}
                            />
                            <span>{alg}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className={ROW_BTN_CLS}
                    onClick={() => addItemToSlot(slot.id)}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add food item</span>
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="prefs" className="mt-3 space-y-4 text-sm">
            {preferenceVariants.map((pv) => (
              <div key={pv.preference} className="space-y-1">
                <label htmlFor={`tpl-pref-${pv.preference}`} className="text-sm font-medium block">
                  {pv.preference} adaptation
                </label>
                <textarea
                  id={`tpl-pref-${pv.preference}`}
                  rows={2}
                  value={pv.summary}
                  onChange={(e) =>
                    setPreferenceVariants((prev) =>
                      prev.map((x) =>
                        x.preference === pv.preference
                          ? { ...x, summary: e.target.value }
                          : x
                      )
                    )
                  }
                  placeholder={`How this template adapts for ${pv.preference}...`}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="notes" className="mt-3 space-y-2 text-sm">
            <label htmlFor="tpl-notes" className="text-sm font-medium block">
              Template notes
            </label>
            <textarea
              id="tpl-notes"
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Practical guidance for when to choose this template..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </TabsContent>
        </Tabs>
      </DetailSheet>

      <ConfirmDialog
        open={Boolean(retireTarget)}
        onOpenChange={(o) => {
          if (!o) setRetireTarget(null);
        }}
        title={`Retire ${retireTarget?.name ?? 'template'}?`}
        description="Retired templates are hidden from new plan selection. Existing published plans remain unchanged."
        confirmLabel="Retire template"
        onConfirm={() => {
          if (!retireTarget) return;
          const res = retireNutritionTemplate(retireTarget.id);
          if (res.ok) showActionToast('Template retired.', false);
          else showErrorToast(res.error ?? 'Could not retire template.');
          setRetireTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(updateTarget)}
        onOpenChange={(o) => {
          if (!o) setUpdateTarget(null);
        }}
        title={`Update plans to ${updateTarget?.name ?? 'template'} v${updateTarget?.version ?? ''}?`}
        description={(() => {
          if (!updateTarget) return '';
          const plans = stalePlansFor(updateTarget);
          const skip = plans.filter((p) => p.customised).map((p) => athletes.find((a) => a.id === p.athleteId)?.name ?? p.athleteId);
          const n = plans.length - skip.length;
          return `${n} ${n === 1 ? 'plan gets' : 'plans get'} a new version from the updated template.${
            skip.length > 0 ? ` Customised plans are skipped: ${skip.join(', ')}.` : ''
          }`;
        })()}
        confirmLabel="Update plans"
        onConfirm={() => {
          if (!updateTarget) return;
          const res = updatePlansFromTemplate(updateTarget.id);
          if (res.ok) showActionToast(`Updated ${res.updated} · Skipped ${res.skipped} customised`, false);
          else showErrorToast(res.error ?? 'Could not update plans.');
          setUpdateTarget(null);
        }}
      />

      <SquadPlanSheet preset={squadPreset} onClose={() => setSquadPreset(null)} />
    </div>
  );
}
