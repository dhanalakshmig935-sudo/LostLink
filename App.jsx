
import './App.css';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vbpuwmtaakdaysobcrew.supabase.co',
  'sb_publishable_XJDDOoqhvWbRGraUVgCsHA_51lrDQot'
);

function App() {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showFoundForm, setShowFoundForm] = useState(false);
  const lostFormRef = useRef(null);
const foundFormRef = useRef(null);

const openLostForm = () => {
  setShowForm(true);
  setTimeout(() => lostFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
};

const openFoundForm = () => {
  setShowFoundForm(true);
  setTimeout(() => foundFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
};
  const [reports, setReports] = useState([]);
  const [user, setUser] = useState(null);

useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    setUser(data.session?.user ?? null);
  });

  const { data: listener } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setUser(session?.user ?? null);
    }
  );

  return () => listener.subscription.unsubscribe();
}, []);
  const [showLogin, setShowLogin] = useState(false);
const [authEmail, setAuthEmail] = useState('');
const [authPassword, setAuthPassword] = useState('');
const [isSignup, setIsSignup] = useState(false);
const handleAuth = async () => {
  const { data, error } = isSignup
    ? await supabase.auth.signUp({
        email: authEmail,
        password: authPassword,
      })
    : await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });

  if (error) {
    alert(error.message);
    return;
  }

  alert(isSignup ? 'Account created successfully!' : 'Login successful!');
  setUser(data.user);
  setShowLogin(false);
};

  async function loadReports() {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      alert('Could not load reports: ' + error.message);
      return;
    }

    setReports(
      data.map((report) => ({
        ...report,
        itemName: report.item_name,
      }))
    );
  }

  useEffect(() => {
    loadReports();
  }, []);

  const saveReport = async (type) => {
    const formRef = type === 'Lost' ? lostFormRef : foundFormRef;
const itemName = formRef.current?.querySelector('input:not([type="date"]):not([type="email"])')?.value;
const description = formRef.current?.querySelector('textarea')?.value;
const inputs = formRef.current?.querySelectorAll('input');
const location = inputs[1]?.value;
const date = formRef.current?.querySelector('input[type="date"]')?.value;
    const email = type === 'Lost' ? lostFormRef.current?.querySelector('input[type="email"]')?.value : '';

    if (!itemName || !description || !location || !date || (type === 'Lost' && !email)) {
      alert('Please fill all the details!');
      return;
    }

    const { data, error } = await supabase
      .from('reports')
      .insert([
        {
          type,
          item_name: itemName,
          description,
          location,
          date,
          email: email || null,
        },
      ])
      .select()
      .single();

    if (error) {
      alert('Could not save report: ' + error.message);
      return;
    }

    const newReport = {
      ...data,
      itemName: data.item_name,
    };

    setReports((current) => [newReport, ...current]);
    setSearchResults([]);
    setSearchTerm('');

    setShowForm(false);
    setShowFoundForm(false);

    alert('Report saved successfully!');
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Lost<span>Link.</span></h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore</a>
          <a href="#about">About</a>
        </div>

      {user ? (
  <>
    <span>Welcome, {user.email}</span>
    <button
      className="login-btn"
      onClick={async () => {
        await supabase.auth.signOut();
        setUser(null);
      }}
    >
      Logout
    </button>
  </>
) : (
  <button
    className="login-btn"
    onClick={() => {
      setIsSignup(false);
      setShowLogin(true);
    }}
  >
    Login / Sign Up
  </button>
)}  
      </nav>
      {showLogin && (
  <div className="auth-popup">
    <div className="auth-box">
      <h2>{isSignup ? 'Create Account' : 'Welcome Back!'}</h2>

      <input
        type="email"
        placeholder="Email Address"
        value={authEmail}
        onChange={(e) => setAuthEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password (minimum 6 characters)"
        value={authPassword}
        onChange={(e) => setAuthPassword(e.target.value)}
      />

      <button onClick={handleAuth}>
        {isSignup ? 'Sign Up' : 'Login'}
      </button>

      <p>
        {isSignup ? 'Already have an account?' : "Don't have an account?"}
        <button onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? 'Login' : 'Sign Up'}
        </button>
      </p>

      <button onClick={() => setShowLogin(false)}>Close</button>
    </div>
  </div>
)}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tag">✦ THE SMART WAY TO RECONNECT</p>

          <h1>
            Lost Something?
            <br />
            <span>Find It Here.</span>
          </h1>

          <p className="description">
            Every lost item has a story. Let's help it find
            its way back home. Report, discover and reconnect
            with your belongings through LostLink.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={openLostForm}
            >
              I Lost Something ↗
            </button>

            <button
              className="secondary-btn"
              onClick={openFoundForm}
            >
              I Found Something
            </button>
          </div>

          <div className="stats">
            <div>
              <h2>{reports.length}</h2>
              <p>Items Reported</p>
            </div>
            <div>
              <h2>1.8K+</h2>
              <p>Items Reunited</p>
            </div>
            <div>
              <h2>98%</h2>
              <p>Happy Users</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="circle">
            <div className="search-icon">⌕</div>

            <div className="floating-card card-one">
              <span>🎒</span>
              <div>
                <b>Backpack</b>
                <small>Recently found</small>
              </div>
            </div>

            <div className="floating-card card-two">
              <span>🔑</span>
              <div>
                <b>Keys</b>
                <small>Waiting for owner</small>
              </div>
            </div>

            <div className="floating-card card-three">
              <span>📱</span>
              <div>
                <b>Smartphone</b>
                <small>Recently reported</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showForm && (
          <div className="report-form" ref={lostFormRef}>
          <h2>Report a Lost Item</h2>
          <p>Fill in the details of your lost item.</p>
          <input placeholder="Item Name" />
          <textarea placeholder="Describe your lost item" />
          <input placeholder="Where did you lose it?" />
          <input type="date" />
          <input type="email" placeholder="Your Email Address" />
          <button onClick={() => saveReport('Lost')}>
            Submit Report
          </button>
          <button onClick={() => setShowForm(false)}>Close</button>
        </div>
      )}

     {showFoundForm && (
          <div className="report-form" ref={foundFormRef}>
          <h2>Report a Found Item</h2>
          <p>Help this item find its owner!</p>
          <input placeholder="Item Name" />
          <textarea placeholder="Describe the item you found" />
          <input placeholder="Where did you find it?" />
          <input type="date" />
          <button onClick={() => saveReport('Found')}>
            Submit Report
          </button>
          <button onClick={() => setShowFoundForm(false)}>Close</button>
        </div>
      )}

      <section className="saved-reports">
        <h2>Recent Reports</h2>

        {reports.map((report) => (
          <div key={report.id} className="report-form">
            <h3>{report.itemName}</h3>
            <p>Type: {report.type}</p>
            <p>Description: {report.description}</p>
            <p>Location: {report.location}</p>
            <p>Date: {report.date}</p>
          </div>
        ))}
      </section>

      <section className="explore" id="explore">
        <p className="tag">✦ START YOUR SEARCH</p>
        <h2>Let's find what matters.</h2>
        <p>One community. Thousands of connections.</p>

        <div className="search-box">
          <span>⌕</span>
          <input
            placeholder="Search lost items, bags, phones, keys..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <button
            onClick={() => {
              const results = reports.filter((report) =>
                String(report.itemName || '')
                  .toLowerCase()
                  .includes(searchTerm.trim().toLowerCase())
              );
              setSearchResults(results);
            }}
          >
            Search
          </button>
        </div>
      </section>

      {searchResults.length > 0 ? (
        <div className="saved-reports">
          <h2>Search Results</h2>
          {searchResults.map((item) => (
            <div key={item.id} className="report-form">
              <h3>{item.itemName}</h3>
              <p>Type: {item.type}</p>
              <p>Description: {item.description}</p>
              <p>Location: {item.location}</p>
              <p>Date: {item.date}</p>
            </div>
          ))}
        </div>
      ) : searchTerm.trim() !== '' && (
        <p>No matching items found.</p>
      )}

      <footer id="about">
        <h2>LostLink.</h2>
        <p>Lost today. Found tomorrow. Connected forever. 💜</p>
        <small>© 2026 LostLink. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;
