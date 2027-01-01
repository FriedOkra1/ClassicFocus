
import { useTimerStore } from '../../lib/store';
import { ClassicWindow } from '../ui/ClassicWindow';

function getDayName(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function SessionLogViewer() {
  const { showLogs, setShowLogs, getWeeklySummary } = useTimerStore();

  if (!showLogs) return null;

  const summary = getWeeklySummary();

  return (
    <ClassicWindow title="ClassicFocus - Work Log" onClose={() => setShowLogs(false)} width="600px">
      <div className="space-y-6">
        {/* Summary */}
        <div className="mac-fieldset">
          <div className="mac-fieldset-legend">Summary</div>
          <div className="space-y-2">
            <div>This Week: {summary.totalSessions} sessions</div>
            <div>Total Focus: {summary.totalMinutes.toFixed(1)} minutes</div>
          </div>
        </div>

        {/* Streak */}
        <div className="mac-fieldset">
          <div className="mac-fieldset-legend">Streak</div>
          <div className="space-y-2">
            <div>Current: {summary.streak.current} days</div>
            <div>Best: {summary.streak.max} days</div>
          </div>
        </div>

        {/* Weekly Overview */}
        {summary.dailyData.length > 0 && (
          <div className="mac-fieldset">
            <div className="mac-fieldset-legend">Weekly Overview</div>
            <div className="space-y-2">
              {summary.dailyData.map((day) => (
                <div key={day.date}>
                  {getDayName(day.date)}: {'▓'.repeat(Math.min(20, day.sessions))} {day.sessions}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ClassicWindow>
  );
}
