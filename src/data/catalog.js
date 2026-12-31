import { PLATFORMS } from './platforms';
import { HUB_PLATFORMS } from './hubPlatforms';
import { MAIN_CATEGORIES, MAIN_CATEGORY_MAP } from './categories';

// Merge Category 1 platforms (untouched!) with Categories 2–10 platforms,
// deduplicated strictly by unique platform ID.
const normalizedCat1 = PLATFORMS.map((p) => ({
  ...p,
  mainCategorySlug: 'job-career-platforms',
}));

const seenIds = new Set();
export const ALL_PLATFORMS = [];

for (const platform of [...normalizedCat1, ...HUB_PLATFORMS]) {
  if (!seenIds.has(platform.id)) {
    seenIds.add(platform.id);
    ALL_PLATFORMS.push(platform);
  }
}

export const ALL_PLATFORMS_MAP = Object.fromEntries(ALL_PLATFORMS.map((p) => [p.id, p]));

// Total subcategory count across all 10 categories
export const TOTAL_SUBCATEGORIES = MAIN_CATEGORIES.reduce(
  (sum, cat) => sum + cat.subcategories.length,
  0
);

// Build lookup of where each platform appears across all 10 categories & subcategories
const platformLocationsMap = new Map();
for (const cat of MAIN_CATEGORIES) {
  for (const sub of cat.subcategories) {
    for (const pid of sub.platformIds) {
      if (!ALL_PLATFORMS_MAP[pid]) continue;
      if (!platformLocationsMap.has(pid)) {
        platformLocationsMap.set(pid, []);
      }
      platformLocationsMap.get(pid).push({
        categorySlug: cat.slug,
        categoryName: cat.name,
        categoryShortName: cat.shortName,
        categoryNumber: cat.number,
        categoryAccent: cat.accent,
        subcategorySlug: sub.slug,
        subcategoryName: sub.name,
      });
    }
  }
}

export function getCategoryBySlug(slug) {
  return MAIN_CATEGORY_MAP[slug] || null;
}

export function getSubcategory(categorySlug, subcategorySlug) {
  const category = getCategoryBySlug(categorySlug);
  if (!category) return null;
  const index = category.subcategories.findIndex((s) => s.slug === subcategorySlug);
  if (index === -1) return null;
  return {
    category,
    subcategory: category.subcategories[index],
    index,
    prevSubcategory: index > 0 ? category.subcategories[index - 1] : null,
    nextSubcategory:
      index < category.subcategories.length - 1 ? category.subcategories[index + 1] : null,
  };
}

export function getPlatformsForSubcategory(subcategory) {
  if (!subcategory) return [];
  const seen = new Set();
  const list = [];
  for (const pid of subcategory.platformIds) {
    const platform = ALL_PLATFORMS_MAP[pid];
    if (platform && !seen.has(pid)) {
      seen.add(pid);
      list.push(platform);
    }
  }
  return list;
}

export function getPlatformsForCategory(category) {
  if (!category) return [];
  if (category.slug === 'job-career-platforms') {
    return normalizedCat1;
  }
  const seen = new Set();
  const list = [];
  for (const sub of category.subcategories) {
    for (const pid of sub.platformIds) {
      const platform = ALL_PLATFORMS_MAP[pid];
      if (platform && !seen.has(pid)) {
        seen.add(pid);
        list.push(platform);
      }
    }
  }
  return list;
}

export function getPlatformLocations(platformId) {
  return platformLocationsMap.get(platformId) || [];
}

export function getPlatformDisplayCategory(platform) {
  if (!platform) return 'Career Hub';
  const cat = MAIN_CATEGORY_MAP[platform.mainCategorySlug];
  return cat ? cat.shortName : platform.primaryCategory || 'Career Hub';
}

export function getPlatformCategoryAccent(platform) {
  if (!platform) return 'blue';
  const cat = MAIN_CATEGORY_MAP[platform.mainCategorySlug];
  return cat ? cat.accent : 'blue';
}

// Global Search across Main Categories, Subcategories, and Platforms
export function globalSearch(rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { categories: [], subcategories: [], platforms: [] };
  }

  const categories = MAIN_CATEGORIES.filter(
    (cat) =>
      cat.name.toLowerCase().includes(q) ||
      cat.shortName.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
  );

  const subcategories = [];
  for (const cat of MAIN_CATEGORIES) {
    for (const sub of cat.subcategories) {
      if (
        sub.name.toLowerCase().includes(q) ||
        sub.description.toLowerCase().includes(q) ||
        cat.name.toLowerCase().includes(q)
      ) {
        subcategories.push({
          category: cat,
          subcategory: sub,
          platformCount: getPlatformsForSubcategory(sub).length,
        });
      }
    }
  }

  const platforms = ALL_PLATFORMS.filter((platform) => {
    const locs = getPlatformLocations(platform.id);
    const locText = locs.map((l) => `${l.categoryName} ${l.subcategoryName}`).join(' ');
    const catText = Array.isArray(platform.categories) ? platform.categories.join(' ') : '';
    const haystack = [
      platform.name,
      platform.description,
      platform.region,
      catText,
      locText,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).map((platform) => ({
    platform,
    locations: getPlatformLocations(platform.id),
  }));

  return { categories, subcategories, platforms };
}
