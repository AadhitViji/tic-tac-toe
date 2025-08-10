const express = require('express');
const app = express();
const port = 5000;
const fs = require('fs');

// Middleware
app.use(express.static('public'));
app.use(express.json());

// Load or initialize scores
let scores = { player: 0, computer: 0, ties: 0 };
if (fs.existsSync('scores.json')) {
  scores = JSON.parse(fs.readFileSync('scores.json'));
}

function saveScores() {
  fs.writeFileSync('scores.json', JSON.stringify(scores));
}

function checkWinner(board) {
  const winCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];
  for (let combo of winCombos) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.includes(null) ? null : 'tie';
}

function minimax(board, isMaximizing) {
    const winner = checkWinner(board);
    if (winner === 'O') return 10;
    if (winner === 'X') return -10;
    if (winner === 'tie') return 0;
  
    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'O';
          let score = minimax(board, false);
          board[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'X';
          let score = minimax(board, true);
          board[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }
  
  function getComputerMove(board) {
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        let score = minimax(board, false);
        board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

app.post('/move', (req, res) => {
  const { board, index } = req.body;

  // Player move
  if (board[index] === null) {
    board[index] = 'X';
    let winner = checkWinner(board);

    if (winner) {
      if (winner === 'X') scores.player++;
      else if (winner === 'O') scores.computer++;
      else scores.ties++;
      saveScores();
      return res.json({ board, winner, scores });
    }

    // Computer move
    const computerMove = getComputerMove(board);
    board[computerMove] = 'O';
    winner = checkWinner(board);

    if (winner) {
      if (winner === 'X') scores.player++;
      else if (winner === 'O') scores.computer++;
      else scores.ties++;
      saveScores();
    }

    res.json({ board, winner, scores });
  } else {
    res.status(400).json({ message: 'Invalid move!' });
  }
});

app.get('/reset', (req, res) => {
  res.json({ board: Array(9).fill(null), scores });
});

app.listen(port, () => {
  console.log(`Game running at http://localhost:${port}`);
});