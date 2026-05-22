/* ============================================================
   TO-DO APP  —  React 18 + Bootstrap 5
   Data persists in localStorage / sessionStorage
   ============================================================ */

const { useState, useEffect, useRef, useCallback } = React;

/* ─────────────────────────────────────────────────────────────
   STORAGE HELPERS
───────────────────────────────────────────────────────────── */
const DB = {
  getUsers()    { return JSON.parse(localStorage.getItem('todo_users')   || '[]'); },
  saveUsers(u)  { localStorage.setItem('todo_users',  JSON.stringify(u)); },
  getTasks()    { return JSON.parse(localStorage.getItem('todo_tasks')   || '[]'); },
  saveTasks(t)  { localStorage.setItem('todo_tasks',  JSON.stringify(t)); },
  getSession()  { return JSON.parse(sessionStorage.getItem('todo_session') || 'null'); },
  setSession(s) { sessionStorage.setItem('todo_session', JSON.stringify(s)); },
  clearSession(){ sessionStorage.removeItem('todo_session'); },
  nextId(arr)   { return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1; },
};

/* ─────────────────────────────────────────────────────────────
   UTILITIES
───────────────────────────────────────────────────────────── */
function hashPassword(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (Math.imul(31, h) + pw.charCodeAt(i)) | 0;
  return 'hash_' + Math.abs(h).toString(36) + '_' + pw.length;
}
function verifyPassword(pw, stored) { return hashPassword(pw) === stored; }

function readFileAsDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload  = e => res(e.target.result);
    r.onerror = () => rej(new Error('Read failed'));
    r.readAsDataURL(file);
  });
}

/* ─────────────────────────────────────────────────────────────
   TOAST COMPONENT
───────────────────────────────────────────────────────────── */
function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
  const bg   = type === 'success' ? 'bg-success' : 'bg-danger';

  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3">
      <div className={`toast show text-white ${bg}`} role="alert">
        <div className="toast-body d-flex align-items-center gap-2">
          <i className={`bi ${icon}`}></i>
          {message}
          <button type="button" className="btn-close btn-close-white ms-auto" onClick={onClose} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   CLOCK HOOK
───────────────────────────────────────────────────────────── */
function useClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    function tick() {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
        '  —  ' +
        now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
      );
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

/* ─────────────────────────────────────────────────────────────
   LOGIN PAGE
───────────────────────────────────────────────────────────── */
function LoginPage({ onLogin, onGoRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const users = DB.getUsers();
    const user  = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());

    setTimeout(() => {                          // tiny delay for UX feel
      if (!user || !verifyPassword(password, user.password)) {
        setError('Wrong username or password.');
        setLoading(false);
        return;
      }
      DB.setSession({ userId: user.id, username: user.username, profile_image: user.profile_image });
      onLogin();
    }, 300);
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3">
      <div className="app-card p-4 w-100" style={{ maxWidth: 400 }}>

        {/* Header */}
        <div className="text-center mb-4">
          <i className="bi bi-check2-square fs-1 text-white"></i>
          <h2 className="mt-2 fw-bold">Login</h2>
          <p className="text-white-50 small">Welcome back! Sign in to your account.</p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
            <i className="bi bi-exclamation-circle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Username</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-0">
                <i className="bi bi-person-fill text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Enter username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-0">
                <i className="bi bi-lock-fill text-secondary"></i>
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button className="btn btn-app w-100 py-2" type="submit" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2" />Signing in…</>
              : <><i className="bi bi-box-arrow-in-right me-2"></i>Login</>
            }
          </button>
        </form>

        <p className="text-center mt-3 small">
          Don't have an account?{' '}
          <a href="#" className="link-accent" onClick={e => { e.preventDefault(); onGoRegister(); }}>
            Create one
          </a>
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   REGISTER PAGE
───────────────────────────────────────────────────────────── */
function RegisterPage({ onGoLogin, onToast }) {
  const [username,  setUsername]  = useState('');
  const [password,  setPassword]  = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview,   setPreview]   = useState(null);
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const fileRef = useRef();

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = await readFileAsDataURL(file);
      setImageFile(file);
      setPreview(url);
    } catch {
      setError('Failed to read image.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (username.trim().length < 3) return setError('Username must be at least 3 characters.');
    if (password.length < 6)        return setError('Password must be at least 6 characters.');
    if (!imageFile)                  return setError('Please choose a profile image.');

    const allowed = ['image/jpeg', 'image/png', 'image/gif'];
    if (!allowed.includes(imageFile.type)) return setError('Only JPG, PNG, and GIF images are allowed.');

    const users = DB.getUsers();
    if (users.find(u => u.username.toLowerCase() === username.trim().toLowerCase()))
      return setError('Username already exists.');

    setLoading(true);
    let imageData;
    try { imageData = await readFileAsDataURL(imageFile); }
    catch { setError('Failed to read image.'); setLoading(false); return; }

    users.push({
      id: DB.nextId(users),
      username: username.trim(),
      password: hashPassword(password),
      profile_image: imageData,
    });
    DB.saveUsers(users);
    setLoading(false);
    onToast('Account created! Please log in.', 'success');
    onGoLogin();
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3">
      <div className="app-card p-4 w-100" style={{ maxWidth: 400 }}>

        {/* Header */}
        <div className="text-center mb-4">
          <i className="bi bi-person-plus-fill fs-1 text-white"></i>
          <h2 className="mt-2 fw-bold">Register</h2>
          <p className="text-white-50 small">Create your free account.</p>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
            <i className="bi bi-exclamation-circle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Username</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-0">
                <i className="bi bi-person-fill text-secondary"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Min 3 characters"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required minLength={3}
                autoFocus
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-0">
                <i className="bi bi-lock-fill text-secondary"></i>
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Min 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required minLength={6}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Profile Image</label>
            <label className="file-upload-label">
              <i className="bi bi-camera-fill me-2"></i>
              {imageFile ? `✅ ${imageFile.name}` : 'Choose Profile Image'}
              <input
                type="file"
                ref={fileRef}
                accept="image/jpeg,image/png,image/gif"
                onChange={handleFileChange}
              />
            </label>
            {preview && (
              <div className="text-center mt-2">
                <img src={preview} alt="Preview" className="img-preview" />
              </div>
            )}
          </div>

          <button className="btn btn-app w-100 py-2" type="submit" disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2" />Creating account…</>
              : <><i className="bi bi-person-check-fill me-2"></i>Register</>
            }
          </button>
        </form>

        <p className="text-center mt-3 small">
          Already have an account?{' '}
          <a href="#" className="link-accent" onClick={e => { e.preventDefault(); onGoLogin(); }}>
            Login
          </a>
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TASK ITEM COMPONENT
───────────────────────────────────────────────────────────── */
function TaskItem({ task, onDone, onEdit, onDelete }) {
  return (
    <div className="task-card d-flex align-items-center gap-2 p-3 mb-2">
      {/* Status badge */}
      <span className={`badge rounded-pill me-1 ${task.status === 'done' ? 'badge-done' : 'badge-pending'}`}>
        {task.status}
      </span>

      {/* Task text */}
      <span className={`task-text flex-grow-1 ${task.status === 'done' ? 'done' : ''}`}>
        {task.task}
      </span>

      {/* Actions */}
      <div className="d-flex gap-1">
        {task.status === 'pending' && (
          <button
            className="task-action-btn text-success"
            title="Mark as done"
            onClick={() => onDone(task.id)}
          >
            <i className="bi bi-check-lg"></i>
          </button>
        )}
        <button
          className="task-action-btn text-warning"
          title="Edit task"
          onClick={() => onEdit(task)}
        >
          <i className="bi bi-pencil-fill"></i>
        </button>
        <button
          className="task-action-btn text-danger"
          title="Delete task"
          onClick={() => onDelete(task.id)}
        >
          <i className="bi bi-trash-fill"></i>
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   EDIT MODAL COMPONENT
───────────────────────────────────────────────────────────── */
function EditModal({ task, onSave, onClose }) {
  const [text, setText] = useState(task.task);
  const inputRef = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSave(task.id, trimmed);
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content app-modal">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-pencil-square me-2"></i>Edit Task
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <input
                ref={inputRef}
                type="text"
                className="form-control"
                value={text}
                onChange={e => setText(e.target.value)}
                required
              />
            </div>
            <div className="modal-footer">
              <button type="submit" className="btn btn-app">
                <i className="bi bi-save-fill me-1"></i>Update
              </button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   DASHBOARD PAGE
───────────────────────────────────────────────────────────── */
function DashboardPage({ session, onLogout, onToast }) {
  const [tasks,       setTasks]       = useState([]);
  const [newTask,     setNewTask]     = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [filter,      setFilter]      = useState('all');   // all | pending | done
  const clock = useClock();

  // Load tasks for this user
  useEffect(() => {
    setTasks(DB.getTasks().filter(t => t.user_id === session.userId).reverse());
  }, [session.userId]);

  function persist(updated) {
    // Merge back with other users' tasks
    const others = DB.getTasks().filter(t => t.user_id !== session.userId);
    DB.saveTasks([...others, ...updated]);
    setTasks([...updated].reverse());
  }

  function handleAddTask(e) {
    e.preventDefault();
    const text = newTask.trim();
    if (!text) return;
    const all = DB.getTasks();
    const task = { id: DB.nextId(all), user_id: session.userId, task: text, status: 'pending' };
    const updated = [task, ...DB.getTasks().filter(t => t.user_id === session.userId)];
    persist(updated.reverse());
    setNewTask('');
    onToast('Task added!', 'success');
  }

  function handleDone(id) {
    const updated = DB.getTasks()
      .filter(t => t.user_id === session.userId)
      .map(t => t.id === id ? { ...t, status: 'done' } : t);
    persist(updated);
    onToast('Task marked as done!', 'success');
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this task?')) return;
    const updated = DB.getTasks().filter(t => t.user_id === session.userId && t.id !== id);
    persist(updated);
    onToast('Task deleted.', 'success');
  }

  function handleSaveEdit(id, newText) {
    const updated = DB.getTasks()
      .filter(t => t.user_id === session.userId)
      .map(t => t.id === id ? { ...t, task: newText } : t);
    persist(updated);
    setEditingTask(null);
    onToast('Task updated!', 'success');
  }

  function handleLogout() {
    if (!window.confirm('Are you sure you want to logout?')) return;
    onLogout();
  }

  const filtered = tasks.filter(t =>
    filter === 'all' ? true : t.status === filter
  );

  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const doneCount    = tasks.filter(t => t.status === 'done').length;

  return (
    <div className="min-vh-100 d-flex align-items-start justify-content-center py-4 px-3">
      <div className="app-card p-4 w-100" style={{ maxWidth: 440 }}>

        {/* ── Profile ── */}
        <div className="text-center mb-3">
          <img src={session.profile_image || ''} alt="Profile" className="avatar mb-2" />
          <h5 className="welcome-text mb-0">Welcome, {session.username}!</h5>
          <p className="clock-text mt-1">{clock}</p>
        </div>

        {/* ── Stats row ── */}
        <div className="row g-2 mb-3 text-center">
          <div className="col-6">
            <div className="rounded-3 py-2" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div className="fw-bold fs-5">{pendingCount}</div>
              <div className="small text-white-50">Pending</div>
            </div>
          </div>
          <div className="col-6">
            <div className="rounded-3 py-2" style={{ background: 'rgba(9,235,141,0.15)' }}>
              <div className="fw-bold fs-5 text-success">{doneCount}</div>
              <div className="small text-white-50">Done</div>
            </div>
          </div>
        </div>

        <hr className="border-secondary" />

        {/* ── Add task ── */}
        <h6 className="fw-bold mb-2">
          <i className="bi bi-list-task me-2"></i>My Tasks
        </h6>
        <form onSubmit={handleAddTask} className="d-flex gap-2 mb-3">
          <input
            type="text"
            className="form-control flex-grow-1"
            placeholder="Enter new task…"
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            required
          />
          <button className="btn btn-app px-3" type="submit">
            <i className="bi bi-plus-lg"></i>
          </button>
        </form>

        {/* ── Filter tabs ── */}
        <ul className="nav nav-pills mb-3" style={{ gap: 6 }}>
          {['all', 'pending', 'done'].map(f => (
            <li className="nav-item" key={f}>
              <button
                className={`nav-link py-1 px-3 small ${filter === f ? 'active' : 'text-white-50'}`}
                style={filter === f ? { background: '#392991' } : { background: 'rgba(255,255,255,0.1)' }}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            </li>
          ))}
        </ul>

        {/* ── Task list ── */}
        <div>
          {filtered.length === 0 ? (
            <div className="text-center empty-state py-4">
              <i className="bi bi-inbox fs-2 d-block mb-2"></i>
              {filter === 'all' ? 'No tasks yet. Add one above!' : `No ${filter} tasks.`}
            </div>
          ) : (
            filtered.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onDone={handleDone}
                onEdit={setEditingTask}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>

        {/* ── Logout ── */}
        <div className="text-end mt-3">
          <button className="btn btn-logout px-4" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </div>

      {/* ── Edit modal ── */}
      {editingTask && (
        <EditModal
          task={editingTask}
          onSave={handleSaveEdit}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   ROOT APP
───────────────────────────────────────────────────────────── */
function App() {
  // 'login' | 'register' | 'dashboard'
  const [page,    setPage]    = useState(() => DB.getSession() ? 'dashboard' : 'login');
  const [session, setSession] = useState(() => DB.getSession());
  const [toast,   setToast]   = useState(null);   // { message, type }

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  function handleLogin() {
    setSession(DB.getSession());
    setPage('dashboard');
  }

  function handleLogout() {
    DB.clearSession();
    setSession(null);
    setPage('login');
  }

  return (
    <>
      {page === 'login' && (
        <LoginPage
          onLogin={handleLogin}
          onGoRegister={() => setPage('register')}
        />
      )}

      {page === 'register' && (
        <RegisterPage
          onGoLogin={() => setPage('login')}
          onToast={showToast}
        />
      )}

      {page === 'dashboard' && session && (
        <DashboardPage
          session={session}
          onLogout={handleLogout}
          onToast={showToast}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   MOUNT
───────────────────────────────────────────────────────────── */
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
