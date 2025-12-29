import { useState, useCallback } from 'react';
import { useCartIconClick } from './hooks/useCartIconClick';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  useCartIconClick(openCart);

  return (
    <>
      {isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '400px',
          height: '100vh',
          backgroundColor: 'white',
          boxShadow: '-2px 0 8px rgba(0,0,0,0.1)',
          zIndex: 10000,
        }}>
          <button onClick={() => setIsOpen(false)}>Close</button>
          <div>Cart drawer content here</div>
        </div>
      )}
    </>
  );
}

export default App;
