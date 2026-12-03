import './GameOverlay.css';

interface GameOverlayProps {
  type: 'win' | 'lose';
  onNewGame: () => void;
  onContinue?: () => void;
}

export function GameOverlay({ type, onNewGame, onContinue }: GameOverlayProps) {
  return (
    <div className={`game-overlay ${type}`}>
      <div className="overlay-content">
        {type === 'win' ? (
          <>
            <h2 className="overlay-title">🎉 恭喜你！</h2>
            <p className="overlay-message">你成功合成了 2048！</p>
            <div className="overlay-buttons">
              {onContinue && (
                <button className="btn btn-continue" onClick={onContinue}>
                  继续挑战
                </button>
              )}
              <button className="btn btn-new-game" onClick={onNewGame}>
                重新开始
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="overlay-title">游戏结束</h2>
            <p className="overlay-message">没有可移动的方块了</p>
            <div className="overlay-buttons">
              <button className="btn btn-new-game" onClick={onNewGame}>
                再来一局
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
