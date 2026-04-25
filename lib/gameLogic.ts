export type SquareValue = 'X' | 'O' | null;

export const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function calculateWinner(squares: SquareValue[]): { winner: SquareValue; line: number[] | null } {
  for (let i = 0; i < WINNING_LINES.length; i++) {
    const [a, b, c] = WINNING_LINES[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: WINNING_LINES[i] };
    }
  }
  return { winner: null, line: null };
}

export function isDraw(squares: SquareValue[]): boolean {
  return squares.every((square) => square !== null) && calculateWinner(squares).winner === null;
}

const SCORES = {
  X: -10, // Assuming AI is always 'O' and human is 'X'. For two AI it works too.
  O: 10,
  DRAW: 0,
};

function minimax(board: SquareValue[], depth: number, isMaximizing: boolean, aiPiece: 'O' | 'X'): number {
  const humanPiece = aiPiece === 'O' ? 'X' : 'O';
  const { winner } = calculateWinner(board);

  if (winner === aiPiece) return 10 - depth;
  if (winner === humanPiece) return -10 + depth;
  if (isDraw(board)) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = aiPiece;
        const score = minimax(board, depth + 1, false, aiPiece);
        board[i] = null;
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = humanPiece;
        const score = minimax(board, depth + 1, true, aiPiece);
        board[i] = null;
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function getOptimalMove(board: SquareValue[], aiPiece: 'O' | 'X'): number {
  let bestScore = -Infinity;
  let move = -1;
  const availableMoves: number[] = [];

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      availableMoves.push(i);
      board[i] = aiPiece;
      const score = minimax(board, 0, false, aiPiece);
      board[i] = null;

      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  
  // Minor fallback just in case
  if (move === -1 && availableMoves.length > 0) {
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  return move;
}

function getRandomMove(board: SquareValue[]): number {
  const availableMoves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      availableMoves.push(i);
    }
  }
  if (availableMoves.length === 0) return -1;
  const randomIndex = Math.floor(Math.random() * availableMoves.length);
  return availableMoves[randomIndex];
}

export type Difficulty = 'easy' | 'medium' | 'high' | 'expert';

export function getBestMove(board: SquareValue[], difficulty: Difficulty, aiPiece: 'O' | 'X' = 'O'): number {
  let playOptimal = false;

  switch (difficulty) {
    case 'easy':
      playOptimal = false; // 0% optimal
      break;
    case 'medium':
      playOptimal = Math.random() < 0.5; // 50% optimal
      break;
    case 'high':
      playOptimal = Math.random() < 0.8; // 80% optimal
      break;
    case 'expert':
      playOptimal = true; // 100% optimal
      break;
    default:
      playOptimal = false;
  }

  if (playOptimal) {
    return getOptimalMove(board, aiPiece);
  } else {
    // Determine random move
    // For medium/high, we might want to block a direct win if missing optimal isn't completely random,
    // but the spec said pure random for missed roll, which makes medium easier to trick.
    return getRandomMove(board);
  }
}
