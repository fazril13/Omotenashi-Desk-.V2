import { useEffect, useRef } from 'react';
import { useGameStore } from './store/gameStore';
import { TitleScreen } from './components/TitleScreen';
import { VisualNovelScene } from './components/VisualNovelScene';
import { PMSGameplay } from './components/PMSGameplay';
import { ShiftSummary } from './components/ShiftSummary';
import { EndingScene } from './components/EndingScene';

export default function App() {
  const {
    state,
    audioSettings,
    startNewGame,
    continueGame,
    selectDay,
    advancePhase,
    applyRouteDelta,
    updateAudioSettings,
    goToTitle,
    unlockCG,
    unlockEnding,
    resetAllProgress,
    autoStartFromQuery,
  } = useGameStore();

  const didCheckAutostart = useRef(false);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = state.phase === 'title' ? 'title' : 'playing';
  }, [state.phase]);

  // Optional ?autostart=1 entry point for direct testing into active phase
  useEffect(() => {
    if (didCheckAutostart.current) return;
    didCheckAutostart.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      autoStartFromQuery();
    }
  }, [autoStartFromQuery]);

  if (state.phase === 'title') {
    return (
      <TitleScreen
        state={state}
        onContinue={continueGame}
        onNewGame={startNewGame}
        onSelectDay={selectDay}
        onResetAll={resetAllProgress}
      />
    );
  }

  if (state.phase === 'story') {
    return (
      <VisualNovelScene
        state={state}
        audioSettings={audioSettings}
        onUpdateAudioSettings={updateAudioSettings}
        onApplyRouteDelta={applyRouteDelta}
        onUnlockCG={unlockCG}
        onAdvance={() => advancePhase()}
        onBackToTitle={goToTitle}
      />
    );
  }

  if (state.phase === 'pms') {
    return (
      <PMSGameplay
        state={state}
        onFinishShift={(breakdown) => advancePhase(breakdown.rating, breakdown)}
        onBackToTitle={goToTitle}
      />
    );
  }

  if (state.phase === 'summary') {
    return (
      <ShiftSummary
        state={state}
        onContinue={() => advancePhase()}
        onBackToTitle={goToTitle}
      />
    );
  }

  return (
    <EndingScene
      state={state}
      audioSettings={audioSettings}
      onUpdateAudioSettings={updateAudioSettings}
      onApplyRouteDelta={applyRouteDelta}
      onUnlockCG={unlockCG}
      onUnlockEnding={unlockEnding}
      onBackToTitle={goToTitle}
    />
  );
}
