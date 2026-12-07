import { supabase } from "../config/supabase.js";

const STORAGE_KEY_PREFIX = "ventureiq_feature_activities";
const ACTIVITY_EVENT = "ventureiq:feature-activity";

export function getFeatureActivityStorageKey(userId) {
    return `${STORAGE_KEY_PREFIX}:${userId}`;
}

export function readFeatureActivities(userId) {
    if (!userId) {
        throw new TypeError("A user ID is required to read feature activity.");
    }

    const stored = localStorage.getItem(getFeatureActivityStorageKey(userId));
    return stored ? JSON.parse(stored) : [];
}

export async function recordFeatureActivity({
    featureKey,
    title,
    summary,
    score = null
}) {
    if (!featureKey || !title || !summary) {
        throw new TypeError("Feature activity requires a feature, title, and summary.");
    }

    if (
        score !== null &&
        (!Number.isFinite(Number(score)) || Number(score) < 0 || Number(score) > 100)
    ) {
        throw new TypeError("Feature activity score must be between 0 and 100.");
    }

    const {
        data: { session },
        error
    } = await supabase.auth.getSession();

    if (error) {
        throw error;
    }

    const user = session?.user;
    if (!user) {
        throw new Error("A signed-in user is required to save feature activity.");
    }

    const activities = readFeatureActivities(user.id);
    activities.unshift({
        id: crypto.randomUUID(),
        feature_key: featureKey,
        title,
        summary,
        score: score === null ? null : Number(score),
        created_at: new Date().toISOString()
    });

    localStorage.setItem(
        getFeatureActivityStorageKey(user.id),
        JSON.stringify(activities.slice(0, 100))
    );

    window.dispatchEvent(new CustomEvent(ACTIVITY_EVENT, {
        detail: { userId: user.id }
    }));
}
