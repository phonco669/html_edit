import React from 'react';
import { Merge, Split } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';

const TableToolbar: React.FC = () => {
  const { canMerge, canSplit, dispatchCommand } = useEditorStore();

  return (
    <div className="h-10 bg-gray-100 border-b border-gray-200 flex items-center px-4 space-x-2">
      <span className="text-xs font-semibold text-gray-500 mr-2">表格操作：</span>
      
      <button
        onClick={() => dispatchCommand('merge')}
        disabled={!canMerge}
        className={`flex items-center px-2 py-1 rounded text-sm ${
          canMerge
            ? 'bg-blue-500 text-white hover:bg-blue-600'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
        title="合并选中的单元格"
      >
        <Merge className="w-4 h-4 mr-1" />
        合并单元格
      </button>

      <button
        onClick={() => dispatchCommand('split')}
        disabled={!canSplit}
        className={`flex items-center px-2 py-1 rounded text-sm ${
          canSplit
            ? 'bg-green-500 text-white hover:bg-green-600'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
        title="拆分单元格"
      >
        <Split className="w-4 h-4 mr-1" />
        拆分单元格
      </button>
    </div>
  );
};

export default TableToolbar;
