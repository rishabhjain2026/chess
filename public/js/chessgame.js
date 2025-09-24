const socket = io();
const chess = new Chess();

const boardElement=document.querySelector(".chessboard");

let draggedPiece=null

let sourceSquare=null;

let playerColor=null;

const renderBoard=()=>{
    boardElement.innerHTML="";
    chess.board().forEach((row,y)=>{
        row.forEach((piece,x)=>{
            const square=document.createElement("div");
            square.classList.add("square");
            square.classList.add((x+y)%2===0?"light":"dark");
            square.dataset.x=x;
            square.dataset.y=y;
            if(piece){
                const pieceElement=document.createElement("div");
                pieceElement.classList.add("piece");
                pieceElement.classList.add(piece.color);
                pieceElement.classList.add(piece.type);
                pieceElement.draggable=true;
                pieceElement.dataset.color=piece.color;
                pieceElement.dataset.type=piece.type;
                square.appendChild(pieceElement);
            }
            boardElement.appendChild(square);

            pieceElement.innerText=getPieceUnicode(piece);

            pieceElement.draggable=platerRole===piece.color;

            pieceElement.addEventListener("dragstart", (e)=>{
                if(pieceElement.draggable){
                    draggedPiece=pieceElement;
                    sourceSquare={row: y, col: x}
                    e.dataTransfer.setData("text/plain", "");
                }

                pieceElement.addEventListener("dragend",(e)=>{
                    draggedPiece=null;
                    sourceSquare=null;
                })
                square.appendChild(pieceElement);
            });

            square.addEventListener("dragover",(e)=>{
                e.preventDefault();
            });

            square.addEventListener("drop",(e)=>{
                e.preventDefault();
                if(draggedPiece){
                    const targetSquare={row: parseInt(square.dataset.y), col: parseInt(square.dataset.x)};
                    handlemove(sourceSquare, targetSquare); 
                }
            });

            boardElement.appendChild(square);
        });
    });
};

const getPieceUnicode=(piece)=>{
    if(!piece){
        return "";
    }
    const pieceTypes={
        pawn: "♟",
        rook: "♜",
        knight: "♞",
        bishop: "♝",
        queen: "♛",
        king: "♚",
    };
    return pieceTypes[piece.type];
};

const handleMove=(source, target)=>{
    const move=chess.move({
        from: {row: source.row, col: source.col},
        to: {row: target.row, col: target.col},
        promotion: "q",
    });
    if(move){
        socket.emit("move", move);
    }
    renderBoard();
}

socket.on("playerRole",(role)=>{
    playerRole=role;
    alert(`You are playing as ${role}`);
    renderBoard();
})

socket.on("spectatorRole",()=>{
    playerRole="spectator";
    alert("You are spectating the game");
    renderBoard();
})

socket.on("boardState",(fen)=>{
    chess.load(fen);
    renderBoard();
})

socket.on("move",(move)=>{
    chess.move(move);
    renderBoard();
})

renderBoard();
