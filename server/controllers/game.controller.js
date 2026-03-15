// Danh sách game theo category. Muốn thêm/xóa game: sửa mảng ALL_GAMES bên dưới.
const ALL_GAMES = [
  // Arcade (10)
  { name: 'Snake', slug: 'snake', category: 'Arcade', thumbnail: '' },
  { name: 'Flappy Bird', slug: 'flappybird', category: 'Arcade', thumbnail: '' },
  { name: 'Pong', slug: 'pong', category: 'Arcade', thumbnail: '' },
  { name: 'Breakout', slug: 'breakout', category: 'Arcade', thumbnail: '' },
  { name: 'Space Invaders', slug: 'space-invaders', category: 'Arcade', thumbnail: '' },
  { name: 'Asteroid Shooter', slug: 'asteroid-shooter', category: 'Arcade', thumbnail: '' },
  // Puzzle (10)
  { name: '2048', slug: '2048', category: 'Puzzle', thumbnail: '' },
  { name: 'Sudoku', slug: 'sudoku', category: 'Puzzle', thumbnail: '' },
  { name: 'Memory Card', slug: 'memory-card', category: 'Puzzle', thumbnail: '' },
  { name: 'Slide Puzzle', slug: 'slide-puzzle', category: 'Puzzle', thumbnail: '' },
  { name: 'Pipe Connect', slug: 'pipe-connect', category: 'Puzzle', thumbnail: '' },
  { name: 'Color Match', slug: 'color-match', category: 'Puzzle', thumbnail: '' },
  { name: 'Number Merge', slug: 'number-merge', category: 'Puzzle', thumbnail: '' },
  { name: 'Minesweeper', slug: 'minesweeper', category: 'Puzzle', thumbnail: '' },
  // Casual (10)
  { name: 'Reaction Speed Test', slug: 'reaction-speed-test', category: 'Casual', thumbnail: '' },
  { name: 'Click Speed Test', slug: 'click-speed-test', category: 'Casual', thumbnail: '' },
  { name: 'Whack A Mole', slug: 'whack-a-mole', category: 'Casual', thumbnail: '' },
  { name: 'Catch Falling Objects', slug: 'catch-falling-objects', category: 'Casual', thumbnail: '' },
  { name: 'Knife Hit', slug: 'knife-hit', category: 'Casual', thumbnail: '' },
  { name: 'Perfect Timing', slug: 'perfect-timing', category: 'Casual', thumbnail: '' },
  { name: 'Tap The Circle', slug: 'tap-the-circle', category: 'Casual', thumbnail: '' },
  // Board (5)
  { name: 'Tic Tac Toe', slug: 'tictactoe', category: 'Board', thumbnail: '' },
  { name: 'Gomoku', slug: 'gomoku', category: 'Board', thumbnail: '' },
  { name: 'Chess', slug: 'chess', category: 'Board', thumbnail: '' },
  // Quiz (5)
  { name: 'Trivia Quiz', slug: 'trivia-quiz', category: 'Quiz', thumbnail: '' },
  { name: 'Math Quiz', slug: 'math-quiz', category: 'Quiz', thumbnail: '' },
  { name: 'Programming Quiz', slug: 'programming-quiz', category: 'Quiz', thumbnail: '' },
  { name: 'Geography Quiz', slug: 'geography-quiz', category: 'Quiz', thumbnail: '' },
  { name: 'Logo Guess', slug: 'logo-guess', category: 'Quiz', thumbnail: '' },
  // Multiplayer (5)
  { name: 'Online Tic Tac Toe', slug: 'online-tictactoe', category: 'Multiplayer', thumbnail: '' },
  { name: 'Rock Paper Scissors', slug: 'rock-paper-scissors', category: 'Multiplayer', thumbnail: '' },
  { name: 'Snake Battle', slug: 'snake-battle', category: 'Multiplayer', thumbnail: '' },
  { name: 'Drawing Guess Game', slug: 'drawing-guess-game', category: 'Multiplayer', thumbnail: '' },
  { name: 'Word Battle', slug: 'word-battle', category: 'Multiplayer', thumbnail: '' },
  // 3D Games (5)
  { name: '3D Maze Escape', slug: '3d-maze-escape', category: '3D Games', thumbnail: '' },
  { name: 'Car Runner', slug: 'car-runner', category: '3D Games', thumbnail: '' },
  { name: 'Ball Rolling', slug: 'ball-rolling', category: '3D Games', thumbnail: '' },
  { name: 'Shooting Range', slug: 'shooting-range', category: '3D Games', thumbnail: '' },
  { name: 'Parkour Runner', slug: 'parkour-runner', category: '3D Games', thumbnail: '' }
];

// Danh sách game hiển thị trên trang chủ = ALL_GAMES. Muốn xóa game thì xóa dòng tương ứng trong ALL_GAMES ở trên.
exports.getGames = async (req, res) => {
  try {
    res.json(ALL_GAMES);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

