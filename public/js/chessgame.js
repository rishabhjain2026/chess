const socket = io();
const chess = new Chess();
const board = document.querySelector(".chessboard");

let playerRole = null;      // "white" or "black" or "spectator"
let selectedSquare = null;

// Map piece to Unicode
const getPieceUnicode = (piece) => {
    if (!piece) return "";
    const white = { p: "♙", r: "♖", n: "♘", b: "♗", q: "♕", k: "♔" };
    const black = { p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚" };
    return piece.color === "w" ? white[piece.type] : black[piece.type];
};

// Convert coordinates to algebraic notation
const coordsToSquare = (x, y) => {
    const files = ['a','b','c','d','e','f','g','h'];
    const ranks = ['8','7','6','5','4','3','2','1'];
    return files[x] + ranks[y];
};

// Render the board
function renderBoard() {
    board.innerHTML = "";
    chess.board().forEach((row, y) => {
        row.forEach((piece, x) => {
            const square = document.createElement("div");
            square.className = `square ${(x+y)%2===0?"light":"dark"}`;
            square.dataset.x = x;
            square.dataset.y = y;

            if(piece){
                const pieceEl = document.createElement("div");
                pieceEl.className = `piece ${piece.color} ${piece.type}`;
                pieceEl.innerText = getPieceUnicode(piece);
                square.appendChild(pieceEl);
            }

            // Click to select/move
            square.addEventListener("click", () => {
                if(playerRole === "spectator") return; // spectators can't move

                const playerColorChar = playerRole === "white" ? "w" : "b";
                const isPlayerTurn = chess.turn() === playerColorChar;

                // Cannot move if not player's turn
                if(!isPlayerTurn) return;

                // Select a piece
                if(!selectedSquare && piece && piece.color === playerColorChar){
                    selectedSquare = { x, y };
                    square.style.outline = "2px solid yellow";
                }
                // Move a piece
                else if(selectedSquare){
                    const move = {
                        from: coordsToSquare(selectedSquare.x, selectedSquare.y),
                        to: coordsToSquare(x, y),
                        promotion: "q"
                    };
                    const result = chess.move(move);
                    if(result){
                        socket.emit("move", move);
                    }
                    selectedSquare = null;
                    renderBoard();
                }
            });

            board.appendChild(square);
        });
    });
}

socket.on('playerRole', role => {
    playerRole = role;

    // Flip the board if black
    if(playerRole === 'black'){
        board.classList.add('flipped');
    } else {
        board.classList.remove('flipped');
    }

    renderBoard();
});


// Socket.IO events
socket.on("playerRole", (role) => { playerRole = role; renderBoard(); });
socket.on("spectatorRole", () => { playerRole = "spectator"; renderBoard(); });
socket.on("boardState", (fen) => { chess.load(fen); renderBoard(); });
socket.on("move", (move) => { chess.move(move); renderBoard(); });

// Initial render
renderBoard();
