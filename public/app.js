(() => {
  const HUMAN = 'X';
  const AI = 'O';
  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const resetBtn = document.getElementById('reset');
  const difficultyEl = document.getElementById('difficulty');
  const cells = Array.from(document.querySelectorAll('.cell'));
  const scoreEls = {
    X: document.getElementById('scoreX'),
    O: document.getElementById('scoreO'),
    D: document.getElementById('scoreD'),
  };

  let board = Array(9).fill(null);
  let gameOver = false;
  let turn = HUMAN;
  const scores = { X: 0, O: 0, D: 0 };

  function render() {
    cells.forEach((cell, i) => {
      const v = board[i];
      cell.textContent = v || '';
      cell.classList.toggle('x', v === 'X');
      cell.classList.toggle('o', v === 'O');
      cell.disabled = !!v || gameOver;
    });
  }

  function setStatus(msg) { statusEl.textContent = msg; }

  function checkWinner(b) {
    for (const line of WIN_LINES) {
      const [a, c, d] = line;
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
    }
    if (b.every(Boolean)) return { winner: 'D', line: null };
    return null;
  }

  function highlight(line) {
    if (!line) return;
    line.forEach(i => cells[i].classList.add('win'));
  }

  function endGame(result) {
    gameOver = true;
    if (result.winner === 'D') {
      setStatus("It's a draw!");
      scores.D++;
    } else if (result.winner === HUMAN) {
      setStatus('You win! 🎉');
      scores.X++;
    } else {
      setStatus('AI wins!');
      scores.O++;
    }
    highlight(result.line);
    scoreEls.X.textContent = scores.X;
    scoreEls.O.textContent = scores.O;
    scoreEls.D.textContent = scores.D;
    render();
  }

  function availableMoves(b) {
    const moves = [];
    for (let i = 0; i < 9; i++) if (!b[i]) moves.push(i);
    return moves;
  }

  // Minimax with alpha-beta pruning — unbeatable when used for hard.
  function minimax(b, player, alpha, beta) {
    const result = checkWinner(b);
    if (result) {
      if (result.winner === AI) return { score: 10 };
      if (result.winner === HUMAN) return { score: -10 };
      return { score: 0 };
    }
    const moves = availableMoves(b);
    let best = player === AI
      ? { score: -Infinity, move: null }
      : { score: Infinity, move: null };

    for (const move of moves) {
      b[move] = player;
      const { score } = minimax(b, player === AI ? HUMAN : AI, alpha, beta);
      b[move] = null;

      if (player === AI) {
        if (score > best.score) best = { score, move };
        alpha = Math.max(alpha, score);
      } else {
        if (score < best.score) best = { score, move };
        beta = Math.min(beta, score);
      }
      if (beta <= alpha) break;
    }
    return best;
  }

  function findWinningMove(b, player) {
    for (const i of availableMoves(b)) {
      b[i] = player;
      const r = checkWinner(b);
      b[i] = null;
      if (r && r.winner === player) return i;
    }
    return null;
  }

  function pickAIMove() {
    const difficulty = difficultyEl.value;
    const moves = availableMoves(board);

    if (difficulty === 'easy') {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    if (difficulty === 'medium') {
      // Win if possible, block if needed, else random.
      const win = findWinningMove(board, AI);
      if (win !== null) return win;
      const block = findWinningMove(board, HUMAN);
      if (block !== null) return block;
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Hard — optimal play via minimax.
    return minimax(board, AI, -Infinity, Infinity).move;
  }

  function aiTurn() {
    if (gameOver) return;
    setStatus('AI thinking...');
    setTimeout(() => {
      const move = pickAIMove();
      if (move == null) return;
      board[move] = AI;
      const result = checkWinner(board);
      if (result) return endGame(result);
      turn = HUMAN;
      setStatus('Your turn (X)');
      render();
    }, 350);
  }

  function handleCellClick(e) {
    const i = Number(e.currentTarget.dataset.index);
    if (gameOver || board[i] || turn !== HUMAN) return;
    board[i] = HUMAN;
    render();
    const result = checkWinner(board);
    if (result) return endGame(result);
    turn = AI;
    aiTurn();
  }

  function reset() {
    board = Array(9).fill(null);
    gameOver = false;
    turn = HUMAN;
    cells.forEach(c => c.classList.remove('win'));
    setStatus('Your turn (X)');
    render();
  }

  cells.forEach(cell => cell.addEventListener('click', handleCellClick));
  resetBtn.addEventListener('click', reset);
  difficultyEl.addEventListener('change', reset);

  render();
})();
