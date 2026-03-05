/**
 * components/tracking/StatusTimeline.jsx
 *
 * Visual progress bar showing where a complaint is in the resolution pipeline.
 *
 * Props:
 *   currentStatus — string matching one of STATUS_ORDER values
 */

import { STATUS_ORDER } from "@/constants/index.js";
import "./StatusTimeline.css";

export default function StatusTimeline({ currentStatus }) {
  const activeIdx = STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="timeline-bar">
      <div className="timeline-bar-title">Resolution Progress</div>
      <div className="timeline-steps" role="list">
        {STATUS_ORDER.map((step, i) => {
          const isDone   = i < activeIdx;
          const isActive = i === activeIdx;
          return (
            <div
              key={step}
              className="timeline-step"
              role="listitem"
              aria-current={isActive ? "step" : undefined}
            >
              <div className={`timeline-dot ${isDone ? "done" : ""} ${isActive ? "active" : ""}`}>
                {isDone ? "✓" : i + 1}
              </div>
              <div className={`timeline-label ${isActive ? "active" : ""}`}>
                {step}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
