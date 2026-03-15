const rooms = {};

function getInitialBoard() {
  return Array(9).fill(null);
}

function checkWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (board.every((cell) => cell)) return 'draw';
  return null;
}

function registerTicTacToeHandlers(io, socket) {
  socket.on('tictactoe:create', ({ roomId }) => {
    if (!roomId) return;

    // Không cho tạo trùng: nếu phòng đã tồn tại thì báo lỗi, không ghi đè (tránh đẩy người A ra)
    if (rooms[roomId]) {
      socket.emit('tictactoe:error', { message: 'Room already exists. Use Join to enter.' });
      return;
    }

    rooms[roomId] = {
      board: getInitialBoard(),
      players: [socket.id],
      current: 'X'
    };

    socket.join(roomId);
    io.to(roomId).emit('tictactoe:state', {
      board: rooms[roomId].board,
      current: rooms[roomId].current,
      players: rooms[roomId].players
    });
  });

  socket.on('tictactoe:join', ({ roomId }) => {
    const room = rooms[roomId];
    if (!room) {
      socket.emit('tictactoe:error', { message: 'Room not found. Check the code or create it first.' });
      return;
    }
    if (room.players.length >= 2) {
      socket.emit('tictactoe:error', { message: 'Room is full.' });
      return;
    }

    room.players.push(socket.id);
    socket.join(roomId);
    io.to(roomId).emit('tictactoe:state', {
      board: room.board,
      current: room.current,
      players: room.players
    });
  });

  socket.on('tictactoe:move', ({ roomId, index }) => {
    const room = rooms[roomId];
    if (!room || index < 0 || index > 8) return;

    if (room.board[index]) return;

    const playerIndex = room.players.indexOf(socket.id);
    if (playerIndex === -1) return;

    const mark = playerIndex === 0 ? 'X' : 'O';
    if (mark !== room.current) return;

    room.board[index] = mark;
    const winner = checkWinner(room.board);

    if (winner) {
      io.to(roomId).emit('tictactoe:gameover', { winner, board: room.board });
      room.board = getInitialBoard();
      room.current = 'X';
    } else {
      room.current = room.current === 'X' ? 'O' : 'X';
      io.to(roomId).emit('tictactoe:state', {
        board: room.board,
        current: room.current,
        players: room.players
      });
    }
  });

  socket.on('disconnect', () => {
    Object.keys(rooms).forEach((roomId) => {
      const room = rooms[roomId];
      if (!room) return;
      const idx = room.players.indexOf(socket.id);
      if (idx !== -1) {
        room.players.splice(idx, 1);
        io.to(roomId).emit('tictactoe:state', {
          board: room.board,
          current: room.current,
          players: room.players
        });
      }
      if (room.players.length === 0) {
        delete rooms[roomId];
      }
    });
  });
}

module.exports = { registerTicTacToeHandlers };

