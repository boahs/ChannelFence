export function buttonAppearance(element: Element) {
  const style = getComputedStyle(element);
  const luminance = (color: string) => {
    const channels = color.match(/[\d.]+/g)!.slice(0, 3).map((value) => {
      const channel = Number(value) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const foreground = luminance(style.color);
  const background = luminance(style.backgroundColor);
  return {
    contrast: (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05),
    color: style.color,
    background: style.backgroundColor,
    opacity: Number(style.opacity),
    cursor: style.cursor,
    focusVisible: element.matches(":focus-visible"),
    outlineStyle: style.outlineStyle,
    outlineWidth: parseFloat(style.outlineWidth)
  };
}
