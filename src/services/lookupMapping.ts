import type { SelectOption } from '@/components/SelectInput/SelectInput';

/**
 * Turns a `GET /lookups/...` response into dropdown options.
 *
 * The one place that knows the lookup response shape. It accepts the list
 * directly, under `data`, or under the first array inside `data`, and reads
 * each item's value and text from the first key present below - so a change in
 * the backend's field names is a change to these two lists only.
 */
const VALUE_KEYS = [
    'code',
    'value',
    'id',
    'salutation_code',
    'nationality_code',
    'country_code',
    'iso_code',
] as const;

const LABEL_KEYS = [
    'description',
    'name',
    'label',
    'salutation_name',
    'salutation',
    'nationality_name',
    'nationality',
    'country_name',
    'display_name',
] as const;

type Loose = Record<string, unknown>;

const isObject = (value: unknown): value is Loose =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** The first key holding a non-empty string or a number, as a string. */
const firstText = (item: Loose, keys: readonly string[]): string | undefined => {
    for (const key of keys) {
        const value = item[key];
        if (typeof value === 'string' && value.trim()) {
            return value.trim();
        }
        if (typeof value === 'number') {
            return String(value);
        }
    }
    return undefined;
};

const firstArrayIn = (value: Loose): unknown[] | undefined =>
    Object.values(value).find((entry): entry is unknown[] => Array.isArray(entry));

/** Wherever the list sits in the response. */
const findItems = (payload: unknown): unknown[] => {
    if (Array.isArray(payload)) {
        return payload;
    }
    if (!isObject(payload)) {
        return [];
    }
    const { data } = payload;
    if (Array.isArray(data)) {
        return data;
    }
    if (isObject(data)) {
        return firstArrayIn(data) ?? [];
    }
    return firstArrayIn(payload) ?? [];
};

export const toLookupOptions = (payload: unknown): SelectOption[] => {
    // A 200 carrying `status: FAILED` has nothing to offer.
    if (isObject(payload) && payload.status === 'FAILED') {
        return [];
    }

    const seen = new Set<string>();
    const options: SelectOption[] = [];

    for (const item of findItems(payload)) {
        const option: SelectOption | undefined =
            typeof item === 'string' && item.trim()
                ? { value: item.trim(), label: item.trim() }
                : isObject(item)
                    ? (() => {
                        const value = firstText(item, VALUE_KEYS);
                        if (!value) {
                            return undefined;
                        }
                        return { value, label: firstText(item, LABEL_KEYS) ?? value };
                    })()
                    : undefined;

        if (option && !seen.has(option.value)) {
            seen.add(option.value);
            options.push(option);
        }
    }

    return options;
};