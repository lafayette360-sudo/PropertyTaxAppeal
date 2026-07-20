/**
 * Property Tax Appeal – Math & Valuation Calculator
 *
 * Pure functions: no side effects, no network calls.
 */

export interface ValuationResult {
  averageCompValue: number;
  overAssessmentGap: number;
  estimatedAnnualSavings: number;
  taxRate: number;
}

const DEFAULT_TAX_RATE = 0.012; // 1.2 % benchmark

/**
 * Calculates the over-assessment gap and estimated annual savings.
 *
 * @param currentAssessment - The county's assessed value of the property.
 * @param compPrices        - Sale prices of the selected comparable properties.
 * @param taxRate           - Local property tax rate (defaults to 1.2 %).
 */
export function calculateValuation(
  currentAssessment: number,
  compPrices: number[],
  taxRate: number = DEFAULT_TAX_RATE
): ValuationResult {
  try {
    if (!compPrices.length) {
      throw new Error("At least one comparable sale price is required.");
    }
    if (currentAssessment <= 0) {
      throw new Error("Current assessment must be positive.");
    }
    if (taxRate <= 0 || taxRate > 0.25) {
      throw new Error("Tax rate must be between 0 and 25 %.");
    }

    const averageCompValue =
      compPrices.reduce((sum, p) => sum + p, 0) / compPrices.length;

    const overAssessmentGap = Math.max(0, currentAssessment - averageCompValue);

    const estimatedAnnualSavings = +(overAssessmentGap * taxRate).toFixed(2);

    return {
      averageCompValue: +averageCompValue.toFixed(2),
      overAssessmentGap: +overAssessmentGap.toFixed(2),
      estimatedAnnualSavings,
      taxRate,
    };
  } catch (error) {
    console.error("Valuation calculation failed:", error);
    throw error instanceof Error
      ? error
      : new Error("Calculation error.");
  }
}

/**
 * Formats a dollar amount for display.
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
