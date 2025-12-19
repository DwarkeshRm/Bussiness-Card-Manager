import { useState, useEffect } from 'react';
import { authAPI, cardAPI } from './api.js';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('add');
  const [cards, setCards] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    address: '',
    phone: '',
    position: '',
    logo: null
  });
  const [loginData, setLoginData] = useState({ username: '', password: '', role: 'member' });
  const [registerData, setRegisterData] = useState({ username: '', password: '', role: 'member' });
  const [isLogin, setIsLogin] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'list', 'compact'

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
      fetchCards();
    }
  }, []);

  const fetchCards = async () => {
    try {
      const response = await cardAPI.getCards();
      setCards(response.data);
    } catch (error) {
      console.error('Error fetching cards:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await authAPI.login({
        username: loginData.username,
        password: loginData.password
      });
      
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      setUser(user);
      setLoginData({ username: '', password: '', role: 'member' });
      await fetchCards();
    } catch (error) {
      console.error('Login error:', error);
      if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please make sure the backend is running.');
      } else {
        setError('Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCards([]);
    setActiveTab('add');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setError('Image size must be less than 2MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, logo: reader.result });
        setError(''); // Clear any previous errors
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoginInputChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRegisterInputChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await authAPI.register({
        username: registerData.username,
        password: registerData.password,
        role: registerData.role
      });
      
      setSuccess('Registration successful! Please login.');
      setRegisterData({ username: '', password: '', role: 'member' });
      setIsLogin(true);
    } catch (error) {
      console.error('Registration error:', error);
      if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please make sure the backend is running.');
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.name && formData.company) {
      setLoading(true);
      setError('');
      try {
        console.log('Submitting card with logo:', formData.logo ? 'Yes' : 'No');
        const response = await cardAPI.createCard(formData);
        setCards([response.data, ...cards]);
        setFormData({ name: '', company: '', address: '', phone: '', position: '', logo: null });
        setActiveTab('view');
      } catch (error) {
        console.error('Card creation error:', error);
        if (error.response?.data?.message) {
          setError(error.response.data.message);
        } else if (error.message) {
          setError(error.message);
        } else {
          setError('Error creating card. Image might be too large.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const deleteCard = async (id) => {
    try {
      await cardAPI.deleteCard(id);
      setCards(cards.filter(card => card._id !== id));
    } catch {
      setError('Error deleting card');
    }
  };

  const getVisibleCards = () => {
    if (user.role === 'admin') {
      return cards;
    }
    return cards.filter(card => card.createdBy === user.username);
  };

  const getFilteredCards = () => {
    const visibleCards = getVisibleCards();
    
    if (!searchTerm) return visibleCards;
    
    const term = searchTerm.toLowerCase();
    return visibleCards.filter(card => 
      card.name.toLowerCase().includes(term) ||
      card.company.toLowerCase().includes(term) ||
      (card.position && card.position.toLowerCase().includes(term)) ||
      (card.phone && card.phone.includes(term)) ||
      (card.address && card.address.toLowerCase().includes(term))
    );
  };

  const canDeleteCard = (card) => {
    return user.role === 'admin' || card.createdBy === user.username;
  };

  if (!user) {
    return (
      <div className="app">
        <nav className="navbar">
          <h1>Business Card Manager</h1>
        </nav>
        <main className="center-page">
          <div className="add-card-form">
            <h2>{isLogin ? 'Login' : 'Register'}</h2>
            
            {isLogin ? (
              <form onSubmit={handleLogin}>
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={loginData.username}
                  onChange={handleLoginInputChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={loginData.password}
                  onChange={handleLoginInputChange}
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={registerData.username}
                  onChange={handleRegisterInputChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={registerData.password}
                  onChange={handleRegisterInputChange}
                  required
                />
                <select
                  name="role"
                  value={registerData.role}
                  onChange={handleRegisterInputChange}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
                <button type="submit" disabled={loading}>
                  {loading ? 'Registering...' : 'Register'}
                </button>
              </form>
            )}
            
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
            
            <div className="auth-toggle">
              <p>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button type="button" className="link-btn" onClick={toggleAuthMode}>
                  {isLogin ? 'Register' : 'Login'}
                </button>
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h1>Business Card Manager</h1>
        <div className="nav-tabs">
          <span className="user-info">
            {user.role === 'admin' ? '👑' : '👤'} {user.username} ({user.role})
          </span>
          <button
            className={activeTab === 'add' ? 'active' : ''}
            onClick={() => setActiveTab('add')}
          >
            Add Card
          </button>
          <button
            className={activeTab === 'view' ? 'active' : ''}
            onClick={() => setActiveTab('view')}
          >
            {user.role === 'admin' ? `All Cards (${cards.length})` : `My Cards (${getVisibleCards().length})`}
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      {/* ADD view: ONLY the centered form */}
      {activeTab === 'add' && (
        <main className="center-page">
          <div className="add-card-form">
            <h2>Add New Business Card</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Full Name *"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="company"
                placeholder="Company Name *"
                value={formData.company}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="position"
                placeholder="Job Position"
                value={formData.position}
                onChange={handleInputChange}
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleInputChange}
              />
              <textarea
                name="address"
                placeholder="Company Address"
                value={formData.address}
                onChange={handleInputChange}
                rows="3"
              />
              
              {/* Logo Upload */}
              <div className="logo-upload-section">
                <label htmlFor="logo-upload" className="logo-upload-label">
                  📷 Company Logo (Optional)
                </label>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="logo-upload-input"
                />
                {formData.logo && (
                  <div className="logo-preview">
                    <img src={formData.logo} alt="Logo preview" className="logo-preview-img" />
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, logo: null})}
                      className="remove-logo"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
              
              <button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Card'}
              </button>
            </form>
          </div>
        </main>
      )}

      {/* VIEW view: ONLY the cards */}
      {activeTab === 'view' && (
        <main className="cards-only">
          <div className="cards-grid">
            <h2>{user.role === 'admin' ? 'All Business Cards' : 'My Business Cards'}</h2>
            
            {/* Search and View Controls */}
            <div className="controls-section">
              <div className="search-section">
                <div className="search-container">
                  <input
                    type="text"
                    placeholder="🔍 Search cards by name, company, position, phone, or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="clear-search"
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>
                {searchTerm && (
                  <p className="search-results">
                    Found {getFilteredCards().length} of {getVisibleCards().length} cards
                  </p>
                )}
              </div>
              
              {/* View Mode Controls */}
              <div className="view-controls">
                <span className="view-label">View:</span>
                <button 
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                >
                  ⬜
                </button>
                <button 
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List View"
                >
                  ☰
                </button>
                <button 
                  className={`view-btn ${viewMode === 'compact' ? 'active' : ''}`}
                  onClick={() => setViewMode('compact')}
                  title="Compact View"
                >
                  ▦
                </button>
              </div>
            </div>

            {getVisibleCards().length === 0 ? (
              <p className="no-cards">
                {user.role === 'admin' ? 'No business cards created yet.' : 'You haven\'t created any cards yet.'}
              </p>
            ) : getFilteredCards().length === 0 ? (
              <p className="no-cards">
                No cards found matching "{searchTerm}". Try a different search term.
              </p>
            ) : (
              <div className={`cards-container ${viewMode}-view`}>
                {getFilteredCards().map(card => (
                  <div key={card._id} className={`business-card ${viewMode}-card`}>
                    {viewMode !== 'compact' && (
                      <div className="card-logo">
                        {card.logo ? (
                          <img src={card.logo} alt={`${card.company} logo`} className="logo-img" />
                        ) : (
                          <div className="no-logo-placeholder">
                            <span className="no-logo-text">No Image</span>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="card-content">
                      <div className="card-header">
                        <div className="card-title">
                          {viewMode === 'compact' && (
                            card.logo ? (
                              <img src={card.logo} alt={`${card.company} logo`} className="logo-compact" />
                            ) : (
                              <div className="no-logo-compact">
                                <span>📷</span>
                              </div>
                            )
                          )}
                          <h3>{card.name}</h3>
                        </div>
                        <div className="card-actions">
                          {user.role === 'admin' && (
                            <span className="created-by">by {card.createdBy}</span>
                          )}
                          {canDeleteCard(card) && (
                            <button
                              className="delete-btn"
                              onClick={() => deleteCard(card._id)}
                              aria-label="Delete card"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="card-body">
                        <p className="company">{card.company}</p>
                        {card.position && <p className="position">{card.position}</p>}
                        {card.phone && <p className="phone">📞 {card.phone}</p>}
                        {card.address && <p className="address">📍 {card.address}</p>}
                        {viewMode !== 'compact' && (
                          <p className="created-date">Created: {new Date(card.createdAt).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

export default App;
