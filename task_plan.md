# Task Plan: HTML Edit Tool (html_edit)

## Goal
Develop a portable Electron-based HTML page editing tool with bidirectional synchronization between code and visual editors, focusing on table editing features.

## Core Requirements (from PRD)
- **Tech Stack**: Electron, React/Vue, Monaco Editor, SheetJS.
- **Key Features**:
  - Real-time code/preview sync (US-001, US-003).
  - Visual table editing (Merge/Split) (US-002, US-008).
  - Portable deployment (US-004).
  - Import/Export (US-005, US-006).

## Phases

### Phase 1: Project Initialization
- [x] Initialize Vite + React + TypeScript project.
- [x] Configure Electron with main/renderer processes.
- [x] Setup Tailwind CSS for UI styling.
- [x] Verify basic Electron app runs.

### Phase 2: Core Editor Layout
- [x] Implement Split Pane layout (Left: Code, Right: Preview).
- [x] Integrate Monaco Editor in the left pane.
- [x] Implement basic HTML rendering in the right pane (iframe or div).
- [x] Implement basic one-way sync (Code -> Preview).

### Phase 3: Visual Table Editing & Sync
- [x] Implement Table selection mechanism (click to select cells).
- [x] Implement "Merge Cells" functionality.
- [x] Implement "Split Cells" functionality.
- [x] Implement two-way sync (Visual changes -> Code update).

### Phase 4: Data Integration & File Ops
- [x] Implement "Import from Excel/CSV" using SheetJS.
- [x] Implement "Export HTML" functionality.
- [x] Implement Clipboard support (Copy HTML).

### Phase 5: Advanced Features & Refinement
- [x] Implement bidirectional highlighting (Cursor in code <-> Highlight in preview).
- [x] Polish UI/UX (Toolbar, Icons).
- [x] Configure Electron Builder for portable build.

### Phase 6: Final Verification
- [x] Verify all User Stories (US-001 to US-008).
- [x] Package and Test portable executable.

## Current Status
- **Phase**: Complete
- **Status**: Done
