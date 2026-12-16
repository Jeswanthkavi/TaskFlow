const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

const Card = ({
  title,
  description,
  action,
  padding = 'md',
  className = '',
  children,
}) => {
  const hasHeader = title || description || action;

  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white shadow-xs ${
        PADDING_CLASSES[padding] ?? PADDING_CLASSES.md
      } ${className}`}
    >
      {hasHeader && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base font-semibold text-slate-900 truncate">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
};

export default Card;
