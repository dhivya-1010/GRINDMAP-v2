export function getChartTheme(theme) {
  const isDark = theme === "dark";
  return {
    axisStroke: isDark ? "#a1a1aa" : "#475569",
    gridStroke: isDark ? "rgba(161, 161, 170, 0.16)" : "rgba(100, 116, 139, 0.18)",
    tooltipStyle: {
      backgroundColor: isDark ? "#18181b" : "#ffffff",
      border: isDark ? "1px solid #27272a" : "1px solid #e2e8f0",
      borderRadius: "10px",
      color: isDark ? "#f8fafc" : "#0f172a",
      fontSize: "12px",
      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15)",
    },
    tooltipItemStyle: {
      color: isDark ? "#e4e4e7" : "#1e293b",
    },
  };
}
