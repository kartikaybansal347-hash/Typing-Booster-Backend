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

    const { cells, monthLabels, cols } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const year = today.getFullYear();

        const jan1 = new Date(year, 0, 1);
        const dec31 = new Date(year, 11, 31);

        const startDate = new Date(jan1);
        startDate.setDate(jan1.getDate() - jan1.getDay());

        const endDate = new Date(dec31);
        endDate.setDate(dec31.getDate() + (6 - dec31.getDay()));

        const totalDays = Math.round((endDate - startDate) / 86400000) + 1;
        const numCols = Math.ceil(totalDays / 7);

        const allCells = [];
        const months = [];
        let lastMonth = -1;

        for (let col = 0; col < numCols; col++) {
            for (let row = 0; row < 7; row++) {
                const d = new Date(startDate);
                d.setDate(startDate.getDate() + col * 7 + row);
                const dateStr = toLocalDateKey(d);
                const inYear = d.getFullYear() === year;
                const isFuture = d > today;
                const info = activityData[dateStr];

                if (row === 0 && inYear && d.getMonth() !== lastMonth) {
                    lastMonth = d.getMonth();
                    months.push({ col, label: d.toLocaleDateString('en-US', { month: 'short' }) });
                }

                allCells.push({
                    col,
                    row,
                    dateStr,
                    tests: info?.tests || 0,
                    bestWpm: info?.bestWpm || 0,
                    isOutOfYear: !inYear,
                    isFuture,
                });
            }
        }

        return { cells: allCells, monthLabels: months, cols: numCols };
    }, [activityData]);

    const { currentStreak, longestStreak, totalThisYear } = useMemo(
        () => getActivityStreaks(activityData),
        [activityData]
    );

    const totalActive = Object.keys(activityData).length;

    const CELL = 13;
    const GAP = 3;
    const LEFT_LABEL_W = 28;
    const TOP_LABEL_H = 20;
    const gridW = cols * (CELL + GAP) - GAP;
    const gridH = 7 * (CELL + GAP) - GAP;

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
                <div
                    className="heatmap-container"
                    style={{ position: 'relative', width: LEFT_LABEL_W + gridW, height: TOP_LABEL_H + gridH }}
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
                            gridTemplateColumns: `repeat(${cols}, ${CELL}px)`,
                            gridTemplateRows: `repeat(7, ${CELL}px)`,
                            gap: GAP,
                        }}
                    >
                        {cells.map(({ col, row, dateStr, tests, bestWpm, isOutOfYear, isFuture }) => (
                            <div
                                key={dateStr}
                                className={`heatmap-cell ${isOutOfYear ? 'cell-future' : getIntensityClass(isFuture ? 0 : tests)}`}
                                style={{ gridColumn: col + 1, gridRow: row + 1, cursor: isOutOfYear || isFuture ? 'default' : 'pointer' }}
                                onMouseEnter={(e) => {
                                    if (!isOutOfYear && !isFuture) {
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

