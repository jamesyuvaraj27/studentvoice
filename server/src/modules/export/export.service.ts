import ExcelJS from 'exceljs';

const yearLabels: Record<string, string> = {
  FIRST: '1st Year',
  SECOND: '2nd Year',
  THIRD: '3rd Year',
  FOURTH: '4th Year',
};

export const generateComplaintsExcel = async (complaints: any[]): Promise<any> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Complaints Log');

  // Define Columns
  worksheet.columns = [
    { header: 'Complaint ID', key: 'id', width: 38 },
    { header: 'Department', key: 'deptName', width: 35 },
    { header: 'Code', key: 'deptCode', width: 10 },
    { header: 'Student Year', key: 'year', width: 15 },
    { header: 'Issue Category', key: 'issueType', width: 25 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Complaint Details', key: 'complaintText', width: 60 },
    { header: 'Submission Date', key: 'createdAt', width: 22 },
  ];

  // Populate data
  complaints.forEach((c) => {
    worksheet.addRow({
      id: c.id,
      deptName: c.department?.name || 'Unknown',
      deptCode: c.department?.code || 'N/A',
      year: yearLabels[c.year] || c.year || 'N/A',
      issueType: c.issueType,
      priority: c.priority,
      status: c.status,
      complaintText: c.complaintText,
      createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    });
  });

  // Format header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' }, // Premium dark slate header
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  headerRow.height = 25;

  // Add borders and cell alignment
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      row.eachCell((cell) => {
        cell.alignment = { vertical: 'middle', wrapText: true };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });
      row.height = 22;
    }
  });

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer() as any;
  return buffer;
};

export default { generateComplaintsExcel };
