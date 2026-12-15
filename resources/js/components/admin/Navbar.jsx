import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Link, usePage } from '@inertiajs/react';

export default function Navbar() {
  const { auth, notifications: sharedNotifications, notificationUnreadCount } = usePage().props;
  // 'account' | 'notifications' | null — only one dropdown is open at a time
  const [openMenu, setOpenMenu] = useState(null);
  const [profilePhotoFailed, setProfilePhotoFailed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const menusRef = useRef(null);
  const profilePhotoUrl = auth?.user?.profile_photo_url;

  const isAccountMenuOpen = openMenu === 'account';
  const isNotificationsOpen = openMenu === 'notifications';

  // Expects an array of { id, title, message, created_at, read_at } shared via Inertia.
  const [notifications, setNotifications] = useState(
    Array.isArray(sharedNotifications) ? sharedNotifications : []
  );
  const [localUnreadCount, setLocalUnreadCount] = useState(null);
  const [notificationError, setNotificationError] = useState('');
  const serverUnreadCount = notificationUnreadCount == null
    ? notifications.filter((item) => !item.read_at).length
    : Number(notificationUnreadCount);
  const unreadCount = localUnreadCount ?? serverUnreadCount;

  useEffect(() => {
    setNotifications(Array.isArray(sharedNotifications) ? sharedNotifications : []);
  }, [sharedNotifications]);

  useEffect(() => {
    setLocalUnreadCount(null);
  }, [serverUnreadCount]);

  useEffect(() => {
    setProfilePhotoFailed(false);
  }, [profilePhotoUrl]);

  useEffect(() => {
    if (!openMenu) return undefined;

    const handleClickOutside = (event) => {
      if (!menusRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const toggleMenu = (name) => {
    setOpenMenu((current) => (current === name ? null : name));
  };

  const markNotificationAsRead = async (item) => {
    if (item.read_at) return;

    const readAt = new Date().toISOString();
    setNotificationError('');
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === item.id ? { ...notification, read_at: readAt } : notification
      )
    );
    setLocalUnreadCount((count) => Math.max(0, (count ?? serverUnreadCount) - 1));

    try {
      await axios.patch(`/api/notifications/${encodeURIComponent(item.id)}/read`);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      setNotificationError('Could not update this notification. Please refresh and try again.');
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === item.id ? { ...notification, read_at: null } : notification
        )
      );
      setLocalUnreadCount((count) => (count ?? serverUnreadCount) + 1);
    }
  };

  const handleLogout = async () => {
    setLogoutError('');
    setIsLoggingOut(true);

    try {
      await axios.post('/logout');
      window.location.href = '/login-page';
    } catch (error) {
      console.error('Logout failed:', error);
      setLogoutError('Unable to log out. Please try again.');
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="sticky top-4 z-40 mx-4 mt-4 mb-6 h-20 rounded-2xl border border-gray-200/80 bg-white/90 px-6 py-4 shadow-lg shadow-gray-900/5 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex items-center justify-between h-full max-w-[1600px] mx-auto">
        {/* Left side - Brand Text */}
        <div className="flex flex-col">
          <span className="font-bold text-gray-800 text-xl tracking-wide leading-tight">
            Content Management
          </span>
          <span className="text-[11px] text-gray-500 uppercase tracking-widest font-semibold mt-0.5">
            System Dashboard
          </span>
        </div>

        {/* Right side - Actions & User */}
        <div className="flex items-center gap-2" ref={menusRef}>
          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('notifications')}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
              aria-label={
                unreadCount > 0
                  ? `Open notifications, ${unreadCount} unread`
                  : 'Open notifications'
              }
              aria-haspopup="menu"
              aria-expanded={isNotificationsOpen}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {isNotificationsOpen && (
              <div
                className="absolute right-0 mt-3 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
                role="menu"
                aria-label="Notifications"
              >
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-800">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-xs text-gray-500">{unreadCount} unread</span>
                  )}
                </div>
                {notificationError && (
                  <p className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700" role="alert">
                    {notificationError}
                  </p>
                )}
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-gray-500">
                    You're all caught up.
                  </p>
                ) : (
                  <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                    {notifications.map((item) => (
                      <li
                        key={item.id}
                        className={`flex gap-3 px-4 py-3 ${item.read_at ? '' : 'bg-gray-50'}`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${
                            item.read_at ? 'bg-transparent' : 'bg-red-500'
                          }`}
                          aria-hidden="true"
                        />
                        {item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markNotificationAsRead(item)}
                            className="min-w-0 flex-1 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            role="menuitem"
                          >
                            <p className="truncate text-sm font-medium text-gray-800">{item.title}</p>
                            {item.message && (
                              <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">{item.message}</p>
                            )}
                            {item.created_at && (
                              <p className="mt-1 text-[11px] text-gray-400">{item.created_at}</p>
                            )}
                          </a>
                        ) : (
                          <div className="min-w-0 flex-1" role="menuitem">
                            <p className="truncate text-sm font-medium text-gray-800">{item.title}</p>
                            {item.message && (
                              <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">{item.message}</p>
                            )}
                            {item.created_at && (
                              <p className="mt-1 text-[11px] text-gray-400">{item.created_at}</p>
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('account')}
              className="flex items-center gap-3 pl-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 rounded-lg"
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={isAccountMenuOpen}
            >
              <div className="relative flex-shrink-0 w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200 group-hover:border-gray-400 transition-colors duration-200 overflow-hidden">
                <svg className="w-5 h-5 text-gray-600 group-hover:text-gray-800 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {profilePhotoUrl && !profilePhotoFailed && (
                  <img
                    src={profilePhotoUrl}
                    alt=""
                    onError={() => setProfilePhotoFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="hidden xl:flex flex-col items-start">
                <span className="text-sm font-medium text-gray-800 group-hover:text-gray-900 transition-colors">
                  {auth?.user?.name || 'Admin User'}
                </span>
                <span className="text-xs text-gray-500">
                  {auth?.user?.email || ''}
                </span>
              </div>
              <svg className="hidden xl:block w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isAccountMenuOpen && (
              <div
                className="absolute right-0 mt-3 w-56 rounded-xl border border-gray-200 bg-white py-2 shadow-xl"
                role="menu"
                aria-label="Account options"
              >
                {logoutError && (
                  <p className="px-4 py-2 text-sm text-red-600" role="alert">
                    {logoutError}
                  </p>
                )}
                <Link
                  href="/admin/account-settings"
                  onClick={() => setOpenMenu(null)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                  role="menuitem"
                >
                  <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 focus:bg-red-50 focus:outline-none disabled:cursor-wait disabled:opacity-60"
                  role="menuitem"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  {isLoggingOut ? 'Signing out...' : 'Logout'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}