import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { initTawk, shutdownTawk } from '../../services/chat/tawk';

const TawkBridge: React.FC = () => {
  const { user } = useAuth();

  useEffect(() => {
    // Load Tawk for *all* visitors. If a user is logged in, attach their details.
    initTawk({
      user: user
        ? {
            uid: user.uid,
            email: user.email ?? null,
            displayName: user.displayName ?? null,
          }
        : null,
    });

    // On unmount, ensure widget is cleaned up.
    return () => {
      shutdownTawk();
    };
  }, [user]);

  return null;
};

export default TawkBridge;

