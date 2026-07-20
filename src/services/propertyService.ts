/**
 * Property Tax Appeal – API Integration Engine
 *
 * Core handler for address autocomplete, comparable-property discovery,
 * and the "Exhibit A" evidence selection pipeline.
 *
 * Data sources are simulated with realistic structures so swapping in
 * ATTOM, CoreLogic, or a RapidAPI provider requires only changing the
 * fetch calls—everything downstream stays the same.
 */

import { calculateValuation } from "../utils/calculations";

// ── Types ───────────────────────────────────────────────────────────────────

export interface AddressSuggestion {
  fullAddress: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  parcelId: string;
}

export interface PropertyDetails {
  address: string;
  parcelId: string;
  zip: string;
  sqft: number;
  yearBuilt: number;
  propertyType: "single-family" | "condo" | "townhouse" | "multi-family";
  bedrooms: number;
  bathrooms: number;
  lotSizeSqft: number;
}

export interface ComparableProperty {
  address: string;
  salePrice: number;
  saleDate: string;
  sqft: number;
  yearBuilt: number;
  bedrooms: number;
  bathrooms: number;
  distanceMiles: number;
}

export interface AssessmentResult {
  subjectProperty: PropertyDetails;
  currentAssessment: number;
  comparables: ComparableProperty[];
  averageCompValue: number;
  overAssessmentGap: number;
  estimatedAnnualSavings: number;
  taxRate: number;
}

// ── Simulated Data ──────────────────────────────────────────────────────────

const SIMULATED_ADDRESSES: AddressSuggestion[] = [
  { fullAddress: "123 Oak Lane, Springfield, IL 62704", street: "123 Oak Lane", city: "Springfield", state: "IL", zip: "62704", parcelId: "16-28-300-005" },
  { fullAddress: "456 Maple Dr, Springfield, IL 62704", street: "456 Maple Dr", city: "Springfield", state: "IL", zip: "62704", parcelId: "16-28-300-012" },
  { fullAddress: "789 Elm St, Springfield, IL 62704", street: "789 Elm St", city: "Springfield", state: "IL", zip: "62704", parcelId: "16-28-300-019" },
  { fullAddress: "321 Pine Ave, Springfield, IL 62704", street: "321 Pine Ave", city: "Springfield", state: "IL", zip: "62704", parcelId: "16-28-300-027" },
  { fullAddress: "654 Birch Blvd, Springfield, IL 62704", street: "654 Birch Blvd", city: "Springfield", state: "IL", zip: "62704", parcelId: "16-28-300-034" },
];

const SIMULATED_PROPERTY_DB: (PropertyDetails & { lastSalePrice: number; lastSaleDate: string })[] = [
  { address: "101 Cedar Ct, Springfield, IL 62704", parcelId: "16-28-300-041", zip: "62704", sqft: 1800, yearBuilt: 1998, propertyType: "single-family", bedrooms: 3, bathrooms: 2, lotSizeSqft: 7200, lastSalePrice: 215000, lastSaleDate: "2024-03-15" },
  { address: "202 Walnut Way, Springfield, IL 62704", parcelId: "16-28-300-048", zip: "62704", sqft: 1950, yearBuilt: 2001, propertyType: "single-family", bedrooms: 3, bathrooms: 2, lotSizeSqft: 7800, lastSalePrice: 228000, lastSaleDate: "2024-06-22" },
  { address: "303 Spruce Ln, Springfield, IL 62704", parcelId: "16-28-300-055", zip: "62704", sqft: 2050, yearBuilt: 1995, propertyType: "single-family", bedrooms: 4, bathrooms: 2, lotSizeSqft: 8100, lastSalePrice: 232000, lastSaleDate: "2024-01-10" },
  { address: "404 Ash Dr, Springfield, IL 62704", parcelId: "16-28-300-062", zip: "62704", sqft: 1700, yearBuilt: 2003, propertyType: "single-family", bedrooms: 3, bathrooms: 2, lotSizeSqft: 6800, lastSalePrice: 210000, lastSaleDate: "2023-11-05" },
  { address: "505 Poplar St, Springfield, IL 62704", parcelId: "16-28-300-069", zip: "62704", sqft: 2200, yearBuilt: 2000, propertyType: "single-family", bedrooms: 4, bathrooms: 3, lotSizeSqft: 8800, lastSalePrice: 265000, lastSaleDate: "2024-09-18" },
  { address: "606 Willow Rd, Springfield, IL 62704", parcelId: "16-28-300-076", zip: "62704", sqft: 1600, yearBuilt: 1992, propertyType: "condo", bedrooms: 2, bathrooms: 1, lotSizeSqft: 0, lastSalePrice: 145000, lastSaleDate: "2024-04-01" },
  { address: "707 Hickory Pl, Springfield, IL 62704", parcelId: "16-28-300-083", zip: "62704", sqft: 1850, yearBuilt: 2005, propertyType: "single-family", bedrooms: 3, bathrooms: 2, lotSizeSqft: 7400, lastSalePrice: 222000, lastSaleDate: "2024-07-30" },
  { address: "808 Dogwood Ct, Springfield, IL 62704", parcelId: "16-28-300-090", zip: "62704", sqft: 1750, yearBuilt: 1999, propertyType: "single-family", bedrooms: 3, bathrooms: 2, lotSizeSqft: 7000, lastSalePrice: 218000, lastSaleDate: "2024-05-12" },
  { address: "909 Magnolia Ave, Springfield, IL 62704", parcelId: "16-28-300-097", zip: "62704", sqft: 2100, yearBuilt: 1997, propertyType: "multi-family", bedrooms: 5, bathrooms: 3, lotSizeSqft: 9500, lastSalePrice: 310000, lastSaleDate: "2024-02-28" },
];

// ── Address Autocomplete ────────────────────────────────────────────────────

/**
 * Searches for matching addresses. In production this would hit an
 * external geocoding / property-data API.
 */
export async function autocompleteAddress(query: string): Promise<AddressSuggestion[]> {
  try {
    if (!query || query.trim().length < 2) return [];

    const normalised = query.toLowerCase().trim();

    // Simulate network latency
    await new Promise((r) => setTimeout(r, 150));

    return SIMULATED_ADDRESSES.filter(
      (a) =>
        a.fullAddress.toLowerCase().includes(normalised) ||
        a.street.toLowerCase().includes(normalised)
    );
  } catch (error) {
    console.error("Address autocomplete failed:", error);
    throw new Error("Unable to look up addresses. Please try again.");
  }
}

// ── Comparable Property Discovery ───────────────────────────────────────────

/**
 * Finds comparable single-family properties within ±15 % of the subject's
 * square footage in the same zip code, sorted by lowest sale price.
 */
export function findComparables(
  subjectSqft: number,
  subjectZip: string
): ComparableProperty[] {
  try {
    const lowerBound = subjectSqft * 0.85;
    const upperBound = subjectSqft * 1.15;

    const matches = SIMULATED_PROPERTY_DB
      .filter(
        (p) =>
          p.zip === subjectZip &&
          p.propertyType === "single-family" &&
          p.sqft >= lowerBound &&
          p.sqft <= upperBound
      )
      .map((p) => ({
        address: p.address,
        salePrice: p.lastSalePrice,
        saleDate: p.lastSaleDate,
        sqft: p.sqft,
        yearBuilt: p.yearBuilt,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        distanceMiles: +(Math.random() * 2 + 0.3).toFixed(1),
      }))
      .sort((a, b) => a.salePrice - b.salePrice);

    return matches;
  } catch (error) {
    console.error("Comparable search failed:", error);
    throw new Error("Unable to find comparable properties.");
  }
}

// ── Main Handler ────────────────────────────────────────────────────────────

/**
 * End-to-end assessment processor.
 *
 * 1. Resolves the subject property details from the selected address.
 * 2. Discovers comps within ±15 % sqft in the same zip.
 * 3. Picks the 3 lowest-priced comps ("Exhibit A").
 * 4. Delegates math to the calculations module and returns a complete result.
 */
export async function processPropertyAssessment(
  selectedAddress: AddressSuggestion,
  currentAssessment: number
): Promise<AssessmentResult> {
  try {
    if (currentAssessment <= 0) {
      throw new Error("Current assessment must be a positive number.");
    }

    // Simulate fetching full property record
    await new Promise((r) => setTimeout(r, 200));

    // Use parcelId to look up the property in the simulated DB, fall back to defaults
    const dbRecord = SIMULATED_PROPERTY_DB.find(
      (p) => p.parcelId === selectedAddress.parcelId
    );

    const subjectProperty: PropertyDetails = {
      address: selectedAddress.fullAddress,
      parcelId: selectedAddress.parcelId,
      zip: selectedAddress.zip,
      sqft: dbRecord?.sqft ?? 2000,
      yearBuilt: dbRecord?.yearBuilt ?? 2000,
      propertyType: dbRecord?.propertyType ?? "single-family",
      bedrooms: dbRecord?.bedrooms ?? 3,
      bathrooms: dbRecord?.bathrooms ?? 2,
      lotSizeSqft: dbRecord?.lotSizeSqft ?? 8000,
    };

    const allComps = findComparables(subjectProperty.sqft, subjectProperty.zip);
    const exhibitA = allComps.slice(0, 3);

    if (exhibitA.length === 0) {
      throw new Error(
        "No comparable properties found in this area. Try a different address."
      );
    }

    const valuation = calculateValuation(
      currentAssessment,
      exhibitA.map((c) => c.salePrice)
    );

    return {
      subjectProperty,
      currentAssessment,
      comparables: exhibitA,
      ...valuation,
    };
  } catch (error) {
    console.error("Property assessment processing failed:", error);
    throw error instanceof Error
      ? error
      : new Error("An unexpected error occurred during assessment.");
  }
}
