export const buildGrid = (table: HTMLTableElement) => {
  const grid: HTMLTableCellElement[][] = [];
  for (let r = 0; r < table.rows.length; r++) {
    const row = table.rows[r];
    if (!grid[r]) grid[r] = [];
    let colIdx = 0;
    for (let c = 0; c < row.cells.length; c++) {
      const cell = row.cells[c];
      // Skip occupied slots
      while (grid[r][colIdx]) colIdx++;

      const rowspan = cell.rowSpan || 1;
      const colspan = cell.colSpan || 1;

      for (let rs = 0; rs < rowspan; rs++) {
        for (let cs = 0; cs < colspan; cs++) {
          if (!grid[r + rs]) grid[r + rs] = [];
          grid[r + rs][colIdx + cs] = cell;
        }
      }
      colIdx += colspan;
    }
  }
  return grid;
};

export const isRectangularSelection = (cells: HTMLTableCellElement[]): boolean => {
  if (cells.length < 2) return false;

  const table = cells[0].closest('table');
  if (!table) return false;

  const grid = buildGrid(table);
  const selectedSet = new Set(cells);
  
  let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;

  // Find bounding box of selected cells
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r]?.length; c++) {
      if (grid[r][c] && selectedSet.has(grid[r][c])) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  if (minR === Infinity) return false;

  // Verify completeness
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const cell = grid[r]?.[c];
      if (!cell || !selectedSet.has(cell)) return false;
    }
  }
  
  return true;
};

export const mergeCells = (cells: HTMLTableCellElement[]) => {
  if (cells.length < 2) return;
  const table = cells[0].closest('table');
  if (!table) return;

  const grid = buildGrid(table);
  const selectedSet = new Set(cells);

  let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r]?.length; c++) {
      if (grid[r][c] && selectedSet.has(grid[r][c])) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  const survivor = grid[minR][minC];
  const totalRowSpan = maxR - minR + 1;
  const totalColSpan = maxC - minC + 1;

  survivor.rowSpan = totalRowSpan;
  survivor.colSpan = totalColSpan;

  cells.forEach(cell => {
    if (cell !== survivor) {
      cell.remove();
    }
  });
};

export const splitCell = (cell: HTMLTableCellElement) => {
  const rowSpan = cell.rowSpan || 1;
  const colSpan = cell.colSpan || 1;
  if (rowSpan === 1 && colSpan === 1) return;

  const table = cell.closest('table');
  if (!table) return;

  const grid = buildGrid(table);
  
  // Find start coords
  let startR = -1, startC = -1;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r]?.length; c++) {
      if (grid[r][c] === cell) {
        startR = r;
        startC = c;
        break;
      }
    }
    if (startR !== -1) break;
  }

  if (startR === -1) return;

  // 1. Reset current cell
  cell.rowSpan = 1;
  cell.colSpan = 1;

  // 2. Insert cells in the SAME row (to the right)
  for (let i = 0; i < colSpan - 1; i++) {
     const newCell = cell.ownerDocument.createElement(cell.tagName);
     newCell.textContent = ' ';
     if (cell.nextSibling) {
         cell.parentElement?.insertBefore(newCell, cell.nextSibling);
     } else {
         cell.parentElement?.appendChild(newCell);
     }
  }

  // 3. Insert cells in SUBSEQUENT rows
  for (let r = 1; r < rowSpan; r++) {
    const targetRowIdx = startR + r;
    const targetRow = table.rows[targetRowIdx];
    
    // Calculate insertion DOM index by scanning grid/DOM map
    let insertIndex = -1;
    let currentVisCol = 0;
    
    // We iterate over the cells that ACTUALLY exist in the DOM for this row
    // And figure out their visual column positions using the grid
    for (let i = 0; i < targetRow.cells.length; i++) {
        const cObj = targetRow.cells[i];
        
        // Find visual col of cObj using grid
        // We look for cObj in grid[targetRowIdx]
        // Note: grid was built BEFORE split, so it still has the old structure.
        // But cObj is a different cell, so it should be in grid.
        
        while (currentVisCol < grid[targetRowIdx].length && grid[targetRowIdx][currentVisCol] !== cObj) {
            currentVisCol++;
        }
        
        // If we found the cell starts after our target column, insert before it
        if (currentVisCol >= startC) {
            insertIndex = i;
            break;
        }
        
        // If we found it, advance
        if (grid[targetRowIdx][currentVisCol] === cObj) {
            currentVisCol += (cObj.colSpan || 1);
        } else {
             // Should not happen if grid is consistent
             currentVisCol++;
        }
    }
    
    if (insertIndex === -1) insertIndex = targetRow.cells.length; // Append
    
    // Insert `colSpan` cells at `insertIndex`
    for (let k = 0; k < colSpan; k++) {
        const newCell = cell.ownerDocument.createElement(cell.tagName);
        newCell.textContent = ' ';
        
        if (insertIndex < targetRow.cells.length) {
            targetRow.insertBefore(newCell, targetRow.cells[insertIndex]);
        } else {
            targetRow.appendChild(newCell);
        }
    }
  }
};
