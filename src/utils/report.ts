import type { InspectionItem, InspectionWithItems, Situacao } from '@/types';
import { situacaoLabel } from '@/types';
import { imageToBase64DataUri } from '@/utils/images';

const SITUACAO_STYLE: Record<Situacao, { bg: string; fg: string }> = {
  conforme: { bg: '#E4F6EC', fg: '#1F9254' },
  nao_conforme: { bg: '#FCEAE6', fg: '#D8452F' },
  nao_se_aplica: { bg: '#EDEEF1', fg: '#6B7280' },
};

interface AnnexPhoto {
  number: number;
  itemIndex: number;
  item: InspectionItem;
  dataUri: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function chunk<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size));
  }
  return pages;
}

function renderPhotoRefs(annexNumbers: number[]): string {
  if (annexNumbers.length === 0) {
    return `<span class="no-photo-ref">Sem foto</span>`;
  }
  return annexNumbers.map((n) => `<a class="photo-ref" href="#anexo-${n}">Anexo ${n}</a>`).join(', ');
}

function renderItem(item: InspectionItem, index: number, annexNumbers: number[]): string {
  const style = SITUACAO_STYLE[item.situacao];
  return `
    <section class="item">
      <header class="item-head">
        <span class="item-index">Item ${index + 1}</span>
        <span class="badge" style="background:${style.bg};color:${style.fg}">
          ${escapeHtml(situacaoLabel(item.situacao))}
        </span>
      </header>
      <dl class="item-fields">
        <div class="field"><dt>Local</dt><dd>${escapeHtml(item.local)}</dd></div>
        <div class="field"><dt>Sub local</dt><dd>${escapeHtml(item.subLocal)}</dd></div>
        <div class="field field-wide"><dt>Risco identificado</dt><dd>${escapeHtml(item.risco)}</dd></div>
        ${
          item.observacao
            ? `<div class="field field-wide"><dt>Observação</dt><dd>${escapeHtml(item.observacao)}</dd></div>`
            : ''
        }
        <div class="field"><dt>Registros fotográficos</dt><dd>${renderPhotoRefs(annexNumbers)}</dd></div>
        <div class="field"><dt>Registrado em</dt><dd>${formatDateTime(item.criadoEm)}</dd></div>
      </dl>
    </section>
  `;
}

function renderAnnexSection(photos: AnnexPhoto[]): string {
  if (photos.length === 0) return '';

  const pagesHtml = chunk(photos, 4)
    .map(
      (page) => `
        <div class="annex-page">
          ${page
            .map(
              (photo) => `
                <figure class="annex-photo" id="anexo-${photo.number}">
                  <img src="${photo.dataUri}" alt="Anexo ${photo.number}" />
                  <figcaption>
                    Anexo ${photo.number} — Item ${photo.itemIndex + 1} · ${escapeHtml(
                      photo.item.local
                    )} / ${escapeHtml(photo.item.subLocal)}
                  </figcaption>
                </figure>
              `
            )
            .join('')}
        </div>
      `
    )
    .join('');

  return `
    <section class="annexes">
      <h2 class="section-title annex-title">Anexo — Registros Fotográficos</h2>
      ${pagesHtml}
    </section>
  `;
}

/**
 * Monta o HTML completo do relatório de uma inspeção. Os itens ficam em
 * texto compacto (sem fotos espremidas) e cada foto vira uma entrada
 * numerada ("Anexo N") referenciada no item correspondente; todas as fotos
 * são renderizadas em páginas de anexo separadas, em grade 2x2. 
 * O mesmo HTML alimenta tanto
 * a pré-visualização em WebView quanto a exportação em PDF (via expo-print)
 * e em .html (via compartilhamento direto do arquivo).
 */
export async function buildInspectionReportHtml(
  inspection: InspectionWithItems
): Promise<string> {
  // Numera as fotos em ordem (item a item, foto a foto) antes de resolver o
  // base64 de cada uma — assim a numeração fica estável, independente da
  // ordem em que as leituras de arquivo terminam.
  const photoRefs: { number: number; itemIndex: number; item: InspectionItem; uri: string }[] = [];
  let counter = 0;
  inspection.itens.forEach((item, itemIndex) => {
    item.imagens.forEach((uri) => {
      counter += 1;
      photoRefs.push({ number: counter, itemIndex, item, uri });
    });
  });

  const annexPhotos: AnnexPhoto[] = (
    await Promise.all(
      photoRefs.map(async (ref) => ({ ...ref, dataUri: await imageToBase64DataUri(ref.uri) }))
    )
  ).filter((photo) => !!photo.dataUri);

  const annexNumbersByItem = new Map<number, number[]>();
  annexPhotos.forEach((photo) => {
    const list = annexNumbersByItem.get(photo.itemIndex) ?? [];
    list.push(photo.number);
    annexNumbersByItem.set(photo.itemIndex, list);
  });

  const total = inspection.itens.length;
  const naoConformes = inspection.itens.filter((i) => i.situacao === 'nao_conforme').length;
  const conformes = inspection.itens.filter((i) => i.situacao === 'conforme').length;
  const naoSeAplica = inspection.itens.filter((i) => i.situacao === 'nao_se_aplica').length;

  const itemsHtml = inspection.itens
    .map((item, index) => renderItem(item, index, annexNumbersByItem.get(index) ?? []))
    .join('\n');

  const annexHtml = renderAnnexSection(annexPhotos);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Relatório de inspeção — ${escapeHtml(inspection.empresa)}</title>
<style>
  @page { margin: 52px 34px 40px 34px; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, Roboto, 'Segoe UI', Helvetica, Arial, sans-serif;
    color: #12161C;
    margin: 0;
    padding: 40px 32px 32px;
    background: #ffffff;
  }
  .report-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 3px solid #0F172A;
    padding-bottom: 16px;
    margin-bottom: 20px;
  }
  .report-header h1 {
    font-size: 20px;
    margin: 0 0 4px;
    color: #0F172A;
  }
  .report-header .subtitle {
    font-size: 12.5px;
    color: #5B6472;
    margin: 0;
  }
  .status-pill {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    padding: 5px 10px;
    border-radius: 999px;
    background: #0F172A;
    color: #F5F6F8;
    white-space: nowrap;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 20px;
  }
  .meta-box {
    border: 1px solid #E1E5EA;
    border-radius: 10px;
    padding: 10px 12px;
    background: #F5F6F8;
  }
  .meta-box .label {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: #48505C;
    display: block;
    margin-bottom: 3px;
  }
  .meta-box .value {
    font-size: 14px;
    font-weight: 600;
    color: #12161C;
  }
  .summary {
    display: flex;
    gap: 10px;
    margin-bottom: 24px;
  }
  .summary-card {
    flex: 1;
    border-radius: 10px;
    padding: 10px 12px;
    text-align: center;
  }
  .summary-card .num { font-size: 20px; font-weight: 800; display: block; }
  .summary-card .label { font-size: 10.5px; font-weight: 600; letter-spacing: 0.3px; }
  .summary-card.total { background: #EEF1F5; color: #12161C; }
  .summary-card.conforme { background: #E4F6EC; color: #1F9254; }
  .summary-card.nao-conforme { background: #FCEAE6; color: #D8452F; }
  .summary-card.nao-se-aplica { background: #EDEEF1; color: #6B7280; }

  h2.section-title {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: #5B6472;
    border-bottom: 1px solid #E1E5EA;
    padding-bottom: 6px;
    margin: 0 0 14px;
  }

  .item {
    border: 1px solid #E1E5EA;
    border-radius: 12px;
    margin-bottom: 12px;
    overflow: hidden;
    page-break-inside: avoid;
  }
  .item-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    background: #F5F6F8;
    border-bottom: 1px solid #E1E5EA;
  }
  .item-index { font-size: 12px; font-weight: 700; color: #12161C; }
  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
  }
  .item-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 20px;
    margin: 0;
    padding: 14px;
  }
  .item-fields .field-wide { grid-column: 1 / -1; }
  .item-fields dt {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    color: #48505C;
    margin-bottom: 1px;
  }
  .item-fields dd { margin: 0; font-size: 13.5px; color: #12161C; }
  .photo-ref {
    color: #C46F14;
    font-weight: 700;
    text-decoration: none;
  }
  .no-photo-ref { color: #6B7280; }

  .annexes { margin-top: 8px; }
  .annex-title { page-break-before: always; padding-top: 6px; margin-bottom: 20px; }
  .annex-page {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 14px;
    margin-bottom: 14px;
    page-break-after: always;
    page-break-inside: avoid;
  }
  .annex-page:last-of-type { page-break-after: auto; margin-bottom: 0; }
  .annex-photo {
    margin: 0;
    border: 1px solid #E1E5EA;
    border-radius: 10px;
    overflow: hidden;
    background: #ffffff;
  }
  .annex-photo img {
    width: 100%;
    height: 270px;
    object-fit: contain;
    display: block;
    background: #EEF1F5;
  }
  .annex-photo figcaption {
    padding: 8px 10px;
    font-size: 11px;
    font-weight: 600;
    color: #12161C;
    background: #F5F6F8;
    border-top: 1px solid #E1E5EA;
  }

  .report-footer {
    margin-top: 24px;
    padding-top: 12px;
    border-top: 1px solid #E1E5EA;
    font-size: 10.5px;
    color: #6B7280;
    text-align: center;
  }
</style>
</head>
<body>
  <div class="report-header">
    <div>
      <h1>Relatório de Inspeção Técnica</h1>
      <p class="subtitle">${escapeHtml(inspection.empresa)}</p>
    </div>
    <span class="status-pill">${
      inspection.status === 'finalizada' ? 'Inspeção finalizada' : 'Inspeção em andamento'
    }</span>
  </div>

  <div class="meta-grid">
    <div class="meta-box">
      <span class="label">Empresa</span>
      <span class="value">${escapeHtml(inspection.empresa)}</span>
    </div>
    <div class="meta-box">
      <span class="label">Identificação do local</span>
      <span class="value">${escapeHtml(inspection.identificacaoLocal)}</span>
    </div>
    <div class="meta-box">
      <span class="label">Unidade</span>
      <span class="value">${escapeHtml(inspection.unidade)}</span>
    </div>
    <div class="meta-box">
      <span class="label">Início da inspeção</span>
      <span class="value">${formatDateTime(inspection.criadoEm)}</span>
    </div>
    <div class="meta-box">
      <span class="label">Conclusão da inspeção</span>
      <span class="value">${formatDateTime(inspection.finalizadoEm)}</span>
    </div>
    <div class="meta-box">
      <span class="label">Itens verificados</span>
      <span class="value">${total}</span>
    </div>
  </div>

  <div class="summary">
    <div class="summary-card total"><span class="num">${total}</span><span class="label">Total</span></div>
    <div class="summary-card conforme"><span class="num">${conformes}</span><span class="label">Conforme</span></div>
    <div class="summary-card nao-conforme"><span class="num">${naoConformes}</span><span class="label">Não conforme</span></div>
    <div class="summary-card nao-se-aplica"><span class="num">${naoSeAplica}</span><span class="label">Não se aplica</span></div>
  </div>

  <h2 class="section-title">Itens verificados</h2>
  ${itemsHtml || '<p style="color:#6B7280;font-size:13px;">Nenhum item registrado.</p>'}

  ${annexHtml}

  <div class="report-footer">
    Relatório gerado automaticamente pelo app de Inspeção Técnica em ${formatDateTime(
      new Date().toISOString()
    )}.
  </div>
</body>
</html>`;
}
