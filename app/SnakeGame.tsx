"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);

  // 生成随机食物位置
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // 确保食物不在蛇身上
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // 初始化食物
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  // 处理键盘输入
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 防止方向键滚动页面
      if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'Spacebar') {
        // 空格键暂停/继续
        setIsPaused(prev => !prev);
        return;
      }

      if (gameOverRef.current || isPausedRef.current) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    // 使用 capture 阶段以确保捕获所有按键事件
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  // 更新引用
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
    isPausedRef.current = isPaused;
  }, [direction, gameOver, isPaused]);

  // 游戏主循环
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // 根据方向移动蛇头
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // 检查边界碰撞
        if (
          head.x < 0 || 
          head.x >= GRID_SIZE || 
          head.y < 0 || 
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        // 检查自身碰撞
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
          // 生成新的食物
          setFood(generateFood());
          // 增加分数
          setScore(prev => prev + 10);
          // 提高速度（但不超过最小值）
          if (speed > 50) {
            setSpeed(prev => prev - 5);
          }
        } else {
          // 如果没吃到食物，移除尾部
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, generateFood, speed]);

  // 重置游戏
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setScore(0);
    setIsPaused(false);
    isPausedRef.current = false;
    setSpeed(INITIAL_SPEED);
  };

  // 移动控制按钮
  const handleDirectionChange = (newDirection: Direction) => {
    if (
      (newDirection === 'UP' && directionRef.current !== 'DOWN') ||
      (newDirection === 'DOWN' && directionRef.current !== 'UP') ||
      (newDirection === 'LEFT' && directionRef.current !== 'RIGHT') ||
      (newDirection === 'RIGHT' && directionRef.current !== 'LEFT')
    ) {
      setDirection(newDirection);
      directionRef.current = newDirection;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 to-indigo-800 text-white p-2 sm:p-4">
      <h1 className="text-3xl sm:text-4xl font-bold mb-2 sm:mb-4 text-yellow-300 text-center">贪吃蛇游戏</h1>
      
      <div className="mb-2 sm:mb-4 w-full max-w-md flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="text-lg sm:text-xl font-semibold text-center">得分: <span className="text-yellow-300">{score}</span></div>
        <div className="flex space-x-2">
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-sm sm:text-base"
          >
            {isPaused ? '继续' : '暂停'}
          </button>
          <button 
            onClick={resetGame}
            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm sm:text-base"
          >
            重置
          </button>
        </div>
      </div>

      {/* 游戏区域 */}
      <div 
        className="relative bg-gray-900 border-4 border-indigo-600 rounded-lg shadow-xl overflow-hidden max-w-full"
        style={{ 
          width: GRID_SIZE * CELL_SIZE, 
          height: GRID_SIZE * CELL_SIZE,
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
        }}
      >
        {/* 蛇 */}
        {snake.map((segment, index) => (
          <div
            key={index}
            className={`absolute ${index === 0 ? 'bg-green-500' : 'bg-green-400'} rounded-sm transition-all duration-75 ease-linear`}
            style={{
              width: CELL_SIZE - 1,
              height: CELL_SIZE - 1,
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              zIndex: 10 - index, // 让蛇头显示在最顶层
            }}
          />
        ))}

        {/* 食物 */}
        <div
          className="absolute bg-red-500 rounded-full animate-pulse transition-all duration-100 ease-linear"
          style={{
            width: CELL_SIZE - 2,
            height: CELL_SIZE - 2,
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
          }}
        />

        {/* 游戏结束覆盖层 */}
        {gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center z-20">
            <div className="text-center p-4">
              <h2 className="text-3xl font-bold text-red-500 mb-2">游戏结束!</h2>
              <p className="text-xl mb-4">最终得分: {score}</p>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 transition-colors"
              >
                重新开始
              </button>
            </div>
          </div>
        )}

        {/* 暂停覆盖层 */}
        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-yellow-300">已暂停</h2>
              <p className="text-lg mt-2">按空格键或点击继续按钮继续游戏</p>
            </div>
          </div>
        )}
      </div>

      {/* 移动端控制按钮 */}
      <div className="mt-8 md:hidden">
        <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
          <div></div>
          <button
            onClick={() => handleDirectionChange('UP')}
            className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center"
            aria-label="向上"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <div></div>
          
          <button
            onClick={() => handleDirectionChange('LEFT')}
            className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center"
            aria-label="向左"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div></div>
          <button
            onClick={() => handleDirectionChange('RIGHT')}
            className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center"
            aria-label="向右"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          
          <div></div>
          <button
            onClick={() => handleDirectionChange('DOWN')}
            className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center"
            aria-label="向下"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div></div>
        </div>
      </div>

      {/* 游戏说明 */}
      <div className="mt-4 sm:mt-8 text-center text-gray-300 max-w-md bg-gray-800 bg-opacity-50 p-3 sm:p-4 rounded-lg">
        <p className="mb-1 sm:mb-2 text-sm sm:text-base">使用 <span className="font-bold">方向键</span> 或 <span className="font-bold">WASD</span> 控制蛇的移动</p>
        <p className="text-sm sm:text-base">按 <span className="font-bold">空格键</span> 暂停/继续游戏</p>
      </div>
    </div>
  );
};

export default SnakeGame;