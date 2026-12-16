import React, { useState, useEffect, useCallback } from 'react';
import ActivityHeatmap from './ActivityHeatmap';
import {
  fetchProfile,
  updateProfile,
  fetchResults,
  fetchStats,
  fetchNetwork,
  toggleFollow,
  getOrCreateUserId,
} from '../utils/api';

// ── Badge display catalogue ──────────────────────────────────────────────
const BADGE_CATALOG = [
  { id: 'first_test', name: 'First Step', description: 'Complete your first typing test', icon: '🎯' },
  { id: 'wpm_40', name: '40 WPM', description: 'Reach 40 WPM in any test', icon: '⚡' },
  { id: 'wpm_50', name: '50 WPM', description: 'Reach 50 WPM in any test', icon: '🔥' },
  { id: 'wpm_60', name: '60 WPM', description: 'Reach 60 WPM in any test', icon: '🚀' },
  { id: 'wpm_80', name: '80 WPM', description: 'Reach 80 WPM in any test', icon: '💨' },
  { id: 'wpm_100', name: '100 WPM', description: 'Reach 100 WPM in any test', icon: '💎' },
  { id: 'typing_master', name: 'Typing Master', description: 'Reach 120+ WPM with 95%+ accuracy', icon: '👑' },
  { id: 'acc_98', name: '98% Accuracy', description: 'Finish a test with 98%+ accuracy', icon: '🏹' },
  { id: 'acc_100', name: '100% Accuracy', description: 'Finish a test with 100% accuracy', icon: '💯' },
  { id: 'expert_master', name: 'Expert Master', description: 'Complete an Expert difficulty test', icon: '🛡️' },
  { id: 'hindi_master', name: 'Hindi Master', description: 'Complete a typing test in Hindi', icon: '🇮🇳' },
  { id: 'tests_50', name: '50 Tests Master', description: 'Complete 50 typing tests', icon: '🏆' },
];

const BADGE_ICONS = Object.fromEntries(BADGE_CATALOG.map(b => [b.id, b.icon]));

// ── Circular WPM progress ring ───────────────────────────────────────────
function WpmRing({ value, max = 200, label = 'Best WPM', size = 140 }) {
  const r = (size - 20) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);

  // Gradient stops based on value
  const color = pct < 0.3 ? '#f97316' : pct < 0.6 ? '#eab308' : '#10b981';

  return (
    <div className="wpm-ring-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.5" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10"
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="url(#ringGrad)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="wpm-ring-center">
        <span className="wpm-ring-val">{value}</span>
        <span className="wpm-ring-lbl">{label}</span>
      </div>
    </div>
  );
}

// ── Diff row (Easy / Med / Hard / Expert) ────────────────────────────────
function DiffBar({ label, count, color }) {
  return (
    <div className="diff-row" style={{ '--diff-color': color }}>
      <span className="diff-label" style={{ color }}>{label}</span>
      <span className="diff-count">{count}</span>
    </div>
  );
}

// ── Edit Profile Modal ───────────────────────────────────────────────────
function EditModal({ profile, onSave, onClose }) {
  const [name, setName] = useState(profile?.displayName || '');
  const [uname, setUname] = useState(profile?.username || '');
  const [color, setColor] = useState(profile?.avatarColor || '#10b981');

  const handle = async (e) => {
    e.preventDefault();
    await onSave({ displayName: name, username: uname, avatarColor: color });
    onClose();
  };

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <div className="edit-modal" onClick={e => e.stopPropagation()}>
        <h3 className="edit-modal-title">Edit Profile</h3>
        <form onSubmit={handle} className="edit-form">
          <label>
            Display Name
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" maxLength={32} />
          </label>
          <label>
            Username
            <input value={uname} onChange={e => setUname(e.target.value)} placeholder="@username" maxLength={24} />
          </label>
          <label>
            Avatar Color
            <div className="color-row">
              {['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6'].map(c => (
                <button
                  key={c} type="button"
                  className={`color-swatch-btn ${color === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </label>
          <div className="edit-modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Network Modal (Following / Followers / Discover) ───────────────────────
function NetworkModal({ userId, initialTab = 'following', onClose, onCountsChange }) {
  const [tab, setTab] = useState(initialTab);
  const [network, setNetwork] = useState({ following: [], followers: [], suggestions: [], followingIds: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchNetwork(userId);
    if (data) setNetwork(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (targetUserId) => {
    setBusyId(targetUserId);
    const res = await toggleFollow(userId, targetUserId);
    if (res) {
      await load();
      if (onCountsChange) onCountsChange(res.following, res.followingIds);
    }
    setBusyId(null);
  };

  const followingSet = new Set(network.followingIds || []);
  const list = tab === 'following'
    ? network.following
    : tab === 'followers'
      ? network.followers
      : network.suggestions;

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <div className="edit-modal network-modal" onClick={e => e.stopPropagation()}>
        <div className="network-modal-header">
          <h3 className="edit-modal-title" style={{ margin: 0 }}>Community</h3>
          <button type="button" className="network-close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="network-tabs">
          <button
            type="button"
            className={`network-tab ${tab === 'following' ? 'active' : ''}`}
            onClick={() => setTab('following')}
          >
            Following ({network.following?.length || 0})
          </button>
          <button
            type="button"
            className={`network-tab ${tab === 'followers' ? 'active' : ''}`}
            onClick={() => setTab('followers')}
          >
            Followers ({network.followers?.length || 0})
          </button>
          <button
            type="button"
            className={`network-tab ${tab === 'discover' ? 'active' : ''}`}
            onClick={() => setTab('discover')}
          >
            Discover
          </button>
        </div>

        {loading ? (
          <div className="network-empty">Loading…</div>
        ) : !list?.length ? (
          <div className="network-empty">
            {tab === 'following'
              ? 'Not following anyone yet. Check Discover to follow other typists!'
              : tab === 'followers'
                ? 'No followers yet.'
                : 'No other typists found yet.'}
          </div>
        ) : (
          <div className="network-list">
            {list.map(u => {
              const isFollowing = followingSet.has(u.userId);
              const init = (u.displayName || 'T').slice(0, 2).toUpperCase();
              return (
                <div key={u.userId} className="network-row">
                  <div
                    className="network-avatar"
                    style={{ background: u.avatarColor || '#10b981' }}
                  >
                    {init}
                  </div>
                  <div className="network-user-info">
                    <span className="network-user-name">{u.displayName || 'Typist'}</span>
                    <span className="network-user-sub">
                      {u.username ? `@${u.username}` : 'Typist'} · {u.followers || 0} followers
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn-follow ${isFollowing ? 'following' : ''}`}
                    disabled={busyId === u.userId}
                    onClick={() => handleToggle(u.userId)}
                  >
                    {busyId === u.userId ? '…' : isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── History Table ────────────────────────────────────────────────────────
function HistoryTable({ results }) {
  if (!results?.length) return (
    <div className="history-empty">No test records yet. Complete a test to see your history!</div>
  );

  return (
    <div className="history-table-wrap">
      <table className="history-table">
        <thead>
          <tr>
            <th>#</th>
            <th>WPM</th>
            <th>Accuracy</th>
            <th>Errors</th>
            <th>Duration</th>
            <th>Difficulty</th>
            <th>Language</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={r._id || i}>
              <td className="hist-rank">{i + 1}</td>
              <td className="hist-wpm">{r.wpm}</td>
              <td className="hist-acc">{r.accuracy}%</td>
              <td className="hist-err">{r.errorCount}</td>
              <td>{r.duration}s</td>
              <td>
                <span className={`diff-pill diff-pill-${r.difficulty}`}>{r.difficulty}</span>
              </td>
              <td>{r.language === 'hi' ? '🇮🇳 Hindi' : '🇬🇧 English'}</td>
              <td className="hist-date">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Main ProfilePage ─────────────────────────────────────────────────────
export default function ProfilePage({ onGoHome, authUser, onOpenAuth, onLogout }) {
  const userId = getOrCreateUserId();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [networkTab, setNetworkTab] = useState(null); // null | 'following' | 'followers' | 'discover'
  const [activeTab, setActiveTab] = useState('overview');

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [prof, st, res] = await Promise.all([
      fetchProfile(userId),
      fetchStats(userId),
      fetchResults(userId, 100),
    ]);
    if (!prof) { setOffline(true); setLoading(false); return; }
    setOffline(false);
    setProfile(prof);
    setStats(st);
    setResults(res || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleSaveProfile = async (data) => {
    const updated = await updateProfile(userId, data);
    if (updated) setProfile(updated);
  };

  // Derived
  const initials = (profile?.displayName || 'T').slice(0, 2).toUpperCase();
  const rank = stats?.total
    ? Math.max(1, Math.round(1000000 / (stats.total + 1) * 10))
    : '—';

  const totalActive = stats ? Object.keys(stats.dailyActivity || {}).length : 0;

  if (loading) return (
    <div className="profile-loading">
      <div className="profile-spinner" />
      <p>Loading profile…</p>
    </div>
  );

  if (offline) return (
    <div className="profile-offline">
      <div className="offline-icon">🔌</div>
      <h2>Backend Offline</h2>
      <p>Start the server to load your profile:</p>
      <pre>cd backend{'\n'}npm install{'\n'}npm run dev</pre>
      <button className="btn-go-home" onClick={onGoHome}>← Back to Home</button>
    </div>
  );

  return (
    <div className="profile-page">
      {/* ── Top back bar ─────────────────────────────────────────── */}
      <div className="profile-topbar">
        <button className="btn-back" onClick={onGoHome}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to Home
        </button>
        <span className="profile-topbar-title">Profile</span>
        {authUser ? (
          <button type="button" className="header-logout-btn" onClick={onLogout}>
            Log out
          </button>
        ) : onOpenAuth ? (
          <button type="button" className="header-auth-btn" onClick={() => onOpenAuth('signup')}>
            Save Account / Log in
          </button>
        ) : null}
      </div>

      <div className="profile-layout">
        {/* ── LEFT SIDEBAR ─────────────────────────────────────────── */}
        <aside className="profile-sidebar">
          {/* Avatar card */}
          <div className="profile-avatar-card">
            <div
              className="profile-avatar"
              style={{ background: `linear-gradient(135deg, ${profile?.avatarColor || '#10b981'}cc, ${profile?.avatarColor || '#10b981'})` }}
            >
              <span>{initials}</span>
              <div className="avatar-online-dot" />
            </div>
            <h2 className="profile-name">{profile?.displayName || 'Typist'}</h2>
            {profile?.username && <p className="profile-uname">@{profile.username}</p>}
            <p className="profile-rank-label">Rank <strong className="profile-rank-num">{typeof rank === 'number' ? rank.toLocaleString() : rank}</strong></p>

            <div className="profile-social">
              <button
                type="button"
                className="social-stat-btn"
                onClick={() => setNetworkTab('following')}
                title="View Following & Discover typists"
              >
                <strong>{profile?.followingIds?.length ?? profile?.following ?? 0}</strong> Following
              </button>
              <span className="social-sep" />
              <button
                type="button"
                className="social-stat-btn"
                onClick={() => setNetworkTab('followers')}
                title="View Followers"
              >
                <strong>{profile?.followerIds?.length ?? profile?.followers ?? 0}</strong> Followers
              </button>
            </div>

            <button className="btn-edit-profile" onClick={() => setEditOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Profile
            </button>
          </div>

          {/* Community / stat summary */}
          <div className="profile-community-card">
            <h3 className="community-title">Typing Stats</h3>
            <div className="community-row">
              <span className="comm-icon">⚡</span>
              <div>
                <span className="comm-label">Best WPM</span>
                <span className="comm-sub">All time</span>
              </div>
              <strong className="comm-val accent">{stats?.bestWpm || 0}</strong>
            </div>
            <div className="community-row">
              <span className="comm-icon">📊</span>
              <div>
                <span className="comm-label">Avg WPM</span>
                <span className="comm-sub">All tests</span>
              </div>
              <strong className="comm-val">{stats?.avgWpm || 0}</strong>
            </div>
            <div className="community-row">
              <span className="comm-icon">🎯</span>
              <div>
                <span className="comm-label">Best Accuracy</span>
                <span className="comm-sub">All time</span>
              </div>
              <strong className="comm-val">{stats?.bestAcc || 0}%</strong>
            </div>
            <div className="community-row">
              <span className="comm-icon">🔥</span>
              <div>
                <span className="comm-label">Current Streak</span>
                <span className="comm-sub">days</span>
              </div>
              <strong className="comm-val accent">{stats?.currentStreak || 0}</strong>
            </div>
          </div>

          {/* Badges sidebar */}
          <div className="profile-badges-card">
            <div className="badges-header">
              <h3>Badges</h3>
              <span className="badge-count">{profile?.badges?.length || 0}</span>
            </div>
            {profile?.badges?.length > 0 ? (
              <div className="badges-list">
                {profile.badges.slice(0, 4).map(b => (
                  <div key={b.id} className="badge-item" title={b.description}>
                    <span className="badge-icon">{b.icon || BADGE_ICONS[b.id] || '🏅'}</span>
                    <div>
                      <span className="badge-name">{b.name}</span>
                      <span className="badge-desc">{b.description}</span>
                    </div>
                  </div>
                ))}
                {profile.badges.length > 4 && (
                  <p className="badges-more">+{profile.badges.length - 4} more</p>
                )}
              </div>
            ) : (
              <p className="badges-empty">Complete tests to earn badges!</p>
            )}
          </div>
        </aside>

        {/* ── RIGHT MAIN AREA ───────────────────────────────────── */}
        <div className="profile-main">
          {/* Top stats row: ring + difficulty breakdown + badges */}
          <div className="profile-top-row">
            {/* WPM Ring */}
            <div className="profile-ring-card">
              <WpmRing value={stats?.bestWpm || 0} max={200} label="Best WPM" />
              <div className="ring-below">
                <span className="ring-total">{stats?.total || 0}</span>
                <span className="ring-total-lbl">Total Tests</span>
              </div>
            </div>

            {/* Difficulty breakdown */}
            <div className="profile-diff-card">
              <DiffBar label="Easy" count={stats?.byDiff?.easy || 0} color="#22c55e" />
              <DiffBar label="Medium" count={stats?.byDiff?.medium || 0} color="#eab308" />
              <DiffBar label="Hard" count={stats?.byDiff?.hard || 0} color="#f97316" />
              <DiffBar label="Expert" count={stats?.byDiff?.expert || 0} color="#ef4444" />
            </div>

            {/* Most recent badge */}
            <div className="profile-badge-card">
              <div className="badge-card-top">
                <span className="badge-card-label">Badges</span>
                <span className="badge-card-count">{profile?.badges?.length || 0}</span>
              </div>
              {profile?.badges?.length > 0 ? (
                <div className="badge-card-recent">
                  <span className="badge-card-icon">
                    {profile.badges[profile.badges.length - 1]?.icon || '🏅'}
                  </span>
                  <div>
                    <p className="badge-card-name">{profile.badges[profile.badges.length - 1]?.name}</p>
                    <p className="badge-card-when">Most Recent Badge</p>
                  </div>
                </div>
              ) : (
                <p className="badge-card-empty">No badges yet</p>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="profile-tabs">
            {['overview', 'history', 'badges'].map(tab => (
              <button
                key={tab}
                className={`profile-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'badges' && (
                  <span className="tab-badge-pill">{profile?.badges?.length || 0}/{BADGE_CATALOG.length}</span>
                )}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <>
              {/* Heatmap section */}
              <div className="profile-heatmap-card profile-heatmap-card--lc">
                <ActivityHeatmap activityData={stats?.dailyActivity || {}} />
              </div>

              {/* Quick recent results */}
              <div className="profile-recent-card">
                <h3 className="recent-title">Recent Tests</h3>
                <HistoryTable results={results.slice(0, 3)} />
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="profile-history-card">
              <div className="history-card-header">
                <h3>All Results <span className="hist-count">({results.length})</span></h3>
              </div>
              <HistoryTable results={results} />
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="profile-history-card">
              <div className="history-card-header">
                <h3>
                  Achievements{' '}
                  <span className="hist-count">
                    ({profile?.badges?.length || 0} of {BADGE_CATALOG.length} unlocked)
                  </span>
                </h3>
              </div>
              <div className="badges-grid">
                {BADGE_CATALOG.map(def => {
                  const earned = (profile?.badges || []).find(b => b.id === def.id);
                  return (
                    <div key={def.id} className={`badge-tile ${earned ? 'earned' : 'locked'}`}>
                      <div className="badge-tile-icon">{def.icon}</div>
                      <div className="badge-tile-body">
                        <div className="badge-tile-title">
                          <span>{def.name}</span>
                          {earned ? (
                            <span className="badge-status-earned">Unlocked</span>
                          ) : (
                            <span className="badge-status-locked">Locked</span>
                          )}
                        </div>
                        <p className="badge-tile-desc">{def.description}</p>
                        {earned?.earnedAt && (
                          <span className="badge-tile-date">
                            Earned {new Date(earned.earnedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {editOpen && (
        <EditModal
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setEditOpen(false)}
        />
      )}

      {networkTab && (
        <NetworkModal
          userId={userId}
          initialTab={networkTab}
          onClose={() => setNetworkTab(null)}
          onCountsChange={(following, followingIds) =>
            setProfile(p => p ? { ...p, following, followingIds } : p)
          }
        />
      )}
    </div>
  );
}
