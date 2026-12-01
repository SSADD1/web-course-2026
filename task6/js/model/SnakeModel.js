export class SnakeModel {
  constructor() {
    this.columns = 20;
    this.rows = 20;
    this.cellSize = 30;
    this.moveInterval = 150;
    this.reset();
  }

  reset() {
    const x = Math.floor(this.columns / 2);
    const y = Math.floor(this.rows / 2);
    this.snake = [{ x, y }, { x: x - 1, y }, { x: x - 2, y }];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.apple = null;
    this.score = 0;
    this.gameOver = false;
    this.started = false;
    this.won = false;
    this.spawnApple();
  }

  setDirection(direction) {
    if (direction.x === -this.direction.x && direction.y === -this.direction.y) return;
    this.nextDirection = direction;
  }

  spawnApple() {
    const freeCells = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.columns; x++) {
        if (!this.snake.some(part => part.x === x && part.y === y)) freeCells.push({ x, y });
      }
    }
    if (freeCells.length === 0) {
      this.apple = null;
      this.won = true;
      this.gameOver = true;
      return;
    }
    this.apple = freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  update() {
    if (this.gameOver || !this.started) return;

    this.direction = this.nextDirection;

    let head = this.snake[0];

    let nextHead = {
        x: head.x + this.direction.x,
        y: head.y + this.direction.y
    };

    // Проверяем столкновение со стеной
    const hitWall =
        nextHead.x < 0 ||
        nextHead.x >= this.columns ||
        nextHead.y < 0 ||
        nextHead.y >= this.rows;

    // Разворот змейки через хвост
    if (hitWall) {
        this.snake.reverse();

        head = this.snake[0];

        // Определяем направление от хвоста наружу
        if (this.snake.length > 1) {
            const second = this.snake[1];

            this.direction = {
                x: head.x - second.x,
                y: head.y - second.y
            };
        } else {
            this.direction = {
                x: -this.direction.x,
                y: -this.direction.y
            };
        }

        this.nextDirection = this.direction;

        nextHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
    }

    // Проверяем границы поля
    if (
        nextHead.x < 0 ||
        nextHead.x >= this.columns ||
        nextHead.y < 0 ||
        nextHead.y >= this.rows
    ) {
        this.gameOver = true;
        return;
    }

    // Проверяем яблоко
    const eating = this.apple &&
        nextHead.x === this.apple.x &&
        nextHead.y === this.apple.y;

    // Проверяем столкновение с телом
    const bodyToCheck = eating
        ? this.snake
        : this.snake.slice(0, -1);

    const hitSelf = bodyToCheck.some(part =>
        part.x === nextHead.x && part.y === nextHead.y
    );

    if (hitSelf) {
        this.gameOver = true;
        return;
    }

    this.snake.unshift(nextHead);

    if (eating) {
        this.score++;
        this.spawnApple();
    } else {
        this.snake.pop();
    }
}
}
