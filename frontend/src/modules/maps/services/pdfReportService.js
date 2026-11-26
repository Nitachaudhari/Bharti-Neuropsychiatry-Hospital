import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { evaluateAssessment, getNormalizedChoice } from './scoringEngine.js';
import { MAPS_CONFIG } from '../data/mapsConfig.js';
import { getTranslatedQuestion, SUPPORTED_LANGUAGES } from '../data/mapsTranslations.js';
import { getReportUIString, getLocalizedDimInterpretation, getLocalizedDimName, getLocalizedOverallAnalysis } from '../data/mapsReportTranslations.js';

/**
 * Sanitizes strings for standard file names
 * Format: MAPA_<PatientName>_<TestID>_<Date>.pdf
 * Example: MAPA_Nita_Chaudhari_MAPA-0001_23-09-2026.pdf
 */
export function getSanitizedFilename(patientName, testId, dateStr) {
  const cleanName = (patientName || 'Patient').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const cleanId = (testId || 'MAPA-0001').trim().replace(/[^a-zA-Z0-9-]/g, '_');
  
  const d = dateStr ? new Date(dateStr) : new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const cleanDate = `${day}-${month}-${year}`;

  return `MAPA_${cleanName}_${cleanId}_${cleanDate}.pdf`;
}

/**
 * Sanitizes strings for Answer Sheet PDF file names
 * Format: Answer_Sheet_<PatientName>_<TestID>_<Date>.pdf
 * Example: Answer_Sheet_Nita_Chaudhari_MAPA-0001_23-09-2026.pdf
 */
export function getAnswerSheetFilename(patientName, testId, dateStr) {
  const cleanName = (patientName || 'Candidate').trim().replace(/[^a-zA-Z0-9]/g, '_');
  const cleanId = (testId || 'MAPA-0001').trim().replace(/[^a-zA-Z0-9-]/g, '_');
  
  const d = dateStr ? new Date(dateStr) : new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const cleanDate = `${day}-${month}-${year}`;

  return `Answer_Sheet_${cleanName}_${cleanId}_${cleanDate}.pdf`;
}

/**
 * Formats ISO date to readable string DD-MM-YYYY
 */
function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Helper to create a discrete, standard A4 page container element.
 * 800px width by 1130px height matches exactly the 210mm x 297mm A4 aspect ratio (1 : 1.414).
 * This guarantees zero distorted fonts and ZERO sliced text across pages.
 */
function createPageContainer() {
  const page = document.createElement('div');
  page.style.width = '800px';
  page.style.height = '1130px';
  page.style.maxHeight = '1130px';
  page.style.backgroundColor = '#ffffff';
  page.style.color = '#0f172a';
  page.style.fontFamily = '"Nirmala UI", "Mukta", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  page.style.padding = '32px 34px 22px 34px';
  page.style.boxSizing = 'border-box';
  page.style.overflow = 'hidden';
  page.style.display = 'flex';
  page.style.flexDirection = 'column';
  page.style.justifyContent = 'space-between';
  return page;
}

/**
 * Helper to render an array of discrete page DOM elements into an immaculate multi-page jsPDF document.
 */
async function renderPagesToPDF(pageElements, fileName) {
  const parentContainer = document.createElement('div');
  parentContainer.style.position = 'absolute';
  parentContainer.style.left = '-9999px';
  parentContainer.style.top = '-9999px';
  parentContainer.style.width = '800px';

  pageElements.forEach(el => parentContainer.appendChild(el));
  document.body.appendChild(parentContainer);

  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm

    for (let i = 0; i < pageElements.length; i++) {
      const pageEl = pageElements[i];
      const canvas = await html2canvas(pageEl, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    }

    pdf.save(fileName);
  } finally {
    document.body.removeChild(parentContainer);
  }
}

/**
 * Helper to create standard page footer with page numbering
 */
function createPageFooter(pageNumber, totalPages, patientName, testId, lang = 'en') {
  const title = getReportUIString('reportTitle', lang);
  const pageStr = getReportUIString('pageOf', lang).replace('{page}', pageNumber).replace('{total}', totalPages);
  return `
    <div style="border-top: 1.5px solid #cbd5e1; padding-top: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
      <div><strong>${title}</strong> &bull; ${patientName || 'Candidate'} (${testId || 'N/A'})</div>
      <div style="font-weight: 700; color: #0f172a;">${pageStr}</div>
    </div>
  `;
}

/**
 * Helper to create running header for subsequent pages
 */
function createRunningHeader(subTitle, testId, dateFormatted, lang = 'en') {
  const title = getReportUIString('reportTitle', lang);
  return `
    <div style="border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 11.5px; color: #475569;">
      <div>
        <strong style="color: #0f172a; text-transform: uppercase; font-size: 12.5px; letter-spacing: 0.3px;">${title}</strong>
        <span style="color: #0d9488; font-weight: 700; margin-left: 8px;">&bull; ${subTitle}</span>
      </div>
      <div style="text-align: right; font-family: monospace; font-size: 11px;">
        <strong>ID:</strong> ${testId} | <strong>Date:</strong> ${dateFormatted}
      </div>
    </div>
  `;
}

/**
 * Generates and downloads the Clinical Assessment PDF report.
 * Features large, highly readable typography, clear contrast, and discrete page layout.
 */
export async function downloadAssessmentPDF(patient, assessment) {
  if (!patient || !assessment) {
    throw new Error("Patient and assessment records are required for PDF generation.");
  }

  const evaluation = evaluateAssessment(patient, assessment.answers || {}, assessment.normGroup);
  const profile = evaluation.profile || [];
  const doctorNotes = assessment.doctorNotes || {};
  const lang = assessment.language || 'en';
  const overallAnalysis = getLocalizedOverallAnalysis(evaluation.overallAnalysis, lang, profile);

  const testId = assessment.patientCode || assessment.id;
  const dateFormatted = formatDate(assessment.completedAt || assessment.createdAt);
  const normGroupCapitalized = (evaluation.normGroup || 'female').toUpperCase();
  const fileName = getSanitizedFilename(patient.fullName, testId, assessment.completedAt || assessment.createdAt);

  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === lang) || { name: 'English' };
  const langDisplay = langObj.nativeName && langObj.nativeName !== langObj.name ? `${langObj.name} (${langObj.nativeName})` : langObj.name;

  const totalPages = 8;
  const pages = [];

  // ==========================================
  // PAGE 1: Demographics & 20-Dimension Sten Table
  // ==========================================
  const page1 = createPageContainer();
  page1.innerHTML = `
    <div>
      <!-- Top Title Header -->
      <div style="border-bottom: 3px solid #0f172a; padding-bottom: 10px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h1 style="font-size: 24px; font-weight: 900; margin: 0; text-transform: uppercase; color: #0f172a; letter-spacing: -0.5px; line-height: 1.1;">
            ${getReportUIString('reportTitle', lang)}
          </h1>
          <p style="font-size: 12.5px; font-weight: 700; color: #0d9488; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 0.4px;">
            ${getReportUIString('reportSubtitle', lang)}
          </p>
        </div>
        <div style="text-align: right; font-size: 11.5px; font-family: monospace; color: #475569; line-height: 1.4;">
          <div><strong>${getReportUIString('testId', lang)}</strong> ${testId}</div>
          <div><strong>${getReportUIString('date', lang)}</strong> ${dateFormatted}</div>
          <div><strong>${getReportUIString('version', lang)}</strong> ${evaluation.testVersion || 'MAPS-A-1.0'}</div>
        </div>
      </div>

      <!-- Patient Information Header Card -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px; font-size: 12.5px;">
        <div style="font-size: 12px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin: 0 0 6px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; letter-spacing: 0.4px;">
          ${getReportUIString('candidateDetailsHeading', lang)}
        </div>
        <table style="width: 100%; font-size: 12.5px; border-collapse: collapse; line-height: 1.35;">
          <tr>
            <td style="padding: 2.5px 0; color: #64748b; width: 22%;">${getReportUIString('candidateName', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; color: #0f172a; width: 28%; font-size: 13.5px;">${patient.fullName || 'N/A'}</td>
            <td style="padding: 2.5px 0; color: #64748b; width: 24%;">${getReportUIString('candidateId', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; font-family: monospace; color: #0f172a; width: 26%;">${patient.patientCode || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('ageSex', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 700; color: #0f172a;">${patient.age || 29} ${getReportUIString('years', lang)} / ${lang === 'mr' || lang === 'hi' ? (patient.sex === 'Female' ? 'महिला (Female)' : (patient.sex === 'Male' ? 'पुरुष (Male)' : patient.sex)) : (patient.sex || 'Female')}</td>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('normGroup', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; color: #0f766e; text-transform: uppercase;">${normGroupCapitalized} ${lang === 'mr' ? 'मानक (NORMS)' : (lang === 'hi' ? 'मानक समूह (NORMS)' : 'NORMS')}</td>
          </tr>
          <tr>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('totalQuestions', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 700; font-family: monospace;">${lang === 'mr' ? '१४७ प्रश्न (१४० गुण असलेले)' : (lang === 'hi' ? '१४७ प्रश्न (१४० स्कोर किए गए)' : '147 Questions (140 Scored)')}</td>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('testLanguage', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; color: #0d9488;">${langDisplay}</td>
          </tr>
        </table>
      </div>

      <!-- 20 Dimension Raw & Sten Scores Table -->
      <div>
        <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin: 0 0 6px 0; border-bottom: 2px solid #0f172a; padding-bottom: 3px; display: flex; justify-content: space-between;">
          <span>${getReportUIString('dimensionsTableTitle', lang)}</span>
          <span style="font-size: 11px; font-weight: 600; color: #64748b;">${getReportUIString('scaleNote', lang)}</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1.5px solid #94a3b8;">
          <thead>
            <tr style="background-color: #0f172a; color: #ffffff; text-transform: uppercase; font-size: 11px; letter-spacing: 0.3px;">
              <th style="padding: 5px 6px; text-align: left; border: 1px solid #334155; width: 7%;">${getReportUIString('colCode', lang)}</th>
              <th style="padding: 5px 6px; text-align: left; border: 1px solid #334155; width: 23%;">${getReportUIString('colDimension', lang)}</th>
              <th style="padding: 5px 6px; text-align: center; border: 1px solid #334155; width: 9%;">${getReportUIString('colRaw', lang)}</th>
              <th style="padding: 5px 6px; text-align: center; border: 1px solid #334155; width: 10%;">${getReportUIString('colSten', lang)}</th>
              <th style="padding: 5px 6px; text-align: center; border: 1px solid #334155; width: 13%;">${getReportUIString('colLevel', lang)}</th>
              <th style="padding: 5px 6px; text-align: left; border: 1px solid #334155; width: 38%;">${getReportUIString('colInterpretation', lang)}</th>
            </tr>
          </thead>
          <tbody>
            ${profile.map(dim => {
              const rawInterp = dim.interpretation || getDimensionInterpretation(dim.code, dim.stenScore);
              const interp = getLocalizedDimInterpretation(dim.code, dim.stenScore, rawInterp, lang);
              const dimName = interp.name || dim.name;
              const levelKey = (rawInterp?.levelKey || (dim.stenScore >= 8 ? 'high' : dim.stenScore <= 3 ? 'low' : 'average')).toLowerCase();
              const levelBg = levelKey === 'high' ? '#f3e8ff' : levelKey === 'low' ? '#e0f2fe' : '#fef3c7';
              const levelColor = levelKey === 'high' ? '#6b21a8' : levelKey === 'low' ? '#0369a1' : '#b45309';
              const levelStr = interp.displayLevel || (levelKey === 'high' ? 'HIGH' : levelKey === 'low' ? 'LOW' : 'AVERAGE');

              return `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 4px 6px; font-weight: 800; font-family: monospace; border-right: 1px solid #e2e8f0; font-size: 12px;">${dim.code}</td>
                <td style="padding: 4px 6px; font-weight: 700; color: #0f172a; border-right: 1px solid #e2e8f0; font-size: 12px;">${dimName}</td>
                <td style="padding: 4px 6px; text-align: center; font-weight: 800; font-family: monospace; border-right: 1px solid #e2e8f0; font-size: 12px;">${dim.rawScore !== undefined ? dim.rawScore : 'N/A'}</td>
                <td style="padding: 4px 6px; text-align: center; font-weight: 900; font-family: monospace; color: #0f766e; border-right: 1px solid #e2e8f0; background-color: #f0fdf4; font-size: 13.5px;">${dim.stenScore !== null && dim.stenScore !== undefined ? dim.stenScore : 'N/A'}</td>
                <td style="padding: 4px 6px; text-align: center; font-weight: 800; border-right: 1px solid #e2e8f0;">
                  <span style="display: inline-block; padding: 1.5px 6px; border-radius: 4px; background-color: ${levelBg}; color: ${levelColor}; font-size: 10px; letter-spacing: 0.3px;">
                    ${levelStr}
                  </span>
                </td>
                <td style="padding: 4px 6px; color: #1e293b; font-size: 11.5px; font-weight: 500;">${interp.shortMeaning}</td>
              </tr>
            `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
    ${createPageFooter(1, totalPages, patient.fullName, testId, lang)}
  `;
  pages.push(page1);

  // ==========================================
  // PAGES 2 - 6: Detailed 20-Dimension Interpretations (4 Dimensions per page)
  // ==========================================
  for (let pIdx = 0; pIdx < 5; pIdx++) {
    const pageNum = 2 + pIdx;
    const pageDims = profile.slice(pIdx * 4, (pIdx + 1) * 4);
    const pageEl = createPageContainer();
    const subTitle = lang === 'mr' 
      ? `सविस्तर व्यक्तिमत्त्व घटक विश्लेषण (घटक ${pIdx * 4 + 1} ते ${Math.min((pIdx + 1) * 4, 20)})`
      : (lang === 'hi'
        ? `विस्तृत व्यक्तित्व आयाम विश्लेषण (आयाम ${pIdx * 4 + 1} से ${Math.min((pIdx + 1) * 4, 20)})`
        : `Detailed Dimension Interpretations (Dimensions ${pIdx * 4 + 1} to ${Math.min((pIdx + 1) * 4, 20)})`);

    pageEl.innerHTML = `
      <div>
        ${createRunningHeader(subTitle, testId, dateFormatted, lang)}

        ${pageDims.map((dim, idx) => {
          const globalIdx = pIdx * 4 + idx + 1;
          const rawInterp = dim.interpretation || getDimensionInterpretation(dim.code, dim.stenScore);
          const interp = getLocalizedDimInterpretation(dim.code, dim.stenScore, rawInterp, lang);
          const dimName = interp.name || dim.name;
          const detailedExp = interp.detailedExplanation || interp.detailedAnalysis || dim.detailedAnalysis || "";
          const levelKey = (rawInterp?.levelKey || (dim.stenScore >= 8 ? 'high' : dim.stenScore <= 3 ? 'low' : 'average')).toLowerCase();
          const levelBg = levelKey === 'high' ? '#f3e8ff' : levelKey === 'low' ? '#e0f2fe' : '#fef3c7';
          const levelColor = levelKey === 'high' ? '#6b21a8' : levelKey === 'low' ? '#0369a1' : '#b45309';
          const levelStr = interp.displayLevel || (levelKey === 'high' ? 'HIGH' : levelKey === 'low' ? 'LOW' : 'AVERAGE');

          return `
            <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 9px; font-size: 12.5px;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 5px;">
                <div style="font-weight: 800; font-size: 14px; color: #0f172a;">
                  ${globalIdx}. ${dimName} <span style="font-family: monospace; color: #64748b;">(${dim.code})</span>
                </div>
                <div style="font-size: 12.5px; font-weight: 700; color: #0f766e;">
                  ${lang === 'mr' ? 'प्राप्तांक' : (lang === 'hi' ? 'कच्चा स्कोर' : 'Raw')}: <strong style="color: #0f172a;">${dim.rawScore !== undefined ? dim.rawScore : 'N/A'}</strong> | ${lang === 'mr' || lang === 'hi' ? 'स्टेन' : 'Sten'}: <span style="display: inline-block; padding: 1.5px 6px; background-color: #ccfbf1; color: #0f766e; border-radius: 4px; font-weight: 900; font-size: 13.5px;">${dim.stenScore !== null && dim.stenScore !== undefined ? dim.stenScore : 'N/A'}</span>
                  <span style="display: inline-block; margin-left: 4px; padding: 1px 6px; border-radius: 4px; background-color: ${levelBg}; color: ${levelColor}; font-size: 10px; font-weight: 800;">${levelStr}</span>
                </div>
              </div>
              
              <p style="margin: 0 0 4px 0; font-weight: 700; color: #0f172a; font-size: 12.5px;">
                <span style="color: #64748b; font-weight: 600; text-transform: uppercase; font-size: 11px;">${getReportUIString('shortMeaningLabel', lang)} </span>${interp.shortMeaning}
              </p>

              <div style="margin: 0 0 5px 0; color: #1e293b; line-height: 1.45; font-size: 12px;">
                <strong style="color: #4338ca; display: block; margin-bottom: 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px;">${getReportUIString('detailedExplanationLabel', lang)}</strong>
                ${detailedExp.split('\n\n').slice(0, 2).map(p => `<p style="margin: 0 0 3px 0;">${p}</p>`).join('')}
              </div>

              ${(interp.behaviouralCharacteristics && interp.behaviouralCharacteristics.length > 0) ? `
                <div style="color: #065f46; margin-bottom: 4px; font-size: 11.5px;">
                  <strong style="text-transform: uppercase; font-size: 10.5px;">${getReportUIString('behaviouralCharacteristicsLabel', lang)}</strong>
                  <span style="color: #1e293b; margin-left: 4px;">${interp.behaviouralCharacteristics.slice(0, 3).join(' • ')}</span>
                </div>
              ` : ''}

              <div style="display: flex; gap: 8px;">
                ${(interp.strengths && interp.strengths.length > 0) ? `
                  <div style="flex: 1; background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 4px 8px; border-radius: 4px; color: #166534; font-size: 11.5px;">
                    <strong style="display: block; font-size: 10.5px; text-transform: uppercase; margin-bottom: 1px;">${getReportUIString('strengthsLabel', lang)}</strong>
                    ${interp.strengths.slice(0, 2).map(s => `<div>✓ ${s}</div>`).join('')}
                  </div>
                ` : ''}

                ${(interp.areasForAttention && interp.areasForAttention.length > 0) ? `
                  <div style="flex: 1; background-color: #fff1f2; border: 1px solid #fecdd3; padding: 4px 8px; border-radius: 4px; color: #9f1239; font-size: 11.5px;">
                    <strong style="display: block; font-size: 10.5px; text-transform: uppercase; margin-bottom: 1px;">${getReportUIString('areasForAttentionLabel', lang)}</strong>
                    ${interp.areasForAttention.slice(0, 2).map(a => `<div>• ${a}</div>`).join('')}
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${createPageFooter(pageNum, totalPages, patient.fullName, testId, lang)}
    `;
    pages.push(pageEl);
  }

  // ==========================================
  // PAGE 7: Overall Personality Analysis (Part 1 - Sections 1 to 7)
  // ==========================================
  const page7 = createPageContainer();
  const part1Title = lang === 'mr'
    ? 'एकूण व्यक्तिमत्त्व विश्लेषण सारांश (भाग १)'
    : (lang === 'hi' ? 'समग्र व्यक्तित्व विश्लेषण सारांश (भाग १)' : 'Overall Personality Analysis Summary (Part 1)');
  page7.innerHTML = `
    <div>
      ${createRunningHeader(part1Title, testId, dateFormatted, lang)}

      <div style="font-size: 14px; font-weight: 900; text-transform: uppercase; color: #0f172a; margin: 0 0 10px 0; border-bottom: 2px solid #0f172a; padding-bottom: 4px;">
        ${lang === 'mr' ? '१४-घटकीय सर्वसमावेशक व्यक्तिमत्त्व सारांश (विभाग १ ते ७)' : (lang === 'hi' ? '१४-आयामी व्यापक व्यक्तित्व सारांश (विभाग १ से ७)' : '14-Part Comprehensive Personality Synthesis (Sections 1 to 7)')}
      </div>

      <!-- 1. Overall Profile -->
      <div style="background-color: #f1f5f9; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; font-size: 12.5px;">
        <strong style="color: #1e1b4b; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 3px;">
          ${lang === 'mr' ? '१. एकूण व्यक्तिमत्त्व प्रोफाइल (Overall Personality Profile):' : (lang === 'hi' ? '१. समग्र व्यक्तित्व प्रोफ़ाइल (Overall Personality Profile):' : '1. Overall Personality Profile:')}
        </strong>
        <span style="color: #0f172a; line-height: 1.45;">${overallAnalysis?.overallProfile || 'Balanced profile overview.'}</span>
      </div>

      <!-- 2. Dominant Characteristics -->
      ${(overallAnalysis?.dominantCharacteristics && overallAnalysis.dominantCharacteristics.length > 0) ? `
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; font-size: 12.5px;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 4px;">
            ${lang === 'mr' ? '२. प्रमुख व्यक्तिमत्त्व वैशिष्ट्ये (Dominant Personality Characteristics):' : (lang === 'hi' ? '२. प्रमुख व्यक्तित्व विशेषताएँ (Dominant Personality Characteristics):' : '2. Dominant Personality Characteristics:')}
          </strong>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
            ${overallAnalysis.dominantCharacteristics.map(d => {
              const transDimName = getLocalizedDimName(d.symbol, lang);
              return `
              <div style="background: #ffffff; padding: 4px 8px; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 12px;">
                <strong style="color: #0f172a;">${transDimName || d.trait} (${d.symbol})</strong> - <span style="color: #0f766e; font-weight: 700;">${d.level} (Sten ${d.sten})</span>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 3. Key Strength Areas -->
      <div style="background-color: #ecfdf5; border: 1.5px solid #a7f3d0; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; font-size: 12.5px;">
        <strong style="color: #065f46; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 3px;">
          ${lang === 'mr' ? '३. मुख्य सामर्थ्य क्षेत्रे (Key Strength Areas):' : (lang === 'hi' ? '३. मुख्य शक्ति क्षेत्र (Key Strength Areas):' : '3. Key Strength Areas:')}
        </strong>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; color: #064e3b; font-size: 12px;">
          ${(overallAnalysis?.keyStrengths || []).map(s => `<div>✓ ${s}</div>`).join('')}
        </div>
      </div>

      <!-- 4. Areas for Attention -->
      <div style="background-color: #fffbeb; border: 1.5px solid #fde68a; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; font-size: 12.5px;">
        <strong style="color: #92400e; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 3px;">
          ${lang === 'mr' ? '४. सुधारणेसाठी क्षेत्रे (Areas for Attention):' : (lang === 'hi' ? '४. सुधार के क्षेत्र (Areas for Attention):' : '4. Areas for Attention:')}
        </strong>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; color: #78350f; font-size: 12px;">
          ${(overallAnalysis?.areasForAttention || []).map(a => `<div>• ${a}</div>`).join('')}
        </div>
      </div>

      <!-- 5. Interpersonal Style -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 7px 12px; margin-bottom: 7px; font-size: 12.5px;">
        <strong style="color: #0f172a; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '५. आंतरवैयक्तिक संबंध शैली (Interpersonal Style):' : (lang === 'hi' ? '५. अंतरवैयक्तिक संबंध शैली (Interpersonal Style):' : '5. Interpersonal Style:')}
        </strong>
        <span style="color: #1e293b; line-height: 1.45;">${overallAnalysis?.interpersonalStyle || 'Adaptable interpersonal tendencies.'}</span>
      </div>

      <!-- 6. Communication Style -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 7px 12px; margin-bottom: 7px; font-size: 12.5px;">
        <strong style="color: #0f172a; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '६. संवाद आणि संभाषण शैली (Communication Style):' : (lang === 'hi' ? '६. संवाद एवं संप्रेषण शैली (Communication Style):' : '6. Communication Style:')}
        </strong>
        <span style="color: #1e293b; line-height: 1.45;">${overallAnalysis?.communicationStyle || 'Balanced, professional communication.'}</span>
      </div>

      <!-- 7. Work and Task Approach -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 7px 12px; margin-bottom: 7px; font-size: 12.5px;">
        <strong style="color: #0f172a; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '७. कार्य आणि ध्येय दृष्टिकोन (Work and Task Approach):' : (lang === 'hi' ? '७. कार्य एवं लक्ष्य दृष्टिकोण (Work and Task Approach):' : '7. Work and Task Approach:')}
        </strong>
        <span style="color: #1e293b; line-height: 1.45;">${overallAnalysis?.workTaskApproach || 'Methodical and structured approach.'}</span>
      </div>
    </div>
    ${createPageFooter(7, totalPages, patient.fullName, testId, lang)}
  `;
  pages.push(page7);

  // ==========================================
  // PAGE 8: Overall Personality Analysis (Part 2 - Sections 8 to 14) + Notes & Signoff
  // ==========================================
  const page8 = createPageContainer();
  const part2Title = lang === 'mr'
    ? 'एकूण व्यक्तिमत्त्व विश्लेषण सारांश (भाग २ व निष्कर्षण)'
    : (lang === 'hi' ? 'समग्र व्यक्तित्व विश्लेषण सारांश (भाग २ एवं निष्कर्ष)' : 'Overall Personality Analysis Summary (Part 2 & Synthesis)');
  page8.innerHTML = `
    <div>
      ${createRunningHeader(part2Title, testId, dateFormatted, lang)}

      <div style="font-size: 14px; font-weight: 900; text-transform: uppercase; color: #0f172a; margin: 0 0 10px 0; border-bottom: 2px solid #0f172a; padding-bottom: 4px;">
        ${lang === 'mr' ? '१४-घटकीय सर्वसमावेशक व्यक्तिमत्त्व सारांश (विभाग ८ ते १४)' : (lang === 'hi' ? '१४-आयामी व्यापक व्यक्तित्व सारांश (विभाग ८ से १४)' : '14-Part Comprehensive Personality Synthesis (Sections 8 to 14)')}
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 8px;">
        <!-- 8. Response to Change -->
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 12px;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
            ${lang === 'mr' ? '८. बदलांना प्रतिसाद (Response to Change):' : (lang === 'hi' ? '८. परिवर्तनों के प्रति प्रतिक्रिया (Response to Change):' : '8. Response to Change:')}
          </strong>
          <span style="color: #1e293b; line-height: 1.4;">${overallAnalysis?.responseToChange || 'Balanced adaptability.'}</span>
        </div>

        <!-- 9. Decision-Making -->
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 12px;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
            ${lang === 'mr' ? '९. निर्णय घेण्याची प्रवृत्ती (Decision-Making):' : (lang === 'hi' ? '९. निर्णय लेने की प्रवृत्ति (Decision-Making):' : '9. Decision-Making Tendencies:')}
          </strong>
          <span style="color: #1e293b; line-height: 1.4;">${overallAnalysis?.decisionMaking || 'Pragmatic decision-making.'}</span>
        </div>

        <!-- 10. Emotional Tendencies -->
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 12px;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
            ${lang === 'mr' ? '१०. भावनिक व वर्तणूक प्रवृत्ती (Emotional Tendencies):' : (lang === 'hi' ? '१०. भावनात्मक एवं व्यावहारिक प्रवृत्तियां (Emotional Tendencies):' : '10. Emotional & Behavioural Tendencies:')}
          </strong>
          <span style="color: #1e293b; line-height: 1.4;">${overallAnalysis?.emotionalTendencies || 'Stable emotional equilibrium.'}</span>
        </div>

        <!-- 11. Social Interaction -->
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 12px;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
            ${lang === 'mr' ? '११. सामाजिक परस्परसंवाद पद्धती (Social Interaction):' : (lang === 'hi' ? '११. सामाजिक संवाद स्वरूप (Social Interaction):' : '11. Social Interaction Pattern:')}
          </strong>
          <span style="color: #1e293b; line-height: 1.4;">${overallAnalysis?.socialInteractionPattern || 'Adaptable social engagement.'}</span>
        </div>
      </div>

      <!-- 12. Independence vs Team -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; margin-bottom: 8px; font-size: 12px;">
        <strong style="color: #0f172a; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '१२. स्वातंत्र्य विरुद्ध संघ वृत्ती (Independence vs Team):' : (lang === 'hi' ? '१२. स्वायत्तता बनाम टीम भावना (Independence vs Team):' : '12. Independence vs Team Orientation:')}
        </strong>
        <span style="color: #1e293b; line-height: 1.4;">${overallAnalysis?.independenceVsTeam || 'Balanced team and individual focus.'}</span>
      </div>

      <!-- 13. Practical Development Considerations -->
      <div style="background-color: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 6px; padding: 6px 10px; margin-bottom: 8px; font-size: 12px;">
        <strong style="color: #1e40af; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '१३. व्यावहारिक विकास आणि सुधारणा (Development Considerations):' : (lang === 'hi' ? '१३. व्यावहारिक विकास एवं परामर्श (Development Considerations):' : '13. Practical Development Considerations:')}
        </strong>
        <div style="color: #1e3a8a; line-height: 1.4;">
          ${(overallAnalysis?.practicalDevelopmentConsiderations || []).map(d => `<div>→ ${d}</div>`).join('')}
        </div>
      </div>

      <!-- 14. Balanced Overall Summary -->
      <div style="background-color: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px; font-size: 12.5px;">
        <strong style="color: #166534; text-transform: uppercase; font-size: 11.5px; display: block; margin-bottom: 2px;">
          ${lang === 'mr' ? '१४. संतुलित अंतिम सारांश (Balanced Overall Summary):' : (lang === 'hi' ? '१४. संतुलित अंतिम निष्कर्ष (Balanced Overall Summary):' : '14. Balanced Overall Summary:')}
        </strong>
        <span style="color: #14532d; font-weight: 600; line-height: 1.45;">${overallAnalysis?.balancedSummary || 'Comprehensive personality assessment successfully completed.'}</span>
      </div>

      <!-- Doctor Clinical Notes if present -->
      ${(doctorNotes.clinicalObservations || doctorNotes.recommendations) ? `
        <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px; font-size: 12px;">
          <h4 style="font-size: 11.5px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin: 0 0 4px 0; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px;">
            ${lang === 'mr' ? 'तज्ज्ञांचे क्लिनिकल निरीक्षण आणि शिफारशी (Examiner Clinical Notes)' : (lang === 'hi' ? 'विशेषज्ञ नैदानिक निरीक्षण एवं सिफारिशें (Examiner Clinical Notes)' : 'Examiner Clinical Notes & Observations')}
          </h4>
          ${doctorNotes.clinicalObservations ? `<p style="margin: 0 0 4px 0; color: #1e293b;"><strong>${lang === 'mr' ? 'निरीक्षणे (Observations):' : (lang === 'hi' ? 'निरीक्षण (Observations):' : 'Observations:')}</strong> ${doctorNotes.clinicalObservations}</p>` : ''}
          ${doctorNotes.recommendations ? `<p style="margin: 0; color: #1e293b;"><strong>${lang === 'mr' ? 'शिफारशी (Recommendations):' : (lang === 'hi' ? 'सिफारिशें (Recommendations):' : 'Recommendations:')}</strong> ${doctorNotes.recommendations}</p>` : ''}
        </div>
      ` : ''}

      <!-- Clinical Disclaimer & Signature Block -->
      <div style="border-top: 2px solid #94a3b8; padding-top: 8px; font-size: 11px; color: #475569;">
        <p style="margin: 0 0 4px 0; font-weight: 700; text-transform: uppercase; font-size: 10.5px;">
          ${lang === 'mr' ? 'क्लिनिकल अस्वीकरण (CLINICAL DISCLAIMER):' : (lang === 'hi' ? 'नैदानिक अस्वीकरण (CLINICAL DISCLAIMER):' : 'CLINICAL DISCLAIMER:')}
        </p>
        <p style="margin: 0 0 14px 0; font-style: italic; line-height: 1.4;">
          ${lang === 'mr' 
            ? '"हे मूल्यमापन निकाल व्यावसायिक मानसशास्त्रीय विश्लेषणासाठी असून केवळ अधिकृत तज्ज्ञांकडूनच तपासले जावेत. हे सॉफ्टवेअर स्वतंत्रपणे कोणताही वैद्यकीय किंवा मनोरुग्ण निदान देत नाही."'
            : (lang === 'hi'
              ? '"यह मूल्यांकन परिणाम व्यावसायिक मनोवैज्ञानिक विश्लेषण के लिए हैं और केवल योग्य विशेषज्ञ द्वारा ही व्याख्यायित किए जाने चाहिए। यह सॉफ्टवेयर स्वतंत्र रूप से कोई चिकित्सीय या मनोरोग निदान प्रदान नहीं करता है।"'
              : '"Assessment results are intended to support professional assessment and should be interpreted by a qualified professional. This software does not independently provide a medical or psychiatric diagnosis."')}
        </p>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 10px; border-top: 1px solid #cbd5e1;">
          <div>
            <div style="width: 200px; border-bottom: 1.5px solid #334155; margin-bottom: 4px;"></div>
            <span style="font-weight: 700; color: #0f172a; font-size: 12px;">
              ${lang === 'mr' ? 'तज्ज्ञ / परीक्षकाची स्वाक्षरी (Examiner / Clinician Signature)' : (lang === 'hi' ? 'परीक्षक / विशेषज्ञ के हस्ताक्षर (Examiner / Clinician Signature)' : 'Examiner / Clinician Signature')}
            </span>
          </div>
          <div style="text-align: right; font-family: monospace; font-size: 11.5px; color: #334155;">
            MAPS Adult Assessment Engine
          </div>
        </div>
      </div>
    </div>
    ${createPageFooter(8, totalPages, patient.fullName, testId, lang)}
  `;
  pages.push(page8);

  // Render all 8 pages cleanly to PDF with zero clipping
  await renderPagesToPDF(pages, fileName);
}

/**
 * Generates and downloads a dedicated CANDIDATE ANSWER SHEET PDF report.
 * Features large, readable font (13.5px questions), repeat column headers on every page,
 * and clean discrete pagination (zero split rows).
 */
export async function downloadAnswerSheetPDF(patient, assessment) {
  if (!patient || !assessment) {
    throw new Error("Patient and assessment records are required for Answer Sheet generation.");
  }

  const evaluation = evaluateAssessment(patient, assessment.answers || {}, assessment.normGroup);
  const answers = assessment.answers || {};
  const unscoredIds = MAPS_CONFIG.unscoredQuestionIds || [22, 44, 66, 88, 110, 132, 147];

  const testId = assessment.patientCode || assessment.id;
  const dateFormatted = formatDate(assessment.completedAt || assessment.createdAt);
  const fileName = getAnswerSheetFilename(patient.fullName, testId, assessment.completedAt || assessment.createdAt);

  const lang = assessment.language || 'en';
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === lang) || { name: 'English' };
  const langDisplay = langObj.nativeName && langObj.nativeName !== langObj.name ? `${langObj.name} (${langObj.nativeName})` : langObj.name;

  let totalRawPointsScored = 0;

  const questionsData = MAPS_CONFIG.questions.map((q) => {
    const qId = q.id;
    const translatedQ = getTranslatedQuestion(q, lang);
    const rawAns = answers[qId] !== undefined ? answers[qId] : answers[String(qId)];
    const choice = getNormalizedChoice(qId, rawAns);
    const keyConfig = MAPS_CONFIG.scoringKey[qId] || {};
    const isUnscored = unscoredIds.includes(qId);
    const dimCode = isUnscored ? 'UNSCORED' : (keyConfig.dimension || 'N/A');

    const pts = keyConfig.points || {};
    let qPoints = 0;

    if (isUnscored) {
      qPoints = 0;
    } else if (choice && pts[choice] !== undefined) {
      qPoints = pts[choice];
    } else if (rawAns && pts[rawAns] !== undefined) {
      qPoints = pts[rawAns];
    } else if (choice) {
      if (choice === 'A' && pts['YES'] !== undefined) qPoints = pts['YES'];
      else if (choice === 'B' && pts['NO'] !== undefined) qPoints = pts['NO'];
      else if (choice === 'C' && pts['UNCERTAIN'] !== undefined) qPoints = pts['UNCERTAIN'];
    }

    if (!isUnscored) {
      totalRawPointsScored += qPoints;
    }

    const scoreKeyStr = isUnscored
      ? (lang === 'mr' ? 'निदानात्मक (० गुण)' : (lang === 'hi' ? 'नैदानिक (० अंक)' : 'Diagnostic (0 pts)'))
      : `A=${pts.A !== undefined ? pts.A : (pts.YES !== undefined ? pts.YES : 0)}, B=${pts.B !== undefined ? pts.B : (pts.NO !== undefined ? pts.NO : 0)}, C=${pts.C !== undefined ? pts.C : (pts.UNCERTAIN !== undefined ? pts.UNCERTAIN : 0)}`;

    let patientAnswerDisplay = rawAns || (lang === 'mr' ? 'उत्तर दिलेले नाही' : (lang === 'hi' ? 'उत्तर नहीं दिया गया' : 'Unanswered'));
    if (rawAns && translatedQ && translatedQ.options) {
      const matchedOpt = translatedQ.options.find(opt => opt.value === rawAns || opt.value === choice);
      if (matchedOpt) {
        patientAnswerDisplay = matchedOpt.label;
      }
    }

    return {
      qId,
      text: translatedQ.text,
      patientAnswer: patientAnswerDisplay,
      dimCode,
      isUnscored,
      qPoints,
      scoreKeyStr
    };
  });

  // Table header generator
  const renderTableHeader = () => `
    <tr style="background-color: #0f172a; color: #ffffff; text-transform: uppercase; font-size: 11px; letter-spacing: 0.3px;">
      <th style="padding: 5px; text-align: center; border: 1px solid #334155; width: 6%;">${getReportUIString('colQuestionNum', lang)}</th>
      <th style="padding: 5px 8px; text-align: left; border: 1px solid #334155; width: 44%;">${getReportUIString('colQuestionPrompt', lang)}</th>
      <th style="padding: 5px; text-align: center; border: 1px solid #334155; width: 16%;">${getReportUIString('colCandidateAnswer', lang)}</th>
      <th style="padding: 5px; text-align: center; border: 1px solid #334155; width: 10%;">${getReportUIString('colScore', lang)}</th>
      <th style="padding: 5px; text-align: center; border: 1px solid #334155; width: 10%;">${getReportUIString('colDimension', lang)}</th>
      <th style="padding: 5px; text-align: center; border: 1px solid #334155; width: 14%;">${getReportUIString('colKey', lang)}</th>
    </tr>
  `;

  // Row generator
  const renderQuestionRow = (q) => `
    <tr style="border-bottom: 1px solid #e2e8f0; ${q.isUnscored ? 'background-color: #fffbeb;' : ''}">
      <td style="padding: 5px 4px; text-align: center; font-weight: 800; font-family: monospace; border-right: 1px solid #e2e8f0; font-size: 12px; color: #0f172a;">Q${q.qId}</td>
      <td style="padding: 5px 8px; font-size: 12px; color: #0f172a; line-height: 1.4; border-right: 1px solid #e2e8f0; font-weight: 500;">${q.text}</td>
      <td style="padding: 5px 4px; text-align: center; font-weight: 800; border-right: 1px solid #e2e8f0; color: #0f172a; font-size: 12px;">
        <span style="display: inline-block; padding: 1.5px 6px; background-color: #f1f5f9; border-radius: 4px; border: 1px solid #cbd5e1;">${q.patientAnswer}</span>
      </td>
      <td style="padding: 5px 4px; text-align: center; font-weight: 900; font-family: monospace; border-right: 1px solid #e2e8f0; font-size: 12.5px; color: ${q.qPoints > 0 ? '#0d9488' : '#64748b'}; background-color: ${q.qPoints > 0 ? '#f0fdf4' : 'transparent'};">
        ${q.isUnscored ? (lang === 'mr' ? '० गुण' : (lang === 'hi' ? '० अंक' : '0 pts')) : `+${q.qPoints} ${lang === 'mr' ? 'गुण' : (lang === 'hi' ? 'अंक' : (q.qPoints === 1 ? 'pt' : 'pts'))}`}
      </td>
      <td style="padding: 5px 4px; text-align: center; font-weight: 800; border-right: 1px solid #e2e8f0; font-family: monospace; font-size: 11.5px;">
        ${q.isUnscored ? `<span style="color: #b45309;">${lang === 'mr' ? 'निदानात्मक' : (lang === 'hi' ? 'नैदानिक' : 'UNSCORED')}</span>` : q.dimCode}
      </td>
      <td style="padding: 5px 4px; text-align: center; font-size: 10px; font-family: monospace; color: #475569;">
        ${q.scoreKeyStr}
      </td>
    </tr>
  `;

  // We chunk 147 questions across 7 clean pages:
  // Page 1: Demographics box + 18 questions (Q1 to Q18)
  // Pages 2-6: 22 questions each (Q19-40, Q41-62, Q63-84, Q85-106, Q107-128)
  // Page 7: 19 questions (Q129-147) + Examiner signature footer
  const totalPages = 7;
  const pages = [];

  // ==========================================
  // ANSWER SHEET PAGE 1 (Demographics + Q1-Q18)
  // ==========================================
  const page1 = createPageContainer();
  const qPage1 = questionsData.slice(0, 18);
  page1.innerHTML = `
    <div>
      <!-- Top Title Header -->
      <div style="border-bottom: 3px solid #0f172a; padding-bottom: 10px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h1 style="font-size: 22px; font-weight: 900; margin: 0; text-transform: uppercase; color: #0f172a; letter-spacing: -0.5px;">
            ${getReportUIString('reportTitle', lang)}
          </h1>
          <p style="font-size: 12px; font-weight: 800; color: #0d9488; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 0.4px;">
            ${getReportUIString('answerSheetTitle', lang)}
          </p>
        </div>
        <div style="text-align: right; font-size: 11px; font-family: monospace; color: #475569; line-height: 1.4;">
          <div><strong>${getReportUIString('testId', lang)}</strong> ${testId}</div>
          <div><strong>${getReportUIString('date', lang)}</strong> ${dateFormatted}</div>
          <div><strong>${getReportUIString('version', lang)}</strong> ${evaluation.testVersion || 'MAPS-A-1.0'}</div>
        </div>
      </div>

      <!-- Candidate Demographics Box -->
      <div style="background-color: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px; font-size: 12.5px;">
        <div style="font-size: 12px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin: 0 0 6px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; letter-spacing: 0.4px;">
          ${getReportUIString('candidateDetailsAnswerSheet', lang)}
        </div>
        <table style="width: 100%; font-size: 12.5px; border-collapse: collapse; line-height: 1.35;">
          <tr>
            <td style="padding: 2.5px 0; color: #64748b; width: 22%;">${getReportUIString('candidateName', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; color: #0f172a; width: 28%; font-size: 13.5px;">${patient.fullName || 'N/A'}</td>
            <td style="padding: 2.5px 0; color: #64748b; width: 24%;">${getReportUIString('candidateId', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; font-family: monospace; color: #0f172a; width: 26%;">${patient.patientCode || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('ageSex', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 700; color: #0f172a;">${patient.age || 29} ${getReportUIString('years', lang)} / ${lang === 'mr' || lang === 'hi' ? (patient.sex === 'Female' ? 'महिला (Female)' : (patient.sex === 'Male' ? 'पुरुष (Male)' : patient.sex)) : (patient.sex || 'Female')}</td>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('totalRawPoints', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 900; color: #0d9488; font-family: monospace; font-size: 13.5px;">${totalRawPointsScored} ${lang === 'mr' ? 'गुण (Points)' : (lang === 'hi' ? 'अंक (Points)' : 'Points')}</td>
          </tr>
          <tr>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('totalQuestions', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 700; font-family: monospace;">${lang === 'mr' ? '१४७ प्रश्न (१४० गुण असलेले)' : (lang === 'hi' ? '१४७ प्रश्न (१४० स्कोर किए गए)' : '147 Questions (140 Scored)')}</td>
            <td style="padding: 2.5px 0; color: #64748b;">${getReportUIString('testLanguage', lang)}</td>
            <td style="padding: 2.5px 0; font-weight: 800; color: #0d9488;">${langDisplay}</td>
          </tr>
        </table>
      </div>

      <!-- Table Section -->
      <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1.5px solid #94a3b8;">
        <thead>${renderTableHeader()}</thead>
        <tbody>${qPage1.map(renderQuestionRow).join('')}</tbody>
      </table>
    </div>
    ${createPageFooter(1, totalPages, patient.fullName, testId, lang)}
  `;
  pages.push(page1);

  // ==========================================
  // ANSWER SHEET PAGES 2 - 6 (22 Questions Each)
  // ==========================================
  for (let pIdx = 0; pIdx < 5; pIdx++) {
    const pageNum = 2 + pIdx;
    const startIndex = 18 + (pIdx * 22);
    const endIndex = startIndex + 22;
    const qBatch = questionsData.slice(startIndex, endIndex);

    const pageEl = createPageContainer();
    const subTitle = lang === 'mr'
      ? `उमेदवाराची उत्तरपत्रिका (प्रश्न Q${startIndex + 1} ते Q${endIndex})`
      : (lang === 'hi'
        ? `उम्मीदवार उत्तर पुस्तिका (प्रश्न Q${startIndex + 1} से Q${endIndex})`
        : `Candidate Answer Sheet (Questions Q${startIndex + 1} to Q${endIndex})`);

    pageEl.innerHTML = `
      <div>
        ${createRunningHeader(subTitle, testId, dateFormatted, lang)}

        <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1.5px solid #94a3b8;">
          <thead>${renderTableHeader()}</thead>
          <tbody>${qBatch.map(renderQuestionRow).join('')}</tbody>
        </table>
      </div>
      ${createPageFooter(pageNum, totalPages, patient.fullName, testId, lang)}
    `;
    pages.push(pageEl);
  }

  // ==========================================
  // ANSWER SHEET PAGE 7 (Q129 - Q147 + Audit Signature)
  // ==========================================
  const page7 = createPageContainer();
  const qPage7 = questionsData.slice(128, 147); // Q129 to Q147 (19 questions)
  const subTitle7 = lang === 'mr'
    ? 'उमेदवाराची उत्तरपत्रिका (प्रश्न Q129 ते Q147 आणि स्वाक्षरी)'
    : (lang === 'hi'
      ? 'उम्मीदवार उत्तर पुस्तिका (प्रश्न Q129 से Q147 एवं हस्ताक्षर)'
      : 'Candidate Answer Sheet (Questions Q129 to Q147 & Examiner Signoff)');

  page7.innerHTML = `
    <div>
      ${createRunningHeader(subTitle7, testId, dateFormatted, lang)}

      <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1.5px solid #94a3b8; margin-bottom: 12px;">
        <thead>${renderTableHeader()}</thead>
        <tbody>${qPage7.map(renderQuestionRow).join('')}</tbody>
      </table>

      <!-- Examiner Signature & Disclaimer Footer -->
      <div style="border-top: 2px solid #94a3b8; padding-top: 8px; font-size: 11px; color: #475569;">
        <p style="margin: 0 0 3px 0; font-weight: 700; text-transform: uppercase; font-size: 10.5px;">
          ${lang === 'mr' ? 'अस्वीकरण आणि चाचणी नोंद (DISCLAIMER & RECORD AUDIT):' : (lang === 'hi' ? 'अस्वीकरण एवं परीक्षण रिकॉर्ड (DISCLAIMER & RECORD AUDIT):' : 'DISCLAIMER & RECORD AUDIT:')}
        </p>
        <p style="margin: 0 0 12px 0; font-style: italic; line-height: 1.4;">
          ${lang === 'mr' 
            ? '"ही अधिकृत उत्तरपत्रिका एमएपीएस मूल्यमापन प्रणालीनुसार उमेदवाराने निवडलेली उत्तरे आणि वस्तुनिष्ठ गुण नियमांची अधिकृत नोंद दर्शवते."'
            : (lang === 'hi'
              ? '"यह आधिकारिक उत्तर पुस्तिका एमएपीएस मूल्यांकन प्रणाली द्वारा गणना किए गए उम्मीदवार के सटीक विकल्पों और वस्तुनिष्ठ अंकन नियमों का आधिकारिक रिकॉर्ड प्रस्तुत करती है।"'
              : '"This official answer sheet records exact candidate question choices and objective point scoring rules computed by the MAPS assessment engine."')}
        </p>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 12px; padding-top: 8px; border-top: 1px solid #cbd5e1;">
          <div>
            <div style="width: 200px; border-bottom: 1.5px solid #334155; margin-bottom: 4px;"></div>
            <span style="font-weight: 700; color: #0f172a; font-size: 12px;">
              ${lang === 'mr' ? 'तज्ज्ञ / परीक्षकाची स्वाक्षरी' : (lang === 'hi' ? 'परीक्षक / विशेषज्ञ के हस्ताक्षर' : 'Examiner Signature')}
            </span>
          </div>
          <div style="text-align: right; font-family: monospace; font-size: 11.5px; color: #334155;">
            ${lang === 'mr' ? 'उमेदवाराची उत्तरपत्रिका' : (lang === 'hi' ? 'उम्मीदवार उत्तर पुस्तिका' : 'Candidate Answer Sheet')} &bull; ${patient.fullName}
          </div>
        </div>
      </div>
    </div>
    ${createPageFooter(7, totalPages, patient.fullName, testId, lang)}
  `;
  pages.push(page7);

  // Render all 7 pages cleanly to PDF
  await renderPagesToPDF(pages, fileName);
}
