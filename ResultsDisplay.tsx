import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { StudentResult } from '@/lib/types';
import { CheckCircle, XCircle, MinusCircle, User, GraduationCap, Building2 } from 'lucide-react';

interface ResultsDisplayProps {
  result: StudentResult;
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
  const getResultIcon = (status: string) => {
    switch (status) {
      case 'PASS':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'FAIL':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <MinusCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getResultBadge = (status: string) => {
    switch (status) {
      case 'PASS':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Pass</Badge>;
      case 'FAIL':
        return <Badge variant="destructive">Fail</Badge>;
      case 'ABSENT':
        return <Badge variant="secondary">Absent</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getGradeBadge = (grade: string | undefined) => {
    if (!grade) return null;
    
    const colors: Record<string, string> = {
      'O': 'bg-purple-100 text-purple-800',
      'A+': 'bg-blue-100 text-blue-800',
      'A': 'bg-cyan-100 text-cyan-800',
      'B+': 'bg-green-100 text-green-800',
      'B': 'bg-lime-100 text-lime-800',
      'C': 'bg-yellow-100 text-yellow-800',
      'F': 'bg-red-100 text-red-800',
    };
    
    return (
      <Badge className={`${colors[grade] || 'bg-gray-100 text-gray-800'} hover:${colors[grade] || 'bg-gray-100'}`}>
        {grade}
      </Badge>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              {getResultIcon(result.overallResult)}
              Exam Results
            </CardTitle>
            <CardDescription>
              Register Number: {result.registerNumber}
            </CardDescription>
          </div>
          <div className="text-right">
            {getResultBadge(result.overallResult)}
            <p className="text-sm text-muted-foreground mt-1">
              {result.percentage.toFixed(1)}%
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Student Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
          {result.studentName && (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium">{result.studentName}</p>
              </div>
            </div>
          )}
          {result.course && (
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Course</p>
                <p className="font-medium">{result.course}</p>
              </div>
            </div>
          )}
          {result.collegeName && (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">College</p>
                <p className="font-medium text-sm">{result.collegeName}</p>
              </div>
            </div>
          )}
        </div>

        {/* Subjects Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="text-center">Int</TableHead>
                <TableHead className="text-center">Ext</TableHead>
                <TableHead className="text-center">Total</TableHead>
                <TableHead className="text-center">Grade</TableHead>
                <TableHead className="text-center">Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.subjects.map((subject, index) => (
                <TableRow key={index}>
                  <TableCell className="font-mono text-sm">{subject.subjectCode}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={subject.subjectName}>
                    {subject.subjectName || '-'}
                  </TableCell>
                  <TableCell className="text-center">
                    {subject.internalMarks ?? '-'}
                  </TableCell>
                  <TableCell className="text-center">
                    {subject.externalMarks ?? '-'}
                  </TableCell>
                  <TableCell className="text-center font-semibold">
                    {subject.totalMarks}/{subject.maxMarks}
                  </TableCell>
                  <TableCell className="text-center">
                    {getGradeBadge(subject.grade)}
                  </TableCell>
                  <TableCell className="text-center">
                    {getResultBadge(subject.result)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg">
          <div>
            <p className="text-sm text-muted-foreground">Total Marks</p>
            <p className="text-2xl font-bold">{result.totalMarks} / {result.maxMarks}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Percentage</p>
            <p className="text-2xl font-bold text-primary">{result.percentage.toFixed(2)}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
