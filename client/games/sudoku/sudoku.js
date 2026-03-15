const gridEl = document.getElementById('grid');
const btnRestart = document.getElementById('btn-restart');

const PUZZLE = [
  [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
  [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
  [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]
];
let board, selected = null;

function init() {
  board = PUZZLE.map(r => [...r]);
  selected = null;
  render();
}

function render() {
  gridEl.innerHTML = '';
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('input');
      cell.type = 'text';
      cell.className = 'sudoku-cell' + (PUZZLE[r][c] ? ' fixed' : '');
      cell.value = board[r][c] || '';
      cell.dataset.r = r; cell.dataset.c = c;
      cell.readOnly = !!PUZZLE[r][c];
      cell.maxLength = 1;
      cell.addEventListener('focus', () => { selected = [r, c]; });
      cell.addEventListener('input', (e) => {
        const v = e.target.value.replace(/\D/g, '');
        board[r][c] = v ? parseInt(v, 10) : 0;
        e.target.value = v;
        validate();
      });
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') { board[r][c] = 0; e.target.value = ''; }
      });
      gridEl.appendChild(cell);
    }
}

function validate() {
  document.querySelectorAll('.sudoku-cell').forEach(el => {
    el.classList.remove('error');
    const r = parseInt(el.dataset.r, 10), c = parseInt(el.dataset.c, 10);
    const v = board[r][c]; if (!v) return;
    for (let i = 0; i < 9; i++) {
      if (i !== c && board[r][i] === v) el.classList.add('error');
      if (i !== r && board[i][c] === v) el.classList.add('error');
    }
    const br = Math.floor(r/3)*3, bc = Math.floor(c/3)*3;
    for (let i = br; i < br+3; i++) for (let j = bc; j < bc+3; j++)
      if ((i !== r || j !== c) && board[i][j] === v) el.classList.add('error');
  });
}

btnRestart.addEventListener('click', init);
window.addEventListener('load', init);
