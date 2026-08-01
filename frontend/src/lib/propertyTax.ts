import type { UrbanFeature } from "./types";

/* ============================================================================
 * Property Tax / GDB building classification engine.
 *
 * Three separate questions are answered for every polygon feature, and are
 * never collapsed into one boolean:
 *
 *   1. Physical feature — is this a building, vacant/open site, road, drain,
 *      water body, utility, or something else? (`physicalClass`)
 *   2. Property use — if it is a building, what is it used for?
 *      (`propertyUse`) — only ever set from an explicit, reliable usage
 *      field or an explicit usage keyword in the type/layer text itself.
 *      Never inferred from area, shape, lat/long, FID or building ID.
 *   3. Can the use be trusted? (`classificationStatus` + `confidence`)
 *
 * A `Building RCC` polygon with no usage field is still a principal
 * building — it is just `propertyUse: "unknown"` /
 * `classificationStatus: "needs-review"`, not silently rejected and not
 * guessed into Residential or Commercial.
 * ==========================================================================*/

/* ── Legacy / map-layer compatible exports ──────────────────────────────
   These prop-key constants and the `PROPERTY_TAX_CLASSES` legend are used
   directly by MapCanvas.tsx's MapLibre paint/filter expressions and by
   PropertyTaxPanel.tsx's legend — kept stable so the rendering pipeline
   doesn't need to change. */
export const TAX_PRINCIPAL_PROP = "__tax_principal";
export const TAX_CLASS_PROP = "__tax_class";
export const TAX_CLASS_SOURCE_PROP = "__tax_class_source";

export const PROPERTY_TAX_CLASSES = [
  { key: "Residential", label: "Residential", color: "#3b82f6" },
  { key: "Commercial", label: "Commercial", color: "#f59e0b" },
  { key: "Mixed Use", label: "Mixed Use", color: "#a855f7" },
  { key: "Industrial", label: "Industrial", color: "#b45309" },
  { key: "Institutional", label: "Institutional / Public", color: "#0d9488" },
  { key: "Vacant/Open Site", label: "Vacant / Open Site", color: "#22c55e" },
  { key: "Needs Review", label: "Needs Review", color: "#94a3b8" },
  { key: "Other", label: "Other", color: "#6b7280" },
] as const;

export type PropertyTaxClass = (typeof PROPERTY_TAX_CLASSES)[number]["key"];

/* ── Phase 2 / Phase 4-8: rich classification model ─────────────────────── */

export type PhysicalClass =
  | "building"
  | "vacant-land"
  | "road"
  | "drain"
  | "water-body"
  | "utility"
  | "boundary"
  | "other"
  | "unknown";

export type ConstructionType =
  | "rcc"
  | "tiled"
  | "sheet"
  | "temporary"
  | "under-construction"
  | "other"
  | "unknown"
  | null;

export type PropertyUse =
  | "residential"
  | "commercial"
  | "mixed-use"
  | "industrial"
  | "institutional"
  | "public"
  | "religious"
  | "utility"
  | "under-construction"
  | "unknown"
  | "not-applicable";

export type ClassificationStatus =
  | "classified"
  | "needs-review"
  | "not-applicable"
  | "excluded"
  | "invalid";

export interface PropertyTaxClassificationContext {
  datasetId?: string;
  datasetName?: string;
}

export interface PropertyTaxFeatureClassification {
  physicalClass: PhysicalClass;
  constructionType: ConstructionType;
  propertyUse: PropertyUse;
  classificationStatus: ClassificationStatus;
  isPrincipalBuilding: boolean;
  confidence: number;
  classificationReasons: string[];

  /** Raw value of whatever field identified the physical type (e.g. the
   * literal string "Building RCC"), for the popup and diagnostics. */
  typeOfFeatureValue: string | null;
  buildingIdValue: string | null;
  areaSqmValue: number | null;
  areaSqftValue: number | null;
  latitudeValue: number | null;
  longitudeValue: number | null;
  fidValue: string | null;

  /** Legacy fields — kept so the existing map-colour pipeline and the
   * Property Tax Assessment panel (which predate this classifier) keep
   * working unchanged. Derived from the fields above. */
  taxClass: PropertyTaxClass;
  source: string;
}

/* ── Phase 3: field-name / value normalization ──────────────────────────── */

export function normalizeFieldName(name: string): string {
  return String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Same shape of normalization, applied to a *value* rather than a field
 * name — collapses spaces/hyphens to underscores so e.g. "Open site" and
 * "open_site" compare equal. */
function normalizeClassificationValue(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "_")
    .replace(/_+/g, "_");
}

function nonBlank(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

export function getFieldValue(
  properties: Record<string, unknown>,
  candidates: string[],
): { fieldName: string | null; value: unknown } {
  const keyByNormalized = new Map<string, string>();
  for (const key of Object.keys(properties)) {
    const normalized = normalizeFieldName(key);
    if (!keyByNormalized.has(normalized)) keyByNormalized.set(normalized, key);
  }
  for (const candidate of candidates) {
    const actualKey = keyByNormalized.get(normalizeFieldName(candidate));
    if (actualKey === undefined) continue;
    const value = properties[actualKey];
    if (nonBlank(value)) return { fieldName: actualKey, value };
  }
  return { fieldName: null, value: null };
}

/** Reads attributes regardless of whether the import pipeline nested the
 * original GDB fields under `feature.properties.attributes` (this app's
 * normal shape) or `feature.attributes`, or left them flat on
 * `feature.properties`. All three are merged into one lookup bag. */
export function getFeatureProperties(feature: unknown): Record<string, unknown> {
  if (!feature || typeof feature !== "object") return {};
  const f = feature as Record<string, unknown>;
  const props = f.properties && typeof f.properties === "object" ? (f.properties as Record<string, unknown>) : {};
  const nestedAttributes =
    props.attributes && typeof props.attributes === "object" ? (props.attributes as Record<string, unknown>) : null;
  const topAttributes =
    f.attributes && typeof f.attributes === "object" ? (f.attributes as Record<string, unknown>) : null;
  return { ...props, ...(nestedAttributes ?? {}), ...(topAttributes ?? {}) };
}

function getGeometryType(rawFeature: unknown): string {
  if (!rawFeature || typeof rawFeature !== "object") return "Unknown";
  const geometry = (rawFeature as { geometry?: unknown }).geometry;
  if (!geometry || typeof geometry !== "object") return "Unknown";
  const type = (geometry as { type?: unknown }).type;
  return typeof type === "string" ? type : "Unknown";
}

/* ── Phase 13: field-alias candidates ─────────────────────────────────── */

const PHYSICAL_TYPE_FIELD_CANDIDATES = [
  "type_of_feature", "type_of_feat", "type_of_fea", "typeoffeature",
  "feature_type", "featuretype", "physical_type", "asset_type",
  "object_type", "category", "class", "classification",
  "description", "remarks", "feature_class", "featureclassname", "layer_name", "type",
];

const BUILDING_ID_FIELD_CANDIDATES = [
  "building_id", "buildingid", "bldg_id", "bldgid", "property_id", "prop_id",
];

const AREA_SQM_FIELD_CANDIDATES = [
  "area_in_sqm", "area_sqm", "area_m2", "shape_area", "builtup_area", "footprint_area",
];

const AREA_SQFT_FIELD_CANDIDATES = ["area_in_sqft", "area_sqft", "area_ft2"];

const LATITUDE_FIELD_CANDIDATES = ["latitude", "lat", "y"];
const LONGITUDE_FIELD_CANDIDATES = ["longitude", "long", "lon", "lng", "x"];
const FID_FIELD_CANDIDATES = ["fid", "objectid"];

// Fields that must never be treated as a usage/classification signal, no
// matter how they score against the candidate lists above.
const NEVER_USE_FIELDS = new Set(
  ["shape_area", "area_in_sqm", "area_in_sqft", "shape_length", "latitude", "longitude", "fid", "building_id", "objectid"]
    .map(normalizeFieldName),
);

const USE_FIELD_CANDIDATES = [
  // Spec-mandated candidates
  "building_use", "building_usage", "property_use", "property_usage", "use_type", "usage_type",
  "occupancy", "occupancy_type", "tax_use", "tax_category", "assessment_type", "land_use", "landuse",
  "premise_use", "premises_use", "ground_floor_use", "primary_use", "business_type", "trade_type",
  "commercial_type", "residential_type", "canonical_use",
  // Previously-supported headings kept for existing municipal GDBs
  "g_floor_information", "ground_floor_information", "groundfloor_use", "buildinguse", "propertyuse",
  "occupancyuse", "current_use", "currentuse", "use", "usage", "bldg_use", "bldguse", "built_use", "builtuse",
  "use_class", "useclass", "property_type", "propertytype", "property_category", "propertycategory",
  "main_use", "mainuse", "actual_use", "actualuse", "present_use", "presentuse",
  "ground_floor", "groundfloor", "g_floor",
];

/* ── Phase 4: physical-feature value matching ───────────────────────────── */

const BUILDING_EXPLICIT_VALUES = ["house", "structure", "built_up"];

function isBuildingValue(value: string): boolean {
  if (!value) return false;
  if (value.includes("building")) return true;
  return BUILDING_EXPLICIT_VALUES.some((token) => value === token || value.includes(token));
}

const VACANT_LAND_EXACT = new Set(
  ["open_site", "vacant_site", "vacant_land", "vacant_plot", "empty_plot", "open_plot", "site", "plot", "undeveloped_land"]
    .map(normalizeClassificationValue),
);
function isVacantLandValue(value: string): boolean {
  if (!value) return false;
  if (VACANT_LAND_EXACT.has(value)) return true;
  return value.includes("vacant") || value.includes("open_site") || value.includes("open_plot") || value.includes("undeveloped");
}

const ROAD_TOKENS = ["road", "street", "lane", "highway", "carriageway"];
const DRAIN_TOKENS = ["drain", "storm_water_drain", "swd", "sewer", "nala"];
const WATER_BODY_TOKENS = ["lake", "pond", "river", "canal", "water_body", "tank"];
const UTILITY_TOKENS = ["transformer", "electric_pole", "water_tank", "utility", "pump_house"];
const BOUNDARY_TOKENS = ["boundary", "ward", "parcel", "zone"];

// Secondary/minor structures — real buildings, but never counted as the
// principal taxable structure on a plot.
const SECONDARY_STRUCTURE_TOKENS = [
  "roofline", "roof_outline", "steps", "step", "porch", "canopy", "balcony", "awning",
  "transformer_area", "minor_structure", "compound_wall", "boundary_wall", "platform",
  "staircase", "projection", "step_at_gl", "step_gl", "car_porch",
];

function classifyPhysicalFeatureValue(value: string): PhysicalClass | null {
  if (!value) return null;
  if (isBuildingValue(value)) return "building";
  if (isVacantLandValue(value)) return "vacant-land";
  // Utility is checked before water-body so a compound "water_tank" reading
  // (utility) isn't mistaken for the bare "tank" water-body token.
  if (UTILITY_TOKENS.some((token) => value.includes(token))) return "utility";
  if (ROAD_TOKENS.some((token) => value.includes(token))) return "road";
  if (DRAIN_TOKENS.some((token) => value.includes(token))) return "drain";
  if (WATER_BODY_TOKENS.some((token) => value.includes(token))) return "water-body";
  if (BOUNDARY_TOKENS.some((token) => value.includes(token))) return "boundary";
  return null;
}

/* ── Phase 5: construction type ─────────────────────────────────────────── */

export function classifyConstructionType(normalizedTypeValue: string): ConstructionType {
  if (!normalizedTypeValue) return "unknown";
  if (normalizedTypeValue.includes("rcc") || normalizedTypeValue.includes("reinforced_concrete")) return "rcc";
  if (normalizedTypeValue.includes("tile")) return "tiled";
  if (normalizedTypeValue.includes("sheet") || normalizedTypeValue.includes("metal_sheet") || normalizedTypeValue.includes("asbestos")) return "sheet";
  if (normalizedTypeValue.includes("temporary") || normalizedTypeValue.includes("hut") || normalizedTypeValue.includes("katcha") || normalizedTypeValue.includes("kutcha")) return "temporary";
  if (normalizedTypeValue.includes("under_construction") || normalizedTypeValue.includes("construction")) return "under-construction";
  return "unknown";
}

/* ── Phase 4: physical feature classification (orchestrator) ────────────── */

// `Layer`/`gdb_layer`/`category` style fields — a secondary evidence source
// for municipal GDBs that store the real class in a layer name (e.g.
// "Commercial_Building", "Building_Roofline") rather than a per-feature
// TYPE_OF_FEATURE attribute.
const LAYER_NAME_FIELD_CANDIDATES = ["layer", "feature_layer", "sub_class", "gdb_layer", "category"];

interface PhysicalFeatureDecision {
  physicalClass: PhysicalClass;
  constructionType: ConstructionType;
  typeOfFeatureField: string | null;
  typeOfFeatureValue: string | null;
  normalizedTypeValue: string;
  layerNameValue: string;
  reasons: string[];
}

function classifyPhysicalFeature(properties: Record<string, unknown>): PhysicalFeatureDecision {
  const typeField = getFieldValue(properties, PHYSICAL_TYPE_FIELD_CANDIDATES);
  const typeOfFeatureValue = nonBlank(typeField.value) ? String(typeField.value) : null;
  const normalizedTypeValue = normalizeClassificationValue(typeField.value);

  const layerField = getFieldValue(properties, LAYER_NAME_FIELD_CANDIDATES);
  const layerNameValue = normalizeClassificationValue(layerField.value);

  const matched = classifyPhysicalFeatureValue(normalizedTypeValue);
  if (matched === "building") {
    const constructionType = classifyConstructionType(normalizedTypeValue);
    return {
      physicalClass: "building",
      constructionType,
      typeOfFeatureField: typeField.fieldName,
      typeOfFeatureValue,
      normalizedTypeValue,
      layerNameValue,
      reasons: [
        `Physical type "${typeOfFeatureValue}" identifies a building` +
          (constructionType && constructionType !== "unknown" ? ` with ${constructionType.toUpperCase()} construction` : ""),
      ],
    };
  }
  if (matched) {
    return {
      physicalClass: matched,
      constructionType: null,
      typeOfFeatureField: typeField.fieldName,
      typeOfFeatureValue,
      normalizedTypeValue,
      layerNameValue,
      reasons: [`Physical type "${typeOfFeatureValue}" identifies a ${matched.replace(/-/g, " ")} feature`],
    };
  }

  // No usable TYPE_OF_FEATURE-style value — fall back to the layer/category
  // name (older municipal GDB convention).
  const fromLayer = classifyPhysicalFeatureValue(layerNameValue);
  if (fromLayer === "building") {
    const constructionType = classifyConstructionType(layerNameValue);
    return {
      physicalClass: "building",
      constructionType,
      typeOfFeatureField: typeField.fieldName,
      typeOfFeatureValue,
      normalizedTypeValue,
      layerNameValue,
      reasons: [`Layer "${layerField.value}" identifies a building`],
    };
  }
  if (fromLayer) {
    return {
      physicalClass: fromLayer,
      constructionType: null,
      typeOfFeatureField: typeField.fieldName,
      typeOfFeatureValue,
      normalizedTypeValue,
      layerNameValue,
      reasons: [`Layer "${layerField.value}" identifies a ${fromLayer.replace(/-/g, " ")} feature`],
    };
  }

  return {
    physicalClass: "unknown",
    constructionType: null,
    typeOfFeatureField: typeField.fieldName,
    typeOfFeatureValue,
    normalizedTypeValue,
    layerNameValue,
    reasons: [
      typeOfFeatureValue
        ? `Physical type "${typeOfFeatureValue}" was not recognized`
        : "No physical-type or layer field was found to identify this feature",
    ],
  };
}

/* ── Phase 6: property-use classification ───────────────────────────────── */

const MIXED_USE_EXACT = new Set(
  ["residential_commercial", "commercial_residential", "shop_cum_house", "shop_and_residence"]
    .map(normalizeClassificationValue),
);
const RESIDENTIAL_TOKENS = ["residential", "house", "home", "dwelling", "apartment", "flat", "villa", "residence", "hostel"];
const COMMERCIAL_SPECIFIC_TOKENS = ["hospital_private"];
const COMMERCIAL_TOKENS = ["commercial", "shop", "office", "hotel", "restaurant", "mall", "showroom", "bank", "clinic", "lodge", "market", "warehouse", "business", "retail"];
const INDUSTRIAL_TOKENS = ["industrial", "factory", "manufacturing", "workshop", "plant"];
const INSTITUTIONAL_SPECIFIC_TOKENS = ["government_office"];
const INSTITUTIONAL_TOKENS = ["institutional", "school", "college", "university", "hospital", "community_hall"];
const PUBLIC_TOKENS = ["public", "government", "municipal", "civic"];
const RELIGIOUS_TOKENS = ["temple", "mosque", "church", "religious", "shrine"];
const UTILITY_USE_TOKENS = ["utility", "substation", "transformer", "water_tank", "pump_house"];
const UNDER_CONSTRUCTION_TOKENS = ["under_construction", "construction_in_progress"];

function classifyPropertyUseValue(value: string): PropertyUse | null {
  if (!value) return null;
  if (value.includes("mixed") || MIXED_USE_EXACT.has(value)) return "mixed-use";
  if (RESIDENTIAL_TOKENS.some((token) => value.includes(token))) return "residential";
  if (COMMERCIAL_SPECIFIC_TOKENS.some((token) => value.includes(token))) return "commercial";
  if (COMMERCIAL_TOKENS.some((token) => value.includes(token))) return "commercial";
  if (INDUSTRIAL_TOKENS.some((token) => value.includes(token))) return "industrial";
  if (INSTITUTIONAL_SPECIFIC_TOKENS.some((token) => value.includes(token))) return "institutional";
  if (INSTITUTIONAL_TOKENS.some((token) => value.includes(token))) return "institutional";
  if (PUBLIC_TOKENS.some((token) => value.includes(token))) return "public";
  if (RELIGIOUS_TOKENS.some((token) => value.includes(token))) return "religious";
  if (UTILITY_USE_TOKENS.some((token) => value.includes(token))) return "utility";
  if (UNDER_CONSTRUCTION_TOKENS.some((token) => value.includes(token))) return "under-construction";
  return null;
}

interface PropertyUseDecision {
  propertyUse: PropertyUse;
  confidence: number;
  reasons: string[];
}

function classifyPropertyUse(properties: Record<string, unknown>, normalizedTypeValue: string): PropertyUseDecision {
  const useField = getFieldValue(properties, USE_FIELD_CANDIDATES);
  if (useField.fieldName && !NEVER_USE_FIELDS.has(normalizeFieldName(useField.fieldName))) {
    const matched = classifyPropertyUseValue(normalizeClassificationValue(useField.value));
    if (matched) {
      return {
        propertyUse: matched,
        confidence: 90,
        reasons: [`Usage field "${useField.fieldName}" ("${useField.value}") explicitly states ${matched.replace(/-/g, " ")} use`],
      };
    }
  }

  // No dedicated usage field — but the physical-type text itself may
  // explicitly name a use (e.g. "Residential Building RCC").
  const embedded = classifyPropertyUseValue(normalizedTypeValue);
  if (embedded) {
    return {
      propertyUse: embedded,
      confidence: 85,
      reasons: [`Physical type field explicitly states ${embedded.replace(/-/g, " ")} use`],
    };
  }

  return {
    propertyUse: "unknown",
    confidence: 0,
    reasons: ["No reliable residential, commercial, or other usage field was found"],
  };
}

/* ── Phase 7: principal building decision ───────────────────────────────── */

interface PrincipalBuildingDecision {
  isPrincipalBuilding: boolean;
  reason: string;
}

function determinePrincipalBuilding(
  physicalClass: PhysicalClass,
  geometryType: string,
  normalizedTypeValue: string,
  layerNameValue: string,
): PrincipalBuildingDecision {
  if (physicalClass !== "building") {
    return { isPrincipalBuilding: false, reason: "Not classified as a building" };
  }
  if (geometryType !== "Polygon" && geometryType !== "MultiPolygon") {
    return { isPrincipalBuilding: false, reason: "Geometry is not a polygon" };
  }
  const isSecondary =
    SECONDARY_STRUCTURE_TOKENS.some((token) => normalizedTypeValue.includes(token)) ||
    SECONDARY_STRUCTURE_TOKENS.some((token) => layerNameValue.includes(token));
  if (isSecondary) {
    return { isPrincipalBuilding: false, reason: "Identified as a secondary or minor structure, not the principal building" };
  }
  return { isPrincipalBuilding: true, reason: "Polygon building with no secondary-structure indicator" };
}

/* ── Phase 8: orchestrator ───────────────────────────────────────────────── */

function readNumber(properties: Record<string, unknown>, candidates: string[]): number | null {
  const { value } = getFieldValue(properties, candidates);
  if (!nonBlank(value)) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function readString(properties: Record<string, unknown>, candidates: string[]): string | null {
  const { value } = getFieldValue(properties, candidates);
  return nonBlank(value) ? String(value) : null;
}

function deriveTaxClass(
  physicalClass: PhysicalClass,
  propertyUse: PropertyUse,
  classificationStatus: ClassificationStatus,
): PropertyTaxClass {
  if (physicalClass === "vacant-land") return "Vacant/Open Site";
  if (physicalClass !== "building") return "Other";
  if (classificationStatus === "needs-review" || propertyUse === "unknown") return "Needs Review";
  switch (propertyUse) {
    case "residential": return "Residential";
    case "commercial": return "Commercial";
    case "mixed-use": return "Mixed Use";
    case "industrial": return "Industrial";
    case "institutional":
    case "public": return "Institutional";
    default: return "Other";
  }
}

export function classifyPropertyTaxFeature(
  rawFeature: unknown,
  _context: PropertyTaxClassificationContext = {},
): PropertyTaxFeatureClassification {
  const properties = getFeatureProperties(rawFeature);
  const geometryType = getGeometryType(rawFeature);

  const physical = classifyPhysicalFeature(properties);
  const reasons: string[] = [...physical.reasons];

  const buildingIdValue = readString(properties, BUILDING_ID_FIELD_CANDIDATES);
  const areaSqmValue = readNumber(properties, AREA_SQM_FIELD_CANDIDATES);
  const areaSqftValue = readNumber(properties, AREA_SQFT_FIELD_CANDIDATES);
  const latitudeValue = readNumber(properties, LATITUDE_FIELD_CANDIDATES);
  const longitudeValue = readNumber(properties, LONGITUDE_FIELD_CANDIDATES);
  const fidValue = readString(properties, FID_FIELD_CANDIDATES);

  const withDisplayFields = (
    result: Omit<PropertyTaxFeatureClassification, "taxClass" | "source" | "typeOfFeatureValue" | "buildingIdValue" | "areaSqmValue" | "areaSqftValue" | "latitudeValue" | "longitudeValue" | "fidValue">,
  ): PropertyTaxFeatureClassification => ({
    ...result,
    typeOfFeatureValue: physical.typeOfFeatureValue,
    buildingIdValue,
    areaSqmValue,
    areaSqftValue,
    latitudeValue,
    longitudeValue,
    fidValue,
    taxClass: deriveTaxClass(result.physicalClass, result.propertyUse, result.classificationStatus),
    source: result.classificationReasons[0] ?? `${result.physicalClass}:${result.propertyUse}`,
  });

  if (physical.physicalClass === "vacant-land") {
    return withDisplayFields({
      physicalClass: "vacant-land",
      constructionType: null,
      propertyUse: "not-applicable",
      classificationStatus: "classified",
      isPrincipalBuilding: false,
      confidence: 100,
      classificationReasons: reasons,
    });
  }

  if (physical.physicalClass !== "building") {
    const isUnknown = physical.physicalClass === "unknown";
    return withDisplayFields({
      physicalClass: physical.physicalClass,
      constructionType: null,
      propertyUse: "not-applicable",
      classificationStatus: isUnknown ? "needs-review" : "not-applicable",
      isPrincipalBuilding: false,
      confidence: isUnknown ? 0 : 100,
      classificationReasons: reasons,
    });
  }

  // physicalClass === "building"
  const principal = determinePrincipalBuilding(physical.physicalClass, geometryType, physical.normalizedTypeValue, physical.layerNameValue);
  reasons.push(principal.reason);

  if (!principal.isPrincipalBuilding) {
    return withDisplayFields({
      physicalClass: "building",
      constructionType: physical.constructionType,
      propertyUse: "not-applicable",
      classificationStatus: "not-applicable",
      isPrincipalBuilding: false,
      confidence: 100,
      classificationReasons: reasons,
    });
  }

  const use = classifyPropertyUse(properties, physical.normalizedTypeValue);
  reasons.push(...use.reasons);

  const classificationStatus: ClassificationStatus = use.propertyUse === "unknown" ? "needs-review" : "classified";

  return withDisplayFields({
    physicalClass: "building",
    constructionType: physical.constructionType,
    propertyUse: use.propertyUse,
    classificationStatus,
    isPrincipalBuilding: true,
    confidence: use.confidence,
    classificationReasons: reasons,
  });
}

/* ── Colours + dashboard counters ────────────────────────────────────────── */

export function propertyTaxColor(taxClass: PropertyTaxClass): string {
  return PROPERTY_TAX_CLASSES.find((item) => item.key === taxClass)?.color ?? "#94a3b8";
}

export interface PropertyTaxSummary {
  /** Principal buildings — see Phase 10 definitions. */
  total: number;
  classified: number;
  /** "Needs Review" bucket — kept as `unclassified` for prop-compat with
   * existing consumers (PropertyTaxPanel.tsx). */
  unclassified: number;
  vacantSites: number;
  counts: Record<PropertyTaxClass, number>;
}

export function propertyTaxStats(features: UrbanFeature[]): PropertyTaxSummary {
  const counts = Object.fromEntries(PROPERTY_TAX_CLASSES.map((item) => [item.key, 0])) as Record<PropertyTaxClass, number>;

  let polygonFeatures = 0;
  let principalBuildings = 0;
  let classified = 0;
  let needsReview = 0;
  let vacantSites = 0;
  let otherFeatures = 0;
  const usageBreakdown: Partial<Record<PropertyUse, number>> = {};
  const samples: PropertyTaxFeatureClassification[] = [];

  for (const feature of features) {
    const geometryType = feature.geometry?.type;
    if (geometryType === "Polygon" || geometryType === "MultiPolygon") polygonFeatures += 1;

    const result = classifyPropertyTaxFeature(feature);
    counts[result.taxClass] = (counts[result.taxClass] ?? 0) + 1;

    if (result.physicalClass === "vacant-land") {
      vacantSites += 1;
    } else if (!result.isPrincipalBuilding) {
      otherFeatures += 1;
    } else {
      principalBuildings += 1;
      if (result.classificationStatus === "classified" && result.propertyUse !== "unknown") classified += 1;
      else needsReview += 1;
      usageBreakdown[result.propertyUse] = (usageBreakdown[result.propertyUse] ?? 0) + 1;
    }

    if (samples.length < 5) samples.push(result);
  }

  // Development-only diagnostics — a bounded aggregate summary plus a
  // handful of representative samples, never one line per feature.
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log("[PROPERTY_TAX_CLASSIFICATION_SUMMARY]", {
      totalFeatures: features.length,
      polygonFeatures,
      principalBuildings,
      classified,
      needsReview,
      vacantSites,
      otherFeatures,
      residential: usageBreakdown.residential ?? 0,
      commercial: usageBreakdown.commercial ?? 0,
      mixedUse: usageBreakdown["mixed-use"] ?? 0,
      industrial: usageBreakdown.industrial ?? 0,
      institutional: (usageBreakdown.institutional ?? 0) + (usageBreakdown.public ?? 0),
      unknownUse: usageBreakdown.unknown ?? 0,
    });
    // eslint-disable-next-line no-console
    console.log(
      "[PROPERTY_TAX_CLASSIFICATION_SAMPLES]",
      samples.map((result) => ({
        typeOfFeature: result.typeOfFeatureValue,
        physicalClass: result.physicalClass,
        constructionType: result.constructionType,
        propertyUse: result.propertyUse,
        status: result.classificationStatus,
        confidence: result.confidence,
        reasons: result.classificationReasons,
      })),
    );
  }

  return { total: principalBuildings, classified, unclassified: needsReview, vacantSites, counts };
}
