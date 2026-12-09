import * as XLSXNamespace from 'xlsx';
import { ClassRosterStudent, UserProfile } from '../types';

const XLSX: typeof XLSXNamespace = (XLSXNamespace as any).default || XLSXNamespace;

export interface ParsedStudentRow {
  id: string;
  full_name: string;
  personal_email: string;
  phone: string;
  usn: string;
  generated_email: string;
  generated_password: string;
}

export interface RosterParseResult {
  students: ParsedStudentRow[];
  rawTextPreview: string;
  fileKind: 'excel' | 'csv' | 'word' | 'text';
  notice?: string;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const USN_RE = /\b[0-9][A-Za-z]{2}[0-9]{2}[A-Za-z]{2,4}[0-9]{2,4}\b/;
const PHONE_RE = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{5,10}/;

function cleanPhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return raw.trim();
}

function isHeaderRow(cells: string[]): boolean {
  const joined = cells.join(' ').toLowerCase();
  const hasHeaderWord =
    /\b(name|student name|full name|candidate)\b/.test(joined) &&
    /\b(email|e-mail|mail|phone|mobile|contact|usn|roll|sl\.?\s*no|sr\.?\s*no)\b/.test(joined);
  return hasHeaderWord && !EMAIL_RE.test(joined);
}

/**
 * Parses messy raw text or spreadsheet rows into structured student records
 * containing Name, Email ID, Contact Number, and optional USN.
 */
export function parseRawStudentRows(rows: string[][]): Array<{
  full_name: string;
  personal_email: string;
  phone: string;
  usn: string;
}> {
  const results: Array<{
    full_name: string;
    personal_email: string;
    phone: string;
    usn: string;
  }> = [];

  for (const rawCells of rows) {
    const cells = rawCells.map((c) => String(c ?? '').trim()).filter(Boolean);
    if (cells.length === 0) continue;
    if (isHeaderRow(cells)) continue;

    const line = cells.join(' | ');
    if (line.length < 2) continue;

    const emailMatch = line.match(EMAIL_RE);
    const personal_email = emailMatch ? emailMatch[0].toLowerCase() : '';

    // Remove email before checking USN / Phone so digits inside email don't interfere
    const withoutEmail = personal_email ? line.replace(emailMatch![0], ' ') : line;

    const usnMatch = withoutEmail.match(USN_RE);
    const usn = usnMatch ? usnMatch[0].toUpperCase() : '';
    const withoutUsn = usn ? withoutEmail.replace(usnMatch![0], ' ') : withoutEmail;

    // Look for a 10+ digit contact number first across cells
    let phone = '';
    for (const c of cells) {
      if (EMAIL_RE.test(c) || USN_RE.test(c)) continue;
      const digitsOnly = c.replace(/\D/g, '');
      if (digitsOnly.length >= 10 && digitsOnly.length <= 13) {
        phone = cleanPhoneNumber(c);
        break;
      }
    }
    if (!phone) {
      const phoneMatch = withoutUsn.match(/(?:\+?\d[\d\s-]{8,13}\d)/);
      if (phoneMatch) {
        const digitsOnly = phoneMatch[0].replace(/\D/g, '');
        if (digitsOnly.length >= 8 && digitsOnly.length <= 13) {
          phone = cleanPhoneNumber(phoneMatch[0]);
        }
      }
    }

    // Reconstruct student's name from remaining non-numeric, non-delimiter parts
    const candidateNameParts = cells
      .map((c) => {
        let cleaned = c;
        if (personal_email) {
          cleaned = cleaned.replace(EMAIL_RE, '');
        }
        if (usn) {
          cleaned = cleaned.replace(USN_RE, '');
        }
        if (phone && cleaned.replace(/\D/g, '').includes(phone)) {
          cleaned = cleaned.replace(PHONE_RE, '');
        }
        // Strip leading labels & serial numbers like "1.", "Name:"
        cleaned = cleaned
          .replace(/^(name|student\s*name|student|sl\.?\s*no|s\.?\s*no)\s*[:\-]?\s*/i, '')
          .replace(/^\d{1,3}[\.)\-:]?\s*$/, '')
          .replace(/^\d{1,3}[\.)]\s+/, '')
          .trim();
        return cleaned;
      })
      .filter((part) => {
        if (!part || part.length < 2) return false;
        if (/^[\d\s\-+()./|]+$/.test(part)) return false;
        if (/^(name|email|phone|mobile|contact|usn|section|sem|semester)$/i.test(part)) return false;
        return /[A-Za-z]/.test(part);
      });

    const full_name = candidateNameParts[0] || '';
    if (!full_name && !personal_email && !phone) continue;

    results.push({
      full_name: full_name || (personal_email ? personal_email.split('@')[0] : 'Student'),
      personal_email,
      phone,
      usn,
    });
  }

  return results;
}

export function parseRawStudentText(text: string): Array<{
  full_name: string;
  personal_email: string;
  phone: string;
  usn: string;
}> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: string[][] = lines.map((line) => {
    if (line.includes('\t')) return line.split('\t');
    if (line.includes(',')) return line.split(',');
    if (line.includes(';')) return line.split(';');
    if (line.includes('|')) return line.split('|');
    if (/\s{2,}/.test(line)) return line.split(/\s{2,}/);
    // Single-line mixed string (e.g. "1. Aarav Sharma aarav@gmail.com 9876543210")
    const emailM = line.match(EMAIL_RE)?.[0] || '';
    const withoutE = emailM ? line.replace(emailM, ' ') : line;
    const usnM = withoutE.match(USN_RE)?.[0] || '';
    const withoutU = usnM ? withoutE.replace(usnM, ' ') : withoutE;
    const phoneM = withoutU.match(/(?:\+?\d[\d\s-]{8,13}\d)/)?.[0] || '';
    const namePart = (phoneM ? withoutU.replace(phoneM, ' ') : withoutU)
      .replace(/^\d{1,3}[\.)\-]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return [usnM, namePart, emailM, phoneM].filter(Boolean);
  });

  return parseRawStudentRows(rows);
}

/**
 * Generates clean, unique institutional Login Email IDs & strong working Passwords.
 */
export function buildGeneratedStudentAccounts(params: {
  rawRows: Array<{
    full_name: string;
    personal_email: string;
    phone: string;
    usn: string;
  }>;
  deptCode: string;
  semester: string;
  section: string;
  usnPrefix?: string;
  existingProfiles: UserProfile[];
  preferUploadedEmail?: boolean;
}): ParsedStudentRow[] {
  const {
    rawRows,
    deptCode,
    semester,
    section,
    usnPrefix,
    existingProfiles,
    preferUploadedEmail = false,
  } = params;

  const takenEmails = new Set<string>(existingProfiles.map((p) => p.email.toLowerCase()));
  const cleanDept = (deptCode || 'cs').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanSem = (semester || '7').replace(/[^0-9a-z]/gi, '').toLowerCase();
  const cleanSec = (section || 'A').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const baseUsnPrefix = (usnPrefix || `4PS22${cleanDept.toUpperCase()}`).trim().toUpperCase();

  // Character pool avoids ambiguous glyphs (0/O, 1/I/l)
  const charsUpper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const charsLower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%';

  const makePassword = (idx: number): string => {
    const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
    const tag = `${cleanDept.slice(0, 2).toUpperCase() || 'PS'}${cleanSem}${cleanSec.toUpperCase()}`;
    const numBlock = `${pick(digits)}${pick(digits)}${pick(digits)}${((idx + 3) % 9) + 1}`;
    return `${pick(charsUpper)}${pick(charsLower)}${tag}@${numBlock}${pick(symbols)}`;
  };

  return rawRows.map((row, idx) => {
    const resolvedUsn =
      row.usn || `${baseUsnPrefix}${String(idx + 1).padStart(3, '0')}`;

    let loginEmail = '';
    if (preferUploadedEmail && row.personal_email && EMAIL_RE.test(row.personal_email)) {
      const candidate = row.personal_email.trim().toLowerCase();
      if (!takenEmails.has(candidate)) {
        loginEmail = candidate;
      }
    }

    if (!loginEmail) {
      const nameSlug = row.full_name
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join('.');
      const safeName = nameSlug || `student${idx + 1}`;
      const usnTail = resolvedUsn.toLowerCase().slice(-5);
      let candidate = `${safeName}.${usnTail}@pesce.ac.in`;
      let suffix = 1;
      while (takenEmails.has(candidate)) {
        candidate = `${safeName}.${usnTail}${suffix}@pesce.ac.in`;
        suffix++;
      }
      loginEmail = candidate;
    }

    takenEmails.add(loginEmail);

    return {
      id: `parsed-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      full_name: row.full_name,
      personal_email: row.personal_email,
      phone: row.phone,
      usn: resolvedUsn,
      generated_email: loginEmail,
      generated_password: makePassword(idx),
    };
  });
}

// ----------------------------------------------------
// Native Browser DOCX (ZIP XML) Extractor
// ----------------------------------------------------
async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser DecompressionStream unavailable');
  }
  const stream = new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();

  // IMPORTANT: Start consuming stream.readable BEFORE awaiting writer.write()
  // to avoid Streams backpressure deadlock on >16KB Word XML payloads.
  const readPromise = new Response(stream.readable).arrayBuffer();
  const writePromise = writer.write(new Uint8Array(compressed)).then(() => writer.close());

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Word XML decompression timed out')), 3000)
  );

  const [buf] = await Promise.race([
    Promise.all([readPromise, writePromise]),
    timeoutPromise,
  ]);
  return new Uint8Array(buf);
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  // Fast path: check SheetJS CFB/ZIP reader first (instant synchronous extraction!)
  try {
    const cfb = XLSX.CFB.read(new Uint8Array(buffer), { type: 'array' });
    const docEntry = XLSX.CFB.find(cfb, 'word/document.xml') || XLSX.CFB.find(cfb, '/word/document.xml');
    if (docEntry && docEntry.content) {
      const xmlBytes =
        docEntry.content instanceof Uint8Array
          ? docEntry.content
          : new Uint8Array(docEntry.content);
      const xmlText = new TextDecoder('utf-8', { fatal: false }).decode(xmlBytes);
      return cleanWordXmlToText(xmlText);
    }
  } catch {
    // Fall through to native ZIP reader
  }

  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  // Locate ZIP End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  for (let i = Math.max(0, bytes.length - 65558); i <= bytes.length - 22; i++) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) return '';

  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let pos = cdOffset;
  const decoder = new TextDecoder('utf-8', { fatal: false });

  for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i++) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);

    const fileName = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (fileName === 'word/document.xml') {
      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compressedData = bytes.subarray(dataStart, dataStart + compSize);

      let xmlBytes: Uint8Array;
      if (method === 0) {
        xmlBytes = compressedData;
      } else if (method === 8) {
        xmlBytes = await inflateRawBytes(compressedData);
      } else {
        return '';
      }

      const xmlText = decoder.decode(xmlBytes);
      return cleanWordXmlToText(xmlText);
    }
  }
  return '';
}

function cleanWordXmlToText(xmlText: string): string {
  return xmlText
    .replace(/<w:tab\b[^>]*\/>/g, '\t')
    .replace(/<w:br\b[^>]*\/>/g, '\n')
    .replace(/<\/w:tc>/g, '\t')
    .replace(/<\/w:tr>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/**
 * Master entry point: parses Excel (.xlsx/.xls/.ods), CSV/TSV, Word (.docx/.doc),
 * or Text (.txt) files into student rows with generated login emails & passwords.
 */
export async function parseUploadedStudentRosterFile(params: {
  file: File;
  deptCode: string;
  semester: string;
  section: string;
  usnPrefix?: string;
  existingProfiles: UserProfile[];
  preferUploadedEmail?: boolean;
}): Promise<RosterParseResult> {
  const { file, deptCode, semester, section, usnPrefix, existingProfiles, preferUploadedEmail } = params;
  const lowerName = file.name.toLowerCase();

  // 1. Excel / Spreadsheet (.xlsx, .xls, .ods)
  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.ods')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, {
      type: 'array',
      cellStyles: false,
      cellFormula: false,
      cellHTML: false,
      cellNF: false,
    });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const sheetRows = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1, defval: '' });
    const stringRows = sheetRows.map((r) => r.map((c) => String(c ?? '')));
    const rawStudents = parseRawStudentRows(stringRows);
    const students = buildGeneratedStudentAccounts({
      rawRows: rawStudents,
      deptCode,
      semester,
      section,
      usnPrefix,
      existingProfiles,
      preferUploadedEmail,
    });
    return {
      students,
      rawTextPreview: stringRows.slice(0, 15).map((r) => r.join(' | ')).join('\n'),
      fileKind: 'excel',
      notice:
        students.length > 0
          ? `Extracted ${students.length} students from Excel sheet "${firstSheetName}".`
          : 'No student rows detected in spreadsheet. Check formatting or paste rows directly.',
    };
  }

  // 2. CSV / TSV / Text
  if (lowerName.endsWith('.csv') || lowerName.endsWith('.tsv') || lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
    const text = await file.text();
    const rawStudents = parseRawStudentText(text);
    const students = buildGeneratedStudentAccounts({
      rawRows: rawStudents,
      deptCode,
      semester,
      section,
      usnPrefix,
      existingProfiles,
      preferUploadedEmail,
    });
    return {
      students,
      rawTextPreview: text.slice(0, 2000),
      fileKind: lowerName.endsWith('.csv') || lowerName.endsWith('.tsv') ? 'csv' : 'text',
      notice:
        students.length > 0
          ? `Extracted ${students.length} students from "${file.name}".`
          : 'Could not detect student rows automatically. You can edit/paste rows below.',
    };
  }

  // 3. Word Document (.docx, .doc)
  if (lowerName.endsWith('.docx') || lowerName.endsWith('.doc')) {
    const buffer = await file.arrayBuffer();
    let extractedText = '';
    if (lowerName.endsWith('.docx')) {
      try {
        extractedText = await extractDocxText(buffer);
      } catch {
        extractedText = '';
      }
    }
    if (!extractedText) {
      const latin = new TextDecoder('latin1').decode(new Uint8Array(buffer));
      const asciiRuns = latin.match(/[A-Za-z0-9@._+\-\s,;|]{6,}/g) || [];
      extractedText = asciiRuns
        .filter((l) => EMAIL_RE.test(l) || /\d{10}/.test(l) || /[A-Za-z]{3,}\s+[A-Za-z]{2,}/.test(l))
        .slice(0, 500)
        .join('\n');
    }

    const rawStudents = parseRawStudentText(extractedText);
    const students = buildGeneratedStudentAccounts({
      rawRows: rawStudents,
      deptCode,
      semester,
      section,
      usnPrefix,
      existingProfiles,
      preferUploadedEmail,
    });

    return {
      students,
      rawTextPreview: extractedText.slice(0, 2000),
      fileKind: 'word',
      notice:
        students.length > 0
          ? `Extracted ${students.length} students from Word document "${file.name}".`
          : 'Word document loaded — paste or refine rows in the quick editor below if table formatting was non-standard.',
    };
  }

  // Generic text fallback
  const fallbackText = await file.text();
  const rawStudents = parseRawStudentText(fallbackText);
  const students = buildGeneratedStudentAccounts({
    rawRows: rawStudents,
    deptCode,
    semester,
    section,
    usnPrefix,
    existingProfiles,
    preferUploadedEmail,
  });
  return {
    students,
    rawTextPreview: fallbackText.slice(0, 2000),
    fileKind: 'text',
  };
}

export function exportCredentialsCsv(params: {
  students: Array<{
    full_name: string;
    usn?: string;
    semester?: string;
    section?: string;
    email: string;
    temporary_password?: string;
    phone?: string;
    personal_email?: string;
  }>;
  filename: string;
}): void {
  const header = [
    'USN',
    'Student Name',
    'Semester',
    'Section',
    'Login Email ID',
    'Temporary Password (One-Time)',
    'Contact Number',
    'Personal Email',
  ];
  const escape = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
  const lines = [
    header.map(escape).join(','),
    ...params.students.map((s) =>
      [
        s.usn || '',
        s.full_name,
        s.semester || '',
        s.section || '',
        s.email,
        s.temporary_password || '(Managed by Supabase Auth)',
        s.phone || '',
        s.personal_email || '',
      ]
        .map(escape)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = params.filename;
  a.click();
  URL.revokeObjectURL(url);
}

// =========================================================================
// TEACHING STAFF & HOD CREDENTIAL GENERATOR (ADMIN PORTAL)
// =========================================================================

export interface ParsedStaffRow {
  id: string;
  full_name: string;
  personal_email: string;
  phone: string;
  designation: string;
  generated_email: string;
  generated_password: string;
}

const DESIGNATION_HINTS =
  /\b(professor|assoc\.?\s*prof|asst\.?\s*prof|assistant\s+professor|associate\s+professor|lecturer|hod|dean|faculty)\b/i;

export function buildGeneratedStaffAccounts(params: {
  rawRows: Array<{
    full_name: string;
    personal_email: string;
    phone: string;
    designation?: string;
  }>;
  deptCode: string;
  existingProfiles: UserProfile[];
  preferUploadedEmail?: boolean;
}): ParsedStaffRow[] {
  const { rawRows, deptCode, existingProfiles, preferUploadedEmail = false } = params;
  const takenEmails = new Set<string>(existingProfiles.map((p) => p.email.toLowerCase()));
  const cleanDept = (deptCode || 'dept').toLowerCase().replace(/[^a-z0-9]/g, '');

  const charsUpper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const charsLower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%';

  const makeStaffPassword = (idx: number): string => {
    const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
    const tag = `${cleanDept.slice(0, 3).toUpperCase() || 'FAC'}`;
    const numBlock = `${pick(digits)}${pick(digits)}${pick(digits)}${((idx + 5) % 9) + 1}`;
    return `${pick(charsUpper)}${pick(charsLower)}${tag}@${numBlock}${pick(symbols)}`;
  };

  return rawRows.map((row, idx) => {
    let loginEmail = '';
    if (preferUploadedEmail && row.personal_email && EMAIL_RE.test(row.personal_email)) {
      const candidate = row.personal_email.trim().toLowerCase();
      if (!takenEmails.has(candidate)) {
        loginEmail = candidate;
      }
    }

    if (!loginEmail) {
      const cleanName = row.full_name
        .replace(/^(dr\.?|prof\.?|mr\.?|ms\.?|mrs\.?)\s+/i, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join('.');
      const base = cleanName || `faculty${idx + 1}`;
      let candidate = `${base}.${cleanDept}@pesce.ac.in`;
      let suffix = 2;
      while (takenEmails.has(candidate)) {
        candidate = `${base}.${cleanDept}${suffix}@pesce.ac.in`;
        suffix++;
      }
      loginEmail = candidate;
    }

    takenEmails.add(loginEmail);

    return {
      id: `staff-parsed-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      full_name: row.full_name,
      personal_email: row.personal_email,
      phone: row.phone,
      designation: row.designation || 'Assistant Professor',
      generated_email: loginEmail,
      generated_password: makeStaffPassword(idx),
    };
  });
}

export async function parseUploadedStaffFile(params: {
  file: File;
  deptCode: string;
  existingProfiles: UserProfile[];
  preferUploadedEmail?: boolean;
}): Promise<{ staff: ParsedStaffRow[]; rawTextPreview: string; notice?: string }> {
  const { file, deptCode, existingProfiles, preferUploadedEmail } = params;
  const lowerName = file.name.toLowerCase();

  let rawTextPreview = '';
  let extractedRows: Array<{
    full_name: string;
    personal_email: string;
    phone: string;
    designation?: string;
  }> = [];

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.ods')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, {
      type: 'array',
      cellStyles: false,
      cellFormula: false,
      cellHTML: false,
      cellNF: false,
    });
    const firstSheetName = workbook.SheetNames[0];
    const sheetRows = XLSX.utils.sheet_to_json<string[]>(workbook.Sheets[firstSheetName], {
      header: 1,
      defval: '',
    });
    const stringRows = sheetRows.map((r) => r.map((c) => String(c ?? '')));
    rawTextPreview = stringRows.slice(0, 15).map((r) => r.join(' | ')).join('\n');
    const baseParsed = parseRawStudentRows(stringRows);
    extractedRows = baseParsed.map((r, i) => {
      const line = (stringRows[i] || []).join(' ');
      const desigMatch = line.match(DESIGNATION_HINTS);
      return {
        full_name: r.full_name,
        personal_email: r.personal_email,
        phone: r.phone,
        designation: desigMatch ? desigMatch[0] : 'Assistant Professor',
      };
    });
  } else {
    let text = '';
    if (lowerName.endsWith('.docx')) {
      try {
        text = await extractDocxText(await file.arrayBuffer());
      } catch {
        text = '';
      }
    }
    if (!text) {
      text = await file.text();
    }
    rawTextPreview = text.slice(0, 2000);
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const baseParsed = parseRawStudentText(text);
    extractedRows = baseParsed.map((r, i) => {
      const desigMatch = (lines[i] || '').match(DESIGNATION_HINTS);
      return {
        full_name: r.full_name,
        personal_email: r.personal_email,
        phone: r.phone,
        designation: desigMatch ? desigMatch[0] : 'Assistant Professor',
      };
    });
  }

  const staff = buildGeneratedStaffAccounts({
    rawRows: extractedRows,
    deptCode,
    existingProfiles,
    preferUploadedEmail,
  });

  return {
    staff,
    rawTextPreview,
    notice:
      staff.length > 0
        ? `Parsed ${staff.length} teaching staff members and generated institutional Email IDs & Passwords.`
        : 'No staff rows detected automatically. Paste Name, Email, Phone, Designation below.',
  };
}

export function exportStaffCredentialsCsv(params: {
  staff: Array<{
    department: string;
    full_name: string;
    role: string;
    designation?: string;
    email: string;
    temporary_password?: string;
    phone?: string;
    personal_email?: string;
    credentials_released?: boolean;
  }>;
  filename: string;
}): void {
  const header = [
    'Department',
    'Staff Name',
    'Role',
    'Designation',
    'Login Email ID',
    'Temporary Password (One-Time)',
    'Contact Number',
    'Personal Email',
    'Credential Status',
  ];
  const escape = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
  const lines = [
    header.map(escape).join(','),
    ...params.staff.map((s) =>
      [
        s.department,
        s.full_name,
        s.role === 'hod' ? 'HOD' : 'Teaching Faculty',
        s.designation || '',
        s.email,
        s.temporary_password || '(Managed by Supabase Auth)',
        s.phone || '',
        s.personal_email || '',
        s.credentials_released === false ? 'Pending HOD Finalization' : 'Active',
      ]
        .map(escape)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = params.filename;
  a.click();
  URL.revokeObjectURL(url);
}
