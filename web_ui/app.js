const STORAGE_KEY = "nestra_user";
const PREFS_KEY = "nestra_prefs";

const appState = {
  authScreen: "welcome", // welcome | login | register | forgot | otp | success
  otpPurpose: "register",
  activeScreen: "dashboard",
  onboardingDone: false,
  selectedTimelineFilter: "all",
  selectedRoom: "all",
  authError: "",
  infoMessage: "",
  drawerOpen: false,
  biometricEnabled: true,
  user: safeParse(localStorage.getItem(STORAGE_KEY)) || null,
  prefs: Object.assign(
    {
      pushAlerts: true,
      loginAlerts: true,
      geofence: true,
      childSafe: false,
      packageMode: true,
      nightPatrol: true,
    },
    safeParse(localStorage.getItem(PREFS_KEY)) || {},
  ),
  pendingRegistration: null,
  navItems: [
    { id: "dashboard", label: "Home", icon: "⌂" },
    { id: "rooms", label: "Rooms", icon: "▦" },
    { id: "security", label: "Secure", icon: "◉" },
    { id: "automation", label: "Auto", icon: "∞" },
    { id: "more", label: "More", icon: "⋯" },
  ],
  rooms: [
    { id: "entrance", name: "Entrance", icon: "🚪", temperature: 20, light: true, lock: true, camera: "online" },
    { id: "living", name: "Living Room", icon: "🛋", temperature: 22, light: true, lock: null, camera: "online" },
    { id: "kitchen", name: "Kitchen", icon: "🍽", temperature: 23, light: true, lock: null, camera: "idle" },
    { id: "bedroom", name: "Bedroom", icon: "🛏", temperature: 19, light: false, lock: null, camera: "idle" },
    { id: "garage", name: "Garage", icon: "🚘", temperature: 17, light: false, lock: true, camera: "online" },
    { id: "utilities", name: "Utilities", icon: "⚡", temperature: 21, light: true, lock: true, camera: "online" },
  ],
  routines: [
    { id: "morning", name: "Morning Mode", description: "Open blinds, warm floors, kitchen prep.", enabled: true },
    { id: "away", name: "Away Guard", description: "Lock all doors, arm perimeter, reduce HVAC.", enabled: true },
    { id: "sleep", name: "Sleep Shield", description: "Dim lights, lock doors, interior patrol.", enabled: true },
    { id: "vacation", name: "Vacation Presence", description: "Create presence and strict access.", enabled: false },
    { id: "delivery", name: "Package Delivery", description: "Porch unlock window + camera track.", enabled: true },
  ],
  alerts: [
    { id: 1, type: "security", title: "Front Door unlocked", details: "By Maya via Face ID", time: "2 min ago", level: "safe" },
    { id: 2, type: "activity", title: "Motion detected in Garage", details: "Pet-safe filter reduced confidence", time: "14 min ago", level: "warn" },
    { id: 3, type: "login", title: "Unusual login challenge", details: "New iPad required OTP", time: "Today 07:44", level: "danger" },
    { id: 4, type: "automation", title: "Away Guard enabled", details: "Triggered by geofence exit", time: "Today 08:03", level: "safe" },
    { id: 5, type: "delivery", title: "Package delivered", details: "Courier mode auto-locked after 90 sec", time: "Yesterday", level: "safe" },
  ],
  trustedDevices: [
    { name: "Maya iPhone 16 Pro", lastSeen: "Now", status: "Trusted" },
    { name: "NestHub - Living Room", lastSeen: "2m ago", status: "Trusted" },
    { name: "Ravi MacBook Air", lastSeen: "5h ago", status: "Restricted" },
  ],
  familyRoles: [
    { name: "Maya", role: "Owner", access: "Full + Emergency" },
    { name: "Ravi", role: "Adult", access: "Standard + Garage" },
    { name: "Nora", role: "Child", access: "Bedroom + Lights only" },
    { name: "Guest Pass", role: "Temporary", access: "Entrance 18:00-21:00" },
  ],
  supportFaq: [
    {
      q: "How does emergency lockdown work?",
      a: "Lockdown instantly secures all compatible locks and escalates alarm mode. Device confirmations are tracked for reliable operation.",
    },
    {
      q: "How are OTP and biometric sign-in handled?",
      a: "OTP and biometric sign-in are verified by secure authentication services using device-bound credentials.",
    },
    {
      q: "Can I invite installers safely?",
      a: "Create limited-time guest passes with role restrictions and time windows.",
    },
  ],
};

function safeParse(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function savePrefs() {
  localStorage.setItem(PREFS_KEY, JSON.stringify(appState.prefs));
}

function setUser(user) {
  appState.user = user;
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function root() {
  return document.getElementById("app");
}

function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderAppShell(content, opts = {}) {
  const showNav = opts.showNav !== false;
  const showHeader = opts.showHeader !== false;

  return `
    <section class="phone-shell">
      <div class="status-bar">
        <span>${nowTime()}</span>
        <span>Secure Link • 5G • 100%</span>
      </div>
      ${
        showHeader
          ? `
        <header class="app-header">
          <div class="top-row">
            <div class="brand">
              <div class="brand-mark">⌂</div>
              <div>
                <h1>NESTRA Home</h1>
                <small>Security Layer 4.0</small>
              </div>
            </div>
            <div class="row">
              <button class="icon-btn" data-action="open-notifications" aria-label="Notifications">🔔</button>
              <button class="icon-btn" data-action="open-menu" aria-label="Open menu">☰</button>
            </div>
          </div>
        </header>`
          : ""
      }
      <main class="content">${content}</main>
      ${showNav ? renderBottomNav() : ""}
      ${showNav ? '<button class="fab" data-action="quick-scene" aria-label="Quick scene">+</button>' : ""}
    </section>
  `;
}

function renderBottomNav() {
  return `
    <nav class="bottom-nav" aria-label="Primary">
      ${appState.navItems
        .map(
          (item) => `
        <button class="nav-btn ${appState.activeScreen === item.id ? "active" : ""}" data-nav="${item.id}">
          <span>${item.icon}</span>
          <span>${item.label}</span>
        </button>
      `,
        )
        .join("")}
    </nav>
  `;
}

function render() {
  if (!appState.user) {
    renderAuthFlow();
    return;
  }

  if (appState.activeScreen === "more") {
    renderMoreScreen();
    return;
  }

  const content = renderMainScreen();
  root().innerHTML = renderAppShell(content);
  bindCommonAppEvents();
  bindScreenEvents();
}

function renderAuthFlow() {
  const content = `
    <section class="auth-wrap screen">
      ${renderAuthHeader()}
      ${renderAuthBody()}
    </section>
  `;
  root().innerHTML = renderAppShell(content, { showNav: false, showHeader: false });
  bindAuthEvents();
}

function renderAuthHeader() {
  return `
    <div class="auth-brand">
      <div class="brand">
        <div class="brand-mark">⌂</div>
        <div>
          <h1>NESTRA Secure Home</h1>
          <small>Feels like your house, secured by design.</small>
        </div>
      </div>
    </div>
  `;
}

function renderAuthBody() {
  const screen = appState.authScreen;
  if (screen === "welcome") return renderWelcome();
  if (screen === "login") return renderLogin();
  if (screen === "register") return renderRegister();
  if (screen === "forgot") return renderForgot();
  if (screen === "otp") return renderOtp();
  return renderSuccess();
}

function renderWelcome() {
  return `
    <article class="hero-card">
      <h2 class="title">A living digital house</h2>
      <p class="subtitle">
        Control comfort, access, and safety from one premium interface built around real rooms, trusted people, and secure routines.
      </p>
      <div class="grid-2" style="margin-top: 14px;">
        <div class="metric">
          <div class="label">Protected Zones</div>
          <div class="value">8</div>
        </div>
        <div class="metric">
          <div class="label">Trusted Devices</div>
          <div class="value">23</div>
        </div>
      </div>
      <div class="grid-2" style="margin-top: 10px;">
        <button class="button button-primary" data-action="goto-login">Log In</button>
        <button class="button button-secondary" data-action="goto-register">Create Account</button>
      </div>
      <div class="divider"></div>
      <p class="muted">
        Your secure household experience is powered by protected authentication and trusted device sessions.
      </p>
    </article>
  `;
}

function renderLogin() {
  return `
    <section class="card">
      <div class="auth-tabs">
        <button class="auth-tab active">Login</button>
        <button class="auth-tab" data-action="goto-register">Register</button>
        <button class="auth-tab" data-action="goto-welcome">Overview</button>
      </div>
      ${appState.infoMessage ? `<div class="info-msg">${escapeHtml(appState.infoMessage)}</div>` : ""}
      ${appState.authError ? `<div class="error-msg">${escapeHtml(appState.authError)}</div>` : ""}
      <form id="login-form">
        <div class="field">
          <label class="label" for="login-email">Email</label>
          <input class="input" id="login-email" name="email" type="email" required placeholder="maya@home.com" />
        </div>
        <div class="field">
          <label class="label" for="login-password">Password</label>
          <input class="input" id="login-password" name="password" type="password" required placeholder="Min 8 chars" />
        </div>
        <div class="row-between" style="margin-bottom: 10px;">
          <button class="button button-ghost" type="button" data-action="simulate-biometric">Use Face ID</button>
          <button class="button button-ghost" type="button" data-action="goto-forgot">Forgot password</button>
        </div>
        <button class="button button-primary" type="submit">Continue to Secure OTP</button>
      </form>
    </section>
  `;
}

function renderRegister() {
  return `
    <section class="card">
      <div class="auth-tabs">
        <button class="auth-tab" data-action="goto-login">Login</button>
        <button class="auth-tab active">Register</button>
        <button class="auth-tab" data-action="goto-welcome">Overview</button>
      </div>
      ${appState.authError ? `<div class="error-msg">${escapeHtml(appState.authError)}</div>` : ""}
      <form id="register-form">
        <div class="field">
          <label class="label" for="reg-name">Full name</label>
          <input class="input" id="reg-name" name="name" required placeholder="Maya Chen" />
        </div>
        <div class="field">
          <label class="label" for="reg-email">Email</label>
          <input class="input" id="reg-email" name="email" type="email" required placeholder="maya@home.com" />
        </div>
        <div class="field">
          <label class="label" for="reg-phone">Phone (optional)</label>
          <input class="input" id="reg-phone" name="phone" placeholder="+1 555 300 4401" />
        </div>
        <div class="field">
          <label class="label" for="reg-password">Password</label>
          <input class="input" id="reg-password" name="password" type="password" required />
        </div>
        <div class="field">
          <label class="label" for="reg-confirm">Confirm password</label>
          <input class="input" id="reg-confirm" name="confirmPassword" type="password" required />
        </div>
        <button class="button button-primary" type="submit">Create account and verify</button>
      </form>
    </section>
  `;
}

function renderForgot() {
  return `
    <section class="card">
      <h2 class="title">Reset access</h2>
      <p class="subtitle">We will send a verification code to your email.</p>
      ${appState.infoMessage ? `<div class="info-msg">${escapeHtml(appState.infoMessage)}</div>` : ""}
      <form id="forgot-form">
        <div class="field">
          <label class="label" for="forgot-email">Email</label>
          <input class="input" id="forgot-email" name="email" type="email" required placeholder="maya@home.com" />
        </div>
        <button class="button button-primary" type="submit">Send reset code</button>
        <button class="button button-secondary" type="button" data-action="goto-login">Back to login</button>
      </form>
    </section>
  `;
}

function renderOtp() {
  return `
    <section class="card">
      <h2 class="title">2FA verification</h2>
      <p class="subtitle">Enter your one-time passcode to continue.</p>
      ${appState.authError ? `<div class="error-msg">${escapeHtml(appState.authError)}</div>` : ""}
      <form id="otp-form">
        <div class="field">
          <label class="label" for="otp-code">One-time passcode</label>
          <input class="input" id="otp-code" name="code" required maxlength="6" placeholder="6-digit code" />
        </div>
        <button class="button button-primary" type="submit">Verify secure access</button>
        <button class="button button-secondary" type="button" data-action="resend-otp">Resend code</button>
      </form>
    </section>
  `;
}

function renderSuccess() {
  return `
    <section class="hero-card">
      <h2 class="title">Setup complete</h2>
      <p class="subtitle">Your secure household profile is ready. Continue to your live home overview.</p>
      <div class="grid-2" style="margin-top: 12px;">
        <div class="metric"><div class="label">Household role</div><div class="value">Owner</div></div>
        <div class="metric"><div class="label">Trust score</div><div class="value">98%</div></div>
      </div>
      <button class="button button-primary" style="width: 100%; margin-top: 12px;" data-action="enter-app">
        Enter NESTRA
      </button>
    </section>
  `;
}

function renderMainScreen() {
  if (appState.activeScreen === "dashboard") return renderDashboard();
  if (appState.activeScreen === "rooms") return renderRooms();
  if (appState.activeScreen === "security") return renderSecurity();
  if (appState.activeScreen === "automation") return renderAutomation();
  return renderEnergy();
}

function renderDashboard() {
  return `
    <section class="screen">
      <article class="hero-card">
        <div class="row-between">
          <div>
            <h2 class="title">Good evening, ${escapeHtml(firstName(appState.user?.name || "Owner"))}</h2>
            <p class="subtitle">All critical zones monitored. Security confidence high.</p>
          </div>
          <span class="pill pill-safe">Secure</span>
        </div>
        <div class="grid-2" style="margin-top: 12px;">
          <div class="metric"><div class="label">Door locks</div><div class="value">5 / 6</div></div>
          <div class="metric"><div class="label">Active devices</div><div class="value">26</div></div>
          <div class="metric"><div class="label">Indoor avg temp</div><div class="value">21.3°</div></div>
          <div class="metric"><div class="label">Energy today</div><div class="value">18.4 kWh</div></div>
        </div>
      </article>

      <article class="card">
        <div class="row-between">
          <h3 class="title" style="font-size: 15px;">Quick Actions</h3>
          <span class="muted">House-wide controls</span>
        </div>
        <div class="grid-2" style="margin-top: 10px;">
          <button class="button button-secondary" data-action="quick-lock">Lock all doors</button>
          <button class="button button-secondary" data-action="quick-lights">Night lighting</button>
          <button class="button button-secondary" data-action="quick-patrol">Patrol mode</button>
          <button class="button button-danger" data-action="emergency-lockdown">Emergency lockdown</button>
        </div>
      </article>

      <article class="card">
        <div class="row-between">
          <h3 class="title" style="font-size: 15px;">Recent Alerts</h3>
          <button class="button button-ghost" data-action="open-timeline">View all</button>
        </div>
        <div style="margin-top: 10px;">
          ${appState.alerts
            .slice(0, 3)
            .map(
              (a) => `
            <div class="list-item">
              <div class="row-between">
                <h4>${escapeHtml(a.title)}</h4>
                <span class="pill pill-${a.level}">${escapeHtml(a.time)}</span>
              </div>
              <p class="muted">${escapeHtml(a.details)}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      </article>

      <article class="card">
        <div class="row-between">
          <h3 class="title" style="font-size: 15px;">Maintenance & Health</h3>
          <span class="pill pill-warn">1 due</span>
        </div>
        <div class="list-item" style="margin-top: 10px;">
          <h4>Hub health monitor</h4>
          <p class="muted">Primary hub uptime 32 days. Mesh signal 92%. Backup battery 83%.</p>
        </div>
      </article>
    </section>
  `;
}

function renderRooms() {
  const filtered = appState.selectedRoom === "all" ? appState.rooms : appState.rooms.filter((r) => r.id === appState.selectedRoom);
  return `
    <section class="screen">
      <article class="card">
        <div class="row-between">
          <h2 class="title">Room Control</h2>
          <span class="muted">Tap toggles to control devices</span>
        </div>
        <div class="chip-group" style="margin-top: 10px;">
          <button class="chip ${appState.selectedRoom === "all" ? "active" : ""}" data-room-filter="all">All</button>
          ${appState.rooms
            .map(
              (room) =>
                `<button class="chip ${appState.selectedRoom === room.id ? "active" : ""}" data-room-filter="${room.id}">${escapeHtml(room.name)}</button>`,
            )
            .join("")}
        </div>
      </article>
      ${filtered.map((room) => renderRoomCard(room)).join("")}
    </section>
  `;
}

function renderRoomCard(room) {
  return `
    <article class="room-card">
      <div class="room-head">
        <div>
          <h3 class="title" style="font-size: 15px;">${room.icon} ${escapeHtml(room.name)}</h3>
          <p class="muted">Temp ${room.temperature}° • Camera ${escapeHtml(room.camera)}</p>
        </div>
        <span class="pill ${room.camera === "online" ? "pill-safe" : "pill-warn"}">${room.camera === "online" ? "Live" : "Idle"}</span>
      </div>
      <div class="grid-2">
        <button class="button button-secondary" data-toggle="light" data-room-id="${room.id}">
          Lights: ${room.light ? "On" : "Off"}
        </button>
        <button class="button button-secondary" data-adjust-temp="${room.id}">Set climate</button>
        ${
          room.lock !== null
            ? `<button class="button button-secondary" data-toggle="lock" data-room-id="${room.id}">Door: ${room.lock ? "Locked" : "Unlocked"}</button>`
            : `<button class="button button-secondary" data-room-audio="${room.id}">Ambient audio</button>`
        }
        <button class="button button-ghost" data-camera="${room.id}">Camera feed</button>
      </div>
    </article>
  `;
}

function renderSecurity() {
  return `
    <section class="screen">
      <article class="hero-card">
        <div class="row-between">
          <h2 class="title">Security Hub</h2>
          <span class="pill pill-safe">Armed Home</span>
        </div>
        <p class="subtitle">Perimeter sensors active. AI anomaly detection running on-site.</p>
        <div class="grid-2" style="margin-top: 10px;">
          <button class="button button-secondary" data-action="mode-home">Home Mode</button>
          <button class="button button-secondary" data-action="mode-away">Away Mode</button>
          <button class="button button-secondary" data-action="mode-night">Night Patrol</button>
          <button class="button button-danger" data-action="emergency-lockdown">Lockdown</button>
        </div>
      </article>

      <article class="card">
        <h3 class="title" style="font-size: 15px;">Camera Overview</h3>
        <div class="grid-2" style="margin-top: 10px;">
          <div class="metric"><div class="label">Entrance Cam</div><div class="value">LIVE</div></div>
          <div class="metric"><div class="label">Garage Cam</div><div class="value">LIVE</div></div>
          <div class="metric"><div class="label">Backyard Cam</div><div class="value">IDLE</div></div>
          <div class="metric"><div class="label">Hallway Cam</div><div class="value">LIVE</div></div>
        </div>
      </article>

      <article class="card">
        <div class="row-between">
          <h3 class="title" style="font-size: 15px;">Trusted Device List</h3>
          <button class="button button-ghost" data-action="add-trusted">+ Add</button>
        </div>
        <div style="margin-top: 10px;">
          ${appState.trustedDevices
            .map(
              (d) => `
            <div class="list-item">
              <div class="row-between">
                <h4>${escapeHtml(d.name)}</h4>
                <span class="pill ${d.status === "Trusted" ? "pill-safe" : "pill-warn"}">${escapeHtml(d.status)}</span>
              </div>
              <p class="muted">Last seen: ${escapeHtml(d.lastSeen)}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      </article>
    </section>
  `;
}

function renderAutomation() {
  return `
    <section class="screen">
      <article class="hero-card">
        <h2 class="title">Automation & Routines</h2>
        <p class="subtitle">Create secure, context-aware behavior with time, motion, geofence, and weather signals.</p>
      </article>
      <article class="card">
        <h3 class="title" style="font-size: 15px;">Preset Scenarios</h3>
        <div style="margin-top: 10px;">
          ${appState.routines.map((r) => renderRoutine(r)).join("")}
        </div>
      </article>
      <article class="card">
        <h3 class="title" style="font-size: 15px;">Automation Builder</h3>
        <div class="field" style="margin-top: 10px;">
          <label class="label">When</label>
          <select class="input">
            <option>Sunset + Front Door closed</option>
            <option>Motion after 23:00</option>
            <option>Everyone left geofence</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Then</label>
          <select class="input">
            <option>Arm night patrol + lock all</option>
            <option>Activate package mode</option>
            <option>Set comfort temperature 20°</option>
          </select>
        </div>
        <button class="button button-primary" data-action="save-automation">Save routine</button>
      </article>
    </section>
  `;
}

function renderRoutine(routine) {
  return `
    <div class="list-item">
      <div class="row-between">
        <h4>${escapeHtml(routine.name)}</h4>
        <div class="switch ${routine.enabled ? "on" : ""}" data-toggle-routine="${routine.id}"></div>
      </div>
      <p class="muted">${escapeHtml(routine.description)}</p>
    </div>
  `;
}

function renderEnergy() {
  const bars = [48, 66, 58, 81, 69, 52, 74];
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return `
    <section class="screen">
      <article class="hero-card">
        <div class="row-between">
          <h2 class="title">Energy & Utilities</h2>
          <span class="pill pill-safe">-11% vs last week</span>
        </div>
        <p class="subtitle">Optimization engine suggests balanced comfort and cost-saving automation.</p>
        <div class="grid-3" style="margin-top: 10px;">
          <div class="metric"><div class="label">Today</div><div class="value">18.4</div></div>
          <div class="metric"><div class="label">Peak</div><div class="value">3.1</div></div>
          <div class="metric"><div class="label">Backup</div><div class="value">83%</div></div>
        </div>
        <div class="chart">
          ${bars
            .map(
              (h, i) => `
            <div>
              <div class="bar" style="height:${h}px;"></div>
              <div class="bar-label">${labels[i]}</div>
            </div>
          `,
            )
            .join("")}
        </div>
      </article>

      <article class="card">
        <h3 class="title" style="font-size: 15px;">Consumption by Room</h3>
        <div style="margin-top: 10px;">
          <div class="list-item"><div class="row-between"><h4>Kitchen</h4><span class="pill pill-warn">5.1 kWh</span></div></div>
          <div class="list-item"><div class="row-between"><h4>Living Room</h4><span class="pill pill-safe">4.6 kWh</span></div></div>
          <div class="list-item"><div class="row-between"><h4>Garage + EV</h4><span class="pill pill-warn">6.8 kWh</span></div></div>
          <div class="list-item"><div class="row-between"><h4>Bedroom</h4><span class="pill pill-safe">1.9 kWh</span></div></div>
        </div>
      </article>

      <article class="card">
        <h3 class="title" style="font-size: 15px;">Optimization tips</h3>
        <div class="list-item" style="margin-top: 10px;"><p class="muted">Shift EV charging to 01:00-05:00 for lower tariff and less grid strain.</p></div>
        <div class="list-item"><p class="muted">Enable climate intelligence to pre-cool based on tomorrow's weather forecast.</p></div>
      </article>
    </section>
  `;
}

function renderMoreScreen() {
  const content = `
    <section class="screen">
      <article class="card">
        <h2 class="title">More Modules</h2>
        <p class="subtitle">Feature-rich sections that make the app feel mature and complete.</p>
        <div class="grid-2" style="margin-top: 10px;">
          <button class="button button-secondary" data-more="timeline">Activity Timeline</button>
          <button class="button button-secondary" data-more="profile">Profile & Settings</button>
          <button class="button button-secondary" data-more="support">Support Center</button>
          <button class="button button-secondary" data-more="roles">Household Roles</button>
        </div>
      </article>
      ${renderMoreSection()}
    </section>
  `;
  root().innerHTML = renderAppShell(content);
  bindCommonAppEvents();
  bindMoreEvents();
}

function renderMoreSection() {
  const section = appState.moreSection || "timeline";
  if (section === "profile") return renderProfileSection();
  if (section === "support") return renderSupportSection();
  if (section === "roles") return renderRolesSection();
  return renderTimelineSection();
}

function renderTimelineSection() {
  const filter = appState.selectedTimelineFilter;
  const shown = filter === "all" ? appState.alerts : appState.alerts.filter((a) => a.type === filter);
  return `
    <article class="card">
      <div class="row-between">
        <h3 class="title" style="font-size: 15px;">Notifications Timeline</h3>
        <span class="muted">${shown.length} items</span>
      </div>
      <div class="chip-group" style="margin-top: 10px;">
        ${["all", "security", "activity", "automation", "login", "delivery"]
          .map(
            (t) =>
              `<button class="chip ${filter === t ? "active" : ""}" data-alert-filter="${t}">${t === "all" ? "All" : capitalize(t)}</button>`,
          )
          .join("")}
      </div>
      <div class="timeline">
        ${shown
          .map(
            (a) => `
          <div class="timeline-item">
            <div class="row-between">
              <strong>${escapeHtml(a.title)}</strong>
              <span class="pill pill-${a.level}">${escapeHtml(a.time)}</span>
            </div>
            <p class="muted">${escapeHtml(a.details)}</p>
          </div>
        `,
          )
          .join("")}
      </div>
    </article>
  `;
}

function renderProfileSection() {
  return `
    <article class="card">
      <h3 class="title" style="font-size: 15px;">Profile & Settings</h3>
      <div style="margin-top: 10px;">
        ${renderPref("Push notifications", "pushAlerts")}
        ${renderPref("Login anomaly alerts", "loginAlerts")}
        ${renderPref("Geofencing routines", "geofence")}
        ${renderPref("Child-safe restrictions", "childSafe")}
        ${renderPref("Package delivery mode", "packageMode")}
        ${renderPref("Smart night patrol", "nightPatrol")}
      </div>
      <div class="list-item">
        <h4>Appearance</h4>
        <p class="muted">Theme style: Premium Light • Accent: Slate Teal</p>
      </div>
      <div class="list-item">
        <h4>Developer mode</h4>
        <p class="muted">App version 4.0.0 • API mode enabled.</p>
      </div>
      <button class="button button-danger" style="width:100%;" data-action="logout">Sign out</button>
    </article>
  `;
}

function renderPref(label, key) {
  return `
    <div class="list-item">
      <div class="row-between">
        <h4>${escapeHtml(label)}</h4>
        <div class="switch ${appState.prefs[key] ? "on" : ""}" data-pref="${key}"></div>
      </div>
    </div>
  `;
}

function renderSupportSection() {
  return `
    <article class="card">
      <h3 class="title" style="font-size: 15px;">Contact & Support</h3>
      <div class="list-item" style="margin-top: 10px;">
        <h4>Emergency Line</h4>
        <p class="muted">+1 (555) 010-8400 • 24/7 household incident response</p>
      </div>
      <form id="support-form">
        <div class="field">
          <label class="label" for="support-topic">Topic</label>
          <select class="input" id="support-topic">
            <option>Device installation help</option>
            <option>Security incident review</option>
            <option>Account access issue</option>
          </select>
        </div>
        <div class="field">
          <label class="label" for="support-msg">Message</label>
          <textarea class="input" id="support-msg" rows="3" placeholder="Tell us what happened..."></textarea>
        </div>
        <button class="button button-primary" type="submit">Send request</button>
        <button class="button button-secondary" type="button" data-action="live-chat">Open live chat</button>
      </form>
      <div class="divider"></div>
      ${appState.supportFaq
        .map(
          (f, idx) => `
        <div class="faq-item" data-faq="${idx}">
          <button class="faq-toggle" type="button">${escapeHtml(f.q)}</button>
          <div class="faq-content">${escapeHtml(f.a)}</div>
        </div>
      `,
        )
        .join("")}
    </article>
  `;
}

function renderRolesSection() {
  return `
    <article class="card">
      <h3 class="title" style="font-size: 15px;">Household Member Roles</h3>
      <div style="margin-top: 10px;">
        ${appState.familyRoles
          .map(
            (role) => `
          <div class="list-item">
            <div class="row-between">
              <h4>${escapeHtml(role.name)}</h4>
              <span class="pill pill-safe">${escapeHtml(role.role)}</span>
            </div>
            <p class="muted">${escapeHtml(role.access)}</p>
          </div>
        `,
          )
          .join("")}
      </div>
      <button class="button button-secondary" style="width:100%;" data-action="create-guest-pass">Create temporary guest pass</button>
    </article>
  `;
}

function bindAuthEvents() {
  bindClickActions();
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const forgotForm = document.getElementById("forgot-form");
  const otpForm = document.getElementById("otp-form");

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      appState.authError = "";
      appState.infoMessage = "";
      const form = new FormData(loginForm);
      const email = String(form.get("email") || "").trim();
      const password = String(form.get("password") || "").trim();
      if (!email.includes("@") || password.length < 8) {
        appState.authError = "Use a valid email and password with at least 8 characters.";
        renderAuthFlow();
        return;
      }
      appState.otpPurpose = "login";
      appState.pendingRegistration = { name: email.split("@")[0], email };
      appState.authScreen = "otp";
      renderAuthFlow();
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      appState.authError = "";
      const form = new FormData(registerForm);
      const payload = {
        name: String(form.get("name") || "").trim(),
        email: String(form.get("email") || "").trim(),
        phone: String(form.get("phone") || "").trim(),
        password: String(form.get("password") || ""),
        confirmPassword: String(form.get("confirmPassword") || ""),
      };
      const validationError = validateRegistration(payload);
      if (validationError) {
        appState.authError = validationError;
        renderAuthFlow();
        return;
      }
      appState.pendingRegistration = payload;
      appState.otpPurpose = "register";
      appState.authScreen = "otp";
      renderAuthFlow();
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener("submit", (event) => {
      event.preventDefault();
      appState.infoMessage = "Reset code sent. Use the code from your email.";
      appState.authError = "";
      appState.authScreen = "otp";
      appState.otpPurpose = "reset";
      renderAuthFlow();
    });
  }

  if (otpForm) {
    otpForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(otpForm);
      const code = String(form.get("code") || "").trim();
      if (!code) {
        appState.authError = "Enter the passcode.";
        renderAuthFlow();
        return;
      }
      appState.authError = "";
      appState.infoMessage = "";
      const userName = appState.pendingRegistration?.name || "Resident";
      const userEmail = appState.pendingRegistration?.email || "resident@local.home";
      setUser({ name: userName, email: userEmail, createdAt: new Date().toISOString() });
      appState.authScreen = "success";
      renderAuthFlow();
    });
  }
}

function bindCommonAppEvents() {
  bindClickActions();
  document.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-nav");
      appState.activeScreen = id || "dashboard";
      appState.moreSection = "timeline";
      render();
    });
  });
}

function bindScreenEvents() {
  if (appState.activeScreen === "rooms") bindRoomEvents();
  if (appState.activeScreen === "automation") bindAutomationEvents();
}

function bindRoomEvents() {
  document.querySelectorAll("[data-room-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      appState.selectedRoom = chip.getAttribute("data-room-filter") || "all";
      render();
    });
  });
  document.querySelectorAll("[data-toggle='light']").forEach((button) => {
    button.addEventListener("click", () => {
      const room = roomById(button.getAttribute("data-room-id"));
      if (!room) return;
      room.light = !room.light;
      addAlert("automation", `${room.name} lights ${room.light ? "enabled" : "disabled"}`, "Manual room action");
      render();
    });
  });
  document.querySelectorAll("[data-toggle='lock']").forEach((button) => {
    button.addEventListener("click", () => {
      const room = roomById(button.getAttribute("data-room-id"));
      if (!room || room.lock === null) return;
      room.lock = !room.lock;
      addAlert("security", `${room.name} door ${room.lock ? "locked" : "unlocked"}`, "Room lock state changed");
      render();
    });
  });
  document.querySelectorAll("[data-adjust-temp]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-adjust-temp");
      const room = roomById(id);
      if (!room) return;
      room.temperature = Math.max(16, Math.min(27, room.temperature + (Math.random() > 0.5 ? 1 : -1)));
      addAlert("automation", `${room.name} climate tuned`, `${room.temperature}° target applied`);
      render();
    });
  });
  document.querySelectorAll("[data-camera]").forEach((button) => {
    button.addEventListener("click", () => {
      const room = roomById(button.getAttribute("data-camera"));
      if (!room) return;
      appState.infoMessage = `${room.name} camera feed is connected.`;
      appState.activeScreen = "security";
      render();
    });
  });
}

function bindAutomationEvents() {
  document.querySelectorAll("[data-toggle-routine]").forEach((sw) => {
    sw.addEventListener("click", () => {
      const id = sw.getAttribute("data-toggle-routine");
      const routine = appState.routines.find((item) => item.id === id);
      if (!routine) return;
      routine.enabled = !routine.enabled;
      addAlert("automation", `${routine.name} ${routine.enabled ? "enabled" : "disabled"}`, "Routine state updated");
      render();
    });
  });
}

function bindMoreEvents() {
  document.querySelectorAll("[data-more]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.moreSection = button.getAttribute("data-more") || "timeline";
      renderMoreScreen();
    });
  });

  document.querySelectorAll("[data-alert-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.selectedTimelineFilter = button.getAttribute("data-alert-filter") || "all";
      renderMoreScreen();
    });
  });

  document.querySelectorAll("[data-pref]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.getAttribute("data-pref");
      if (!key) return;
      appState.prefs[key] = !appState.prefs[key];
      savePrefs();
      renderMoreScreen();
    });
  });

  const supportForm = document.getElementById("support-form");
  if (supportForm) {
    supportForm.addEventListener("submit", (event) => {
      event.preventDefault();
      addAlert("activity", "Support request sent", "A support specialist will respond soon.");
      appState.moreSection = "timeline";
      renderMoreScreen();
    });
  }

  document.querySelectorAll("[data-faq]").forEach((item) => {
    item.querySelector(".faq-toggle").addEventListener("click", () => {
      item.classList.toggle("open");
    });
  });
}

function bindClickActions() {
  const actions = {
    "goto-login": () => switchAuth("login"),
    "goto-register": () => switchAuth("register"),
    "goto-welcome": () => switchAuth("welcome"),
    "goto-forgot": () => switchAuth("forgot"),
    "resend-otp": () => {
      appState.infoMessage = "A new passcode has been generated. Enter it to continue.";
      appState.authError = "";
      renderAuthFlow();
    },
    "simulate-biometric": () => {
      appState.infoMessage = "Biometric verified. Continue with OTP.";
      appState.authError = "";
      appState.otpPurpose = "login";
      appState.authScreen = "otp";
      renderAuthFlow();
    },
    "enter-app": () => {
      appState.activeScreen = "dashboard";
      render();
    },
    logout: () => {
      setUser(null);
      appState.authScreen = "welcome";
      appState.authError = "";
      appState.infoMessage = "";
      appState.pendingRegistration = null;
      render();
    },
    "quick-scene": () => {
      addAlert("automation", "Comfort Scene activated", "Lights, climate, and music set to evening profile.");
      notify("Quick scene applied.");
    },
    "quick-lock": () => {
      appState.rooms.forEach((room) => {
        if (room.lock !== null) room.lock = true;
      });
      addAlert("security", "All lockable doors secured", "Quick action from dashboard.");
      render();
    },
    "quick-lights": () => {
      appState.rooms.forEach((room) => {
        room.light = room.id !== "bedroom";
      });
      addAlert("automation", "Night lighting profile enabled", "Adaptive hallway brightness active.");
      render();
    },
    "quick-patrol": () => {
      appState.prefs.nightPatrol = true;
      savePrefs();
      addAlert("security", "Smart night patrol enabled", "Interior routes now active.");
      render();
    },
    "emergency-lockdown": () => {
      appState.rooms.forEach((room) => {
        if (room.lock !== null) room.lock = true;
      });
      addAlert("security", "Emergency lockdown executed", "All critical doors locked and alarms elevated.");
      notify("Lockdown engaged.");
      render();
    },
    "open-timeline": () => {
      appState.activeScreen = "more";
      appState.moreSection = "timeline";
      render();
    },
    "open-notifications": () => {
      appState.activeScreen = "more";
      appState.moreSection = "timeline";
      render();
    },
    "open-menu": () => {
      appState.activeScreen = "more";
      appState.moreSection = "profile";
      render();
    },
    "add-trusted": () => {
      appState.trustedDevices.push({ name: "New Device", lastSeen: "Now", status: "Trusted" });
      addAlert("login", "Trusted device added", "Review your trust list regularly.");
      render();
    },
    "save-automation": () => {
      addAlert("automation", "Custom routine saved", "Your new condition-action pair is active.");
      notify("Automation saved.");
    },
    "live-chat": () => notify("Live chat opened."),
    "create-guest-pass": () => {
      appState.familyRoles.push({
        name: "Guest " + Math.floor(Math.random() * 90 + 10),
        role: "Temporary",
        access: "Entrance 2-hour pass",
      });
      addAlert("security", "Temporary guest pass created", "QR pass valid for limited time.");
      renderMoreScreen();
    },
    "mode-home": () => addAlert("security", "Security mode: Home", "Perimeter armed, interior relaxed."),
    "mode-away": () => addAlert("security", "Security mode: Away", "Full arm + strict access controls."),
    "mode-night": () => addAlert("security", "Security mode: Night Patrol", "Thermal and motion patrol enabled."),
  };

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.getAttribute("data-action");
      if (!name || !actions[name]) return;
      actions[name]();
    });
  });
}

function validateRegistration(payload) {
  if (!payload.name || payload.name.length < 2) return "Please enter your full name.";
  if (!payload.email || !payload.email.includes("@")) return "Please provide a valid email.";
  if (payload.password.length < 8) return "Password must be at least 8 characters.";
  if (payload.password !== payload.confirmPassword) return "Password and confirm password must match.";
  return "";
}

function switchAuth(screen) {
  appState.authScreen = screen;
  appState.authError = "";
  appState.infoMessage = "";
  renderAuthFlow();
}

function roomById(id) {
  return appState.rooms.find((room) => room.id === id);
}

function addAlert(type, title, details) {
  appState.alerts.unshift({
    id: Date.now(),
    type,
    title,
    details,
    time: "just now",
    level: type === "security" ? "warn" : "safe",
  });
  if (appState.alerts.length > 30) appState.alerts.pop();
}

function firstName(fullName) {
  const list = String(fullName).trim().split(/\s+/).filter(Boolean);
  return list[0] || "Owner";
}

function capitalize(v) {
  return String(v).charAt(0).toUpperCase() + String(v).slice(1);
}

function notify(message) {
  appState.infoMessage = message;
  setTimeout(() => {
    if (appState.infoMessage === message) appState.infoMessage = "";
  }, 1700);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

if (appState.user) {
  appState.authScreen = "success";
}

render();
