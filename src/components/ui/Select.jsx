import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '@/utils/classNames';
import Icon from './Icon';
import './form.css';
//القائمة يلي بتنزل مثلا عند فتح فلاتر البحث
const MENU_MAX_HEIGHT = 248;
const MENU_GAP = 6;
const VIEWPORT_PADDING = 12;

export default function Select({
  id,
  name,
  options = [],
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...rest
}) {
  const generatedId = useId();
  const listboxId = `${id || generatedId}-listbox`;

  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuPos, setMenuPos] = useState(null);

  const currentValue = value ?? '';

  const items = useMemo(() => {
    const mapped = options.map((option) => ({
      value: String(option.value),
      label: option.label,
      disabled: Boolean(option.disabled),
      isPlaceholder: false,
    }));
    if (placeholder) {
      return [{ value: '', label: placeholder, disabled: false, isPlaceholder: true }, ...mapped];
    }
    return mapped;
  }, [options, placeholder]);

  const selectedIndex = items.findIndex((item) => item.value === String(currentValue));
  const selectedItem = selectedIndex >= 0 ? items[selectedIndex] : null;
  const showPlaceholder = Boolean(placeholder && currentValue === '');
  const displayText = selectedItem ? selectedItem.label : placeholder || '';

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
    const spaceAbove = rect.top - VIEWPORT_PADDING;
    const estimatedHeight = Math.min(items.length * 38 + 12, MENU_MAX_HEIGHT);
    const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      120,
      Math.min(MENU_MAX_HEIGHT, (openUp ? spaceAbove : spaceBelow) - MENU_GAP),
    );
    const maxWidth = window.innerWidth - VIEWPORT_PADDING * 2;
    const left = Math.max(
      VIEWPORT_PADDING,
      Math.min(rect.left, window.innerWidth - Math.min(rect.width, maxWidth) - VIEWPORT_PADDING),
    );

    setMenuPos({
      openUp,
      style: {
        left,
        minWidth: rect.width,
        maxWidth,
        maxHeight,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + MENU_GAP }
          : { top: rect.bottom + MENU_GAP }),
      },
    });
  }, [items.length]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const openMenu = useCallback(() => {
    if (disabled || items.length === 0) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [disabled, items.length, selectedIndex]);

  const selectItem = useCallback(
    (item) => {
      if (!item || item.disabled) return;
      if (item.value !== String(currentValue)) {
        onChange?.({ target: { name, value: item.value } });
      }
      closeMenu(true);
    },
    [currentValue, name, onChange, closeMenu],
  );

  useLayoutEffect(() => {
    if (!open) return undefined;
    updatePosition();
    return undefined;
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open || activeIndex < 0 || !menuRef.current) return;
    menuRef.current.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return undefined;

    const handleMouseDown = (event) => {
      if (
        triggerRef.current?.contains(event.target) ||
        menuRef.current?.contains(event.target)
      ) {
        return;
      }
      closeMenu(false);
    };

    const handleScroll = (event) => {
      if (menuRef.current?.contains(event.target)) return;
      closeMenu(false);
    };

    const handleResize = () => closeMenu(false);

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, closeMenu]);

  const moveHighlight = (step) => {
    if (items.length === 0) return;
    let next = activeIndex;
    for (let i = 0; i < items.length; i += 1) {
      next = (next + step + items.length) % items.length;
      if (!items[next].disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveHighlight(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveHighlight(-1);
        break;
      case 'Home': {
        event.preventDefault();
        const first = items.findIndex((item) => !item.disabled);
        if (first >= 0) setActiveIndex(first);
        break;
      }
      case 'End': {
        event.preventDefault();
        for (let i = items.length - 1; i >= 0; i -= 1) {
          if (!items[i].disabled) {
            setActiveIndex(i);
            break;
          }
        }
        break;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (activeIndex >= 0) selectItem(items[activeIndex]);
        break;
      case 'Escape':
        event.preventDefault();
        closeMenu(true);
        break;
      case 'Tab':
        closeMenu(false);
        break;
      default:
        break;
    }
  };

  return (
    <div
      className={cx(
        'control control--select',
        open && 'control--open',
        error && 'control--error',
        disabled && 'control--disabled',
        className,
      )}
    >
      <button
        ref={triggerRef}
        id={id}
        name={name}
        type="button"
        disabled={disabled}
        className={cx('control__input select__trigger', showPlaceholder && 'control__input--placeholder')}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        <span className="select__value">{displayText}</span>
      </button>

      <span className={cx('control__chevron', open && 'control__chevron--open')}>
        <Icon name="chevronDown" size={18} />
      </span>

      {open &&
        menuPos &&
        createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            className={cx('select-menu', menuPos.openUp && 'select-menu--up')}
            style={menuPos.style}
            aria-label={ariaLabel || placeholder || 'Options'}
          >
            {items.map((item, index) => {
              const isSelected = item.value === String(currentValue);
              const isActive = index === activeIndex;
              return (
                <li
                  key={`${item.value}-${index}`}
                  id={`${listboxId}-opt-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={item.disabled || undefined}
                  className={cx(
                    'select-menu__option',
                    item.isPlaceholder && 'select-menu__option--muted',
                    isSelected && 'select-menu__option--selected',
                    isActive && 'select-menu__option--active',
                    item.disabled && 'select-menu__option--disabled',
                  )}
                  onMouseEnter={() => !item.disabled && setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectItem(item)}
                >
                  <span className="select-menu__label">{item.label}</span>
                  {isSelected && !item.isPlaceholder && (
                    <Icon name="check" size={15} className="select-menu__check" />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}