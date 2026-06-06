import NxWelcome from './nx-welcome';

import { useAuthStore } from '@fulfilment-anz-picking-app-shell/auth';

import styles from './app.module.css';

export function App() {

  const userName = useAuthStore((s) => s.username);
  const branchNo = useAuthStore((s) => s.storeNumber);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <div>
        <h1>Login MFE Web</h1>
        <p>Authenticated user: {userName} at branch {branchNo}</p>
        <p>User details: {user ? JSON.stringify(user) : 'No user authenticated'}</p>

      <p>
        <button
          type="button"
          onClick={() => signOut()}
          className={styles.signOut}
        >
          Sign Out
        </button>
      </p>
      <NxWelcome title="web" />
    </div>
  );
}

export default App;
