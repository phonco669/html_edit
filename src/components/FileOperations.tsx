import React, { useRef } from 'react';
import { Download, Upload, Copy, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useEditorStore } from '../store/useEditorStore';

const FileOperations: React.FC = () => {
  const { code, setCode } = useEditorStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      alert('代码已复制到剪贴板！');
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('复制代码失败。');
    }
  };

  const handleExport = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const htmlTable = XLSX.utils.sheet_to_html(worksheet);

      // We need to inject this table into the code.
      // If code is empty or default, we might replace.
      // Or just wrap it in a standard HTML template.
      
      const newCode = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>导入的表格</title>
    <style>
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; }
    </style>
</head>
<body>
    ${htmlTable}
</body>
</html>`;
      
      setCode(newCode);
      
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
      
    } catch (err) {
      console.error('Failed to import file:', err);
      alert('导入文件失败。');
    }
  };

  return (
    <div className="flex items-center space-x-2 bg-gray-800 text-white p-2">
      <div className="flex-1 font-bold px-2">HTML 表格编辑器</div>
      
      <button
        onClick={handleImportClick}
        className="flex items-center px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
        title="从 Excel/CSV 导入数据"
      >
        <FileSpreadsheet className="w-4 h-4 mr-1" />
        导入数据
      </button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx, .xls, .csv"
        className="hidden"
      />

      <button
        onClick={handleExport}
        className="flex items-center px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
        title="导出为 HTML 文件"
      >
        <Download className="w-4 h-4 mr-1" />
        导出 HTML
      </button>

      <button
        onClick={handleCopy}
        className="flex items-center px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-sm"
        title="复制 HTML 代码"
      >
        <Copy className="w-4 h-4 mr-1" />
        复制代码
      </button>
    </div>
  );
};

export default FileOperations;
