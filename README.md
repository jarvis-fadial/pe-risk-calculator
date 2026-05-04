# AHA/ACC Acute PE Risk Calculator

A static Next.js single-page app for suspected and confirmed pulmonary embolism workflows.

It merges:

- Wells score for PE
- PERC
- YEARS and age-adjusted D-dimer thresholds, using FEU units
- Revised Geneva and simplified Revised Geneva
- PESI and sPESI
- Bova
- Hestia criteria
- CPES and shock index
- 2026 AHA/ACC Acute PE Clinical Categories A-E, including B/C/D/E subcategories and respiratory modifier `R`

## Source

Built from the PDF guideline emailed by Andrew Thorne:

> Creager et al. 2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN Guideline for the Evaluation and Management of Acute Pulmonary Embolism in Adults. Circulation. 2026;153:e977-e1051. DOI: 10.1161/CIR.0000000000001415

The PDF itself is not committed to this repository.

## Development

```bash
npm install
npm test
npm run build
npm run dev
```

## GitHub Pages build

```bash
GITHUB_PAGES=true npm run build
```

The app is exported to `out/`.

## Clinical disclaimer

This is a cognitive aid only. It does not replace clinical judgment, local protocols, ECG/history interpretation, imaging interpretation, specialist consultation, or institutional policy.
