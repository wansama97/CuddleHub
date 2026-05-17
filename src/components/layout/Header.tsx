import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { cn } from "../../lib/utils";
import { Bell, User, LogOut, Check, CheckCircle2, Calendar, Clock } from "lucide-react";
import { useStore } from "../../store/useStore";

const navItems = [
  { name: "Dashboard", path: "/" },
  { name: "Registration", path: "/registration" },
  { name: "Clients", path: "/clients" },
  { name: "Sessions", path: "/sessions" },
  { name: "Classes", path: "/classes" },
  { name: "Reports", path: "/reports" },
  { name: "Follow Up", path: "/follow-up" },
  { name: "Reminder Settings", path: "/reminders" },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useStore((state) => state.logout);
  const user = useStore((state) => state.user);
  const notifications = useStore((state) => state.notifications);
  const markNotificationAsRead = useStore((state) => state.markNotificationAsRead);
  const markAllNotificationsAsRead = useStore((state) => state.markAllNotificationsAsRead);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const role = user?.user_metadata?.role || 'Admin';
  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-100 bg-white/80 backdrop-blur-md">
      <div className="flex h-16 items-center px-6 md:px-8 max-w-full justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <img 
            src="https://www.image2url.com/r2/default/images/1776667898056-c831da1f-cfae-4f3c-bd70-cd628a1daac8.jpg" 
            alt="CuddleHub Logo" 
            className="h-8 w-8 mix-blend-multiply object-contain bg-transparent"
            referrerPolicy="no-referrer"
          />
          <span className="text-lg font-bold tracking-tight text-stone-800 hidden sm:inline-block">CuddleHub</span>
        </div>

        <nav className="flex items-center justify-start xl:justify-center space-x-1 flex-1 overflow-x-auto no-scrollbar px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "px-3 py-2 rounded-xl text-base font-medium transition-colors whitespace-nowrap",
                  isActive
                    ? "bg-rose-500 text-white shadow-sm"
                    : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-4 shrink-0">
          <div className="relative" ref={notificationsRef}>
            <button 
              className={cn(
                "relative p-2 transition-colors rounded-full",
                isNotificationsOpen ? "bg-rose-50 text-rose-600" : "text-stone-400 hover:text-stone-600 hover:bg-stone-50"
              )}
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-rose-500 border-2 border-white text-[8px] font-bold text-white">
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-lg border border-stone-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-stone-50/50">
                  <h3 className="font-semibold text-stone-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsAsRead}
                      className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Mark all as read
                    </button>
                  )}
                </div>
                
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-stone-500 text-sm">
                      No notifications yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-stone-100">
                      {notifications.map((notification) => (
                        <div 
                          key={notification.id} 
                          className={cn(
                            "p-4 hover:bg-stone-50 transition-colors cursor-pointer flex gap-3",
                            !notification.read ? "bg-rose-50/30" : ""
                          )}
                          onClick={() => {
                            if (!notification.read) {
                              markNotificationAsRead(notification.id);
                            }
                          }}
                        >
                          <div className={cn(
                            "h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                            notification.type === 'session' ? "bg-blue-100 text-blue-600" :
                            notification.type === 'class' ? "bg-emerald-100 text-emerald-600" :
                            "bg-amber-100 text-amber-600"
                          )}>
                            {notification.type === 'session' ? <Calendar className="h-4 w-4" /> :
                             notification.type === 'class' ? <Clock className="h-4 w-4" /> :
                             <CheckCircle2 className="h-4 w-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <p className={cn(
                                "text-sm font-medium truncate",
                                !notification.read ? "text-stone-900" : "text-stone-700"
                              )}>
                                {notification.title}
                              </p>
                              <span className="text-xs text-stone-400 whitespace-nowrap shrink-0">
                                {notification.time}
                              </span>
                            </div>
                            <p className="text-sm text-stone-500 line-clamp-2">
                              {notification.message}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="p-2 border-t border-stone-100 bg-stone-50/50">
                  <button 
                    className="w-full py-2 text-sm font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
                    onClick={() => setIsNotificationsOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2 pl-2 sm:pl-4 border-l border-stone-100">
            <Link to="/profile" className="flex items-center gap-3 hover:bg-stone-50 p-1.5 sm:p-2 rounded-xl transition-colors">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-medium text-stone-700 capitalize">
                  {displayName}
                </span>
                <span className="text-xs text-stone-400">
                  {role}
                </span>
              </div>
              <div className="h-9 w-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 overflow-hidden border border-stone-200">
                {avatarUrl ? (
                  <img 
                    src={avatarUrl} 
                    alt="Profile" 
                    className="h-full w-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
            </Link>
            
            <button 
              onClick={handleLogout}
              className="p-2 text-stone-400 hover:text-rose-600 transition-colors rounded-full hover:bg-rose-50"
              title="Log out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
