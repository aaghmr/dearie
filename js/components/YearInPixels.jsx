(() => {
  const { useState, useMemo } = React;
  window.Dearie = window.Dearie || {};

  const MONTH_LABELS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const MONTH_FULL = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const YearInPixels = ({ entries, darkMode, onSelectEntry, onSelectDate }) => {
    const {
      Icon,
      MOODS,
      getMoodPillStyle,
      toLocalDateKey,
      getMoodObj,
      formatDateLong,
      stripHtml
    } = window.Dearie;

    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [hoveredInfo, setHoveredInfo] = useState(null);
    const [highlightMood, setHighlightMood] = useState(null);
    const [multiDayKey, setMultiDayKey] = useState(null);

    const today = useMemo(() => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    }, []);
    const todayKey = toLocalDateKey(today);

    const isLeapYear =
      (selectedYear % 4 === 0 && selectedYear % 100 !== 0) ||
      selectedYear % 400 === 0;
    const totalDaysInYear = isLeapYear ? 366 : 365;

    // Group entries for the selected year by YYYY-MM-DD (sorted newest first per day)
    const { entriesByDay, yearEntriesCount, moodTotals, topMood } = useMemo(() => {
      const map = {};
      const counts = {};
      let count = 0;

      entries.forEach((entry) => {
        const d = new Date(entry.createdAt);
        if (d.getFullYear() !== selectedYear) return;
        count += 1;
        const key = toLocalDateKey(d);
        if (!map[key]) map[key] = [];
        map[key].push(entry);
        const moodId = entry.mood || 'neutral';
        counts[moodId] = (counts[moodId] || 0) + 1;
      });

      Object.keys(map).forEach((k) => {
        map[k].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });

      let bestMoodId = null;
      let bestCount = 0;
      Object.entries(counts).forEach(([id, c]) => {
        if (c > bestCount) {
          bestCount = c;
          bestMoodId = id;
        }
      });

      return {
        entriesByDay: map,
        yearEntriesCount: count,
        moodTotals: counts,
        topMood: bestMoodId ? getMoodObj(bestMoodId) : null
      };
    }, [entries, selectedYear, toLocalDateKey, getMoodObj]);

    const daysLogged = Object.keys(entriesByDay).length;

    const daysInMonth = useMemo(
      () => Array.from({ length: 12 }, (_, m) => new Date(selectedYear, m + 1, 0).getDate()),
      [selectedYear]
    );

    const handlePixelClick = (cellDate, key, dayEntries, isFuture) => {
      if (dayEntries.length === 1) {
        setMultiDayKey(null);
        onSelectEntry(dayEntries[0]);
      } else if (dayEntries.length > 1) {
        setMultiDayKey((prev) => (prev === key ? null : key));
      } else if (!isFuture && onSelectDate) {
        setMultiDayKey(null);
        onSelectDate(cellDate);
      }
    };

    const multiDayEntries = multiDayKey ? entriesByDay[multiDayKey] || [] : [];

    return (
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8 space-y-6">
        {/* Header & Year Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#806E63] dark:text-[#DDBBB7]">
              Visual Mood Mosaic
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[var(--text)] mt-0.5">
              {selectedYear} in Pixels
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedYear((y) => y - 1);
                setMultiDayKey(null);
                setHoveredInfo(null);
              }}
              className="p-2 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
              aria-label="Previous year"
            >
              <Icon name="ChevronLeft" size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedYear(currentYear);
                setMultiDayKey(null);
              }}
              className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
              title="Jump to current year"
            >
              {selectedYear}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedYear((y) => y + 1);
                setMultiDayKey(null);
                setHoveredInfo(null);
              }}
              className="p-2 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
              aria-label="Next year"
            >
              <Icon name="ChevronRight" size={16} />
            </button>
          </div>
        </div>

        {/* Yearly Summary Strip */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[var(--border)]/80 bg-[var(--bg)]/60 px-4 py-3">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Days logged
            </p>
            <p className="font-serif text-lg sm:text-2xl text-[var(--text)] mt-0.5">
              {daysLogged}{' '}
              <span className="text-xs font-sans text-[var(--text-muted)]">/ {totalDaysInYear}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)]/80 bg-[var(--bg)]/60 px-4 py-3">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Pages written
            </p>
            <p className="font-serif text-lg sm:text-2xl text-[var(--text)] mt-0.5">
              {yearEntriesCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)]/80 bg-[var(--bg)]/60 px-4 py-3">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Top mood
            </p>
            {topMood ? (
              <div
                className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
                style={getMoodPillStyle(topMood, darkMode)}
              >
                <Icon name={topMood.icon} size={11} />
                <span className="truncate">{topMood.label}</span>
              </div>
            ) : (
              <p className="font-serif text-lg sm:text-2xl text-[var(--text-muted)] mt-0.5">—</p>
            )}
          </div>
        </div>

        {/* Live Hover / Info Bar */}
        <div className="rounded-2xl border border-[var(--border)]/80 bg-[var(--surface-alt)]/55 px-4 py-2.5 min-h-[44px] flex flex-wrap items-center justify-between gap-2 text-xs">
          {hoveredInfo ? (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-[var(--text)] shrink-0">
                  {hoveredInfo.dateLabel}
                </span>
                {hoveredInfo.mood && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0"
                    style={getMoodPillStyle(hoveredInfo.mood, darkMode)}
                  >
                    <Icon name={hoveredInfo.mood.icon} size={10} />
                    {hoveredInfo.mood.label}
                  </span>
                )}
              </div>
              <span className="text-[var(--text-muted)] truncate">
                {hoveredInfo.count > 1
                  ? `${hoveredInfo.count} entries · Click to choose`
                  : hoveredInfo.count === 1
                    ? hoveredInfo.title || 'Untitled page'
                    : hoveredInfo.isFuture
                      ? 'Upcoming day'
                      : 'No entry yet · Click to write'}
              </span>
            </>
          ) : (
            <span className="text-[var(--text-muted)]">
              Hover or tap any pixel to inspect a day · Click a colored square to jump straight to that entry.
            </span>
          )}
        </div>

        {/* 12-Month × 31-Day Pixel Grid (scrollable on narrow phones, unchanged on PC) */}
        <div className="overflow-x-auto no-scrollbar -mx-2 px-2 sm:mx-0 sm:px-0">
          <div className="min-w-[330px] max-w-xl mx-auto">
            {/* Month Header Row */}
            <div className="grid grid-cols-[22px_repeat(12,minmax(0,1fr))] sm:grid-cols-[28px_repeat(12,minmax(0,1fr))] gap-1 sm:gap-1.5 mb-1.5 items-center text-center">
              <div />
              {MONTH_LABELS.map((label, mIdx) => (
                <div
                  key={mIdx}
                  title={MONTH_FULL[mIdx]}
                  className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* 31 Day Rows */}
            <div className="space-y-1 sm:space-y-1.5">
              {Array.from({ length: 31 }, (_, rowIdx) => {
                const dayNum = rowIdx + 1;
                return (
                  <div
                    key={dayNum}
                    className="grid grid-cols-[22px_repeat(12,minmax(0,1fr))] sm:grid-cols-[28px_repeat(12,minmax(0,1fr))] gap-1 sm:gap-1.5 items-center"
                  >
                    <span className="text-[10px] text-[var(--text-muted)] text-right pr-1 select-none tabular-nums">
                      {dayNum}
                    </span>

                    {Array.from({ length: 12 }, (_, mIdx) => {
                      if (dayNum > daysInMonth[mIdx]) {
                        return <div key={mIdx} className="aspect-square" aria-hidden="true" />;
                      }

                      const cellDate = new Date(selectedYear, mIdx, dayNum);
                      const key = toLocalDateKey(cellDate);
                      const dayEntries = entriesByDay[key] || [];
                      const primary = dayEntries[0] || null;
                      const mood = primary ? getMoodObj(primary.mood) : null;
                      const isToday = key === todayKey;
                      const isFuture = cellDate > today;
                      const isDimmed =
                        highlightMood && (!mood || mood.id !== highlightMood);
                      const isSelectedMulti = multiDayKey === key;

                      const dateLabel = `${MONTH_FULL[mIdx]} ${dayNum}, ${selectedYear}`;

                      return (
                        <button
                          key={mIdx}
                          type="button"
                          disabled={isFuture && dayEntries.length === 0}
                          onClick={() => handlePixelClick(cellDate, key, dayEntries, isFuture)}
                          onMouseEnter={() =>
                            setHoveredInfo({
                              dateLabel,
                              mood,
                              count: dayEntries.length,
                              title: primary?.title || '',
                              isFuture
                            })
                          }
                          onFocus={() =>
                            setHoveredInfo({
                              dateLabel,
                              mood,
                              count: dayEntries.length,
                              title: primary?.title || '',
                              isFuture
                            })
                          }
                          aria-label={
                            mood
                              ? `${dateLabel}: ${mood.label}${dayEntries.length > 1 ? ` (${dayEntries.length} entries)` : ''}`
                              : `${dateLabel}: No entry`
                          }
                          className={`relative aspect-square rounded-[5px] sm:rounded-[6px] transition-all duration-200 focus:outline-none ${
                            mood
                              ? 'cursor-pointer hover:scale-115 hover:z-10'
                              : isFuture
                                ? 'opacity-30 cursor-default bg-[var(--surface-alt)]/40 border border-[var(--border)]/40'
                                : 'cursor-pointer bg-[var(--surface-alt)]/60 border border-[var(--border)]/60 hover:border-[#DDBBB7] hover:scale-105'
                          } ${
                            isToday
                              ? 'ring-2 ring-[var(--text)]/75 ring-offset-1 ring-offset-[var(--surface)]'
                              : ''
                          } ${
                            isSelectedMulti
                              ? 'ring-2 ring-[#FFB8C9] ring-offset-1 ring-offset-[var(--surface)] scale-110 z-10'
                              : ''
                          } ${isDimmed ? 'opacity-20 scale-95' : ''}`}
                          style={
                            mood
                              ? {
                                  backgroundColor: mood.color,
                                  boxShadow: darkMode
                                    ? `0 0 11px ${mood.glow}, inset 0 1px 1px rgba(255, 255, 255, 0.55)`
                                    : `0 2px 9px ${mood.glow}, inset 0 1px 1px rgba(255, 255, 255, 0.7)`
                                }
                              : undefined
                          }
                        >
                          {dayEntries.length > 1 && (
                            <span
                              className="absolute bottom-0.5 right-0.5 w-1 h-1 rounded-full bg-[#2F2B28]/70"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Multi-Entry Day Picker (only shown when a day has 2+ entries and is clicked) */}
        {multiDayEntries.length > 1 && (
          <div className="rounded-2xl border border-[#DDBBB7]/60 bg-[var(--surface-alt)]/60 p-4 space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text)]">
                {formatDateLong(multiDayEntries[0].createdAt)} · {multiDayEntries.length} pages
              </p>
              <button
                type="button"
                onClick={() => setMultiDayKey(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-1"
                aria-label="Close day picker"
              >
                <Icon name="X" size={14} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {multiDayEntries.map((entry) => {
                const m = getMoodObj(entry.mood);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectEntry(entry)}
                    className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 hover:border-[#DDBBB7] transition space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-sm text-[var(--text)] truncate">
                        {entry.title || 'Untitled page'}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0"
                        style={getMoodPillStyle(m, darkMode)}
                      >
                        <Icon name={m.icon} size={10} /> {m.label}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                      {stripHtml(entry.content) || 'Empty page...'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Mood Legend */}
        <div className="pt-5 border-t border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Mood legend · tap to highlight
            </p>
            {highlightMood && (
              <button
                type="button"
                onClick={() => setHighlightMood(null)}
                className="text-[11px] text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-2"
              >
                Show all moods
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const count = moodTotals[m.id] || 0;
              const isSelected = highlightMood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setHighlightMood((prev) => (prev === m.id ? null : m.id))}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition ${
                    isSelected
                      ? 'font-medium'
                      : 'border-[var(--border)] hover:border-[#DDBBB7]/70 text-[var(--text)]'
                  } ${highlightMood && !isSelected ? 'opacity-45' : ''}`}
                  style={isSelected ? getMoodPillStyle(m, darkMode) : undefined}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                    style={{
                      backgroundColor: m.color,
                      boxShadow: `0 0 8px ${m.glow}`
                    }}
                  />
                  <span>{m.label}</span>
                  {count > 0 && (
                    <span className="text-[11px] opacity-75 font-medium">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  window.Dearie.YearInPixels = YearInPixels;
})();
