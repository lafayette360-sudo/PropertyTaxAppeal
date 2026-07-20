/**
 * Property Tax Appeal – PDF Report Generator
 *
 * Produces a formal appeal packet using jsPDF (already in the project).
 * Layout:
 *   1. Property descriptors & Parcel ID
 *   2. 3-row comparable-evidence table
 *   3. Calculated savings & filing instructions
 */

import jsPDF from "jspdf";
import type { AssessmentResult } from "./propertyService";
import { formatCurrency } from "../utils/calculations";

/**
 * Generates and triggers download of a property-tax appeal PDF.
 */
export function generateAppealReport(result: AssessmentResult): void {
  try {
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 50;
    let y = margin;

    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;

    // ── Title ─────────────────────────────────────────────────────────────
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Property Tax Assessment Appeal", pageWidth / 2, y, {
      align: "center",
    });
    y += 14;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Evidence Packet — Comparable Sales Analysis", pageWidth / 2, y, {
      align: "center",
    });
    y += 30;

    // ── Divider ───────────────────────────────────────────────────────────
    doc.setDrawColor(180);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    // ── Section 1: Subject Property ───────────────────────────────────────
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Section 1 — Subject Property", margin, y);
    y += 18;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const prop = result.subjectProperty;
    const details: [string, string][] = [
      ["Address", prop.address],
      ["Parcel ID", prop.parcelId],
      ["Square Footage", `${prop.sqft.toLocaleString()} sq ft`],
      ["Year Built", String(prop.yearBuilt)],
      ["Bedrooms / Bathrooms", `${prop.bedrooms} bd / ${prop.bathrooms} ba`],
      ["Lot Size", `${prop.lotSizeSqft.toLocaleString()} sq ft`],
      ["Current Assessed Value", formatCurrency(result.currentAssessment)],
    ];

    for (const [label, value] of details) {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, margin, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, margin + 160, y);
      y += 16;
    }
    y += 10;

    // ── Section 2: Comparable Sales Evidence ──────────────────────────────
    doc.setDrawColor(180);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Section 2 — Comparable Sales (Exhibit A)", margin, y);
    y += 22;

    // Table header
    const colWidths = [contentWidth * 0.45, contentWidth * 0.3, contentWidth * 0.25];
    const headers = ["Address", "Sale Price", "Sale Date"];

    doc.setFillColor(41, 52, 74);
    doc.rect(margin, y - 12, contentWidth, 18, "F");
    doc.setTextColor(255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");

    let xOffset = margin + 6;
    for (let i = 0; i < headers.length; i++) {
      doc.text(headers[i], xOffset, y);
      xOffset += colWidths[i];
    }
    y += 16;
    doc.setTextColor(0);

    // Table rows
    doc.setFont("helvetica", "normal");
    for (let r = 0; r < result.comparables.length; r++) {
      const comp = result.comparables[r];
      if (r % 2 === 0) {
        doc.setFillColor(240, 242, 245);
        doc.rect(margin, y - 12, contentWidth, 18, "F");
      }
      xOffset = margin + 6;
      doc.text(comp.address, xOffset, y);
      xOffset += colWidths[0];
      doc.text(formatCurrency(comp.salePrice), xOffset, y);
      xOffset += colWidths[1];
      doc.text(comp.saleDate, xOffset, y);
      y += 18;
    }
    y += 14;

    // ── Section 3: Savings Summary ────────────────────────────────────────
    doc.setDrawColor(180);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Section 3 — Valuation Summary", margin, y);
    y += 22;

    doc.setFontSize(10);
    const summaryRows: [string, string][] = [
      ["Average Comparable Value", formatCurrency(result.averageCompValue)],
      ["Current Assessed Value", formatCurrency(result.currentAssessment)],
      ["Over-Assessment Gap", formatCurrency(result.overAssessmentGap)],
      [
        `Estimated Annual Tax Savings (${(result.taxRate * 100).toFixed(1)}%)`,
        formatCurrency(result.estimatedAnnualSavings),
      ],
    ];

    for (const [label, value] of summaryRows) {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, margin, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, margin + 280, y);
      y += 18;
    }
    y += 20;

    // ── Section 4: Filing Instructions ────────────────────────────────────
    doc.setDrawColor(180);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("How to File Your Appeal", margin, y);
    y += 20;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const steps = [
      "1. Print this document and keep a copy for your records.",
      "2. Contact your county assessor's office to obtain the official appeal form.",
      "3. Attach this evidence packet along with the completed appeal form.",
      "4. Submit before the filing deadline (typically 30-90 days after assessment notices).",
      "5. Attend the hearing if scheduled — bring additional photos or documentation.",
    ];

    for (const step of steps) {
      const lines = doc.splitTextToSize(step, contentWidth);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 4;
    }

    y += 20;
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(
      `Generated on ${new Date().toLocaleDateString("en-US")} — For informational purposes only.`,
      pageWidth / 2,
      y,
      { align: "center" }
    );

    // ── Save ──────────────────────────────────────────────────────────────
    const filename = `Tax_Appeal_${prop.parcelId.replace(/\s/g, "_")}.pdf`;
    doc.save(filename);
  } catch (error) {
    console.error("PDF generation failed:", error);
    throw new Error("Unable to generate the appeal report. Please try again.");
  }
}
