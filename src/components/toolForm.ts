/**
 * Shared styles for the form fields on the free tool and template pages.
 *
 * Fields keep one height across inputs, selects and date pickers, so a row
 * lines up in every browser. Number inputs hide their steppers (Safari always
 * draws them and they eat the room the value needs; arrow keys still step),
 * selects draw their own chevron (Safari ignores padding on a native select),
 * and `color-scheme: dark` keeps date pickers readable on the dark panels.
 */
export const fieldClass =
  'block h-10 w-full min-w-0 rounded-lg border border-white/[0.1] bg-[#06080d] px-3 text-sm text-white outline-none [color-scheme:dark] placeholder:text-white/35 focus:border-cyan-300/50 disabled:cursor-not-allowed disabled:opacity-50 [&[type=number]]:[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

export const selectClass = `${fieldClass} tool-select`;

/** Small label above a field inside a line-item row. One line, never wraps. */
export const rowLabelClass = 'block truncate text-[11px] text-white/45';

/**
 * Line-item rows. The list is a size container, so a row lays out by the
 * width of its panel, not the viewport. A row is six columns plus a fixed
 * column for the remove button, which sits at the top right; `rowWideClass`
 * switches to twelve columns once the panel is at least 32rem wide.
 */
export const rowListClass = '@container space-y-3';
export const rowClass =
  'grid grid-cols-[repeat(6,minmax(0,1fr))_2.25rem] items-end gap-2 rounded-xl border border-white/[0.06] p-3';
export const rowWideClass = `${rowClass} @lg:grid-cols-[repeat(12,minmax(0,1fr))_2.25rem]`;
export const removeButtonClass =
  'col-start-7 row-start-1 flex h-10 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white';
export const removeButtonWideClass = `${removeButtonClass} @lg:col-start-13`;

/** Multi-line notes field: the field style without the fixed single-line height. */
export const textareaClass = fieldClass.replace('h-10', 'min-h-20 py-2');
