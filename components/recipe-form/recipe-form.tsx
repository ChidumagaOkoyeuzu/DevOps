// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// The create / edit recipe form. Ingredient and step rows can be added,
// removed and reordered; the server action reads them in the order shown.

import Image from "next/image";
import { startTransition, useActionState, useState } from "react";
import { saveRecipe, type RecipeFormState } from "@/app/actions/recipes";
import { DIETARY_TAGS } from "@/lib/recipes/dietary";
import type { RecipeFormDefaults, TribeOption } from "@/lib/kitchen";
import { RECIPE_UNITS } from "@/lib/units";
import { MAX_RECIPE_PHOTOS } from "@/lib/upload-limits";

const INPUT =
  "h-11 w-full border border-field bg-surface px-3 text-sm placeholder:text-muted";
const LABEL = "text-sm font-semibold";
const SMALL_BUTTON =
  "inline-flex h-9 items-center border border-field px-3 text-xs font-semibold hover:bg-black/5 disabled:opacity-40 dark:hover:bg-white/10";

// Which error each input clears when it changes
const FIELD_ERROR: Record<string, string> = {
  ingredientName: "ingredients",
  ingredientQuantity: "ingredients",
  ingredientUnit: "ingredients",
  step: "steps",
  tribe: "tribe",
  keepPhoto: "photos",
};

// Submits without React's automatic form reset, so a failed save keeps
// everything the person typed (the reset would clear every field)
function keepValues(action: (formData: FormData) => void) {
  return (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
}

type Row<T> = T & { key: number };
let nextKey = 1;
const withKey = <T,>(value: T): Row<T> => ({ ...value, key: nextKey++ });

function moved<T>(list: T[], index: number, by: number): T[] {
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(index + by, 0, item);
  return copy;
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="text-xs text-danger">
      {error}
    </p>
  );
}

export function RecipeForm({
  tribes,
  recipe,
}: {
  tribes: TribeOption[];
  recipe?: RecipeFormDefaults; // left out for a new recipe
}) {
  const [state, action, pending] = useActionState<RecipeFormState, FormData>(
    saveRecipe.bind(null, recipe?.id ?? null),
    {},
  );
  // Hide a field's error once the person changes that field
  const [touched, setTouched] = useState<[RecipeFormState, string[]]>([
    state,
    [],
  ]);
  const fixed = touched[0] === state ? touched[1] : [];
  const errors = Object.fromEntries(
    Object.entries(state.errors ?? {}).filter(([key]) => !fixed.includes(key)),
  ) as NonNullable<RecipeFormState["errors"]>;

  function markChanged(event: React.FormEvent<HTMLFormElement>) {
    const name = (event.target as HTMLInputElement).name;
    const key = FIELD_ERROR[name] ?? name;
    if (!fixed.includes(key)) setTouched([state, [...fixed, key]]);
  }

  const [ingredients, setIngredients] = useState(() =>
    (recipe?.ingredients.length
      ? recipe.ingredients.map((line) => ({
          name: line.name,
          quantity: line.quantity === null ? "" : String(line.quantity),
          unit: line.unit ?? "",
        }))
      : [
          { name: "", quantity: "", unit: "" },
          { name: "", quantity: "", unit: "" },
        ]
    ).map(withKey),
  );
  const [steps, setSteps] = useState(() =>
    (recipe?.steps.length ? recipe.steps : ["", ""]).map((text) =>
      withKey({ text }),
    ),
  );
  const [keptPhotos, setKeptPhotos] = useState(recipe?.photos ?? []);
  const [previews, setPreviews] = useState<string[]>([]);

  function updateIngredient(index: number, field: string, value: string) {
    setIngredients((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  return (
    <form
      onSubmit={keepValues(action)}
      onChange={markChanged}
      noValidate
      className="mt-8 flex flex-col gap-8"
    >
      {Object.keys(errors).length > 0 && (
        <p
          role="alert"
          className="border border-danger p-3 text-sm text-danger"
        >
          Some things need fixing. They&apos;re marked below.
        </p>
      )}

      {/* The basics */}
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className={LABEL}>
          Recipe name
        </label>
        <input
          id="title"
          name="title"
          defaultValue={recipe?.title}
          maxLength={100}
          placeholder="e.g. Grandma's egusi soup"
          aria-invalid={errors.title ? true : undefined}
          aria-describedby="title-error"
          className={INPUT}
        />
        <ErrorText id="title-error" error={errors.title} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="description" className={LABEL}>
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={recipe?.description}
          placeholder="What makes this dish special? When do you cook it?"
          aria-describedby="description-error"
          className={`${INPUT} h-auto py-2`}
        />
        <ErrorText id="description-error" error={errors.description} />
      </div>

      <div className="grid gap-5 sm:grid-cols-4">
        <div className="flex flex-col gap-2 sm:col-span-1">
          <label htmlFor="tribe" className={LABEL}>
            Tribe
          </label>
          <select
            id="tribe"
            name="tribe"
            defaultValue={recipe?.tribeSlug ?? ""}
            aria-invalid={errors.tribe ? true : undefined}
            aria-describedby="tribe-error"
            className={INPUT}
          >
            <option value="" disabled>
              Choose…
            </option>
            {tribes.map((tribe) => (
              <option key={tribe.slug} value={tribe.slug}>
                {tribe.name}
              </option>
            ))}
          </select>
          <ErrorText id="tribe-error" error={errors.tribe} />
        </div>
        {(
          [
            ["prepMinutes", "Prep (mins)", recipe?.prepMinutes],
            ["cookMinutes", "Cook (mins)", recipe?.cookMinutes],
            ["servings", "Serves", recipe?.servings],
          ] as const
        ).map(([name, label, value]) => (
          <div key={name} className="flex flex-col gap-2">
            <label htmlFor={name} className={LABEL}>
              {label}
            </label>
            <input
              id={name}
              name={name}
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={value ?? ""}
              aria-describedby={`${name}-error`}
              className={INPUT}
            />
            <ErrorText id={`${name}-error`} error={errors[name]} />
          </div>
        ))}
      </div>

      {/* Ingredients */}
      <fieldset className="flex flex-col gap-3">
        <legend className="font-heading text-2xl font-bold text-ink-strong">
          Ingredients
        </legend>
        <p className="text-xs text-muted">
          Leave the amount empty for things like &quot;salt, to taste&quot;.
        </p>
        <ul className="flex flex-col gap-3">
          {ingredients.map((row, index) => (
            <li
              key={row.key}
              className="grid grid-cols-[5rem_6rem_1fr] gap-2 sm:grid-cols-[5rem_6rem_1fr_auto]"
            >
              <label className="sr-only" htmlFor={`qty-${row.key}`}>
                Amount for ingredient {index + 1}
              </label>
              <input
                id={`qty-${row.key}`}
                name="ingredientQuantity"
                inputMode="decimal"
                placeholder="e.g. 2"
                value={row.quantity}
                onChange={(e) =>
                  updateIngredient(index, "quantity", e.target.value)
                }
                className={INPUT}
              />
              <label className="sr-only" htmlFor={`unit-${row.key}`}>
                Unit for ingredient {index + 1}
              </label>
              <select
                id={`unit-${row.key}`}
                name="ingredientUnit"
                value={row.unit}
                onChange={(e) =>
                  updateIngredient(index, "unit", e.target.value)
                }
                className={INPUT}
              >
                <option value="">no unit</option>
                {RECIPE_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor={`name-${row.key}`}>
                Ingredient {index + 1}
              </label>
              <input
                id={`name-${row.key}`}
                name="ingredientName"
                placeholder="long grain rice, rinsed"
                value={row.name}
                onChange={(e) =>
                  updateIngredient(index, "name", e.target.value)
                }
                className={INPUT}
              />
              <div className="col-span-3 flex gap-1 sm:col-span-1">
                <button
                  type="button"
                  aria-label={`Move ingredient ${index + 1} up`}
                  disabled={index === 0}
                  onClick={() => setIngredients((r) => moved(r, index, -1))}
                  className={SMALL_BUTTON}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ingredient ${index + 1} down`}
                  disabled={index === ingredients.length - 1}
                  onClick={() => setIngredients((r) => moved(r, index, 1))}
                  className={SMALL_BUTTON}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={`Remove ingredient ${index + 1}`}
                  disabled={ingredients.length === 1}
                  onClick={() =>
                    setIngredients((r) => r.filter((_, i) => i !== index))
                  }
                  className={SMALL_BUTTON}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <ErrorText id="ingredients-error" error={errors.ingredients} />
        <button
          type="button"
          onClick={() =>
            setIngredients((r) => [
              ...r,
              withKey({ name: "", quantity: "", unit: "" }),
            ])
          }
          className={`${SMALL_BUTTON} self-start`}
        >
          + Add ingredient
        </button>
      </fieldset>

      {/* Method */}
      <fieldset className="flex flex-col gap-3">
        <legend className="font-heading text-2xl font-bold text-ink-strong">
          Method
        </legend>
        <ol className="flex flex-col gap-3">
          {steps.map((row, index) => (
            <li key={row.key} className="flex gap-3">
              <span
                aria-hidden="true"
                className="w-6 pt-2 font-heading text-xl font-bold text-muted"
              >
                {index + 1}
              </span>
              <div className="flex flex-1 flex-col gap-2">
                <label className="sr-only" htmlFor={`step-${row.key}`}>
                  Step {index + 1}
                </label>
                <textarea
                  id={`step-${row.key}`}
                  name="step"
                  rows={2}
                  value={row.text}
                  placeholder="Describe this step"
                  onChange={(e) =>
                    setSteps((r) =>
                      r.map((s, i) =>
                        i === index ? { ...s, text: e.target.value } : s,
                      ),
                    )
                  }
                  className={`${INPUT} h-auto py-2`}
                />
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Move step ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => setSteps((r) => moved(r, index, -1))}
                    className={SMALL_BUTTON}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move step ${index + 1} down`}
                    disabled={index === steps.length - 1}
                    onClick={() => setSteps((r) => moved(r, index, 1))}
                    className={SMALL_BUTTON}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove step ${index + 1}`}
                    disabled={steps.length === 1}
                    onClick={() =>
                      setSteps((r) => r.filter((_, i) => i !== index))
                    }
                    className={SMALL_BUTTON}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <ErrorText id="steps-error" error={errors.steps} />
        <button
          type="button"
          onClick={() => setSteps((r) => [...r, withKey({ text: "" })])}
          className={`${SMALL_BUTTON} self-start`}
        >
          + Add step
        </button>
      </fieldset>

      {/* Photos */}
      <fieldset className="flex flex-col gap-3">
        <legend className="font-heading text-2xl font-bold text-ink-strong">
          Photos
        </legend>
        <p className="text-xs text-muted">
          Up to {MAX_RECIPE_PHOTOS} photos, JPG, PNG or WebP, 4 MB each. The
          first one is the cover.
        </p>
        {keptPhotos.length > 0 && (
          <ul className="flex flex-wrap gap-3">
            {keptPhotos.map((url) => (
              <li key={url} className="flex flex-col items-start gap-1">
                <input type="hidden" name="keepPhoto" value={url} />
                <Image
                  src={url}
                  alt=""
                  width={120}
                  height={90}
                  unoptimized={url.startsWith("/uploads/")}
                  className="h-[90px] w-[120px] object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setKeptPhotos((photos) => photos.filter((p) => p !== url))
                  }
                  className="text-xs text-danger underline"
                >
                  Remove photo
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="photos" className={LABEL}>
          Add photos
        </label>
        <input
          id="photos"
          name="photos"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          aria-describedby="photos-error"
          onChange={(e) =>
            setPreviews(
              Array.from(e.target.files ?? []).map((file) =>
                URL.createObjectURL(file),
              ),
            )
          }
          className="text-sm file:mr-3 file:h-10 file:border file:border-field file:bg-surface file:px-4 file:font-semibold"
        />
        {previews.length > 0 && (
          <ul className="flex flex-wrap gap-3" aria-label="New photos">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image
              <img
                key={src}
                src={src}
                alt=""
                className="h-[90px] w-[120px] object-cover"
              />
            ))}
          </ul>
        )}
        <ErrorText id="photos-error" error={errors.photos} />
      </fieldset>

      {/* Dietary and who can see it */}
      <fieldset className="flex flex-col gap-3">
        <legend className="font-heading text-2xl font-bold text-ink-strong">
          Dietary
        </legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {DIETARY_TAGS.map((tag) => (
            <label key={tag.slug} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="dietary"
                value={tag.slug}
                defaultChecked={recipe?.dietary.includes(tag.slug)}
                className="size-5 accent-primary"
              />
              {tag.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="font-heading text-2xl font-bold text-ink-strong">
          Who can see it
        </legend>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="radio"
            name="visibility"
            value="public"
            defaultChecked={recipe?.isPublic ?? true}
            className="mt-0.5 size-5 accent-primary"
          />
          <span>
            <strong>Public</strong>: anyone can find and cook it
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="radio"
            name="visibility"
            value="private"
            defaultChecked={recipe ? !recipe.isPublic : false}
            className="mt-0.5 size-5 accent-primary"
          />
          <span>
            <strong>Private</strong>: only you can see it, in My kitchen
          </span>
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="h-12 bg-primary text-sm font-bold text-on-primary disabled:opacity-60 sm:w-60"
      >
        {pending ? "Saving…" : recipe ? "Save changes" : "Publish recipe"}
      </button>
    </form>
  );
}
