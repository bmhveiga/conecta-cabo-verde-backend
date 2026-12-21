"use client";

import { Field, Select } from "./ui/primitives";
import { changeClassification, prioritizeCategories, type Catalog, type CatalogOption, type Classification } from "@/lib/catalog";

function SelectField({ name, label, options, value, placeholder, required, disabled, onChange }: {
  name: keyof Classification; label: string; options: CatalogOption[]; value: string;
  placeholder: string; required: boolean; disabled?: boolean; onChange: (id: string) => void;
}) {
  return <Field className="catalog-field" label={label}>
    <Select name={name} value={value} required={required} disabled={disabled}
      onChange={event => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </Select>
  </Field>;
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
      <SelectField name="categoryId" label="Categoria" options={prioritizeCategories(catalog.categories)} value={values.categoryId}
        required={required} disabled={disabled} placeholder={required ? "Selecionar categoria" : "Todas as categorias"}
        onChange={id => update("categoryId", id)} />
      <SelectField name="subcategoryId" label="Subcategoria" options={category?.subcategories ?? []} value={values.subcategoryId}
        required={required} disabled={disabled || !category}
        placeholder={!category ? "Escolha primeiro uma categoria" : required ? "Selecionar subcategoria" : "Todas as subcategorias"}
        onChange={id => update("subcategoryId", id)} />
    </div>
    <div className="catalog-pair">
      <SelectField name="islandId" label="Ilha" options={islands} value={values.islandId}
        required={required} disabled={disabled} placeholder={required ? "Selecionar ilha" : "Todas as ilhas"}
        onChange={id => update("islandId", id)} />
      <SelectField name="municipalityId" label="Município" options={island?.municipalities ?? []} value={values.municipalityId}
        required={required} disabled={disabled || !island}
        placeholder={!island ? "Escolha primeiro uma ilha" : required ? "Selecionar município" : "Todos os municípios"}
        onChange={id => update("municipalityId", id)} />
    </div>
  </>;
}
