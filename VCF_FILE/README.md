# Demo VCF files for AarogyaAI

Eight synthetic DNA files for demonstrating the app. Upload one on the
**DNA Report** page, then use the rest of the app as that patient.

Each file is **made up test data**, not a real person's genome. The sample
column in every file is named `DEMO_PATIENT_xx` to make that obvious.

## What makes these files real

They are not hand-written mock-ups. Every file is built on PharmCAT's own
position list and allele definitions (`pgkb/pharmcat:3.4.0`), so when the
app runs PharmCAT it returns the intended diplotype call rather than a
no-call. Every genomic coordinate is GRCh38 and was checked against dbSNP,
ClinVar and LOVD.

| Gene | Variant site | GRCh38 position |
|---|---|---|
| CYP2C19 | rs4244285 (\*2), rs12248560 (\*17) | chr10:94781859, chr10:94761900 |
| CYP2C9 | rs1057910 (\*3) | chr10:94981296 |
| SLCO1B1 | rs4149056 (\*5) | chr12:21178615 |
| VKORC1 | rs9923231 (-1639G>A) | chr16:31096368 |
| TPMT | rs1800460 (\*3B), rs1142345 (\*3C) | chr6:18138997, chr6:18130687 |
| NUDT15 | rs116855232 (\*3) | chr13:48045719 |
| DPYD | rs3918290 (\*2A) | chr1:97450058 |

## The files

| File | DNA profile | What to show |
|---|---|---|
| `01_clopidogrel_poor_metabolizer.vcf` | CYP2C19 \*2/\*2 | **The headline demo.** Try to buy Clopidogrel: the order is blocked, 82% risk, "poor metaboliser, clopidogrel is not activated". |
| `02_all_genes_normal.vcf` | All genes wild type | The control case. Every medicine passes. Run this straight after file 01 to show the decision follows the DNA, not the drug. |
| `03_statin_myopathy_slco1b1.vcf` | SLCO1B1 \*5/\*5 | Simvastatin blocked, 84%, high muscle-injury risk. |
| `04_warfarin_high_sensitivity.vcf` | CYP2C9 \*3/\*3 + VKORC1 -1639A/A | Warfarin 72%. Then open the **Warfarin dose** tab to show the dose calculator using both genes. |
| `05_chemotherapy_tpmt_dpyd_deficiency.vcf` | TPMT \*3A/\*3A, NUDT15 \*3/\*3, DPYD \*2A/\*2A | The most serious case. Azathioprine 91% (bone marrow failure), Fluorouracil 94% (do not give). |
| `06_multi_gene_real_world_panel.vcf` | One variant copy in CYP2C19, CYP2C9, SLCO1B1, VKORC1 | The realistic patient. Four drugs come back *intermediate*, not blocked — shows the app grades risk instead of just yes/no. |
| `07_fast_metabolizer_cyp2c19_17.vcf` | CYP2C19 \*17/\*17 | The opposite problem: the drug is cleared **too fast**. Omeprazole may not work. Good for showing risk is not only about toxicity. |
| `08_no_pharmacogenes_covered.vcf` | No pharmacogene sequenced | **The integrity demo.** Every medicine returns "Not known — the genes for this medicine were not read from the DNA file. This is not a safety clearance." The app refuses to call an untested patient safe. |

## A good five-minute run

1. Upload `01` → DNA Report shows CYP2C19 Poor Metaboliser.
2. Medicines → add Clopidogrel → **blocked**, with the CPIC reason.
3. Risk & Dose Lab → Clopidogrel → 82% Critical.
4. Upload `02` → add Clopidogrel again → it goes through.
5. Upload `08` → Clopidogrel → "Not known", not a clearance.

Steps 4 and 5 are the ones worth rehearsing: they show the result tracks the
DNA, and that the app is honest when it has no data.

## Known limitation: CYP2D6

CYP2D6 always comes back as **not called**, so the codeine example cannot be
demonstrated with these files. This is not a bug in AarogyaAI. CYP2D6 is
mostly affected by whole-gene deletions and duplications, which cannot be
represented as SNVs in a VCF. PharmCAT therefore does not call CYP2D6 from a
VCF alone — it expects a copy-number call from a separate tool such as Aldy
or Stargazer, passed in as an "outside call".

The app handles this correctly: codeine returns "the genes for this medicine
were not read from the DNA file", which is the honest answer. If asked about
it in the viva, that is a good answer to give.

## Regenerating these files

They were generated from the PharmCAT 3.4.0 Docker image. The allele
definitions live inside `pharmcat.jar` at
`org/pharmgkb/pharmcat/definition/alleles/<GENE>_translation.json`, and the
position list at `/pharmcat/pharmcat_positions.vcf`.
