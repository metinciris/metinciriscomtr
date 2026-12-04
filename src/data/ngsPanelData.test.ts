import { describe, expect, it } from 'vitest';
import { APP_DATA, NGS_DNA_GENES, NGS_RNA_GENES, NGS_PANEL_TEXT, NGS_SCOPE_URL, buildNgsPrompt } from './ngsPanelData';

describe('NGS AI panel coverage', () => {
  it('uses the same unique gene lists as the search page', () => {
    expect(NGS_DNA_GENES).toEqual([...new Set(APP_DATA.dnaGenes)].sort());
    expect(NGS_RNA_GENES).toEqual([...new Set(APP_DATA.rnaGenes)].sort());
    expect(NGS_PANEL_TEXT).toContain(NGS_DNA_GENES.join(', '));
    expect(NGS_PANEL_TEXT).toContain(NGS_RNA_GENES.join(', '));
  });
  it('provides a generic prompt and includes the request and full scope when supplied', () => {
    expect(buildNgsPrompt('')).toContain('[Buraya');
    const prompt = buildNgsPrompt('EGFR, ALK, PD-L1');
    expect(prompt).toContain('EGFR, ALK, PD-L1');
    expect(prompt).toContain(NGS_SCOPE_URL);
    expect(prompt).toContain(NGS_PANEL_TEXT);
    expect(prompt).toContain('teknik kapsam doğrulanmalı');
  });
});
