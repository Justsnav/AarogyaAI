import React, { useEffect, useState } from 'react';
import { Dna, Upload, FileText, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw, Zap } from 'lucide-react';
import { useGenomicAnalysis } from '../../hooks/useGenomicAnalysis';
import { PageHeader } from '../../components/common/PageHeader';
import { phenotypeVariant } from '../../utils/genomics';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Table, TableRow, TableCell } from '../../components/common/Table';

const SAMPLE_CYP2C19_POOR = `##fileformat=VCFv4.2
##INFO=<ID=GENE,Number=1,Type=String,Description="Gene Symbol">
##INFO=<ID=STAR,Number=1,Type=String,Description="Star Allele">
##INFO=<ID=RS,Number=1,Type=String,Description="rsID">
#CHROM	POS	ID	REF	ALT	QUAL	FILTER	INFO	FORMAT	SAMPLE
chr10	94781859	rs4244285	G	A	.	PASS	GENE=CYP2C19;STAR=*2;RS=rs4244285;IMPACT=Splicing defect	GT	1/1
chr22	42128945	rs3892097	C	T	.	PASS	GENE=CYP2D6;STAR=*4;RS=rs3892097;IMPACT=Splice mutation	GT	1/1
chr12	21178615	rs4149056	T	C	.	PASS	GENE=SLCO1B1;STAR=*5;RS=rs4149056;IMPACT=Transporter defect	GT	1/1`;

const VARIANTS_PER_PAGE = 20;

export const GenomicVault = () => {
  const { analysis, loading, fetchMyGenomicProfile, uploadVcfFile, uploadVcfText } = useGenomicAnalysis();
  const [visibleVariants, setVisibleVariants] = useState(VARIANTS_PER_PAGE);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchMyGenomicProfile();
  }, [fetchMyGenomicProfile]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    await uploadVcfFile(selectedFile);
    setSelectedFile(null);
  };

  const handleQuickLoadSample = async () => {
    await uploadVcfText(SAMPLE_CYP2C19_POOR, 'sample_cyp2c19_poor_metabolizer.vcf');
  };

  const variants = analysis?.variants || [];
  const diplotypes = analysis?.diplotypes || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Your DNA report"
        description="Upload a VCF file from your lab. We read the genes that affect how medicines work for you."
      />

      {/* Upload Card */}
      <Card className="border-teal-100 shadow-md">
        <CardHeader
          title="Upload DNA file"
          subtitle="VCF format (.vcf or .txt)"
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={Zap}
              onClick={handleQuickLoadSample}
              loading={loading}
            >
              Load sample file
            </Button>
          }
        />
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl p-8 text-center bg-slate-50/50 transition-colors group cursor-pointer">
              <input
                type="file"
                accept=".vcf,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="vcf-upload-input"
              />
              <label htmlFor="vcf-upload-input" className="cursor-pointer block">
                <div className="w-12 h-12 rounded-full bg-teal-100/60 text-teal-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Click to choose a file'}
                </p>
              </label>
            </div>

            {selectedFile && (
              <div className="flex justify-end">
                <Button type="submit" variant="primary" loading={loading} icon={CheckCircle2}>
                  Upload and read file
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Current Analyzed Profile */}
      {analysis && (
        <div className="space-y-6">
          <Alert type="success" title="DNA file read">
            {analysis.clinicalImpactSummary || 'Genomic analysis complete.'}
          </Alert>

          {analysis.pharmcatStatus === 'Complete' && (
            <Alert type="info" title={`PharmCAT report${analysis.pharmcatVersion ? ` · ${analysis.pharmcatVersion}` : ''}`}>
              PharmCAT produced the gene calls and guideline-based drug recommendations below. Traffic-light labels summarize recommendation wording; unknown means the result could not be safely categorized or the data/guideline was unavailable.
            </Alert>
          )}

          {analysis.pharmcatStatus === 'Complete' && analysis.pharmcatRecommendations?.length > 0 && (
            <Card>
              <CardHeader title="PharmCAT drug recommendations" subtitle="Recommendations are specific to your reported genotype; unknown is not a safety clearance." />
              <CardContent className="p-0 sm:p-6 space-y-3">
                {analysis.pharmcatRecommendations.slice(0, 12).map((item, idx) => {
                  const variant = item.safetyColor === 'red' ? 'critical' : item.safetyColor === 'yellow' ? 'warning' : item.safetyColor === 'green' ? 'safe' : 'neutral';
                  return (
                    <div key={`${item.drug}-${idx}`} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-slate-900 capitalize">{item.drug}</span>
                        <Badge variant={variant} size="sm" dot>{(item.safetyColor || 'unknown').toUpperCase()}</Badge>
                      </div>
                      <p className="text-sm text-slate-700">{item.recommendation || 'No specific recommendation returned for this call.'}</p>
                      <p className="text-xs text-slate-500">{item.source}: {item.guideline}{item.guidelineVersion ? ` · ${item.guidelineVersion}` : ''}</p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Diplotype / Metabolizer Status Panel */}
          {diplotypes.length > 0 && (
            <Card>
              <CardHeader title="Gene results" />
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                  {diplotypes.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-base text-slate-900">{item.gene}</span>
                        <Badge
                          variant={phenotypeVariant(item.phenotype)}
                          size="sm"
                        >
                          {item.phenotype}
                        </Badge>
                      </div>
                      <div className="text-xs font-mono font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md inline-block">
                        Diplotype: {item.diplotype}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pt-1 line-clamp-3" title={item.clinicalRecommendation}>
                        {item.clinicalRecommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Detailed Variant Table */}
          {variants.length > 0 && (
            <Card>
              <CardHeader title="All variants in the file" subtitle={`${variants.length} variant(s) extracted from VCF`} />
              <CardContent className="p-0 sm:p-6">
                <Table headers={['Gene', 'Star Allele', 'rsID', 'Genotype / Zygosity', 'Impact']}>
                  {variants.slice(0, visibleVariants).map((v, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-bold text-slate-900">{v.gene}</TableCell>
                      <TableCell className="font-mono text-teal-700 font-semibold">{v.starAllele || 'N/A'}</TableCell>
                      <TableCell className="font-mono text-slate-500">{v.rsId || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="neutral" size="sm">
                          {v.zygosity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{v.impact}</TableCell>
                    </TableRow>
                  ))}
                </Table>
                {variants.length > visibleVariants && (
                  <div className="flex flex-col items-center gap-3 p-6 sm:pb-0">
                    <p className="text-sm text-slate-600">
                      Showing {visibleVariants} of {variants.length} variants
                    </p>
                    <Button variant="outline" size="sm" onClick={() => setVisibleVariants((n) => n + VARIANTS_PER_PAGE)}>
                      Show more variants
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
