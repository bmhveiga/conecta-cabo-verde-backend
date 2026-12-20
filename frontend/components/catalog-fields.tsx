"use client";

import { changeClassification, type Catalog, type CatalogOption, type Classification } from "@/lib/catalog";

function SelectField({ name, label, options, value, placeholder, required, disabled, onChange }: {
  name: keyof Classification; label: string; options: CatalogOption[]; value: string;
  placeholder: string; required: boolean; disabled?: boolean; onChange: (id: string) => void;
}) {
  return <label className="catalog-field">{label}
    <select name={name} value={value} required={required} disabled={disabled}
      onChange={event => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
  </label>;
}

export function CatalogFields({ catalog, values, onChange, required = false, disabled = false }: {
  catalog: Catalog; values: Classification; onChange: (values: Classification) => void;
  required?: boolean; disabled?: boolean;
}) {
  const category = catalog.categories.find(c => c.id === values.categoryId);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const island = islands.find(i => i.id === values.islandId);
  const update = (key: keyof Classification, id: string) => onChange(changeClassification(values, key, id));
  return <>
    <div className="catalog-pair">
      <SelectField name="categoryId" label="Category" options={catalog.categories} value={values.categoryId}
        required={required} disabled={disabled} placeholder={required ? "Select a category" : "All categories"}
        onChange={id => update("categoryId", id)} />
      <SelectField name="subcategoryId" label="Subcategory" options={category?.subcategories ?? []} value={values.subcategoryId}
        required={required} disabled={disabled || !category}
        placeholder={!category ? "Choose a category first" : required ? "Select a subcategory" : "All subcategories"}
        onChange={id => update("subcategoryId", id)} />
    </div>
    <div className="catalog-pair">
      <SelectField name="islandId" label="Island" options={islands} value={values.islandId}
        required={required} disabled={disabled} placeholder={required ? "Select an island" : "All islands"}
        onChange={id => update("islandId", id)} />
      <SelectField name="municipalityId" label="Municipality" options={island?.municipalities ?? []} value={values.municipalityId}
        required={required} disabled={disabled || !island}
        placeholder={!island ? "Choose an island first" : required ? "Select a municipality" : "All municipalities"}
        onChange={id => update("municipalityId", id)} />
    </div>
  </>;
}
