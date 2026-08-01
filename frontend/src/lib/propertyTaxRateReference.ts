/**
 * Reference data transcribed from the uploaded source document:
 * "Raichur_Property_Tax_Rates.xlsx" — sheet "Raichur Property Tax".
 *
 * This is the base reference the indicative annual rate (₹/sqm/year) used
 * in property tax assessment calculations is derived from. It is not an
 * official ward-wise Raichur tariff (see NOTE below, transcribed verbatim
 * from the source file).
 */

export const RATE_REFERENCE_TITLE = "Raichur City Property Tax — Indicative Annual Rate Table";
export const RATE_REFERENCE_SOURCE_FILE = "Raichur_Property_Tax_Rates.xlsx";
/** Served as a static asset (see frontend/public/reference-docs) so the
 * officer can download the exact source workbook, not an in-app rendering
 * of it. */
export const RATE_REFERENCE_DOWNLOAD_URL = "/reference-docs/Raichur_Property_Tax_Rates.xlsx";
export const RATE_REFERENCE_GUIDANCE_VALUE_PER_SQM = 10000;
export const RATE_REFERENCE_NOTE =
  "Important: These are indicative annual base-tax rates, not an official ward-wise Raichur tariff.";

export interface RateReferenceRow {
  no: number;
  propertyType: string;
  landClassification: string;
  taxCategory: string;
  areaBasis: string;
  minRate: number | null;
  maxRate: number | null;
  avgRate: number | null;
  remarks: string;
}

export const RATE_REFERENCE_ROWS: RateReferenceRow[] = [
  { no: 1, propertyType: "Cultivated agricultural land", landClassification: "Agriculture", taxCategory: "Exempt", areaBasis: "Cultivated land area", minRate: 0, maxRate: 0, avgRate: 0, remarks: "₹0 when recorded as agricultural and actually cultivated." },
  { no: 2, propertyType: "Agricultural land converted to residential use", landClassification: "Non-Agriculture", taxCategory: "Vacant Residential Land", areaBasis: "Plot area", minRate: 10, maxRate: 25, avgRate: 17.5, remarks: "Taxable after conversion; locality guidance value applies." },
  { no: 3, propertyType: "Agricultural land converted to commercial use", landClassification: "Non-Agriculture", taxCategory: "Vacant Commercial Land", areaBasis: "Plot area", minRate: 10, maxRate: 25, avgRate: 17.5, remarks: "Commercial guidance value may be higher." },
  { no: 4, propertyType: "Empty residential plot", landClassification: "Non-Agriculture", taxCategory: "Vacant Residential Land", areaBasis: "Plot area", minRate: 10, maxRate: 25, avgRate: 17.5, remarks: "Annual base tax on vacant land." },
  { no: 5, propertyType: "Empty commercial plot", landClassification: "Non-Agriculture", taxCategory: "Vacant Commercial Land", areaBasis: "Plot area", minRate: 10, maxRate: 25, avgRate: 17.5, remarks: "Annual base tax on vacant land." },
  { no: 6, propertyType: "Independent house on own site", landClassification: "Non-Agriculture", taxCategory: "Residential", areaBasis: "Built-up area", minRate: 10, maxRate: 75, avgRate: 42.5, remarks: "Land and building components are assessed; depreciation may apply." },
  { no: 7, propertyType: "Villa / bungalow", landClassification: "Non-Agriculture", taxCategory: "Residential", areaBasis: "Built-up area", minRate: 10, maxRate: 75, avgRate: 42.5, remarks: "Higher locality guidance value can increase tax." },
  { no: 8, propertyType: "Row house", landClassification: "Non-Agriculture", taxCategory: "Residential", areaBasis: "Built-up area", minRate: 10, maxRate: 75, avgRate: 42.5, remarks: "Residential rate." },
  { no: 9, propertyType: "Apartment / flat", landClassification: "Non-Agriculture", taxCategory: "Residential", areaBasis: "Unit built-up area", minRate: 10, maxRate: 75, avgRate: 42.5, remarks: "Includes proportionate land share where applicable." },
  { no: 10, propertyType: "Community / group housing unit", landClassification: "Non-Agriculture", taxCategory: "Residential", areaBasis: "Unit built-up area", minRate: 10, maxRate: 75, avgRate: 42.5, remarks: "Commercial amenities should be assessed separately." },
  { no: 11, propertyType: "Residential hostel / paying guest", landClassification: "Non-Agriculture", taxCategory: "Residential or Commercial", areaBasis: "Built-up area", minRate: 10, maxRate: 150, avgRate: 80, remarks: "Depends on licence, use and municipal classification." },
  { no: 12, propertyType: "House with shop or office", landClassification: "Non-Agriculture", taxCategory: "Mixed Use", areaBasis: "Area by actual use", minRate: 10, maxRate: 150, avgRate: 80, remarks: "Residential and commercial portions should be split." },
  { no: 13, propertyType: "Independent shop", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Commercial annual base tax." },
  { no: 14, propertyType: "Office building", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Commercial annual base tax." },
  { no: 15, propertyType: "Commercial complex", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Assess floor-wise and use-wise." },
  { no: 16, propertyType: "Shopping mall / showroom", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Common and service areas may be assessable." },
  { no: 17, propertyType: "Hotel / lodge", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Commercial use." },
  { no: 18, propertyType: "Restaurant / function hall", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Commercial use." },
  { no: 19, propertyType: "Private hospital / nursing home", landClassification: "Non-Agriculture", taxCategory: "Commercial / Institutional", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Final treatment depends on municipal classification." },
  { no: 20, propertyType: "Marriage / convention hall", landClassification: "Non-Agriculture", taxCategory: "Commercial", areaBasis: "Total built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Commercial use." },
  { no: 21, propertyType: "Petrol pump", landClassification: "Non-Agriculture", taxCategory: "Commercial / Special Use", areaBasis: "Site and built-up area", minRate: 25, maxRate: 150, avgRate: 87.5, remarks: "Site, canopy, office and structures may be assessed." },
  { no: 22, propertyType: "Warehouse / godown", landClassification: "Non-Agriculture", taxCategory: "Industrial / Commercial", areaBasis: "Built-up area", minRate: 17.5, maxRate: 105, avgRate: 61.25, remarks: "Indicative industrial range based on 70% of commercial rate." },
  { no: 23, propertyType: "Factory / industrial unit", landClassification: "Non-Agriculture", taxCategory: "Industrial", areaBasis: "Built-up area", minRate: 17.5, maxRate: 105, avgRate: 61.25, remarks: "Indicative industrial range based on 70% of commercial rate." },
  { no: 24, propertyType: "Rice mill / agro-processing unit", landClassification: "Non-Agriculture", taxCategory: "Industrial", areaBasis: "Built-up area", minRate: 17.5, maxRate: 105, avgRate: 61.25, remarks: "Taxable when used for processing/business." },
  { no: 25, propertyType: "Workshop / fabrication unit", landClassification: "Non-Agriculture", taxCategory: "Industrial", areaBasis: "Built-up area", minRate: 17.5, maxRate: 105, avgRate: 61.25, remarks: "Classification depends on activity and licence." },
  { no: 26, propertyType: "School / college", landClassification: "Non-Agriculture", taxCategory: "Institutional", areaBasis: "Built-up area", minRate: null, maxRate: null, avgRate: null, remarks: "Rate depends on ownership, use and exemption eligibility." },
  { no: 27, propertyType: "Government building", landClassification: "Non-Agriculture", taxCategory: "Government / Exempt", areaBasis: "Built-up area", minRate: null, maxRate: null, avgRate: null, remarks: "May be exempt or concessional as per law." },
  { no: 28, propertyType: "Temple / mosque / church", landClassification: "Non-Agriculture", taxCategory: "Religious / Exempt", areaBasis: "Built-up area", minRate: null, maxRate: null, avgRate: null, remarks: "Eligible public-worship properties may be exempt." },
];

/**
 * How each of the app's PropertyTaxClass buckets maps to the average rate
 * (₹/sqm/year) above. Institutional/Government/Religious rows (26-28) are
 * blank in the source ("exempt or concessional as per law"), so that
 * bucket uses a reasoned concessional estimate instead of a sourced
 * average — flagged as such rather than presented as a direct figure.
 */
export const RATE_REFERENCE_CLASS_NOTES: Record<string, string> = {
  Residential: "Average of rows 6–10 (independent house, villa, row house, apartment, community housing).",
  Commercial: "Average of rows 13–21 (shops, offices, malls, hotels, restaurants, private hospitals, halls, petrol pumps).",
  "Mixed Use": "Row 12 (house with shop or office) — residential and commercial portions should still be split where possible.",
  Industrial: "Average of rows 22–25 (warehouse, factory, rice mill, workshop) — 70% of the commercial rate per the source.",
  Institutional: "Rows 26–28 (school/college, government building, religious property) leave rate blank in the source — \"exempt or concessional as per law.\" Estimated here at 50% of the residential average pending case-by-case determination; not a sourced figure.",
  "Vacant/Open Site": "Average of rows 2–5 (converted or empty residential/commercial plots).",
  "Needs Review": "Not in the source table — provisional flat administrative rate pending proper classification.",
  Other: "Not in the source table — provisional flat administrative rate; typically non-taxable features (roads, drains, utilities).",
};
