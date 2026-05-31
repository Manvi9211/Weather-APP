'use client';
import { useState } from 'react';
import { Search, MapPin, X } from 'lucide-react';

export default function SearchBar({ onSearch, onLocationClick, loading }) {
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) onSearch(query.trim());
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 12px)' }}>
            <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 16px', borderRadius: '12px',
                background: focused ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.08)',
                border: focused ? '1.5px solid rgba(255,255,255,0.25)' : '1.5px solid rgba(255,255,255,0.12)',
                backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                transition: 'all 0.3s ease',
                flex: '0 1 auto',
            }}>
                <Search size={16} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />
                <input
                    type="text" value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Search location..."
                    style={{
                        background: 'transparent', color: 'rgba(255,255,255,0.85)',
                        outline: 'none', border: 'none', fontSize: '14px',
                        width: 'clamp(120px, 25vw, 280px)',
                    }}
                />
                {query && (
                    <button type="button" onClick={() => setQuery('')} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'rgba(255,255,255,0.4)', transition: 'color 0.2s',
                    }}>
                        <X size={14} />
                    </button>
                )}
            </div>
            <button type="button" onClick={onLocationClick} disabled={loading}
                style={{
                    background: focused ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.08)',
                    border: '1.5px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px', padding: '10px 12px', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.5)', transition: 'all 0.3s ease',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                    opacity: loading ? 0.5 : 1,
                }}
                onMouseEnter={(e) => e.target.style.color = 'rgba(255,255,255,0.8)'}
                onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.5)'}
                title="Use my location">
                <MapPin size={16} />
            </button>
        </form>
    );
}