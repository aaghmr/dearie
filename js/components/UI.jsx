(() => {
  const { useEffect, useRef } = React;
  window.Dearie = window.Dearie || {};

  // Lightweight inline icon component using Lucide UMD data
  const Icon = ({ name, size = 16, className = '', fill = 'none' }) => {
    const ref = useRef(null);
    useEffect(() => {
      if (!ref.current || !window.lucide) return;
      ref.current.innerHTML = '';
      const iconNode = window.lucide.createElement(
        window.lucide.icons[name] || window.lucide.icons['Circle']
      );
      iconNode.setAttribute('width', size);
      iconNode.setAttribute('height', size);
      iconNode.setAttribute('stroke-width', '1.8');
      if (fill && fill !== 'none') {
        iconNode.setAttribute('fill', fill);
      }
      ref.current.appendChild(iconNode);
    }, [name, size, fill]);

    return (
      <span
        ref={ref}
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
      />
    );
  };

  const DearieLogo = ({ size = 'md', onClick, className = '' }) => {
    const textSizes = { sm: 'text-xl', md: 'text-2xl', lg: 'text-3xl', xl: 'text-5xl' };
    const iconSizes = { sm: 20, md: 24, lg: 28, xl: 36 };
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-2 group focus:outline-none ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
        aria-label="dearie home"
      >
        <svg
          width={iconSizes[size]}
          height={iconSizes[size]}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-300 group-hover:rotate-6 shrink-0"
        >
          <path
            d="M16 25.5C15.9 21.8 17.5 18.8 20.5 16.5C23.8 14 26.5 14.5 26.5 17.2C26.5 20.2 22.8 21.6 18.6 19.6C14.8 17.8 12.6 13.8 13.2 9.4C13.6 6.8 14.8 5.5 16 5.5C17.2 5.5 18.4 6.8 18.8 9.4C19.4 13.8 17.2 17.8 13.4 19.6C9.2 21.6 5.5 20.2 5.5 17.2C5.5 14.5 8.2 14 11.5 16.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className={`font-serif tracking-tight font-medium lowercase leading-none ${textSizes[size]}`}>
          dearie
        </span>
      </button>
    );
  };

  const ConfirmModal = ({ isOpen, title, message, confirmText = 'Delete', cancelText = 'Cancel', onConfirm, onCancel, danger = true }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
          <h3 className="font-serif text-xl text-[var(--text)] mb-2">{title}</h3>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{message}</p>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-full text-sm border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-alt)] transition"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-5 py-2 rounded-full text-sm transition ${
                danger ? 'bg-[#B56E68] text-white hover:bg-[#9E5B55]' : 'bg-[var(--accent)] text-[#34312F] hover:opacity-90'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Toast = ({ toast }) => {
    if (!toast) return null;
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[var(--text)] text-[var(--bg)] text-sm shadow-xl flex items-center gap-2 animate-fadeIn">
        <Icon name="Check" size={15} className="text-[#CCD4C5]" />
        <span>{toast}</span>
      </div>
    );
  };

  Object.assign(window.Dearie, { Icon, DearieLogo, ConfirmModal, Toast });
})();
