# PharmCAT setup and result handling

AarogyaAI can run PharmCAT during authenticated VCF upload. PharmCAT performs pharmacogenomic allele/phenotype interpretation and produces CPIC guideline report data; it is not an ML model.

## Enable the runner

1. Install Docker Desktop (or a Docker Engine reachable by the Node server).
2. Pull and pin a reviewed PharmCAT release. Example using the current 3.4.0 release:

   ```powershell
   docker pull pgkb/pharmcat:3.4.0
   ```

3. Add the pinned image to the server environment (do not use `latest`):

   ```dotenv
   PHARMCAT_DOCKER_IMAGE=pgkb/pharmcat:3.4.0
   PHARMCAT_TIMEOUT_MS=120000
   ```

If the confirmed GRCh38 build is not named in the VCF metadata, set `PHARMCAT_ASSUME_GRCH38=true` only after verifying the file’s source/build independently. The sample VCF bundled in the demo does not declare a reference build and therefore will not pass this guard by default.

4. Restart the API and upload a suitable, quality-controlled VCF. When the image is not configured, the upload remains available, but results are labeled as legacy parser output and PharmCAT-backed medication recommendations are unavailable.

The runner uses a per-upload temporary directory, disables container networking, applies a 2 GB memory and 2 CPU limit, and removes the temporary VCF and report after extracting normalized results. Do not log VCF contents or sample identifiers.

## VCF prerequisites

PharmCAT expects a VCF that meets its documented input requirements, including GRCh38 coordinates and `CHROM`, `POS`, `REF`, `ALT`, and `FORMAT/GT`. It assumes upstream quality control. Missing positions are no-calls unless the input pipeline explicitly supplies reference calls; AarogyaAI does not enable the dangerous “missing to reference” behavior. Some genes, including CYP2D6 and certain HLA genes, may need outside diplotype calls.

## Traffic-light display

The app stores individual PharmCAT recommendations and their source/version. Its display-only color mapping is:

- **Red:** recommendation text explicitly contains avoidance/contraindication language.
- **Yellow:** recommendation text calls for a changed dose, titration, monitoring, or other clinician review.
- **Green:** recommendation explicitly says standard/usual dose or no dose adjustment.
- **Unknown:** the wording cannot be categorized, no recommendation applies, or required calls are absent/unsupported.

PharmCAT's `classification` field describes annotation strength/category and is not itself a medication safety score. Unknown is not a safe result. Review this mapping clinically before using it for real-world dispensing decisions.

## Output fields stored by AarogyaAI

Each VCF analysis records PharmCAT status, version/data version, gene diplotypes and phenotypes, warnings, and normalized medication recommendations. The safety check uses a matching recommendation from the active PharmCAT analysis when available and does not ask Gemini to rewrite that recommendation. If no PharmCAT recommendation matches, the existing CPIC-rule/Gemini fallback remains in place and the traffic-light result is `unknown` unless a local deterministic rule flags red/yellow.

## References

- [PharmCAT input requirements](https://pharmcat.clinpgx.org/using/vcf-requirements/)
- [PharmCAT pipeline](https://pharmcat.clinpgx.org/using/running-pharmcat-pipeline/)
- [PharmCAT supported genes and drugs](https://pharmcat.clinpgx.org/genes-drugs/)
