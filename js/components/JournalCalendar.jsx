(() => {
  const { useState, useMemo } = React;
  window.Dearie = window.Dearie || {};

  const JournalCalendar = ({ entries, onSelectEntry, onSelectDate, compact = false }) => {
    const { Icon, toLocalDateKey } = window.Dearie;
    const [viewDate, setViewDate] = useState(new Date());
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const entriesByDay = useMemo(() => {
      const map = {};
      entries.forEach((entry) => {
        const key = toLocalDateKey(entry.createdAt);
        if (!map[key]) map[key] = [];
        map[key].push(entry);
      });
      return map;
    }, [entries]);

    const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    const todayKey = toLocalDateKey(new Date());

    return (
      <div className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] ${compact ? 'p-4' : 'p-6'}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-serif text-[var(--text)] ${compact ? 'text-base' : 'text-xl'}`}>{monthLabel}</h3>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-full hover:bg-[var(--surface-alt)] text-[var(--text-muted)] transition" aria-label="Previous month">
              <Icon name="ChevronLeft" size={16} />
            </button>
            <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-full hover:bg-[var(--surface-alt)] text-[var(--text-muted)] transition" aria-label="Next month">
              <Icon name="ChevronRight" size={16} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {dayNames.map((n, i) => (
            <div key={i} className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium py-1">{n}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} />;
            const cellDate = new Date(year, month, day);
            const key = toLocalDateKey(cellDate);
            const dayEntries = entriesByDay[key] || [];
            const isToday = key === todayKey;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (dayEntries.length > 0) onSelectEntry(dayEntries[0]);
                  else if (onSelectDate) onSelectDate(cellDate);
                }}
                className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs transition ${
                  isToday ? 'border border-[#DDBBB7] font-semibold text-[var(--text)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface-alt)]'
                } ${dayEntries.length > 0 ? 'bg-[#E8CFCA]/45 dark:bg-[#6E4C47]/40 text-[var(--text)] font-medium' : ''}`}
              >
                <span>{day}</span>
                {dayEntries.length > 0 && <span className="w-1 h-1 rounded-full bg-[#806E63] dark:bg-[#DDBBB7] mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  window.Dearie.JournalCalendar = JournalCalendar;
})();
