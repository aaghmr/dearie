(() => {
  const { useState, useMemo } = React;
  window.Dearie = window.Dearie || {};

  const CURRENCIES = [
    { symbol: 'Rs.', label: 'Rs. (NPR)' },
    { symbol: '$', label: '$ (USD)' },
    { symbol: '₹', label: '₹ (INR)' },
    { symbol: '€', label: '€ (EUR)' },
    { symbol: '£', label: '£ (GBP)' },
    { symbol: '¥', label: '¥ (JPY)' }
  ];

  const REGISTER_CATEGORIES = [
    { id: 'food', label: 'Food & Drinks', color: '#FFC48C', glow: 'rgba(255, 196, 140, 0.55)' },
    { id: 'transport', label: 'Transport', color: '#A6DCFF', glow: 'rgba(166, 220, 255, 0.55)' },
    { id: 'shopping', label: 'Shopping', color: '#FFB8C9', glow: 'rgba(255, 184, 201, 0.55)' },
    { id: 'bills', label: 'Bills & Rent', color: '#C9B6FF', glow: 'rgba(201, 182, 255, 0.55)' },
    { id: 'health', label: 'Health', color: '#A7F3D0', glow: 'rgba(167, 243, 208, 0.55)' },
    { id: 'fun', label: 'Fun & Treats', color: '#FFE382', glow: 'rgba(255, 227, 130, 0.55)' },
    { id: 'gifts', label: 'Gifts', color: '#FFACE4', glow: 'rgba(255, 172, 228, 0.55)' },
    { id: 'income', label: 'Income', color: '#86EFAC', glow: 'rgba(134, 239, 172, 0.55)' },
    { id: 'other', label: 'Other', color: '#DCE5F2', glow: 'rgba(220, 229, 242, 0.45)' }
  ];

  const CATEGORY_MAP = REGISTER_CATEGORIES.reduce((acc, c) => {
    acc[c.id] = c;
    return acc;
  }, {});

  const getTodayKey = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getMonthKey = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  };

  const formatMoney = (value, currency = 'Rs.') => {
    const num = Number(value) || 0;
    const abs = Math.abs(num);
    const hasDecimals = Math.abs(abs - Math.round(abs)) > 0.001;
    const formatted = abs.toLocaleString('en-US', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    });
    const space = currency.length > 1 ? ' ' : '';
    return `${num < 0 ? '-' : ''}${currency}${space}${formatted}`;
  };

  const formatGroupDate = (dateStr) => {
    if (!dateStr) return 'Undated';
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const JournalRegister = ({
    registerData,
    onUpdateRegister,
    darkMode,
    showToast,
    onReflectMonth
  }) => {
    const { Icon } = window.Dearie;

    const safeData = useMemo(() => ({
      currency: registerData?.currency || 'Rs.',
      monthlyBudget: Number(registerData?.monthlyBudget) > 0 ? Number(registerData.monthlyBudget) : 0,
      items: Array.isArray(registerData?.items) ? registerData.items : []
    }), [registerData]);

    // Period state: specific month or 'all'
    const [viewDate, setViewDate] = useState(() => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [allTime, setAllTime] = useState(false);

    // Quick-add form state
    const [type, setType] = useState('expense');
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('food');
    const [date, setDate] = useState(getTodayKey);

    // Filter & search state
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    // Budget inline editor state
    const [editingBudget, setEditingBudget] = useState(false);
    const [budgetInput, setBudgetInput] = useState('');

    // Inline row editing & safe 2-tap delete state
    const [editingId, setEditingId] = useState(null);
    const [editDraft, setEditDraft] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const activeMonthKey = getMonthKey(viewDate);
    const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const commitUpdate = (patch) => {
      onUpdateRegister({
        ...safeData,
        ...patch
      });
    };

    const handleTypeSwitch = (nextType) => {
      setType(nextType);
      if (nextType === 'income' && category !== 'income') {
        setCategory('income');
      } else if (nextType === 'expense' && category === 'income') {
        setCategory('food');
      }
    };

    const handleAddItem = (e) => {
      e.preventDefault();
      const cleanTitle = title.trim();
      const parsedAmount = parseFloat(amount);
      if (!cleanTitle) {
        if (showToast) showToast('Enter an item or note first.');
        return;
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        if (showToast) showToast('Enter a valid amount greater than 0.');
        return;
      }

      const itemDate = date || getTodayKey();
      const newItem = {
        id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        title: cleanTitle,
        amount: Math.round(parsedAmount * 100) / 100,
        category: CATEGORY_MAP[category] ? category : 'other',
        date: itemDate,
        createdAt: new Date().toISOString()
      };

      commitUpdate({ items: [newItem, ...safeData.items] });
      setTitle('');
      setAmount('');

      // If viewing a different month than the added item's date, jump to that month
      if (!allTime && itemDate.slice(0, 7) !== activeMonthKey) {
        const [y, m] = itemDate.split('-').map(Number);
        if (y && m) setViewDate(new Date(y, m - 1, 1));
      }

      if (showToast) showToast(type === 'income' ? 'Income added to register.' : 'Expense added to register.');
    };

    const handleDeleteItem = (id) => {
      commitUpdate({ items: safeData.items.filter((i) => i.id !== id) });
      setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
        setEditDraft(null);
      }
      if (showToast) showToast('Entry removed from register.');
    };

    const startEditRow = (item) => {
      setConfirmDeleteId(null);
      setEditingId(item.id);
      setEditDraft({
        title: item.title || '',
        amount: String(item.amount ?? ''),
        category: item.category || 'other',
        type: item.type || 'expense',
        date: item.date || getTodayKey()
      });
    };

    const saveEditRow = (id) => {
      if (!editDraft) return;
      const cleanTitle = editDraft.title.trim();
      const parsedAmount = parseFloat(editDraft.amount);
      if (!cleanTitle || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        if (showToast) showToast('Please enter a valid item name and amount.');
        return;
      }
      const nextItems = safeData.items.map((item) =>
        item.id === id
          ? {
              ...item,
              title: cleanTitle,
              amount: Math.round(parsedAmount * 100) / 100,
              category: CATEGORY_MAP[editDraft.category] ? editDraft.category : 'other',
              type: editDraft.type === 'income' ? 'income' : 'expense',
              date: editDraft.date || item.date
            }
          : item
      );
      commitUpdate({ items: nextItems });
      setEditingId(null);
      setEditDraft(null);
      if (showToast) showToast('Register entry updated.');
    };

    const saveBudget = (e) => {
      e.preventDefault();
      const val = parseFloat(budgetInput);
      const nextBudget = Number.isFinite(val) && val > 0 ? Math.round(val * 100) / 100 : 0;
      commitUpdate({ monthlyBudget: nextBudget });
      setEditingBudget(false);
      if (showToast) showToast(nextBudget > 0 ? 'Monthly budget updated.' : 'Monthly budget cleared.');
    };

    // Items in selected month (or all time)
    const periodItems = useMemo(() => {
      const list = allTime
        ? safeData.items
        : safeData.items.filter((item) => (item.date || '').startsWith(activeMonthKey));
      return [...list].sort((a, b) => {
        const dCmp = (b.date || '').localeCompare(a.date || '');
        if (dCmp !== 0) return dCmp;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
    }, [safeData.items, allTime, activeMonthKey]);

    // Auto-calculated totals & category breakdown
    const summary = useMemo(() => {
      let totalSpent = 0;
      let totalIn = 0;
      const byCategory = {};
      const activeDates = new Set();

      periodItems.forEach((item) => {
        const amt = Number(item.amount) || 0;
        if (item.date) activeDates.add(item.date);
        if (item.type === 'income') {
          totalIn += amt;
        } else {
          totalSpent += amt;
          const catId = CATEGORY_MAP[item.category] ? item.category : 'other';
          byCategory[catId] = (byCategory[catId] || 0) + amt;
        }
      });

      const netBalance = totalIn - totalSpent;

      // Daily average calculation
      let divisor = 1;
      const now = new Date();
      if (allTime) {
        divisor = Math.max(1, activeDates.size);
      } else if (
        viewDate.getFullYear() === now.getFullYear() &&
        viewDate.getMonth() === now.getMonth()
      ) {
        divisor = Math.max(1, now.getDate());
      } else {
        divisor = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
      }
      const dailyAverage = totalSpent / divisor;

      const breakdown = Object.entries(byCategory)
        .map(([id, amt]) => ({
          ...CATEGORY_MAP[id],
          amount: amt,
          pct: totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      return { totalSpent, totalIn, netBalance, dailyAverage, breakdown };
    }, [periodItems, allTime, viewDate]);

    // Filtered items for the ledger table
    const visibleItems = useMemo(() => {
      const q = search.trim().toLowerCase();
      return periodItems.filter((item) => {
        if (filterCategory !== 'all' && item.category !== filterCategory) return false;
        if (!q) return true;
        const catLabel = (CATEGORY_MAP[item.category]?.label || '').toLowerCase();
        return (
          (item.title || '').toLowerCase().includes(q) ||
          catLabel.includes(q) ||
          (item.date || '').includes(q)
        );
      });
    }, [periodItems, search, filterCategory]);

    // Group visible rows by date with daily subtotals
    const groupedByDate = useMemo(() => {
      const groups = [];
      const map = {};
      visibleItems.forEach((item) => {
        const key = item.date || 'Undated';
        if (!map[key]) {
          map[key] = { date: key, items: [], spent: 0, income: 0 };
          groups.push(map[key]);
        }
        map[key].items.push(item);
        const amt = Number(item.amount) || 0;
        if (item.type === 'income') map[key].income += amt;
        else map[key].spent += amt;
      });
      return groups;
    }, [visibleItems]);

    // 1-click CSV export
    const handleExportCSV = () => {
      if (!periodItems.length) {
        if (showToast) showToast('No register entries to export.');
        return;
      }
      const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const header = ['Date', 'Type', 'Category', 'Item', 'Amount', 'Currency'];
      const rows = periodItems.map((item) => [
        esc(item.date),
        esc(item.type === 'income' ? 'Income' : 'Expense'),
        esc(CATEGORY_MAP[item.category]?.label || 'Other'),
        esc(item.title),
        esc(item.type === 'income' ? item.amount : -item.amount),
        esc(safeData.currency)
      ]);
      const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dearie-register-${allTime ? 'all-time' : activeMonthKey}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      if (showToast) showToast('Register exported as CSV.');
    };

    // Budget progress math
    const budgetPct =
      !allTime && safeData.monthlyBudget > 0
        ? Math.round((summary.totalSpent / safeData.monthlyBudget) * 100)
        : 0;
    const budgetBarColor =
      budgetPct > 100 ? '#FFAFA3' : budgetPct >= 75 ? '#FFE382' : '#A7F3D0';

    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Top Controls: Month Switcher + Currency + Export CSV */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1">
              <button
                type="button"
                onClick={() => {
                  setAllTime(false);
                  setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
                }}
                className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                aria-label="Previous month"
              >
                <Icon name="ChevronLeft" size={15} />
              </button>
              <span className="px-2.5 text-xs sm:text-sm font-serif text-[var(--text)] min-w-[124px] text-center">
                {allTime ? 'All Time' : monthLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAllTime(false);
                  setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
                }}
                className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                aria-label="Next month"
              >
                <Icon name="ChevronRight" size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAllTime(!allTime)}
              className={`px-3 py-1.5 rounded-full border text-xs transition ${
                allTime
                  ? 'border-[#DDBBB7] bg-[#E8CFCA]/35 dark:bg-[#6E4C47]/40 text-[var(--text)] font-medium'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              All Time
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={safeData.currency}
              onChange={(e) => commitUpdate({ currency: e.target.value })}
              aria-label="Currency"
              className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
            >
              {CURRENCIES.map((c) => (
                <option key={c.symbol} value={c.symbol}>{c.label}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            >
              <Icon name="Download" size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Auto-Calculated Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Total spent</p>
            <p className="font-serif text-2xl sm:text-3xl text-[var(--text)] mt-1 tabular-nums">
              {formatMoney(summary.totalSpent, safeData.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Total in</p>
            <p className="font-serif text-2xl sm:text-3xl text-[#4E9A74] dark:text-[#A7F3D0] mt-1 tabular-nums">
              {formatMoney(summary.totalIn, safeData.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Net balance</p>
            <p
              className={`font-serif text-2xl sm:text-3xl mt-1 tabular-nums ${
                summary.netBalance >= 0
                  ? 'text-[var(--text)]'
                  : 'text-[#B56E68] dark:text-[#FFAFA3]'
              }`}
            >
              {summary.netBalance > 0 ? '+' : ''}
              {formatMoney(summary.netBalance, safeData.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Daily average</p>
            <p className="font-serif text-2xl sm:text-3xl text-[var(--text)] mt-1 tabular-nums">
              {formatMoney(summary.dailyAverage, safeData.currency)}
            </p>
          </div>
        </div>

        {/* Monthly Budget Meter + Glowy Pastel Category Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Monthly Budget Card */}
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Monthly budget
              </p>
              {!editingBudget && (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetInput(safeData.monthlyBudget > 0 ? String(safeData.monthlyBudget) : '');
                    setEditingBudget(true);
                  }}
                  className="text-xs text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-4"
                >
                  {safeData.monthlyBudget > 0 ? 'Edit limit' : '+ Set budget'}
                </button>
              )}
            </div>

            {editingBudget ? (
              <form onSubmit={saveBudget} className="flex items-center gap-2">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder={`Limit in ${safeData.currency}`}
                  autoFocus
                  className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--text)] text-[var(--bg)] text-xs font-medium hover:opacity-90 transition"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  className="px-2.5 py-1.5 rounded-xl border border-[var(--border)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition"
                >
                  Cancel
                </button>
              </form>
            ) : safeData.monthlyBudget > 0 && !allTime ? (
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-[var(--text)] font-medium tabular-nums">
                    {formatMoney(summary.totalSpent, safeData.currency)}{' '}
                    <span className="text-[var(--text-muted)] font-normal">
                      of {formatMoney(safeData.monthlyBudget, safeData.currency)}
                    </span>
                  </span>
                  <span className="text-[var(--text-muted)] tabular-nums">{budgetPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[var(--surface-alt)] overflow-hidden border border-[var(--border)]/60">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, budgetPct)}%`,
                      backgroundColor: budgetBarColor,
                      boxShadow: darkMode ? `0 0 10px ${budgetBarColor}88` : 'none'
                    }}
                  />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {summary.totalSpent <= safeData.monthlyBudget
                    ? `${formatMoney(safeData.monthlyBudget - summary.totalSpent, safeData.currency)} remaining for ${monthLabel}`
                    : `${formatMoney(summary.totalSpent - safeData.monthlyBudget, safeData.currency)} over your monthly limit`}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {allTime
                  ? 'Switch to a single month to track your monthly budget meter.'
                  : 'Set an optional monthly spending limit to see a gentle color-shifting progress bar.'}
              </p>
            )}
          </div>

          {/* Glowy Pastel Category Breakdown Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Spending breakdown
              </p>
              {filterCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className="text-[11px] text-[#806E63] dark:text-[#DDBBB7] hover:underline underline-offset-2"
                >
                  Clear filter
                </button>
              )}
            </div>

            {summary.breakdown.length > 0 ? (
              <>
                <div className="h-3 w-full rounded-full overflow-hidden bg-[var(--surface-alt)] flex border border-[var(--border)]/60">
                  {summary.breakdown.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFilterCategory((prev) => (prev === cat.id ? 'all' : cat.id))}
                      className="h-full transition-all duration-500 hover:opacity-85 focus:outline-none"
                      style={{
                        width: `${Math.max(2, (cat.amount / summary.totalSpent) * 100)}%`,
                        backgroundColor: cat.color
                      }}
                      title={`${cat.label}: ${formatMoney(cat.amount, safeData.currency)} (${cat.pct}%)`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {summary.breakdown.map((cat) => {
                    const active = filterCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFilterCategory((prev) => (prev === cat.id ? 'all' : cat.id))}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition ${
                          active
                            ? 'border-[#DDBBB7] bg-[var(--surface-alt)] text-[var(--text)] font-medium'
                            : 'border-[var(--border)] bg-[var(--bg)]/60 text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color, boxShadow: `0 0 6px ${cat.glow}` }}
                        />
                        <span>{cat.label}</span>
                        <span className="tabular-nums opacity-80">{cat.pct}%</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Add your first expense below to see your glowy pastel category breakdown.
              </p>
            )}
          </div>
        </div>

        {/* Fast Quick-Add Bar */}
        <form
          onSubmit={handleAddItem}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => handleTypeSwitch('expense')}
                className={`px-3.5 py-1 rounded-full transition ${
                  type === 'expense'
                    ? 'bg-[var(--text)] text-[var(--bg)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Expense (−)
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('income')}
                className={`px-3.5 py-1 rounded-full transition ${
                  type === 'income'
                    ? 'bg-[#A7F3D0] text-[#2F2B28] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Income (+)
              </button>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              Encrypted &amp; synced automatically
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'income' ? 'Allowance, freelance, refund...' : 'Coffee, bus fare, groceries...'}
              className="sm:col-span-4 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
            />
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Amount (${safeData.currency})`}
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] tabular-nums focus:outline-none focus:border-[#DDBBB7]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Category"
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
            >
              {REGISTER_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Entry date"
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--text)] text-[var(--bg)] text-sm font-medium hover:opacity-90 transition"
            >
              <Icon name="Plus" size={15} />
              <span>Add</span>
            </button>
          </div>
        </form>

        {/* Ledger Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Icon name="Search" size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search register items or categories..."
              className="w-full pl-9 pr-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text)] focus:outline-none"
            >
              <option value="all">All categories</option>
              {REGISTER_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            {onReflectMonth && !allTime && periodItems.length > 0 && (
              <button
                type="button"
                onClick={() => onReflectMonth(`${monthLabel} Spending Reflection`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                title="Write a journal reflection about this month"
              >
                <Icon name="Feather" size={12} />
                <span className="hidden sm:inline">Reflect on month</span>
              </button>
            )}
          </div>
        </div>

        {/* Notebook-Style Grouped Ledger */}
        {groupedByDate.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/40 p-12 text-center space-y-2.5">
            <p className="font-serif text-2xl text-[var(--text)]">
              {periodItems.length === 0 ? 'Your register page is blank.' : 'No matching items found.'}
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto">
              {periodItems.length === 0
                ? 'Log your first expense or income above — totals, daily averages, and category breakdowns update automatically.'
                : 'Try clearing your search or category filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByDate.map((group) => (
              <div
                key={group.date}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
              >
                {/* Date Group Header */}
                <div className="px-4 sm:px-5 py-2.5 bg-[var(--surface-alt)]/55 border-b border-[var(--border)]/80 flex items-center justify-between gap-2 text-xs">
                  <span className="font-serif text-[var(--text)]">{formatGroupDate(group.date)}</span>
                  <div className="flex items-center gap-3 tabular-nums text-[11px] text-[var(--text-muted)]">
                    {group.income > 0 && (
                      <span className="text-[#4E9A74] dark:text-[#A7F3D0]">
                        +{formatMoney(group.income, safeData.currency)}
                      </span>
                    )}
                    {group.spent > 0 && (
                      <span>−{formatMoney(group.spent, safeData.currency)}</span>
                    )}
                  </div>
                </div>

                {/* Ledger Rows */}
                <div className="divide-y divide-[var(--border)]/60">
                  {group.items.map((item) => {
                    const cat = CATEGORY_MAP[item.category] || CATEGORY_MAP.other;
                    const isEditing = editingId === item.id && editDraft;

                    if (isEditing) {
                      return (
                        <div key={item.id} className="p-3.5 sm:px-5 bg-[var(--surface-alt)]/35 space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <input
                              type="text"
                              value={editDraft.title}
                              onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                              className="sm:col-span-4 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[#DDBBB7]"
                            />
                            <input
                              type="number"
                              step="any"
                              min="0"
                              value={editDraft.amount}
                              onChange={(e) => setEditDraft({ ...editDraft, amount: e.target.value })}
                              className="sm:col-span-2 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] tabular-nums focus:outline-none focus:border-[#DDBBB7]"
                            />
                            <select
                              value={editDraft.category}
                              onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)]"
                            >
                              {REGISTER_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>{c.label}</option>
                              ))}
                            </select>
                            <select
                              value={editDraft.type}
                              onChange={(e) => setEditDraft({ ...editDraft, type: e.target.value })}
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)]"
                            >
                              <option value="expense">Expense (−)</option>
                              <option value="income">Income (+)</option>
                            </select>
                            <input
                              type="date"
                              value={editDraft.date}
                              onChange={(e) => setEditDraft({ ...editDraft, date: e.target.value })}
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)]"
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => { setEditingId(null); setEditDraft(null); }}
                              className="px-3 py-1 rounded-full border border-[var(--border)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEditRow(item.id)}
                              className="px-4 py-1 rounded-full bg-[var(--text)] text-[var(--bg)] text-xs font-medium hover:opacity-90 transition"
                            >
                              Save changes
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={item.id}
                        className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[var(--surface-alt)]/30 transition group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color, boxShadow: `0 0 8px ${cat.glow}` }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm text-[var(--text)] font-medium truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {cat.label}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                          <span
                            className={`text-sm font-medium tabular-nums ${
                              item.type === 'income'
                                ? 'text-[#4E9A74] dark:text-[#A7F3D0]'
                                : 'text-[var(--text)]'
                            }`}
                          >
                            {item.type === 'income' ? '+' : '−'}
                            {formatMoney(item.amount, safeData.currency)}
                          </span>

                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                className="px-2.5 py-1 rounded-full bg-[#B56E68] text-white text-[11px] font-medium hover:opacity-90 transition"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-full border border-[var(--border)] text-[11px] text-[var(--text-muted)]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-0.5 opacity-100 sm:opacity-60 sm:group-hover:opacity-100 transition">
                              <button
                                type="button"
                                onClick={() => startEditRow(item)}
                                className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
                                title="Edit entry"
                                aria-label="Edit entry"
                              >
                                <Icon name="Pencil" size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-1.5 rounded-full text-[var(--text-muted)] hover:text-[#B56E68] hover:bg-[var(--surface-alt)] transition"
                                title="Delete entry"
                                aria-label="Delete entry"
                              >
                                <Icon name="Trash2" size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  window.Dearie.JournalRegister = JournalRegister;
})();
