import React, { useState, useMemo } from 'react';
import { getActivityStreaks } from '../utils/wpm';

const DAYS_IN_GRID = 371;
const COLS = 53;
const DAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

function getIntensityClass(tests) {
  if (!tests || tests === 0) return 'cell-0';
  if (tests === 1) return 'cell-1';
  if (tests <= 3) return 'cell-2';
  if (tests <= 6) return 'cell-3';
  return 'cell-4';
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ActivityHeatmap({ activityData = {} }) {
  const [tooltip, setTooltip] = useState(null);

  const { cells, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    startDate.setDate(today.getDate() - DAYS_IN_GRID + 1);
    const dayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - dayOfWeek);

    const allCells = [];
    const months = [];
    let lastMonth = -1;

    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < 7; row++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + col * 7 + row);
        const dateStr = d.toISOString().slice(0, 10);
        const isFuture = d > today;
        const info = activityData[dateStr];

        if (row === 0 && d.getMonth() !== lastMonth && !isFuture) {
          lastMonth = d.getMonth();
          months.push({ col, label: d.toLocaleDateString('en-US', { month: 'short' }) });
        }

        allCells.push({ col, row, dateStr, tests: info?.tests || 0, bestWpm: info?.bestWpm || 0, isFuture });
      }
    }

    return { cells: allCells, monthLabels: months };
  }, [activityData]);

  const { currentStreak, longestStreak, totalThisYear } = useMemo(
    () => getActivityStreaks(activityData),
    [activityData]
  );

  const CELL = 13;
  const GAP = 3;
  const LEFT_LABEL_W = 28;
  const TOP_LABEL_H = 20;
  const gridW = COLS * (CELL + GAP) - GAP;

  return (
    <div className="heatmap-wrapper">
      <div className="heatmap-scroll">
        <div
          className="heatmap-container"
          style={{ position: 'relative', width: LEFT_LABEL_W + gridW, paddingTop: TOP_LABEL_H }}
        >
          {/* Month labels */}
          <div style={{ position: 'absolute', top: 0, left: LEFT_LABEL_W, width: gridW, height: TOP_LABEL_H }}>
            {monthLabels.map(({ col, label }) => (
              <span
                key={`${col}-${label}`}
                className="heatmap-month-label"
                style={{ position: 'absolute', left: col * (CELL + GAP) }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Day-of-week labels */}
          <div style={{ position: 'absolute', top: TOP_LABEL_H, left: 0, width: LEFT_LABEL_W }}>
            {DAYS.map((d, i) => (
              <div
                key={i}
                className="heatmap-day-label"
                style={{ height: CELL, marginBottom: i < 6 ? GAP : 0 }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div
            style={{
              position: 'absolute',
              top: TOP_LABEL_H,
              left: LEFT_LABEL_W,
              display: 'grid',
              gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
              gridTemplateRows: `repeat(7, ${CELL}px)`,
              gap: GAP,
            }}
          >
            {cells.map(({ col, row, dateStr, tests, bestWpm, isFuture }) => (
              <div
                key={dateStr}
                className={`heatmap-cell ${isFuture ? 'cell-future' : getIntensityClass(tests)}`}
                style={{ gridColumn: col + 1, gridRow: row + 1 }}
                onMouseEnter={(e) => {
                  if (!isFuture) {
                    const rect = e.currentTarget.closest('.heatmap-wrapper').getBoundingClientRect();
                    const cellRect = e.currentTarget.getBoundingClientRect();
                    setTooltip({
                      x: cellRect.left - rect.left + CELL / 2,
                      y: cellRect.top - rect.top - 10,
                      dateStr, tests, bestWpm,
                    });
                  }
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            ))}
          </div>

          {/* Tooltip */}
          {tooltip && (
            <div className="heatmap-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
              <span className="tt-date">{formatDate(tooltip.dateStr)}</span>
              <span className="tt-sep">·</span>
              <span className="tt-tests">{tooltip.tests} {tooltip.tests === 1 ? 'test' : 'tests'}</span>
              {tooltip.bestWpm > 0 && (
                <>
                  <span className="tt-sep">·</span>
                  <span className="tt-wpm">Best: {tooltip.bestWpm} WPM</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="heatmap-legend-row">
        <span className="legend-label">Less</span>
        {['cell-0', 'cell-1', 'cell-2', 'cell-3', 'cell-4'].map((c) => (
          <div key={c} className={`heatmap-cell legend-cell ${c}`} />
        ))}
        <span className="legend-label">More</span>
      </div>

      {/* Streak stats */}
      <div className="heatmap-stats">
        <div className="streak-badge">
          <span className="streak-icon">🔥</span>
          <div className="streak-info">
            <span className="streak-num">{currentStreak}</span>
            <span className="streak-sub">Day Streak</span>
          </div>
        </div>
        <div className="streak-badge">
          <span className="streak-icon">⚡</span>
          <div className="streak-info">
            <span className="streak-num">{longestStreak}</span>
            <span className="streak-sub">Longest Streak</span>
          </div>
        </div>
        <div className="streak-badge">
          <span className="streak-icon">📊</span>
          <div className="streak-info">
            <span className="streak-num">{totalThisYear}</span>
            <span className="streak-sub">Tests This Year</span>
          </div>
        </div>
      </div>
    </div>
  );
}
