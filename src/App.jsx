import { useState, useEffect } from 'react';
import TodoPage from './Pages/TodoPage';

function App() {
  // Theme state: checks local storage first, defaults to 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("app-theme") || "light";
  });

  // Apply theme to the root HTML element and save preference
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem("app-theme", theme);
  }, [theme]);

  // Toggle between light and dark mode
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === "light" ? "dark" : "light");
  };

  return (
    <div className="container-fluid mt-4" style={{ maxWidth: '1600px' }}>
      
      {/* HEADER SECTION */}
      <div className="d-flex justify-content-between align-items-center mb-4 px-3">
        <div>
          <h1 className="text-primary fw-bold mb-0" style={{ letterSpacing: '-1px' }}>
            Zenith <span className="text-body-secondary fw-light">Tasks</span>
          </h1>
          <p className="text-secondary mb-0">Streamline your workflow with precision and clarity.</p>
        </div>
        
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme} 
          className={`btn ${theme === 'light' ? 'btn-dark' : 'btn-light'} rounded-circle shadow-sm d-flex align-items-center justify-content-center border-0`}
          style={{ width: '50px', height: '50px', fontSize: '1.2rem', transition: 'all 0.3s ease' }}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>
      
      {/* MAIN APPLICATION CONTENT */}
      <TodoPage />
      
      {/* FOOTER */}
      <footer className="text-center mt-5 pb-4">
        <small className="text-secondary opacity-50">
          Developed by Berke Ünal • Built with React & Bootstrap
        </small>
      </footer>
      
    </div>
  );
}

export default App;