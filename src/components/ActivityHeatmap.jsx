import React, { useState, useMemo } from 'react';
import { getActivityStreaks, toLocalDateKey } from '../utils/wpm';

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

    const months = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const year = today.getFullYear();

        return Array.from({ length: 12 }, (_, m) => {
            const firstDay = new Date(year, m, 1);
            const daysInMonth = new Date(year, m + 1, 0).getDate();
            const leadingBlanks = firstDay.getDay();
            const numCols = Math.ceil((leadingBlanks + daysInMonth) / 7);
            const label = firstDay.toLocaleDateString('en-US', { month: 'short' });

            const days = [];
            for (let day = 1; day <= daysInMonth; day++) {
                const d = new Date(year, m, day);
                const dateStr = toLocalDateKey(d);
                const isFuture = d > today;
                const info = activityData[dateStr];
                const idx = leadingBlanks + day - 1;

                days.push({
                    col: Math.floor(idx / 7),
                    row: idx % 7,
                    dateStr,
                    tests: info?.tests || 0,
                    bestWpm: info?.bestWpm || 0,
                    isFuture,
                });
            }

            return { month: m, label, numCols, days };
        });
    }, [activityData]);

    const { currentStreak, longestStreak, totalThisYear } = useMemo(
        () => getActivityStreaks(activityData),
        [activityData]
    );

    const totalActive = Object.keys(activityData).length;

    const CELL = 9;
    const GAP = 2;
    const MONTH_GAP = 6;

    return (
        <div className="heatmap-wrapper">
            {/* LeetCode-style header */}
            <div className="heatmap-lc-header">
                <div className="heatmap-lc-title">
                    <span className="heatmap-lc-count">{totalThisYear}</span>
                    <span className="heatmap-lc-label"> tests in the past one year</span>
                    <svg className="heatmap-lc-info-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                </div>
                <div className="heatmap-lc-meta">
                    <span>Total active days: <strong>{totalActive}</strong></span>
                    <span className="heatmap-lc-sep">·</span>
                    <span>All-time max streak: <strong>{longestStreak}</strong></span>
                </div>
            </div>

            <div className="heatmap-scroll">
                <div className="heatmap-container heatmap-months-layout">
                    {/* Day-of-week labels */}
                    <div className="heatmap-days-col" style={{ gap: GAP }}>
                        {DAYS.map((d, i) => (
                            <div
                                key={i}
                                className="heatmap-day-label"
                                style={{ height: CELL }}
                            >
                                {d}
                            </div>
                        ))}
                    </div>

                    {/* Separate grid per month with gap between months */}
                    <div className="heatmap-months-row" style={{ gap: MONTH_GAP }}>
                        {months.map(({ month, label, numCols, days }) => (
                            <div key={month} className="heatmap-month-block">
                                <div
                                    className="heatmap-month-grid"
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: `repeat(${numCols}, ${CELL}px)`,
                                        gridTemplateRows: `repeat(7, ${CELL}px)`,
                                        gap: GAP,
                                    }}
                                >
                                    {days.map(({ col, row, dateStr, tests, bestWpm, isFuture }) => (
                                        <div
                                            key={dateStr}
                                            className={`heatmap-cell ${getIntensityClass(isFuture ? 0 : tests)}`}
                                            style={{
                                                gridColumn: col + 1,
                                                gridRow: row + 1,
                                                cursor: isFuture ? 'default' : 'pointer',
                                            }}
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
                                <div className="heatmap-month-label heatmap-month-caption">{label}</div>
                            </div>
                        ))}
                    </div>
                </div>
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

