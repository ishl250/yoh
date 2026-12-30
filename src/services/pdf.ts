import { jsPDF } from 'jspdf';
import type { CVDocument, CoverLetter } from '../types';

const TEMPLATE_STYLES: Record<
  CVDocument['template'],
  { primary: [number, number, number]; accent: [number, number, number]; headerBg: boolean }
> = {
  modern: { primary: [10, 43, 76], accent: [27, 122, 61], headerBg: true },
  minimalist: { primary: [31, 41, 55], accent: [100, 116, 139], headerBg: false },
  academic: { primary: [15, 23, 42], accent: [10, 43, 76], headerBg: false },
  technical: { primary: [10, 43, 76], accent: [27, 122, 61], headerBg: true },
};

export function exportCvToPdf(cv: CVDocument) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const style = TEMPLATE_STYLES[cv.template] || TEMPLATE_STYLES.modern;
  const pageWidth = 210;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > 280) {
      doc.addPage();
      y = 18;
    }
  };

  // Header
  if (style.headerBg) {
    doc.setFillColor(...style.primary);
    doc.rect(0, 0, pageWidth, 38, 'F');
    doc.setFillColor(...style.accent);
    doc.rect(0, 38, pageWidth, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(cv.personalInfo.fullName || 'Your Name', margin, 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(cv.personalInfo.professionalTitle || '', margin, 23);
    doc.setFontSize(8.5);
    const contactLine = [
      cv.personalInfo.email,
      cv.personalInfo.phone,
      cv.personalInfo.location,
    ]
      .filter(Boolean)
      .join('  |  ');
    doc.text(contactLine, margin, 30);
    const linksLine = [
      cv.personalInfo.linkedIn,
      cv.personalInfo.github,
      cv.personalInfo.portfolio,
    ]
      .filter(Boolean)
      .join('  |  ');
    if (linksLine) doc.text(linksLine, margin, 34.5);
    y = 48;
  } else {
    doc.setTextColor(...style.primary);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(cv.personalInfo.fullName || 'Your Name', margin, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(cv.personalInfo.professionalTitle || '', margin, y);
    y += 5;
    doc.setFontSize(8.5);
    const contactLine = [
      cv.personalInfo.email,
      cv.personalInfo.phone,
      cv.personalInfo.location,
      cv.personalInfo.linkedIn,
    ]
      .filter(Boolean)
      .join('  ·  ');
    doc.text(contactLine, margin, y);
    y += 4;
    doc.setDrawColor(...style.accent);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...style.primary);
    doc.text(title.toUpperCase(), margin, y);
    y += 1.8;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  if (cv.summary.trim()) {
    drawSectionHeading('Professional Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(31, 41, 55);
    const lines = doc.splitTextToSize(cv.summary, contentWidth);
    ensureSpace(lines.length * 4.5 + 4);
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 5;
  }

  if (cv.experience.length > 0) {
    drawSectionHeading('Work Experience');
    for (const exp of cv.experience) {
      ensureSpace(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(31, 41, 55);
      doc.text(`${exp.position || 'Role'} — ${exp.organization || 'Organization'}`, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      const dates = `${exp.startDate || ''} – ${exp.endDate || 'Present'}`;
      doc.text(dates, pageWidth - margin, y, { align: 'right' });
      y += 4.5;
      doc.setTextColor(55, 65, 81);
      doc.setFontSize(9);
      if (exp.responsibilities) {
        const lines = doc.splitTextToSize(exp.responsibilities, contentWidth);
        doc.text(lines, margin, y);
        y += lines.length * 4.2;
      }
      if (exp.achievements) {
        const lines = doc.splitTextToSize(`Achievement: ${exp.achievements}`, contentWidth);
        doc.text(lines, margin, y);
        y += lines.length * 4.2;
      }
      y += 3.5;
    }
  }

  if (cv.education.length > 0) {
    drawSectionHeading('Education');
    for (const edu of cv.education) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(31, 41, 55);
      doc.text(`${edu.qualification || 'Qualification'} in ${edu.fieldOfStudy || ''}`, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${edu.startYear} – ${edu.endYear}`, pageWidth - margin, y, { align: 'right' });
      y += 4.5;
      doc.setFontSize(9);
      doc.setTextColor(55, 65, 81);
      doc.text(edu.institution || '', margin, y);
      y += 4.2;
      if (edu.description) {
        const lines = doc.splitTextToSize(edu.description, contentWidth);
        doc.text(lines, margin, y);
        y += lines.length * 4;
      }
      y += 3;
    }
  }

  if (cv.skills.length > 0) {
    drawSectionHeading('Skills');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(31, 41, 55);
    const skillText = cv.skills.map((s) => `${s.name} (${s.level})`).join('  ·  ');
    const lines = doc.splitTextToSize(skillText, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 4;
  }

  if (cv.projects.length > 0) {
    drawSectionHeading('Projects');
    for (const pr of cv.projects) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(31, 41, 55);
      doc.text(`${pr.title}${pr.role ? ` (${pr.role})` : ''}`, margin, y);
      y += 4.2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(55, 65, 81);
      const lines = doc.splitTextToSize(pr.description, contentWidth);
      doc.text(lines, margin, y);
      y += lines.length * 4 + 3;
    }
  }

  if (cv.certifications.length > 0) {
    drawSectionHeading('Certifications');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(31, 41, 55);
    for (const c of cv.certifications) {
      ensureSpace(8);
      doc.text(`• ${c.name} — ${c.issuer} (${c.year})`, margin, y);
      y += 4.5;
    }
    y += 2;
  }

  if (cv.languages.length > 0) {
    drawSectionHeading('Languages');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(31, 41, 55);
    doc.text(cv.languages.map((l) => `${l.name}: ${l.proficiency}`).join('  ·  '), margin, y);
    y += 6;
  }

  if (cv.references.length > 0) {
    drawSectionHeading('References');
    for (const ref of cv.references) {
      ensureSpace(10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      doc.text(`${ref.name} — ${ref.title}, ${ref.organization} (${ref.contact})`, margin, y);
      y += 4.8;
    }
  }

  const safeName = (cv.title || 'dyeoths-cv').replace(/[^a-zA-Z0-9_-]+/g, '_');
  doc.save(`${safeName}.pdf`);
}

export function exportCoverLetterToPdf(letter: CoverLetter, senderName?: string, senderContact?: string) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 20;
  const contentWidth = 170;
  let y = 24;

  doc.setFillColor(10, 43, 76);
  doc.rect(0, 0, 210, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(10, 43, 76);
  doc.text(senderName || 'Applicant', margin, y);
  y += 6;

  if (senderContact) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(senderContact, margin, y);
    y += 10;
  } else {
    y += 6;
  }

  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), margin, y);
  y += 8;

  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'bold');
  doc.text(letter.recipientName || 'Hiring Committee', margin, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  if (letter.recipientTitle) {
    doc.text(letter.recipientTitle, margin, y);
    y += 4.5;
  }
  doc.text(letter.organizationName, margin, y);
  y += 4.5;
  if (letter.organizationAddress) {
    doc.text(letter.organizationAddress, margin, y);
    y += 4.5;
  }

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.text(`Subject: Application for ${letter.jobTitle}`, margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const lines = doc.splitTextToSize(letter.content, contentWidth);
  for (const line of lines) {
    if (y > 276) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, margin, y);
    y += 5.2;
  }

  const safeName = (letter.title || 'cover-letter').replace(/[^a-zA-Z0-9_-]+/g, '_');
  doc.save(`${safeName}.pdf`);
}

export function exportAnalyticsReportToPdf(reportTitle: string, scopeLabel: string, totals: Record<string, number>, sectors: Array<{ name: string; members: number; baselineMembers: number; opportunities: number; applications: number }>) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 16;
  let y = 20;

  doc.setFillColor(10, 43, 76);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Youth Opportunities Hub — DYEOTHS', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${reportTitle}  |  ${scopeLabel}`, margin, 21);

  y = 40;
  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Summary Metrics', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const [k, v] of Object.entries(totals)) {
    const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
    doc.text(`${label}: ${v}`, margin, y);
    y += 5.2;
  }

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Sector Breakdown', margin, y);
  y += 7;
  doc.setFontSize(9);
  doc.text('Sector', margin, y);
  doc.text('Active Records', 75, y);
  doc.text('Baseline Youth', 110, y);
  doc.text('Opportunities', 145, y);
  doc.text('Applications', 175, y);
  y += 3;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, 194, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  for (const s of sectors) {
    doc.text(s.name, margin, y);
    doc.text(String(s.members), 75, y);
    doc.text(String(s.baselineMembers), 110, y);
    doc.text(String(s.opportunities), 145, y);
    doc.text(String(s.applications), 175, y);
    y += 5.5;
  }

  doc.save(`dyeoths-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
