// Candy Crush Game - Complete Rewrite with AMAZING Features!
class CandyCrushGame {
    constructor() {
        this.boardSize = 8;
        this.board = [];
        this.score = 0;
        this.moves = 0;
        this.level = 1;
        this.targetScore = 100;
        this.isGameRunning = false;
        this.isPaused = false;
        this.isMuted = false;
        this.firstTile = null;
        this.secondTile = null;

        // Task tracking
        this.currentTask = null;
        this.taskProgress = 0;
        this.taskTarget = 0;

        // NEW: Combo system
        this.combo = 0;
        this.maxCombo = 0;
        this.comboMultiplier = 1;

        // NEW: Power-ups system
        this.powerUps = {
            rocket: 0,
            lightning: 0,
            rainbow: 0
        };

        // NEW: Achievement system
        this.achievements = {
            firstMatch: false,
            firstBomb: false,
            combo5: false,
            combo10: false,
            level10: false,
            level50: false,
            score1000: false,
            score10000: false
        };

        // NEW: Special events
        this.specialEvents = {
            doublePoints: false,
            unlimitedMoves: false,
            bombRain: false
        };

        // NEW: Daily challenges
        this.dailyChallenges = {
            current: null,
            completed: false,
            reward: 0
        };

        // NEW: Game statistics
        this.gameStats = {
            totalMatches: 0,
            totalBombs: 0,
            totalPowerUps: 0,
            bestCombo: 0,
            gamesPlayed: 0,
            totalScore: 0
        };

        // Level progression - 500 levels with increasing difficulty
        this.levelConfigs = this.generateLevelConfigs();

        // Fruits with better emojis
        this.fruits = ['🍎', '🍌', '🍊', '🍇', '🍓', '🍉', '🍋', '🥝', '🍑', '🍒'];

        // Better bomb emojis
        this.bombEmojis = {
            1: '💣',    // Basic bomb
            2: '🧨',    // Dynamite
            3: '💥',    // Explosion
            4: '🔥',    // Fire
            5: '⚡',    // Lightning
            6: '🌋',    // Volcano
            7: '☢️',    // Nuclear
            8: '🚀'     // Rocket
        };

        // NEW: Power-up emojis
        this.powerUpEmojis = {
            rocket: '🚀',
            lightning: '⚡',
            rainbow: '🌈'
        };

        this.init();
    }

    generateLevelConfigs() {
        const configs = [];
        for (let i = 1; i <= 500; i++) {
            // Different task types for variety
            const taskTypes = [
                { type: 'match_fruits', target: Math.min(50, 20 + Math.floor(i / 5)) },
                { type: 'clear_bombs', target: Math.min(15, 3 + Math.floor(i / 10)) },
                { type: 'create_bombs', target: Math.min(8, 2 + Math.floor(i / 15)) },
                { type: 'score_points', target: Math.min(500, 100 + (i - 1) * 20) }
            ];

            const selectedTask = taskTypes[i % taskTypes.length];

            configs.push({
                level: i,
                taskType: selectedTask.type,
                taskTarget: selectedTask.target,
                maxMoves: Math.max(15, 40 - Math.floor(i / 8)),
                bombChance: Math.min(0.8, 0.2 + (i / 100)),
                specialFruitChance: Math.min(0.6, 0.1 + (i / 50))
            });
        }
        return configs;
    }

    init() {
        // FIXED: Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initializeGame();
            });
        } else {
            this.initializeGame();
        }
    }

    initializeGame() {
        try {
            this.setupEventListeners();
            this.loadHighScore();
            this.showStartScreen();
            this.initBoard();
            this.renderBoard();

            // DEBUG: Log initialization
            console.log('Game initialized successfully');
        } catch (error) {
            console.error('Error initializing game:', error);
        }
    }

    setupEventListeners() {
        document.getElementById('start-game-btn').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('pause-game').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            this.showHint();
        });

        document.getElementById('shuffle-btn').addEventListener('click', () => {
            this.shuffleBoard();
        });

        document.getElementById('mute-btn').addEventListener('click', () => {
            this.toggleMute();
        });

        document.getElementById('reset-game').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('save-game').addEventListener('click', () => {
            this.saveGame();
        });

        document.getElementById('try-again-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.nextLevel();
        });

        window.addEventListener('resize', () => {
            this.updateBoardSize();
        });
    }

    showStartScreen() {
        document.getElementById('start-overlay').style.display = 'flex';
        document.getElementById('game-interface').style.display = 'none';
    }

    startGame() {
        document.getElementById('start-overlay').style.display = 'none';
        document.getElementById('game-interface').style.display = 'flex';

        this.isGameRunning = true;
        this.isPaused = false;
        this.score = 0;
        this.moves = 0;
        this.level = 1;
        this.combo = 0;
        this.comboMultiplier = 1;

        // Set up task for current level
        this.setupLevelTask();

        // NEW: Generate daily challenge
        this.generateDailyChallenge();

        // NEW: Start special event timer
        this.startSpecialEventTimer();

        // FIXED: Ensure UI is updated immediately
        this.updateUI();

        // NEW: Force refresh UI to ensure proper display
        setTimeout(() => this.forceRefreshUI(), 100);

        this.playSound('start');
        this.gameMessage(this.getTaskDescription());

        // DEBUG: Log initial state
        console.log('Game started with:', {
            level: this.level,
            score: this.score,
            moves: this.moves,
            task: this.currentTask,
            taskTarget: this.taskTarget
        });
    }

    // NEW: Special event timer
    startSpecialEventTimer() {
        setInterval(() => {
            if (this.isGameRunning && !this.isPaused && Math.random() < 0.1) { // 10% chance every interval
                this.triggerSpecialEvent();
            }
        }, 60000); // Check every minute
    }

    setupLevelTask() {
        const config = this.levelConfigs[this.level - 1];
        this.currentTask = config.taskType;
        this.taskTarget = config.taskTarget;
        this.taskProgress = 0;

        // Update target display
        document.getElementById('target-score').textContent = `${this.taskProgress}/${this.taskTarget}`;

        // Update the task label
        const targetLabel = document.getElementById('target-score').previousElementSibling;
        if (targetLabel) {
            targetLabel.textContent = this.getTaskLabel();
        }
    }

    getTaskLabel() {
        switch (this.currentTask) {
            case 'match_fruits': return 'Match:';
            case 'clear_bombs': return 'Clear:';
            case 'create_bombs': return 'Create:';
            case 'score_points': return 'Score:';
            default: return 'Target:';
        }
    }

    getTaskDescription() {
        const config = this.levelConfigs[this.level - 1];
        switch (this.currentTask) {
            case 'match_fruits':
                return `Level ${this.level}: Match ${this.taskTarget} fruits!`;
            case 'clear_bombs':
                return `Level ${this.level}: Clear ${this.taskTarget} bombs!`;
            case 'create_bombs':
                return `Level ${this.level}: Create ${this.taskTarget} bombs!`;
            case 'score_points':
                return `Level ${this.level}: Score ${this.taskTarget} points!`;
            default:
                return `Level ${this.level}: Complete the task!`;
        }
    }

    initBoard() {
        this.board = [];
        for (let i = 0; i < this.boardSize; i++) {
            const row = [];
            for (let j = 0; j < this.boardSize; j++) {
                row.push(this.getRandomFruit());
            }
            this.board.push(row);
        }

        let attempts = 0;
        while (this.findMatches().length > 0 && attempts < 10) {
            for (const match of this.findMatches()) {
                this.board[match.x][match.y] = this.getRandomFruit();
            }
            attempts++;
        }
    }

    getRandomFruit() {
        return this.fruits[Math.floor(Math.random() * this.fruits.length)];
    }

    renderBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';

        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.row = i;
                tile.dataset.col = j;

                const value = this.board[i][j];
                if (value === null) {
                    tile.textContent = '';
                    tile.style.backgroundColor = 'transparent';
                } else if (typeof value === 'string' && value.startsWith('bomb')) {
                    const bombLevel = parseInt(value.replace('bomb', '')) || 1;
                    tile.textContent = this.bombEmojis[bombLevel] || '💣';
                    tile.dataset.tileType = 'bomb';
                } else if (typeof value === 'string' && value.startsWith('powerup')) {
                    const powerUpType = value.replace('powerup_', '');
                    tile.textContent = this.powerUpEmojis[powerUpType] || '💡';
                    tile.dataset.tileType = 'powerup';
                } else {
                    tile.textContent = value;
                    tile.dataset.tileType = 'fruit';
                }

                this.addTileEventListeners(tile, i, j);
                gameBoard.appendChild(tile);
            }
        }

        this.updateBoardSize();
    }

    addTileEventListeners(tile, row, col) {
        let startX = null, startY = null;

        tile.addEventListener('touchstart', (e) => {
            if (!this.isGameRunning || this.isPaused) return;
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
        }, { passive: true });

        tile.addEventListener('touchend', (e) => {
            if (!this.isGameRunning || this.isPaused || startX === null || startY === null) return;
            const touch = e.changedTouches[0];
            const endX = touch.clientX;
            const endY = touch.clientY;

            const dx = endX - startX;
            const dy = endY - startY;

            if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;

            let newRow = row, newCol = col;
            if (Math.abs(dx) > Math.abs(dy)) {
                newCol = dx > 0 ? col + 1 : col - 1;
            } else {
                newRow = dy > 0 ? row + 1 : row - 1;
            }

            if (newRow >= 0 && newRow < this.boardSize && newCol >= 0 && newCol < this.boardSize) {
                this.swapTiles(row, col, newRow, newCol);
            }

            startX = null;
            startY = null;
        }, { passive: true });

        tile.addEventListener('click', () => {
            if (!this.isGameRunning || this.isPaused) return;

            if (this.board[row][col] && this.board[row][col].startsWith('bomb')) {
                this.activateBomb(row, col);
                return;
            }

            if (this.board[row][col] && this.board[row][col].startsWith('powerup')) {
                this.activatePowerUp(row, col, this.board[row][col].replace('powerup_', ''));
                return;
            }

            if (!this.firstTile) {
                this.firstTile = { row, col, element: tile };
                tile.classList.add('selected');
            } else if (!this.secondTile && !(this.firstTile.row === row && this.firstTile.col === col)) {
                this.secondTile = { row, col, element: tile };

                const distance = Math.abs(this.firstTile.row - this.secondTile.row) +
                    Math.abs(this.firstTile.col - this.secondTile.col);

                if (distance === 1) {
                    this.swapTiles(this.firstTile.row, this.firstTile.col, this.secondTile.row, this.secondTile.col);
                }

                this.firstTile.element.classList.remove('selected');
                this.firstTile = null;
                this.secondTile = null;
            }
        });
    }

    swapTiles(row1, col1, row2, col2) {
        const temp = this.board[row1][col1];
        this.board[row1][col1] = this.board[row2][col2];
        this.board[row2][col2] = temp;

        this.renderBoard();

        const matches = this.findMatches();
        if (matches.length === 0) {
            setTimeout(() => {
                const temp = this.board[row1][col1];
                this.board[row1][col1] = this.board[row2][col2];
                this.board[row2][col2] = temp;
                this.renderBoard();
            }, 300);
        } else {
            this.moves++;
            this.playSound('swap');
            this.gameMessage('Great move! ' + matches.length + ' fruits matched!');

            // FIXED: Update UI immediately after move and score change
            this.updateUI();

            // DEBUG: Log the move
            console.log('Move made:', {
                moves: this.moves,
                score: this.score,
                matches: matches.length
            });

            setTimeout(() => this.handleMatches(matches), 500);
        }
    }

    findMatches() {
        const matches = [];

        for (let i = 0; i < this.boardSize; i++) {
            let count = 1;
            let current = this.board[i][0];

            for (let j = 1; j < this.boardSize; j++) {
                if (this.board[i][j] === current && current !== null) {
                    count++;
                } else {
                    if (count >= 3) {
                        for (let k = j - count; k < j; k++) {
                            matches.push({ x: i, y: k });
                        }
                    }
                    count = 1;
                    current = this.board[i][j];
                }
            }

            if (count >= 3) {
                for (let k = this.boardSize - count; k < this.boardSize; k++) {
                    matches.push({ x: i, y: k });
                }
            }
        }

        for (let j = 0; j < this.boardSize; j++) {
            let count = 1;
            let current = this.board[0][j];

            for (let i = 1; i < this.boardSize; i++) {
                if (this.board[i][j] === current && current !== null) {
                    count++;
                } else {
                    if (count >= 3) {
                        for (let k = i - count; k < i; k++) {
                            matches.push({ x: k, y: j });
                        }
                    }
                    count = 1;
                    current = this.board[i][j];
                }
            }

            if (count >= 3) {
                for (let k = this.boardSize - count; k < this.boardSize; k++) {
                    matches.push({ x: k, y: j });
                }
            }
        }

        const uniqueMatches = [];
        const seen = new Set();
        for (const match of matches) {
            const key = `${match.x},${match.y}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueMatches.push(match);
            }
        }

        return uniqueMatches;
    }

    handleMatches(matches) {
        if (matches.length === 0) return;

        const matchGroups = this.groupMatches(matches);
        let bombsCreated = 0;
        let powerUpsCreated = 0;
        const bombsToExplode = [];
        const powerUpsToActivate = [];

        // NEW: Combo system
        this.combo++;
        this.comboMultiplier = Math.min(5, 1 + Math.floor(this.combo / 3));

        for (const group of matchGroups) {
            if (group.length >= 4) {
                const bombLevel = Math.min(8, Math.floor(group.length / 2));
                const randomPos = group[Math.floor(Math.random() * group.length)];

                // Create bomb and collect it for explosion
                this.board[randomPos.x][randomPos.y] = `bomb${bombLevel}`;
                bombsCreated++;
                bombsToExplode.push({ x: randomPos.x, y: randomPos.y, level: bombLevel });

                // Update task progress for create_bombs
                if (this.currentTask === 'create_bombs') {
                    this.taskProgress++;
                    this.updateTaskProgress();
                }

                // NEW: Check for achievements
                if (!this.achievements.firstBomb) {
                    this.achievements.firstBomb = true;
                    this.showAchievement('First Bomb! 💣', 'You created your first bomb!');
                }
            }

            // NEW: Create power-ups for special matches
            if (group.length >= 5) {
                const powerUpType = this.getRandomPowerUp();
                const randomPos = group[Math.floor(Math.random() * group.length)];

                if (powerUpType) {
                    this.board[randomPos.x][randomPos.y] = `powerup_${powerUpType}`;
                    powerUpsCreated++;
                    powerUpsToActivate.push({ x: randomPos.x, y: randomPos.y, type: powerUpType });
                }
            }
        }

        for (const match of matches) {
            this.board[match.x][match.y] = null;
        }

        // Update task progress for match_fruits
        if (this.currentTask === 'match_fruits') {
            this.taskProgress += matches.length;
            this.updateTaskProgress();
        }

        // NEW: Enhanced scoring with combo system
        const baseScore = matches.length * 10;
        const comboBonus = Math.floor(baseScore * (this.comboMultiplier - 1) * 0.5);
        const totalScore = baseScore + comboBonus;

        this.score += totalScore;

        if (bombsCreated > 0) {
            this.score += bombsCreated * 50 * this.comboMultiplier;
            this.playSound('bomb-created');
        }

        if (powerUpsCreated > 0) {
            this.score += powerUpsCreated * 100 * this.comboMultiplier;
            this.playSound('powerup-created');
        }

        this.playSound('match');

        // NEW: Enhanced game messages with combo info
        let message = `+${totalScore} points!`;
        if (this.combo > 1) {
            message += ` Combo x${this.comboMultiplier}!`;
        }
        if (bombsCreated > 0) {
            message += ` Bomb created and exploded!`;
        }
        if (powerUpsCreated > 0) {
            message += ` Power-up created!`;
        }

        this.gameMessage(message);

        // NEW: Check for combo achievements
        if (this.combo >= 5 && !this.achievements.combo5) {
            this.achievements.combo5 = true;
            this.showAchievement('Combo Master! 🔥', '5x Combo achieved!');
        }
        if (this.combo >= 10 && !this.achievements.combo10) {
            this.achievements.combo10 = true;
            this.showAchievement('Combo Legend! 👑', '10x Combo achieved!');
        }

        // NEW: Update game statistics
        this.updateGameStats(matches.length, bombsCreated, powerUpsCreated);

        // NEW: Check daily challenge completion
        this.checkDailyChallenge();

        // NEW: Check for Mega Match
        if (this.checkMegaMatch(matches)) {
            // Trigger chain reaction for mega match
            setTimeout(() => {
                this.triggerChainReaction();
            }, 1000);
        }

        // FIXED: Update UI immediately after score changes
        this.updateUI();

        // DEBUG: Log score update
        console.log('Score updated in handleMatches:', {
            score: this.score,
            matches: matches.length,
            bombsCreated: bombsCreated,
            powerUpsCreated: powerUpsCreated,
            combo: this.combo
        });

        setTimeout(() => {
            this.dropTiles();
            this.renderBoard();

            // Now explode all created bombs
            if (bombsToExplode.length > 0) {
                setTimeout(() => {
                    for (const bomb of bombsToExplode) {
                        this.activateBomb(bomb.x, bomb.y);
                    }
                }, 100);
            }

            // NEW: Activate power-ups
            if (powerUpsToActivate.length > 0) {
                setTimeout(() => {
                    for (const powerUp of powerUpsToActivate) {
                        this.activatePowerUp(powerUp.x, powerUp.y, powerUp.type);
                    }
                }, 200);
            }

            setTimeout(() => {
                const newMatches = this.findMatches();
                if (newMatches.length > 0) {
                    this.handleMatches(newMatches);
                } else {
                    // NEW: Reset combo when no more matches
                    this.combo = 0;
                    this.comboMultiplier = 1;
                    this.checkLevelComplete();
                }
            }, 300);
        }, 300);
    }

    groupMatches(matches) {
        const groups = [];
        const visited = new Set();

        for (const match of matches) {
            if (visited.has(`${match.x},${match.y}`)) continue;

            const group = [];
            const queue = [match];

            while (queue.length > 0) {
                const current = queue.shift();
                const key = `${current.x},${current.y}`;

                if (visited.has(key)) continue;
                visited.add(key);
                group.push(current);

                const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
                for (const [dx, dy] of directions) {
                    const nx = current.x + dx;
                    const ny = current.y + dy;
                    const neighborKey = `${nx},${ny}`;

                    if (nx >= 0 && nx < this.boardSize && ny >= 0 && ny < this.boardSize &&
                        !visited.has(neighborKey) && matches.some(m => m.x === nx && m.y === ny)) {
                        queue.push({ x: nx, y: ny });
                    }
                }
            }

            if (group.length > 0) {
                groups.push(group);
            }
        }

        return groups;
    }

    activateBomb(row, col) {
        if (!this.board[row][col] || !this.board[row][col].startsWith('bomb')) return;

        const bombLevel = parseInt(this.board[row][col].replace('bomb', '')) || 1;
        const radius = Math.max(1, bombLevel);

        this.playSound('bomb-explode');
        this.gameMessage(`Bomb level ${bombLevel} exploded!`);

        // Update task progress for clear_bombs
        if (this.currentTask === 'clear_bombs') {
            this.taskProgress++;
            this.updateTaskProgress();
        }

        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                const nx = row + dx;
                const ny = col + dy;

                if (nx >= 0 && nx < this.boardSize && ny >= 0 && ny < this.boardSize) {
                    const tile = document.querySelector(`[data-row="${nx}"][data-col="${ny}"]`);
                    if (tile) {
                        tile.classList.add('fire-blast');
                    }
                }
            }
        }

        setTimeout(() => {
            let cleared = 0;
            for (let dx = -radius; dx <= radius; dx++) {
                for (let dy = -radius; dy <= radius; dy++) {
                    const nx = row + dx;
                    const ny = col + dy;

                    if (nx >= 0 && nx < this.boardSize && ny >= 0 && ny < this.boardSize) {
                        if (this.board[nx][ny] !== null) {
                            this.board[nx][ny] = null;
                            cleared++;
                        }
                    }
                }
            }

            this.board[row][col] = null;
            cleared++;

            this.score += cleared * 15;
            this.gameMessage(`+${cleared * 15} points from explosion!`);

            this.dropTiles();
            this.renderBoard();

            setTimeout(() => {
                const newMatches = this.findMatches();
                if (newMatches.length > 0) {
                    this.handleMatches(newMatches);
                } else {
                    this.checkLevelComplete();
                }
            }, 300);
        }, 500);
    }

    updateTaskProgress() {
        document.getElementById('target-score').textContent = `${this.taskProgress}/${this.taskTarget}`;

        if (this.taskProgress >= this.taskTarget) {
            this.levelComplete();
        }
    }

    dropTiles() {
        for (let col = 0; col < this.boardSize; col++) {
            const column = [];
            for (let row = 0; row < this.boardSize; row++) {
                if (this.board[row][col] !== null) {
                    column.push(this.board[row][col]);
                }
            }

            while (column.length < this.boardSize) {
                column.unshift(this.getRandomFruit());
            }

            for (let row = 0; row < this.boardSize; row++) {
                this.board[row][col] = column[row];
            }
        }
    }

    shuffleBoard() {
        if (!this.isGameRunning || this.isPaused) return;

        this.gameMessage('Shuffling board...');
        this.playSound('shuffle');

        const tiles = [];
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] !== null) {
                    tiles.push(this.board[i][j]);
                }
            }
        }

        for (let i = tiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
        }

        let tileIndex = 0;
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] !== null) {
                    this.board[i][j] = tiles[tileIndex++];
                }
            }
        }

        this.renderBoard();
        this.gameMessage('Board shuffled!');
    }

    showHint() {
        if (!this.isGameRunning || this.isPaused) return;

        const hint = this.findHintMove();
        if (hint) {
            this.gameMessage('Try this move!');
            const tile = document.querySelector(`[data-row="${hint.from.row}"][data-col="${hint.from.col}"]`);
            if (tile) {
                tile.classList.add('hint');
                setTimeout(() => tile.classList.remove('hint'), 2000);
            }
        } else {
            this.gameMessage('No hints available. Try shuffling!');
        }
    }

    findHintMove() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];

                for (const [dx, dy] of directions) {
                    const ni = i + dx;
                    const nj = j + dy;

                    if (ni >= 0 && ni < this.boardSize && nj >= 0 && nj < this.boardSize) {
                        const temp = this.board[i][j];
                        this.board[i][j] = this.board[ni][nj];
                        this.board[ni][nj] = temp;

                        const matches = this.findMatches();

                        this.board[i][j] = this.board[ni][nj];
                        this.board[ni][nj] = temp;

                        if (matches.length > 0) {
                            return {
                                from: { row: i, col: j },
                                to: { row: ni, col: nj }
                            };
                        }
                    }
                }
            }
        }
        return null;
    }

    checkLevelComplete() {
        // Check if task is completed
        if (this.taskProgress >= this.taskTarget) {
            this.levelComplete();
            return;
        }

        // Check if moves are exhausted
        if (this.moves >= this.levelConfigs[this.level - 1].maxMoves) {
            this.gameOver();
            return;
        }

        // Check if score target is met (for score-based levels)
        if (this.currentTask === 'score_points' && this.score >= this.taskTarget) {
            this.levelComplete();
            return;
        }
    }

    levelComplete() {
        this.isGameRunning = false;
        this.playSound('level-complete');

        const message = `Level ${this.level} Complete! Task: ${this.getTaskDescription()}`;
        document.getElementById('level-complete-message').textContent = message;
        document.getElementById('level-complete').style.display = 'flex';

        this.gameMessage(`Level ${this.level} Complete! 🎉`);
    }

    nextLevel() {
        document.getElementById('level-complete').style.display = 'none';

        this.level++;
        if (this.level > 500) {
            this.gameMessage('Congratulations! You completed all 500 levels! 🏆');
            this.showStartScreen();
            return;
        }

        // Set up task for new level
        this.setupLevelTask();
        this.score = 0;
        this.moves = 0;
        this.isGameRunning = true;

        this.initBoard();
        this.renderBoard();
        this.updateUI();

        this.gameMessage(this.getTaskDescription());
        this.playSound('next-level');
    }

    gameOver() {
        this.isGameRunning = false;
        this.playSound('game-over');

        const message = `Game Over! Level: ${this.level}, Task: ${this.getTaskDescription()}`;
        document.getElementById('game-over-message').textContent = message;
        document.getElementById('game-over').style.display = 'flex';

        this.gameMessage('Game Over! Try again!');
    }

    resetGame() {
        document.getElementById('game-over').style.display = 'none';
        document.getElementById('level-complete').style.display = 'none';

        this.startGame();
    }

    togglePause() {
        if (!this.isGameRunning) return;

        this.isPaused = !this.isPaused;
        const pauseBtn = document.getElementById('pause-game');

        if (this.isPaused) {
            pauseBtn.textContent = '▶️ Resume';
            this.gameMessage('Game Paused');
        } else {
            pauseBtn.textContent = '⏸️ Pause';
            this.gameMessage('Game Resumed');
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        const muteBtn = document.getElementById('mute-btn');

        if (this.isMuted) {
            muteBtn.textContent = '🔇 Muted';
        } else {
            muteBtn.textContent = '🔊 Sound';
        }
    }

    // NEW: Force refresh UI method
    forceRefreshUI() {
        // Force a re-render of the board
        this.renderBoard();

        // Update UI with current values
        this.updateUI();

        // Force browser reflow
        const gameBoard = document.getElementById('game-board');
        if (gameBoard) {
            gameBoard.style.display = 'none';
            gameBoard.offsetHeight; // Force reflow
            gameBoard.style.display = 'grid';
        }
    }

    updateUI() {
        // Check if game interface is visible
        const gameInterface = document.getElementById('game-interface');
        if (!gameInterface || gameInterface.style.display === 'none') {
            console.log('Game interface not visible, skipping UI update');
            return;
        }

        // FIXED: Ensure all elements exist before updating
        const levelElement = document.getElementById('level-number');
        const scoreElement = document.getElementById('current-score');
        const movesElement = document.getElementById('move-count');
        const targetElement = document.getElementById('target-score');

        // DEBUG: Check if elements exist
        console.log('UI Elements found:', {
            levelElement: !!levelElement,
            scoreElement: !!scoreElement,
            movesElement: !!movesElement,
            targetElement: !!targetElement
        });

        if (levelElement) levelElement.textContent = this.level;
        if (scoreElement) scoreElement.textContent = this.score;
        if (movesElement) movesElement.textContent = this.moves;

        // Update task display
        if (targetElement) {
            const targetLabel = targetElement.previousElementSibling;
            if (targetLabel) {
                targetLabel.textContent = this.getTaskLabel();
            }
            targetElement.textContent = `${this.taskProgress}/${this.taskTarget}`;
        }

        // NEW: Update combo display
        const comboValue = document.querySelector('.combo-value');
        if (comboValue) {
            comboValue.textContent = `x${this.comboMultiplier}`;
        }

        // NEW: Update power-up counts
        const rocketCount = document.getElementById('rocket-count');
        const lightningCount = document.getElementById('lightning-count');
        const rainbowCount = document.getElementById('rainbow-count');

        if (rocketCount) {
            const countElement = rocketCount.querySelector('.power-up-count');
            if (countElement) countElement.textContent = this.powerUps.rocket;
        }
        if (lightningCount) {
            const countElement = lightningCount.querySelector('.power-up-count');
            if (countElement) countElement.textContent = this.powerUps.lightning;
        }
        if (rainbowCount) {
            const countElement = rainbowCount.querySelector('.power-up-count');
            if (countElement) countElement.textContent = this.powerUps.rainbow;
        }

        // NEW: Check for score achievements
        if (this.score >= 1000 && !this.achievements.score1000) {
            this.achievements.score1000 = true;
            this.showAchievement('Score Master! 💯', 'You scored 1000+ points!');
        }
        if (this.score >= 10000 && !this.achievements.score10000) {
            this.achievements.score10000 = true;
            this.showAchievement('Score Legend! 👑', 'You scored 10000+ points!');
        }

        // DEBUG: Log UI update
        console.log('UI Updated:', {
            level: this.level,
            score: this.score,
            moves: this.moves,
            taskProgress: this.taskProgress,
            taskTarget: this.taskTarget
        });
    }

    gameMessage(message) {
        const messageDiv = document.getElementById('game-message');
        messageDiv.textContent = message;

        setTimeout(() => {
            if (messageDiv.textContent === message) {
                messageDiv.textContent = '';
            }
        }, 3000);
    }

    updateBoardSize() {
        const gameBoard = document.getElementById('game-board');
        const containerWidth = gameBoard.parentElement.offsetWidth;
        const maxSize = Math.min(containerWidth - 40, window.innerHeight * 0.6);
        const tileSize = Math.floor(maxSize / this.boardSize);

        gameBoard.style.width = `${tileSize * this.boardSize}px`;
        gameBoard.style.height = `${tileSize * this.boardSize}px`;
        gameBoard.style.gridTemplateColumns = `repeat(${this.boardSize}, ${tileSize}px)`;
        gameBoard.style.gridTemplateRows = `repeat(${this.boardSize}, ${tileSize}px)`;
    }

    playSound(type) {
        if (this.isMuted) return;

        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        let frequency = 440;
        let duration = 0.1;

        switch (type) {
            case 'start': frequency = 523.25; duration = 0.3; break;
            case 'match': frequency = 659.25; duration = 0.2; break;
            case 'bomb-explode': frequency = 110; duration = 0.5; break;
            case 'bomb-created': frequency = 880; duration = 0.3; break;
            case 'level-complete': frequency = 1046.50; duration = 0.5; break;
            case 'game-over': frequency = 220; duration = 0.8; break;
            case 'swap': frequency = 330; duration = 0.1; break;
            case 'shuffle': frequency = 440; duration = 0.2; break;
            case 'next-level': frequency = 659.25; duration = 0.4; break;
            case 'powerup-created': frequency = 740; duration = 0.3; break;
            case 'mega-match': frequency = 880; duration = 0.8; break; // NEW: Mega match sound
        }

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    }

    saveGame() {
        const gameState = {
            level: this.level,
            score: this.score,
            moves: this.moves,
            currentTask: this.currentTask,
            taskProgress: this.taskProgress,
            taskTarget: this.taskTarget,
            board: this.board
        };

        localStorage.setItem('candyCrushSave', JSON.stringify(gameState));
        this.gameMessage('Game saved!');
    }

    loadGame() {
        const saved = localStorage.getItem('candyCrushSave');
        if (saved) {
            try {
                const gameState = JSON.parse(saved);
                this.level = gameState.level;
                this.score = gameState.score;
                this.moves = gameState.moves;
                this.currentTask = gameState.currentTask;
                this.taskProgress = gameState.taskProgress;
                this.taskTarget = gameState.taskTarget;
                this.board = gameState.board;

                this.updateUI();
                this.renderBoard();
                this.gameMessage('Game loaded!');
            } catch (e) {
                this.gameMessage('Error loading game!');
            }
        } else {
            this.gameMessage('No saved game found!');
        }
    }

    loadHighScore() {
        const saved = localStorage.getItem('candyCrushHighScore');
        if (saved) {
            try {
                const highScore = JSON.parse(saved);
            } catch (e) {
                // Ignore error
            }
        }
    }

    // NEW: Power-up creation logic
    getRandomPowerUp() {
        const powerUpTypes = ['rocket', 'lightning', 'rainbow'];
        const chance = Math.random();

        if (chance < 0.3) return 'rocket'; // 30% chance for rocket
        if (chance < 0.6) return 'lightning'; // 30% chance for lightning
        return 'rainbow'; // 40% chance for rainbow
    }

    // NEW: Power-up activation logic
    activatePowerUp(row, col, type) {
        if (!this.board[row][col] || !this.board[row][col].startsWith('powerup')) return;

        this.playSound('powerup-activated');
        this.gameMessage(`Power-up activated: ${this.powerUpEmojis[type]}`);

        switch (type) {
            case 'rocket':
                this.powerUps.rocket++;
                this.showAchievement('Rocket Power! 🚀', 'You got a Rocket Power-up!');
                break;
            case 'lightning':
                this.powerUps.lightning++;
                this.showAchievement('Lightning Power! ⚡', 'You got a Lightning Power-up!');
                break;
            case 'rainbow':
                this.powerUps.rainbow++;
                this.showAchievement('Rainbow Power! 🌈', 'You got a Rainbow Power-up!');
                break;
        }

        this.board[row][col] = null;
        this.renderBoard();

        // NEW: Power-up effects (e.g., increase moves, clear bombs, etc.)
        // This is a placeholder. In a real game, you'd apply specific effects here.
        // For now, we just show a message.
    }

    // NEW: Achievement system
    showAchievement(title, description) {
        const achievementModal = document.getElementById('achievement-modal');
        const achievementTitle = document.getElementById('achievement-title');
        const achievementDescription = document.getElementById('achievement-description');

        achievementTitle.textContent = title;
        achievementDescription.textContent = description;
        achievementModal.style.display = 'flex';

        setTimeout(() => {
            achievementModal.style.display = 'none';
        }, 3000);
    }

    // NEW: Special events system
    triggerSpecialEvent() {
        const events = ['doublePoints', 'unlimitedMoves', 'bombRain'];
        const randomEvent = events[Math.floor(Math.random() * events.length)];

        this.specialEvents[randomEvent] = true;

        switch (randomEvent) {
            case 'doublePoints':
                this.gameMessage('🎉 DOUBLE POINTS EVENT! All matches worth 2x!');
                setTimeout(() => this.specialEvents.doublePoints = false, 30000); // 30 seconds
                break;
            case 'unlimitedMoves':
                this.gameMessage('🎉 UNLIMITED MOVES EVENT! Move freely for 20 seconds!');
                setTimeout(() => this.specialEvents.unlimitedMoves = false, 20000); // 20 seconds
                break;
            case 'bombRain':
                this.gameMessage('🎉 BOMB RAIN EVENT! Bombs falling from sky!');
                this.createRandomBombs(3);
                setTimeout(() => this.specialEvents.bombRain = false, 25000); // 25 seconds
                break;
        }
    }

    // NEW: Create random bombs for bomb rain event
    createRandomBombs(count) {
        for (let i = 0; i < count; i++) {
            const row = Math.floor(Math.random() * this.boardSize);
            const col = Math.floor(Math.random() * this.boardSize);
            const bombLevel = Math.floor(Math.random() * 3) + 1;

            if (this.board[row][col] && !this.board[row][col].startsWith('bomb')) {
                this.board[row][col] = `bomb${bombLevel}`;
            }
        }
        this.renderBoard();
    }

    // NEW: Daily challenge system
    generateDailyChallenge() {
        const challenges = [
            { type: 'score', target: 500, description: 'Score 500 points in one game', reward: 100 },
            { type: 'matches', target: 20, description: 'Make 20 matches in one game', reward: 150 },
            { type: 'bombs', target: 5, description: 'Create 5 bombs in one game', reward: 200 },
            { type: 'combo', target: 8, description: 'Achieve 8x combo in one game', reward: 300 }
        ];

        const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)];
        this.dailyChallenges.current = randomChallenge;
        this.dailyChallenges.completed = false;

        this.gameMessage(`📅 Daily Challenge: ${randomChallenge.description}`);
    }

    // NEW: Check daily challenge completion
    checkDailyChallenge() {
        if (!this.dailyChallenges.current || this.dailyChallenges.completed) return;

        const challenge = this.dailyChallenges.current;
        let completed = false;

        switch (challenge.type) {
            case 'score':
                completed = this.score >= challenge.target;
                break;
            case 'matches':
                completed = this.gameStats.totalMatches >= challenge.target;
                break;
            case 'bombs':
                completed = this.gameStats.totalBombs >= challenge.target;
                break;
            case 'combo':
                completed = this.combo >= challenge.target;
                break;
        }

        if (completed) {
            this.dailyChallenges.completed = true;
            this.score += challenge.reward;
            this.showAchievement('Daily Challenge Complete! 🏆', `Reward: +${challenge.reward} points!`);
            this.updateUI();
        }
    }

    // NEW: Enhanced game statistics tracking
    updateGameStats(matches, bombs, powerUps) {
        this.gameStats.totalMatches += matches;
        this.gameStats.totalBombs += bombs;
        this.gameStats.totalPowerUps += powerUps;

        if (this.combo > this.gameStats.bestCombo) {
            this.gameStats.bestCombo = this.combo;
        }
    }

    // NEW: Mega Match system for spectacular chain reactions
    checkMegaMatch(matches) {
        if (matches.length >= 8) {
            this.gameMessage('🌟 MEGA MATCH! 🌟 Spectacular chain reaction!');
            this.playSound('mega-match');

            // Create multiple power-ups
            for (let i = 0; i < 3; i++) {
                const randomRow = Math.floor(Math.random() * this.boardSize);
                const randomCol = Math.floor(Math.random() * this.boardSize);
                const powerUpType = this.getRandomPowerUp();

                if (this.board[randomRow][randomCol] && !this.board[randomRow][randomCol].startsWith('powerup')) {
                    this.board[randomRow][randomCol] = `powerup_${powerUpType}`;
                }
            }

            // Bonus points for mega match
            this.score += 500;

            // Show special achievement
            this.showAchievement('Mega Match Master! 🌟', '8+ fruits matched! +500 bonus points!');

            return true;
        }
        return false;
    }

    // NEW: Chain reaction system
    triggerChainReaction() {
        let chainCount = 0;
        const maxChains = 5;

        const chainReaction = () => {
            if (chainCount >= maxChains) return;

            chainCount++;
            this.gameMessage(`🔥 Chain Reaction ${chainCount}! 🔥`);

            // Create random explosions
            for (let i = 0; i < 2; i++) {
                const row = Math.floor(Math.random() * this.boardSize);
                const col = Math.floor(Math.random() * this.boardSize);

                if (this.board[row][col] && !this.board[row][col].startsWith('bomb')) {
                    this.board[row][col] = `bomb${Math.floor(Math.random() * 3) + 1}`;
                }
            }

            this.renderBoard();

            // Continue chain reaction
            setTimeout(() => {
                if (Math.random() < 0.7) { // 70% chance to continue
                    chainReaction();
                }
            }, 800);
        };

        chainReaction();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CandyCrushGame();
});
