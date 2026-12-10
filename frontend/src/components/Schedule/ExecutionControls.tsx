
import { useEffect, useRef, useState } from 'react';

type ExecutionControlsProps = {
  completedSteps: number;
  totalSteps: number;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
};

function ExecutionControls({
  completedSteps,
  totalSteps,
  onNext,
  onPrevious,
  onReset,
}: ExecutionControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep execution progress within valid boundaries.
  const safeTotalSteps =
    Number.isFinite(totalSteps) && totalSteps > 0
      ? Math.trunc(totalSteps)
      : 0;

  const safeCompletedSteps = Number.isFinite(completedSteps)
    ? Math.min(
        Math.max(Math.trunc(completedSteps), 0),
        safeTotalSteps,
      )
    : 0;

  const canGoPrevious = safeCompletedSteps > 0;
  const canGoNext = safeCompletedSteps < safeTotalSteps;

  const stopPlaying = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setIsPlaying(false);
  };

  // Automatically execute one operation every second.
  useEffect(() => {
    if (!isPlaying || !canGoNext) {
      return;
    }

    intervalRef.current = setInterval(() => {
      onNext();
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, canGoNext, onNext]);

  // Stop playback when the schedule finishes.
  useEffect(() => {
    if (!canGoNext && isPlaying) {
      stopPlaying();
    }
  }, [canGoNext, isPlaying]);

  // Stop playback when this component is removed.
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const handleNext = () => {
    if (!canGoNext) return;

    stopPlaying();
    onNext();
  };

  const handlePrevious = () => {
    if (!canGoPrevious) return;

    stopPlaying();
    onPrevious();
  };

  const handleReset = () => {
    stopPlaying();
    onReset();
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopPlaying();
      return;
    }

    if (canGoNext) {
      setIsPlaying(true);
    }
  };

  return (
    <div className="execution-controls">
      <button
        type="button"
        onClick={handlePrevious}
        disabled={!canGoPrevious}
      >
        Previous
      </button>

      <button
        type="button"
        onClick={handlePlayPause}
        disabled={!canGoNext && !isPlaying}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>

      <button
        type="button"
        onClick={handleNext}
        disabled={!canGoNext}
      >
        Next
      </button>

      <button
        type="button"
        onClick={handleReset}
        disabled={safeCompletedSteps === 0 && !isPlaying}
      >
        Reset
      </button>
    </div>
  );
}

export default ExecutionControls;
