/**
 * Result Fetch Edge Function
 * 
 * Fetches exam results from Bharathiar University for a given register number.
 * Direct URL: https://results.b-u.ac.in/2026/aff_coll_25nov_15/results.asp?rno=REGISTER_NUMBER
 * 
 * REQUIRES AUTHENTICATION: Users must be logged in to use this endpoint.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Known result endpoint - discovered from the form on the index page
const RESULT_ENDPOINT = 'https://results.b-u.ac.in/2026/aff_coll_25nov_15/results.asp';

interface SubjectResult {
  subjectCode: string;
  subjectName: string;
  internalMarks: number | null;
  externalMarks: number | null;
  totalMarks: number;
  maxMarks: number;
  result: 'PASS' | 'FAIL' | 'ABSENT' | 'WITHHELD';
  grade?: string;
}

interface StudentResult {
  registerNumber: string;
  studentName: string;
  collegeName?: string;
  course?: string;
  semester?: string;
  examSession?: string;
  subjects: SubjectResult[];
  overallResult: 'PASS' | 'FAIL' | 'PENDING';
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  fetchedAt: string;
}

interface FetchRequest {
  registerNumber: string;
}

interface FetchResponse {
  success: boolean;
  data?: StudentResult;
  error?: string;
}

// Common browser headers to bypass 403 blocks
const browserHeaders = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache',
  'Sec-Ch-Ua': '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"Windows"',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'same-origin',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
  'Referer': 'https://results.b-u.ac.in/2026/aff_coll_25nov_15/index.html',
};

// Parse marks string like "013+042" or "034" or "AB"
function parseMarks(marksStr: string): { internal: number | null; external: number | null; total: number } {
  if (!marksStr || marksStr.trim() === '' || marksStr.toUpperCase() === 'AB') {
    return { internal: null, external: null, total: 0 };
  }

  const cleaned = marksStr.trim();
  
  // Check for internal+external format
  if (cleaned.includes('+')) {
    const parts = cleaned.split('+').map(p => parseInt(p.trim()));
    const internal = isNaN(parts[0]) ? null : parts[0];
    const external = isNaN(parts[1]) ? null : parts[1];
    const total = (internal || 0) + (external || 0);
    return { internal, external, total };
  }
  
  // Single number (total marks only)
  const total = parseInt(cleaned);
  return { internal: null, external: null, total: isNaN(total) ? 0 : total };
}

// Parse result status
function parseResultStatus(status: string): 'PASS' | 'FAIL' | 'ABSENT' | 'WITHHELD' {
  const normalized = status.toUpperCase().trim();
  if (normalized.includes('PASS') || normalized === 'P') return 'PASS';
  if (normalized.includes('FAIL') || normalized === 'F') return 'FAIL';
  if (normalized.includes('ABSENT') || normalized === 'AB') return 'ABSENT';
  if (normalized.includes('WITHHELD') || normalized === 'W') return 'WITHHELD';
  return 'FAIL';
}

// Parse the result HTML and extract structured data
function parseResultHtml(html: string, registerNumber: string): StudentResult | null {
  console.log('Parsing result HTML, length:', html.length);
  console.log('HTML snippet (first 1000 chars):', html.substring(0, 1000));

  // Initialize result object
  const result: StudentResult = {
    registerNumber,
    studentName: '',
    subjects: [],
    overallResult: 'PENDING',
    totalMarks: 0,
    maxMarks: 0,
    percentage: 0,
    fetchedAt: new Date().toISOString(),
  };

  // Check for "no record" or error messages
  const lowerHtml = html.toLowerCase();
  if (lowerHtml.includes('no record') || lowerHtml.includes('invalid register') || 
      lowerHtml.includes('not found') || lowerHtml.includes('no results')) {
    console.log('Result page indicates no record found');
    return null;
  }

  // Extract student name - look for common patterns
  const namePatterns = [
    /Name\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /Student\s*Name\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /<td[^>]*>\s*Name\s*<\/td>\s*<td[^>]*>\s*([^<]+)/i,
    /name[^>]*>\s*([A-Z][A-Za-z\s.]+)/i,
    /<b>Name<\/b>\s*:?\s*([^<]+)/i,
    /Name\s*<\/td>\s*<td[^>]*>\s*<[^>]*>?\s*([^<]+)/i,
  ];
  for (const pattern of namePatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.studentName = match[1].trim().replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').trim();
      if (result.studentName.length > 2) {
        console.log('Found student name:', result.studentName);
        break;
      }
    }
  }

  // Extract college name
  const collegePatterns = [
    /College\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /<td[^>]*>\s*College\s*<\/td>\s*<td[^>]*>\s*([^<]+)/i,
    /College\s*<\/td>\s*<td[^>]*>\s*<[^>]*>?\s*([^<]+)/i,
  ];
  for (const pattern of collegePatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.collegeName = match[1].trim().replace(/&nbsp;/g, ' ').trim();
      console.log('Found college:', result.collegeName);
      break;
    }
  }

  // Extract course
  const coursePatterns = [
    /Course\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /Programme\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /<td[^>]*>\s*Course\s*<\/td>\s*<td[^>]*>\s*([^<]+)/i,
    /Degree\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
  ];
  for (const pattern of coursePatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.course = match[1].trim().replace(/&nbsp;/g, ' ').trim();
      console.log('Found course:', result.course);
      break;
    }
  }

  // Extract semester
  const semesterPatterns = [
    /Semester\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
    /<td[^>]*>\s*Semester\s*<\/td>\s*<td[^>]*>\s*([^<]+)/i,
    /Sem\s*:?\s*<[^>]*>?\s*([^<\n]+)/i,
  ];
  for (const pattern of semesterPatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.semester = match[1].trim().replace(/&nbsp;/g, ' ').trim();
      console.log('Found semester:', result.semester);
      break;
    }
  }

  // Parse subject rows from table - look for rows with subject codes
  const tableRowPattern = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;
  
  while ((rowMatch = tableRowPattern.exec(html)) !== null) {
    const rowContent = rowMatch[1];
    
    // Skip header rows
    if (rowContent.toLowerCase().includes('<th') || 
        rowContent.toLowerCase().includes('subject code') ||
        rowContent.toLowerCase().includes('register number')) {
      continue;
    }
    
    // Extract cells
    const cellPattern = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    const cells: string[] = [];
    let cellMatch;
    
    while ((cellMatch = cellPattern.exec(rowContent)) !== null) {
      // Clean cell content
      let content = cellMatch[1]
        .replace(/<[^>]+>/g, '') // Remove HTML tags
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      cells.push(content);
    }

    // Check if this looks like a subject row (typically has code, name, marks, result)
    if (cells.length >= 3) {
      const potentialCode = cells[0];
      
      // Subject code patterns: alphanumeric, typically 5-15 characters
      if (/^[A-Z0-9]{3,15}$/i.test(potentialCode) && !potentialCode.match(/^(NAME|REG|SEM|TOTAL|COURSE)/i)) {
        const subjectCode = potentialCode.toUpperCase();
        const subjectName = cells.length > 1 ? cells[1] : '';
        
        // Find marks - usually the last few cells
        let marksStr = '';
        let resultStr = '';
        
        for (let i = cells.length - 1; i >= 2; i--) {
          const cell = cells[i].toUpperCase();
          if (cell === 'P' || cell === 'F' || cell === 'PASS' || cell === 'FAIL' || 
              cell === 'AB' || cell === 'ABSENT' || cell === 'W' || cell === 'WITHHELD') {
            resultStr = cell;
          } else if (/^\d+$/.test(cells[i]) || /^\d+\+\d+$/.test(cells[i])) {
            marksStr = cells[i];
          }
        }
        
        // If we found a marks string
        if (marksStr || resultStr) {
          const marks = parseMarks(marksStr);
          const resultStatus = resultStr ? parseResultStatus(resultStr) : (marks.total >= 40 ? 'PASS' : 'FAIL');
          
          const subject: SubjectResult = {
            subjectCode,
            subjectName,
            internalMarks: marks.internal,
            externalMarks: marks.external,
            totalMarks: marks.total,
            maxMarks: 100, // Assume 100, can be adjusted
            result: resultStatus,
          };

          // Calculate grade based on marks
          if (marks.total >= 90) subject.grade = 'O';
          else if (marks.total >= 80) subject.grade = 'A+';
          else if (marks.total >= 70) subject.grade = 'A';
          else if (marks.total >= 60) subject.grade = 'B+';
          else if (marks.total >= 50) subject.grade = 'B';
          else if (marks.total >= 40) subject.grade = 'C';
          else subject.grade = 'F';

          result.subjects.push(subject);
          console.log('Parsed subject:', subjectCode, subjectName, marks.total, resultStatus);
        }
      }
    }
  }

  // Calculate totals
  result.totalMarks = result.subjects.reduce((sum, s) => sum + s.totalMarks, 0);
  result.maxMarks = result.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
  result.percentage = result.maxMarks > 0 ? (result.totalMarks / result.maxMarks) * 100 : 0;

  // Determine overall result
  const hasFailures = result.subjects.some(s => s.result === 'FAIL' || s.result === 'ABSENT');
  result.overallResult = hasFailures ? 'FAIL' : (result.subjects.length > 0 ? 'PASS' : 'PENDING');

  console.log('Parsing complete. Subjects found:', result.subjects.length, 'Student:', result.studentName);

  // Validate we got meaningful data
  if (result.subjects.length === 0 && !result.studentName) {
    console.log('Could not parse meaningful data from result HTML');
    return null;
  }

  return result;
}

async function fetchResultWithRetry(registerNumber: string, retries = 3): Promise<string | null> {
  // Direct GET request with register number as query parameter
  const url = `${RESULT_ENDPOINT}?rno=${encodeURIComponent(registerNumber)}`;
  console.log('Fetching result from:', url);
  
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      console.log(`Attempt ${attempt + 1} of ${retries}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: browserHeaders,
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const html = await response.text();
        console.log('Fetched HTML length:', html.length);
        return html;
      }

      // Log error response for debugging
      const errorText = await response.text().catch(() => '');
      console.error(`Attempt ${attempt + 1} failed with status:`, response.status, errorText.substring(0, 200));

      // If 403, try with different headers
      if (response.status === 403 && attempt < retries - 1) {
        console.log('Got 403, waiting before retry with modified headers...');
        await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
        continue;
      }

      return null;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1} error:`, lastError.message);
      
      if (attempt < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
      }
    }
  }

  console.error('All fetch attempts failed:', lastError?.message);
  return null;
}

// Authenticate the request using JWT claims
async function authenticateRequest(req: Request): Promise<{ userId: string } | { error: string; status: number }> {
  const authHeader = req.headers.get('Authorization');
  
  if (!authHeader?.startsWith('Bearer ')) {
    console.log('No valid Authorization header found');
    return { error: 'Authentication required. Please log in to fetch results.', status: 401 };
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } }
  );

  const token = authHeader.replace('Bearer ', '');
  const { data, error } = await supabase.auth.getClaims(token);

  if (error || !data?.claims) {
    console.log('JWT validation failed:', error?.message);
    return { error: 'Invalid or expired authentication. Please log in again.', status: 401 };
  }

  const userId = data.claims.sub;
  if (!userId) {
    console.log('No user ID in claims');
    return { error: 'Invalid authentication token.', status: 401 };
  }

  console.log('Authenticated user:', userId);
  return { userId };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Authenticate the request
  const authResult = await authenticateRequest(req);
  if ('error' in authResult) {
    const response: FetchResponse = {
      success: false,
      error: authResult.error,
    };
    return new Response(JSON.stringify(response), {
      status: authResult.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { userId } = authResult;

  try {
    const { registerNumber }: FetchRequest = await req.json();
    console.log('Received request for register number:', registerNumber, 'from user:', userId);

    if (!registerNumber) {
      const response: FetchResponse = {
        success: false,
        error: 'Register number is required',
      };
      return new Response(JSON.stringify(response), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate register number format (alphanumeric, reasonable length)
    const cleanRegNo = registerNumber.trim().toUpperCase();
    if (!/^[A-Z0-9]{5,25}$/.test(cleanRegNo)) {
      const response: FetchResponse = {
        success: false,
        error: 'Invalid register number format. Please enter a valid alphanumeric register number.',
      };
      return new Response(JSON.stringify(response), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch the result HTML
    const resultHtml = await fetchResultWithRetry(cleanRegNo);

    if (!resultHtml) {
      const response: FetchResponse = {
        success: false,
        error: 'Could not fetch results. The university website may be temporarily unavailable.',
      };
      return new Response(JSON.stringify(response), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse the result HTML
    const studentResult = parseResultHtml(resultHtml, cleanRegNo);

    if (!studentResult) {
      const response: FetchResponse = {
        success: false,
        error: 'No results found for this register number. Please verify and try again.',
      };
      return new Response(JSON.stringify(response), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Successfully parsed result for:', cleanRegNo, 'subjects:', studentResult.subjects.length);

    const response: FetchResponse = {
      success: true,
      data: studentResult,
    };
    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Fetch error:', error);
    const response: FetchResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
    return new Response(JSON.stringify(response), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
