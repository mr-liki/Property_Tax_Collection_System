import { describe, expect, it } from "vitest";
import { classifyPropertyTaxFeature } from "./propertyTax";

function polygonFeature(attributes: Record<string, unknown>, geometryType: "Polygon" | "MultiPolygon" = "Polygon") {
  return {
    type: "Feature",
    id: "f1",
    geometry: geometryType === "Polygon"
      ? { type: "Polygon", coordinates: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]] }
      : { type: "MultiPolygon", coordinates: [[[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]]] },
    properties: {
      id: "f1",
      dataset_id: "d1",
      label: null,
      category: null,
      severity: 0,
      attributes,
    },
  };
}

describe("classifyPropertyTaxFeature", () => {
  it("Test 1: Building RCC with no usage field is a principal building needing review", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Building RCC" }));
    expect(result.physicalClass).toBe("building");
    expect(result.constructionType).toBe("rcc");
    expect(result.propertyUse).toBe("unknown");
    expect(result.isPrincipalBuilding).toBe(true);
    expect(result.classificationStatus).toBe("needs-review");
    expect(result.confidence).toBe(0);
  });

  it("Test 2: Open site is classified vacant land, not a principal building", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Open site" }));
    expect(result.physicalClass).toBe("vacant-land");
    expect(result.propertyUse).toBe("not-applicable");
    expect(result.isPrincipalBuilding).toBe(false);
    expect(result.classificationStatus).toBe("classified");
  });

  it("Test 3: Residential Building RCC is classified residential from the type text itself", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Residential Building RCC" }));
    expect(result.physicalClass).toBe("building");
    expect(result.constructionType).toBe("rcc");
    expect(result.propertyUse).toBe("residential");
    expect(result.classificationStatus).toBe("classified");
  });

  it("Test 4: Commercial Building is classified commercial", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Commercial Building" }));
    expect(result.propertyUse).toBe("commercial");
    expect(result.classificationStatus).toBe("classified");
  });

  it("Test 5: a dedicated BUILDING_USE field overrides an unlabeled TYPE_OF_FEATURE", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Building RCC", BUILDING_USE: "Commercial" }));
    expect(result.physicalClass).toBe("building");
    expect(result.constructionType).toBe("rcc");
    expect(result.propertyUse).toBe("commercial");
    expect(result.classificationStatus).toBe("classified");
  });

  it("Test 6: a small area does not cause residential classification", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Building RCC", AREA_IN_SQM: 82 }));
    expect(result.propertyUse).toBe("unknown");
  });

  it("Test 7: a large area does not cause commercial classification", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Building RCC", AREA_IN_SQM: 1000 }));
    expect(result.propertyUse).toBe("unknown");
  });

  it("Test 8: attributes stored under feature.attributes are read", () => {
    const feature = {
      type: "Feature",
      id: "f2",
      geometry: { type: "Polygon", coordinates: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]] },
      properties: { id: "f2", dataset_id: "d1", label: null, category: null, severity: 0, attributes: {} },
      attributes: { TYPE_OF_FEATURE: "Building RCC" },
    };
    const result = classifyPropertyTaxFeature(feature);
    expect(result.physicalClass).toBe("building");
    expect(result.isPrincipalBuilding).toBe(true);
  });

  it("Test 9: attributes stored under feature.properties are read", () => {
    const feature = {
      type: "Feature",
      id: "f3",
      geometry: { type: "Polygon", coordinates: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]] },
      properties: { id: "f3", dataset_id: "d1", TYPE_OF_FEATURE: "Building RCC" },
    };
    const result = classifyPropertyTaxFeature(feature);
    expect(result.physicalClass).toBe("building");
    expect(result.isPrincipalBuilding).toBe(true);
  });

  it("Test 10: a valid MultiPolygon building can be a principal building", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Building RCC" }, "MultiPolygon"));
    expect(result.isPrincipalBuilding).toBe(true);
  });

  it("Test 11: a porch is not a principal building", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Porch" }));
    expect(result.isPrincipalBuilding).toBe(false);
  });

  it("Test 12: an unrecognized polygon type is unknown and needs review", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({ TYPE_OF_FEATURE: "Zxq123" }));
    expect(result.physicalClass).toBe("unknown");
    expect(result.classificationStatus).toBe("needs-review");
    expect(result.isPrincipalBuilding).toBe(false);
  });

  it("does not classify a non-polygon (point) feature as a principal building", () => {
    const feature = {
      type: "Feature",
      id: "f4",
      geometry: { type: "Point", coordinates: [0, 0] },
      properties: { id: "f4", dataset_id: "d1", label: null, category: null, severity: 0, attributes: { TYPE_OF_FEATURE: "Building RCC" } },
    };
    const result = classifyPropertyTaxFeature(feature);
    expect(result.isPrincipalBuilding).toBe(false);
  });

  it("area and building-id fields are surfaced for the popup without affecting classification", () => {
    const result = classifyPropertyTaxFeature(polygonFeature({
      TYPE_OF_FEATURE: "Building RCC",
      BUILDING_ID: "BLDG-001",
      AREA_IN_SQM: 120.5,
      AREA_IN_SQFT: 1297,
      LATITUDE: 14.4644,
      LONGITUDE: 75.9218,
    }));
    expect(result.buildingIdValue).toBe("BLDG-001");
    expect(result.areaSqmValue).toBe(120.5);
    expect(result.areaSqftValue).toBe(1297);
    expect(result.latitudeValue).toBeCloseTo(14.4644);
    expect(result.longitudeValue).toBeCloseTo(75.9218);
    expect(result.propertyUse).toBe("unknown");
  });
});
