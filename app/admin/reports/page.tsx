"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faFileAlt, faDownload, faSpinner } from '@fortawesome/free-solid-svg-icons';

type ReportType = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

type ReportData = {
  total: number;
  data: any[];
  columns: string[];
};

const REPORT_TYPES: ReportType[] = [
  { id: 'complaints', name: 'Complaints Report', description: 'All complaints with status and details', icon: '📋' },
  { id: 'users', name: 'Users Report', description: 'All registered users with roles', icon: '👥' },
  { id: 'appointments', name: 'Appointments Report', description: 'All appointments with payment status', icon: '📅' },
  { id: 'payments', name: 'Payments Report', description: 'All payment transactions', icon: '💰' },
  { id: 'departments', name: 'Department Performance', description: 'Department-wise complaint statistics', icon: '🏛️' },
];

const FORMATS = [
  { id: 'csv', name: 'CSV', icon: '📊' },
  { id: 'json', name: 'JSON', icon: '📄' },
  { id: 'pdf', name: 'PDF', icon: '📕' },
];

export default function ReportsPage() {
  const router = useRouter();
  const [selectedReport, setSelectedReport] = useState<string>('complaints');
  const [selectedFormat, setSelectedFormat] = useState<string>('csv');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'custom'>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);
    if (user.role !== "admin") {
      router.push("/citizen");
      return;
    }

    const now = new Date();
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    setStartDate(monthAgo.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);

    setTimeout(loadReportPreview, 100);
  }, []);

  async function loadReportPreview() {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(`/api/admin/reports?type=${selectedReport}&startDate=${startDate}&endDate=${endDate}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to load report data: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error("Error loading report:", error);
      setError(error instanceof Error ? error.message : "Failed to load report data");
    } finally {
      setLoading(false);
    }
  }

  async function generatePDF() {
    setGenerating(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(`/api/admin/reports?type=${selectedReport}&startDate=${startDate}&endDate=${endDate}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch report data");
      }

      const data = await response.json();
      
      if (!data.data || data.data.length === 0) {
        setError("No data available for PDF report");
        setGenerating(false);
        return;
      }

      const doc = new jsPDF('landscape', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Header
      doc.setFontSize(18);
      doc.text('Lahore Smart City Report', pageWidth / 2, 15, { align: 'center' });
      
      doc.setFontSize(10);
      doc.text(`Report Type: ${selectedReport.toUpperCase()}`, 14, 25);
      doc.text(`Date Range: ${startDate} to ${endDate}`, 14, 30);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
      doc.text(`Total Records: ${data.data.length}`, 14, 40);
      
      // Table using autoTable (FIXED)
      const headers = data.columns.map((col: string) => col.toUpperCase());
      const rows = data.data.map((row: any) => 
        data.columns.map((col: string) => row[col] || '-')
      );

      autoTable(doc, {
        startY: 45,
        head: [headers],
        body: rows,
        theme: 'grid',
        styles: { fontSize: 7 },
        headStyles: { fillColor: [22, 78, 142] },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 30 },
          2: { cellWidth: 50 },
          3: { cellWidth: 40 },
        },
      });

      const finalY = (doc as any).lastAutoTable?.finalY || 250;
      doc.setFontSize(8);
      doc.text('Lahore Smart City Platform - Generated Report', 14, finalY + 10);
      doc.text(`Page ${doc.internal.pages.length - 1}`, pageWidth - 30, finalY + 10);

      doc.save(`${selectedReport}_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF report");
    } finally {
      setGenerating(false);
    }
  }

  async function generateReport() {
    if (selectedFormat === 'pdf') {
      await generatePDF();
      return;
    }
    
    setGenerating(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(`/api/admin/reports?type=${selectedReport}&startDate=${startDate}&endDate=${endDate}&format=${selectedFormat}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate report: ${response.status} - ${errorText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedReport}_report_${new Date().toISOString().split('T')[0]}.${selectedFormat === 'csv' ? 'csv' : 'json'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating report:", error);
      setError(error instanceof Error ? error.message : "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  }

  const handleDateRangeChange = (range: 'today' | 'week' | 'month' | 'custom') => {
    setDateRange(range);
    const now = new Date();
    let start = new Date();
    
    switch (range) {
      case 'today':
        start = now;
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      case 'custom':
        return;
    }
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
    setTimeout(loadReportPreview, 100);
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'Resolved': 'bg-green-600',
      'In Progress': 'bg-yellow-600',
      'Submitted': 'bg-blue-600',
      'Under Review': 'bg-purple-600',
    };
    return colors[status] || 'bg-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">📊 Generate Reports</h1>
            <p className="text-slate-400 mt-1">
              Generate and export reports for city operations
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className="bg-red-600/20 border border-red-600 rounded-lg p-4 mb-6 text-red-400">
            {error}
          </div>
        )}

        <div className="bg-slate-800 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Report Configuration</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Report Type</label>
              <select
                value={selectedReport}
                onChange={(e) => {
                  setSelectedReport(e.target.value);
                  setTimeout(loadReportPreview, 100);
                }}
                className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
              >
                {REPORT_TYPES.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.icon} {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Export Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
              >
                {FORMATS.map((format) => (
                  <option key={format.id} value={format.id}>
                    {format.icon} {format.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => handleDateRangeChange(e.target.value as any)}
                className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
              >
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          {dateRange === 'custom' && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setTimeout(loadReportPreview, 100);
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setTimeout(loadReportPreview, 100);
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white"
                />
              </div>
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={generateReport}
              disabled={generating}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition disabled:opacity-50 flex items-center gap-2"
            >
              {generating ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faDownload} className="w-4 h-4" />
                  Generate & Download Report
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">📋 Report Preview</h2>
          
          {loading ? (
            <p className="text-slate-400">Loading preview...</p>
          ) : reportData && reportData.data && reportData.data.length > 0 ? (
            <div className="overflow-x-auto">
              <p className="text-sm text-slate-400 mb-4">
                Showing {reportData.data.length} records
              </p>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    {reportData.columns.map((col, index) => (
                      <th key={index} className="text-left py-2 px-3 text-sm text-slate-400">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.slice(0, 10).map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                      {reportData.columns.map((col, colIndex) => (
                        <td key={colIndex} className="py-2 px-3 text-sm">
                          {col === 'status' || col === 'isActive' ? (
                            <span className={`px-2 py-1 rounded text-xs ${col === 'isActive' ? (row[col] === 'Active' ? 'bg-green-600' : 'bg-red-600') : getStatusBadge(row[col])}`}>
                              {row[col] || '-'}
                            </span>
                          ) : (
                            row[col] || '-'
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {reportData.data.length > 10 && (
                <p className="text-sm text-slate-400 mt-4">
                  Showing first 10 of {reportData.data.length} records
                </p>
              )}
            </div>
          ) : (
            <p className="text-slate-400">No data found for the selected criteria</p>
          )}
        </div>
      </div>
    </main>
  );
}