'use client';
import { useState, useEffect, useRef } from 'react';
import SearchBar from './components/SearchBar';
import SidePanel from './components/SidePanel';
import MainHero from './components/MainHero';
import ForecastPanel from './components/ForecastPanel';
import WeatherBackground from './components/WeatherBackground';
import { getTheme } from './utils/weatherTheme';
import { Search, Download } from 'lucide-react';

const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastQuery, setLastQuery] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [footerVisible, setFooterVisible] = useState(false);
  const footerRef = useRef(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  // Detect when footer is visible for animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFooterVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Save recent searches to localStorage
  const addToRecentSearches = (location) => {
    const updated = [
      { name: location, temp: Math.round(weather?.main?.temp || 0) },
      ...recentSearches.filter(s => s.name !== location)
    ].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const theme = weather
    ? getTheme(weather.weather[0]?.main, weather.dt, weather.sys.sunrise, weather.sys.sunset)
    : getTheme(null, 0, 1, 0);

  const fetchWeather = async (query, skipErrorClear = false) => {
    setLoading(true); if (!skipErrorClear) setError(''); setWeather(null); setForecast(null); setLastQuery(query);
    try {
      const [wRes, fRes] = await Promise.all([
        Promise.race([
          fetch(`https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=metric`),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 10000))
        ]),
        Promise.race([
          fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${query}&appid=${API_KEY}&units=metric`),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 10000))
        ]),
      ]);
      if (!wRes.ok) {
        if (wRes.status === 404) throw new Error('Location not found. Please try a different city, zip code, or coordinates.');
        if (wRes.status === 401) throw new Error('API configuration error. Please check your settings.');
        throw new Error('Unable to fetch weather data.');
      }
      const weatherData = await wRes.json();
      const forecastData = await fRes.json();
      setWeather(weatherData);
      setForecast(forecastData);
      addToRecentSearches(weatherData.name);
    } catch (err) {
      let message = err.message;
      if (message === 'Request timeout') message = 'Request timed out. Please check your connection and try again.';
      if (message.includes('Failed to fetch')) message = 'Network error. Please check your internet connection.';
      setError(message);
    }
    finally { setLoading(false); }
  };

  const fetchByCoords = async (lat, lon) => {
    setLoading(true); setError(''); setWeather(null); setForecast(null); setLastQuery({ lat, lon });
    try {
      const [wRes, fRes] = await Promise.all([
        Promise.race([
          fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 10000))
        ]),
        Promise.race([
          fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 10000))
        ]),
      ]);
      if (!wRes.ok) throw new Error('Could not get weather for your location.');
      const weatherData = await wRes.json();
      const forecastData = await fRes.json();
      setWeather(weatherData);
      setForecast(forecastData);
      addToRecentSearches(weatherData.name);
    } catch (err) {
      let message = err.message;
      if (message === 'Request timeout') message = 'Request timed out. Please check your connection and try again.';
      setError(message);
    }
    finally { setLoading(false); }
  };

  const handleLocationClick = () => {
    if (!navigator.geolocation) return setError('Geolocation is not supported in your browser.');
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
      () => { setLoading(false); setError('Location access was denied. Please enable location services and try again.'); }
    );
  };

  const handleRetry = () => {
    if (lastQuery) {
      if (typeof lastQuery === 'string') fetchWeather(lastQuery);
      else fetchByCoords(lastQuery.lat, lastQuery.lon);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative', background: theme.gradient, transition: 'background 1s ease' }}>

      <WeatherBackground type={theme.type} />

      {/* Vignette overlay */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'radial-gradient(ellipse at 65% 35%, transparent 20%, rgba(0,0,0,0.55) 100%)' }} />

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', height: '100vh' }}>

        {/* Top Header Bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: 'clamp(12px, 2vw, 20px) clamp(16px, 3vw, 32px)', flexShrink: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
          gap: '16px',
        }}>
          <span style={{
            fontFamily: "'Allura', cursive",
            fontSize: 'clamp(24px, 4vw, 32px)',
            fontWeight: 400,
            color: theme.accent,
            textShadow: `0 0 20px ${theme.accent}60, 0 2px 8px rgba(0,0,0,0.4)`,
            margin: '0',
          }}>Mausam</span>

          {/* Search Input */}
          <div style={{
            flex: 1,
            maxWidth: '400px',
            position: 'relative',
          }}>
            <input
              type="text"
              placeholder="Search location..."
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  fetchWeather(e.target.value.trim());
                  e.target.value = '';
                }
              }}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '8px',
                padding: '8px 12px 8px 32px',
                color: 'white',
                fontSize: '13px',
                outline: 'none',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(20px)',
              }}
              onFocus={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.12)';
                e.target.style.borderColor = `${theme.accent}60`;
              }}
              onBlur={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.08)';
                e.target.style.borderColor = 'rgba(255,255,255,0.15)';
              }}
            />
            <Search size={14} style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'rgba(255,255,255,0.4)',
              pointerEvents: 'none',
            }} />
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '8px',
              padding: '8px 10px',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                e.currentTarget.style.borderColor = `${theme.accent}60`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              }}>
              <Search size={16} color="rgba(255,255,255,0.6)" />
            </button>
            <button style={{
              background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}dd)`,
              border: 'none',
              borderRadius: '8px',
              padding: 'clamp(6px, 1.5vw, 10px) clamp(10px, 2vw, 16px)',
              color: 'white',
              fontSize: 'clamp(11px, 1.5vw, 13px)',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
              transition: 'all 0.2s ease',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 8px 16px ${theme.accent}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
              <Download size={14} />
              Download App
            </button>
          </div>
        </div>

        {/* Main content - 2 column layout */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

          {/* LEFT SIDEBAR - Status & Location Selector */}
          <div style={{
            width: 'clamp(240px, 25vw, 320px)',
            padding: 'clamp(16px, 2vw, 24px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(16px, 3vw, 24px)',
            borderRight: '1px solid rgba(255,255,255,0.1)',
            overflowY: 'auto',
          }}>

            {/* Status Card - Show when weather is loaded */}
            {weather && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(20px)',
              }}>
                <p style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.4)',
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '12px',
                }}>Status</p>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  marginBottom: '12px',
                }}>
                  <p style={{
                    fontSize: 'clamp(20px, 4vw, 28px)',
                    fontWeight: 600,
                    color: theme.accent,
                  }}>
                    {Math.round(weather?.clouds?.all || 50)}%
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: 'rgba(255,255,255,0.5)',
                  }}>Cloud Cover</p>
                </div>
                <p style={{
                  display: 'inline-block',
                  background: 'rgba(255,255,255,0.08)',
                  border: `1px solid ${theme.accent}40`,
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: theme.accent,
                }}>
                  {weather?.weather[0]?.main || 'Moderate'}
                </p>
                <p style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.3)',
                  marginTop: '12px',
                  cursor: 'pointer',
                  transition: 'color 0.2s ease',
                }}
                  onMouseEnter={(e) => e.target.style.color = theme.accent}
                  onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.3)'}>
                  See More details →
                </p>
              </div>
            )}

            {/* Welcome Card - Show when no weather loaded */}
            {!weather && (
              <div style={{
                background: `linear-gradient(135deg, ${theme.accent}15, ${theme.accent}08)`,
                border: `1px solid ${theme.accent}40`,
                borderRadius: '16px',
                padding: '24px',
                backdropFilter: 'blur(20px)',
              }}>
                <p style={{
                  fontSize: '20px',
                  margin: '0 0 12px 0',
                }}>👋</p>
                <p style={{
                  fontSize: 'clamp(16px, 2.5vw, 20px)',
                  fontWeight: 600,
                  color: 'white',
                  margin: '0 0 8px 0',
                }}>
                  Welcome to Mausam
                </p>
                <p style={{
                  fontSize: '12px',
                  color: 'rgba(255,255,255,0.6)',
                  margin: 0,
                  lineHeight: 1.5,
                }}>
                  Your personal weather companion for exploring atmospheric conditions across the globe.
                </p>
              </div>
            )}

            {/* Location Selector */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '16px',
              padding: '20px',
              backdropFilter: 'blur(20px)',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <p style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.4)',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '16px',
              }}>Select Area</p>

              {/* Globe/Map placeholder with animation */}
              <div style={{
                background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.1), rgba(0,0,0,0.3))',
                borderRadius: '50%',
                width: '100%',
                aspectRatio: '1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                fontSize: '48px',
                border: '1px solid rgba(255,255,255,0.1)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05) rotate(5deg)';
                  e.currentTarget.style.borderColor = `${theme.accent}40`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}>
                🌍
              </div>

              {weather && (
                <div style={{
                  marginTop: 'auto',
                }}>
                  <p style={{
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.4)',
                    marginBottom: '4px',
                  }}>Current Location</p>
                  <p style={{
                    fontSize: 'clamp(13px, 2vw, 15px)',
                    fontWeight: 600,
                    color: 'white',
                  }}>
                    {weather?.name}, {weather?.sys?.country}
                  </p>
                </div>
              )}

              {!weather && (
                <div style={{
                  marginTop: 'auto',
                  padding: '16px 0 0 0',
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                }}>
                  <p style={{
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.5)',
                    margin: '0 0 8px 0',
                  }}>Tip: Use GPS or search to explore</p>
                  <p style={{
                    fontSize: 'clamp(11px, 1.8vw, 13px)',
                    fontWeight: 500,
                    color: theme.accent,
                    margin: 0,
                  }}>any location worldwide</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT MAIN AREA - Weather Display */}
          <div style={{
            flex: 1,
            padding: 'clamp(20px, 3vw, 32px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(16px, 2vw, 24px)',
            overflowY: 'auto',
          }}>

            {/* Loading / Error / Empty states */}
            {(!weather || loading) && (
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(16px, 3vw, 32px)',
                overflow: 'auto',
                paddingRight: '16px',
              }}>
                {loading && (
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px',
                  }}>
                    <div style={{ width: '44px', height: '44px', border: '2px solid rgba(255,255,255,0.15)', borderTopColor: theme.accent, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px' }}>Fetching weather data...</p>
                  </div>
                )}
                {!loading && !error && (
                  <>
                    {/* Hero Section */}
                    <div style={{ marginTop: 'clamp(16px, 3vw, 24px)' }}>
                      <h1 style={{
                        fontSize: 'clamp(32px, 6vw, 56px)',
                        fontWeight: 300,
                        color: 'white',
                        margin: '0 0 12px 0',
                        letterSpacing: '-0.5px',
                      }}>
                        Weather at Your Fingertips
                      </h1>
                      <p style={{
                        fontSize: 'clamp(14px, 2vw, 18px)',
                        color: 'rgba(255,255,255,0.6)',
                        margin: '0 0 24px 0',
                        lineHeight: 1.6,
                        maxWidth: '500px',
                      }}>
                        Get instant weather updates, detailed forecasts, and atmospheric insights for any location worldwide. Stay prepared, stay informed.
                      </p>
                      <div style={{
                        width: '40px',
                        height: '2px',
                        background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent}40)`,
                        marginBottom: '32px',
                        borderRadius: '2px',
                      }} />
                    </div>

                    {/* Quick Start Section */}
                    <div>
                      <p style={{
                        fontSize: 'clamp(12px, 1.8vw, 14px)',
                        color: 'rgba(255,255,255,0.4)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        margin: '0 0 16px 0',
                      }}>Popular Cities</p>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: '12px',
                      }}>
                        {['London', 'Tokyo', 'Paris', 'Sydney', 'Dubai', 'New York'].map((city) => (
                          <button
                            key={city}
                            onClick={() => fetchWeather(city)}
                            style={{
                              background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
                              border: '1px solid rgba(255,255,255,0.12)',
                              borderRadius: '12px',
                              padding: '14px 16px',
                              color: 'rgba(255,255,255,0.8)',
                              fontSize: 'clamp(12px, 1.5vw, 14px)',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              backdropFilter: 'blur(20px)',
                              textAlign: 'center',
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = `linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.08))`;
                              e.target.style.borderColor = `${theme.accent}60`;
                              e.target.style.color = theme.accent;
                              e.target.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))';
                              e.target.style.borderColor = 'rgba(255,255,255,0.12)';
                              e.target.style.color = 'rgba(255,255,255,0.8)';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Features Grid */}
                    <div style={{ marginTop: 'clamp(8px, 2vw, 16px)' }}>
                      <p style={{
                        fontSize: 'clamp(12px, 1.8vw, 14px)',
                        color: 'rgba(255,255,255,0.4)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        margin: '0 0 16px 0',
                      }}>Why Choose Mausam</p>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '12px',
                      }}>
                        {[
                          { icon: '⚡', title: 'Real-Time Updates', desc: 'Live weather data' },
                          { icon: '📅', title: '7-Day Forecast', desc: 'Plan ahead accurately' },
                          { icon: '🌍', title: 'Global Coverage', desc: 'Any location worldwide' },
                          { icon: '📊', title: 'Detailed Analytics', desc: 'Humidity, wind, pressure' },
                        ].map((feature, idx) => (
                          <div
                            key={idx}
                            style={{
                              background: `linear-gradient(135deg, ${theme.accent}10, ${theme.accent}05)`,
                              border: `1px solid ${theme.accent}30`,
                              borderRadius: '12px',
                              padding: '16px',
                              backdropFilter: 'blur(20px)',
                              transition: 'all 0.3s ease',
                              cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = `linear-gradient(135deg, ${theme.accent}20, ${theme.accent}10)`;
                              e.currentTarget.style.borderColor = `${theme.accent}60`;
                              e.currentTarget.style.transform = 'translateY(-4px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = `linear-gradient(135deg, ${theme.accent}10, ${theme.accent}05)`;
                              e.currentTarget.style.borderColor = `${theme.accent}30`;
                              e.currentTarget.style.transform = 'translateY(0)';
                            }}
                          >
                            <p style={{
                              fontSize: '24px',
                              margin: '0 0 8px 0',
                            }}>
                              {feature.icon}
                            </p>
                            <p style={{
                              fontSize: '13px',
                              fontWeight: 600,
                              color: theme.accent,
                              margin: '0 0 4px 0',
                            }}>
                              {feature.title}
                            </p>
                            <p style={{
                              fontSize: '11px',
                              color: 'rgba(255,255,255,0.5)',
                              margin: 0,
                            }}>
                              {feature.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CTA Section */}
                    <div style={{
                      marginTop: 'clamp(12px, 2vw, 20px)',
                      padding: 'clamp(20px, 3vw, 32px)',
                      background: `linear-gradient(135deg, ${theme.accent}15, ${theme.accent}08)`,
                      border: `1px solid ${theme.accent}40`,
                      borderRadius: '16px',
                      backdropFilter: 'blur(30px)',
                    }}>
                      <p style={{
                        fontSize: 'clamp(13px, 2vw, 15px)',
                        fontWeight: 600,
                        color: 'white',
                        margin: '0 0 8px 0',
                      }}>
                        Ready to explore?
                      </p>
                      <p style={{
                        fontSize: 'clamp(12px, 1.5vw, 14px)',
                        color: 'rgba(255,255,255,0.6)',
                        margin: 0,
                        lineHeight: 1.5,
                      }}>
                        Search any city above, use GPS to get your current location weather, or explore popular destinations around the world.
                      </p>
                    </div>
                  </>
                )}
                {error && (
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <div style={{
                      borderRadius: '16px', padding: '32px', textAlign: 'center', maxWidth: '420px',
                      background: 'rgba(10,14,28,0.85)', border: '1px solid rgba(239,68,68,0.25)',
                      backdropFilter: 'blur(20px)',
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
                      <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 'clamp(14px, 2vw, 16px)', marginBottom: '12px', fontWeight: 600 }}>{error}</p>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 'clamp(12px, 1.5vw, 14px)', marginBottom: '20px' }}>Try searching again with a different location or check your internet connection</p>
                      {lastQuery && (
                        <button
                          onClick={handleRetry}
                          disabled={loading}
                          style={{
                            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}dd)`,
                            color: 'white', border: 'none', borderRadius: '8px',
                            padding: '10px 20px', fontSize: 'clamp(12px, 1.5vw, 14px)',
                            cursor: 'pointer', fontWeight: 600, opacity: loading ? 0.6 : 1,
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = `0 8px 16px ${theme.accent}40`;
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          Try Again
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Weather Display */}
            {weather && !loading && (
              <>
                {/* Location & Date */}
                <div>
                  <p style={{
                    fontSize: '12px',
                    color: 'rgba(255,255,255,0.4)',
                    fontWeight: 500,
                    marginBottom: '4px',
                  }}>
                    {weather?.name}, {weather?.sys?.country} • {new Date(weather?.dt * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {/* Temperature Display */}
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 'clamp(16px, 3vw, 24px)',
                  marginBottom: '12px',
                }}>
                  <h1 style={{
                    fontSize: 'clamp(64px, 15vw, 120px)',
                    fontWeight: 300,
                    color: 'white',
                    margin: 0,
                    lineHeight: 1,
                  }}>
                    {Math.round(weather?.main?.temp || 0)}°
                  </h1>
                  <div>
                    <p style={{
                      fontSize: 'clamp(14px, 2vw, 18px)',
                      color: 'rgba(255,255,255,0.6)',
                      margin: 0,
                    }}>
                      H {Math.round(weather?.main?.temp_max || 0)}°
                    </p>
                    <p style={{
                      fontSize: 'clamp(14px, 2vw, 18px)',
                      color: 'rgba(255,255,255,0.4)',
                      margin: 0,
                    }}>
                      L {Math.round(weather?.main?.temp_min || 0)}°
                    </p>
                  </div>
                </div>

                {/* Condition */}
                <div>
                  <h2 style={{
                    fontSize: 'clamp(28px, 5vw, 48px)',
                    fontWeight: 300,
                    color: 'rgba(255,255,255,0.7)',
                    margin: '0 0 8px 0',
                    letterSpacing: '-0.5px',
                  }}>
                    {weather?.weather[0]?.main}
                  </h2>
                  <p style={{
                    fontSize: 'clamp(13px, 1.8vw, 16px)',
                    color: 'rgba(255,255,255,0.5)',
                    margin: 0,
                  }}>
                    with {weather?.weather[0]?.description}
                  </p>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: 'clamp(12px, 1.5vw, 14px)',
                  color: 'rgba(255,255,255,0.5)',
                  lineHeight: 1.6,
                  margin: '16px 0',
                  maxWidth: '500px',
                }}>
                  With real-time data and advanced technology, we provide reliable forecasts for any location around the world.
                </p>

                {/* Recently Searched Section */}
                {recentSearches.length > 0 && (
                  <div style={{ marginTop: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <p style={{
                        fontSize: 'clamp(13px, 2vw, 15px)',
                        fontWeight: 600,
                        color: 'white',
                        margin: 0,
                      }}>Recently Searched</p>
                      <p style={{
                        fontSize: '12px',
                        color: theme.accent,
                        cursor: 'pointer',
                        margin: 0,
                      }}>See All →</p>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                      gap: '12px',
                    }}>
                      {recentSearches.slice(0, 4).map((search, idx) => (
                        <div
                          key={idx}
                          onClick={() => fetchWeather(search.name)}
                          style={{
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '12px',
                            padding: '14px 16px',
                            backdropFilter: 'blur(20px)',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.05))';
                            e.currentTarget.style.borderColor = `${theme.accent}60`;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))';
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}>
                          <p style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'white',
                            margin: 0,
                          }}>{search.name}</p>
                          <p style={{
                            fontSize: 'clamp(20px, 3vw, 24px)',
                            fontWeight: 300,
                            color: theme.accent,
                            margin: '4px 0 0 0',
                          }}>{search.temp}°</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Forecast Section */}
                {forecast && (
                  <div style={{ marginTop: '24px' }}>
                    <p style={{
                      fontSize: 'clamp(13px, 2vw, 15px)',
                      fontWeight: 600,
                      color: 'white',
                      margin: '0 0 16px 0',
                    }}>7-Day Forecast</p>
                    <ForecastPanel data={forecast} timezone={weather?.timezone} theme={theme} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer
          ref={footerRef}
          style={{
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 100%)',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            padding: '16px 20px',
            marginTop: '20px',
            backdropFilter: 'blur(10px)',
            opacity: footerVisible ? 1 : 0.3,
            transform: footerVisible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}>
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px 40px',
            alignItems: 'flex-start',
          }}>
            {/* About Section */}
            <div
              style={{
                flex: '1 1 200px',
                minWidth: '200px',
                opacity: footerVisible ? 1 : 0,
                transform: footerVisible ? 'translateY(0)' : 'translateY(15px)',
                transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s',
              }}>
              <h3 style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'white',
                margin: '0 0 6px 0',
                transition: 'all 0.3s ease',
              }}>About</h3>
              <p style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.4,
                margin: 0,
                transition: 'all 0.3s ease',
              }}>
                Real-time weather updates and forecasts for any location worldwide.
              </p>
            </div>

            {/* PM Accelerator Section */}
            <div
              style={{
                flex: '1 1 200px',
                minWidth: '200px',
                opacity: footerVisible ? 1 : 0,
                transform: footerVisible ? 'translateY(0)' : 'translateY(15px)',
                transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s',
              }}>
              <h3 style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'white',
                margin: '0 0 6px 0',
                transition: 'all 0.3s ease',
              }}>PM Accelerator</h3>
              <p style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.4,
                margin: '0 0 6px 0',
                transition: 'all 0.3s ease',
              }}>
                Developing future-ready Product Managers.
              </p>
              <a
                href="https://www.linkedin.com/school/pmaccelerator/"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '12px',
                  color: theme.accent,
                  textDecoration: 'none',
                  fontWeight: 500,
                  transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  cursor: 'pointer',
                  display: 'inline-block',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
                  e.currentTarget.style.textDecoration = 'underline';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = theme.accent;
                  e.currentTarget.style.textDecoration = 'none';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}>
                LinkedIn →
              </a>
            </div>

            {/* Creator Section */}
            <div
              style={{
                flex: '1 1 200px',
                minWidth: '200px',
                opacity: footerVisible ? 1 : 0,
                transform: footerVisible ? 'translateY(0)' : 'translateY(15px)',
                transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s',
              }}>
              <h3 style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'white',
                margin: '0 0 6px 0',
                transition: 'all 0.3s ease',
              }}>Created By</h3>
              <p style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.4,
                margin: 0,
                transition: 'all 0.3s ease',
              }}>
                <strong style={{ color: 'white' }}>Manvi Mishra</strong>
              </p>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.08)',
              marginTop: '12px',
              paddingTop: '12px',
              textAlign: 'center',
              opacity: footerVisible ? 1 : 0,
              transform: footerVisible ? 'scale(1)' : 'scale(0.95)',
              transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.4s',
            }}>
            <p style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.5)',
              margin: 0,
              transition: 'all 0.3s ease',
            }}>
              © {new Date().getFullYear()} Mausam. Created as part of PM Accelerator initiative.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}