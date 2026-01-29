import React, { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { isRectangularSelection, mergeCells, splitCell } from '../utils/tableOperations';

const Preview: React.FC = () => {
  const { code, setCode, setSelectionState, editorCommand, highlightedLine, syncSource, setHighlightedLine } = useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const selectedCellsRef = useRef<Set<HTMLTableCellElement>>(new Set<HTMLTableCellElement>());

  // Helper to inject data-line attributes into HTML tags
  const injectLineNumbers = (html: string) => {
    const lines = html.split('\n');
    return lines.map((line, index) => {
      // Add data-line to the first tag found in this line
      // This regex matches the start of an HTML tag like <div, <p, <td etc.
      return line.replace(/<([a-zA-Z0-9]+)(?=[ >])/, `<$1 data-line="${index + 1}"`);
    }).join('\n');
  };

  // Handle Code Update (One-way Sync)
  useEffect(() => {
    const updateIframe = () => {
      if (iframeRef.current) {
        const doc = iframeRef.current.contentDocument;
        if (doc) {
          selectedCellsRef.current.clear();
          setSelectionState({ isCellSelected: false, canMerge: false, canSplit: false });

          doc.open();
          // Inject line numbers before writing
          doc.write(injectLineNumbers(code));
          
          doc.write(`
            <style id="editor-ui-styles">
              .selected-cell {
                outline: 2px solid #3b82f6 !important;
                background-color: rgba(59, 130, 246, 0.1) !important;
                position: relative;
                z-index: 100;
              }
              .sync-highlight {
                outline: 2px dashed #ef4444 !important;
                background-color: rgba(239, 68, 68, 0.1) !important;
                transition: outline 0.2s, background-color 0.2s;
              }
              /* Helper borders for tables without defined borders */
              table {
                outline: 1px solid #ddd !important;
                min-height: 20px;
              }
              td, th {
                outline: 1px dashed #eee !important;
                min-width: 10px;
                min-height: 10px;
              }
            </style>
          `);
          
          doc.close();

          doc.body.addEventListener('click', handleIframeClick);
        }
      }
    };

    const timer = setTimeout(updateIframe, 500);
    return () => clearTimeout(timer);
  }, [code]);

  // Handle Sync Highlighting from Editor
  useEffect(() => {
    if (!iframeRef.current || syncSource === 'preview' || !highlightedLine) {
        // Clear highlights if no line selected or coming from preview
        if (iframeRef.current?.contentDocument) {
            const doc = iframeRef.current.contentDocument;
            doc.querySelectorAll('.sync-highlight').forEach(el => el.classList.remove('sync-highlight'));
        }
        return;
    }

    const doc = iframeRef.current.contentDocument;
    if (!doc) return;

    // Remove existing highlights
    doc.querySelectorAll('.sync-highlight').forEach(el => el.classList.remove('sync-highlight'));

    // Find element with matching data-line
    const target = doc.querySelector(`[data-line="${highlightedLine}"]`);
    if (target) {
        target.classList.add('sync-highlight');
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedLine, syncSource]);

  // Handle Commands
  useEffect(() => {
    if (editorCommand.type && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (!doc) return;

      const cells = Array.from(selectedCellsRef.current) as HTMLTableCellElement[];
      let changed = false;

      if (editorCommand.type === 'merge') {
        if (isRectangularSelection(cells)) {
          mergeCells(cells);
          changed = true;
        }
      } else if (editorCommand.type === 'split') {
        if (cells.length === 1) {
          splitCell(cells[0]);
          changed = true;
        }
      }

      if (changed) {
        // Clean up before saving code
        const styleEl = doc.getElementById('editor-ui-styles');
        if (styleEl) styleEl.remove();
        
        cells.forEach(c => c.classList.remove('selected-cell'));
        doc.querySelectorAll('.sync-highlight').forEach(el => el.classList.remove('sync-highlight'));
        // Also remove data-line attributes before saving to keep exported code clean
        doc.querySelectorAll('[data-line]').forEach(el => el.removeAttribute('data-line'));
        
        setCode(doc.documentElement.outerHTML);
        
        selectedCellsRef.current.clear();
        setSelectionState({ isCellSelected: false, canMerge: false, canSplit: false });
      }
    }
  }, [editorCommand]);

  const handleIframeClick = (e: Event) => {
    const target = e.target as HTMLElement;
    
    // 1. Handle Code Sync
    const lineStr = target.getAttribute('data-line') || target.closest('[data-line]')?.getAttribute('data-line');
    if (lineStr) {
        setHighlightedLine(parseInt(lineStr, 10), 'preview');
    }

    // 2. Handle Table Selection
    const cell = target.closest('td, th') as HTMLTableCellElement;
    if (!cell) {
        if (!(e as MouseEvent).ctrlKey) {
             clearSelection();
        }
        return;
    }

    const mouseEvent = e as MouseEvent;
    if (mouseEvent.ctrlKey || mouseEvent.metaKey) {
        if (selectedCellsRef.current.has(cell)) {
            cell.classList.remove('selected-cell');
            selectedCellsRef.current.delete(cell);
        } else {
            cell.classList.add('selected-cell');
            selectedCellsRef.current.add(cell);
        }
    } else {
        clearSelection();
        cell.classList.add('selected-cell');
        selectedCellsRef.current.add(cell);
    }

    updateToolbarState();
  };

  const clearSelection = () => {
      selectedCellsRef.current.forEach(c => c.classList.remove('selected-cell'));
      selectedCellsRef.current.clear();
  };

  const updateToolbarState = () => {
      const cells = Array.from(selectedCellsRef.current) as HTMLTableCellElement[];
      const isSelected = cells.length > 0;
      
      const canMerge = isRectangularSelection(cells);
      const canSplit = cells.length === 1 && ((cells[0].rowSpan > 1) || (cells[0].colSpan > 1));

      setSelectionState({
          isCellSelected: isSelected,
          canMerge,
          canSplit
      });
  };

  return (
    <div className="h-full w-full bg-white">
      <iframe
        ref={iframeRef}
        title="preview"
        className="w-full h-full border-none"
        // sandbox="allow-scripts allow-same-origin" 
        // Note: Electron 'file://' protocol usually treats iframe as same-origin.
      />
    </div>
  );
};

export default Preview;
