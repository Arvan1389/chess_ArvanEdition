var board = null;
var game = new Chess();
var $status = $('#statusBox');

var pieceValues = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };

// تابع ارزیابی بسیار سریع
function evaluateBoard(board) {
    var totalEvaluation = 0;
    for (var i = 0; i < 8; i++) {
        for (var j = 0; j < 8; j++) {
            var piece = board[i][j];
            if (piece) {
                var val = pieceValues[piece.type];
                totalEvaluation += (piece.color === 'w' ? val : -val);
            }
        }
    }
    return totalEvaluation;
}

// الگوریتم Alpha-Beta با بهینه‌سازی حداکثری برای سرعت
function alphaBeta(depth, game, alpha, beta, isMaximizing) {
    if (depth === 0) return -evaluateBoard(game.board());

    var moves = game.moves();
    if (moves.length === 0) return 0;

    if (isMaximizing) {
        var maxEval = -100000;
        for (var i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            var evaluation = alphaBeta(depth - 1, game, alpha, beta, false);
            game.undo();
            if (evaluation > maxEval) maxEval = evaluation;
            if (evaluation > alpha) alpha = evaluation;
            if (beta <= alpha) break; // Pruning
        }
        return maxEval;
    } else {
        var minEval = 100000;
        for (var i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            var evaluation = alphaBeta(depth - 1, game, alpha, beta, true);
            game.undo();
            if (evaluation < minEval) minEval = evaluation;
            if (evaluation < beta) beta = evaluation;
            if (beta <= alpha) break; // Pruning
        }
        return minEval;
    }
}

function makeBestMove() {
    if (game.game_over()) return;

    var difficulty = $('#difficulty').val();
    var moves = game.moves();
    if (moves.length === 0) return;

    var bestMove = null;

    // استراتژی‌های مختلف برای حفظ سرعت در هر سطح
    if (difficulty === 'easy') {
        bestMove = moves[Math.floor(Math.random() * moves.length)];
    } 
    else if (difficulty === 'medium') {
        var bestValue = -100000;
        for (var i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            var value = alphaBeta(1, game, -100000, 100000, false);
            game.undo();
            if (value > bestValue) {
                bestValue = value;
                bestMove = moves[i];
            }
        }
    } 
    else if (difficulty === 'impossible') {
        // برای حالت غیرممکن، از عمق ۲ استفاده می‌کنیم اما با جستجوی بسیار دقیق‌تر 
        // تا از سنگین شدن پردازش جلوگیری شود و سرعت حفظ شود.
        var bestValue = -100000;
        for (var i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            var value = alphaBeta(2, game, -100000, 100000, false);
            game.undo();
            if (value > bestValue) {
                bestValue = value;
                bestMove = moves[i];
            }
        }
    }

    if (!bestMove) bestMove = moves[0];
    
    game.move(bestMove);
    board.position(game.fen());
    updateStatus();
}

function onDragStart(source, piece, position, orientation) {
    if (game.game_over() || piece.search(/^b/) !== -1) return false;
}

function onDrop(source, target) {
    var move = game.move({
        from: source,
        to: target,
        promotion: 'q'
    });

    if (move === null) return 'snapback';

    updateStatus();
    
    // استفاده از setTimeout با مقدار بسیار کم برای جلوگیری از قفل شدن مرورگر
    setTimeout(makeBestMove, 10); 
}

function onSnapEnd() {
    board.position(game.fen());
}

function updateStatus() {
    var status = '';
    var moveColor = game.turn() === 'w' ? 'سفید' : 'سیاه';

    if (game.in_checkmate()) {
        status = 'مات! بازی تمام شد.';
    } else if (game.in_draw()) {
        status = 'مساوی!';
    } else {
        status = 'نوبت: ' + moveColor;
        if (game.in_check()) status += ' (کیش!)';
    }
    $status.text(status);
}

var config = {
    draggable: true,
    position: 'start',
    onDragStart: onDragStart,
    onDrop: onDrop,
    onSnapEnd: onSnapEnd,
    pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png'
};

board = ChessBoard('board', config);

$('#newGameBtn').on('click', function() {
    game.reset();
    board.start();
    updateStatus();
});

updateStatus();
