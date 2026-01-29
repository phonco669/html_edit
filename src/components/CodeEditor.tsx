import React, { useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { useEditorStore } from '../store/useEditorStore';

const CodeEditor: React.FC = () => {
  const { code, setCode, highlightedLine, syncSource, setHighlightedLine } = useEditorStore();
  const editorRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  };

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Listen for cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      // Avoid recursive updates if the change came from preview sync
      setHighlightedLine(e.position.lineNumber, 'editor');
    });

    // Initial focus
    editor.focus();
  };

  // Synchronize highlighting from Preview
  useEffect(() => {
    if (!editorRef.current || syncSource === 'editor') return;

    if (highlightedLine) {
      // Highlight the line
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, [
        {
          range: {
            startLineNumber: highlightedLine,
            startColumn: 1,
            endLineNumber: highlightedLine,
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: 'bg-blue-900/30',
            glyphMarginClassName: 'bg-blue-500',
          },
        },
      ]);

      // Reveal the line
      editorRef.current.revealLineInCenterIfOutsideViewport(highlightedLine);
    } else {
      // Clear decorations
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
    }
  }, [highlightedLine, syncSource]);

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        defaultLanguage="html"
        value={code}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default CodeEditor;
