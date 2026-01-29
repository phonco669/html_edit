import { create } from 'zustand';

interface EditorState {
  code: string;
  setCode: (code: string) => void;
  // Visual Editor State
  isCellSelected: boolean;
  canMerge: boolean;
  canSplit: boolean;
  setSelectionState: (state: { isCellSelected: boolean; canMerge: boolean; canSplit: boolean }) => void;
  editorCommand: { type: 'merge' | 'split' | null; timestamp: number };
  dispatchCommand: (type: 'merge' | 'split') => void;
  // Bidirectional Sync State
  highlightedLine: number | null;
  syncSource: 'editor' | 'preview' | null;
  setHighlightedLine: (line: number | null, source: 'editor' | 'preview' | null) => void;
}

const DEFAULT_CODE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>未命名文档</title>
    <style>
        table {
            border-collapse: collapse;
            width: 100%;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        .selected-cell {
            outline: 2px solid #3b82f6 !important;
            background-color: rgba(59, 130, 246, 0.1) !important;
        }
    </style>
</head>
<body>
    <h1>你好，世界</h1>
    <table>
        <thead>
            <tr>
                <th>表头 1</th>
                <th>表头 2</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>数据 1</td>
                <td>数据 2</td>
            </tr>
            <tr>
                <td>数据 3</td>
                <td>数据 4</td>
            </tr>
        </tbody>
    </table>
</body>
</html>`;

export const useEditorStore = create<EditorState>((set) => ({
  code: DEFAULT_CODE,
  setCode: (code) => set({ code }),
  isCellSelected: false,
  canMerge: false,
  canSplit: false,
  setSelectionState: (state) => set(state),
  editorCommand: { type: null, timestamp: 0 },
  dispatchCommand: (type) => set({ editorCommand: { type, timestamp: Date.now() } }),
  highlightedLine: null,
  syncSource: null,
  setHighlightedLine: (line, source) => set({ highlightedLine: line, syncSource: source }),
}));
