import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { DEV_SAMPLE_NOTIFICATIONS, DEV_SAMPLE_ORDERS } from '@/data/devFixtures';
import {
  ensureCustomerUserDoc,
  loginWithEmail,
  logoutUser,
  persistSavedAddresses,
  refreshCurrentUserVerification,
  registerWithEmail,
  resendVerificationEmail,
  sendResetPassword,
} from '@/services/firebase/authService';
import { getFirebaseClients } from '@/services/firebase/client';
import { isFirebaseConfigured, mapFirebaseAuthErrorAr } from '@/services/firebase/config';
import {
  fetchCustomerNotifications,
  fetchCustomerOrders,
  markCustomerNotificationRead,
} from '@/services/firestore/storefrontDataService';
import type { CustomerNotification, CustomerUser, Order, SavedAddress } from '@/types/domain';

interface AuthContextValue {
  isLiveFirebase: boolean;
  isLoadingAuth: boolean;
  user: CustomerUser | null;
  orders: Order[];
  notifications: CustomerNotification[];
  unreadNotificationsCount: number;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
  // Backward-compatible preview helpers (only mutate locally when Firebase is not yet configured)
  loginPreview: (email: string, name?: string) => void;
  registerPreview: (name: string, email: string) => void;
  logoutPreview: () => void;
  toggleEmailVerifiedPreview: () => void;
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => Promise<void>;
  addSubmittedOrderPreview: (order: Order) => void;
  refreshOrders: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AuthPreviewContext = createContext<AuthContextValue | undefined>(undefined);

const DEFAULT_DEV_USER: CustomerUser = {
  uid: 'dev-user-1',
  name: 'طارق محمود (حساب معاينة)',
  email: 'customer@example.com',
  phone: '01012345678',
  emailVerified: true,
  createdAt: '2026-12-01T10:00:00Z',
  savedAddresses: [
    {
      id: 'addr-1',
      label: 'المنزل',
      recipientName: 'طارق محمود',
      phone: '01012345678',
      governorate: 'القاهرة',
      city: 'مدينة نصر',
      streetAddress: '14 شارع عباس العقاد',
      landmark: 'بجوار مكتبة سمير وعلي',
      isDefault: true,
    },
  ],
};

export function AuthPreviewProvider({ children }: { children: ReactNode }) {
  const isLiveFirebase = isFirebaseConfigured();

  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(isLiveFirebase);
  const [user, setUser] = useState<CustomerUser | null>(isLiveFirebase ? null : DEFAULT_DEV_USER);
  const [orders, setOrders] = useState<Order[]>(isLiveFirebase ? [] : DEV_SAMPLE_ORDERS);
  const [notifications, setNotifications] = useState<CustomerNotification[]>(
    isLiveFirebase ? [] : DEV_SAMPLE_NOTIFICATIONS,
  );

  const refreshOrdersForUser = useCallback(
    async (uid: string) => {
      if (!isLiveFirebase) return;
      try {
        const [list, notifList] = await Promise.all([
          fetchCustomerOrders(uid),
          fetchCustomerNotifications(uid).catch(() => []),
        ]);
        setOrders(list);
        setNotifications(notifList);
      } catch {
        setOrders([]);
        setNotifications([]);
      }
    },
    [isLiveFirebase],
  );

  useEffect(() => {
    if (!isLiveFirebase) return;
    const { auth } = getFirebaseClients();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setOrders([]);
        setNotifications([]);
        setIsLoadingAuth(false);
        return;
      }
      setIsLoadingAuth(true);
      void Promise.all([
        ensureCustomerUserDoc(fbUser),
        fetchCustomerOrders(fbUser.uid).catch(() => []),
        fetchCustomerNotifications(fbUser.uid).catch(() => []),
      ])
        .then(([profile, userOrders, userNotifications]) => {
          setUser(profile);
          setOrders(userOrders);
          setNotifications(userNotifications);
        })
        .catch(() => {
          setUser({
            uid: fbUser.uid,
            name: fbUser.displayName ?? 'عميل APEX',
            email: fbUser.email ?? '',
            phone: null,
            emailVerified: fbUser.emailVerified,
            createdAt: fbUser.metadata.creationTime ?? new Date().toISOString(),
            savedAddresses: [],
          });
          setOrders([]);
          setNotifications([]);
        })
        .finally(() => {
          setIsLoadingAuth(false);
        });
    });

    return () => unsub();
  }, [isLiveFirebase]);

  const login = useCallback(
    async (email: string, password: string) => {
      if (!isLiveFirebase) {
        setUser({
          ...DEFAULT_DEV_USER,
          email,
          name: 'عميل APEX',
        });
        return;
      }
      try {
        await loginWithEmail(email, password);
      } catch (err) {
        throw new Error(mapFirebaseAuthErrorAr(err));
      }
    },
    [isLiveFirebase],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      if (!isLiveFirebase) {
        setUser({
          uid: 'dev-user-new',
          name,
          email,
          phone: null,
          emailVerified: false,
          createdAt: new Date().toISOString(),
          savedAddresses: [],
        });
        return;
      }
      try {
        await registerWithEmail(name, email, password);
      } catch (err) {
        throw new Error(mapFirebaseAuthErrorAr(err));
      }
    },
    [isLiveFirebase],
  );

  const logout = useCallback(async () => {
    if (!isLiveFirebase) {
      setUser(null);
      setOrders([]);
      setNotifications([]);
      return;
    }
    await logoutUser();
  }, [isLiveFirebase]);

  const resetPassword = useCallback(
    async (email: string) => {
      if (!isLiveFirebase) return;
      try {
        await sendResetPassword(email);
      } catch (err) {
        throw new Error(mapFirebaseAuthErrorAr(err));
      }
    },
    [isLiveFirebase],
  );

  const resendVerification = useCallback(async () => {
    if (!isLiveFirebase) return;
    try {
      await resendVerificationEmail();
    } catch (err) {
      throw new Error(mapFirebaseAuthErrorAr(err));
    }
  }, [isLiveFirebase]);

  const refreshVerification = useCallback(async (): Promise<boolean> => {
    if (!isLiveFirebase) {
      return Boolean(user?.emailVerified);
    }
    const verified = await refreshCurrentUserVerification();
    setUser((prev) => (prev ? { ...prev, emailVerified: verified } : prev));
    return verified;
  }, [isLiveFirebase, user?.emailVerified]);

  const loginPreview = useCallback((email: string, name = 'عميل APEX') => {
    setUser({
      uid: 'dev-user-1',
      name,
      email,
      phone: '01012345678',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      savedAddresses: DEFAULT_DEV_USER.savedAddresses,
    });
  }, []);

  const registerPreview = useCallback((name: string, email: string) => {
    setUser({
      uid: 'dev-user-new',
      name,
      email,
      phone: null,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      savedAddresses: [],
    });
  }, []);

  const logoutPreview = useCallback(() => {
    void logout();
  }, [logout]);

  const toggleEmailVerifiedPreview = useCallback(() => {
    if (isLiveFirebase) return;
    setUser((prev) => (prev ? { ...prev, emailVerified: !prev.emailVerified } : prev));
  }, [isLiveFirebase]);

  const addSavedAddress = useCallback(
    async (addr: Omit<SavedAddress, 'id'>) => {
      if (!user) return;
      const newAddr: SavedAddress = { ...addr, id: `addr-${Date.now()}` };
      const existing = addr.isDefault
        ? user.savedAddresses.map((a) => ({ ...a, isDefault: false }))
        : user.savedAddresses;
      const updated = [...existing, newAddr].slice(0, 10);

      setUser((prev) => (prev ? { ...prev, savedAddresses: updated } : prev));
      if (isLiveFirebase) {
        await persistSavedAddresses(user.uid, updated);
      }
    },
    [isLiveFirebase, user],
  );

  const addSubmittedOrderPreview = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setNotifications((prev) => [
      {
        notificationId: `dev-notif-${Date.now()}`,
        customerId: order.customerId,
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        type: 'ORDER_SUBMITTED',
        titleAr: `تم استلام طلبك ${order.orderNumber}`,
        bodyAr:
          order.paymentMethod === 'COD' || order.paymentType === 'COD'
            ? 'تم تسجيل طلبك للدفع عند الاستلام بنجاح، وجارٍ مراجعته والتواصل معك عبر واتساب.'
            : 'طلبك تحت المراجعة، وسيتم إشعارك بمجرد مراجعة الدفع.',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!user) return;
    await refreshOrdersForUser(user.uid);
  }, [refreshOrdersForUser, user]);

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n)),
      );
      if (isLiveFirebase) {
        await markCustomerNotificationRead(notificationId).catch(() => undefined);
      }
    },
    [isLiveFirebase],
  );

  const markAllNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.isRead);
    if (unread.length === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (isLiveFirebase) {
      await Promise.allSettled(unread.map((n) => markCustomerNotificationRead(n.notificationId)));
    }
  }, [isLiveFirebase, notifications]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      isLiveFirebase,
      isLoadingAuth,
      user,
      orders,
      notifications,
      unreadNotificationsCount,
      login,
      register,
      logout,
      resetPassword,
      resendVerification,
      refreshVerification,
      loginPreview,
      registerPreview,
      logoutPreview,
      toggleEmailVerifiedPreview,
      addSavedAddress,
      addSubmittedOrderPreview,
      refreshOrders,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      isLiveFirebase,
      isLoadingAuth,
      user,
      orders,
      notifications,
      unreadNotificationsCount,
      login,
      register,
      logout,
      resetPassword,
      resendVerification,
      refreshVerification,
      loginPreview,
      registerPreview,
      logoutPreview,
      toggleEmailVerifiedPreview,
      addSavedAddress,
      addSubmittedOrderPreview,
      refreshOrders,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return <AuthPreviewContext.Provider value={value}>{children}</AuthPreviewContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuthPreview(): AuthContextValue {
  const ctx = useContext(AuthPreviewContext);
  if (!ctx) throw new Error('useAuthPreview must be used inside AuthPreviewProvider');
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = useAuthPreview;
