// src/components/GanttChart.tsx
import React from "react";
import { format, parseISO, differenceInCalendarDays, addDays, startOfDay } from "date-fns";
import { GanttTask } from "../services/taskService";
import { Droppable, Draggable } from "@hello-pangea/dnd";

type Props = {
  tasks: GanttTask[];
  chartStart?: string;
  chartEnd?: string;
  dayWidth?: number; // width for day cell content (borders are counted separately)
  onTaskClick?: (task: GanttTask) => void;
  droppableId?: string;
};

function toDate(dateStr: string) {
  return parseISO(dateStr);
}

export default function GanttChart({
  tasks,
  chartStart,
  chartEnd,
  dayWidth = 28,
  onTaskClick,
  droppableId = "gantt-tasks",
}: Props) {
  // ---------- compute min/max dates from tasks (or fallback) ----------
  let minDate: Date | null = null;
  let maxDate: Date | null = null;

  tasks.forEach(t => {
    const s = toDate(t.startDate);
    const e = toDate(t.endDate);
    if (!minDate || s < minDate) minDate = s;
    if (!maxDate || e > maxDate) maxDate = e;
  });

  if (chartStart) {
    const cs = toDate(chartStart);
    if (!minDate || cs < minDate) minDate = cs;
  }
  if (chartEnd) {
    const ce = toDate(chartEnd);
    if (!maxDate || ce > maxDate) maxDate = ce;
  }

  if (!minDate || !maxDate) {
    minDate = new Date();
    maxDate = addDays(minDate, 30);
  }

  // add small padding left/right so bars aren't cut off
  minDate = addDays(minDate, -7);
  maxDate = addDays(maxDate, 7);

  // make non-null and align to startOfDay (fix timezone/time issues)
  const min = startOfDay(minDate as Date);
  const max = startOfDay(maxDate as Date);

  // ---------- account for borders between day cells ----------
  const borderPx = 1; // px width of right border for each day cell
  const effectiveDayWidth = dayWidth + borderPx; // pixel step for each day

  const totalDays = differenceInCalendarDays(max, min) + 1;
  const containerMinWidth = Math.max(700, totalDays * effectiveDayWidth);

  // build days array
  const days: Date[] = [];
  for (let i = 0; i < totalDays; i++) days.push(addDays(min, i));

  // build months grouping
  type MonthBlock = { key: string; label: string; count: number };
  const months: MonthBlock[] = [];
  let curMonth = format(days[0], "yyyy-MM");
  let count = 0;
  days.forEach(d => {
    const m = format(d, "yyyy-MM");
    if (m !== curMonth) {
      months.push({ key: curMonth, label: format(parseISO(curMonth + "-01"), "LLLL yyyy"), count });
      curMonth = m;
      count = 0;
    }
    count++;
  });
  months.push({ key: curMonth, label: format(parseISO(curMonth + "-01"), "LLLL yyyy"), count });

  // helper to get pixel offsets (rounded)
  const daysBetween = (a: Date, b: Date) => differenceInCalendarDays(a, b);
  const pix = (daysCount: number) => Math.round(daysCount * effectiveDayWidth);

  return (
    <div style={{ overflow: "auto", borderRadius: 8, background: "white", padding: 8 }}>
      <div style={{ minWidth: containerMinWidth }}>
        {/* Months row */}
        <div style={{ display: "flex", alignItems: "center", height: 36 }}>
          <div style={{ width: 200, flex: "0 0 auto" }} />
          <div style={{ display: "flex", flex: 1 }}>
            {months.map(m => (
              <div
                key={m.key}
                style={{
                  width: pix(m.count),
                  textAlign: "center",
                  fontWeight: 700,
                  padding: "6px 4px",
                  borderBottom: "1px solid #e6eef8",
                  boxSizing: "border-box",
                }}
              >
                {m.label}
              </div>
            ))}
          </div>
        </div>

        {/* Days row */}
        <div style={{ display: "flex", alignItems: "center", height: 28 }}>
          <div style={{ width: 200, flex: "0 0 auto" }} />
          <div style={{ display: "flex", flex: 1 }}>
            {days.map((d, idx) => (
              <div
                key={idx}
                style={{
                  width: effectiveDayWidth,
                  boxSizing: "border-box",
                  textAlign: "center",
                  fontSize: 12,
                  color: "#475569",
                  paddingTop: 4,
                  borderRight: `${borderPx}px solid rgba(15,23,42,0.04)`,
                }}
              >
                {format(d, "d")}
              </div>
            ))}
          </div>
        </div>

        <div style={{ height: 8 }} />

        {/* rows: Droppable + Draggable */}
        <Droppable droppableId={droppableId}>
          {(dropProvided) => (
            <div ref={dropProvided.innerRef} {...dropProvided.droppableProps}>
              {tasks.map((task, rowIdx) => {
                // use startOfDay for task dates to avoid timezone/time problems
                const taskStart = startOfDay(toDate(task.startDate));
                const taskEnd = startOfDay(toDate(task.endDate));

                const startOffsetDays = daysBetween(taskStart, min);
                const lengthDays = daysBetween(taskEnd, taskStart) + 1;

                const leftPx = pix(startOffsetDays);
                const widthPx = Math.max(6, pix(lengthDays));

                return (
                  <Draggable key={task.id} draggableId={task.id} index={rowIdx}>
                    {(draggableProvided, snapshot) => (
                      <div
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          minHeight: 44,
                          borderBottom: "1px solid rgba(2,6,23,0.04)",
                          position: "relative",
                          background: snapshot.isDragging ? "#f8fafc" : "transparent",
                          ...draggableProvided.draggableProps.style,
                        }}
                      >
                        {/* name column - drag handle */}
                        <div
                          style={{
                            width: 200,
                            padding: "8px 10px",
                            boxSizing: "border-box",
                            flex: "0 0 auto",
                            cursor: "grab",
                          }}
                          {...draggableProvided.dragHandleProps}
                        >
                          <div style={{ fontWeight: 600 }}>{task.title}</div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>{task.assignees?.join(", ")}</div>
                        </div>

                        {/* timeline column */}
                        <div style={{ position: "relative", flex: 1, height: 44 }}>
                          <div
                            onClick={() => onTaskClick?.(task)}
                            title={`${task.title} (${task.startDate} — ${task.endDate})`}
                            style={{
                              position: "absolute",
                              left: leftPx,
                              top: 8,
                              height: 28,
                              width: widthPx,
                              borderRadius: 6,
                              background: "#60a5fa",
                              color: "white",
                              display: "flex",
                              alignItems: "center",
                              paddingLeft: 8,
                              boxSizing: "border-box",
                              cursor: "pointer",
                              userSelect: "none",
                            }}
                          >
                            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {task.title}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {dropProvided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
}
