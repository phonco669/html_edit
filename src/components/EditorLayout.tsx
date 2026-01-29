import React from 'react';
import { Panel, Group, Separator as PanelResizeHandle } from 'react-resizable-panels';
import CodeEditor from './CodeEditor';
import Preview from './Preview';
import FileOperations from './FileOperations';
import TableToolbar from './TableToolbar';

const EditorLayout: React.FC = () => {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <FileOperations />
      <div className="flex-1 overflow-hidden">
        <Group orientation="horizontal">
          <Panel defaultSize={50} minSize={20}>
            <CodeEditor />
          </Panel>
          <PanelResizeHandle className="w-2 bg-gray-200 hover:bg-blue-500 transition-colors cursor-col-resize flex items-center justify-center">
            <div className="h-8 w-1 bg-gray-400 rounded"></div>
          </PanelResizeHandle>
          <Panel defaultSize={50} minSize={20}>
            <div className="h-full flex flex-col">
              <TableToolbar />
              <div className="flex-1 overflow-hidden">
                <Preview />
              </div>
            </div>
          </Panel>
        </Group>
      </div>
    </div>
  );
};

export default EditorLayout;
