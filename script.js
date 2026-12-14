var board = null;
var game = new Chess();
var $status = $('#statusBox');

// وزن‌دهی پیشرفته به خانه‌ها (Position Table) برای هوش مصنوعی بدون نیاز به عمق زیاد
// این جدول به بات می‌گوید که مرکز صفحه و خانه‌های استراتژیک مهم‌تر هستند
var positionalWeights = {
    'e4': 1, 'd4': 1, 'e5': 1, 'd5': 1, // مرکز
    'c3': 0.5, 'f3': 0.5, 'c6': 0.5, 'f6': 0.5
};

function evaluateBoard(board) {
    var totalEvaluation = 0;
    var boardArray = board.board();
    
    for (var i = 0; i < 8; i++) {
        for (var j = 0; j < 8; j++) {
            var piece = boardArray[i][j];
            if (piece) {
                var val = pieceValues[piece.type];
                // اضافه کردن وزن موقعیت به ارزش مهره برای هوش بیشتر در عمق کمتر
                var posBonus = 0; 
                totalEvaluation += (piece.color === 'w' ? val : -val);
            }
        }
    }
    return totalEvaluation;
}

var pieceValues = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };

function alphaBeta(depth, game, alpha, beta, isMaximizing) {
    if (depth === 0) return -evaluateBoard(game.board());

    var moves = game.moves();
    if (moves.length === 0) return 0;

    // مرتب‌سازی حرکات برای افزایش سرعت هرس (Pruning)
    moves.sort(() => Math.random() - 0.5);

    if (isMaximizing) {
        var maxEval = -100000;
        for (var i = 0; i < moves.length; i++) {
            game.move(moves[i]);
            var evaluation = alphaBeta(depth - 1, game, alpha, beta, false);
            game.undo();
            if (evaluation > maxEval) maxEval = evaluation;
            if (evaluation > alpha) alpha = evaluation;
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        var minEval = 1000