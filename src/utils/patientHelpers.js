export function flattenPatientRecord(p) {
    if (!p || typeof p !== "object") return p;
    const attrs = p.attributes;
    if (attrs && typeof attrs === "object" && !Array.isArray(attrs)) {
        const { attributes: _ignored, ...rest } = p;
        return { ...rest, ...attrs };
    }
    return p;
}

export function normalizePatientList(payload) {
    let list = [];

    if (Array.isArray(payload)) {
        list = payload;
    } else if (payload?.data && Array.isArray(payload.data)) {
        list = payload.data;
    } else if (
        payload?.data?.data &&
        Array.isArray(payload.data.data)
    ) {
        list = payload.data.data;
    } else if (payload?.patients && Array.isArray(payload.patients)) {
        list = payload.patients;
    } else {
        return [];
    }

    return list.map((item) => flattenPatientRecord(item));
}

export function getPatientLabel(p, index) {
    if (!p || typeof p !== "object") return `Patient ${index + 1}`;
    const name =
        p.name ??
        p.full_name ??
        [p.first_name, p.last_name].filter(Boolean).join(" ").trim();
    if (name) return name;
    if (p.email) return p.email;
    if (p.id != null) return `Patient #${p.id}`;
    return `Patient ${index + 1}`;
}

export function getPatientKey(p, index) {
    if (p && typeof p === "object" && p.id != null) return String(p.id);
    return `row-${index}`;
}

const DEFAULT_API_ORIGIN = "http://127.0.0.1:8000";

function coerceImageString(value, depth = 0) {
    if (value == null || depth > 4) return null;
    if (typeof value === "string") {
        const t = value.trim();
        return t || null;
    }
    if (Array.isArray(value)) {
        for (const item of value) {
            const s = coerceImageString(item, depth + 1);
            if (s) return s;
        }
        return null;
    }
    if (typeof value === "object") {
        const nested =
            value.url ??
            value.original_url ??
            value.full_url ??
            value.href ??
            value.preview_url ??
            (typeof value.path === "string" ? value.path : null);
        if (nested) return coerceImageString(nested, depth + 1);
    }
    return null;
}

function collectRawImageSources(row) {
    const raws = [];
    const seen = new Set();

    const add = (v) => {
        const s = coerceImageString(v);
        if (s && !seen.has(s)) {
            seen.add(s);
            raws.push(s);
        }
    };

    const priorityKeys = [
        "patient_card_image_url",
        "patient_card_image",
        "card_image_url",
        "card_image",
        "patient_card_url",
        "patient_card",
        "id_card_image",
        "id_card",
        "card_photo",
        "photo",
        "avatar",
        "image",
        "image_url",
    ];

    for (const k of priorityKeys) {
        if (row[k] != null) add(row[k]);
    }

    if (row.media != null) add(row.media);

    for (const [k, v] of Object.entries(row)) {
        if (
            /patient.?card|card.?image|card.?photo|id.?card|avatar|thumbnail/i.test(
                k
            ) &&
            v != null
        ) {
            add(v);
        }
    }

    return raws;
}

function buildUrlCandidatesFromRaw(raw, apiOrigin) {
    const origin = apiOrigin.replace(/\/$/, "");
    const s = raw.trim();
    if (!s) return [];

    const out = [];

    const push = (u) => {
        if (u && typeof u === "string") out.push(u);
    };

    if (/^data:image\//i.test(s)) {
        push(s);
        return [...new Set(out)];
    }

    if (/^https?:\/\//i.test(s)) {
        push(s);
        return [...new Set(out)];
    }
    if (s.startsWith("//")) {
        push(`https:${s}`);
        return [...new Set(out)];
    }

    if (s.startsWith("/")) {
        push(`${origin}${s}`);
        return [...new Set(out)];
    }

    if (s.startsWith("storage/")) {
        push(`${origin}/${s}`);
        return [...new Set(out)];
    }

    push(`${origin}/${s}`);

    if (!s.includes("/")) {
        push(`${origin}/storage/${s}`);
        push(`${origin}/storage/patient_card_images/${s}`);
        push(`${origin}/storage/patient_cards/${s}`);
        push(`${origin}/storage/patients/${s}`);
    } else if (!/^storage\//i.test(s)) {
        push(`${origin}/storage/${s}`);
    }

    return [...new Set(out)];
}

/**
 * Ordered unique URLs to try for <img src> (Laravel paths, JSON:API, Spatie-like media).
 */
export function getPatientCardImageCandidates(
    p,
    apiOrigin = DEFAULT_API_ORIGIN
) {
    const row = flattenPatientRecord(p);
    const raws = collectRawImageSources(row);
    const candidates = [];
    const seen = new Set();

    for (const raw of raws) {
        for (const u of buildUrlCandidatesFromRaw(raw, apiOrigin)) {
            if (!seen.has(u)) {
                seen.add(u);
                candidates.push(u);
            }
        }
    }

    return candidates;
}

/** @deprecated Prefer getPatientCardImageCandidates for fallbacks */
export function getPatientCardImageUrl(p, apiOrigin = DEFAULT_API_ORIGIN) {
    const list = getPatientCardImageCandidates(p, apiOrigin);
    return list[0] ?? null;
}

/** Extra columns for table beyond name — first few string/number fields. */
export function getPatientExtraFields(p) {
    const row = flattenPatientRecord(p);
    if (!row || typeof row !== "object") return {};
    const skip = new Set([
        "id",
        "name",
        "full_name",
        "first_name",
        "last_name",
        "created_at",
        "updated_at",
        "attributes",
        "media",
        "patient_card_image",
        "patient_card_image_url",
        "card_image",
        "card_image_url",
        "patient_card",
        "patient_card_url",
        "id_card_image",
        "id_card",
        "card_photo",
        "photo",
        "avatar",
        "image",
        "image_url",
    ]);
    const out = {};
    for (const [k, v] of Object.entries(row)) {
        if (skip.has(k)) continue;
        if (/patient.?card|card.?image|card.?photo|id.?card|avatar|thumbnail/i.test(k))
            continue;
        if (v == null || typeof v === "object") continue;
        out[k] = String(v);
        if (Object.keys(out).length >= 4) break;
    }
    return out;
}
