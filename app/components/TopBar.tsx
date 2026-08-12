// ============================================================
// TopBar — Fixed top navigation layer
// LEFT: LiveClock | CENTER: ListenerCount | RIGHT: SocialLinks
// ============================================================

import LiveClock from "./LiveClock";
import ListenerCount from "./ListenerCount";
import SocialLinks from "./SocialLinks";

export default function TopBar() {
  return (
    <header
      className="
        fixed top-0 left-0 right-0
        z-30
        flex items-center justify-between
        px-5
        pt-safe
        pointer-events-none
      "
      style={{
        paddingTop: `max(0.75rem, env(safe-area-inset-top))`,
        paddingLeft: `max(1.25rem, env(safe-area-inset-left))`,
        paddingRight: `max(1.25rem, env(safe-area-inset-right))`,
        paddingBottom: "0.75rem",
      }}
    >
      {/* Left — Clock */}
      <div className="pointer-events-auto">
        <LiveClock />
      </div>

      {/* Center — Listener count */}
      <div className="pointer-events-auto">
        <ListenerCount />
      </div>

      {/* Right — Social links */}
      <div className="pointer-events-auto">
        <SocialLinks />
      </div>
    </header>
  );
}
